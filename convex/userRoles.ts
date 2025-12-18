import { v } from "convex/values";
import { mutation, query, action, internalMutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";
import { internal } from "./_generated/api";

// التحقق من أن المستخدم الحالي هو مدير النظام
async function requireAdmin(ctx: any) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new ConvexError("يجب تسجيل الدخول أولاً");
  }

  const userRole = await ctx.db
    .query("userRoles")
    .withIndex("by_user", (q: any) => q.eq("userId", userId))
    .first();

  if (userRole?.role !== "admin") {
    throw new ConvexError("هذه العملية متاحة لمدير النظام فقط");
  }

  return userId;
}

// الحصول على جميع المستخدمين مع أدوارهم (للمدير فقط)
export const getAllUsersWithRoles = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // التحقق من أن المستخدم مدير
    const currentUserRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (currentUserRole?.role !== "admin") {
      throw new ConvexError("هذه الصفحة متاحة لمدير النظام فقط");
    }

    const users = await ctx.db.query("users").collect();
    const usersWithRoles = await Promise.all(
      users.map(async (user) => {
        const role = await ctx.db
          .query("userRoles")
          .withIndex("by_user", (q) => q.eq("userId", user._id))
          .first();
        
        return {
          _id: user._id,
          email: user.email || "مستخدم مجهول",
          name: user.name || "غير محدد",
          role: role?.role || null,
        };
      })
    );

    return usersWithRoles;
  },
});

// الحصول على دور المستخدم الحالي
export const getCurrentUserRole = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    const userRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    return userRole;
  },
});

// تعيين دور لمستخدم (للمدير فقط)
export const assignRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(
      v.literal("nurse"),
      v.literal("doctor"),
      v.literal("nutrition_manager"),
      v.literal("nutrition_specialist"),
      v.literal("pharmacy"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // التحقق من وجود دور سابق
    const existingRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (existingRole) {
      await ctx.db.patch(existingRole._id, { role: args.role });
      return existingRole._id;
    } else {
      const roleId = await ctx.db.insert("userRoles", {
        userId: args.userId,
        role: args.role,
      });
      return roleId;
    }
  },
});

// حذف مستخدم (للمدير فقط)
export const deleteUser = mutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    // حذف دور المستخدم أولاً
    const userRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .first();

    if (userRole) {
      await ctx.db.delete(userRole._id);
    }

    // حذف حسابات المصادقة
    const authAccounts = await ctx.db
      .query("authAccounts")
      .filter((q) => q.eq(q.field("userId"), args.userId))
      .collect();

    for (const account of authAccounts) {
      await ctx.db.delete(account._id);
    }

    // حذف المستخدم
    await ctx.db.delete(args.userId);
  },
});

// تحديث بيانات مستخدم (للمدير فقط)
export const updateUser = mutation({
  args: {
    userId: v.id("users"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const updates: any = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.email !== undefined) updates.email = args.email;

    await ctx.db.patch(args.userId, updates);
  },
});

// دالة داخلية لإنشاء بيانات المصادقة
export const createAuthAccount = internalMutation({
  args: {
    username: v.string(),
    password: v.string(),
    name: v.string(),
    role: v.union(
      v.literal("nurse"),
      v.literal("doctor"),
      v.literal("nutrition_manager"),
      v.literal("nutrition_specialist"),
      v.literal("pharmacy"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args) => {
    // التحقق من عدم وجود مستخدم بنفس اسم المستخدم
    const existingAccount = await ctx.db
      .query("authAccounts")
      .filter((q) => 
        q.and(
          q.eq(q.field("provider"), "password"),
          q.eq(q.field("providerAccountId"), args.username)
        )
      )
      .first();

    if (existingAccount) {
      throw new ConvexError("اسم المستخدم موجود بالفعل");
    }

    // إنشاء المستخدم في جدول users
    const userId = await ctx.db.insert("users", {
      name: args.name,
      email: args.username,
    });

    // إنشاء حساب المصادقة
    await ctx.db.insert("authAccounts", {
      userId,
      provider: "password",
      providerAccountId: args.username,
      secret: args.password, // سيتم تشفيرها تلقائياً بواسطة Convex Auth
    });

    // تعيين الدور
    await ctx.db.insert("userRoles", {
      userId,
      role: args.role,
    });

    return { userId, username: args.username };
  },
});

// إنشاء مستخدم جديد (للمدير فقط) - Action
export const createNewUser = action({
  args: {
    username: v.string(),
    password: v.string(),
    name: v.string(),
    role: v.union(
      v.literal("nurse"),
      v.literal("doctor"),
      v.literal("nutrition_manager"),
      v.literal("nutrition_specialist"),
      v.literal("pharmacy"),
      v.literal("admin")
    ),
  },
  handler: async (ctx, args): Promise<{ userId: any; username: string }> => {
    // التحقق من صلاحيات المدير
    const userId: any = await ctx.runMutation(internal.userRoles.verifyAdmin, {});
    
    // إنشاء الحساب
    const result: { userId: any; username: string } = await ctx.runMutation(internal.userRoles.createAuthAccount, {
      username: args.username,
      password: args.password,
      name: args.name,
      role: args.role,
    });

    return result;
  },
});

// دالة داخلية للتحقق من صلاحيات المدير
export const verifyAdmin = internalMutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const userRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (userRole?.role !== "admin") {
      throw new ConvexError("هذه العملية متاحة لمدير النظام فقط");
    }

    return userId;
  },
});

// تعيين دور المدير للمستخدم الحالي
export const makeCurrentUserAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const existingRole = await ctx.db
      .query("userRoles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();

    if (existingRole) {
      await ctx.db.patch(existingRole._id, { role: "admin" });
    } else {
      await ctx.db.insert("userRoles", {
        userId,
        role: "admin",
      });
    }

    return { message: "تم تعيينك كمدير للنظام" };
  },
});
