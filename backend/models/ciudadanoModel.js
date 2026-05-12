const pool = require('./db');

const findByDeviceId = (deviceId, callback) => {
  pool.query(
    `SELECT c.id, c.device_id, c.nombres, c.zona_id, c.direccion,
            c.push_token, c.acepta_alertas, c.created_at, c.updated_at,
            z.nombre AS zona_nombre
     FROM ciudadanos c
     LEFT JOIN zonas z ON z.id = c.zona_id
     WHERE c.device_id = ? LIMIT 1`,
    [deviceId],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const upsert = (data, callback) => {
  const { device_id, nombres, zona_id, direccion, push_token, acepta_alertas } = data;
  pool.query(
    `INSERT INTO ciudadanos (device_id, nombres, zona_id, direccion, push_token, acepta_alertas)
     VALUES (?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       nombres        = COALESCE(VALUES(nombres), nombres),
       zona_id        = COALESCE(VALUES(zona_id), zona_id),
       direccion      = COALESCE(VALUES(direccion), direccion),
       push_token     = COALESCE(VALUES(push_token), push_token),
       acepta_alertas = VALUES(acepta_alertas),
       updated_at     = CURRENT_TIMESTAMP`,
    [
      device_id,
      nombres || null,
      zona_id || null,
      direccion || null,
      push_token || null,
      acepta_alertas === false ? 0 : 1,
    ],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows, insertId: result.insertId });
    }
  );
};

const update = (deviceId, data, callback) => {
  const fields = [];
  const values = [];
  const allowed = ['nombres', 'zona_id', 'direccion', 'push_token', 'acepta_alertas'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      if (key === 'acepta_alertas') {
        values.push(data[key] ? 1 : 0);
      } else {
        values.push(data[key] === '' ? null : data[key]);
      }
    }
  }
  if (fields.length === 0) return callback(null, { affectedRows: 0 });
  values.push(deviceId);
  pool.query(
    `UPDATE ciudadanos SET ${fields.join(', ')} WHERE device_id = ?`,
    values,
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

module.exports = { findByDeviceId, upsert, update };
