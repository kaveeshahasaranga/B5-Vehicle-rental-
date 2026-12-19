const http = require('node:http');

async function api(request, response) {
  const send = (status, body) => {
    response.writeHead(status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(body));
  };
  if (request.method === 'GET' && request.url === '/api/health')
    return send(200, { status: 'ok' });
  if (
    request.method !== 'POST' ||
    !['/api/availability', '/api/quote'].includes(request.url)
  ) {
    return send(404, { error: 'Not found' });
  }
  try {
    let body = '';
    request.setEncoding('utf8');
    for await (const chunk of request) {
      body += chunk;
      if (body.length > 256000)
        return send(413, { error: 'Request too large' });
    }
    const {
      vehicle,
      start,
      end,
      reservations = [],
      services = [],
      addOns = [],
    } = JSON.parse(body);
    const { duration, vehicleIssue, quote } =
      await import('../frontend/src/rentora/reservations.js');
    if (
      !vehicle?.id ||
      !duration(start, end) ||
      ![reservations, services, addOns].every(Array.isArray)
    ) {
      return send(400, { error: 'Provide a vehicle and valid rental period.' });
    }
    if (request.url === '/api/availability') {
      const issue = vehicleIssue(vehicle, start, end, reservations, services);
      return send(200, { available: !issue, issue });
    }
    if (!Number.isFinite(vehicle.dailyRate) || vehicle.dailyRate <= 0)
      return send(400, { error: 'Invalid rate' });
    return send(200, quote(vehicle, start, end, addOns));
  } catch {
    return send(400, { error: 'Invalid request' });
  }
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3001;
  http
    .createServer(api)
    .listen(port, '127.0.0.1', () =>
      console.log('Rentora API listening on port ' + port),
    );
}
module.exports = api;
