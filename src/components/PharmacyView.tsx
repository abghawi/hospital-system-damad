import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Pill, Loader2, Printer } from "lucide-react";
import QRCode from "qrcode";

export function PharmacyView() {
  const patients = useQuery(api.patients.listActivePatients);

  const generateQRCode = async (patient: any) => {
    const patientData = {
      name: patient.name,
      medicalFileNumber: patient.medicalFileNumber,
      roomNumber: patient.roomNumber,
      bedNumber: patient.bedNumber,
      diagnosis: patient.diagnosis,
      specialty: patient.specialty,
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
              <h2>بيانات المريض</h2>
              <img src="${qrCodeDataUrl}" alt="QR Code" />
              <div class="info"><strong>الاسم:</strong> ${patient.name}</div>
              <div class="info"><strong>رقم الملف:</strong> ${patient.medicalFileNumber}</div>
              <div class="info"><strong>الغرفة:</strong> ${patient.roomNumber} - السرير: ${patient.bedNumber}</div>
              <div class="info"><strong>التشخيص:</strong> ${patient.diagnosis}</div>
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

  if (patients === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img
          src="https://polished-pony-114.convex.cloud/api/storage/8d7043c0-74ff-4acd-87cb-e3b65cdfb8bf"
          alt="قسم الصيدلية"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-blue-600/80 to-green-600/80 flex items-center justify-center">
          <div className="text-center text-white">
            <Pill className="w-12 h-12 mx-auto mb-2" />
            <h2 className="text-3xl font-bold">قسم الصيدلية</h2>
            <p className="text-lg">إدارة الأدوية للمرضى المنومين</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-blue-600 to-green-600 px-6 py-4">
          <h3 className="text-xl font-bold text-white">قائمة المرضى المنومين</h3>
        </div>

        {patients.length === 0 ? (
          <div className="text-center py-16">
            <Pill className="w-16 h-16 mx-auto text-gray-400 mb-4" />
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
                    التخصص
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">
                    طباعة كود QR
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
                      {patient.roomNumber} / {patient.bedNumber}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {patient.diagnosis}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {patient.specialty}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => generateQRCode(patient)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-blue-600 to-green-600 text-white rounded-lg hover:shadow-lg transition-all"
                      >
                        <Printer className="w-4 h-4" />
                        <span>طباعة</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
