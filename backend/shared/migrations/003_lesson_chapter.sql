-- Chapitre d'une leçon (Académie). Colonne additive et nullable :
-- les leçons existantes restent intactes, chapter vaut NULL tant qu'il n'est pas renseigné.
-- Idempotent si la colonne a déjà été ajoutée par 005_curriculum_series.sql.

SET @exist := (
  SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'lessons' AND COLUMN_NAME = 'chapter'
);
SET @sql := IF(@exist = 0, 'ALTER TABLE lessons ADD COLUMN chapter VARCHAR(255) NULL AFTER title', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
