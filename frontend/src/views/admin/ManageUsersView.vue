<template>
  <DashboardLayout :links="links">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <h1 class="text-2xl font-bold text-teal-900">إدارة المستخدمين</h1>
      <div class="flex gap-2">
        <input v-model="search" class="input-field !py-2 sm:w-56" placeholder="بحث بالاسم أو البريد..." />
        <select v-model="roleFilter" class="input-field !py-2 !w-auto">
          <option value="">الكل</option><option value="student">الطلاب</option><option value="company">الشركات</option><option value="admin">الإدارة</option>
        </select>
      </div>
    </div>
    <div v-if="loading" class="skeleton h-48"></div>
    <div v-else class="card !p-0 overflow-x-auto">
      <table class="w-full text-sm min-w-[720px]">
        <thead><tr class="border-b border-teal-100 text-ink/60">
          <th class="px-4 py-3 font-medium text-start">الاسم</th><th class="px-4 py-3 font-medium text-start">البريد الإلكتروني</th>
          <th class="px-4 py-3 font-medium text-start">النوع</th><th class="px-4 py-3 font-medium text-start">تفاصيل</th>
          <th class="px-4 py-3 font-medium text-start">الحالة</th><th class="px-4 py-3 font-medium text-start">إجراءات</th>
        </tr></thead>
        <transition-group tag="tbody" name="fade-up">
          <tr v-for="u in filtered" :key="u.id" class="border-b border-teal-50 last:border-0 hover:bg-teal-50/40 transition-colors" :class="{ 'opacity-60': !u.isActive }">
            <td class="px-4 py-3 font-medium">{{ u.name }}</td>
            <td class="px-4 py-3 text-ink/70" dir="ltr" style="text-align: right">{{ u.email }}</td>
            <td class="px-4 py-3"><span class="chip">{{ roleLabel(u.role) }}</span></td>
            <td class="px-4 py-3 text-ink/60">{{ details(u) }}</td>
            <td class="px-4 py-3"><span :class="u.isActive ? 'badge-ok' : 'badge-off'">{{ u.isActive ? "نشط" : "معطّل" }}</span></td>
            <td class="px-4 py-3">
              <span v-if="u.id === auth.user?.id" class="text-xs text-ink/40">حسابك</span>
              <div v-else class="flex gap-2">
                <button class="btn-outline !py-1 !px-3 text-xs" @click="toggle(u)">{{ u.isActive ? "تعطيل" : "تفعيل" }}</button>
                <button class="btn-danger !py-1 !px-3 text-xs" @click="remove(u)">حذف</button>
              </div>
            </td>
          </tr>
        </transition-group>
      </table>
      <p v-if="!filtered.length" class="text-center text-sm text-ink/50 py-8">لا يوجد مستخدمون مطابقون.</p>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { majorLabel } from "../../constants/majors";
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useAuthStore } from "../../stores/auth";
import { useToast } from "../../composables/useToast";
import { confirmDialog } from "../../composables/useConfirm";

const toast = useToast(); const auth = useAuthStore();
const links = [{ to: "/admin/dashboard", label: "الرئيسية" }, { to: "/admin/users", label: "المستخدمون" }, { to: "/admin/guidance", label: "الإرشاد الأكاديمي" }];
const users = ref([]); const loading = ref(true); const search = ref(""); const roleFilter = ref("");

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  return users.value.filter((u) => (!roleFilter.value || u.role === roleFilter.value) && (!q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)));
});
const roleLabel = (r) => ({ student: "طالب", company: "شركة", admin: "إدارة" }[r] || r);
const details = (u) => (u.role === "student" ? (u.academicYear ? `${majorLabel(u.major) ? majorLabel(u.major) + " · " : ""}المستوى ${u.academicYear}` : "—") : u.role === "company" ? (u.companyName || "—") : "—");

async function load() {
  try { const { data } = await api.get("/admin/users"); users.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل المستخدمين"); }
  finally { loading.value = false; }
}
async function toggle(u) {
  const next = !u.isActive;
  const ok = await confirmDialog({
    title: next ? "تفعيل الحساب" : "تعطيل الحساب",
    message: next ? `سيتمكن «${u.name}» من تسجيل الدخول مجددًا.` : `لن يتمكن «${u.name}» من تسجيل الدخول حتى يُعاد تفعيل حسابه.`,
    confirmText: next ? "تفعيل" : "تعطيل", danger: !next,
  });
  if (!ok) return;
  try { const { data } = await api.patch(`/admin/users/${u.id}/status`, { isActive: next }); u.isActive = next ? 1 : 0; toast.success(data.message); }
  catch (err) { toast.fromError(err, "تعذر تغيير حالة الحساب"); }
}
async function remove(u) {
  const ok = await confirmDialog({ title: "حذف الحساب", message: `سيتم حذف «${u.name}» وكل بياناته نهائيًا ولا يمكن التراجع. هل أنت متأكد؟`, confirmText: "نعم، احذف", danger: true });
  if (!ok) return;
  try { const { data } = await api.delete(`/admin/users/${u.id}`); users.value = users.value.filter((x) => x.id !== u.id); toast.success(data.message); }
  catch (err) { toast.fromError(err, "تعذر حذف الحساب"); }
}
onMounted(load);
</script>
