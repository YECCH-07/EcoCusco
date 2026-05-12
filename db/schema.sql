-- =====================================================================
-- EcoCusco — Esquema inicial de base de datos
-- Motor: MySQL 8
-- Charset: utf8mb4 / utf8mb4_unicode_ci
-- Idempotente: puede ejecutarse varias veces sin errores.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS software
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE software;

-- ---------------------------------------------------------------------
-- USUARIOS (admins, choferes, ayudantes)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  usuario      VARCHAR(60)  NOT NULL UNIQUE,
  password     VARCHAR(255) NOT NULL,
  nombres      VARCHAR(120) NOT NULL,
  apellidos    VARCHAR(120) NOT NULL,
  dni          VARCHAR(15)  NULL UNIQUE,
  telefono     VARCHAR(20)  NULL,
  rol          ENUM('admin','chofer','ayudante') NOT NULL DEFAULT 'admin',
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  created_at   DATETIME     DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_usuarios_rol (rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- ZONAS (sectores de la ciudad)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS zonas (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nombre       VARCHAR(120) NOT NULL UNIQUE,
  descripcion  TEXT NULL,
  poligono     JSON NULL,
  activo       TINYINT(1) NOT NULL DEFAULT 1,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- RUTAS (recorrido planificado, pertenece a una zona)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rutas (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  zona_id       INT NOT NULL,
  descripcion   TEXT NULL,
  hora_inicio   TIME NULL,
  hora_fin      TIME NULL,
  dias_semana   VARCHAR(20) NULL,  -- ej: 'L,M,X,J,V'
  activo        TINYINT(1) NOT NULL DEFAULT 1,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_rutas_zona FOREIGN KEY (zona_id) REFERENCES zonas(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX idx_rutas_zona (zona_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- PUNTOS DE RUTA (secuencia de waypoints de una ruta)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS puntos_ruta (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  ruta_id     INT NOT NULL,
  orden       INT NOT NULL,
  lat         DECIMAL(10,7) NOT NULL,
  lng         DECIMAL(10,7) NOT NULL,
  descripcion VARCHAR(255) NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_puntos_ruta FOREIGN KEY (ruta_id) REFERENCES rutas(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  UNIQUE KEY uq_puntos_ruta_orden (ruta_id, orden),
  INDEX idx_puntos_ruta (ruta_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- COMPACTADORES (flota de camiones)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS compactadores (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  placa       VARCHAR(15) NOT NULL UNIQUE,
  modelo      VARCHAR(80) NULL,
  marca       VARCHAR(80) NULL,
  anio        YEAR NULL,
  capacidad_m3 DECIMAL(6,2) NULL,
  imei_gps    VARCHAR(20) NULL UNIQUE,
  estado      ENUM('operativo','mantenimiento','fuera_servicio') NOT NULL DEFAULT 'operativo',
  observaciones TEXT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_compactadores_estado (estado),
  INDEX idx_compactadores_imei (imei_gps)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- ASIGNACIONES (ruta + compactador + chofer + ayudante + fecha)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS asignaciones (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  ruta_id         INT NOT NULL,
  compactador_id  INT NOT NULL,
  chofer_id       INT NOT NULL,
  ayudante_id     INT NULL,
  fecha           DATE NOT NULL,
  estado          ENUM('planificada','en_curso','completada','cancelada') NOT NULL DEFAULT 'planificada',
  observaciones   TEXT NULL,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_asig_ruta        FOREIGN KEY (ruta_id)        REFERENCES rutas(id)        ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_asig_compactador FOREIGN KEY (compactador_id) REFERENCES compactadores(id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_asig_chofer      FOREIGN KEY (chofer_id)      REFERENCES usuarios(id)      ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_asig_ayudante    FOREIGN KEY (ayudante_id)    REFERENCES usuarios(id)      ON DELETE SET NULL  ON UPDATE CASCADE,
  UNIQUE KEY uq_asig_compactador_fecha (compactador_id, fecha),
  INDEX idx_asig_fecha (fecha),
  INDEX idx_asig_estado (estado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- GPS_POSICIONES (ingesta de tramas del Coban 303G)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gps_posiciones (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  compactador_id  INT NULL,
  imei            VARCHAR(20) NOT NULL,
  lat             DECIMAL(10,7) NULL,
  lng             DECIMAL(10,7) NULL,
  velocidad_kmh   DECIMAL(5,2) NULL,
  rumbo           SMALLINT NULL,
  fix_at          DATETIME NOT NULL,
  tipo            ENUM('location','heartbeat','alarm') NOT NULL DEFAULT 'location',
  raw_payload     TEXT NULL,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_gps_compactador FOREIGN KEY (compactador_id)
    REFERENCES compactadores(id) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_gps_compactador_time (compactador_id, fix_at),
  INDEX idx_gps_imei_time (imei, fix_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- CIUDADANOS (registro de la app móvil — opcional, identificación por dispositivo)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ciudadanos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  device_id     VARCHAR(120) NOT NULL UNIQUE,
  nombres       VARCHAR(120) NULL,
  zona_id       INT NULL,
  direccion     VARCHAR(255) NULL,
  push_token    VARCHAR(255) NULL,
  acepta_alertas TINYINT(1) NOT NULL DEFAULT 1,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_ciud_zona FOREIGN KEY (zona_id) REFERENCES zonas(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_ciud_zona (zona_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- NOTICIAS (comunicados publicados en la app)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS noticias (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  titulo       VARCHAR(200) NOT NULL,
  contenido    TEXT NOT NULL,
  imagen_url   VARCHAR(500) NULL,
  publicado    TINYINT(1) NOT NULL DEFAULT 0,
  publicado_at DATETIME NULL,
  autor_id     INT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_noticias_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_noticias_publicado (publicado, publicado_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- NOTIFICACIONES (push hacia ciudadanos)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notificaciones (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  titulo       VARCHAR(200) NOT NULL,
  cuerpo       TEXT NOT NULL,
  tipo         ENUM('cercania','cambio_horario','campania','general') NOT NULL DEFAULT 'general',
  zona_id      INT NULL,
  enviada      TINYINT(1) NOT NULL DEFAULT 0,
  enviada_at   DATETIME NULL,
  destinatarios INT NULL,
  autor_id     INT NULL,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_zona FOREIGN KEY (zona_id) REFERENCES zonas(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_notif_autor FOREIGN KEY (autor_id) REFERENCES usuarios(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_notif_tipo (tipo, enviada_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- REPORTES_LOG (eventos para reportes y auditoría)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS reportes_log (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  asignacion_id  INT NULL,
  tipo_evento    ENUM('inicio_ruta','fin_ruta','incidencia','retraso','desvio') NOT NULL,
  descripcion    TEXT NULL,
  lat            DECIMAL(10,7) NULL,
  lng            DECIMAL(10,7) NULL,
  registrado_por INT NULL,
  ocurrido_at    DATETIME NOT NULL,
  created_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rep_asignacion FOREIGN KEY (asignacion_id) REFERENCES asignaciones(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT fk_rep_usuario FOREIGN KEY (registrado_por) REFERENCES usuarios(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX idx_rep_tipo_tiempo (tipo_evento, ocurrido_at),
  INDEX idx_rep_asignacion (asignacion_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
