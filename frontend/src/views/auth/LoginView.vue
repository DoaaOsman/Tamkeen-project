<template>
  <PublicLayout>
    <div class="min-h-[85vh] flex items-center justify-center px-4 py-10">
      <form @submit.prevent="handleLogin" class="card w-full max-w-md animate-in">
        <div class="flex items-center justify-between mb-1">
          <div>
            <h1 class="text-2xl font-black text-teal-900">تمكين</h1>
            <p class="text-[11px] tracking-wide text-ink/50 font-medium">TAMKEEN PLATFORM</p>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-teal-900 flex items-center justify-center text-white font-bold text-xl shrink-0">ت</div>
        </div>
        <p class="text-sm text-ink/60 mb-6">الفرص التدريبية والوظائف المتاحة.</p>

        <label class="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
        <div class="relative mb-4">
          <input v-model="email" type="email" required autocomplete="email" class="input-field pl-11" placeholder="name@example.com" dir="ltr" />
          <svg class="w-5 h-5 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
        </div>

        <div class="flex items-center justify-between mb-1.5">
          <label class="block text-sm font-medium">كلمة المرور</label>
          <router-link to="/forgot-password" class="text-xs text-teal-700 hover:underline">نسيت كلمة المرور؟</router-link>
        </div>
        <div class="relative mb-6">
          <input v-model="password" :type="showPw ? 'text' : 'password'" required autocomplete="current-password" class="input-field pl-11" placeholder="••••••••" />
          <button type="button" @click="showPw = !showPw" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40 hover:text-teal-700" :aria-label="showPw ? 'إخفاء' : 'إظهار'">
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
        </div>

        <button type="submit" class="btn-primary w-full" :disabled="loading">{{ loading ? "جاري الدخول..." : "تسجيل الدخول" }}</button>

        <p class="text-sm text-center text-ink/60 mt-6">
          ليس لديك حساب؟
          <router-link to="/register" class="text-teal-700 font-medium">إنشاء حساب جديد</router-link>
        </p>
      </form>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import PublicLayout from "../../layouts/PublicLayout.vue";
import { useAuthStore } from "../../stores/auth";
import { useToast } from "../../composables/useToast";

const email = ref(""); const password = ref(""); const loading = ref(false); const showPw = ref(false);
const auth = useAuthStore(); const router = useRouter(); const toast = useToast();

async function handleLogin() {
  loading.value = true;
  try {
    await auth.login(email.value.trim(), password.value);
    toast.success(`أهلًا بك، ${auth.user?.name || ""}`);
    router.push(`/${auth.role}/dashboard`);
  } catch (err) {
    toast.fromError(err, "فشل تسجيل الدخول");
  } finally { loading.value = false; }
}
</script>
