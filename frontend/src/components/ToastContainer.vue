<template>
  <div class="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[min(92vw,26rem)] flex flex-col gap-2 pointer-events-none" aria-live="polite">
    <transition-group name="toast">
      <div v-for="t in toasts" :key="t.id" role="status"
        class="pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg bg-white backdrop-blur"
        :class="styles[t.type].box">
        <span class="mt-0.5 shrink-0 w-6 h-6 rounded-full grid place-items-center text-white text-sm font-bold" :class="styles[t.type].dot">{{ styles[t.type].icon }}</span>
        <p class="flex-1 text-sm text-ink leading-6">{{ t.message }}</p>
        <button class="text-ink/40 hover:text-ink text-lg leading-none" aria-label="إغلاق" @click="dismiss(t.id)">×</button>
      </div>
    </transition-group>
  </div>
</template>
<script setup>
import { toasts, dismiss } from "../composables/useToast";
const styles = {
  success: { box: "border-teal-400/40", dot: "bg-teal-600", icon: "✓" },
  error: { box: "border-red-300", dot: "bg-red-500", icon: "!" },
  info: { box: "border-amber-400/50", dot: "bg-amber-400", icon: "i" },
};
</script>
