<template>
  <DashboardLayout :links="links">
    <div class="hero mb-6 animate-in">
      <p class="text-amber-100 text-sm font-semibold mb-1">✦ لوحتي</p>
      <h1 class="text-2xl md:text-3xl font-black">تابع طلباتك وتقدّمك</h1>
      <p class="text-sm text-white/75 mt-2">كل طلبات التقديم وحالتها في مكان واحد.</p>
    </div>
    <div class="grid sm:grid-cols-3 gap-4 mb-8 stagger">
      <div class="stat-card stat-dark"><div class="flex items-center justify-between"><span class="lbl">الطلبات المرسلة</span><span class="ico">📨</span></div><p class="num">{{ applications.length }}</p></div>
      <div class="stat-card stat-green"><div class="flex items-center justify-between"><span class="lbl">مقبولة</span><span class="ico">✓</span></div><p class="num">{{ acceptedCount }}</p></div>
      <div class="stat-card stat-gold"><div class="flex items-center justify-between"><span class="lbl">قيد المراجعة</span><span class="ico">⏳</span></div><p class="num">{{ pendingCount }}</p></div>
    </div>
    <h2 class="font-bold text-lg text-teal-900 mb-3">آخر طلباتي</h2>
    <div v-if="loading" class="skeleton h-20"></div>
    <p v-else-if="!applications.length" class="text-ink/60 text-sm">لم تقدّم على أي فرصة بعد. <router-link to="/opportunities" class="text-teal-700 underline">تصفح الفرص</router-link></p>
    <div class="space-y-3 stagger">
      <div v-for="app in applications" :key="app.id" class="panel flex justify-between items-center px-5 py-4">
        <div class="flex items-center gap-3"><div class="w-10 h-10 rounded-xl avatar-grad grid place-items-center font-black">{{ (app.title || "؟")[0] }}</div><div><p class="font-semibold text-teal-900">{{ app.title }}</p><p class="text-xs text-ink/50">{{ formatDate(app.createdAt) }}</p></div></div>
        <span class="text-xs font-bold rounded-full px-3 py-1" :class="statusClass(app.status)">{{ statusLabel(app.status) }}</span>
      </div>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [
  { to: "/student/dashboard", label: "الرئيسية" }, { to: "/student/profile", label: "الملف الشخصي" },
  { to: "/opportunities", label: "تصفح الفرص" }, { to: "/guidance", label: "الإرشاد الأكاديمي" },
];
const applications = ref([]); const loading = ref(true);
const acceptedCount = computed(() => applications.value.filter((a) => a.status === "approved").length);
const pendingCount = computed(() => applications.value.filter((a) => a.status === "pending").length);
const statusClass = (s) => ({ approved: "bg-teal-50 text-teal-700", rejected: "bg-red-50 text-red-500", pending: "bg-amber-100 text-amber-600" }[s]);
const statusLabel = (s) => ({ approved: "مقبول", rejected: "مرفوض", pending: "قيد المراجعة" }[s]);
const formatDate = (d) => (d ? new Date(d).toLocaleDateString("ar-EG") : "");
onMounted(async () => {
  try { const { data } = await api.get("/students/applications"); applications.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل طلباتك"); }
  finally { loading.value = false; }
});
</script>
