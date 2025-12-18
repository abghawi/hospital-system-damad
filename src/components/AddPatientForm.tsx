import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { UserPlus, Loader2 } from "lucide-react";

export function AddPatientForm() {
  const addPatient = useMutation(api.patients.addPatient);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    medicalFileNumber: "",
    nationality: "سعودي",
    customNationality: "",
    roomNumber: "",
    bedNumber: "",
    diagnosis: "",
    specialty: "",
    hasCompanion: false,
    admissionDate: new Date().toISOString().split("T")[0],
  });

  const nationalities = ["سعودي", "يمني", "باكستاني", "مصري", "بنجلاديشي", "أخرى"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const nationality =
        formData.nationality === "أخرى"
          ? formData.customNationality
          : formData.nationality;

      await addPatient({
        name: formData.name,
        medicalFileNumber: formData.medicalFileNumber,
        nationality,
        roomNumber: formData.roomNumber,
        bedNumber: formData.bedNumber,
        diagnosis: formData.diagnosis,
        specialty: formData.specialty,
        hasCompanion: formData.hasCompanion,
        admissionDate: formData.admissionDate,
      });

      toast.success("تم إضافة المريض بنجاح");
      
      // إعادة تعيين النموذج
      setFormData({
        name: "",
        medicalFileNumber: "",
        nationality: "سعودي",
        customNationality: "",
        roomNumber: "",
        bedNumber: "",
        diagnosis: "",
        specialty: "",
        hasCompanion: false,
        admissionDate: new Date().toISOString().split("T")[0],
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ أثناء إضافة المريض";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-green-600 rounded-xl flex items-center justify-center">
          <UserPlus className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">إضافة مريض جديد</h2>
          <p className="text-gray-600">أدخل بيانات المريض المنوم</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* اسم المريض */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              اسم المريض <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل اسم المريض"
            />
          </div>

          {/* رقم الملف الطبي */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رقم الملف الطبي <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.medicalFileNumber}
              onChange={(e) =>
                setFormData({ ...formData, medicalFileNumber: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل رقم الملف الطبي"
            />
          </div>

          {/* الجنسية */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              الجنسية <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={formData.nationality}
              onChange={(e) =>
                setFormData({ ...formData, nationality: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            >
              {nationalities.map((nat) => (
                <option key={nat} value={nat}>
                  {nat}
                </option>
              ))}
            </select>
          </div>

          {/* جنسية أخرى */}
          {formData.nationality === "أخرى" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                حدد الجنسية <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.customNationality}
                onChange={(e) =>
                  setFormData({ ...formData, customNationality: e.target.value })
                }
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                placeholder="أدخل الجنسية"
              />
            </div>
          )}

          {/* رقم الغرفة */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رقم الغرفة <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.roomNumber}
              onChange={(e) =>
                setFormData({ ...formData, roomNumber: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل رقم الغرفة"
            />
          </div>

          {/* رقم السرير */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رقم السرير <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.bedNumber}
              onChange={(e) =>
                setFormData({ ...formData, bedNumber: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل رقم السرير"
            />
          </div>

          {/* التشخيص */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              التشخيص <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.diagnosis}
              onChange={(e) =>
                setFormData({ ...formData, diagnosis: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل التشخيص"
            />
          </div>

          {/* التخصص */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              التخصص <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.specialty}
              onChange={(e) =>
                setFormData({ ...formData, specialty: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
              placeholder="أدخل التخصص"
            />
          </div>

          {/* تاريخ الدخول */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              تاريخ الدخول <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              required
              value={formData.admissionDate}
              onChange={(e) =>
                setFormData({ ...formData, admissionDate: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
            />
          </div>

          {/* وجود مرافق */}
          <div className="flex items-center gap-3 md:col-span-2">
            <input
              type="checkbox"
              id="hasCompanion"
              checked={formData.hasCompanion}
              onChange={(e) =>
                setFormData({ ...formData, hasCompanion: e.target.checked })
              }
              className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="hasCompanion" className="text-sm font-medium text-gray-700">
              يوجد مرافق
            </label>
          </div>
        </div>

        {/* زر الإرسال */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full px-6 py-4 bg-gradient-to-l from-blue-600 to-green-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري الإضافة...</span>
            </>
          ) : (
            <>
              <UserPlus className="w-5 h-5" />
              <span>إضافة المريض</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
