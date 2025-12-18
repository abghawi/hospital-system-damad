"use client";
import { useAuthActions } from "@convex-dev/auth/react";
import { useState } from "react";
import { toast } from "sonner";

export function CustomSignInForm() {
  const { signIn } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);

  return (
    <div
      className="flex items-center justify-center relative"
      style={{
        maxWidth: '100vw',
        overflow: 'hidden',
        minHeight: 'auto',
        padding: '2rem'
      }}
    >
      {/* Decorative gradient circles */}
      <div
        className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #ffffff, transparent)',
          transform: 'translate(30%, -30%)',
          filter: 'blur(40px)'
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-48 h-48 opacity-10 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, #ffffff, transparent)',
          transform: 'translate(-30%, 30%)',
          filter: 'blur(30px)'
        }}
      />

      {/* Auth card */}
      <div
        className="w-full rounded-2xl shadow-2xl overflow-hidden relative z-10"
        style={{
          maxWidth: '28rem',
          margin: '0 auto',
          background: 'linear-gradient(to bottom, #FFFFFF, #FAFAFA)'
        }}
      >
        <div className="p-8">
          <h2 className="text-2xl font-bold mb-2 text-center" style={{ color: '#111827' }}>
            تسجيل الدخول
          </h2>
          <p className="text-sm mb-6 text-center" style={{ color: '#6B7280' }}>
            سجل دخولك للوصول إلى النظام
          </p>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitting(true);
              const formData = new FormData(e.target as HTMLFormElement);
              formData.set("flow", "signIn");
              void signIn("password", formData).catch((error) => {
                let toastTitle = "";
                if (error.message.includes("InvalidAccountId")) {
                  toastTitle = "الحساب غير موجود. يرجى التواصل مع مدير النظام.";
                } else if (error.message.includes("Invalid password")) {
                  toastTitle = "كلمة المرور غير صحيحة. يرجى المحاولة مرة أخرى.";
                } else {
                  toastTitle = "فشل تسجيل الدخول. يرجى التحقق من البيانات.";
                }
                toast.error(toastTitle);
                setSubmitting(false);
              });
            }}
          >
            <div>
              <label className="block text-sm font-medium mb-2 text-right" style={{ color: '#374151' }}>
                اسم المستخدم
              </label>
              <input
                type="text"
                name="email"
                placeholder="اسم المستخدم"
                required
                className="w-full px-4 py-3 rounded-lg transition-all duration-200 outline-none text-right"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid rgba(229, 231, 235, 0.7)',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(59, 130, 246, 0.3)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(229, 231, 235, 0.7)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.04)';
                }}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-right" style={{ color: '#374151' }}>
                كلمة المرور
              </label>
              <input
                type="password"
                name="password"
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-lg transition-all duration-200 outline-none text-right"
                style={{
                  background: '#FFFFFF',
                  border: '1px solid rgba(229, 231, 235, 0.7)',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(59, 130, 246, 0.3)';
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.1)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = '1px solid rgba(229, 231, 235, 0.7)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.04)';
                }}
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-4 py-3 rounded-lg font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              style={{
                background: 'linear-gradient(to right, #3B82F6, #2563EB)',
                color: '#FFFFFF',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                transform: 'translateY(0)'
              }}
              onMouseEnter={(e) => {
                if (!submitting) {
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(59, 130, 246, 0.4)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {submitting ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
            </button>
          </form>

          <div className="mt-6 text-center text-sm" style={{ color: '#6B7280' }}>
            <p>ليس لديك حساب؟ تواصل مع مدير النظام</p>
          </div>
        </div>
      </div>
    </div>
  );
}
