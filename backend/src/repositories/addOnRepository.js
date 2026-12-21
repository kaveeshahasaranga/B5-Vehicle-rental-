const prisma = require('../config/database');
exports.findAll = () => prisma.addOn.findMany({ orderBy: { id: 'asc' } });
exports.syncAll = async (addOns = []) => {
  const ids = addOns.map((a) => String(a.id));
  await prisma.addOn.deleteMany({ where: { id: { notIn: ids } } });
  for (const a of addOns) {
    const record = { id: String(a.id), name: a.name, category: a.category || '', description: a.description || '', price: Number(a.price || a.dailyPrice || 0), pricingType: a.pricingType || 'Per day', status: a.status || 'Active' };
    await prisma.addOn.upsert({ where: { id: record.id }, update: record, create: record });
  }
  return prisma.addOn.findMany({ orderBy: { id: 'asc' } });
};
exports.create = (data) => prisma.addOn.create({ data });
exports.update = (id, data) => prisma.addOn.update({ where: { id }, data });
exports.remove = (id) => prisma.addOn.delete({ where: { id } });
