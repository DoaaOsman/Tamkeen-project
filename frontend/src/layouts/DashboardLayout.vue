<template>
  <div class="min-h-screen flex flex-col">
    <Navbar />
    <div class="flex flex-col md:flex-row flex-1">
      <Sidebar :links="links" />
      <div class="flex-1 flex flex-col bg-white">
        <!-- Dashboard topbar: notifications + search + user -->
        <div class="bg-white border-b border-teal-100 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <NotificationBell />
          </div>
          <div class="flex items-center gap-2 text-sm text-ink/70">
            <span class="hidden sm:inline">مرحبًا، <b class="text-teal-900">{{ auth.user?.name || "" }}</b></span>
            <div class="w-9 h-9 rounded-full bg-teal-900 text-white flex items-center justify-center font-bold text-sm">{{ (auth.user?.name || "؟")[0] }}</div>
          </div>
        </div>
        <main class="flex-1 p-4 sm:p-6 lg:p-8 max-w-5xl w-full mx-auto animate-in"><slot /></main>
      </div>
    </div>
  </div>
</template>
<script setup>
import Navbar from "../components/Navbar.vue";
import Sidebar from "../components/Sidebar.vue";
import NotificationBell from "../components/NotificationBell.vue";
import { useAuthStore } from "../stores/auth";
defineProps({ links: { type: Array, required: true }, notifCount: { type: Number, default: 0 } }); // notifCount قديم ولم يعد مستخدمًا
const auth = useAuthStore();
</script>
