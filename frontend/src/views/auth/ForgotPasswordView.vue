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
        <h2 class="text-lg font-bold text-teal-900 mt-4 mb-1">استعادة كلمة المرور</h2>

        <template v-if="!sent">
          <p class="text-sm text-ink/60 mb-5">أدخل بريدك الإلكتروني وسنرسل لك رابطًا لإعادة تعيين كلمة المرور.</p>
          <label class="block text-sm font-medium mb-1.5">البريد الإلكتروني</label>
          <div class="relative mb-5">
            <input v-model="email" type="email" required class="input-field pl-11" placeholder="name@example.com" dir="ltr" />
            <svg class="w-5 h-5 text-ink/40 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </div>
          <button type="submit" class="btn-primary w-full" :disabled="loading">{{ loading ? "جاري الإرسال..." : "إرسال رابط الاستعادة" }}</button>
        </template>
        <div v-else class="text-center py-4">
          <div class="w-14 h-14 mx-auto rounded-full bg-teal-50 text-teal-600 grid place-items-center text-2xl mb-3">✓</div>
          <p class="text-sm text-ink/70 leading-6">إذا كان البريد مسجلًا لدينا، فقد أرسلنا إليه رابط استعادة كلمة المرور. الرابط صالح لمدة ساعة.</p>
        </div>

        <p class="text-sm text-center text-ink/60 mt-6"><router-link to="/login" class="text-teal-700 font-medium">&rarr; العودة لتسجيل الدخول</router-link></p>
      </form>
    </div>
  </PublicLayout>
</template>
<script setup>
import { ref } from "vue";
import PublicLayout from "../../layouts/PublicLayout.vue";
import api from "../../services/api";
import { useToast } from "../../composables/useToast";

const toast = useToast();
const email = ref(""); const loading = ref(false); const sent = ref(false);
async function submit() {
  loading.value = true;
  try {
    const { data } = await api.post("/auth/forgot-password", { email: email.value.trim() });
    sent.value = true; toast.success(data.message);
  } catch (err) { toast.fromError(err, "تعذر إرسال الرابط"); }
  finally { loading.value = false; }
}
</script>
