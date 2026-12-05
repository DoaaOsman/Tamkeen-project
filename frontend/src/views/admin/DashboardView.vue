<template>
  <DashboardLayout :links="links">
    <div class="hero mb-6 animate-in">
      <p class="text-amber-100 text-sm font-semibold mb-1">✦ لوحة الإدارة</p>
      <h1 class="text-2xl md:text-3xl font-black">نظرة عامة على المنصة</h1>
      <p class="text-sm text-white/75 mt-2">إحصائيات المستخدمين وأدوات الإدارة في مكان واحد.</p>
    </div>
    <div class="grid sm:grid-cols-3 gap-4 stagger">
      <div class="stat-card stat-green"><div class="flex items-center justify-between"><span class="lbl">إجمالي المستخدمين</span><span class="ico">👥</span></div><p class="num">{{ stats.users }}</p></div>
      <div class="stat-card stat-gold"><div class="flex items-center justify-between"><span class="lbl">الشركات</span><span class="ico">🏢</span></div><p class="num">{{ stats.companies }}</p></div>
      <div class="stat-card stat-dark"><div class="flex items-center justify-between"><span class="lbl">الطلاب</span><span class="ico">🎓</span></div><p class="num">{{ stats.students }}</p></div>
    </div>
    <div class="grid sm:grid-cols-2 gap-4 mt-6 stagger">
      <router-link to="/admin/users" class="panel link-card link-big">
        <div><h2 class="font-bold text-teal-900 text-xl mb-1.5">إدارة المستخدمين</h2><p class="text-sm text-ink/60">عرض الحسابات وتعطيلها أو حذفها</p></div>
        <span class="text-teal-700 font-extrabold text-2xl">←</span>
      </router-link>
      <router-link to="/admin/guidance" class="panel link-card link-big">
        <div><h2 class="font-bold text-teal-900 text-xl mb-1.5">إدارة الإرشاد الأكاديمي</h2><p class="text-sm text-ink/60">تحديد مهارات كل مرحلة والموارد التعليمية</p></div>
        <span class="text-teal-700 font-extrabold text-2xl">←</span>
      </router-link>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [{ to: "/admin/dashboard", label: "الرئيسية" }, { to: "/admin/users", label: "المستخدمون" }, { to: "/admin/guidance", label: "الإرشاد الأكاديمي" }];
const users = ref([]);
const stats = computed(() => ({ users: users.value.length, companies: users.value.filter((u) => u.role === "company").length, students: users.value.filter((u) => u.role === "student").length }));
onMounted(async () => {
  try { const { data } = await api.get("/admin/users"); users.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل الإحصائيات"); }
});
</script>
