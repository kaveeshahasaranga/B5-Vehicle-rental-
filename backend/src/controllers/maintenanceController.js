const repo = require('../repositories/maintenanceRepository');
const { sendSuccess } = require('../utils/apiResponse');
exports.list = async (req, res, next) => { try { return sendSuccess(res, await repo.findAll()); } catch (e) { next(e); } };
exports.create = async (req, res, next) => { try { return sendSuccess(res, await repo.create(req.body), 'Created', 201); } catch (e) { next(e); } };
exports.sync = async (req, res, next) => { try { return sendSuccess(res, await repo.syncAll(req.body.serviceRecords || []), 'Maintenance synced'); } catch (e) { next(e); } };
exports.update = async (req, res, next) => { try { return sendSuccess(res, await repo.update(req.params.id, req.body)); } catch (e) { next(e); } };
exports.remove = async (req, res, next) => { try { await repo.remove(req.params.id); return sendSuccess(res, {}); } catch (e) { next(e); } };
