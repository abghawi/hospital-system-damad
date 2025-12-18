import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { List, Trash2, UserCheck, Loader2 } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";
import { ExportButton } from "./ExportButton";
import { formatPatientsForExport } from "../utils/exportUtils";

export function PatientsList() {
  const patients = useQuery(api.patients.listActivePatients);
  const dischargePatient = useMutation(api.patients.dischargePatient);
  const deletePatient = useMutation(api.patients.deletePatient);

  const handleDischarge = async (patientId: Id<"patients">) => {
    try {
      await dischargePatient({ patientId });
      toast.success("تم تسجيل خروج المريض بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const handleDelete = async (patientId: Id<"patients">) => {
    if (!confirm("هل أنت متأكد من حذف هذا المريض؟")) return;

    try {
      await deletePatient({ patientId });
      toast.success("تم حذف المريض بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  if (patients === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const exportColumns = [
    { header: 'اسم المريض', dataKey: 'اسم المريض' },
    { header: 'رقم الملف', dataKey: 'رقم الملف الطبي' },
    { header: 'الجنسية', dataKey: 'الجنسية' },
    { header: 'الغرفة', dataKey: 'رقم الغرفة' },
    { header: 'السرير', dataKey: 'رقم السرير' },
    { header: 'التشخيص', dataKey: 'التشخيص' },
    { header: 'التخصص', dataKey: 'التخصص' },
    { header: 'مرافق', dataKey: 'مرافق' },
    { header: 'تاريخ الدخول', dataKey: 'تاريخ الدخول' },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-l from-blue-600 to-green-600 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <List className="w-6 h-6 text-white" />
            <h2 className="text-xl font-bold text-white">قائمة المرضى المنومين</h2>
          </div>
          {patients.length > 0 && (
            <ExportButton
              data={patients}
              filename="قائمة_المرضى"
              sheetName="المرضى"
              title="قائمة المرضى المنومين"
              columns={exportColumns}
              formatData={formatPatientsForExport}
            />
          )}
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="text-center py-16">
          <List className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            لا يوجد مرضى منومين حالياً
          </h3>
          <p className="text-gray-600">
            قم بإضافة مريض جديد من قسم "إضافة مريض"
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  اسم المريض
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  رقم الملف
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  الجنسية
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  الغرفة/السرير
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  التشخيص
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  التخصص
                </th>
                <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                  مرافق
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">
                  الإجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {patients.map((patient) => (
                <tr key={patient._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {patient.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {patient.medicalFileNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {patient.nationality}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {patient.roomNumber} / {patient.bedNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {patient.diagnosis}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-700">
                    {patient.specialty}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${
                        patient.hasCompanion
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {patient.hasCompanion ? "نعم" : "لا"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleDischarge(patient._id)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="تسجيل خروج"
                      >
                        <UserCheck className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(patient._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
