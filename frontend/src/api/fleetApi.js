const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.message || 'API request failed');
  }
  return json.data;
}

export const fleetApi = {
  getVehicles: () => request('/vehicles'),
  syncVehicles: (vehicles) =>
    request('/vehicles/sync', { method: 'POST', body: JSON.stringify({ vehicles }) }),

  getCategories: () => request('/categories'),
  syncCategories: (categories) =>
    request('/categories/sync', { method: 'POST', body: JSON.stringify({ categories }) }),

  getAddOns: () => request('/addons'),
  syncAddOns: (addOns) =>
    request('/addons/sync', { method: 'POST', body: JSON.stringify({ addOns }) }),

  getMaintenance: () => request('/maintenance'),
  syncMaintenance: (serviceRecords) =>
    request('/maintenance/sync', { method: 'POST', body: JSON.stringify({ serviceRecords }) }),
};
