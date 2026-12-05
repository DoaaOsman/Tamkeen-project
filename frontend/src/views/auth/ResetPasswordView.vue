<template>
  <PublicLayout>
    <div class="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <form @submit.prevent="submit" class="card w-full max-w-md animate-in">
        <div class="flex items-center justify-between mb-1">
          <div>
            <h1 class="text-2xl font-black text-teal-900">تمكين</h1>
            <p class="text-[11px] tracking-wide text-ink/50 font-medium">TAMKEEN PLATFORM</p>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-teal-900 flex items-center justify-center text-white font-bold text-xl shrink-0">ت</div>
        </div>
        <h2 class="text-lg font-bold text-teal-900 mt-4 mb-1">كلمة مرور جديدة</h2>
        <p class="text-sm text-ink/60 mb-5">اختر كلمة مرور قوية لحسابك.</p>

        <label class="block text-sm font-medium mb-1.5">كلمة المرور الجديدة</label>
        <div class="relative mb-2">
          <input v-model="password" :type="showPw ? 'text' : 'password'" required autocomplete="new-password" class="input-field pl-11" />
          <button type="button" @click="showPw = !showPw" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-teal-700" :aria-label="showPw ? 'إخفاء' : 'إظهار'">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>
        <ul class="text-xs mb-4 space-y-0.5">
          <li :class="rules.len ? 'text-teal-700' : 'text-ink/40'">{{ rules.len ? "✓" : "○" }} 8 أحرف على الأقل</li>
          <li :class="rules.upper ? 'text-teal-700' : 'text-ink/40'">{{ rules.upper ? "✓" : "○" }} حرف كبير (A-Z)</li>
          <li :class="rules.digit ? 'text-teal-700' : 'text-ink/40'">{{ rules.digit ? "✓" : "○" }} رقم واحد على الأقل</li>
        </ul>
        <label class="block text-sm font-medium mb-1.5">تأكيد كلمة المرور</label>
        <input v-model="confirm" :type="showPw ? 'text' : 'password'" required autocomplete="new-password" class="input-field mb-5" />

        <button type="submit" class="btn-primary w-full" :disabled="loading">{{ loading ? "جاري الحفظ..." : "تغيير كلمة المرور" }}</button>
        <p class="text-sm text-center text-ink/60 mt-6"><router-link to="/forgot-password" class="text-teal-700 font-medium">طلب رابط جديد</router-link></p>
      </form>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import PublicLayout from "../../layouts/PublicLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const route = useRoute(); const router = useRouter(); const toast = useToast();
const password = ref(""); const confirm = ref(""); const loading = ref(false); const showPw = ref(false);
const rules = computed(() => ({ len: password.value.length >= 8, upper: /[A-Z]/.test(password.value), digit: /[0-9]/.test(password.value) }));

async function submit() {
  if (!rules.value.len || !rules.value.upper || !rules.value.digit) return toast.error("كلمة المرور لا تحقق الشروط المطلوبة");
  if (password.value !== confirm.value) return toast.error("كلمتا المرور غير متطابقتين");
  loading.value = true;
  try {
    const { data } = await api.post("/auth/reset-password", { token: route.params.token, password: password.value });
    toast.success(data.message);
    router.push("/login");
  } catch (err) { toast.fromError(err, "تعذر تغيير كلمة المرور"); }
  finally { loading.value = false; }
}
</script>
