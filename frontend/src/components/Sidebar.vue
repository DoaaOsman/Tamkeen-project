<template>
  <aside class="md:w-60 md:min-h-[calc(100vh-4rem)] bg-white border-e border-teal-100">
    <nav class="flex md:flex-col gap-1 p-3 overflow-x-auto md:overflow-visible whitespace-nowrap md:whitespace-normal">
      <router-link
        v-for="link in links" :key="link.to" :to="link.to"
        class="px-4 py-2.5 rounded-lg text-sm font-medium text-ink hover:bg-teal-50"
        active-class="bg-teal-50 text-teal-900 font-bold"
      >{{ link.label }}</router-link>
    </nav>
  </aside>
</template>
<script setup>
defineProps({ links: { type: Array, required: true } });
</script>
