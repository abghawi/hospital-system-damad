import { Authenticated, Unauthenticated, useQuery, useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { CustomSignInForm } from "./components/CustomSignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster, toast } from "sonner";
import { useState, useEffect } from "react";
import { AddPatientForm } from "./components/AddPatientForm";
import { PatientsList } from "./components/PatientsList";
import { PharmacyView } from "./components/PharmacyView";
import { NutritionView } from "./components/NutritionView";
import { ReportsView } from "./components/ReportsView";
import { UsersManagement } from "./components/UsersManagement";
import { SMSManager } from "./components/SMSManager";
import { EnvVariablesView } from "./components/EnvVariablesView";
import { Users, Pill, Utensils, UserPlus, List, BarChart3, Settings, MessageSquare, Shield } from "lucide-react";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-green-50" dir="rtl">
      <Authenticated>
        <MainApp />
      </Authenticated>
      <Unauthenticated>
        <LoginPage />
      </Unauthenticated>
      <Toaster position="top-center" />
    </div>
  );
}

function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* فيديو الخلفية */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-20"
        >
          <source
            src="https://videos.pexels.com/video-files/7088472/7088472-hd_720_1280_25fps.mp4"
            type="video/mp4"
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-green-600/30"></div>
      </div>

      <div className="relative z-10 w-full max-w-md mx-auto px-4">
        <div className="bg-white/95 backdrop-blur-lg rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-2xl mb-4 shadow-lg">
              <Users className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              نظام إدارة المرضى
            </h1>
            <p className="text-gray-600">
              نظام متكامل لإدارة بيانات المرضى المنومين
            </p>
          </div>
          <CustomSignInForm />
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const userRole = useQuery(api.userRoles.getCurrentUserRole);
  const [activeView, setActiveView] = useState<"add" | "list" | "pharmacy" | "nutrition" | "reports" | "users" | "sms" | "env" | null>(null);
  const makeAdmin = useMutation(api.userRoles.makeCurrentUserAdmin);

  if (loggedInUser === undefined || userRole === undefined || activeView === null) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  // تحديد الصلاحيات حسب الدور
  const isAdmin = userRole?.role === "admin";
  const canAddPatients = userRole?.role === "nurse" || userRole?.role === "doctor" || isAdmin;
  const canViewPharmacy = userRole?.role === "pharmacy" || isAdmin;
  const canViewNutrition = userRole?.role === "nutrition_manager" || userRole?.role === "nutrition_specialist" || isAdmin;
  const canViewReports = true; // جميع المستخدمين يمكنهم رؤية التقارير

  // تعيين الصفحة الافتراضية عند التحميل
  useEffect(() => {
    if (loggedInUser !== undefined && userRole !== undefined && activeView === null) {
      if (isAdmin || canAddPatients) {
        setActiveView("list");
      } else if (canViewPharmacy) {
        setActiveView("pharmacy");
      } else if (canViewNutrition) {
        setActiveView("nutrition");
      } else if (canViewReports) {
        setActiveView("reports");
      } else {
        // إذا لم يكن لديه أي صلاحيات، اعرض صفحة فارغة
        setActiveView("list");
      }
    }
  }, [loggedInUser, userRole, activeView, isAdmin, canAddPatients, canViewPharmacy, canViewNutrition, canViewReports]);

  const handleMakeAdmin = async () => {
    try {
      await makeAdmin();
      toast.success("تم تعيينك كمدير للنظام! قم بتحديث الصفحة");
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toast.error("حدث خطأ أثناء تعيين الدور");
    }
  };

  return (
    <>
      {/* الهيدر */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  نظام إدارة المرضى المنومين
                </h1>
                <p className="text-sm text-gray-600">
                  {userRole?.role === "admin" && "🔐 مدير النظام"}
                  {userRole?.role === "nurse" && "طاقم التمريض"}
                  {userRole?.role === "doctor" && "الأطباء"}
                  {userRole?.role === "pharmacy" && "قسم الصيدلية"}
                  {userRole?.role === "nutrition_manager" && "مسؤول قسم التغذية"}
                  {userRole?.role === "nutrition_specialist" && "أخصائي قسم التغذية"}
                  {!userRole && "مستخدم"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {!isAdmin && (
                <button
                  onClick={handleMakeAdmin}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-orange-600 to-red-600 text-white rounded-lg hover:shadow-lg transition-all text-sm font-medium"
                >
                  <Shield className="w-4 h-4" />
                  <span>تعيين كمدير</span>
                </button>
              )}
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      {/* القائمة الجانبية */}
      <div className="flex-1 flex">
        <nav className="w-64 bg-white border-l border-gray-200 shadow-sm">
          <div className="p-4 space-y-2">
            {canAddPatients && (
              <>
                <button
                  onClick={() => setActiveView("add")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeView === "add"
                      ? "bg-gradient-to-l from-blue-600 to-green-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <UserPlus className="w-5 h-5" />
                  <span className="font-medium">إضافة مريض</span>
                </button>
                <button
                  onClick={() => setActiveView("list")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeView === "list"
                      ? "bg-gradient-to-l from-blue-600 to-green-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <List className="w-5 h-5" />
                  <span className="font-medium">قائمة المرضى</span>
                </button>
              </>
            )}
            {canViewPharmacy && (
              <button
                onClick={() => setActiveView("pharmacy")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeView === "pharmacy"
                    ? "bg-gradient-to-l from-blue-600 to-green-600 text-white shadow-lg"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Pill className="w-5 h-5" />
                <span className="font-medium">قسم الصيدلية</span>
              </button>
            )}
            {canViewNutrition && (
              <button
                onClick={() => setActiveView("nutrition")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeView === "nutrition"
                    ? "bg-gradient-to-l from-blue-600 to-green-600 text-white shadow-lg"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <Utensils className="w-5 h-5" />
                <span className="font-medium">قسم التغذية</span>
              </button>
            )}
            {canViewReports && (
              <button
                onClick={() => setActiveView("reports")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeView === "reports"
                    ? "bg-gradient-to-l from-purple-600 to-blue-600 text-white shadow-lg"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                <BarChart3 className="w-5 h-5" />
                <span className="font-medium">التقارير والإحصائيات</span>
              </button>
            )}
            {isAdmin && (
              <>
                <button
                  onClick={() => setActiveView("users")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeView === "users"
                      ? "bg-gradient-to-l from-orange-600 to-red-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  <span className="font-medium">إدارة المستخدمين</span>
                </button>
                <button
                  onClick={() => setActiveView("sms")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeView === "sms"
                      ? "bg-gradient-to-l from-purple-600 to-pink-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  <span className="font-medium">الرسائل القصيرة</span>
                </button>
                <button
                  onClick={() => setActiveView("env")}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeView === "env"
                      ? "bg-gradient-to-l from-indigo-600 to-purple-600 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <Shield className="w-5 h-5" />
                  <span className="font-medium">متغيرات البيئة</span>
                </button>
              </>
            )}
          </div>
        </nav>

        {/* المحتوى الرئيسي */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-6xl mx-auto">
            {activeView === "add" && canAddPatients && <AddPatientForm />}
            {activeView === "list" && canAddPatients && <PatientsList />}
            {activeView === "pharmacy" && canViewPharmacy && <PharmacyView />}
            {activeView === "nutrition" && canViewNutrition && <NutritionView />}
            {activeView === "reports" && canViewReports && <ReportsView />}
            {activeView === "users" && isAdmin && <UsersManagement />}
            {activeView === "sms" && isAdmin && <SMSManager />}
            {activeView === "env" && isAdmin && <EnvVariablesView />}
            
            {!isAdmin && !canAddPatients && !canViewPharmacy && !canViewNutrition && (activeView === "list" || activeView === "add") && (
              <div className="text-center py-16">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-4">
                  <Users className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  لم يتم تعيين دور لحسابك
                </h3>
                <p className="text-gray-600 mb-6">
                  يرجى التواصل مع مدير النظام لتعيين الصلاحيات المناسبة
                </p>
                <button
                  onClick={handleMakeAdmin}
                  className="px-6 py-3 bg-gradient-to-l from-blue-600 to-green-600 text-white rounded-xl hover:shadow-lg transition-all"
                >
                  تعيين نفسي كمدير (للتطوير فقط)
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </>
  );
}
