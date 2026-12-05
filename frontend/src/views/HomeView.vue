<template>
  <PublicLayout>
    <!-- Hero -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-20">
      <div class="flex flex-col-reverse lg:flex-row items-center gap-12">
        <!-- Floating card mockup (left side in RTL) -->
        <div class="flex-1 w-full max-w-md animate-in">
          <div class="bg-teal-50 rounded-3xl p-5 space-y-4">
            <div class="bg-white rounded-2xl p-4 shadow-sm">
              <span class="inline-block text-xs bg-teal-50 text-teal-700 rounded-full px-3 py-1 mb-3">مطابقة لمهاراتك</span>
              <p class="font-bold text-teal-900 mb-3">فرصة تدريب — تطوير الويب</p>
              <div class="flex flex-wrap gap-2">
                <span class="text-xs bg-amber-100 text-amber-600 rounded-full px-3 py-1 font-medium">React</span>
                <span class="text-xs bg-teal-900 text-white rounded-full px-3 py-1 font-medium">MySQL</span>
                <span class="text-xs bg-teal-900 text-white rounded-full px-3 py-1 font-medium">JavaScript</span>
              </div>
            </div>
            <div class="bg-white rounded-2xl p-4 shadow-sm">
              <p class="font-bold text-teal-900 mb-1.5">توصية إرشادية لك</p>
              <p class="text-sm text-ink/60">أضف مهارة React لملفك لتزيد توافقك مع فرص أكثر.</p>
            </div>
          </div>
        </div>

        <!-- Text content (right side in RTL) -->
        <div class="flex-1 w-full text-center lg:text-right animate-in" style="animation-delay:.1s">
          <span class="inline-block text-xs bg-teal-50 text-teal-700 rounded-full px-4 py-1.5 mb-5 font-medium">
            لطلاب وخريجي علوم الحاسوب
          </span>
          <h1 class="text-3xl sm:text-5xl font-black text-teal-900 leading-tight mb-5">
            من الجامعة إلى أول فرصة<br class="hidden sm:block" /> عمل، بخطوات واضحة.
          </h1>
          <p class="text-ink/70 max-w-xl mx-auto lg:mx-0 mb-8 text-base sm:text-lg">
            تمكين منصة تربط طلاب علوم الحاسوب والخريجين الجدد بشركات رقمية
            تبحث عن مواهب، وتوجّهك أكاديميًا نحو المهارات التي تحتاجها فرصتك.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
            <router-link to="/register" class="btn-primary">أنشئ ملفك الشخصي</router-link>
            <router-link to="/register" class="btn-outline">أنا شركة</router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- How it works (dark band) -->
    <section class="bg-teal-900 py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 class="text-2xl sm:text-3xl font-black text-white mb-12">كيف تعمل تمكين</h2>
        <div class="grid sm:grid-cols-3 gap-10 stagger">
          <div v-for="step in steps" :key="step.n">
            <div class="h-0.5 bg-amber-400 w-full mb-5"></div>
            <div class="flex items-start justify-between mb-2">
              <h3 class="font-bold text-white text-lg">{{ step.title }}</h3>
              <span class="text-amber-400 font-bold">{{ step.n }}</span>
            </div>
            <p class="text-white/60 text-sm leading-relaxed">{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Two modules -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 py-20">
      <h2 class="text-2xl sm:text-3xl font-black text-teal-900 mb-10">وحدتان، هدف واحد</h2>
      <div class="grid sm:grid-cols-2 gap-6">
        <div class="bg-teal-50 rounded-2xl p-8">
          <svg class="w-8 h-8 text-teal-700 mb-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l6.16-3.42A12.08 12.08 0 0121 10.5 12.08 12.08 0 0112 20.5 12.08 12.08 0 013 10.5a12.08 12.08 0 012.84-3.92L12 14z" />
          </svg>
          <h3 class="font-bold text-teal-900 text-lg mb-2">الإرشاد الأكاديمي</h3>
          <p class="text-ink/70 text-sm leading-relaxed">
            توصيات مخصصة لك بحسب ملفك ومهاراتك، لتعرف ما الذي تتعلمه بعد ذلك.
          </p>
        </div>
        <div class="bg-teal-50 rounded-2xl p-8">
          <svg class="w-8 h-8 text-teal-700 mb-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7h-3V5a2 2 0 00-2-2H9a2 2 0 00-2 2v2H4a1 1 0 00-1 1v10a2 2 0 002 2h14a2 2 0 002-2V8a1 1 0 00-1-1zM9 5h6v2H9V5z" />
          </svg>
          <h3 class="font-bold text-teal-900 text-lg mb-2">الفرص</h3>
          <p class="text-ink/70 text-sm leading-relaxed">
            تصفّح فرص التدريب والعمل التي تنشرها الشركات الرقمية، وقدّم عليها من مكان واحد.
          </p>
        </div>
      </div>
    </section>

    <!-- CTA banner -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
      <div class="bg-teal-600 rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div class="text-center sm:text-right">
          <h2 class="text-xl sm:text-2xl font-black text-white mb-2">هل تبحث شركتك عن مواهب؟</h2>
          <p class="text-white/80 text-sm">انشر فرصك واعرض المتطلبات المهارية، ووصل إلى طلاب وخريجين مؤهلين.</p>
        </div>
        <router-link to="/register" class="bg-white text-teal-900 px-6 py-3 rounded-lg font-medium shrink-0 hover:bg-teal-50 transition-colors">
          سجّل شركتك
        </router-link>
      </div>
    </section>
  </PublicLayout>
</template>

<script setup>
import PublicLayout from "../layouts/PublicLayout.vue";

const steps = [
  { n: "١", title: "أنشئ ملفك", desc: "أضف مهاراتك واهتماماتك ومستواك الأكاديمي." },
  { n: "٢", title: "نطابق مهاراتك", desc: "تُقارَن مهاراتك بمتطلبات الفرص لعرض الأنسب لك." },
  { n: "٣", title: "قدّم وتطوّر", desc: "قدّم على الفرص، واتبع التوصيات لسدّ فجوات المهارات." },
];
</script>
