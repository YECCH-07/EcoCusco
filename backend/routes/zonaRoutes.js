const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const zonaController = require('../controllers/zonaController');

router.use(requireAuth);

router.get('/zonas',        zonaController.list);
router.get('/zonas/:id',    zonaController.get);
router.post('/zonas',       requireRole('admin'), zonaController.create);
router.put('/zonas/:id',    requireRole('admin'), zonaController.update);
router.delete('/zonas/:id', requireRole('admin'), zonaController.remove);

module.exports = router;
