-- See Compare Buy CMS support schema.
--
-- This migration is intentionally idempotent so it can be checked safely before
-- or after importing the public website dump. It adds CMS authentication data to
-- the shared authors table and creates the CMS-only activity log table.

SET @cms_schema = DATABASE();

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `username` VARCHAR(100) NULL AFTER `avatar_url`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'username'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `email` VARCHAR(255) NULL AFTER `username`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'email'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `password_hash` VARCHAR(255) NULL AFTER `email`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'password_hash'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `role` ENUM(''admin'', ''user'') NOT NULL DEFAULT ''user'' AFTER `password_hash`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'role'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `last_login_at` DATETIME NULL AFTER `role`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'last_login_at'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'ALTER TABLE `authors` ADD COLUMN `deactivated_at` DATETIME NULL AFTER `last_login_at`',
    'SELECT 1'
  )
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND COLUMN_NAME = 'deactivated_at'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'CREATE UNIQUE INDEX `uq_authors_username` ON `authors` (`username`)',
    'SELECT 1'
  )
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND INDEX_NAME = 'uq_authors_username'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

SET @cms_sql = (
  SELECT IF(
    COUNT(*) = 0,
    'CREATE UNIQUE INDEX `uq_authors_email` ON `authors` (`email`)',
    'SELECT 1'
  )
  FROM information_schema.STATISTICS
  WHERE TABLE_SCHEMA = @cms_schema AND TABLE_NAME = 'authors' AND INDEX_NAME = 'uq_authors_email'
);
PREPARE cms_stmt FROM @cms_sql;
EXECUTE cms_stmt;
DEALLOCATE PREPARE cms_stmt;

CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `body` TEXT NOT NULL,
  `message` TEXT NOT NULL,
  `method` VARCHAR(10) NOT NULL,
  `url` VARCHAR(2048) NOT NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_logs_method` (`method`),
  KEY `idx_activity_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

SET @cms_sql = NULL;
SET @cms_schema = NULL;
