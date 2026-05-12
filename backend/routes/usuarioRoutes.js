const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const usuarioController = require('../controllers/usuarioController');

router.use(requireAuth);

router.get('/usuarios',          usuarioController.list);
router.get('/usuarios/:id',      usuarioController.get);
router.post('/usuarios',         requireRole('admin'), usuarioController.create);
router.put('/usuarios/:id',      requireRole('admin'), usuarioController.update);
router.delete('/usuarios/:id',   requireRole('admin'), usuarioController.deactivate);

module.exports = router;
