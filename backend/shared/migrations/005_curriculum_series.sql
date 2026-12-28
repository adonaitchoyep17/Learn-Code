-- Programme camerounais : séries du second cycle, examen, chapitre et trimestre.
-- Compatible avec une base où `lessons.chapter` existe déjà (migration 003 de production).

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lessons' AND COLUMN_NAME = 'chapter'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE lessons ADD COLUMN chapter VARCHAR(255) NULL AFTER title', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lessons' AND COLUMN_NAME = 'term'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE lessons ADD COLUMN term TINYINT UNSIGNED NULL AFTER chapter', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

ALTER TABLE lessons
  MODIFY COLUMN title VARCHAR(500) NOT NULL;

ALTER TABLE courses
  MODIFY COLUMN subject VARCHAR(80) NULL;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'series'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE courses ADD COLUMN series VARCHAR(16) NULL AFTER grade', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'optional'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE courses ADD COLUMN optional TINYINT(1) NOT NULL DEFAULT 0 AFTER series', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'content_ready'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE courses ADD COLUMN content_ready TINYINT(1) NOT NULL DEFAULT 1 AFTER optional', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND COLUMN_NAME = 'outline_json'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE courses ADD COLUMN outline_json MEDIUMTEXT NULL AFTER content_ready', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'series'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE users ADD COLUMN series VARCHAR(16) NULL AFTER grade', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @exist := (
  SELECT COUNT(*) FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'courses' AND INDEX_NAME = 'idx_courses_series'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE courses ADD KEY idx_courses_series (series)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
