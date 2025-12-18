import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

// إنشاء طلب تغذية جديد
export const createRequest = mutation({
  args: {
    patientId: v.id("patients"),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // التحقق من عدم وجود طلب سابق لنفس المريض
    const existingRequest = await ctx.db
      .query("nutritionRequests")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .first();

    if (existingRequest) {
      throw new ConvexError("يوجد طلب معلق لهذا المريض");
    }

    const requestId = await ctx.db.insert("nutritionRequests", {
      patientId: args.patientId,
      notes: args.notes,
      status: "pending",
      createdBy: userId,
    });

    return requestId;
  },
});

// عرض جميع طلبات التغذية
export const listRequests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }

    const requests = await ctx.db
      .query("nutritionRequests")
      .order("desc")
      .collect();

    return requests;
  },
});

// اعتماد طلب تغذية
export const approveRequest = mutation({
  args: { requestId: v.id("nutritionRequests") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    await ctx.db.patch(args.requestId, {
      status: "approved",
      approvedBy: userId,
      approvedAt: Date.now(),
    });

    return args.requestId;
  },
});
