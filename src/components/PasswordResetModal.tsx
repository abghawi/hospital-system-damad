import { useState } from "react";
import { useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { X, Mail, Key, Send, CheckCircle } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";

interface PasswordResetModalProps {
  userId: Id<"users">;
  userEmail: string;
  userName: string;
  onClose: () => void;
}

export function PasswordResetModal({ userId, userEmail, userName, onClose }: PasswordResetModalProps) {
  const [step, setStep] = useState<"send" | "verify">("send");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const sendResetCode = useAction(api.passwordReset.sendResetCode);
  const resetPassword = useAction(api.passwordReset.resetPassword);

  const handleSendCode = async () => {
    setLoading(true);
    try {
      await sendResetCode({ userId, userEmail });
      toast.success("تم إرسال رمز التحقق إلى البريد الإلكتروني");
      setStep("verify");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ في إرسال الرمز";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!code || code.length !== 6) {
      toast.error("يرجى إدخال رمز التحقق المكون من 6 أرقام");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("كلمات المرور غير متطابقة");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ userId, code, newPassword });
      toast.success("تم إعادة تعيين كلمة المرور بنجاح! ✅");
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        {/* الهيدر */}
        <div className="bg-gradient-to-l from-blue-600 to-purple-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Key className="w-6 h-6 text-white" />
            <h3 className="text-xl font-bold text-white">إعادة تعيين كلمة المرور</h3>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* المحتوى */}
        <div className="p-6">
          {/* معلومات المستخدم */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-4 mb-6 border border-blue-100">
            <p className="text-sm text-gray-600 mb-1">المستخدم:</p>
            <p className="font-bold text-gray-900">{userName}</p>
            <p className="text-sm text-gray-600 mt-2 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              {userEmail}
            </p>
          </div>

          {step === "send" ? (
            // خطوة إرسال الرمز
            <div className="space-y-4">
              <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                <p className="text-sm text-yellow-800 flex items-start gap-2">
                  <span className="text-yellow-600 font-bold">ℹ️</span>
                  <span>
                    سيتم إرسال رمز تحقق مكون من 6 أرقام إلى البريد الإلكتروني للمستخدم.
                    الرمز صالح لمدة 15 دقيقة فقط.
                  </span>
                </p>
              </div>

              <button
                onClick={handleSendCode}
                disabled={loading}
                className="w-full px-6 py-3 bg-gradient-to-l from-blue-600 to-purple-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    جاري الإرسال...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    إرسال رمز التحقق
                  </>
                )}
              </button>
            </div>
          ) : (
            // خطوة إدخال الرمز وكلمة المرور الجديدة
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="bg-green-50 rounded-xl p-4 border border-green-200 mb-4">
                <p className="text-sm text-green-800 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  تم إرسال الرمز بنجاح! تحقق من البريد الإلكتروني.
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  رمز التحقق (6 أرقام)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-2xl font-bold tracking-widest"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  كلمة المرور الجديدة
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور الجديدة"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                  minLength={6}
                />
                <p className="text-xs text-gray-500 mt-1">6 أحرف على الأقل</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  تأكيد كلمة المرور
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="أعد إدخال كلمة المرور"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep("send")}
                  className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-300 transition-colors"
                >
                  رجوع
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-6 py-3 bg-gradient-to-l from-green-600 to-blue-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      جاري التحديث...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      تأكيد
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
