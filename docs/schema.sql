-- ============================================================
-- TaskFlow Database Schema
-- MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS taskflow_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE taskflow_db;

-- ============================================================
-- Table: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    username    VARCHAR(50)     NOT NULL,
    email       VARCHAR(100)    NOT NULL,
    password    VARCHAR(255)    NOT NULL,
    full_name   VARCHAR(100),
    role        ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    enabled     TINYINT(1)      NOT NULL DEFAULT 1,
    created_at  DATETIME(6),
    updated_at  DATETIME(6),

    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email    (email),
    UNIQUE KEY uk_users_username (username),
    INDEX idx_users_email        (email),
    INDEX idx_users_role         (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Table: tasks
-- ============================================================
CREATE TABLE IF NOT EXISTS tasks (
    id          BIGINT          NOT NULL AUTO_INCREMENT,
    user_id     BIGINT          NOT NULL,
    title       VARCHAR(200)    NOT NULL,
    description TEXT,
    status      ENUM('PENDING', 'IN_PROGRESS', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    priority    ENUM('LOW', 'MEDIUM', 'HIGH')               NOT NULL DEFAULT 'MEDIUM',
    due_date    DATE,
    created_at  DATETIME(6),
    updated_at  DATETIME(6),

    PRIMARY KEY (id),
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

    INDEX idx_tasks_user_id         (user_id),
    INDEX idx_tasks_status          (status),
    INDEX idx_tasks_priority        (priority),
    INDEX idx_tasks_due_date        (due_date),
    INDEX idx_tasks_user_status     (user_id, status),
    INDEX idx_tasks_user_priority   (user_id, priority),
    INDEX idx_tasks_created_at      (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- Sample seed data (optional — for development)
-- ============================================================
-- Insert a default admin user (password: Admin@123 — BCrypt hashed)
INSERT INTO users (username, email, password, full_name, role, enabled, created_at, updated_at)
VALUES (
    'admin',
    'admin@taskflow.com',
    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: password
    'TaskFlow Admin',
    'ADMIN',
    1,
    NOW(),
    NOW()
) ON DUPLICATE KEY UPDATE id = id;
