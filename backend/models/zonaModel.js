const pool = require('./db');

const findAll = (callback) => {
  pool.query(
    'SELECT id, nombre, descripcion, activo, created_at, updated_at FROM zonas ORDER BY nombre',
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const findById = (id, callback) => {
  pool.query(
    'SELECT id, nombre, descripcion, activo, created_at, updated_at FROM zonas WHERE id = ? LIMIT 1',
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const create = (data, callback) => {
  const { nombre, descripcion } = data;
  pool.query(
    'INSERT INTO zonas (nombre, descripcion, activo) VALUES (?, ?, 1)',
    [nombre, descripcion || null],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { id: result.insertId });
    }
  );
};

const update = (id, data, callback) => {
  const fields = [];
  const values = [];
  if (data.nombre !== undefined)      { fields.push('nombre = ?');      values.push(data.nombre); }
  if (data.descripcion !== undefined) { fields.push('descripcion = ?'); values.push(data.descripcion); }
  if (data.activo !== undefined)      { fields.push('activo = ?');      values.push(data.activo ? 1 : 0); }

  if (fields.length === 0) return callback(null, { affectedRows: 0 });

  values.push(id);
  pool.query(
    `UPDATE zonas SET ${fields.join(', ')} WHERE id = ?`,
    values,
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

const countRutas = (id, callback) => {
  pool.query(
    'SELECT COUNT(*) AS total FROM rutas WHERE zona_id = ?',
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results[0].total);
    }
  );
};

const remove = (id, callback) => {
  pool.query('DELETE FROM zonas WHERE id = ?', [id], (err, result) => {
    if (err) return callback(err, null);
    return callback(null, { affectedRows: result.affectedRows });
  });
};

module.exports = { findAll, findById, create, update, countRutas, remove };
