const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const zonaRoutes = require('./routes/zonaRoutes');
const rutaRoutes = require('./routes/rutaRoutes');
const compactadorRoutes = require('./routes/compactadorRoutes');
const asignacionRoutes = require('./routes/asignacionRoutes');
const gpsRoutes = require('./routes/gpsRoutes');
const publicRoutes = require('./routes/publicRoutes');

const app = express();
const port = process.env.PORT || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const isDev = process.env.NODE_ENV !== 'production';
const LOCALHOST_REGEX = /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/;

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (isDev && LOCALHOST_REGEX.test(origin)) return callback(null, true);
    return callback(new Error(`CORS bloqueado para origen ${origin}`));
  },
}));

app.use('/gps', gpsRoutes.publicRouter);

app.use(express.json({ limit: '1mb' }));

app.use('/api', publicRoutes);
app.use('/api', authRoutes);
app.use('/api', usuarioRoutes);
app.use('/api', zonaRoutes);
app.use('/api', rutaRoutes);
app.use('/api', compactadorRoutes);
app.use('/api', asignacionRoutes);
app.use('/api', gpsRoutes.adminRouter);

app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({ message: 'Error interno del servidor', code: 'UNHANDLED' });
});

app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});
