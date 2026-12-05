import { reactive } from "vue";

export const confirmState = reactive({ open: false, title: "", message: "", confirmText: "تأكيد", danger: false, _resolve: null });

// الاستخدام: if (await confirmDialog({ title, message, danger: true })) { ... }
export function confirmDialog({ title = "تأكيد", message = "", confirmText = "تأكيد", danger = false } = {}) {
  return new Promise((resolve) => {
    Object.assign(confirmState, { open: true, title, message, confirmText, danger, _resolve: resolve });
  });
}
export function answerConfirm(value) {
  confirmState.open = false;
  confirmState._resolve?.(value);
  confirmState._resolve = null;
}
