<template>
  <DashboardLayout :links="links">
    <div class="hero mb-6 animate-in">
      <p class="text-amber-100 text-sm font-semibold mb-1">✦ لوحة الإدارة</p>
      <h1 class="text-2xl md:text-3xl font-black">إدارة الإرشاد الأكاديمي</h1>
      <p class="text-sm text-white/75 mt-2">حدّد مهارات كل مرحلة وأضف مصادر التعلّم للمهارات.</p>
    </div>
    <div class="grid lg:grid-cols-2 gap-6 items-start">
      <form @submit.prevent="saveLevel" class="panel p-6 animate-in">
        <div class="section-head"><span class="section-num">1</span><h2 class="font-bold text-teal-900">متطلبات المرحلة الدراسية</h2></div>
        <label class="field-label">التخصص</label>
        <select v-model="levelForm.major" class="input-field mb-4">
          <option v-for="m in MAJORS" :key="m.key" :value="m.key">{{ m.label }}</option>
        </select>
        <label class="field-label">المرحلة</label>
        <select v-model.number="levelForm.level" class="input-field mb-5">
          <option :value="1">المستوى الأول</option><option :value="2">المستوى الثاني</option>
          <option :value="3">المستوى الثالث</option><option :value="4">المستوى الرابع</option>
        </select>
        <label class="field-label">المهارات المطلوبة</label>
        <div class="flex flex-wrap gap-2 mb-3 min-h-[2rem]">
          <span v-for="(skill, i) in levelForm.requiredSkills" :key="skill" class="chip-on !text-xs !py-1">
            {{ skill }}<button type="button" @click="levelForm.requiredSkills.splice(i, 1)">×</button>
          </span>
          <span v-if="!levelForm.requiredSkills.length" class="field-hint">لم تُضف مهارات بعد.</span>
        </div>
        <div class="flex gap-2 mb-2">
          <select v-model="selectedLevelSkill" class="input-field">
            <option value="" disabled>اختر مهارة من القائمة</option>
            <option v-for="s in availableLevelSkills" :key="s" :value="s">{{ s }}</option>
          </select>
          <button type="button" @click="addLevelSkill" :disabled="!selectedLevelSkill" class="btn-outline shrink-0">إضافة</button>
        </div>
        <div class="flex gap-2 mb-6">
          <input v-model="customLevelSkill" class="input-field" placeholder="أو اكتب مهارة جديدة" @keydown.enter.prevent="addCustomLevelSkill" />
          <button type="button" @click="addCustomLevelSkill" :disabled="!customLevelSkill.trim()" class="btn-outline shrink-0">+ جديدة</button>
        </div>
        <button type="submit" class="btn-grad">حفظ متطلبات المرحلة</button>
      </form>
      <form @submit.prevent="saveResource" class="panel p-6 animate-in" style="animation-delay: .08s">
        <div class="section-head"><span class="section-num">2</span><h2 class="font-bold text-teal-900">إضافة مصدر تعليمي</h2></div>
        <label class="field-label">اسم المهارة</label>
        <select v-model="resourceForm.skillName" required class="input-field mb-4">
          <option value="" disabled>اختر مهارة من القائمة</option>
          <option v-for="s in allSkills" :key="s" :value="s">{{ s }}</option>
        </select>
        <label class="field-label">عنوان المصدر</label>
        <input v-model="resourceForm.title" required class="input-field mb-4" />
        <label class="field-label">الرابط</label>
        <input v-model="resourceForm.url" required class="input-field mb-4" placeholder="https://" />
        <label class="field-label">مقدم المحتوى</label>
        <input v-model="resourceForm.provider" class="input-field mb-6" placeholder="مثال: YouTube, MDN" />
        <button type="submit" class="btn-grad">إضافة المصدر</button>
      </form>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { MAJORS } from "../../constants/majors";
import { reactive, ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [{ to: "/admin/dashboard", label: "الرئيسية" }, { to: "/admin/users", label: "المستخدمون" }, { to: "/admin/guidance", label: "الإرشاد الأكاديمي" }];
const levelForm = reactive({ major: "se", level: 1, requiredSkills: [] });
const selectedLevelSkill = ref(""); const customLevelSkill = ref(""); const allSkills = ref([]);
const resourceForm = reactive({ skillName: "", title: "", url: "", provider: "" });
const availableLevelSkills = computed(() => allSkills.value.filter((s) => !levelForm.requiredSkills.includes(s)));

function pushLevelSkill(v) {
  const val = v.trim();
  if (!val) return;
  if (levelForm.requiredSkills.some((x) => x.toLowerCase() === val.toLowerCase())) return toast.info("المهارة مضافة بالفعل");
  levelForm.requiredSkills.push(val);
}
function addLevelSkill() { pushLevelSkill(selectedLevelSkill.value); selectedLevelSkill.value = ""; }
function addCustomLevelSkill() { pushLevelSkill(customLevelSkill.value); customLevelSkill.value = ""; }
async function loadSkills() { try { const { data } = await api.get("/skills"); allSkills.value = data; } catch { /* اقتراحات فقط */ } }

async function saveLevel() {
  try { const { data } = await api.post("/guidance/levels", levelForm); toast.success(data.message || "تم حفظ متطلبات المرحلة"); loadSkills(); }
  catch (err) { toast.fromError(err, "تعذر حفظ متطلبات المرحلة"); }
}
async function saveResource() {
  try {
    const { data } = await api.post("/guidance/resources", resourceForm);
    toast.success(data.message || "تمت إضافة المصدر");
    resourceForm.skillName = resourceForm.title = resourceForm.url = resourceForm.provider = "";
  } catch (err) { toast.fromError(err, "تعذر إضافة المصدر"); }
}
onMounted(loadSkills);
</script>
