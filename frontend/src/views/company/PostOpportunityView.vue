<template>
  <DashboardLayout :links="links">
    <div class="hero mb-6 animate-in">
      <p class="text-amber-100 text-sm font-semibold mb-1">✦ {{ isEdit ? "تحديث فرصة قائمة" : "فرصة جديدة" }}</p>
      <h1 class="text-2xl md:text-3xl font-black">{{ isEdit ? "تعديل الفرصة" : "انشر فرصتك واعثر على المتدرب المناسب" }}</h1>
      <p class="text-sm text-white/75 mt-2">{{ isEdit ? "عدّل التفاصيل وستُحدَّث نسب التطابق تلقائيًا." : "يرتّب النظام المتقدمين تلقائيًا حسب تطابق مهاراتهم مع فرصتك." }}</p>
    </div>

    <div v-if="loading" class="skeleton h-96"></div>
    <form v-else @submit.prevent="submit" class="grid lg:grid-cols-5 gap-6 items-start">
      <div class="lg:col-span-3 space-y-5">
        <section class="panel p-6 animate-in">
          <div class="section-head"><span class="section-num">1</span><div><h2 class="font-bold text-teal-900">معلومات الفرصة</h2><p class="text-xs text-ink/50">عنوان واضح ووصف مختصر</p></div></div>
          <label class="field-label" for="title">عنوان الفرصة</label>
          <input id="title" v-model="form.title" required maxlength="255" class="input-field" placeholder="مثال: مطور واجهات متدرب" />
          <label class="field-label mt-4" for="desc">الوصف</label>
          <textarea id="desc" v-model="form.description" rows="5" maxlength="1000" class="input-field resize-none" placeholder="ماذا سيتعلم المتدرب؟ وما المهام المتوقعة منه؟"></textarea>
          <p class="field-hint text-left" dir="ltr">{{ form.description.length }} / 1000</p>
        </section>

        <section class="panel p-6 animate-in" style="animation-delay: .08s">
          <div class="section-head"><span class="section-num">2</span><div><h2 class="font-bold text-teal-900">المهارات المطلوبة</h2><p class="text-xs text-ink/50">على أساسها تُحسب نسبة التطابق</p></div></div>
          <div v-if="form.requiredSkills.length" class="flex flex-wrap gap-2 mb-4">
            <span v-for="(skill, i) in form.requiredSkills" :key="skill" class="chip-on">
              {{ skill }}<button type="button" @click="form.requiredSkills.splice(i, 1)" :aria-label="`حذف ${skill}`">×</button>
            </span>
          </div>
          <p v-else class="text-sm text-ink/50 mb-4">لم تُحدَّد مهارات بعد. اختر من القائمة أدناه.</p>

          <input v-model="search" class="input-field mb-3" placeholder="ابحث في المهارات..." aria-label="بحث في المهارات" />
          <div class="flex flex-wrap gap-2 max-h-40 overflow-y-auto pb-1">
            <button v-for="s in filteredSkills" :key="s" type="button" class="chip-toggle" @click="pushSkill(s)">+ {{ s }}</button>
            <span v-if="!filteredSkills.length" class="text-sm text-ink/50">لا توجد نتائج، يمكنك إضافتها كمهارة جديدة.</span>
          </div>
          <div class="flex gap-2 mt-4">
            <input v-model="customSkill" class="input-field" placeholder="مهارة غير موجودة؟ اكتبها هنا" @keydown.enter.prevent="addCustom" aria-label="مهارة جديدة" />
            <button type="button" @click="addCustom" :disabled="!customSkill.trim()" class="btn-outline shrink-0">إضافة</button>
          </div>
        </section>

        <section class="panel p-6 animate-in flex items-center justify-between gap-4" style="animation-delay: .16s">
          <div class="section-head !mb-0"><span class="section-num">3</span><div><h2 class="font-bold text-teal-900">عدد المقاعد</h2><p class="text-xs text-ink/50">تُغلق الفرصة عند اكتمالها</p></div></div>
          <div class="flex items-center gap-3">
            <button type="button" class="stepper-btn" @click="form.requiredCount++" aria-label="زيادة">+</button>
            <input v-model.number="form.requiredCount" type="number" min="1" required class="seat-num" aria-label="عدد المقاعد" />
            <button type="button" class="stepper-btn" :disabled="form.requiredCount <= 1" @click="form.requiredCount--" aria-label="إنقاص">−</button>
          </div>
        </section>

        <div class="flex gap-3">
          <button type="submit" class="btn-grad" :disabled="saving">{{ saving ? "جاري الحفظ..." : isEdit ? "حفظ التعديلات" : "نشر الفرصة" }}</button>
          <router-link to="/company/dashboard" class="btn-outline">إلغاء</router-link>
        </div>
      </div>

      <aside class="lg:col-span-2 lg:sticky lg:top-6 animate-in" style="animation-delay: .1s">
        <p class="text-xs font-bold text-ink/50 mb-2">معاينة مباشرة</p>
        <div class="pv"><div>
          <div class="flex items-center justify-between">
            <div class="w-12 h-12 rounded-2xl avatar-grad grid place-items-center text-xl font-black">{{ (form.title || "؟")[0] }}</div>
            <span class="text-xs font-bold text-teal-700 inline-flex items-center gap-1.5"><i class="live-dot"></i>مفتوحة</span>
          </div>
          <h3 class="font-bold text-lg text-teal-900 mt-3 leading-snug">{{ form.title || "عنوان الفرصة" }}</h3>
          <p class="text-sm text-ink/60 mt-1.5 line-clamp-3 min-h-[3.5rem] leading-relaxed">{{ form.description || "سيظهر وصف الفرصة هنا." }}</p>
          <div class="flex flex-wrap gap-1.5 mt-3 min-h-[1.75rem]">
            <span v-for="s in form.requiredSkills.slice(0, 6)" :key="s" class="chip-gold">{{ s }}</span>
            <span v-if="form.requiredSkills.length > 6" class="text-xs text-ink/50 self-center">+{{ form.requiredSkills.length - 6 }}</span>
          </div>
          <div class="flex items-center justify-between mt-4 pt-3 border-t border-teal-100 text-sm text-ink/60">
            <span>{{ form.requiredCount || 1 }} {{ form.requiredCount > 2 && form.requiredCount < 11 ? "مقاعد" : "مقعد" }}</span>
            <span>{{ form.requiredSkills.length }} مهارات مطلوبة</span>
          </div>
        </div></div>
      </aside>
    </form>
  </DashboardLayout>
</template>
<script setup>
import { reactive, ref, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast(); const router = useRouter(); const route = useRoute();
const links = [{ to: "/company/dashboard", label: "الرئيسية" }, { to: "/company/post", label: "نشر فرصة" }, { to: "/company/profile", label: "ملف الشركة" }];
const isEdit = computed(() => !!route.params.id);
const form = reactive({ title: "", description: "", requiredSkills: [], requiredCount: 1 });
const search = ref(""); const customSkill = ref(""); const allSkills = ref([]);
const saving = ref(false); const loading = ref(isEdit.value);
const filteredSkills = computed(() => {
  const q = search.value.trim().toLowerCase();
  return allSkills.value.filter((s) => !form.requiredSkills.some((x) => x.toLowerCase() === s.toLowerCase()) && (!q || s.toLowerCase().includes(q)));
});

function pushSkill(v) {
  const val = v.trim();
  if (!val) return;
  if (form.requiredSkills.some((x) => x.toLowerCase() === val.toLowerCase())) { toast.info("المهارة مضافة بالفعل"); return; }
  form.requiredSkills.push(val);
}
function addCustom() { pushSkill(customSkill.value); customSkill.value = ""; }

async function submit() {
  if (!form.requiredSkills.length) return toast.error("أضف مهارة مطلوبة واحدة على الأقل");
  if (!form.requiredCount || form.requiredCount < 1) return toast.error("عدد المقاعد يجب أن يكون 1 على الأقل");
  saving.value = true;
  try {
    const payload = { title: form.title, description: form.description, requiredSkills: form.requiredSkills, requiredCount: form.requiredCount };
    if (isEdit.value) await api.put(`/opportunities/${route.params.id}`, payload);
    else await api.post("/opportunities", payload);
    toast.success(isEdit.value ? "تم تعديل الفرصة" : "تم نشر الفرصة بنجاح");
    router.push("/company/dashboard");
  } catch (err) { toast.fromError(err, "تعذر حفظ الفرصة"); }
  finally { saving.value = false; }
}
onMounted(async () => {
  try { const { data } = await api.get("/skills"); allSkills.value = data; } catch { /* اقتراحات فقط */ }
  if (isEdit.value) {
    try {
      const { data } = await api.get(`/opportunities/${route.params.id}`);
      Object.assign(form, { title: data.title, description: data.description || "", requiredSkills: data.required_skills || [], requiredCount: data.requiredCount });
    } catch (err) { toast.fromError(err, "تعذر تحميل الفرصة"); router.push("/company/dashboard"); }
    finally { loading.value = false; }
  }
});
</script>
