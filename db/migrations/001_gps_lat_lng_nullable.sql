-- =====================================================================
-- Migración: permitir lat/lng NULL en gps_posiciones
-- Fecha: 2026-05-12
-- Motivo: las tramas tipo heartbeat del Coban 303G no traen fix GPS;
--        registrarlas igual permite auditar "el dispositivo está vivo
--        pero sin señal" sin tener que descartar la información.
-- Idempotente.
-- =====================================================================

USE software;

ALTER TABLE gps_posiciones
  MODIFY COLUMN lat DECIMAL(10,7) NULL,
  MODIFY COLUMN lng DECIMAL(10,7) NULL;
