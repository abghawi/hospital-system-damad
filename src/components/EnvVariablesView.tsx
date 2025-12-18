import { useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Shield, CheckCircle, XCircle, RefreshCw, AlertTriangle, ExternalLink, Copy, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";

export function EnvVariablesView() {
  const getRequiredVars = useAction(api.envVariables.getRequiredEnvVariables);
  const checkEnvVars = useAction(api.envVariables.checkEnvVariables);
  const [requiredVars, setRequiredVars] = useState<any[]>([]);
  const [envStatus, setEnvStatus] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [showValues, setShowValues] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        const vars = await getRequiredVars();
        setRequiredVars(vars);
      } catch (error) {
        const message = error instanceof Error ? error.message : "حدث خطأ";
        toast.error(message);
      } finally {
        setIsInitialLoading(false);
      }
    };
    loadData();
  }, []);

  const handleCheckEnvVars = async () => {
    setIsLoading(true);
    try {
      const result = await checkEnvVars();
      setEnvStatus(result);
      toast.success("تم التحقق من متغيرات البيئة بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("تم النسخ إلى الحافظة");
  };

  const toggleShowValue = (key: string) => {
    setShowValues(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const maskValue = (value: string | undefined) => {
    if (!value) return "غير محدد";
    return "•".repeat(Math.min(value.length, 20));
  };

  if (isInitialLoading) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  const configuredCount = envStatus.filter(v => v.isConfigured).length;
  const totalCount = envStatus.length || requiredVars.length;

  return (
    <div className="space-y-6">
      {/* البطاقة الرئيسية */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-indigo-600 to-purple-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-6 h-6 text-white" />
              <h2 className="text-xl font-bold text-white">متغيرات البيئة</h2>
            </div>
            <button
              onClick={handleCheckEnvVars}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
              <span className="font-medium">تحديث الحالة</span>
            </button>
          </div>
        </div>

        {/* إحصائيات */}
        {envStatus.length > 0 && (
          <div className="bg-gradient-to-l from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {configuredCount} محدد
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <span className="text-sm font-medium text-gray-700">
                    {totalCount - configuredCount} غير محدد
                  </span>
                </div>
              </div>
              <div className="text-sm font-medium text-gray-700">
                الإجمالي: {totalCount}
              </div>
            </div>
          </div>
        )}

        {/* تعليمات */}
        <div className="bg-blue-50 border-b border-blue-100 px-6 py-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-blue-900 mb-1">
                كيفية إضافة متغيرات البيئة
              </h3>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>افتح لوحة تحكم Convex من الرابط أدناه</li>
                <li>انتقل إلى قسم "Settings" ثم "Environment Variables"</li>
                <li>أضف المتغيرات المطلوبة مع قيمها</li>
                <li>احفظ التغييرات وانتظر إعادة النشر التلقائي</li>
              </ol>
              <a
                href="https://dashboard.convex.dev/deployment/settings/environment-variables"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                فتح لوحة التحكم
              </a>
            </div>
          </div>
        </div>

        {/* قائمة المتغيرات المطلوبة */}
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            المتغيرات المطلوبة
          </h3>
          <div className="space-y-4">
            {requiredVars.map((envVar) => {
              const status = envStatus.find(s => s.key === envVar.key);
              const isConfigured = status?.isConfigured || false;
              const showValue = showValues[envVar.key] || false;

              return (
                <div
                  key={envVar.key}
                  className={`rounded-xl border-2 p-4 transition-all ${
                    isConfigured
                      ? "border-green-200 bg-green-50"
                      : "border-red-200 bg-red-50"
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3 flex-1">
                      {isConfigured ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-base font-bold text-gray-900">
                            {envVar.key}
                          </h4>
                          {envVar.required && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              مطلوب
                            </span>
                          )}
                          <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-800 rounded-full">
                            {envVar.category}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">
                          {envVar.description}
                        </p>
                        <p className="text-xs text-gray-600 italic">
                          {envVar.instructions}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => copyToClipboard(envVar.key)}
                      className="p-2 text-gray-600 hover:bg-white rounded-lg transition-colors"
                      title="نسخ اسم المتغير"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>

                  {/* عرض القيمة الحالية */}
                  {status && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 flex-1">
                          <span className="text-xs font-medium text-gray-600">
                            القيمة الحالية:
                          </span>
                          <code className="text-xs font-mono bg-white px-2 py-1 rounded border border-gray-200">
                            {showValue ? status.value || "غير محدد" : maskValue(status.value)}
                          </code>
                        </div>
                        <button
                          onClick={() => toggleShowValue(envVar.key)}
                          className="p-1.5 text-gray-600 hover:bg-white rounded transition-colors"
                          title={showValue ? "إخفاء القيمة" : "إظهار القيمة"}
                        >
                          {showValue ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* بطاقة معلومات إضافية */}
      <div className="bg-gradient-to-l from-purple-50 to-indigo-50 rounded-2xl border border-purple-200 p-6">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-purple-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              معلومات مهمة عن الأمان
            </h3>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-purple-600 mt-1">•</span>
                <span>لا تشارك قيم متغيرات البيئة مع أي شخص</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-600 mt-1">•</span>
                <span>يتم تخزين المتغيرات بشكل آمن في Convex</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-600 mt-1">•</span>
                <span>يمكن للمديرين فقط الوصول إلى هذه الصفحة</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-purple-600 mt-1">•</span>
                <span>تأكد من تحديث المتغيرات بانتظام للحفاظ على الأمان</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
