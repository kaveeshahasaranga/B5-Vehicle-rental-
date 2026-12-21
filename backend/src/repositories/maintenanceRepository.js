const prisma = require('../config/database');

const ALLOWED_SERVICE_FIELDS = [
  'id', 'vehicleName', 'plate', 'service', 'date', 'cost', 'status', 'odometer',
  'provider', 'invoice', 'workDescription', 'parts', 'priority', 'expectedReturn',
  'assignedTo', 'nextService', 'vehicleStatus'
];

function sanitizeRecord(raw) {
  const clean = {};
  for (const key of ALLOWED_SERVICE_FIELDS) {
    if (raw[key] !== undefined) {
      clean[key] = key === 'cost' ? Number(raw[key] || 0) : raw[key];
    }
  }
  clean.id = String(clean.id);
  return clean;
}

exports.findAll = () => prisma.serviceRecord.findMany({ orderBy: { id: 'desc' } });
exports.syncAll = async (records = []) => {
  const cleaned = records.map(sanitizeRecord);
  const ids = cleaned.map((r) => r.id);
  await prisma.serviceRecord.deleteMany({ where: { id: { notIn: ids } } });
  for (const r of cleaned) {
    await prisma.serviceRecord.upsert({ where: { id: r.id }, update: r, create: r });
  }
  return prisma.serviceRecord.findMany({ orderBy: { id: 'desc' } });
};
exports.create = (data) => prisma.serviceRecord.create({ data: sanitizeRecord(data) });
exports.update = (id, data) => prisma.serviceRecord.update({ where: { id }, data: sanitizeRecord(data) });
exports.remove = (id) => prisma.serviceRecord.delete({ where: { id } });
