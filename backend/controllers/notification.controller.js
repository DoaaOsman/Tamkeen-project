const NotificationModel = require("../models/notification.model");
async function list(req, res) {
  const [items, unread] = await Promise.all([
    NotificationModel.findByUser(req.user.id), NotificationModel.unreadCount(req.user.id),
  ]);
  res.json({ items, unread });
}
async function readAll(req, res) { await NotificationModel.markAllRead(req.user.id); res.json({ ok: true }); }
async function readOne(req, res) { await NotificationModel.markRead(req.user.id, Number(req.params.id)); res.json({ ok: true }); }
module.exports = { list, readAll, readOne };
