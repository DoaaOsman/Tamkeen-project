const db = require("../config/db");

const NotificationModel = {
  async create(userId, message, link = null) {
    await db.query("INSERT INTO notifications (userId, message, link) VALUES (?, ?, ?)", [userId, message, link]);
  },
  async findByUser(userId, limit = 30) {
    const [rows] = await db.query(
      "SELECT id, message, link, isRead, createdAt FROM notifications WHERE userId = ? ORDER BY createdAt DESC, id DESC LIMIT ?",
      [userId, limit]
    );
    return rows;
  },
  async unreadCount(userId) {
    const [rows] = await db.query("SELECT COUNT(*) AS c FROM notifications WHERE userId = ? AND isRead = 0", [userId]);
    return rows[0].c;
  },
  async markAllRead(userId) {
    await db.query("UPDATE notifications SET isRead = 1 WHERE userId = ?", [userId]);
  },
  async markRead(userId, id) {
    await db.query("UPDATE notifications SET isRead = 1 WHERE userId = ? AND id = ?", [userId, id]);
  },
};
module.exports = NotificationModel;
