<template>
  <DashboardLayout :links="links">
    <div class="grid lg:grid-cols-3 gap-6 mb-6">
      <div class="card lg:col-span-2 flex flex-col sm:flex-row gap-5 animate-in">
        <div class="shrink-0 mx-auto sm:mx-0">
          <div class="w-24 h-24 rounded-full bg-gradient-to-br from-teal-50 to-teal-100 border-4 border-white shadow flex items-center justify-center text-3xl font-black text-teal-900">
            {{ (name || "؟")[0] }}
          </div>
        </div>
        <div class="flex-1 text-center sm:text-right">
          <h1 class="text-xl font-bold text-teal-900 mb-1">{{ loading ? "..." : name }}</h1>
          <p class="text-sm text-ink/60 mb-1" dir="ltr" style="text-align: inherit">{{ loading ? "..." : email }}</p>
          <p class="text-sm text-ink/60 mb-3">{{ academicYearLabel }}</p>
          <p v-if="bio" class="text-sm text-ink/70 italic">"{{ bio }}"</p>
        </div>
      </div>

      <div class="card flex flex-col items-center justify-center text-center animate-in" style="animation-delay: .1s">
        <p class="text-sm font-medium text-ink/60 mb-3">نسبة المطابقة مع متطلبات مرحلتك</p>
        <MatchRing :percentage="matchPct" :size="120" />
        <p class="text-xs mt-2 font-medium" :class="totalRequired ? 'text-amber-600' : 'text-ink/50'">{{ matchLabel }}</p>
      </div>
    </div>

    <form @submit.prevent="saveInfo" class="space-y-6">
      <div class="card animate-in" style="animation-delay: .15s">
        <h2 class="font-bold text-teal-900 mb-3">المعلومات الأساسية</h2>
        <div class="grid sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium mb-1.5">الاسم الكامل</label>
            <input v-model="name" required class="input-field" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
            <input v-model="email" type="email" required class="input-field" dir="ltr" />
          </div>
          <div>
            <label class="block text-sm font-medium mb-1.5">المرحلة الدراسية</label>
            <select v-model.number="academicYear" class="input-field">
              <option :value="1">المستوى الأول</option><option :value="2">المستوى الثاني</option>
              <option :value="3">المستوى الثالث</option><option :value="4">المستوى الرابع</option>
              <option :value="5">خريج</option>
            </select>
          </div>
          <div class="sm:col-span-2">
            <label class="block text-sm font-medium mb-1.5">التخصص</label>
            <select v-model="major" class="input-field">
              <option value="">اختر تخصصك</option>
              <option v-for="m in MAJORS" :key="m.key" :value="m.key">{{ m.label }}</option>
            </select>
            <p class="text-xs text-ink/50 mt-1.5">يُستخدم لتحديد مهارات مرحلتك في الإرشاد الأكاديمي.</p>
          </div>
        </div>
        <div class="flex justify-end mt-4">
          <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? "جاري الحفظ..." : "حفظ المعلومات" }}</button>
        </div>
      </div>

      <div class="card animate-in" style="animation-delay: .2s">
        <div class="flex items-center justify-between mb-3">
          <h2 class="font-bold text-teal-900">مهاراتي</h2>
          <span class="text-xs text-ink/50">{{ skills.length }} مهارة</span>
        </div>
        <p v-if="!skills.length" class="text-sm text-ink/50 mb-4">لم تضف أي مهارة بعد. أضف مهاراتك لتظهر نسبة المطابقة.</p>
        <transition-group tag="div" name="fade-up" class="flex flex-wrap gap-2 mb-4">
          <span v-for="skill in skills" :key="skill" class="text-xs bg-teal-50 text-teal-700 rounded-full px-3 py-1.5 flex items-center gap-1.5">
            {{ skill }}<button type="button" @click="removeSkill(skill)" class="text-teal-700/60 hover:text-red-500 text-base leading-none">×</button>
          </span>
        </transition-group>

        <label class="block text-xs font-medium text-ink/60 mb-1.5">اختر من المهارات المتوفرة</label>
        <div class="flex gap-2 mb-4">
          <select v-model="selectedSkill" class="input-field">
            <option value="" disabled>اختر مهارة من القائمة</option>
            <option v-for="s in availableSkills" :key="s" :value="s">{{ s }}</option>
          </select>
          <button type="button" @click="addFromList" :disabled="!selectedSkill" class="btn-primary shrink-0">+ إضافة</button>
        </div>

        <label class="block text-xs font-medium text-ink/60 mb-1.5">مهارتك غير موجودة في القائمة؟ أضفها بنفسك</label>
        <div class="flex gap-2">
          <input v-model="customSkill" maxlength="100" class="input-field" placeholder="مثال: Docker" @keydown.enter.prevent="addCustom" />
          <button type="button" @click="addCustom" :disabled="!customSkill.trim()" class="btn-outline shrink-0">+ مهارة جديدة</button>
        </div>
      </div>
    </form>
  </DashboardLayout>
</template>
<script setup>
import { MAJORS } from "../../constants/majors";
import { ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import MatchRing from "../../components/MatchRing.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [
  { to: "/student/dashboard", label: "الرئيسية" }, { to: "/student/profile", label: "الملف الشخصي" },
  { to: "/opportunities", label: "تصفح الفرص" }, { to: "/guidance", label: "الإرشاد الأكاديمي" },
];
const loading = ref(true); const saving = ref(false);
const name = ref(""); const email = ref(""); const academicYear = ref(1); const major = ref(""); const bio = ref("");
const skills = ref([]); const selectedSkill = ref(""); const customSkill = ref(""); const allSkills = ref([]);
const matchPct = ref(0); const totalRequired = ref(0);

const academicYearLabel = computed(() => academicYear.value === 5 ? "خريج" : `السنة الدراسية: ${["", "الأولى", "الثانية", "الثالثة", "الرابعة"][academicYear.value] || academicYear.value}`);
const matchLabel = computed(() => {
  if (!totalRequired.value) return "لا توجد متطلبات لمرحلتك بعد";
  if (!skills.value.length) return "أضف مهاراتك لتبدأ";
  return matchPct.value >= 75 ? "ممتازة" : matchPct.value >= 50 ? "جيدة" : "تحتاج تطوير";
});
const availableSkills = computed(() => {
  const owned = skills.value.map((s) => s.toLowerCase());
  return allSkills.value.filter((s) => !owned.includes(s.toLowerCase()));
});

function applyResponse(d) {
  if (d.skills) skills.value = d.skills;
  matchPct.value = d.matchPercentage ?? 0;
  totalRequired.value = d.totalRequired ?? 0;
}

// حفظ المهارات فورًا ليتحدّث الـ % من الخادم
async function persistSkills(next, okMsg) {
  const previous = [...skills.value];
  skills.value = next;
  try {
    const { data } = await api.put("/students/profile", { skills: next });
    applyResponse(data);
    if (okMsg) toast.success(okMsg);
    refreshAllSkills();
  } catch (err) {
    skills.value = previous;
    toast.fromError(err, "تعذر حفظ المهارة");
  }
}
function addSkillValue(v) {
  const val = v.trim();
  if (!val) return;
  if (skills.value.some((s) => s.toLowerCase() === val.toLowerCase())) { toast.info("هذه المهارة مضافة بالفعل"); return; }
  persistSkills([...skills.value, val], `تمت إضافة «${val}»`);
}
function addFromList() { addSkillValue(selectedSkill.value); selectedSkill.value = ""; }
function addCustom() { addSkillValue(customSkill.value); customSkill.value = ""; }
function removeSkill(s) { persistSkills(skills.value.filter((x) => x !== s), `تم حذف «${s}»`); }

async function saveInfo() {
  saving.value = true;
  try {
    const { data } = await api.put("/students/profile", { name: name.value, email: email.value, academicYear: academicYear.value, major: major.value });
    applyResponse(data);
    toast.success("تم حفظ المعلومات بنجاح");
  } catch (err) { toast.fromError(err, "تعذر حفظ التغييرات"); }
  finally { saving.value = false; }
}
async function refreshAllSkills() {
  try { const { data } = await api.get("/skills"); allSkills.value = data; } catch { /* قائمة الاقتراحات فقط */ }
}

onMounted(async () => {
  try {
    const { data } = await api.get("/students/profile");
    name.value = data.name || ""; email.value = data.email || "";
    academicYear.value = data.academicYear || 1; major.value = data.major || ""; bio.value = data.bio || "";
    applyResponse(data);
  } catch (err) { toast.fromError(err, "تعذر تحميل الملف الشخصي"); }
  finally { loading.value = false; }
  refreshAllSkills();
});
</script>
