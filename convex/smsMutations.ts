import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

// حفظ سجل الرسالة (داخلي)
export const saveSMSLog = internalMutation({
  args: {
    userId: v.id("users"),
    phoneNumber: v.string(),
    message: v.string(),
    status: v.string(),
    response: v.optional(v.string()),
    sentAt: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("smsLogs", {
      userId: args.userId,
      phoneNumber: args.phoneNumber,
      message: args.message,
      status: args.status,
      response: args.response,
      sentAt: args.sentAt,
    });
  },
});
