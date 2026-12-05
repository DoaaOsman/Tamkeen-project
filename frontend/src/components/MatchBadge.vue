<template>
  <div class="flex items-center gap-2">
    <div class="w-16 h-16 rounded-full grid place-items-center border-4" :class="ringColor">
      <span class="font-bold text-sm" :class="textColor">{{ percentage }}%</span>
    </div>
    <span class="text-xs text-ink/60">نسبة التطابق</span>
  </div>
</template>
<script setup>
import { computed } from "vue";
const props = defineProps({ percentage: { type: Number, required: true } });
const ringColor = computed(() => {
  if (props.percentage >= 75) return "border-teal-600";
  if (props.percentage >= 40) return "border-amber-400";
  return "border-red-300";
});
const textColor = computed(() => {
  if (props.percentage >= 75) return "text-teal-700";
  if (props.percentage >= 40) return "text-amber-600";
  return "text-red-500";
});
</script>
