import test from 'node:test';
import assert from 'node:assert/strict';
import { Readable } from 'node:stream';
import api from '../../backend/server.js';
import { agreementPdf } from '../src/rentora/agreement.js';
import {
  vehicleIssue,
  approvalIssue,
  quote,
  bookingPatch,
  makeInvoice,
} from '../src/rentora/reservations.js';
import { incomeByMonth, inPeriod } from '../src/rentora/finance.js';

const vehicle = {
  id: 'V1',
  plate: 'P1',
  name: 'Aqua',
  status: 'Available',
  dailyRate: 6000,
};
const start = '2030-03-10T09:00';
const end = '2030-03-12T10:00';
const booking = {
  id: 'RES-1',
  vehicleId: vehicle.id,
  plate: vehicle.plate,
  vehicle: vehicle.name,
  pickupBranch: 'Colombo',
  returnBranch: 'Kandy',
  pickupDate: start,
  returnDate: end,
  customer: { fullName: 'Test Driver', licenseNumber: 'B1000' },
  cid: 'C-1',
  status: 'Pending Approval',
  deposit: 10000,
  ...quote(vehicle, start, end),
};
const person = {
  id: 'U-1',
  name: 'Test Driver',
  cid: 'C-1',
  status: 'Active',
  dob: '1995-01-01',
  expiry: '2099-12-31',
  license: 'B1000',
  document: { status: 'Verified' },
};
const policy = { age: 21, months: 0, restricted: 'Prevent booking' };

test('Overlaps block the same vehicle, including pending requests, with adjacent times allowed', () => {
  assert.match(vehicleIssue(vehicle, start, end, [booking], []), /overlaps/);
  assert.equal(
    vehicleIssue(vehicle, end, '2030-03-14T11:00', [booking], []),
    '',
  );
  assert.equal(
    vehicleIssue(vehicle, start, end, [booking], [], booking.id),
    '',
  );
  assert.equal(
    vehicleIssue(vehicle, start, end, [{ ...booking, vehicleId: 'V2' }], []),
    '',
  );
  for (const status of ['Cancelled', 'Rejected', 'Completed']) {
    assert.equal(
      vehicleIssue(vehicle, start, end, [{ ...booking, status }], []),
      '',
    );
  }
  assert.match(vehicleIssue(vehicle, end, start, [], []), /after/);
});
test('Scheduled maintenance blocks an overlapping rental', () => {
  const service = {
    plate: 'P1',
    status: 'Scheduled',
    date: '2030-03-11',
    expectedReturn: '2030-03-12',
  };
  assert.match(vehicleIssue(vehicle, start, end, [], [service]), /maintenance/);
  assert.equal(
    vehicleIssue(
      vehicle,
      start,
      end,
      [],
      [{ ...service, status: 'Completed' }],
    ),
    '',
  );
});
test('Approval requires matching identity, eligibility and verification through return', () => {
  assert.equal(approvalIssue(person, policy, booking), '');
  for (const change of [
    { cid: 'C-2' },
    { license: 'B2000' },
    { status: 'Inactive' },
    { restriction: { status: 'Blocked' } },
    { document: { status: 'Rejected' } },
    { document: { status: 'Pending' } },
    { expiry: '2030-03-11' },
  ]) {
    assert.ok(approvalIssue({ ...person, ...change }, policy, booking));
  }
  assert.ok(approvalIssue(null, policy, booking));
});
test('A partial day is charged and extras are included once per day', () => {
  assert.equal(
    quote(vehicle, start, end, ['GPS and Wi-Fi', 'GPS and Wi-Fi'])
      .estimatedTotal,
    20400,
  );
});
test('Status updates keep one booking and rental history row, notifying the correct account', () => {
  const db = { reservations: [], users: [person], messages: [], rentals: [] };
  Object.assign(
    db,
    bookingPatch(db, booking, {}, person.name, 'Reservation requested'),
  );
  const patch = bookingPatch(
    db,
    db.reservations[0],
    { status: 'Approved' },
    'Admin',
    'Approved',
  );
  assert.equal(patch.reservations.length, 1);
  assert.equal(patch.reservations[0].history.length, 2);
  assert.equal(patch.rentals.length, 1);
  assert.equal(patch.rentals[0].row[4], 'Approved');
  assert.deepEqual(patch.messages[0].targets, [person.id]);
});
test('Invoice links to the reservation and separates refundable deposits from charges', () => {
  const bill = makeInvoice(booking, { totalCharges: 2250 });
  assert.equal(bill.bookingId, booking.id);
  assert.equal(bill.balance, 20250);
  assert.equal(bill.deposit, 10000);
  assert.throws(() => makeInvoice(booking, { totalCharges: NaN }));
});
test('A signed agreement produces PDF bytes including a signature image', () => {
  assert.throws(() => agreementPdf(booking));
  const signature =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
  const output = agreementPdf({
    ...booking,
    signed: true,
    signature,
    signedBy: 'Test Driver',
    signedAt: start,
    decidedBy: 'Admin',
    decidedAt: start,
  }).output();
  assert.ok(output.startsWith('%PDF-'));
  assert.ok(output.includes('RES-1'));
  assert.ok(output.includes('/Subtype /Image'));
  assert.ok(output.trim().endsWith('%%EOF'));
});
test('Financial reports filter by period and separate deposits from income', () => {
  const rows = [
    { date: '01 Dec 2026', type: 'Balance', amount: 1000, status: 'Completed' },
    { date: '2026-12-01', type: 'Deposit', amount: 5000, status: 'Completed' },
    { date: '2026-12-01', type: 'Balance', amount: 200, status: 'Pending' },
    { date: '2026-09-30', type: 'Balance', amount: 1000, status: 'Completed' },
  ];
  const period = rows.filter(inPeriod('quarter', new Date(2026, 11, 1)));
  assert.equal(period.length, 3);
  assert.equal(incomeByMonth(period)[0].value, 1000);
});
async function call(path, body) {
  const request = Readable.from([JSON.stringify(body)]);
  request.method = 'POST';
  request.url = '/api/' + path;
  const result = {};
  await api(request, {
    writeHead(code) {
      result.code = code;
    },
    end(data) {
      result.data = JSON.parse(data);
    },
  });
  return result;
}
test('Booking endpoints validate dates and recognize anonymized booking conflicts', async () => {
  const payload = { vehicle, start, end };
  assert.equal((await call('quote', payload)).data.estimatedTotal, 18000);
  assert.equal((await call('quote', { ...payload, end: start })).code, 400);
  const reservations = [
    {
      vehicleId: vehicle.id,
      pickupDate: start,
      returnDate: end,
      status: 'Approved',
    },
  ];
  assert.equal(
    (await call('availability', { ...payload, reservations })).data.available,
    false,
  );
  assert.equal((await call('availability', payload)).data.available, true);
});
