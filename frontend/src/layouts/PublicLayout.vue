<template>
  <div class="min-h-screen flex flex-col">
    <Navbar />
    <main class="flex-1"><slot /></main>
    <footer class="border-t border-teal-100 py-6 text-center text-sm text-teal-900/60">
      تمكين — مشروع تخرّج، جامعة النيلين · كلية علوم الحاسوب وتقانة المعلومات
    </footer>
  </div>
</template>
<script setup>
import Navbar from "../components/Navbar.vue";
</script>
