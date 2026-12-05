<template>
  <transition name="modal">
    <div v-if="confirmState.open" class="fixed inset-0 z-[90] grid place-items-center p-4 bg-teal-900/40 backdrop-blur-sm" @click.self="answerConfirm(false)">
      <div class="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 modal-card" role="dialog" aria-modal="true">
        <h3 class="text-lg font-bold text-teal-900 mb-2">{{ confirmState.title }}</h3>
        <p class="text-sm text-ink/70 leading-6 mb-6">{{ confirmState.message }}</p>
        <div class="flex gap-2 justify-start">
          <button class="px-5 py-2.5 rounded-lg font-medium text-white active:scale-95 transition"
            :class="confirmState.danger ? 'bg-red-500 hover:bg-red-600' : 'bg-teal-600 hover:bg-teal-700'"
            @click="answerConfirm(true)">{{ confirmState.confirmText }}</button>
          <button class="btn-outline" @click="answerConfirm(false)">إلغاء</button>
        </div>
      </div>
    </div>
  </transition>
</template>
<script setup>
import { confirmState, answerConfirm } from "../composables/useConfirm";
</script>
