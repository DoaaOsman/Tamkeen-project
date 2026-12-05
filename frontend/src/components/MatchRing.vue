<template>
  <div class="relative inline-grid place-items-center" :style="{ width: size + 'px', height: size + 'px' }">
    <svg :width="size" :height="size" viewBox="0 0 100 100" class="-rotate-90">
      <circle cx="50" cy="50" r="42" fill="none" stroke="#E9F3EC" stroke-width="9" />
      <circle cx="50" cy="50" r="42" fill="none" :stroke="color" stroke-width="9" stroke-linecap="round"
        class="match-ring-fill" :stroke-dasharray="`${(shown / 100) * 263.9} 263.9`" />
    </svg>
    <span class="absolute font-black" :style="{ color, fontSize: size / 4.2 + 'px' }">{{ shown }}%</span>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted } from "vue";
const props = defineProps({ percentage: { type: Number, default: 0 }, size: { type: Number, default: 120 } });
const shown = ref(0);
// يحرّك الرقم والحلقة من القيمة الحالية إلى الجديدة
function animateTo(target) {
  const from = shown.value, start = performance.now(), dur = 700;
  function step(now) {
    const t = Math.min(1, (now - start) / dur);
    shown.value = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
onMounted(() => animateTo(props.percentage));
watch(() => props.percentage, animateTo);
const color = computed(() => (shown.value >= 75 ? "#146C4B" : shown.value >= 40 ? "#CBA135" : shown.value > 0 ? "#E5736B" : "#9CA3AF"));
</script>
