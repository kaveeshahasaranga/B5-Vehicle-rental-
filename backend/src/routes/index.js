const express = require('express');
const router = express.Router();

router.use('/vehicles', require('./vehicleRoutes'));
router.use('/categories', require('./categoryRoutes'));
router.use('/addons', require('./addOnRoutes'));
router.use('/maintenance', require('./maintenanceRoutes'));

module.exports = router;
