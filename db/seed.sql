-- =====================================================================
-- EcoCusco — Datos semilla para desarrollo
-- Idempotente: usa INSERT IGNORE / ON DUPLICATE KEY UPDATE.
-- =====================================================================

USE software;

-- ---------------------------------------------------------------------
-- USUARIO ADMIN POR DEFECTO
-- usuario: admin
-- password: admin123  (hash bcrypt $2b$10$..., generado en runtime)
-- IMPORTANTE: cambiar este password apenas se aplique en un entorno real.
-- ---------------------------------------------------------------------
INSERT INTO usuarios (usuario, password, nombres, apellidos, rol, activo)
VALUES (
  'admin',
  '$2b$10$aCM8fafrKnJaQXClpf3neu/PqPVuOKVIUR3UFKWuKDMdTezl9XKOa',
  'Administrador',
  'EcoCusco',
  'admin',
  1
)
ON DUPLICATE KEY UPDATE
  password = VALUES(password),
  updated_at = CURRENT_TIMESTAMP;

-- ---------------------------------------------------------------------
-- ZONAS DE EJEMPLO (sectores conocidos del Cusco)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO zonas (nombre, descripcion) VALUES
  ('Centro Histórico',  'Plaza de Armas y alrededores'),
  ('San Blas',           'Barrio tradicional de San Blas'),
  ('Wanchaq',            'Distrito de Wanchaq'),
  ('San Sebastián',      'Distrito de San Sebastián'),
  ('Santiago',           'Distrito de Santiago'),
  ('San Jerónimo',       'Distrito de San Jerónimo');

-- ---------------------------------------------------------------------
-- COMPACTADORES DE EJEMPLO
-- ---------------------------------------------------------------------
INSERT IGNORE INTO compactadores (placa, modelo, marca, anio, capacidad_m3, imei_gps, estado) VALUES
  ('X1A-001', 'FE 1417', 'Hino',       2020, 12.00, '123456789012345', 'operativo'),
  ('X1A-002', 'F-1830',  'Mercedes',   2021, 14.00, '123456789012346', 'operativo'),
  ('X1A-003', 'KingLong','KingLong',   2019, 10.00, '123456789012347', 'mantenimiento');

-- ---------------------------------------------------------------------
-- RUTAS DE EJEMPLO
-- ---------------------------------------------------------------------
INSERT IGNORE INTO rutas (nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana)
SELECT 'Ruta Centro - Mañana', id, 'Recorrido matutino Plaza-Av. El Sol', '06:00:00', '10:00:00', 'L,M,X,J,V,S'
FROM zonas WHERE nombre = 'Centro Histórico';

INSERT IGNORE INTO rutas (nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana)
SELECT 'Ruta Wanchaq - Tarde', id, 'Recorrido vespertino Wanchaq', '14:00:00', '18:00:00', 'L,X,V'
FROM zonas WHERE nombre = 'Wanchaq';
