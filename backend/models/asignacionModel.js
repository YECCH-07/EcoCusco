const pool = require('./db');

const ASIG_COLUMNS = `
  a.id, a.ruta_id, a.compactador_id, a.chofer_id, a.ayudante_id,
  a.fecha, a.estado, a.observaciones,
  a.created_at, a.updated_at,
  r.nombre   AS ruta_nombre,
  z.nombre   AS zona_nombre,
  c.placa    AS compactador_placa,
  uc.usuario AS chofer_usuario,
  uc.nombres AS chofer_nombres,
  uc.apellidos AS chofer_apellidos,
  ua.usuario AS ayudante_usuario,
  ua.nombres AS ayudante_nombres,
  ua.apellidos AS ayudante_apellidos
`;

const JOINS = `
  FROM asignaciones a
  JOIN rutas r            ON r.id = a.ruta_id
  JOIN zonas z            ON z.id = r.zona_id
  JOIN compactadores c    ON c.id = a.compactador_id
  JOIN usuarios uc        ON uc.id = a.chofer_id
  LEFT JOIN usuarios ua   ON ua.id = a.ayudante_id
`;

const findAll = ({ fecha, fechaDesde, fechaHasta, estado, rutaId } = {}, callback) => {
  const where = [];
  const params = [];
  if (fecha)       { where.push('a.fecha = ?'); params.push(fecha); }
  if (fechaDesde)  { where.push('a.fecha >= ?'); params.push(fechaDesde); }
  if (fechaHasta)  { where.push('a.fecha <= ?'); params.push(fechaHasta); }
  if (estado)      { where.push('a.estado = ?'); params.push(estado); }
  if (rutaId)      { where.push('a.ruta_id = ?'); params.push(rutaId); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  pool.query(
    `SELECT ${ASIG_COLUMNS} ${JOINS} ${clause} ORDER BY a.fecha DESC, a.created_at DESC`,
    params,
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const findById = (id, callback) => {
  pool.query(
    `SELECT ${ASIG_COLUMNS} ${JOINS} WHERE a.id = ? LIMIT 1`,
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const create = (data, callback) => {
  const { ruta_id, compactador_id, chofer_id, ayudante_id, fecha, estado, observaciones } = data;
  pool.query(
    `INSERT INTO asignaciones (ruta_id, compactador_id, chofer_id, ayudante_id, fecha, estado, observaciones)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      ruta_id,
      compactador_id,
      chofer_id,
      ayudante_id || null,
      fecha,
      estado || 'planificada',
      observaciones || null,
    ],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { id: result.insertId });
    }
  );
};

const update = (id, data, callback) => {
  const fields = [];
  const values = [];
  const allowed = ['ruta_id', 'compactador_id', 'chofer_id', 'ayudante_id', 'fecha', 'estado', 'observaciones'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key] === '' ? null : data[key]);
    }
  }
  if (fields.length === 0) return callback(null, { affectedRows: 0 });
  values.push(id);
  pool.query(
    `UPDATE asignaciones SET ${fields.join(', ')} WHERE id = ?`,
    values,
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

const remove = (id, callback) => {
  pool.query('DELETE FROM asignaciones WHERE id = ?', [id], (err, result) => {
    if (err) return callback(err, null);
    return callback(null, { affectedRows: result.affectedRows });
  });
};

module.exports = { findAll, findById, create, update, remove };
