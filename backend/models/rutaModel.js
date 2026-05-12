const pool = require('./db');

const RUTA_COLUMNS = `
  r.id, r.nombre, r.zona_id, r.descripcion,
  r.hora_inicio, r.hora_fin, r.dias_semana, r.activo,
  r.created_at, r.updated_at,
  z.nombre AS zona_nombre
`;

const findAll = ({ zonaId, activo } = {}, callback) => {
  const where = [];
  const params = [];
  if (zonaId !== undefined) { where.push('r.zona_id = ?'); params.push(zonaId); }
  if (activo !== undefined) { where.push('r.activo = ?'); params.push(activo ? 1 : 0); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  pool.query(
    `SELECT ${RUTA_COLUMNS}
     FROM rutas r
     JOIN zonas z ON z.id = r.zona_id
     ${clause}
     ORDER BY r.nombre`,
    params,
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const findById = (id, callback) => {
  pool.query(
    `SELECT ${RUTA_COLUMNS}
     FROM rutas r
     JOIN zonas z ON z.id = r.zona_id
     WHERE r.id = ?
     LIMIT 1`,
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);

      pool.query(
        `SELECT id, orden, lat, lng, descripcion
         FROM puntos_ruta
         WHERE ruta_id = ?
         ORDER BY orden`,
        [id],
        (pErr, puntos) => {
          if (pErr) return callback(pErr, null);
          return callback(null, { ...results[0], puntos: puntos || [] });
        }
      );
    }
  );
};

const createWithPoints = (data, puntos, callback) => {
  pool.getConnection((connErr, conn) => {
    if (connErr) return callback(connErr, null);

    conn.beginTransaction((txErr) => {
      if (txErr) { conn.release(); return callback(txErr, null); }

      const { nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana } = data;
      conn.query(
        `INSERT INTO rutas (nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana, activo)
         VALUES (?, ?, ?, ?, ?, ?, 1)`,
        [nombre, zona_id, descripcion || null, hora_inicio || null, hora_fin || null, dias_semana || null],
        (insErr, result) => {
          if (insErr) return conn.rollback(() => { conn.release(); callback(insErr, null); });

          const rutaId = result.insertId;
          if (!puntos || puntos.length === 0) {
            return conn.commit((commitErr) => {
              conn.release();
              if (commitErr) return callback(commitErr, null);
              callback(null, { id: rutaId });
            });
          }

          const values = puntos.map((p, idx) => [rutaId, idx + 1, p.lat, p.lng, p.descripcion || null]);
          conn.query(
            'INSERT INTO puntos_ruta (ruta_id, orden, lat, lng, descripcion) VALUES ?',
            [values],
            (puntosErr) => {
              if (puntosErr) return conn.rollback(() => { conn.release(); callback(puntosErr, null); });
              conn.commit((commitErr) => {
                conn.release();
                if (commitErr) return callback(commitErr, null);
                callback(null, { id: rutaId });
              });
            }
          );
        }
      );
    });
  });
};

const updateWithPoints = (id, data, puntos, callback) => {
  pool.getConnection((connErr, conn) => {
    if (connErr) return callback(connErr, null);

    conn.beginTransaction((txErr) => {
      if (txErr) { conn.release(); return callback(txErr, null); }

      const fields = [];
      const values = [];
      if (data.nombre !== undefined)      { fields.push('nombre = ?');      values.push(data.nombre); }
      if (data.zona_id !== undefined)     { fields.push('zona_id = ?');     values.push(data.zona_id); }
      if (data.descripcion !== undefined) { fields.push('descripcion = ?'); values.push(data.descripcion); }
      if (data.hora_inicio !== undefined) { fields.push('hora_inicio = ?'); values.push(data.hora_inicio || null); }
      if (data.hora_fin !== undefined)    { fields.push('hora_fin = ?');    values.push(data.hora_fin || null); }
      if (data.dias_semana !== undefined) { fields.push('dias_semana = ?'); values.push(data.dias_semana || null); }
      if (data.activo !== undefined)      { fields.push('activo = ?');      values.push(data.activo ? 1 : 0); }

      const applyPoints = (cb) => {
        if (!puntos) return cb(null);
        conn.query('DELETE FROM puntos_ruta WHERE ruta_id = ?', [id], (delErr) => {
          if (delErr) return cb(delErr);
          if (puntos.length === 0) return cb(null);
          const values2 = puntos.map((p, idx) => [id, idx + 1, p.lat, p.lng, p.descripcion || null]);
          conn.query(
            'INSERT INTO puntos_ruta (ruta_id, orden, lat, lng, descripcion) VALUES ?',
            [values2],
            (insErr) => cb(insErr)
          );
        });
      };

      const finalize = (err) => {
        if (err) return conn.rollback(() => { conn.release(); callback(err, null); });
        conn.commit((commitErr) => {
          conn.release();
          if (commitErr) return callback(commitErr, null);
          callback(null, { id });
        });
      };

      if (fields.length === 0) {
        return applyPoints(finalize);
      }

      values.push(id);
      conn.query(
        `UPDATE rutas SET ${fields.join(', ')} WHERE id = ?`,
        values,
        (updErr, result) => {
          if (updErr) return conn.rollback(() => { conn.release(); callback(updErr, null); });
          if (result.affectedRows === 0) {
            return conn.rollback(() => { conn.release(); callback(null, { affectedRows: 0 }); });
          }
          applyPoints(finalize);
        }
      );
    });
  });
};

const remove = (id, callback) => {
  pool.query('DELETE FROM rutas WHERE id = ?', [id], (err, result) => {
    if (err) return callback(err, null);
    return callback(null, { affectedRows: result.affectedRows });
  });
};

module.exports = { findAll, findById, createWithPoints, updateWithPoints, remove };
