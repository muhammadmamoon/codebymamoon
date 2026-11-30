-- CodeByMamoon: MySQL schema (run once in Hostinger → Databases → phpMyAdmin → SQL)

CREATE TABLE IF NOT EXISTS contact_submissions (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  name        VARCHAR(120) NOT NULL,
  email       VARCHAR(254) NOT NULL,
  phone       VARCHAR(40)  NULL,
  message     TEXT         NOT NULL,
  page        VARCHAR(255) NULL,
  status      ENUM('new', 'replied', 'archived') NOT NULL DEFAULT 'new',
  PRIMARY KEY (id),
  KEY idx_created_at (created_at),
  KEY idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- To honour a removal request (see /privacy):
--   DELETE FROM contact_submissions WHERE email = 'person@example.com';
