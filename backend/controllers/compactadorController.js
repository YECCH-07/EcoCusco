const compactadorModel = require('../models/compactadorModel');

const PLACA_REGEX = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/;
const IMEI_REGEX = /^\d{15}$/;
const ESTADOS = ['operativo', 'mantenimiento', 'fuera_servicio'];

const validate = (data, { partial = false } = {}) => {
  if (!partial || data.placa !== undefined) {
    if (!data.placa) return 'La placa es obligatoria';
    if (!PLACA_REGEX.test(data.placa)) return 'Placa inválida (formato AAA-000 o A0A-A0A)';
  }
  if (data.imei_gps !== undefined && data.imei_gps !== null && data.imei_gps !== '') {
    if (!IMEI_REGEX.test(String(data.imei_gps))) return 'IMEI debe tener exactamente 15 dígitos numéricos';
  }
  if (data.estado !== undefined && !ESTADOS.includes(data.estado)) {
    return `Estado inválido (esperado: ${ESTADOS.join(', ')})`;
  }
  if (data.anio !== undefined && data.anio !== null && data.anio !== '') {
    const a = Number(data.anio);
    if (!Number.isInteger(a) || a < 1980 || a > 2100) return 'Año inválido';
  }
  if (data.capacidad_m3 !== undefined && data.capacidad_m3 !== null && data.capacidad_m3 !== '') {
    const c = Number(data.capacidad_m3);
    if (!Number.isFinite(c) || c < 0 || c > 100) return 'Capacidad inválida (0–100 m³)';
  }
  return null;
};

const list = (req, res) => {
  const filters = {};
  if (req.query.estado) filters.estado = req.query.estado;
  compactadorModel.findAll(filters, (err, data) => {
    if (err) return res.status(500).json({ message: 'Error al listar compactadores', code: 'DB_ERROR' });
    return res.json({ data });
  });
};

const get = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  compactadorModel.findById(id, (err, c) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!c) return res.status(404).json({ message: 'Compactador no encontrado', code: 'NOT_FOUND' });
    return res.json({ data: c });
  });
};

const create = (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err, code: 'INVALID_PAYLOAD' });

  compactadorModel.create(req.body, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        const field = /placa/.test(dbErr.message) ? 'placa' : 'IMEI';
        return res.status(409).json({ message: `Ya existe un compactador con ese ${field}`, code: 'DUPLICATE' });
      }
      console.error('Error al crear compactador:', dbErr.message);
      return res.status(500).json({ message: 'Error al crear compactador', code: 'DB_ERROR' });
    }
    return res.status(201).json({ message: 'Compactador creado', data: { id: result.id } });
  });
};

const update = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });

  const err = validate(req.body, { partial: true });
  if (err) return res.status(400).json({ message: err, code: 'INVALID_PAYLOAD' });

  compactadorModel.update(id, req.body, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        const field = /placa/.test(dbErr.message) ? 'placa' : 'IMEI';
        return res.status(409).json({ message: `Ya existe un compactador con ese ${field}`, code: 'DUPLICATE' });
      }
      return res.status(500).json({ message: 'Error al actualizar compactador', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Compactador no encontrado', code: 'NOT_FOUND' });
    return res.json({ message: 'Compactador actualizado' });
  });
};

const remove = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });

  compactadorModel.remove(id, (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED' || err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          message: 'No se puede eliminar: el compactador tiene asignaciones o registros GPS.',
          code: 'HAS_REFERENCES',
        });
      }
      return res.status(500).json({ message: 'Error al eliminar compactador', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Compactador no encontrado', code: 'NOT_FOUND' });
    return res.json({ message: 'Compactador eliminado' });
  });
};

module.exports = { list, get, create, update, remove };
