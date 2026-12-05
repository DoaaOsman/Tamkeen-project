<template>
  <DashboardLayout :links="links">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-teal-900">لوحة الشركة</h1>
      <router-link to="/company/post" class="btn-primary">+ نشر فرصة جديدة</router-link>
    </div>
    <div v-if="loading" class="skeleton h-24"></div>
    <p v-else-if="!opportunities.length" class="text-ink/60 text-sm">لم تنشر أي فرصة بعد.</p>
    <div class="space-y-3 stagger">
      <div v-for="op in opportunities" :key="op.id" class="card">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <p class="font-bold text-teal-900">{{ op.title }}</p>
              <span :class="op.status === 'open' ? 'badge-ok' : 'badge-off'">{{ op.status === "open" ? "مفتوحة" : "مغلقة" }}</span>
            </div>
            <p class="text-xs text-ink/50">المقبولون: {{ op.approvedCount }} / {{ op.requiredCount }} · المتقدمون: {{ op.applicantsCount }}</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <router-link :to="`/company/opportunities/${op.id}/applicants`" class="btn-outline !py-1.5 !px-4 text-sm">المتقدمون</router-link>
            <router-link :to="`/company/opportunities/${op.id}/edit`" class="btn-outline !py-1.5 !px-4 text-sm">تعديل</router-link>
            <button class="btn-danger !py-1.5 text-sm" @click="remove(op)">حذف</button>
          </div>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { ref, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";
import { confirmDialog } from "../../composables/useConfirm";

const toast = useToast();
const links = [{ to: "/company/dashboard", label: "الرئيسية" }, { to: "/company/post", label: "نشر فرصة" }, { to: "/company/profile", label: "ملف الشركة" }];
const opportunities = ref([]); const loading = ref(true);

async function load() {
  try { const { data } = await api.get("/opportunities/company/mine"); opportunities.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل الفرص"); }
  finally { loading.value = false; }
}
async function remove(op) {
  const ok = await confirmDialog({ title: "حذف الفرصة", message: `سيتم حذف «${op.title}» وكل طلبات التقديم عليها نهائيًا. هل أنت متأكد؟`, confirmText: "نعم، احذف", danger: true });
  if (!ok) return;
  try { const { data } = await api.delete(`/opportunities/${op.id}`); toast.success(data.message); opportunities.value = opportunities.value.filter((o) => o.id !== op.id); }
  catch (err) { toast.fromError(err, "تعذر حذف الفرصة"); }
}
onMounted(load);
</script>
