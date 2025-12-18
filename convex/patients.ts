import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

// إضافة مريض جديد
export const addPatient = mutation({
  args: {
    name: v.string(),
    medicalFileNumber: v.string(),
    nationality: v.string(),
    roomNumber: v.string(),
    bedNumber: v.string(),
    diagnosis: v.string(),
    specialty: v.string(),
    hasCompanion: v.boolean(),
    admissionDate: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // التحقق من عدم تكرار رقم الملف الطبي
    const existingPatient = await ctx.db
      .query("patients")
      .withIndex("by_medical_file", (q) =>
        q.eq("medicalFileNumber", args.medicalFileNumber)
      )
      .filter((q) => q.eq(q.field("status"), "active"))
      .first();

    if (existingPatient) {
      throw new ConvexError("رقم الملف الطبي موجود مسبقاً");
    }

    const patientId = await ctx.db.insert("patients", {
      ...args,
      createdBy: userId,
      status: "active",
    });

    return patientId;
  },
});

// عرض جميع المرضى النشطين
export const listActivePatients = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const patients = await ctx.db
      .query("patients")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .order("desc")
      .collect();

    return patients;
  },
});

// عرض بيانات مريض واحد
export const getPatient = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const patient = await ctx.db.get(args.patientId);
    return patient;
  },
});

// تحديث بيانات مريض
export const updatePatient = mutation({
  args: {
    patientId: v.id("patients"),
    name: v.string(),
    nationality: v.string(),
    roomNumber: v.string(),
    bedNumber: v.string(),
    diagnosis: v.string(),
    specialty: v.string(),
    hasCompanion: v.boolean(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const { patientId, ...updates } = args;

    await ctx.db.patch(patientId, updates);
    return patientId;
  },
});

// خروج مريض (تغيير الحالة إلى discharged)
export const dischargePatient = mutation({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    await ctx.db.patch(args.patientId, { status: "discharged" });
    return args.patientId;
  },
});

// حذف مريض
export const deletePatient = mutation({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    await ctx.db.delete(args.patientId);
    return args.patientId;
  },
});
