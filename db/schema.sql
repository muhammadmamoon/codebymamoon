-- CodeByMamoon: MySQL schema (run in Hostinger → Databases → phpMyAdmin → SQL). Safe to re-run.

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

-- Visitor analytics (cookieless). visitor_id is a daily-rotating hash; no IP addresses are stored.
CREATE TABLE IF NOT EXISTS page_views (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  visitor_id    CHAR(16)      NOT NULL,
  path          VARCHAR(255)  NOT NULL,
  referrer_host VARCHAR(255)  NULL,
  utm_source    VARCHAR(100)  NULL,
  utm_medium    VARCHAR(100)  NULL,
  utm_campaign  VARCHAR(100)  NULL,
  country       CHAR(2)       NULL,
  device        VARCHAR(10)   NOT NULL,
  browser       VARCHAR(40)   NOT NULL,
  os            VARCHAR(40)   NOT NULL,
  PRIMARY KEY (id),
  KEY idx_pv_created (created_at),
  KEY idx_pv_visitor (visitor_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS events (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  visitor_id  CHAR(16)     NOT NULL,
  name        VARCHAR(60)  NOT NULL,
  label       VARCHAR(255) NULL,
  path        VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_ev_created (created_at),
  KEY idx_ev_name (name, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Content edited in /admin → Content (services, tech stack, pricing). One JSON document per section;
-- a missing row means "use the default from src/content/site.ts".
CREATE TABLE IF NOT EXISTS site_content (
  name        VARCHAR(40)  NOT NULL,
  data        MEDIUMTEXT   NOT NULL,
  updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Images uploaded in /admin/content (case-study screenshots). Served at /media/<id>.
CREATE TABLE IF NOT EXISTS media (
  id          VARCHAR(64)  NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  mime        VARCHAR(40)  NOT NULL,
  bytes       MEDIUMBLOB   NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Retention (suggested): delete analytics older than 13 months, e.g. monthly in phpMyAdmin:
--   DELETE FROM page_views WHERE created_at < UTC_TIMESTAMP() - INTERVAL 13 MONTH;
--   DELETE FROM events     WHERE created_at < UTC_TIMESTAMP() - INTERVAL 13 MONTH;
-- Removal request (see /privacy):
--   DELETE FROM contact_submissions WHERE email = 'person@example.com';
