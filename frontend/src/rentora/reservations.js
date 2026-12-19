import { eligibility, stamp, today } from './model.js';

export const extras = [
  { name: 'Child safety seat', rate: 1200 },
  { name: 'Collision waiver', rate: 1500 },
  { name: 'GPS and Wi-Fi', rate: 800 },
  { name: 'Additional driver', rate: 1000 },
];

export function duration(start, end) {
  const ms = Date.parse(end) - Date.parse(start);
  return ms > 0 ? Math.ceil(ms / 86400000) : 0;
}

function timestamp(value) {
  if (typeof value === 'number') return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return Date.parse(value + 'T00:00:00');
  return Date.parse(value);
}

export function overlaps(start, end, from, until) {
  return (
    timestamp(start) < timestamp(until) && timestamp(end) > timestamp(from)
  );
}

export function vehicleIssue(
  vehicle,
  start,
  end,
  reservations,
  services,
  exceptId,
) {
  if (!vehicle || vehicle.status !== 'Available')
    return 'Vehicle is unavailable.';
  if (!duration(start, end)) return 'Return must be after pickup.';
  const conflict = reservations.some(
    (r) =>
      (!exceptId || r.id !== exceptId) &&
      !['Rejected', 'Cancelled', 'Completed', 'Expired'].includes(r.status) &&
      (r.vehicleId
        ? r.vehicleId === vehicle.id
        : r.plate
          ? r.plate === vehicle.plate
          : r.vehicle === vehicle.name) &&
      overlaps(start, end, r.pickupDate, r.returnDate),
  );
  if (conflict) return 'Another booking overlaps this period.';
  const maintenance = services.some(
    (r) =>
      r.plate === vehicle.plate &&
      !['Completed', 'Cancelled'].includes(r.status) &&
      overlaps(
        start,
        end,
        r.date,
        timestamp(r.expectedReturn || r.date) + 86400000,
      ),
  );
  return maintenance ? 'Scheduled maintenance overlaps this period.' : '';
}

export function quote(vehicle, start, end, addOns = []) {
  const rentalDays = duration(start, end);
  const extraRate = extras
    .filter((x) => addOns.includes(x.name))
    .reduce((sum, x) => sum + x.rate, 0);
  const dailyRate = Number(vehicle.dailyRate);
  return {
    rentalDays,
    dailyRate,
    extraRate,
    estimatedTotal: rentalDays * (dailyRate + extraRate),
  };
}

export function approvalIssue(person, policy, booking) {
  if (!person || !booking.cid || person.cid !== booking.cid)
    return 'Link a customer account before approval.';
  const result = eligibility(person, policy);
  if (result !== 'Eligible to rent') return result;
  if (person.expiry < booking.returnDate.slice(0, 10))
    return 'License expires before return.';
  if (booking.customer.licenseNumber !== person.license)
    return 'License has changed. Create a new request.';
  return '';
}

export function bookingPatch(db, previous, changes, actor, action) {
  const time = stamp();
  const updated = {
    ...previous,
    ...changes,
    history: [...(previous.history || []), { time, action, actor }],
  };
  const rows = db.reservations || [];
  const reservations = rows.some((r) => r.id === updated.id)
    ? rows.map((r) => (r.id === updated.id ? updated : r))
    : [updated, ...rows];
  const owner = db.users.find((u) => u.cid && u.cid === updated.cid);
  if (!owner) return { reservations };
  const message = {
    id: crypto.randomUUID(),
    title: action,
    message: updated.id + ' · ' + updated.vehicle + ' · ' + updated.status,
    recipient: owner.name,
    targets: [owner.id],
    channel: 'In-app',
    time,
    status: 'Sent',
  };
  const row = [
    updated.id,
    updated.vehicle,
    updated.pickupDate,
    updated.returnDate,
    updated.status,
    'LKR ' + updated.estimatedTotal.toLocaleString(),
  ];
  return {
    reservations,
    messages: [message, ...db.messages],
    rentals: [
      { cid: owner.cid, row },
      ...db.rentals.filter((r) => r.row[0] !== updated.id),
    ],
  };
}

export function makeInvoice(r, charges) {
  const total = r.estimatedTotal + charges.totalCharges;
  if (!Number.isFinite(total) || total < 0)
    throw new Error('Invalid invoice amount.');
  return {
    id: 'INV-' + r.id,
    bookingId: r.id,
    customer: r.customer.fullName,
    cid: r.cid,
    vehicle: r.vehicle,
    plate: r.plate,
    startDate: r.pickupDate,
    endDate: r.returnDate,
    days: r.rentalDays,
    dailyRate: r.dailyRate,
    subtotal: r.estimatedTotal,
    charges: charges.totalCharges,
    discount: 0,
    tax: 0,
    total,
    deposit: r.deposit || 0,
    paid: 0,
    balance: total,
    status: 'Unpaid',
    date: today(),
    dueDate: today(),
  };
}
