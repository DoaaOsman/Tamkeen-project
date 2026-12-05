const UserModel = require("../models/user.model");

async function listUsers(req, res) {
  res.json(await UserModel.findAll());
}
async function setUserStatus(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ message: "لا يمكنك تعطيل حسابك الخاص" });
  if (typeof req.body.isActive !== "boolean") return res.status(400).json({ message: "قيمة غير صحيحة" });
  const user = await UserModel.findById(id);
  if (!user) return res.status(404).json({ message: "المستخدم غير موجود" });
  await UserModel.setActive(id, req.body.isActive);
  res.json({ message: req.body.isActive ? "تم تفعيل الحساب" : "تم تعطيل الحساب" });
}
async function deleteUser(req, res) {
  const id = Number(req.params.id);
  if (id === req.user.id) return res.status(400).json({ message: "لا يمكنك حذف حسابك الخاص" });
  const user = await UserModel.findById(id);
  if (!user) return res.status(404).json({ message: "المستخدم غير موجود" });
  await UserModel.remove(id);
  res.json({ message: "تم حذف الحساب" });
}
module.exports = { listUsers, setUserStatus, deleteUser };
