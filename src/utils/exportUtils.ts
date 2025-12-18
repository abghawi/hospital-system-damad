import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// تصدير البيانات إلى Excel
export function exportToExcel(data: any[], filename: string, sheetName: string) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

// تصدير البيانات إلى PDF
export function exportToPDF(
  data: any[],
  columns: { header: string; dataKey: string }[],
  filename: string,
  title: string
) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  // إضافة خط عربي (يجب أن يكون متاحاً)
  doc.setFont('helvetica');
  doc.setFontSize(16);
  
  // العنوان
  doc.text(title, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

  // إضافة الجدول
  (doc as any).autoTable({
    head: [columns.map(col => col.header)],
    body: data.map(row => columns.map(col => row[col.dataKey] || '')),
    startY: 25,
    styles: {
      font: 'helvetica',
      fontSize: 10,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`${filename}.pdf`);
}

// تحويل بيانات المرضى للتصدير
export function formatPatientsForExport(patients: any[]) {
  return patients.map(patient => ({
    'اسم المريض': patient.name,
    'رقم الملف الطبي': patient.medicalFileNumber,
    'الجنسية': patient.nationality,
    'رقم الغرفة': patient.roomNumber,
    'رقم السرير': patient.bedNumber,
    'التشخيص': patient.diagnosis,
    'التخصص': patient.specialty,
    'مرافق': patient.hasCompanion ? 'نعم' : 'لا',
    'تاريخ الدخول': patient.admissionDate,
    'الحالة': patient.status === 'active' ? 'منوم' : 'خرج',
  }));
}

// تحويل بيانات التغذية للتصدير
export function formatNutritionForExport(requests: any[], patients: any[]) {
  return requests.map(request => {
    const patient = patients.find(p => p._id === request.patientId);
    return {
      'اسم المريض': patient?.name || 'غير معروف',
      'رقم الملف': patient?.medicalFileNumber || '',
      'رقم الغرفة': patient?.roomNumber || '',
      'الملاحظات': request.notes || 'لا توجد',
      'الحالة': request.status === 'approved' ? 'معتمد' : 'معلق',
      'تاريخ الإنشاء': new Date(request._creationTime).toLocaleDateString('ar-SA'),
    };
  });
}

// تحويل بيانات المستخدمين للتصدير
export function formatUsersForExport(users: any[]) {
  return users.map(user => ({
    'اسم المستخدم': user.email || 'غير محدد',
    'الاسم': user.name || 'غير محدد',
    'الدور': getRoleLabel(user.role),
  }));
}

function getRoleLabel(role: string | null) {
  const roles: Record<string, string> = {
    admin: 'مدير النظام',
    nurse: 'طاقم التمريض',
    doctor: 'طبيب',
    pharmacy: 'صيدلية',
    nutrition_manager: 'مسؤول التغذية',
    nutrition_specialist: 'أخصائي التغذية',
  };
  return roles[role || ''] || 'غير محدد';
}
