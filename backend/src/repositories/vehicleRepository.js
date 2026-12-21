const prisma = require('../config/database');

const ALLOWED_VEHICLE_FIELDS = [
  'id', 'name', 'make', 'model', 'year', 'fuel', 'transmission', 'fullTransmission',
  'plate', 'category', 'branch', 'dailyRate', 'weeklyRate', 'monthlyRate', 'deposit',
  'status', 'nextBooking', 'odometer', 'nextService', 'condition', 'seats', 'colour',
  'luggage', 'deactivationReason', 'deactivatedFrom', 'photos', 'inspection', 'availabilitySlots'
];

function sanitizeVehicle(raw) {
  const clean = {};
  for (const key of ALLOWED_VEHICLE_FIELDS) {
    if (raw[key] !== undefined) {
      clean[key] = ['year', 'seats'].includes(key) ? Number(raw[key] || 0)
        : ['dailyRate', 'weeklyRate', 'monthlyRate', 'deposit'].includes(key) ? Number(raw[key] || 0)
        : raw[key];
    }
  }
  return clean;
}

exports.findAll = () => prisma.vehicle.findMany({ orderBy: { id: 'asc' } });
exports.findById = (id) => prisma.vehicle.findUnique({ where: { id } });
exports.upsert = (v) => {
  const data = sanitizeVehicle(v);
  return prisma.vehicle.upsert({ where: { id: data.id }, update: data, create: data });
};
exports.syncAll = async (vehicles = []) => {
  const cleaned = vehicles.map(sanitizeVehicle);
  const ids = cleaned.map((v) => v.id);
  await prisma.vehicle.deleteMany({ where: { id: { notIn: ids } } });
  for (const v of cleaned) {
    await prisma.vehicle.upsert({ where: { id: v.id }, update: v, create: v });
  }
  return prisma.vehicle.findMany({ orderBy: { id: 'asc' } });
};
exports.remove = (id) => prisma.vehicle.delete({ where: { id } });
