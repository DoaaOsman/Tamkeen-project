<template>
  <DashboardLayout :links="links">
    <div class="hero mb-6 animate-in">
      <p class="text-amber-100 text-sm font-semibold mb-1">✦ هويتك أمام الطلاب</p>
      <h1 class="text-2xl md:text-3xl font-black">ملف الشركة</h1>
      <p class="text-sm text-white/75 mt-2">هذه البيانات تظهر للطلاب على صفحات فرصك.</p>
    </div>

    <div v-if="loading" class="skeleton h-96"></div>
    <div v-else class="grid lg:grid-cols-5 gap-6 items-start">
      <aside class="lg:col-span-2 panel p-6 animate-in">
        <div class="w-16 h-16 rounded-2xl avatar-grad grid place-items-center text-3xl font-black">{{ (form.companyName || "؟")[0] }}</div>
        <h2 class="font-bold text-xl text-teal-900 mt-4 break-words">{{ form.companyName || "اسم الشركة" }}</h2>
        <p class="text-sm text-ink/50 mt-0.5" dir="ltr" style="text-align: right">{{ info.email }}</p>
        <p v-if="form.description" class="text-sm text-ink/70 mt-4 leading-relaxed line-clamp-5">{{ form.description }}</p>
        <p v-else class="text-sm text-ink/40 mt-4">أضف نبذة تعرّف الطلاب بشركتك.</p>
        <a v-if="form.website" :href="form.website" target="_blank" rel="noopener" class="inline-block mt-4 text-sm text-teal-700 hover:underline" dir="ltr">{{ hostname }} ↗</a>
        <div v-if="oppCount !== null" class="stat-tile mt-5"><b>{{ oppCount }}</b><span>فرص منشورة</span></div>
      </aside>

      <form @submit.prevent="save" class="lg:col-span-3 panel p-6 animate-in" style="animation-delay: .08s">
        <div class="section-head"><span class="section-num">✎</span><div><h2 class="font-bold text-teal-900">تعديل البيانات</h2><p class="text-xs text-ink/50">حدّث معلومات شركتك</p></div></div>
        <label class="field-label" for="cname">اسم الشركة</label>
        <input id="cname" v-model="form.companyName" required maxlength="255" class="input-field" />
        <label class="field-label mt-4" for="cdesc">نبذة عن الشركة</label>
        <textarea id="cdesc" v-model="form.description" rows="5" maxlength="1000" class="input-field resize-none" placeholder="مجال عمل الشركة وما تقدمه..."></textarea>
        <p class="field-hint text-left" dir="ltr">{{ (form.description || "").length }} / 1000</p>
        <label class="field-label mt-4" for="cweb">الموقع الإلكتروني</label>
        <input id="cweb" v-model="form.website" type="url" dir="ltr" class="input-field" placeholder="https://example.com" />
        <p class="field-hint">اختياري. ابدأ الرابط بـ https://</p>
        <div class="flex items-center gap-3 mt-6">
          <button type="submit" class="btn-grad" :disabled="saving || !dirty">{{ saving ? "جاري الحفظ..." : "حفظ التعديلات" }}</button>
          <span v-if="!dirty" class="text-sm text-ink/40">لا توجد تغييرات</span>
        </div>
      </form>
    </div>
  </DashboardLayout>
</template>
<script setup>
import { reactive, ref, computed, onMounted } from "vue";
import DashboardLayout from "../../layouts/DashboardLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const links = [{ to: "/company/dashboard", label: "الرئيسية" }, { to: "/company/post", label: "نشر فرصة" }, { to: "/company/profile", label: "ملف الشركة" }];
const form = reactive({ companyName: "", description: "", website: "" });
const saved = ref("");
const info = reactive({ email: "" });
const oppCount = ref(null);
const loading = ref(true); const saving = ref(false);
const snapshot = () => JSON.stringify({ n: form.companyName, d: form.description || "", w: form.website || "" });
const dirty = computed(() => snapshot() !== saved.value);
const hostname = computed(() => { try { return new URL(form.website).hostname; } catch { return form.website; } });

async function save() {
  saving.value = true;
  try { const { data } = await api.put("/companies/profile", { ...form }); saved.value = snapshot(); toast.success(data.message); }
  catch (err) { toast.fromError(err, "تعذر حفظ بيانات الشركة"); }
  finally { saving.value = false; }
}
onMounted(async () => {
  try {
    const { data } = await api.get("/companies/profile");
    Object.assign(form, { companyName: data.companyName, description: data.description || "", website: data.website || "" });
    info.email = data.email; saved.value = snapshot();
  } catch (err) { toast.fromError(err, "تعذر تحميل بيانات الشركة"); }
  finally { loading.value = false; }
  try { const { data } = await api.get("/companies/opportunities"); const list = Array.isArray(data) ? data : data.opportunities; if (Array.isArray(list)) oppCount.value = list.length; } catch { /* اختياري */ }
});
</script>
