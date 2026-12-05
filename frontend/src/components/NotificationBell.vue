<template>
  <div class="relative" ref="root">
    <button class="relative text-ink/60 hover:text-teal-700 transition-colors p-1" aria-label="الإشعارات" @click="toggle">
      <svg class="w-6 h-6" :class="{ 'bell-ring': unread > 0 }" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
      </svg>
      <span v-if="unread" class="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] min-w-[1.1rem] h-[1.1rem] px-1 rounded-full flex items-center justify-center font-bold">{{ unread > 9 ? "9+" : unread }}</span>
    </button>

    <transition name="pop">
      <div v-if="open" class="absolute top-full mt-2 right-0 sm:right-auto sm:left-0 w-80 max-w-[85vw] bg-white border border-teal-100 rounded-2xl shadow-xl z-50 overflow-hidden origin-top">
        <div class="flex items-center justify-between px-4 py-3 border-b border-teal-100">
          <b class="text-teal-900 text-sm">الإشعارات</b>
          <button v-if="unread" class="text-xs text-teal-700 hover:underline" @click="markAll">تحديد الكل كمقروء</button>
        </div>
        <div class="max-h-80 overflow-y-auto">
          <p v-if="!items.length" class="text-center text-sm text-ink/50 py-8">لا توجد إشعارات حتى الآن</p>
          <button v-for="n in items" :key="n.id" @click="openItem(n)"
            class="w-full text-right px-4 py-3 border-b border-teal-50 hover:bg-teal-50/60 transition-colors flex gap-3 items-start">
            <span class="mt-2 w-2 h-2 rounded-full shrink-0" :class="n.isRead ? 'bg-transparent' : 'bg-teal-600'"></span>
            <span class="flex-1">
              <span class="block text-sm text-ink leading-6" :class="{ 'font-bold': !n.isRead }">{{ n.message }}</span>
              <span class="block text-[11px] text-ink/40 mt-0.5">{{ timeAgo(n.createdAt) }}</span>
            </span>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>
<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();
const items = ref([]); const unread = ref(0); const open = ref(false); const root = ref(null);
let timer = null;

async function load() {
  try {
    const { data } = await api.get("/notifications");
    items.value = data.items; unread.value = data.unread;
  } catch { /* صامت: الجرس لا يجب أن يزعج المستخدم */ }
}
function toggle() { open.value = !open.value; if (open.value) load(); }
async function markAll() {
  try { await api.patch("/notifications/read-all"); await load(); } catch { /* ignore */ }
}
async function openItem(n) {
  open.value = false;
  if (!n.isRead) { try { await api.patch(`/notifications/${n.id}/read`); } catch { /* ignore */ } load(); }
  if (n.link) router.push(n.link);
}
function timeAgo(d) {
  const s = Math.max(0, (Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return "الآن";
  if (s < 3600) return `منذ ${Math.floor(s / 60)} دقيقة`;
  if (s < 86400) return `منذ ${Math.floor(s / 3600)} ساعة`;
  return `منذ ${Math.floor(s / 86400)} يوم`;
}
function outside(e) { if (root.value && !root.value.contains(e.target)) open.value = false; }
onMounted(() => { load(); timer = setInterval(load, 30000); document.addEventListener("click", outside); });
onBeforeUnmount(() => { clearInterval(timer); document.removeEventListener("click", outside); });
</script>
