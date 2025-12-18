import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // جدول المرضى المنومين
  patients: defineTable({
    name: v.string(),
    medicalFileNumber: v.string(),
    nationality: v.string(),
    roomNumber: v.string(),
    bedNumber: v.string(),
    diagnosis: v.string(),
    specialty: v.string(),
    hasCompanion: v.boolean(),
    admissionDate: v.string(),
    createdBy: v.id("users"),
    status: v.union(v.literal("active"), v.literal("discharged")),
  })
    .index("by_status", ["status"])
    .index("by_medical_file", ["medicalFileNumber"])
    .index("by_room", ["roomNumber"]),

  // جدول الأدوار (التمريض، الأطباء، التغذية، الصيدلية، مدير النظام)
  userRoles: defineTable({
    userId: v.id("users"),
    role: v.union(
      v.literal("nurse"),
      v.literal("doctor"),
      v.literal("nutrition_manager"),
      v.literal("nutrition_specialist"),
      v.literal("pharmacy"),
      v.literal("admin")
    ),
  }).index("by_user", ["userId"]),

  // جدول طلبات التغذية
  nutritionRequests: defineTable({
    patientId: v.id("patients"),
    notes: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("approved")),
    createdBy: v.id("users"),
    approvedBy: v.optional(v.id("users")),
    approvedAt: v.optional(v.number()),
  }).index("by_patient", ["patientId"]),

  // جدول رموز إعادة تعيين كلمات المرور
  passwordResetCodes: defineTable({
    userId: v.id("users"),
    code: v.string(),
    expiresAt: v.number(),
    used: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_code", ["code"]),

  // جدول سجل الرسائل القصيرة (SMS)
  smsLogs: defineTable({
    userId: v.id("users"),
    phoneNumber: v.string(),
    message: v.string(),
    status: v.string(), // "sent", "failed", "pending"
    response: v.optional(v.string()),
    sentAt: v.number(),
  }).index("by_user", ["userId"])
    .index("by_status", ["status"]),

  // جدول متغيرات البيئة (للعرض فقط)
  envVariables: defineTable({
    key: v.string(),
    description: v.string(),
    isConfigured: v.boolean(),
    lastChecked: v.number(),
  }).index("by_key", ["key"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
