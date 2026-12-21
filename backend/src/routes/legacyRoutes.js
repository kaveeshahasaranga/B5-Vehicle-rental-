const express = require('express');
const router = express.Router();

router.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

router.post(['/availability', '/quote'], async (req, res) => {
  try {
    const { vehicle, start, end, reservations = [], services = [], addOns = [] } = req.body;
    const { duration, vehicleIssue, quote } = await import('../../../frontend/src/rentora/reservations.js');

    if (!vehicle?.id || !duration(start, end) || ![reservations, services, addOns].every(Array.isArray)) {
      return res.status(400).json({ error: 'Provide a vehicle and valid rental period.' });
    }
    if (req.path === '/availability') {
      const issue = vehicleIssue(vehicle, start, end, reservations, services);
      return res.status(200).json({ available: !issue, issue });
    }
    if (!Number.isFinite(vehicle.dailyRate) || vehicle.dailyRate <= 0) {
      return res.status(400).json({ error: 'Invalid rate' });
    }
    return res.status(200).json(quote(vehicle, start, end, addOns));
  } catch {
    return res.status(400).json({ error: 'Invalid request' });
  }
});

module.exports = router;
