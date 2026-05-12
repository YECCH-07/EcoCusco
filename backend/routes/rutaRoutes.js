const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const rutaController = require('../controllers/rutaController');

router.use(requireAuth);

router.get('/rutas',        rutaController.list);
router.get('/rutas/:id',    rutaController.get);
router.post('/rutas',       requireRole('admin'), rutaController.create);
router.put('/rutas/:id',    requireRole('admin'), rutaController.update);
router.delete('/rutas/:id', requireRole('admin'), rutaController.remove);

module.exports = router;
