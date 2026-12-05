<template>
  <PublicLayout>
    <div class="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <h1 class="text-6xl font-black text-teal-700 mb-3">404</h1>
      <p class="text-ink/70 mb-6">الصفحة التي تبحث عنها غير موجودة.</p>
      <router-link to="/" class="btn-primary">العودة للرئيسية</router-link>
    </div>
  </PublicLayout>
</template>
<script setup>
import PublicLayout from "../layouts/PublicLayout.vue";
</script>
