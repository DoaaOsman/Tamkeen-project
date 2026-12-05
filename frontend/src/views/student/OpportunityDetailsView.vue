<template>
  <PublicLayout>
    <div class="bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <router-link to="/opportunities" class="text-sm text-teal-700 hover:underline">&larr; رجوع للفرص</router-link>
        <div v-if="loading" class="skeleton h-72 mt-4"></div>
        <template v-else-if="opportunity">
          <div class="hero mt-4 mb-6 animate-in">
            <div class="flex items-start justify-between gap-3">
              <p class="text-amber-100 text-sm font-semibold mb-1">✦ {{ opportunity.company_name }}</p>
              <span class="status-pill">{{ opportunity.status === "closed" ? "مغلقة" : "مفتوحة" }}</span>
            </div>
            <h1 class="text-2xl md:text-3xl font-black">{{ opportunity.title }}</h1>
            <p class="text-sm text-white/75 mt-2">{{ opportunity.requiredCount }} {{ opportunity.requiredCount > 2 && opportunity.requiredCount < 11 ? "مقاعد" : "مقعد" }} · {{ opportunity.required_skills.length }} مهارات مطلوبة</p>
          </div>

          <div class="grid lg:grid-cols-5 gap-6 items-start">
            <section class="lg:col-span-3 panel p-6 animate-in">
              <div class="section-head"><span class="section-num">1</span><h2 class="font-bold text-teal-900">عن الفرصة</h2></div>
              <p class="text-ink/80 leading-relaxed whitespace-pre-line">{{ opportunity.description || "لا يوجد وصف." }}</p>

              <div class="section-head mt-7"><span class="section-num">2</span><h2 class="font-bold text-teal-900">المهارات المطلوبة</h2></div>
              <div class="flex flex-wrap gap-2">
                <span v-for="skill in opportunity.required_skills" :key="skill" class="chip-skill !text-sm !px-3 !py-1" :class="isMatched(skill) ? 'chip-skill-ok' : ''">
                  {{ isMatched(skill) ? "✓ " : "" }}{{ skill }}
                </span>
              </div>
              <p v-if="isStudent && opportunity.matchPercentage !== undefined" class="text-xs text-ink/50 mt-3">الأخضر: مهارات تملكها · الذهبي: مهارات ينقصك تعلّمها.</p>
            </section>

            <aside class="lg:col-span-2 lg:sticky lg:top-24 panel p-6 text-center animate-in" style="animation-delay: .08s">
              <template v-if="isStudent && opportunity.matchPercentage !== undefined">
                <p class="text-xs font-bold text-ink/50 mb-3">نسبة تطابقك</p>
                <MatchRing :percentage="opportunity.matchPercentage" :size="140" />
                <p class="text-sm text-ink/70 mt-4 leading-relaxed">
                  <template v-if="opportunity.hasApplied">لقد قدّمت على هذه الفرصة.</template>
                  <template v-else-if="!opportunity.totalMatched">لا توجد مهارات مطابقة بعد. <router-link to="/student/profile" class="text-teal-700 underline">أضف مهاراتك</router-link> لرفع النسبة.</template>
                  <template v-else>هذه نسبة تطابق مهاراتك الحالية مع الفرصة.</template>
                </p>
              </template>
              <button v-if="isStudent" class="btn-grad w-full mt-5" :disabled="applying || opportunity.hasApplied || opportunity.status === 'closed'" @click="apply">
                {{ opportunity.hasApplied ? "تم التقديم ✓" : opportunity.status === "closed" ? "الفرصة مغلقة" : applying ? "جاري الإرسال..." : "تقديم على هذه الفرصة" }}
              </button>
              <p v-else-if="!auth.isAuthenticated" class="text-sm text-ink/60 leading-relaxed">
                <router-link to="/login" class="text-teal-700 font-bold">سجّل الدخول</router-link> كطالب للتقديم ومعرفة نسبة تطابقك.
              </p>
              <p v-else class="text-sm text-ink/50">التقديم متاح لحسابات الطلاب فقط.</p>
            </aside>
          </div>
        </template>
      </div>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import PublicLayout from "../../layouts/PublicLayout.vue";
import MatchRing from "../../components/MatchRing.vue";
import api from "../../services/api";
import { useAuthStore } from "../../stores/auth";
import { useToast } from "../../composables/useToast";

const route = useRoute(); const auth = useAuthStore(); const toast = useToast();
const opportunity = ref(null); const loading = ref(true); const applying = ref(false);
const isStudent = computed(() => auth.role === "student");
const isMatched = (skill) => (opportunity.value?.matchedSkills || []).some((m) => m.toLowerCase() === skill.toLowerCase());

onMounted(async () => {
  try { const { data } = await api.get(`/opportunities/${route.params.id}`); opportunity.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل الفرصة"); }
  finally { loading.value = false; }
});
async function apply() {
  applying.value = true;
  try {
    const { data } = await api.post(`/opportunities/${route.params.id}/apply`);
    opportunity.value = { ...opportunity.value, hasApplied: true, matchPercentage: data.matchPercentage, matchedSkills: data.matchedSkills, totalMatched: data.totalMatched };
    toast.success("تم إرسال طلبك بنجاح");
  } catch (err) {
    toast.fromError(err, "تعذر إرسال الطلب");
    if (err.response?.status === 409) {
      try { const { data } = await api.get(`/opportunities/${route.params.id}`); opportunity.value = data; } catch { /* ignore */ }
    }
  } finally { applying.value = false; }
}
</script>
