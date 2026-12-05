// التخصصات الخمسة بالكلية (نفس مفاتيح الباك إند)
export const MAJORS = [
  { key: "cs", label: "علوم الحاسوب" },
  { key: "it", label: "تقانة المعلومات" },
  { key: "se", label: "هندسة البرمجيات" },
  { key: "ais", label: "نظم المعلومات المحاسبية" },
  { key: "mis", label: "نظم المعلومات الإدارية" },
  { key: "lis", label: "نظم المعلومات المكتبية" },
];
export const majorLabel = (k) => MAJORS.find((m) => m.key === k)?.label || "";
