const pool = require('./db');

const COLUMNS = 'id, placa, modelo, marca, anio, capacidad_m3, imei_gps, estado, observaciones, created_at, updated_at';

const findAll = ({ estado } = {}, callback) => {
  const where = [];
  const params = [];
  if (estado) { where.push('estado = ?'); params.push(estado); }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  pool.query(
    `SELECT ${COLUMNS} FROM compactadores ${clause} ORDER BY placa`,
    params,
    (err, results) => {
      if (err) return callback(err, null);
      return callback(null, results || []);
    }
  );
};

const findById = (id, callback) => {
  pool.query(
    `SELECT ${COLUMNS} FROM compactadores WHERE id = ? LIMIT 1`,
    [id],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const findByImei = (imei, callback) => {
  pool.query(
    'SELECT id, placa FROM compactadores WHERE imei_gps = ? LIMIT 1',
    [imei],
    (err, results) => {
      if (err) return callback(err, null);
      if (!results || results.length === 0) return callback(null, null);
      return callback(null, results[0]);
    }
  );
};

const create = (data, callback) => {
  const { placa, modelo, marca, anio, capacidad_m3, imei_gps, estado, observaciones } = data;
  pool.query(
    `INSERT INTO compactadores (placa, modelo, marca, anio, capacidad_m3, imei_gps, estado, observaciones)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      placa,
      modelo || null,
      marca || null,
      anio || null,
      capacidad_m3 || null,
      imei_gps || null,
      estado || 'operativo',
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
  const allowed = ['placa', 'modelo', 'marca', 'anio', 'capacidad_m3', 'imei_gps', 'estado', 'observaciones'];
  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key] === '' ? null : data[key]);
    }
  }
  if (fields.length === 0) return callback(null, { affectedRows: 0 });
  values.push(id);
  pool.query(
    `UPDATE compactadores SET ${fields.join(', ')} WHERE id = ?`,
    values,
    (err, result) => {
      if (err) return callback(err, null);
      return callback(null, { affectedRows: result.affectedRows });
    }
  );
};

const remove = (id, callback) => {
  pool.query('DELETE FROM compactadores WHERE id = ?', [id], (err, result) => {
    if (err) return callback(err, null);
    return callback(null, { affectedRows: result.affectedRows });
  });
};

module.exports = { findAll, findById, findByImei, create, update, remove };
