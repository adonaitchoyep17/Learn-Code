-- Chapitre d'une leçon (Académie). Colonne additive et nullable :
-- les leçons existantes restent intactes, chapter vaut NULL tant qu'il n'est pas renseigné.

ALTER TABLE lessons
  ADD COLUMN chapter VARCHAR(255) NULL AFTER title;
