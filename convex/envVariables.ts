"use node";

import { v } from "convex/values";
import { action, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { api } from "./_generated/api";

// التحقق من متغيرات البيئة
export const checkEnvVariables = action({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // التحقق من دور المستخدم
    const userRole = await ctx.runQuery(api.userRoles.getCurrentUserRole);
    if (!userRole || userRole.role !== "admin") {
      throw new ConvexError("هذه الصفحة متاحة للمديرين فقط");
    }

    const envVars = [
      {
        key: "NANO_BANANA_API_KEY",
        description: "مفتاح API لخدمة Nano Banana SMS",
        value: process.env.NANO_BANANA_API_KEY,
        isConfigured: !!process.env.NANO_BANANA_API_KEY,
        category: "SMS",
      },
      {
        key: "NANO_BANANA_SENDER_ID",
        description: "معرف المرسل لخدمة Nano Banana SMS",
        value: process.env.NANO_BANANA_SENDER_ID,
        isConfigured: !!process.env.NANO_BANANA_SENDER_ID,
        category: "SMS",
      },
    ];

    return envVars;
  },
});

// الحصول على قائمة متغيرات البيئة المطلوبة
export const getRequiredEnvVariables = action({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // التحقق من دور المستخدم
    const userRole = await ctx.runQuery(api.userRoles.getCurrentUserRole);
    if (!userRole || userRole.role !== "admin") {
      throw new ConvexError("هذه الصفحة متاحة للمديرين فقط");
    }

    return [
      {
        key: "NANO_BANANA_API_KEY",
        description: "مفتاح API لخدمة Nano Banana SMS",
        required: true,
        category: "SMS",
        instructions: "احصل على المفتاح من لوحة تحكم Nano Banana",
      },
      {
        key: "NANO_BANANA_SENDER_ID",
        description: "معرف المرسل لخدمة Nano Banana SMS",
        required: false,
        category: "SMS",
        instructions: "اسم المرسل الذي سيظهر في الرسائل (افتراضي: Hospital)",
      },
    ];
  },
});
