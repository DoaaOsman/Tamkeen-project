<template>
  <PublicLayout>
    <div class="bg-white">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div class="hero mb-6 animate-in">
          <p class="text-amber-100 text-sm font-semibold mb-1">✦ فرص التدريب والتوظيف</p>
          <h1 class="text-2xl md:text-3xl font-black">اعثر على الفرصة التي تناسب مهاراتك</h1>
          <p class="text-sm text-white/75 mt-2">قدّم بضغطة واحدة، وشاهد نسبة تطابقك مع كل فرصة.</p>
        </div>

        <div class="search-pill mb-2">
          <span class="text-amber-600">🔍</span>
          <input v-model="search" type="text" placeholder="ابحث بالعنوان أو المهارة..." aria-label="بحث في الفرص" />
          <span v-if="!loading" class="text-xs text-ink/50 shrink-0">{{ filtered.length }} فرصة</span>
        </div>

        <div v-if="loading" class="grid md:grid-cols-2 gap-5 mt-6">
          <div v-for="n in 4" :key="n" class="skeleton h-56"></div>
        </div>
        <p v-else-if="filtered.length === 0" class="text-ink/60 text-center py-16">لا توجد فرص مطابقة حاليًا.</p>
        <div v-else class="grid md:grid-cols-2 gap-5 mt-6 stagger">
          <router-link v-for="op in filtered" :key="op.id" :to="`/opportunities/${op.id}`" class="panel opp-card">
            <div class="flex items-start gap-3">
              <div class="w-12 h-12 rounded-2xl avatar-grad grid place-items-center text-xl font-black shrink-0">{{ (op.company_name || "؟")[0] }}</div>
              <div class="min-w-0 flex-1">
                <h2 class="font-bold text-teal-900 leading-snug">{{ op.title }}</h2>
                <p class="text-xs text-ink/50 mt-0.5">{{ op.company_name }}</p>
              </div>
              <MatchRing v-if="op.matchPercentage !== undefined" :percentage="op.matchPercentage" :size="56" />
            </div>
            <p class="text-sm text-ink/65 mt-3 line-clamp-2 min-h-[2.5rem] leading-relaxed">{{ op.description }}</p>
            <div class="flex flex-wrap gap-1.5 mt-3">
              <span v-for="skill in op.required_skills.slice(0, 5)" :key="skill" class="chip-skill">{{ skill }}</span>
              <span v-if="op.required_skills.length > 5" class="text-xs text-ink/50 self-center">+{{ op.required_skills.length - 5 }}</span>
            </div>
            <div class="flex items-center justify-between mt-4 pt-3 border-t border-teal-100 text-sm">
              <span class="text-ink/55">{{ op.requiredCount }} {{ op.requiredCount > 2 && op.requiredCount < 11 ? "مقاعد" : "مقعد" }}</span>
              <span class="font-bold text-teal-700">عرض التفاصيل ←</span>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref, computed, onMounted } from "vue";
import PublicLayout from "../../layouts/PublicLayout.vue";
import MatchRing from "../../components/MatchRing.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const opportunities = ref([]); const loading = ref(true); const search = ref("");
const filtered = computed(() => {
  const q = search.value.trim().toLowerCase();
  if (!q) return opportunities.value;
  return opportunities.value.filter((o) => o.title.toLowerCase().includes(q) || o.required_skills.some((s) => s.toLowerCase().includes(q)));
});
onMounted(async () => {
  try { const { data } = await api.get("/opportunities"); opportunities.value = data; }
  catch (err) { toast.fromError(err, "تعذر تحميل الفرص"); }
  finally { loading.value = false; }
});
</script>
