const repo = require('../repositories/vehicleRepository');
const toInt = (value) => Number.parseInt(value, 10);

exports.list = (query) => repo.list(query);
exports.getOne = (id) => repo.findById(toInt(id));
exports.create = (data) => repo.create(data);
exports.update = (id, data) => repo.update(toInt(id), data);
exports.remove = (id) => repo.remove(toInt(id));
exports.addPhoto = (vehicleId, data) => repo.addPhoto(toInt(vehicleId), data);
exports.deletePhoto = (photoId) => repo.deletePhoto(toInt(photoId));
exports.addAvailability = (vehicleId, data) => repo.addAvailability(toInt(vehicleId), data);