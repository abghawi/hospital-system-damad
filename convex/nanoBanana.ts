"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { ConvexError } from "convex/values";
import axios from "axios";

// دالة مساعدة لإرسال SMS
async function sendSMSInternal(
  ctx: any,
  userId: string,
  phoneNumber: string,
  message: string
) {
  const apiKey = process.env.NANO_BANANA_API_KEY;
  const senderId = process.env.NANO_BANANA_SENDER_ID || "Hospital";

  if (!apiKey) {
    throw new ConvexError("لم يتم تكوين API Key الخاص بـ Nano Banana");
  }

  const cleanPhone = phoneNumber.replace(/\s+/g, "");
  if (!cleanPhone.match(/^966\d{9}$/)) {
    throw new ConvexError("رقم الهاتف يجب أن يكون بصيغة 966XXXXXXXXX");
  }

  try {
    const response = await axios.post(
      "https://api.nanobanana.sa/api/v1/sms/send",
      {
        recipient: cleanPhone,
        message: message,
        sender_id: senderId,
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    await ctx.runMutation(internal.smsMutations.saveSMSLog, {
      userId: userId,
      phoneNumber: cleanPhone,
      message: message,
      status: "sent",
      response: JSON.stringify(response.data),
      sentAt: Date.now(),
    });

    return {
      success: true,
      message: "تم إرسال الرسالة بنجاح",
      data: response.data,
    };
  } catch (error: any) {
    await ctx.runMutation(internal.smsMutations.saveSMSLog, {
      userId: userId,
      phoneNumber: cleanPhone,
      message: message,
      status: "failed",
      response: error.response?.data ? JSON.stringify(error.response.data) : error.message,
      sentAt: Date.now(),
    });

    throw new ConvexError(
      `فشل إرسال الرسالة: ${error.response?.data?.message || error.message}`
    );
  }
}

// إرسال رسالة SMS عبر Nano Banana
export const sendSMS = action({
  args: {
    userId: v.id("users"),
    phoneNumber: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    return await sendSMSInternal(ctx, args.userId, args.phoneNumber, args.message);
  },
});

// إرسال رسالة ترحيبية لمستخدم جديد
export const sendWelcomeSMS = action({
  args: {
    userId: v.id("users"),
    phoneNumber: v.string(),
    userName: v.string(),
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const message = `مرحباً ${args.userName}! 🏥

تم إنشاء حسابك في نظام إدارة المرضى المنومين بنجاح.

اسم المستخدم: ${args.username}

يمكنك الآن تسجيل الدخول إلى النظام.

نتمنى لك تجربة موفقة! ✨`;

    return await sendSMSInternal(ctx, args.userId, args.phoneNumber, message);
  },
});

// إرسال إشعار بإضافة مريض جديد
export const sendNewPatientNotification = action({
  args: {
    userId: v.id("users"),
    phoneNumber: v.string(),
    patientName: v.string(),
    roomNumber: v.string(),
  },
  handler: async (ctx, args) => {
    const message = `🏥 إشعار: مريض جديد

تم إضافة مريض جديد:
الاسم: ${args.patientName}
رقم الغرفة: ${args.roomNumber}

نظام إدارة المرضى المنومين`;

    return await sendSMSInternal(ctx, args.userId, args.phoneNumber, message);
  },
});

// إرسال رسالة مخصصة
export const sendCustomSMS = action({
  args: {
    userId: v.id("users"),
    phoneNumber: v.string(),
    message: v.string(),
  },
  handler: async (ctx, args) => {
    return await sendSMSInternal(ctx, args.userId, args.phoneNumber, args.message);
  },
});
