-- شغّل هذا الملف مرة واحدة على قاعدة tamkeen_db الحالية (بدون حذف بياناتك)
USE tamkeen_db;
ALTER TABLE users
  ADD COLUMN isActive tinyint(1) NOT NULL DEFAULT 1,
  ADD COLUMN resetTokenHash varchar(64) DEFAULT NULL,
  ADD COLUMN resetTokenExpires datetime DEFAULT NULL;

CREATE TABLE IF NOT EXISTS notifications (
  id int NOT NULL AUTO_INCREMENT, userId int NOT NULL, message varchar(500) NOT NULL,
  link varchar(255) DEFAULT NULL, isRead tinyint(1) NOT NULL DEFAULT 0,
  createdAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id), KEY idx_user_read (userId,isRead),
  CONSTRAINT fk_notifications_user FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
