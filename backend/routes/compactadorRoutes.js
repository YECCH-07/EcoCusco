const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const compactadorController = require('../controllers/compactadorController');

router.use(requireAuth);

router.get('/compactadores',        compactadorController.list);
router.get('/compactadores/:id',    compactadorController.get);
router.post('/compactadores',       requireRole('admin'), compactadorController.create);
router.put('/compactadores/:id',    requireRole('admin'), compactadorController.update);
router.delete('/compactadores/:id', requireRole('admin'), compactadorController.remove);

module.exports = router;
