const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/vehicleController');
router.get('/', ctrl.list);
router.post('/sync', ctrl.sync);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.delete('/:id', ctrl.remove);
module.exports = router;
