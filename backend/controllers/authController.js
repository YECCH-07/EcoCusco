const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'cambia-este-secreto-en-produccion') {
  if (process.env.NODE_ENV === 'production') {
    console.error('JWT_SECRET no configurado en producción. Abortando.');
    process.exit(1);
  }
  console.warn('JWT_SECRET débil o por defecto — solo aceptable en desarrollo.');
}

const login = (req, res) => {
  const { usuario, password } = req.body || {};

  if (!usuario || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña son obligatorios', code: 'MISSING_FIELDS' });
  }

  userModel.findUserByUsername(usuario, (err, user) => {
    if (err) {
      console.error('Error al consultar usuario:', err.message);
      return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    }

    const sendInvalid = () =>
      res.status(401).json({ message: 'Usuario o contraseña incorrectos', code: 'INVALID_CREDENTIALS' });

    if (!user) return sendInvalid();

    bcrypt.compare(password, user.password || '', (compareErr, match) => {
      if (compareErr) {
        console.error('Error al comparar contraseñas:', compareErr.message);
        return res.status(500).json({ message: 'Error interno', code: 'HASH_ERROR' });
      }
      if (!match) return sendInvalid();

      const token = jwt.sign(
        { id: user.id, rol: user.rol, usuario: user.usuario },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          usuario: user.usuario,
          nombres: user.nombres,
          apellidos: user.apellidos,
          rol: user.rol,
        },
      });
    });
  });
};

const me = (req, res) => {
  userModel.findById(req.user.id, (err, user) => {
    if (err) return res.status(500).json({ message: 'Error interno', code: 'DB_ERROR' });
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado', code: 'NOT_FOUND' });
    return res.json({ user });
  });
};

module.exports = { login, me };
