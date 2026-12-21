const repo = require('../repositories/maintenanceRepository');
exports.list = (query) => repo.list(query);
exports.create = (data) => repo.create(data);
exports.update = (id, data) => repo.update(Number.parseInt(id, 10), data);
exports.remove = (id) => repo.remove(Number.parseInt(id, 10));