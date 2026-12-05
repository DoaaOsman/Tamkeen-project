<template>
  <DashboardLayout :links="links">
    <router-link to="/company/dashboard" class="text-sm text-teal-700 hover:underline">&larr; رجوع للوحة</router-link>
    <h1 class="text-2xl font-bold text-teal-900 mt-3 mb-1">المتقدمون (مرتبون حسب نسبة التطابق)</h1>
    <p v-if="opportunity" class="text-sm text-ink/60 mb-6">{{ opportunity.title }} · المقاعد: {{ opportunity.requiredCount }} · {{ opportunity.status === "open" ? "مفتوحة" : "مغلقة" }}</p>
    <div v-if="loading" class="skeleton h-28"></div>
    <p v-else-if="applicants.length === 0" class="text-ink/60">لا يوجد متقدمون بعد.</p>
    <div class="space-y-4 stagger">
      <div v-for="a in applicants" :key="a.applicationId" class="card flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div class="flex items-center gap-4">
          <MatchBadge :percentage="a.matchPercentage" />
          <div>
            <p class="font-medium">{{ a.name }}</p>
            <div class="flex flex-wrap gap-1.5 mt-1">
              <span v-for="s in a.matchedSkills" :key="s" class="text-xs bg-teal-50 text-teal-700 rounded px-2 py-0.5">{{ s }}</span>
              <span v-for="s in a.missingSkills" :key="s" class="text-xs bg-red-50 text-red-500 rounded px-2 py-0.5">{{ s }}</span>
            </div>
          </div>
        </div>
        <div class="flex gap-2 shrink-0">
          <span v-if="a.status !== 'pending'" class="text-xs rounded-full px-3 py-1.5 self-center" :class="a.status === 'approved' ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-500'">
            {{ a.status === "approved" ? "مقبول" : "مرفوض" }}
          </span>
          <template v-else>
            <button @click="decide(a, 'approved')" :disabled="busy" class="btn-primary !py-1.5 !px-4 text-sm">قبول</button>
            <button @click="decide(a, 'rejected')" :disabled="busy" class="btn-outline !py-1.5 !px-4 text-sm">رفض</button>
          </template>
        </div>
      </div>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import MatchBadge from "../../components/MatchBadge.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [{ to: "/company/dashboard", label: "الرئيسية" }, { to: "/company/post", label: "نشر فرصة" }, { to: "/company/profile", label: "ملف الشركة" }];
const route = useRoute(); const applicants = ref([]); const opportunity = ref(null);
const loading = ref(true); const busy = ref(false);

async function load() {
  try {
    const { data } = await api.get(`/opportunities/${route.params.id}/applicants`);
    applicants.value = data.applicants; opportunity.value = data.opportunity;
  } catch (err) { toast.fromError(err, "تعذر تحميل المتقدمين"); }
  finally { loading.value = false; }
}
async function decide(applicant, status) {
  busy.value = true;
  try {
    const { data } = await api.patch(`/opportunities/applications/${applicant.applicationId}`, { status });
    toast.success(data.message);
    if (data.nowClosed) toast.info("اكتمل العدد المطلوب وأُغلقت الفرصة تلقائيًا");
  } catch (err) { toast.fromError(err, "تعذر تحديث الطلب"); }
  finally { busy.value = false; await load(); }
}
onMounted(load);
</script>
