-- Chat élèves : salons de classe, messages privés, blocages et modération.
-- series_key vaut '' pour le premier cycle, afin que l'unicité du salon fonctionne.

ALTER TABLE users
  ADD COLUMN suspended_at TIMESTAMP NULL DEFAULT NULL AFTER last_login_at;

CREATE TABLE IF NOT EXISTS chat_rooms (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  grade ENUM('6e', '5e', '4e', '3e', '2nde', '1ere', 'terminale') NOT NULL,
  series_key VARCHAR(8) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_chat_rooms_class (grade, series_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_messages (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  room_id INT UNSIGNED NULL,
  sender_id INT UNSIGNED NOT NULL,
  recipient_id INT UNSIGNED NULL,
  body VARCHAR(500) NOT NULL,
  status ENUM('visible', 'hidden', 'deleted') NOT NULL DEFAULT 'visible',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_chat_messages_room (room_id, id),
  KEY idx_chat_messages_dm (sender_id, recipient_id, id),
  KEY idx_chat_messages_recipient (recipient_id, id),
  KEY idx_chat_messages_sender_created (sender_id, created_at),
  CONSTRAINT fk_chat_messages_room
    FOREIGN KEY (room_id) REFERENCES chat_rooms (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_chat_messages_sender
    FOREIGN KEY (sender_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_chat_messages_recipient
    FOREIGN KEY (recipient_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_blocks (
  blocker_id INT UNSIGNED NOT NULL,
  blocked_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (blocker_id, blocked_id),
  CONSTRAINT fk_chat_blocks_blocker
    FOREIGN KEY (blocker_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_chat_blocks_blocked
    FOREIGN KEY (blocked_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_reports (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  message_id INT UNSIGNED NOT NULL,
  reporter_id INT UNSIGNED NOT NULL,
  reason VARCHAR(200) NOT NULL,
  status ENUM('open', 'reviewed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_chat_reports_once (message_id, reporter_id),
  KEY idx_chat_reports_status (status, id),
  CONSTRAINT fk_chat_reports_message
    FOREIGN KEY (message_id) REFERENCES chat_messages (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_chat_reports_reporter
    FOREIGN KEY (reporter_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_moderation_log (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_id INT UNSIGNED NULL,
  action VARCHAR(40) NOT NULL,
  target_type VARCHAR(20) NOT NULL,
  target_id INT UNSIGNED NULL,
  detail VARCHAR(255) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_chat_moderation_created (created_at),
  CONSTRAINT fk_chat_moderation_actor
    FOREIGN KEY (actor_id) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chat_banned_words (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  word VARCHAR(80) NOT NULL,
  language ENUM('fr', 'en') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_chat_banned_words_word (word)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO chat_banned_words (word, language) VALUES
  ('connard', 'fr'),
  ('connasse', 'fr'),
  ('salope', 'fr'),
  ('pute', 'fr'),
  ('putain', 'fr'),
  ('encule', 'fr'),
  ('enculer', 'fr'),
  ('nique', 'fr'),
  ('ntm', 'fr'),
  ('fdp', 'fr'),
  ('batard', 'fr'),
  ('salaud', 'fr'),
  ('merde', 'fr'),
  ('bordel', 'fr'),
  ('foutre', 'fr'),
  ('couille', 'fr'),
  ('bite', 'fr'),
  ('chatte', 'fr'),
  ('porn', 'en'),
  ('porno', 'fr'),
  ('nude', 'en'),
  ('nudes', 'en'),
  ('fuck', 'en'),
  ('fucking', 'en'),
  ('shit', 'en'),
  ('bitch', 'en'),
  ('asshole', 'en'),
  ('bastard', 'en'),
  ('dick', 'en'),
  ('slut', 'en'),
  ('whore', 'en'),
  ('rape', 'en'),
  ('nigger', 'en'),
  ('faggot', 'en');
