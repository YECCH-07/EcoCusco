const express = require('express');
const { requireAuth } = require('../middleware/auth');
const gpsController = require('../controllers/gpsController');

const publicRouter = express.Router();
publicRouter.post(
  '/coban/:secret',
  express.text({ type: '*/*', limit: '8kb' }),
  gpsController.ingest
);

const adminRouter = express.Router();
adminRouter.use(requireAuth);
adminRouter.get('/gps/ultimas', gpsController.ultimas);
adminRouter.get('/gps/compactador/:id', gpsController.recientesPorCompactador);

module.exports = { publicRouter, adminRouter };
