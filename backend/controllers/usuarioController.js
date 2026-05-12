const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

const ROLES_VALIDOS = ['admin', 'chofer', 'ayudante'];

const list = (req, res) => {
  userModel.findAll((err, usuarios) => {
    if (err) return res.status(500).json({ message: 'Error al listar usuarios', code: 'DB_ERROR' });
    return res.json({ data: usuarios });
  });
};

const get = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }
  userModel.findById(id, (err, user) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado', code: 'NOT_FOUND' });
    return res.json({ data: user });
  });
};

const create = (req, res) => {
  const { usuario, password, nombres, apellidos, dni, telefono, rol } = req.body || {};

  if (!usuario || !password || !nombres || !apellidos) {
    return res.status(400).json({
      message: 'Faltan campos obligatorios: usuario, password, nombres, apellidos',
      code: 'MISSING_FIELDS',
    });
  }
  if (usuario.length < 3 || usuario.length > 60) {
    return res.status(400).json({ message: 'Usuario debe tener entre 3 y 60 caracteres', code: 'INVALID_USERNAME' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres', code: 'WEAK_PASSWORD' });
  }
  if (rol && !ROLES_VALIDOS.includes(rol)) {
    return res.status(400).json({ message: 'Rol inválido', code: 'INVALID_ROLE' });
  }

  bcrypt.hash(password, 10, (hashErr, hashed) => {
    if (hashErr) return res.status(500).json({ message: 'Error al procesar contraseña', code: 'HASH_ERROR' });

    userModel.create(
      { usuario, password: hashed, nombres, apellidos, dni, telefono, rol },
      (err, result) => {
        if (err) {
          if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Ya existe un usuario con ese identificador', code: 'DUPLICATE' });
          }
          console.error('Error al crear usuario:', err.message);
          return res.status(500).json({ message: 'Error al crear usuario', code: 'DB_ERROR' });
        }
        return res.status(201).json({ message: 'Usuario creado', data: { id: result.id } });
      }
    );
  });
};

const update = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }

  const { nombres, apellidos, dni, telefono, rol, activo, password } = req.body || {};

  if (rol && !ROLES_VALIDOS.includes(rol)) {
    return res.status(400).json({ message: 'Rol inválido', code: 'INVALID_ROLE' });
  }
  if (password !== undefined && password.length < 8) {
    return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres', code: 'WEAK_PASSWORD' });
  }

  const apply = (passwordHash) => {
    const data = { nombres, apellidos, dni, telefono, rol, activo };
    if (passwordHash) data.password = passwordHash;

    userModel.update(id, data, (err, result) => {
      if (err) {
        console.error('Error al actualizar usuario:', err.message);
        return res.status(500).json({ message: 'Error al actualizar usuario', code: 'DB_ERROR' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Usuario no encontrado', code: 'NOT_FOUND' });
      }
      return res.json({ message: 'Usuario actualizado' });
    });
  };

  if (password) {
    bcrypt.hash(password, 10, (hashErr, hashed) => {
      if (hashErr) return res.status(500).json({ message: 'Error al procesar contraseña', code: 'HASH_ERROR' });
      apply(hashed);
    });
  } else {
    apply(null);
  }
};

const deactivate = (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido', code: 'INVALID_ID' });
  }
  if (req.user && req.user.id === id) {
    return res.status(400).json({ message: 'No puedes desactivar tu propio usuario', code: 'SELF_DEACTIVATE' });
  }

  userModel.deactivate(id, (err, result) => {
    if (err) return res.status(500).json({ message: 'Error al desactivar usuario', code: 'DB_ERROR' });
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado', code: 'NOT_FOUND' });
    }
    return res.json({ message: 'Usuario desactivado' });
  });
};

module.exports = { list, get, create, update, deactivate };
