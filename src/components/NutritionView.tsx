import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Utensils, Loader2, Printer, CheckCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import QRCode from "qrcode";
import { Id } from "../../convex/_generated/dataModel";
import { ExportButton } from "./ExportButton";
import { formatNutritionForExport } from "../utils/exportUtils";

export function NutritionView() {
  const patients = useQuery(api.patients.listActivePatients);
  const nutritionRequests = useQuery(api.nutrition.listRequests);
  const approveRequest = useMutation(api.nutrition.approveRequest);

  const handleApprove = async (requestId: Id<"nutritionRequests">) => {
    try {
      await approveRequest({ requestId });
      toast.success("تم اعتماد الطلب بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const generateQRCode = async (patient: any) => {
    const patientData = {
      name: patient.name,
      medicalFileNumber: patient.medicalFileNumber,
      roomNumber: patient.roomNumber,
      bedNumber: patient.bedNumber,
      diagnosis: patient.diagnosis,
      specialty: patient.specialty,
      hasCompanion: patient.hasCompanion,
    };

    try {
      const qrCodeDataUrl = await QRCode.toDataURL(JSON.stringify(patientData), {
        width: 300,
        margin: 2,
      });

      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html dir="rtl">
          <head>
            <title>طباعة كود QR - ${patient.name}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                padding: 20px;
              }
              .qr-container {
                text-align: center;
                border: 2px solid #333;
                padding: 20px;
                border-radius: 10px;
              }
              h2 { margin: 10px 0; }
              img { margin: 20px 0; }
              .info { margin: 10px 0; font-size: 14px; }
              @media print {
                body { margin: 0; }
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <h2>بيانات المريض - قسم التغذية</h2>
              <img src="${qrCodeDataUrl}" alt="QR Code" />
              <div class="info"><strong>الاسم:</strong> ${patient.name}</div>
              <div class="info"><strong>رقم الملف:</strong> ${patient.medicalFileNumber}</div>
              <div class="info"><strong>الغرفة:</strong> ${patient.roomNumber} - السرير: ${patient.bedNumber}</div>
              <div class="info"><strong>التشخيص:</strong> ${patient.diagnosis}</div>
              <div class="info"><strong>مرافق:</strong> ${patient.hasCompanion ? "نعم" : "لا"}</div>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
          </html>
        `);
        printWindow.document.close();
      }
    } catch (error) {
      console.error("خطأ في إنشاء كود QR:", error);
    }
  };

  if (patients === undefined || nutritionRequests === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const exportColumns = [
    { header: 'اسم المريض', dataKey: 'اسم المريض' },
    { header: 'رقم الملف', dataKey: 'رقم الملف' },
    { header: 'رقم الغرفة', dataKey: 'رقم الغرفة' },
    { header: 'الملاحظات', dataKey: 'الملاحظات' },
    { header: 'الحالة', dataKey: 'الحالة' },
    { header: 'تاريخ الإنشاء', dataKey: 'تاريخ الإنشاء' },
  ];

  return (
    <div className="space-y-6">
      {/* صورة قسم التغذية */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img
          src="https://polished-pony-114.convex.cloud/api/storage/ea5e44bb-1c69-4973-b77a-3395a6550dd4"
          alt="قسم التغذية"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-green-600/80 to-blue-600/80 flex items-center justify-between px-8">
          <div className="text-white">
            <Utensils className="w-12 h-12 mb-2" />
            <h2 className="text-3xl font-bold">قسم التغذية</h2>
            <p className="text-lg">إدارة التغذية للمرضى المنومين</p>
          </div>
          {nutritionRequests.length > 0 && (
            <ExportButton
              data={nutritionRequests}
              filename="طلبات_التغذية"
              sheetName="التغذية"
              title="طلبات قسم التغذية"
              columns={exportColumns}
              formatData={(data) => formatNutritionForExport(data, patients)}
            />
          )}
        </div>
      </div>

      {/* طلبات التغذية المعلقة */}
      {nutritionRequests.filter((req) => req.status === "pending").length > 0 && (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-l from-yellow-600 to-orange-600 px-6 py-4">
            <h3 className="text-xl font-bold text-white">
              طلبات التغذية المعلقة ({nutritionRequests.filter((req) => req.status === "pending").length})
            </h3>
          </div>

          <div className="p-6 space-y-4">
            {nutritionRequests
              .filter((req) => req.status === "pending")
              .map((request) => {
                const patient = patients.find((p) => p._id === request.patientId);
                if (!patient) return null;

                return (
                  <div
                    key={request._id}
                    className="flex items-center justify-between p-4 bg-yellow-50 border border-yellow-200 rounded-xl"
                  >
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{patient.name}</h4>
                      <p className="text-sm text-gray-600">
                        رقم الملف: {patient.medicalFileNumber} | الغرفة: {patient.roomNumber}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        <strong>الملاحظات:</strong> {request.notes || "لا توجد ملاحظات"}
                      </p>
                    </div>
                    <button
                      onClick={() => handleApprove(request._id)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>اعتماد</span>
                    </button>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* قائمة المرضى */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-green-600 to-blue-600 px-6 py-4">
          <h3 className="text-xl font-bold text-white">قائمة المرضى المنومين</h3>
        </div>

        {patients.length === 0 ? (
          <div className="text-center py-16">
            <Utensils className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              لا يوجد مرضى منومين حالياً
            </h3>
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
                    الغرفة/السرير
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    التشخيص
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    مرافق
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    حالة الطلب
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">
                    طباعة كود QR
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {patients.map((patient) => {
                  const patientRequest = nutritionRequests.find(
                    (req) => req.patientId === patient._id
                  );

                  return (
                    <tr key={patient._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {patient.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {patient.medicalFileNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {patient.roomNumber} / {patient.bedNumber}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-700">
                        {patient.diagnosis}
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
                      <td className="px-6 py-4 text-sm">
                        {patientRequest ? (
                          <span
                            className={`px-2 py-1 text-xs font-medium rounded-full ${
                              patientRequest.status === "approved"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {patientRequest.status === "approved" ? (
                              <span className="flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                معتمد
                              </span>
                            ) : (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                معلق
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-gray-400 text-xs">لا يوجد طلب</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button
                          onClick={() => generateQRCode(patient)}
                          className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-green-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all"
                        >
                          <Printer className="w-4 h-4" />
                          <span>طباعة</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
