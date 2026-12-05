<template>
  <PublicLayout>
    <div class="bg-white">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div class="hero mb-6 animate-in">
          <p class="text-amber-100 text-sm font-semibold mb-1">✦ الإرشاد الأكاديمي</p>
          <h1 class="text-2xl md:text-3xl font-black">أين أنت من متطلبات مرحلتك؟</h1>
          <p class="text-sm text-white/75 mt-2">مقارنة مهاراتك الحالية بمتطلبات مرحلتك الدراسية.</p>
        </div>
        <div v-if="loading" class="skeleton h-40"></div>
        <div v-else-if="noMajor" class="panel p-8 text-center animate-in">
          <p class="font-bold text-teal-900 text-lg mb-2">اختر تخصصك أولًا</p>
          <p class="text-sm text-ink/60 mb-5">متطلبات الإرشاد تختلف حسب التخصص، حدّده من ملفك الشخصي.</p>
          <router-link to="/student/profile" class="btn-grad inline-block">اذهب إلى الملف الشخصي</router-link>
        </div>
        <template v-else>
          <div class="panel p-6 mb-6 flex items-center gap-6 animate-in">
            <MatchRing :percentage="gap.matchPercentage" :size="110" />
            <div>
              <p class="font-bold text-teal-900 text-lg">{{ gap.totalMatched }} من {{ gap.totalRequired }} مهارة متوفرة لديك</p>
              <p class="text-sm text-ink/60 mt-1">
                <template v-if="!gap.totalRequired">لم تُحدَّد متطلبات لمرحلتك بعد.</template>
                <template v-else>استمر في التعلم لسد الفجوة المتبقية</template>
              </p>
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-5 stagger">
            <div class="panel p-6">
              <div class="section-head"><span class="section-num">✓</span><h2 class="font-bold text-teal-900">مهارات متوفرة</h2></div>
              <p v-if="!gap.matchedSkills.length" class="text-sm text-ink/50">لا توجد بعد.</p>
              <div class="flex flex-wrap gap-2"><span v-for="s in gap.matchedSkills" :key="s" class="chip-skill chip-skill-ok !text-sm !px-3 !py-1">✓ {{ s }}</span></div>
            </div>
            <div class="panel p-6">
              <div class="section-head"><span class="section-num" style="background: linear-gradient(135deg, #8A6A1D, #CBA135)">!</span><h2 class="font-bold text-amber-600">الفجوة المطلوب سدها</h2></div>
              <p v-if="!gap.missingSkills.length" class="text-sm text-ink/50">لا توجد فجوة 🎉</p>
              <ul class="space-y-3 text-sm">
                <li v-for="s in gap.missingSkills" :key="s">
                  <span class="chip-skill !text-sm !px-3 !py-1">{{ s }}</span>
                  <a v-for="r in gap.resources?.[s] || []" :key="r.title" :href="r.url" target="_blank" rel="noopener" class="block text-teal-700 hover:underline text-xs mt-1.5 mr-1">↗ {{ r.title }} — {{ r.provider }}</a>
                </li>
              </ul>
            </div>
          </div>
        </template>
      </div>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref, onMounted } from "vue";
import PublicLayout from "../../layouts/PublicLayout.vue";
import MatchRing from "../../components/MatchRing.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const loading = ref(true); const noMajor = ref(false);
const gap = ref({ matchPercentage: 0, matchedSkills: [], missingSkills: [], totalMatched: 0, totalRequired: 0, resources: {} });
onMounted(async () => {
  try { const { data } = await api.get("/guidance/my-gap"); gap.value = data; }
  catch (err) {
    if (err.response?.data?.code === "NO_MAJOR") noMajor.value = true;
    else toast.fromError(err, "تعذر تحميل تحليل الفجوة");
  }
  finally { loading.value = false; }
});
</script>
