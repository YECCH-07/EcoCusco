const zonaModel = require('../models/zonaModel');
const rutaModel = require('../models/rutaModel');
const ciudadanoModel = require('../models/ciudadanoModel');

const DEVICE_ID_REGEX = /^[a-zA-Z0-9_-]{8,120}$/;

const listZonasPublicas = (req, res) => {
  zonaModel.findAll((err, zonas) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    const activas = (zonas || []).filter((z) => z.activo).map((z) => ({
      id: z.id,
      nombre: z.nombre,
      descripcion: z.descripcion,
    }));
    return res.json({ data: activas });
  });
};

const listRutasPublicas = (req, res) => {
  const zonaId = Number(req.query.zona_id);
  const filters = {
    activo: true,
  };
  if (Number.isInteger(zonaId) && zonaId > 0) filters.zonaId = zonaId;

  rutaModel.findAll(filters, (err, rutas) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    const out = (rutas || []).map((r) => ({
      id: r.id,
      nombre: r.nombre,
      zona_id: r.zona_id,
      zona_nombre: r.zona_nombre,
      descripcion: r.descripcion,
      hora_inicio: r.hora_inicio,
      hora_fin: r.hora_fin,
      dias_semana: r.dias_semana,
    }));
    return res.json({ data: out });
  });
};

const getCiudadano = (req, res) => {
  const { device_id } = req.params;
  if (!DEVICE_ID_REGEX.test(device_id)) {
    return res.status(400).json({ message: 'device_id inválido', code: 'INVALID_DEVICE' });
  }
  ciudadanoModel.findByDeviceId(device_id, (err, c) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!c) return res.status(404).json({ message: 'Ciudadano no registrado', code: 'NOT_FOUND' });
    return res.json({ data: c });
  });
};

const upsertCiudadano = (req, res) => {
  const { device_id, nombres, zona_id, direccion, push_token, acepta_alertas } = req.body || {};
  if (!device_id || !DEVICE_ID_REGEX.test(device_id)) {
    return res.status(400).json({ message: 'device_id inválido', code: 'INVALID_DEVICE' });
  }
  if (zona_id !== undefined && zona_id !== null && zona_id !== '') {
    if (!Number.isInteger(Number(zona_id)) || Number(zona_id) <= 0) {
      return res.status(400).json({ message: 'zona_id inválido', code: 'INVALID_ZONE' });
    }
  }

  ciudadanoModel.upsert(
    { device_id, nombres, zona_id, direccion, push_token, acepta_alertas },
    (err) => {
      if (err) {
        if (err.code === 'ER_NO_REFERENCED_ROW_2') {
          return res.status(400).json({ message: 'La zona indicada no existe', code: 'INVALID_ZONE' });
        }
        console.error('Error al upsert ciudadano:', err.message);
        return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
      }
      ciudadanoModel.findByDeviceId(device_id, (err2, c) => {
        if (err2) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
        return res.status(200).json({ message: 'Ciudadano guardado', data: c });
      });
    }
  );
};

const updateCiudadano = (req, res) => {
  const { device_id } = req.params;
  if (!DEVICE_ID_REGEX.test(device_id)) {
    return res.status(400).json({ message: 'device_id inválido', code: 'INVALID_DEVICE' });
  }
  ciudadanoModel.update(device_id, req.body || {}, (err, result) => {
    if (err) {
      if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ message: 'La zona indicada no existe', code: 'INVALID_ZONE' });
      }
      return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Ciudadano no encontrado', code: 'NOT_FOUND' });
    return res.json({ message: 'Ciudadano actualizado' });
  });
};

module.exports = {
  listZonasPublicas,
  listRutasPublicas,
  getCiudadano,
  upsertCiudadano,
  updateCiudadano,
};
