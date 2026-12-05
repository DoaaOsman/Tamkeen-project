import { reactive } from "vue";

// حالة مشتركة بسيطة لرسائل Toast (بدون الحاجة لمكتبة خارجية)
export const toasts = reactive([]);
let nextId = 1;

function push(type, message, duration = 4000) {
  const id = nextId++;
  toasts.push({ id, type, message });
  if (duration > 0) setTimeout(() => dismiss(id), duration);
  return id;
}
export function dismiss(id) {
  const i = toasts.findIndex((t) => t.id === id);
  if (i !== -1) toasts.splice(i, 1);
}
// يستخرج رسالة الخطأ من استجابة الخادم أو يرجع رسالة افتراضية
export function errMsg(err, fallback = "حدث خطأ غير متوقع") {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === "ERR_NETWORK") return "تعذر الاتصال بالخادم. تأكد من تشغيل الباك إند";
  return fallback;
}

export function useToast() {
  return {
    success: (m, d) => push("success", m, d),
    error: (m, d) => push("error", m, d ?? 5000),
    info: (m, d) => push("info", m, d),
    fromError: (err, fallback) => push("error", errMsg(err, fallback), 5000),
  };
}
