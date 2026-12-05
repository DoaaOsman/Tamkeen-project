<template>
  <PublicLayout>
    <div class="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <form @submit.prevent="handleRegister" class="card w-full max-w-md animate-in">
        <div class="flex items-center justify-between mb-1">
          <div>
            <h1 class="text-2xl font-black text-teal-900">تمكين</h1>
            <p class="text-[11px] tracking-wide text-ink/50 font-medium">TAMKEEN PLATFORM</p>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-teal-900 flex items-center justify-center text-white font-bold text-xl shrink-0">ت</div>
        </div>
        <p class="text-sm text-ink/60 mb-6">انضم إلى منصة تمكين وابدأ رحلتك المهنية.</p>

        <div class="grid grid-cols-2 gap-3 mb-4">
          <button type="button" v-for="opt in roleOptions" :key="opt.value" @click="form.role = opt.value"
            class="border rounded-lg py-2.5 text-sm font-medium transition-all"
            :class="form.role === opt.value ? 'border-teal-600 bg-teal-50 text-teal-900 shadow-sm' : 'border-teal-100 text-ink/60 hover:border-teal-400'">
            {{ opt.label }}
          </button>
        </div>

        <label class="block text-sm font-medium mb-1.5">{{ form.role === "company" ? "اسم المسؤول" : "الاسم الكامل" }}</label>
        <input v-model="form.name" required class="input-field mb-4" />

        <transition name="fade-up">
          <div v-if="form.role === 'company'">
            <label class="block text-sm font-medium mb-1.5">اسم الشركة</label>
            <input v-model="form.companyName" required class="input-field mb-4" />
          </div>
        </transition>

        <label class="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
        <div class="relative mb-4">
          <input v-model="form.email" type="email" required autocomplete="email" class="input-field pl-11" placeholder="name@example.com" dir="ltr" />
          <svg class="w-5 h-5 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </div>

        <label class="block text-sm font-medium mb-1.5">كلمة المرور</label>
        <div class="relative mb-2">
          <input v-model="form.password" :type="showPw ? 'text' : 'password'" required autocomplete="new-password" class="input-field pl-11" placeholder="8 أحرف على الأقل" />
          <button type="button" @click="showPw = !showPw" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-teal-700" :aria-label="showPw ? 'إخفاء' : 'إظهار'">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>
        <ul class="text-xs mb-5 space-y-0.5">
          <li :class="rules.len ? 'text-teal-700' : 'text-ink/40'">{{ rules.len ? "✓" : "○" }} 8 أحرف على الأقل</li>
          <li :class="rules.upper ? 'text-teal-700' : 'text-ink/40'">{{ rules.upper ? "✓" : "○" }} حرف كبير (A-Z)</li>
          <li :class="rules.digit ? 'text-teal-700' : 'text-ink/40'">{{ rules.digit ? "✓" : "○" }} رقم واحد على الأقل</li>
        </ul>

        <button type="submit" class="btn-primary w-full" :disabled="loading">{{ loading ? "جاري الإنشاء..." : "إنشاء الحساب" }}</button>

        <p class="text-sm text-center text-ink/60 mt-6">
          لديك حساب بالفعل؟ <router-link to="/login" class="text-teal-700 font-medium">تسجيل الدخول</router-link>
        </p>
      </form>
    </div>
  </PublicLayout>
</template>
<script setup>
import { reactive, ref, computed } from "vue";
import { useRouter } from "vue-router";
import PublicLayout from "../../layouts/PublicLayout.vue";
import { useAuthStore } from "../../stores/auth";
import { useToast } from "../../composables/useToast";

const roleOptions = [{ value: "student", label: "طالب / خريج" }, { value: "company", label: "شركة" }];
const form = reactive({ name: "", email: "", password: "", role: "student", companyName: "" });
const loading = ref(false); const showPw = ref(false);
const auth = useAuthStore(); const router = useRouter(); const toast = useToast();
const rules = computed(() => ({ len: form.password.length >= 8, upper: /[A-Z]/.test(form.password), digit: /[0-9]/.test(form.password) }));

async function handleRegister() {
  if (!rules.value.len || !rules.value.upper || !rules.value.digit) return toast.error("كلمة المرور لا تحقق الشروط المطلوبة");
  loading.value = true;
  try {
    await auth.register({ ...form });
    toast.success("تم إنشاء الحساب بنجاح، سجّل دخولك الآن");
    router.push("/login");
  } catch (err) {
    toast.fromError(err, "فشل إنشاء الحساب");
  } finally { loading.value = false; }
}
</script>
