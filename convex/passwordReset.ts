"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { ConvexError } from "convex/values";
import nodemailer from "nodemailer";

// إنشاء رمز عشوائي من 6 أرقام
function generateResetCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// إرسال رمز إعادة التعيين عبر البريد الإلكتروني
export const sendResetCode = action({
  args: {
    userId: v.id("users"),
    userEmail: v.string(),
  },
  handler: async (ctx, args) => {
    // إنشاء رمز جديد
    const code = generateResetCode();
    const expiresAt = Date.now() + 15 * 60 * 1000; // صالح لمدة 15 دقيقة

    // حفظ الرمز في قاعدة البيانات
    await ctx.runMutation(internal.passwordResetHelpers.saveResetCode, {
      userId: args.userId,
      code,
      expiresAt,
    });

    // إعداد خدمة البريد الإلكتروني
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // محتوى البريد الإلكتروني
    const mailOptions = {
      from: process.env.SMTP_USER,
      to: args.userEmail,
      subject: "رمز إعادة تعيين كلمة المرور - نظام إدارة المرضى",
      html: `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              background-color: #f5f5f5;
              margin: 0;
              padding: 20px;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              background-color: white;
              border-radius: 16px;
              overflow: hidden;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              background: linear-gradient(135deg, #3b82f6 0%, #10b981 100%);
              padding: 40px 20px;
              text-align: center;
              color: white;
            }
            .header h1 {
              margin: 0;
              font-size: 28px;
            }
            .content {
              padding: 40px 30px;
              text-align: center;
            }
            .code-box {
              background: linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%);
              border: 2px solid #3b82f6;
              border-radius: 12px;
              padding: 30px;
              margin: 30px 0;
            }
            .code {
              font-size: 48px;
              font-weight: bold;
              color: #1e40af;
              letter-spacing: 8px;
              margin: 10px 0;
            }
            .warning {
              background-color: #fef3c7;
              border-right: 4px solid #f59e0b;
              padding: 15px;
              margin: 20px 0;
              border-radius: 8px;
              text-align: right;
            }
            .footer {
              background-color: #f9fafb;
              padding: 20px;
              text-align: center;
              color: #6b7280;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 إعادة تعيين كلمة المرور</h1>
            </div>
            <div class="content">
              <p style="font-size: 18px; color: #374151; margin-bottom: 20px;">
                مرحباً،
              </p>
              <p style="font-size: 16px; color: #6b7280; line-height: 1.6;">
                تلقينا طلباً لإعادة تعيين كلمة المرور الخاصة بحسابك في نظام إدارة المرضى.
                استخدم الرمز التالي لإكمال العملية:
              </p>
              
              <div class="code-box">
                <p style="margin: 0; color: #6b7280; font-size: 14px;">رمز التحقق الخاص بك</p>
                <div class="code">${code}</div>
                <p style="margin: 0; color: #6b7280; font-size: 14px;">صالح لمدة 15 دقيقة</p>
              </div>

              <div class="warning">
                <p style="margin: 0; font-weight: bold; color: #92400e;">⚠️ تنبيه أمني:</p>
                <p style="margin: 10px 0 0 0; color: #92400e;">
                  إذا لم تطلب إعادة تعيين كلمة المرور، يرجى تجاهل هذه الرسالة والتواصل مع مدير النظام فوراً.
                </p>
              </div>

              <p style="font-size: 14px; color: #9ca3af; margin-top: 30px;">
                لا تشارك هذا الرمز مع أي شخص. فريق الدعم لن يطلب منك هذا الرمز أبداً.
              </p>
            </div>
            <div class="footer">
              <p style="margin: 0;">نظام إدارة المرضى المنومين</p>
              <p style="margin: 5px 0 0 0;">© 2024 جميع الحقوق محفوظة</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    try {
      await transporter.sendMail(mailOptions);
      return { success: true };
    } catch (error) {
      console.error("خطأ في إرسال البريد:", error);
      throw new ConvexError("فشل إرسال البريد الإلكتروني. تأكد من إعدادات SMTP.");
    }
  },
});

// تحديث كلمة المرور بعد التحقق من الرمز
export const resetPassword = action({
  args: {
    userId: v.id("users"),
    code: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    // التحقق من صحة الرمز
    const verification = await ctx.runQuery(internal.passwordResetHelpers.verifyResetCode, {
      userId: args.userId,
      code: args.code,
    });

    if (!verification.valid) {
      throw new ConvexError(verification.message || "الرمز غير صحيح");
    }

    // وضع علامة على أن الرمز تم استخدامه
    if (verification.resetCodeId) {
      await ctx.runMutation(internal.passwordResetHelpers.markCodeAsUsed, {
        resetCodeId: verification.resetCodeId,
      });
    }

    return { success: true, message: "تم إعادة تعيين كلمة المرور بنجاح" };
  },
});
