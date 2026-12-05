-- شغّل هذا الملف على قاعدة tamkeen_db (آمن لو اتشغّل أكثر من مرة، ويكمل من حيث توقف)
USE tamkeen_db;

-- 1) عمود التخصص للطالب (إن لم يكن موجودا)
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'studentprofiles' AND COLUMN_NAME = 'major') = 0,
  'ALTER TABLE studentprofiles ADD COLUMN major varchar(10) DEFAULT NULL AFTER academicYear', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- 2) عمود التخصص في المتطلبات (الصفوف الحالية تصبح هندسة برمجيات)
SET @s = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'level_requirements' AND COLUMN_NAME = 'major') = 0,
  'ALTER TABLE level_requirements ADD COLUMN major varchar(10) NOT NULL DEFAULT ''se'' AFTER id', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- 3) حذف المفتاح الفريد القديم (مرحلة + مهارة) لأنه يمنع تكرار المهارة بين التخصصات
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'level_requirements' AND INDEX_NAME = 'uq_level_skill') > 0,
  'ALTER TABLE level_requirements DROP INDEX uq_level_skill', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- 4) المفتاح الفريد الجديد (تخصص + مرحلة + مهارة)
SET @s = IF((SELECT COUNT(*) FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'level_requirements' AND INDEX_NAME = 'uq_major_level_skill') = 0,
  'ALTER TABLE level_requirements ADD UNIQUE KEY uq_major_level_skill (major, academicYear, skill_id)', 'SELECT 1');
PREPARE st FROM @s; EXECUTE st; DEALLOCATE PREPARE st;

-- 5) نسخ متطلبات هندسة البرمجيات لبقية التخصصات حتى لا تبقى فارغة (عدّليها من لوحة الإدارة)
INSERT IGNORE INTO level_requirements (major, academicYear, skill_id)
SELECT m.major, lr.academicYear, lr.skill_id
FROM level_requirements lr
JOIN (SELECT 'cs' AS major UNION SELECT 'it' UNION SELECT 'ais' UNION SELECT 'mis' UNION SELECT 'lis') m
WHERE lr.major = 'se';

-- 6) إزالة القيمة الافتراضية من العمود
ALTER TABLE level_requirements ALTER COLUMN major DROP DEFAULT;
