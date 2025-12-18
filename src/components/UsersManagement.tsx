import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Settings, Trash2, UserPlus, Loader2, Shield, Users as UsersIcon, Edit, Key } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";
import { useState } from "react";

export function UsersManagement() {
  const users = useQuery(api.userRoles.getAllUsersWithRoles);
  const assignRole = useMutation(api.userRoles.assignRole);
  const deleteUser = useMutation(api.userRoles.deleteUser);
  const updateUser = useMutation(api.userRoles.updateUser);
  const createNewUser = useAction(api.userRoles.createNewUser);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<Id<"users"> | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "" });
  
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    name: "",
    role: "nurse" as "nurse" | "doctor" | "nutrition_manager" | "nutrition_specialist" | "pharmacy" | "admin",
  });

  const handleAssignRole = async (
    userId: Id<"users">,
    role: "nurse" | "doctor" | "nutrition_manager" | "nutrition_specialist" | "pharmacy" | "admin"
  ) => {
    try {
      await assignRole({ userId, role });
      toast.success("تم تعيين الدور بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const handleDeleteUser = async (userId: Id<"users">) => {
    if (!confirm("هل أنت متأكد من حذف هذا المستخدم؟")) return;

    try {
      await deleteUser({ userId });
      toast.success("تم حذف المستخدم بنجاح");
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newUser.username || !newUser.password || !newUser.name) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    if (newUser.password.length < 6) {
      toast.error("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    try {
      await createNewUser({
        username: newUser.username,
        password: newUser.password,
        name: newUser.name,
        role: newUser.role,
      });
      toast.success("تم إنشاء المستخدم بنجاح");
      setShowAddForm(false);
      setNewUser({ username: "", password: "", name: "", role: "nurse" });
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  const startEditUser = (user: any) => {
    setEditingUser(user._id);
    setEditForm({ name: user.name, email: user.email });
  };

  const handleUpdateUser = async (userId: Id<"users">) => {
    try {
      await updateUser({
        userId,
        name: editForm.name,
        email: editForm.email,
      });
      toast.success("تم تحديث بيانات المستخدم بنجاح");
      setEditingUser(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : "حدث خطأ";
      toast.error(message);
    }
  };

  if (users === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
      </div>
    );
  }

  const roleLabels: Record<string, string> = {
    nurse: "ممرض/ممرضة",
    doctor: "طبيب",
    nutrition_manager: "مسؤول قسم التغذية",
    nutrition_specialist: "أخصائي قسم التغذية",
    pharmacy: "صيدلي",
    admin: "مدير النظام",
  };

  return (
    <div className="space-y-6">
      {/* البطاقة الرئيسية */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-orange-600 to-red-600 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Settings className="w-6 h-6 text-white" />
              <h2 className="text-xl font-bold text-white">إدارة المستخدمين</h2>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span className="font-medium">إضافة مستخدم</span>
            </button>
          </div>
        </div>

        {/* نموذج إضافة مستخدم */}
        {showAddForm && (
          <div className="bg-gradient-to-l from-orange-50 to-red-50 border-b border-orange-200 p-6">
            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    اسم المستخدم (البريد الإلكتروني)
                  </label>
                  <input
                    type="text"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                    placeholder="username@example.com"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    كلمة المرور (6 أحرف على الأقل)
                  </label>
                  <input
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                    placeholder="••••••"
                    required
                    minLength={6}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الاسم الكامل
                  </label>
                  <input
                    type="text"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                    placeholder="الاسم الكامل"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الدور الوظيفي
                  </label>
                  <select
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                  >
                    <option value="nurse">ممرض/ممرضة</option>
                    <option value="doctor">طبيب</option>
                    <option value="nutrition_manager">مسؤول قسم التغذية</option>
                    <option value="nutrition_specialist">أخصائي قسم التغذية</option>
                    <option value="pharmacy">صيدلي</option>
                    <option value="admin">مدير النظام</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-gradient-to-l from-orange-600 to-red-600 text-white rounded-lg hover:shadow-lg transition-all"
                >
                  إنشاء المستخدم
                </button>
              </div>
            </form>
          </div>
        )}

        {/* قائمة المستخدمين */}
        {users.length === 0 ? (
          <div className="text-center py-16">
            <UsersIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              لا يوجد مستخدمين
            </h3>
            <p className="text-gray-600">قم بإضافة مستخدم جديد للبدء</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    اسم المستخدم
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    الاسم
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    الدور الحالي
                  </th>
                  <th className="px-6 py-4 text-start text-xs font-semibold text-gray-700 uppercase">
                    تعيين دور جديد
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase">
                    الإجراءات
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm">
                      {editingUser === user._id ? (
                        <input
                          type="text"
                          value={editForm.email}
                          onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                        />
                      ) : (
                        <span className="font-medium text-gray-900">{user.email}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {editingUser === user._id ? (
                        <input
                          type="text"
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="px-3 py-1 border border-gray-300 rounded-lg text-sm"
                        />
                      ) : (
                        <span className="text-gray-700">{user.name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {user.role ? (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 inline-flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          {roleLabels[user.role]}
                        </span>
                      ) : (
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                          لا يوجد دور
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        onChange={(e) =>
                          handleAssignRole(user._id, e.target.value as any)
                        }
                        className="px-3 py-2 text-sm rounded-lg border border-gray-300 focus:border-orange-500 focus:ring-2 focus:ring-orange-200 transition-all"
                        defaultValue=""
                      >
                        <option value="" disabled>
                          اختر دور...
                        </option>
                        <option value="nurse">ممرض/ممرضة</option>
                        <option value="doctor">طبيب</option>
                        <option value="nutrition_manager">مسؤول قسم التغذية</option>
                        <option value="nutrition_specialist">أخصائي قسم التغذية</option>
                        <option value="pharmacy">صيدلي</option>
                        <option value="admin">مدير النظام</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {editingUser === user._id ? (
                          <>
                            <button
                              onClick={() => handleUpdateUser(user._id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="حفظ"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => setEditingUser(null)}
                              className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                              title="إلغاء"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => startEditUser(user)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="تعديل"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="حذف"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* بطاقة معلومات */}
      <div className="bg-gradient-to-l from-orange-50 to-red-50 rounded-2xl border border-orange-200 p-6">
        <div className="flex items-start gap-3">
          <Shield className="w-6 h-6 text-orange-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              معلومات عن الأدوار والصلاحيات
            </h3>
            <ul className="text-sm text-gray-700 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>ممرض/ممرضة:</strong> يمكنه إضافة وعرض المرضى</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>طبيب:</strong> يمكنه إضافة وعرض المرضى</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>مسؤول قسم التغذية:</strong> يمكنه عرض وإدارة طلبات التغذية</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>أخصائي قسم التغذية:</strong> يمكنه عرض طلبات التغذية</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>صيدلي:</strong> يمكنه عرض قائمة المرضى</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600 mt-1">•</span>
                <span><strong>مدير النظام:</strong> صلاحيات كاملة - إضافة مستخدمين، تعديل، حذف، إدارة الصلاحيات</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
