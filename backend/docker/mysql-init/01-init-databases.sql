-- Initialise les deux bases et les deux utilisateurs applicatifs.
-- MYSQL_DATABASE / MYSQL_USER créent déjà learncode + learncode@%.

CREATE DATABASE IF NOT EXISTS learncode
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS learncode_test
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS learncode_academie
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS learncode_academie_test
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'learncode'@'%' IDENTIFIED BY 'change-me';
CREATE USER IF NOT EXISTS 'learncode'@'localhost' IDENTIFIED BY 'change-me';
CREATE USER IF NOT EXISTS 'academie'@'%' IDENTIFIED BY 'change-me';
CREATE USER IF NOT EXISTS 'academie'@'localhost' IDENTIFIED BY 'change-me';

GRANT ALL PRIVILEGES ON learncode.* TO 'learncode'@'%';
GRANT ALL PRIVILEGES ON learncode_test.* TO 'learncode'@'%';
GRANT ALL PRIVILEGES ON learncode.* TO 'learncode'@'localhost';
GRANT ALL PRIVILEGES ON learncode_test.* TO 'learncode'@'localhost';

GRANT ALL PRIVILEGES ON learncode_academie.* TO 'academie'@'%';
GRANT ALL PRIVILEGES ON learncode_academie_test.* TO 'academie'@'%';
GRANT ALL PRIVILEGES ON learncode_academie.* TO 'academie'@'localhost';
GRANT ALL PRIVILEGES ON learncode_academie_test.* TO 'academie'@'localhost';

FLUSH PRIVILEGES;
