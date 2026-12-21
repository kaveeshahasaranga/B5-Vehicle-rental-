const repo = require('../repositories/vehicleRepository');
const { sendSuccess } = require('../utils/apiResponse');
exports.list = async (req, res, next) => { try { return sendSuccess(res, await repo.findAll()); } catch (e) { next(e); } };
exports.getOne = async (req, res, next) => { try { return sendSuccess(res, await repo.findById(req.params.id)); } catch (e) { next(e); } };
exports.create = async (req, res, next) => { try { return sendSuccess(res, await repo.upsert(req.body), 'Saved', 201); } catch (e) { next(e); } };
exports.sync = async (req, res, next) => { try { return sendSuccess(res, await repo.syncAll(req.body.vehicles || []), 'Vehicles synced'); } catch (e) { next(e); } };
exports.remove = async (req, res, next) => { try { await repo.remove(req.params.id); return sendSuccess(res, {}); } catch (e) { next(e); } };
