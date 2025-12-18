import { v } from "convex/values";
import { internalMutation, internalQuery } from "./_generated/server";

// حفظ رمز إعادة التعيين في قاعدة البيانات
export const saveResetCode = internalMutation({
  args: {
    userId: v.id("users"),
    code: v.string(),
    expiresAt: v.number(),
  },
  handler: async (ctx, args) => {
    // حذف أي رموز قديمة لنفس المستخدم
    const oldCodes = await ctx.db
      .query("passwordResetCodes")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    for (const oldCode of oldCodes) {
      await ctx.db.delete(oldCode._id);
    }

    // إضافة الرمز الجديد
    await ctx.db.insert("passwordResetCodes", {
      userId: args.userId,
      code: args.code,
      expiresAt: args.expiresAt,
      used: false,
    });
  },
});

// التحقق من صحة الرمز
export const verifyResetCode = internalQuery({
  args: {
    userId: v.id("users"),
    code: v.string(),
  },
  handler: async (ctx, args) => {
    const resetCode = await ctx.db
      .query("passwordResetCodes")
      .withIndex("by_code", (q) => q.eq("code", args.code))
      .first();

    if (!resetCode) {
      return { valid: false, message: "الرمز غير صحيح" };
    }

    if (resetCode.userId !== args.userId) {
      return { valid: false, message: "الرمز غير صحيح" };
    }

    if (resetCode.used) {
      return { valid: false, message: "تم استخدام هذا الرمز مسبقاً" };
    }

    if (Date.now() > resetCode.expiresAt) {
      return { valid: false, message: "انتهت صلاحية الرمز. يرجى طلب رمز جديد" };
    }

    return { valid: true, resetCodeId: resetCode._id };
  },
});

// وضع علامة على الرمز كمستخدم
export const markCodeAsUsed = internalMutation({
  args: {
    resetCodeId: v.id("passwordResetCodes"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.resetCodeId, { used: true });
  },
});
