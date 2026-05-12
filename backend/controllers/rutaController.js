const rutaModel = require('../models/rutaModel');

const DIAS_REGEX = /^[LMXJVSD](,[LMXJVSD])*$/;

const validatePayload = (data, { partial = false } = {}) => {
  if (!partial || data.nombre !== undefined) {
    if (!data.nombre || typeof data.nombre !== 'string' || data.nombre.trim().length < 3) {
      return 'El nombre es obligatorio (mínimo 3 caracteres)';
    }
  }
  if (!partial || data.zona_id !== undefined) {
    if (!Number.isInteger(Number(data.zona_id)) || Number(data.zona_id) <= 0) {
      return 'zona_id es obligatorio y debe ser un entero positivo';
    }
  }
  if (data.dias_semana !== undefined && data.dias_semana !== null && data.dias_semana !== '') {
    if (!DIAS_REGEX.test(data.dias_semana)) {
      return 'dias_semana debe ser una lista separada por comas: L,M,X,J,V,S,D';
    }
  }
  if (data.hora_inicio && !/^\d{2}:\d{2}(:\d{2})?$/.test(data.hora_inicio)) {
    return 'hora_inicio inválida (formato HH:MM)';
  }
  if (data.hora_fin && !/^\d{2}:\d{2}(:\d{2})?$/.test(data.hora_fin)) {
    return 'hora_fin inválida (formato HH:MM)';
  }
  return null;
};

const validatePuntos = (puntos, { allowEmpty = false } = {}) => {
  if (puntos === undefined) return null;
  if (!Array.isArray(puntos)) return 'puntos debe ser un arreglo';
  if (!allowEmpty && puntos.length > 0 && puntos.length < 2) {
    return 'La ruta debe tener al menos 2 puntos';
  }
  for (const p of puntos) {
    const lat = Number(p.lat);
    const lng = Number(p.lng);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) return 'lat inválida en uno de los puntos';
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) return 'lng inválida en uno de los puntos';
  }
  return null;
};

const list = (req, res) => {
  const filters = {};
  if (req.query.zona_id) filters.zonaId = Number(req.query.zona_id);
  if (req.query.activo !== undefined) filters.activo = req.query.activo === 'true' || req.query.activo === '1';

  rutaModel.findAll(filters, (err, rutas) => {
    if (err) {
      console.error('Error al listar rutas:', err.message);
      return res.status(500).json({ message: 'Error al listar rutas', code: 'DB_ERROR' });
    }
    return res.json({ data: rutas });
  });
};

const get = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }
  rutaModel.findById(id, (err, ruta) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!ruta) return res.status(404).json({ message: 'Ruta no encontrada', code: 'NOT_FOUND' });
    return res.json({ data: ruta });
  });
};

const create = (req, res) => {
  const { nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana, puntos } = req.body || {};

  const payloadErr = validatePayload({ nombre, zona_id, dias_semana, hora_inicio, hora_fin });
  if (payloadErr) return res.status(400).json({ message: payloadErr, code: 'INVALID_PAYLOAD' });

  const puntosErr = validatePuntos(puntos);
  if (puntosErr) return res.status(400).json({ message: puntosErr, code: 'INVALID_POINTS' });

  rutaModel.createWithPoints(
    {
      nombre: nombre.trim(),
      zona_id: Number(zona_id),
      descripcion,
      hora_inicio,
      hora_fin,
      dias_semana,
    },
    puntos || [],
    (err, result) => {
      if (err) {
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
          return res.status(400).json({ message: 'La zona indicada no existe', code: 'INVALID_ZONE' });
        }
        console.error('Error al crear ruta:', err.message);
        return res.status(500).json({ message: 'Error al crear ruta', code: 'DB_ERROR' });
      }
      return res.status(201).json({ message: 'Ruta creada', data: { id: result.id } });
    }
  );
};

const update = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }

  const { nombre, zona_id, descripcion, hora_inicio, hora_fin, dias_semana, activo, puntos } = req.body || {};

  const payloadErr = validatePayload(
    { nombre, zona_id, dias_semana, hora_inicio, hora_fin },
    { partial: true }
  );
  if (payloadErr) return res.status(400).json({ message: payloadErr, code: 'INVALID_PAYLOAD' });

  const puntosErr = validatePuntos(puntos, { allowEmpty: true });
  if (puntosErr) return res.status(400).json({ message: puntosErr, code: 'INVALID_POINTS' });

  const data = {};
  if (nombre !== undefined)      data.nombre = nombre.trim();
  if (zona_id !== undefined)     data.zona_id = Number(zona_id);
  if (descripcion !== undefined) data.descripcion = descripcion;
  if (hora_inicio !== undefined) data.hora_inicio = hora_inicio;
  if (hora_fin !== undefined)    data.hora_fin = hora_fin;
  if (dias_semana !== undefined) data.dias_semana = dias_semana;
  if (activo !== undefined)      data.activo = activo;

  rutaModel.updateWithPoints(id, data, puntos, (err, result) => {
    if (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ message: 'La zona indicada no existe', code: 'INVALID_ZONE' });
      }
      console.error('Error al actualizar ruta:', err.message);
      return res.status(500).json({ message: 'Error al actualizar ruta', code: 'DB_ERROR' });
    }
    if (result && result.affectedRows === 0) {
      return res.status(404).json({ message: 'Ruta no encontrada', code: 'NOT_FOUND' });
    }
    return res.json({ message: 'Ruta actualizada' });
  });
};

const remove = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }
  rutaModel.remove(id, (err, result) => {
    if (err) {
      if (err.code === 'ER_ROW_IS_REFERENCED' || err.code === 'ER_ROW_IS_REFERENCED_2') {
        return res.status(409).json({
          message: 'No se puede eliminar: la ruta tiene asignaciones. Considera desactivarla.',
          code: 'HAS_REFERENCES',
        });
      }
      return res.status(500).json({ message: 'Error al eliminar ruta', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Ruta no encontrada', code: 'NOT_FOUND' });
    }
    return res.json({ message: 'Ruta eliminada' });
  });
};

module.exports = { list, get, create, update, remove };
