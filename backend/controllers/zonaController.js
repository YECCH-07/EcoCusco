const zonaModel = require('../models/zonaModel');

const validateNombre = (nombre) => {
  if (!nombre || typeof nombre !== 'string') return 'El nombre es obligatorio';
  const trimmed = nombre.trim();
  if (trimmed.length < 3) return 'El nombre debe tener al menos 3 caracteres';
  if (trimmed.length > 120) return 'El nombre no puede superar los 120 caracteres';
  return null;
};

const list = (req, res) => {
  zonaModel.findAll((err, zonas) => {
    if (err) {
      console.error('Error al listar zonas:', err.message);
      return res.status(500).json({ message: 'Error al listar zonas', code: 'DB_ERROR' });
    }
    return res.json({ data: zonas });
  });
};

const get = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }
  zonaModel.findById(id, (err, zona) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!zona) return res.status(404).json({ message: 'Zona no encontrada', code: 'NOT_FOUND' });
    return res.json({ data: zona });
  });
};

const create = (req, res) => {
  const { nombre, descripcion } = req.body || {};
  const err = validateNombre(nombre);
  if (err) return res.status(400).json({ message: err, code: 'INVALID_NAME' });

  zonaModel.create({ nombre: nombre.trim(), descripcion }, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Ya existe una zona con ese nombre', code: 'DUPLICATE' });
      }
      console.error('Error al crear zona:', dbErr.message);
      return res.status(500).json({ message: 'Error al crear zona', code: 'DB_ERROR' });
    }
    return res.status(201).json({ message: 'Zona creada', data: { id: result.id } });
  });
};

const update = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }

  const { nombre, descripcion, activo } = req.body || {};
  if (nombre !== undefined) {
    const err = validateNombre(nombre);
    if (err) return res.status(400).json({ message: err, code: 'INVALID_NAME' });
  }

  const data = {};
  if (nombre !== undefined)      data.nombre = nombre.trim();
  if (descripcion !== undefined) data.descripcion = descripcion;
  if (activo !== undefined)      data.activo = activo;

  zonaModel.update(id, data, (dbErr, result) => {
    if (dbErr) {
      if (dbErr.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ message: 'Ya existe una zona con ese nombre', code: 'DUPLICATE' });
      }
      return res.status(500).json({ message: 'Error al actualizar zona', code: 'DB_ERROR' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Zona no encontrada', code: 'NOT_FOUND' });
    }
    return res.json({ message: 'Zona actualizada' });
  });
};

const remove = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }

  zonaModel.countRutas(id, (countErr, total) => {
    if (countErr) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });

    if (total > 0) {
      return res.status(409).json({
        message: `No se puede eliminar: tiene ${total} ruta(s) asociada(s). Considera desactivarla.`,
        code: 'HAS_REFERENCES',
        details: { rutas: total },
      });
    }

    zonaModel.remove(id, (delErr, result) => {
      if (delErr) {
        if (delErr.code === 'ER_ROW_IS_REFERENCED' || delErr.code === 'ER_ROW_IS_REFERENCED_2') {
          return res.status(409).json({ message: 'No se puede eliminar: tiene registros relacionados', code: 'HAS_REFERENCES' });
        }
        return res.status(500).json({ message: 'Error al eliminar zona', code: 'DB_ERROR' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Zona no encontrada', code: 'NOT_FOUND' });
      }
      return res.json({ message: 'Zona eliminada' });
    });
  });
};

module.exports = { list, get, create, update, remove };
