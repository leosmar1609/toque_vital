-- Estrutura do banco no MySQL / MariaDB (Hostinger, TiDB e outros compatíveis com MySQL).
-- O servidor cria as tabelas sozinho na primeira conexão. Se preferir, importe este arquivo pelo phpMyAdmin.
-- Datas e horários ficam como texto ('2026-12-08', '14:30', ISO) para funcionar igual ao SQLite.
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  role          VARCHAR(20)  NOT NULL CHECK (role IN ('client', 'professional')),
  name          VARCHAR(160) NOT NULL,
  email         VARCHAR(190) NOT NULL UNIQUE,
  phone         VARCHAR(30)  NOT NULL,
  cpf           VARCHAR(20),
  birth         VARCHAR(10),
  sex           VARCHAR(40),
  notes         TEXT,
  profile_json  MEDIUMTEXT,
  password_hash VARCHAR(200) NOT NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sessions (
  token      VARCHAR(64)  NOT NULL PRIMARY KEY,
  user_id    INT UNSIGNED NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS appointments (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  protocol     VARCHAR(20)  NOT NULL UNIQUE,
  user_id      INT UNSIGNED NOT NULL,
  service      VARCHAR(40)  NOT NULL,
  date         CHAR(10)     NOT NULL,
  time         CHAR(5)      NOT NULL,
  regions_json TEXT         NOT NULL,
  notes        TEXT         NOT NULL,
  status       VARCHAR(20)  NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'confirmado', 'concluido', 'cancelado')),
  created_at   VARCHAR(30)  NOT NULL,
  INDEX appointments_slot (date, time),
  CONSTRAINT appointments_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  appointment_id INT UNSIGNED NOT NULL,
  `read`         TINYINT(1)   NOT NULL DEFAULT 0,
  created_at     VARCHAR(30)  NOT NULL,
  CONSTRAINT notifications_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  `key`  VARCHAR(64) NOT NULL PRIMARY KEY,
  value  TEXT        NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
