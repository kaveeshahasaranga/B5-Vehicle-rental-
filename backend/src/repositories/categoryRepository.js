const prisma = require('../config/database');
exports.findAll = () => prisma.vehicleCategory.findMany({ orderBy: { name: 'asc' } });
exports.syncAll = async (categories = []) => {
  const names = categories.map((c) => c.name);
  await prisma.vehicleCategory.deleteMany({ where: { name: { notIn: names } } });
  for (const c of categories) {
    const rateVal = Number(c.baseRate ?? c.rate ?? c.dailyRate ?? 0);
    await prisma.vehicleCategory.upsert({
      where: { name: c.name },
      update: { description: c.description || '', baseRate: rateVal, deposit: Number(c.deposit || 0), status: c.status || 'Active' },
      create: { ...(c.id && { id: String(c.id) }), name: c.name, description: c.description || '', baseRate: rateVal, deposit: Number(c.deposit || 0), status: c.status || 'Active' },
    });
  }
  return prisma.vehicleCategory.findMany({ orderBy: { name: 'asc' } });
};
exports.create = (data) => prisma.vehicleCategory.create({ data });
exports.update = (id, data) => prisma.vehicleCategory.update({ where: { id }, data });
exports.remove = (id) => prisma.vehicleCategory.delete({ where: { id } });
