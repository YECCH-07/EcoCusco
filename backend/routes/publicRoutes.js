const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

router.get('/public/zonas',                    publicController.listZonasPublicas);
router.get('/public/rutas',                    publicController.listRutasPublicas);
router.get('/public/ciudadanos/:device_id',    publicController.getCiudadano);
router.post('/public/ciudadanos',              publicController.upsertCiudadano);
router.put('/public/ciudadanos/:device_id',    publicController.updateCiudadano);

module.exports = router;
