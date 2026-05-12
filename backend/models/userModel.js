const pool = require('./db');

const PUBLIC_COLUMNS = 'id, usuario, nombres, apellidos, dni, telefono, rol, activo, created_at, updated_at';

const findUserByUsername = (usuario, callback) => {
  pool.query(
    'SELECT * FROM usuarios WHERE usuario = ? AND activo = 1 LIMIT 1',
    [usuario],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const findById = (id, callback) => {
  pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM usuarios WHERE id = ? LIMIT 1`,
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const findAll = (callback) => {
  pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM usuarios ORDER BY created_at DESC`,
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const create = (data, callback) => {
  const { usuario, password, nombres, apellidos, dni, telefono, rol } = data;
  pool.query(
    `INSERT INTO usuarios (usuario, password, nombres, apellidos, dni, telefono, rol, activo)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
    [usuario, password, nombres, apellidos, dni || null, telefono || null, rol || 'admin'],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { id: result.insertId });
    }
  );
};

const update = (id, data, callback) => {
  const fields = [];
  const values = [];

  if (data.nombres !== undefined)   { fields.push('nombres = ?');   values.push(data.nombres); }
  if (data.apellidos !== undefined) { fields.push('apellidos = ?'); values.push(data.apellidos); }
  if (data.dni !== undefined)       { fields.push('dni = ?');       values.push(data.dni); }
  if (data.telefono !== undefined)  { fields.push('telefono = ?');  values.push(data.telefono); }
  if (data.rol !== undefined)       { fields.push('rol = ?');       values.push(data.rol); }
  if (data.activo !== undefined)    { fields.push('activo = ?');    values.push(data.activo ? 1 : 0); }
  if (data.password !== undefined)  { fields.push('password = ?');  values.push(data.password); }

  if (fields.length === 0) return callback(null, { affectedRows: 0 });

  values.push(id);
  pool.query(
    `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`,
    values,
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

const deactivate = (id, callback) => {
  pool.query(
    'UPDATE usuarios SET activo = 0 WHERE id = ?',
    [id],
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

module.exports = { findUserByUsername, findById, findAll, create, update, deactivate };
