const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/maintenanceController');
router.get('/', ctrl.list);
router.post('/sync', ctrl.sync);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);
module.exports = router;
