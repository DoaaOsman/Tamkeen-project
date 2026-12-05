// التخصصات الخمسة بالكلية (المفتاح يُخزَّن في قاعدة البيانات)
const MAJORS = {
  cs: "علوم الحاسوب",
  it: "تقانة المعلومات",
  se: "هندسة البرمجيات",
  ais: "نظم المعلومات المحاسبية",
  mis: "نظم المعلومات الإدارية",
  lis: "نظم المعلومات المكتبية",
};
const isValidMajor = (m) => Object.prototype.hasOwnProperty.call(MAJORS, m);
module.exports = { MAJORS, isValidMajor };
