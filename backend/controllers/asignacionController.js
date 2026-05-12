const asignacionModel = require('../models/asignacionModel');

const ESTADOS = ['planificada', 'en_curso', 'completada', 'cancelada'];
const FECHA_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const validate = (data, { partial = false } = {}) => {
  if (!partial || data.ruta_id !== undefined) {
    if (!Number.isInteger(Number(data.ruta_id)) || Number(data.ruta_id) <= 0) return 'ruta_id es obligatorio';
  }
  if (!partial || data.compactador_id !== undefined) {
    if (!Number.isInteger(Number(data.compactador_id)) || Number(data.compactador_id) <= 0) return 'compactador_id es obligatorio';
  }
  if (!partial || data.chofer_id !== undefined) {
    if (!Number.isInteger(Number(data.chofer_id)) || Number(data.chofer_id) <= 0) return 'chofer_id es obligatorio';
  }
  if (data.ayudante_id !== undefined && data.ayudante_id !== null && data.ayudante_id !== '') {
    if (!Number.isInteger(Number(data.ayudante_id)) || Number(data.ayudante_id) <= 0) return 'ayudante_id inválido';
  }
  if (!partial || data.fecha !== undefined) {
    if (!data.fecha || !FECHA_REGEX.test(data.fecha)) return 'fecha es obligatoria (formato YYYY-MM-DD)';
  }
  if (data.estado !== undefined && !ESTADOS.includes(data.estado)) {
    return `Estado inválido (esperado: ${ESTADOS.join(', ')})`;
  }
  return null;
};

const list = (req, res) => {
  const filters = {};
  if (req.query.fecha)        filters.fecha = req.query.fecha;
  if (req.query.fecha_desde)  filters.fechaDesde = req.query.fecha_desde;
  if (req.query.fecha_hasta)  filters.fechaHasta = req.query.fecha_hasta;
  if (req.query.estado)       filters.estado = req.query.estado;
  if (req.query.ruta_id)      filters.rutaId = Number(req.query.ruta_id);

  asignacionModel.findAll(filters, (err, data) => {
    if (err) {
      console.error('Error al listar asignaciones:', err.message);
      return res.status(500).json({ message: 'Error al listar asignaciones', code: 'DB_ERROR' });
    }
    return res.json({ data });
  });
};

const get = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  asignacionModel.findById(id, (err, a) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!a) return res.status(404).json({ message: 'Asignación no encontrada', code: 'NOT_FOUND' });
    return res.json({ data: a });
  });
};

const translateFkError = (err) => {
  const msg = err.message || '';
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    if (/ruta_id/.test(msg))        return { code: 'INVALID_RUTA',        message: 'La ruta indicada no existe' };
    if (/compactador_id/.test(msg)) return { code: 'INVALID_COMPACTADOR', message: 'El compactador indicado no existe' };
    if (/chofer_id/.test(msg))      return { code: 'INVALID_CHOFER',      message: 'El chofer indicado no existe' };
    if (/ayudante_id/.test(msg))    return { code: 'INVALID_AYUDANTE',    message: 'El ayudante indicado no existe' };
    return { code: 'INVALID_FK', message: 'Una referencia es inválida' };
  }
  return null;
};

const create = (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ message: err, code: 'INVALID_PAYLOAD' });

  asignacionModel.create(req.body, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          message: 'Ese compactador ya tiene asignación en esa fecha',
          code: 'CONFLICT_FECHA_COMPACTADOR',
        });
      }
      const fk = translateFkError(dbErr);
      if (fk) return res.status(400).json({ message: fk.message, code: fk.code });
      console.error('Error al crear asignación:', dbErr.message);
      return res.status(500).json({ message: 'Error al crear asignación', code: 'DB_ERROR' });
    }
    return res.status(201).json({ message: 'Asignación creada', data: { id: result.id } });
  });
};

const update = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });

  const err = validate(req.body, { partial: true });
  if (err) return res.status(400).json({ message: err, code: 'INVALID_PAYLOAD' });

  asignacionModel.update(id, req.body, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          message: 'Ese compactador ya tiene asignación en esa fecha',
          code: 'CONFLICT_FECHA_COMPACTADOR',
        });
      }
      const fk = translateFkError(dbErr);
      if (fk) return res.status(400).json({ message: fk.message, code: fk.code });
      return res.status(500).json({ message: 'Error al actualizar asignación', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Asignación no encontrada', code: 'NOT_FOUND' });
    return res.json({ message: 'Asignación actualizada' });
  });
};

const remove = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });

  asignacionModel.remove(id, (err, result) => {
    if (err) return res.status(500).json({ message: 'Error al eliminar asignación', code: 'DB_ERROR' });
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Asignación no encontrada', code: 'NOT_FOUND' });
    return res.json({ message: 'Asignación eliminada' });
  });
};

module.exports = { list, get, create, update, remove };
