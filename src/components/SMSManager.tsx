import { useQuery, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Loader2, MessageSquare, Send, CheckCircle, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export function SMSManager() {
  const smsLogs = useQuery(api.smsQueries.getSMSLogs);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const sendCustomSMS = useAction(api.nanoBanana.sendCustomSMS);
  
  const [phoneNumber, setPhoneNumber] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSendSMS = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!phoneNumber || !message) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    if (!loggedInUser) {
      toast.error("يجب تسجيل الدخول أولاً");
      return;
    }

    setSending(true);
    try {
      await sendCustomSMS({
        userId: loggedInUser._id,
        phoneNumber,
        message,
      });
      toast.success("تم إرسال الرسالة بنجاح! ✅");
      setPhoneNumber("");
      setMessage("");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(errorMessage);
    } finally {
      setSending(false);
    }
  };

  if (smsLogs === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const statusIcons: Record<string, React.ReactNode> = {
    sent: <CheckCircle className="w-4 h-4 text-green-600" />,
    failed: <XCircle className="w-4 h-4 text-red-600" />,
    pending: <Clock className="w-4 h-4 text-yellow-600" />,
  };

  const statusColors: Record<string, string> = {
    sent: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
    pending: "bg-yellow-100 text-yellow-800",
  };

  const statusLabels: Record<string, string> = {
    sent: "تم الإرسال",
    failed: "فشل",
    pending: "قيد الإرسال",
  };

  return (
    <div className="space-y-6">
      {/* صورة قسم الرسائل القصيرة */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg">
        <img
          src="https://images.pexels.com/photos/147413/twitter-facebook-together-exchange-of-information-147413.jpeg"
          alt="إدارة الرسائل القصيرة"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-purple-600/80 to-blue-600/80 flex items-center justify-center">
          <div className="text-center text-white">
            <MessageSquare className="w-12 h-12 mx-auto mb-2" />
            <h2 className="text-3xl font-bold">إدارة الرسائل القصيرة</h2>
            <p className="text-lg">إرسال الإشعارات عبر Nano Banana SMS</p>
          </div>
        </div>
      </div>

      {/* نموذج إرسال رسالة جديدة */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-6 border-2 border-purple-200 shadow-lg">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Send className="w-6 h-6 text-purple-600" />
          إرسال رسالة قصيرة جديدة
        </h3>
        <form onSubmit={handleSendSMS} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              رقم الهاتف (بصيغة 966XXXXXXXXX)
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="مثال: 966501234567"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              disabled={sending}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              نص الرسالة
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              rows={5}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              disabled={sending}
            />
            <p className="text-sm text-gray-500 mt-1">
              عدد الأحرف: {message.length}
            </p>
          </div>
          <button
            type="submit"
            disabled={sending || !phoneNumber || !message}
            className="w-full px-6 py-3 bg-gradient-to-l from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                جاري الإرسال...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                إرسال الرسالة
              </>
            )}
          </button>
        </form>
      </div>

      {/* إحصائيات الرسائل */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">رسائل ناجحة</p>
              <p className="text-3xl font-bold mt-1">
                {smsLogs.filter(log => log.status === "sent").length}
              </p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm">رسائل فاشلة</p>
              <p className="text-3xl font-bold mt-1">
                {smsLogs.filter(log => log.status === "failed").length}
              </p>
            </div>
            <XCircle className="w-12 h-12 text-red-200" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">إجمالي الرسائل</p>
              <p className="text-3xl font-bold mt-1">{smsLogs.length}</p>
            </div>
            <MessageSquare className="w-12 h-12 text-blue-200" />
          </div>
        </div>
      </div>

      {/* سجل الرسائل */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-purple-600 to-blue-600 px-6 py-4 flex items-center gap-3">
          <MessageSquare className="w-6 h-6 text-white" />
          <h3 className="text-xl font-bold text-white">سجل الرسائل المرسلة</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-b from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  التاريخ والوقت
                </th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  رقم الهاتف
                </th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  الرسالة
                </th>
                <th className="px-6 py-3 text-start text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  الحالة
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {smsLogs.map((log) => (
                <tr key={log._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(log.sentAt).toLocaleString("ar-SA")}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900 font-mono">
                    {log.phoneNumber}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-md truncate">
                    {log.message}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full flex items-center gap-1 w-fit ${statusColors[log.status]}`}>
                      {statusIcons[log.status]}
                      {statusLabels[log.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {smsLogs.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            لا يوجد رسائل مرسلة بعد
          </div>
        )}
      </div>

      {/* معلومات Nano Banana */}
      <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 border border-yellow-200">
        <h4 className="text-lg font-bold text-yellow-900 mb-3 flex items-center gap-2">
          🍌 معلومات Nano Banana API
        </h4>
        <ul className="space-y-2 text-sm text-yellow-800">
          <li className="flex items-start gap-2">
            <span className="text-yellow-600 font-bold">•</span>
            <span>يجب تكوين <strong>NANO_BANANA_API_KEY</strong> في متغيرات البيئة</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-yellow-600 font-bold">•</span>
            <span>يمكن تكوين <strong>NANO_BANANA_SENDER_ID</strong> لتخصيص اسم المرسل</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-yellow-600 font-bold">•</span>
            <span>رقم الهاتف يجب أن يكون بصيغة 966XXXXXXXXX (للسعودية)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-yellow-600 font-bold">•</span>
            <span>يتم حفظ سجل كامل لجميع الرسائل المرسلة</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
