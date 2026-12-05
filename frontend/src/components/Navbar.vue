<template>
  <header class="bg-white border-b border-teal-100 sticky top-0 z-30">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
      <router-link to="/" class="flex items-center gap-2">
        <span class="font-bold text-teal-900 text-lg">تمكين</span>
        <div class="w-8 h-8 rounded-lg bg-teal-900 flex items-center justify-center text-white font-bold">ت</div>
      </router-link>

      <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-ink">
        <router-link to="/opportunities" class="hover:text-teal-700">الفرص</router-link>
        <router-link to="/guidance" class="hover:text-teal-700">الإرشاد الأكاديمي</router-link>
        <template v-if="auth.isAuthenticated">
          <router-link :to="dashboardPath" class="hover:text-teal-700">لوحتي</router-link>
          <button @click="logout" class="btn-outline !py-1.5 !px-4">تسجيل الخروج</button>
        </template>
        <template v-else>
          <router-link to="/login" class="btn-outline !py-1.5 !px-4">تسجيل الدخول</router-link>
          <router-link to="/register" class="btn-primary !py-1.5 !px-4">ابدأ الآن</router-link>
        </template>
      </nav>

      <button class="md:hidden p-2" @click="open = !open" aria-label="فتح القائمة">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-6 h-6 text-teal-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>

    <div v-if="open" class="md:hidden border-t border-teal-100 px-4 py-3 flex flex-col gap-3 text-sm font-medium">
      <router-link to="/opportunities" @click="open = false">الفرص</router-link>
      <router-link to="/guidance" @click="open = false">الإرشاد الأكاديمي</router-link>
      <template v-if="auth.isAuthenticated">
        <router-link :to="dashboardPath" @click="open = false">لوحتي</router-link>
        <button @click="logout" class="btn-outline text-center">تسجيل الخروج</button>
      </template>
      <template v-else>
        <router-link to="/login" class="btn-outline text-center" @click="open = false">تسجيل الدخول</router-link>
        <router-link to="/register" class="btn-primary text-center" @click="open = false">ابدأ الآن</router-link>
      </template>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const open = ref(false);
const auth = useAuthStore();
const router = useRouter();
const dashboardPath = computed(() => `/${auth.role}/dashboard`);
function logout() { auth.logout(); router.push("/login"); }
</script>
