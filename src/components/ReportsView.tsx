import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  BarChart3,
  Loader2,
  Download,
  TrendingUp,
  Users,
  UserCheck,
  UserX,
  Utensils,
  FileText,
  Calendar,
} from "lucide-react";
import { toast } from "sonner";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// تعريف النوع لـ jsPDF مع autoTable
declare module "jspdf" {
  interface jsPDF {
    autoTable: (options: any) => jsPDF;
  }
}

export function ReportsView() {
  const statistics = useQuery(api.reports.getStatistics);
  const dailyReport = useQuery(api.reports.getDailyReport);
  const monthlyReport = useQuery(api.reports.getMonthlyReport);
  const exportData = useQuery(api.reports.getExportData);

  // تصدير إلى Excel
  const exportToExcel = () => {
    if (!exportData) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    try {
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "المرضى");

      // تنسيق العناوين
      const headers = [
        "الاسم",
        "رقم الملف",
        "الجنسية",
        "الغرفة",
        "السرير",
        "التشخيص",
        "التخصص",
        "مرافق",
        "تاريخ الدخول",
      ];
      XLSX.utils.sheet_add_aoa(worksheet, [headers], { origin: "A1" });

      XLSX.writeFile(workbook, `تقرير_المرضى_${new Date().toLocaleDateString("ar-SA")}.xlsx`);
      toast.success("تم تصدير البيانات إلى Excel بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء التصدير");
      console.error(error);
    }
  };

  // تصدير إلى PDF
  const exportToPDF = () => {
    if (!exportData) {
      toast.error("لا توجد بيانات للتصدير");
      return;
    }

    try {
      const doc = new jsPDF();

      // إضافة عنوان
      doc.text("تقرير المرضى المنومين", 105, 15, { align: "center" });
      doc.text(
        `التاريخ: ${new Date().toLocaleDateString("ar-SA")}`,
        105,
        25,
        { align: "center" }
      );

      // إضافة الجدول
      const tableData = exportData.map((patient) => [
        patient.name,
        patient.medicalFileNumber,
        patient.nationality,
        patient.roomNumber,
        patient.bedNumber,
        patient.diagnosis,
        patient.specialty,
        patient.hasCompanion,
        patient.admissionDate,
      ]);

      doc.autoTable({
        head: [
          [
            "الاسم",
            "رقم الملف",
            "الجنسية",
            "الغرفة",
            "السرير",
            "التشخيص",
            "التخصص",
            "مرافق",
            "تاريخ الدخول",
          ],
        ],
        body: tableData,
        startY: 35,
        styles: { font: "helvetica", fontSize: 8 },
        headStyles: { fillColor: [37, 99, 235] },
      });

      doc.save(`تقرير_المرضى_${new Date().toLocaleDateString("ar-SA")}.pdf`);
      toast.success("تم تصدير البيانات إلى PDF بنجاح");
    } catch (error) {
      toast.error("حدث خطأ أثناء التصدير");
      console.error(error);
    }
  };

  if (
    statistics === undefined ||
    dailyReport === undefined ||
    monthlyReport === undefined
  ) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  // تحضير بيانات الرسوم البيانية
  const specialtyChartData = Object.entries(statistics?.specialtyStats || {}).map(
    ([name, value]) => ({
      name,
      value,
    })
  );

  const roomChartData = Object.entries(statistics?.roomStats || {}).map(
    ([name, value]) => ({
      name: `غرفة ${name}`,
      value,
    })
  );

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

  return (
    <div className="space-y-6">
      {/* صورة قسم التقارير */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img
          src="https://images.pexels.com/photos/7089020/pexels-photo-7089020.jpeg"
          alt="التقارير والإحصائيات"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-purple-600/80 to-blue-600/80 flex items-center justify-center">
          <div className="text-center text-white">
            <BarChart3 className="w-12 h-12 mx-auto mb-2" />
            <h2 className="text-3xl font-bold">التقارير والإحصائيات</h2>
            <p className="text-lg">تقارير شاملة وإحصائيات مفصلة</p>
          </div>
        </div>
      </div>

      {/* أزرار التصدير */}
      <div className="flex gap-4 justify-end">
        <button
          onClick={exportToExcel}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-l from-green-600 to-emerald-600 text-white rounded-xl hover:shadow-lg transition-all"
        >
          <Download className="w-5 h-5" />
          <span>تصدير إلى Excel</span>
        </button>
        <button
          onClick={exportToPDF}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-l from-red-600 to-pink-600 text-white rounded-xl hover:shadow-lg transition-all"
        >
          <Download className="w-5 h-5" />
          <span>تصدير إلى PDF</span>
        </button>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Users className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-3xl font-bold mb-1">{statistics?.totalActive || 0}</h3>
          <p className="text-blue-100">المرضى النشطين</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <UserCheck className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-3xl font-bold mb-1">{statistics?.totalDischarged || 0}</h3>
          <p className="text-green-100">تم خروجهم</p>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <UserX className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-3xl font-bold mb-1">{statistics?.companionsCount || 0}</h3>
          <p className="text-purple-100">المرافقين</p>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <Utensils className="w-10 h-10 opacity-80" />
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-3xl font-bold mb-1">
            {statistics?.nutritionStats.pending || 0}
          </h3>
          <p className="text-orange-100">طلبات تغذية معلقة</p>
        </div>
      </div>

      {/* التقرير اليومي */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-blue-600 to-purple-600 px-6 py-4 flex items-center gap-3">
          <Calendar className="w-6 h-6 text-white" />
          <h3 className="text-xl font-bold text-white">التقرير اليومي</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {dailyReport?.admissions || 0}
              </p>
              <p className="text-sm text-gray-600">حالات دخول اليوم</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {dailyReport?.discharges || 0}
              </p>
              <p className="text-sm text-gray-600">حالات خروج اليوم</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-orange-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {dailyReport?.nutritionRequests || 0}
              </p>
              <p className="text-sm text-gray-600">طلبات تغذية اليوم</p>
            </div>
          </div>
        </div>
      </div>

      {/* التقرير الشهري */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-green-600 to-blue-600 px-6 py-4 flex items-center gap-3">
          <Calendar className="w-6 h-6 text-white" />
          <h3 className="text-xl font-bold text-white">
            التقرير الشهري - {monthlyReport?.month}/{monthlyReport?.year}
          </h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-blue-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {monthlyReport?.admissions || 0}
              </p>
              <p className="text-sm text-gray-600">حالات دخول هذا الشهر</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-green-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {monthlyReport?.discharges || 0}
              </p>
              <p className="text-sm text-gray-600">حالات خروج هذا الشهر</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <FileText className="w-8 h-8 mx-auto text-orange-600 mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {monthlyReport?.nutritionRequests || 0}
              </p>
              <p className="text-sm text-gray-600">طلبات تغذية هذا الشهر</p>
            </div>
          </div>
        </div>
      </div>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* رسم بياني للتخصصات */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-l from-blue-600 to-purple-600 px-6 py-4">
            <h3 className="text-xl font-bold text-white">توزيع المرضى حسب التخصص</h3>
          </div>
          <div className="p-6">
            {specialtyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={specialtyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="value" fill="#3B82F6" name="عدد المرضى" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">
                لا توجد بيانات لعرضها
              </div>
            )}
          </div>
        </div>

        {/* رسم بياني دائري للغرف */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-l from-green-600 to-blue-600 px-6 py-4">
            <h3 className="text-xl font-bold text-white">توزيع المرضى حسب الغرف</h3>
          </div>
          <div className="p-6">
            {roomChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={roomChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) =>
                      `${name}: ${((percent || 0) * 100).toFixed(0)}%`
                    }
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {roomChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">
                لا توجد بيانات لعرضها
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
