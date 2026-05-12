const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const asignacionController = require('../controllers/asignacionController');

router.use(requireAuth);

router.get('/asignaciones',        asignacionController.list);
router.get('/asignaciones/:id',    asignacionController.get);
router.post('/asignaciones',       requireRole('admin'), asignacionController.create);
router.put('/asignaciones/:id',    requireRole('admin'), asignacionController.update);
router.delete('/asignaciones/:id', requireRole('admin'), asignacionController.remove);

module.exports = router;
