import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { ConvexError } from "convex/values";

// إحصائيات عامة
export const getStatistics = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    // عدد المرضى النشطين
    const activePatients = await ctx.db
      .query("patients")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    // عدد المرضى الذين تم خروجهم
    const dischargedPatients = await ctx.db
      .query("patients")
      .withIndex("by_status", (q) => q.eq("status", "discharged"))
      .collect();

    // إحصائيات حسب التخصص
    const specialtyStats: Record<string, number> = {};
    activePatients.forEach((patient) => {
      specialtyStats[patient.specialty] =
        (specialtyStats[patient.specialty] || 0) + 1;
    });

    // إحصائيات حسب الغرف
    const roomStats: Record<string, number> = {};
    activePatients.forEach((patient) => {
      roomStats[patient.roomNumber] = (roomStats[patient.roomNumber] || 0) + 1;
    });

    // عدد المرافقين
    const companionsCount = activePatients.filter(
      (p) => p.hasCompanion
    ).length;

    // طلبات التغذية
    const nutritionRequests = await ctx.db
      .query("nutritionRequests")
      .collect();
    const pendingNutritionRequests = nutritionRequests.filter(
      (r) => r.status === "pending"
    ).length;
    const approvedNutritionRequests = nutritionRequests.filter(
      (r) => r.status === "approved"
    ).length;

    return {
      totalActive: activePatients.length,
      totalDischarged: dischargedPatients.length,
      totalPatients: activePatients.length + dischargedPatients.length,
      companionsCount,
      specialtyStats,
      roomStats,
      nutritionStats: {
        pending: pendingNutritionRequests,
        approved: approvedNutritionRequests,
        total: nutritionRequests.length,
      },
    };
  },
});

// تقرير يومي
export const getDailyReport = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayTimestamp = today.getTime();

    // المرضى المضافين اليوم
    const allPatients = await ctx.db.query("patients").collect();
    const todayAdmissions = allPatients.filter(
      (p) => p._creationTime >= todayTimestamp
    );

    // المرضى الذين تم خروجهم اليوم
    const todayDischarges = allPatients.filter(
      (p) =>
        p.status === "discharged" &&
        p._creationTime >= todayTimestamp
    );

    // طلبات التغذية اليوم
    const allNutritionRequests = await ctx.db
      .query("nutritionRequests")
      .collect();
    const todayNutritionRequests = allNutritionRequests.filter(
      (r) => r._creationTime >= todayTimestamp
    );

    return {
      date: today.toISOString(),
      admissions: todayAdmissions.length,
      discharges: todayDischarges.length,
      nutritionRequests: todayNutritionRequests.length,
      admissionsList: todayAdmissions,
      dischargesList: todayDischarges,
    };
  },
});

// تقرير شهري
export const getMonthlyReport = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthStartTimestamp = firstDayOfMonth.getTime();

    // جميع المرضى
    const allPatients = await ctx.db.query("patients").collect();

    // المرضى المضافين هذا الشهر
    const monthAdmissions = allPatients.filter(
      (p) => p._creationTime >= monthStartTimestamp
    );

    // المرضى الذين تم خروجهم هذا الشهر
    const monthDischarges = allPatients.filter(
      (p) =>
        p.status === "discharged" &&
        p._creationTime >= monthStartTimestamp
    );

    // إحصائيات التخصصات للشهر
    const specialtyStats: Record<string, number> = {};
    monthAdmissions.forEach((patient) => {
      specialtyStats[patient.specialty] =
        (specialtyStats[patient.specialty] || 0) + 1;
    });

    // طلبات التغذية للشهر
    const allNutritionRequests = await ctx.db
      .query("nutritionRequests")
      .collect();
    const monthNutritionRequests = allNutritionRequests.filter(
      (r) => r._creationTime >= monthStartTimestamp
    );

    return {
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      admissions: monthAdmissions.length,
      discharges: monthDischarges.length,
      specialtyStats,
      nutritionRequests: monthNutritionRequests.length,
      averageStayDays: 0,
    };
  },
});

// بيانات للتصدير
export const getExportData = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new ConvexError("يجب تسجيل الدخول أولاً");
    }

    const activePatients = await ctx.db
      .query("patients")
      .withIndex("by_status", (q) => q.eq("status", "active"))
      .collect();

    return activePatients.map((patient) => ({
      name: patient.name,
      medicalFileNumber: patient.medicalFileNumber,
      nationality: patient.nationality,
      roomNumber: patient.roomNumber,
      bedNumber: patient.bedNumber,
      diagnosis: patient.diagnosis,
      specialty: patient.specialty,
      hasCompanion: patient.hasCompanion ? "نعم" : "لا",
      admissionDate: patient.admissionDate,
    }));
  },
});
