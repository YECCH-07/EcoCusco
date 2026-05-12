const pool = require('./db');

const insertPosition = (data, callback) => {
  const { compactador_id, imei, lat, lng, velocidad_kmh, rumbo, fix_at, tipo, raw_payload } = data;
  pool.query(
    `INSERT INTO gps_posiciones
      (compactador_id, imei, lat, lng, velocidad_kmh, rumbo, fix_at, tipo, raw_payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      compactador_id || null,
      imei,
      lat,
      lng,
      velocidad_kmh ?? null,
      rumbo ?? null,
      fix_at,
      tipo || 'location',
      raw_payload || null,
    ],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { id: result.insertId });
    }
  );
};

const latestPerCompactador = (callback) => {
  pool.query(
    `SELECT
       c.id           AS compactador_id,
       c.placa,
       c.modelo,
       c.estado,
       c.imei_gps,
       g.lat,
       g.lng,
       g.velocidad_kmh,
       g.rumbo,
       g.fix_at,
       g.tipo
     FROM compactadores c
     LEFT JOIN gps_posiciones g
       ON g.id = (
         SELECT id FROM gps_posiciones
         WHERE compactador_id = c.id AND tipo = 'location'
         ORDER BY fix_at DESC LIMIT 1
       )
     ORDER BY c.placa`,
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const recientesPorCompactador = (compactadorId, limit = 100, callback) => {
  pool.query(
    `SELECT id, lat, lng, velocidad_kmh, rumbo, fix_at, tipo
     FROM gps_posiciones
     WHERE compactador_id = ? AND tipo = 'location'
     ORDER BY fix_at DESC
     LIMIT ?`,
    [compactadorId, Number(limit) || 100],
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

module.exports = { insertPosition, latestPerCompactador, recientesPorCompactador };
