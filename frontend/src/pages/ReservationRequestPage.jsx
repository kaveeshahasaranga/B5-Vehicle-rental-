import VehicleImage from '../components/VehicleImage';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { initialVehicles } from '../data/vehiclesData';
import { initialServiceRecords } from '../data/maintenanceData';
import { formatLKR } from '../data/financeData';
import { useRental } from '../rentora/context';
import { Field, Form } from '../rentora/UI';
import { followingDay, today, eligibility } from '../rentora/model';
import {
  bookingPatch,
  extras,
  quote,
  vehicleIssue,
} from '../rentora/reservations';

async function calculate(endpoint, input) {
  const response = await fetch('/api/' + endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok)
    throw new Error('Unable to check availability. Please retry.');
  return response.json();
}

export default function ReservationRequestPage() {
  const { db, user, save, notify } = useRental();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const branches = db.branches
    .filter((b) => b.status === 'Active')
    .map((b) => b.name);
  const vehicles = (db.vehicles || initialVehicles).filter(
    (v) => v.status === 'Available' && branches.includes(v.branch),
  );
  const customers = user.cid
    ? [user]
    : db.users.filter((u) => u.cid && u.status === 'Active');
  const [cid, setCid] = useState(user.cid || customers[0]?.cid);
  const person = customers.find((u) => u.cid === cid);
  const [vehicleId, setVehicleId] = useState(
    params.get('vehicle') ||
      vehicles.find((v) => v.branch === params.get('branch'))?.id ||
      vehicles[0]?.id,
  );
  const vehicle = vehicles.find((v) => v.id === vehicleId);
  const [pickup, setPickup] = useState(
    params.get('pickup') || followingDay(today()),
  );
  const [end, setEnd] = useState(
    params.get('returnDate') || followingDay(pickup),
  );
  const [pickupTime, setPickupTime] = useState(
    params.get('pickupTime') || '09:00',
  );
  const [returnTime, setReturnTime] = useState(
    params.get('returnTime') || '09:00',
  );
  const [addOns, setAddOns] = useState([]);
  const start = pickup + 'T' + pickupTime;
  const until = end + 'T' + returnTime;
  const list = user.cid ? '/my-bookings' : '/bookings';
  if (!customers.length || !vehicles.length)
    return <p>No active customers or available vehicles.</p>;
  const services = db.serviceRecords || initialServiceRecords;
  const issue = vehicleIssue(vehicle, start, until, db.reservations, services);
  const price = vehicle && quote(vehicle, start, until, addOns);
  const status = person && eligibility(person, db.policy);

  async function submit({ returnBranch }) {
    if (!person || !vehicle) return 'Select a customer and a vehicle.';
    if (issue) return issue;
    if (new Date(start) < new Date()) return 'Choose a future pickup time.';
    if (
      [
        'Restricted',
        'Below minimum age',
        'License expired',
        'Renew license',
      ].includes(status)
    )
      return status;
    if (person.expiry && person.expiry < end)
      return 'License expires before return.';
    if (!branches.includes(returnBranch)) return 'Select an active branch.';
    const input = {
      vehicle: {
        id: vehicle.id,
        plate: vehicle.plate,
        name: vehicle.name,
        status: vehicle.status,
        dailyRate: Number(vehicle.dailyRate),
      },
      start,
      end: until,
      addOns,
    };
    if (
      location.protocol !== 'file:' &&
      (import.meta.env.DEV || import.meta.env.VITE_RENTORA_API === 'true')
    ) {
      const reservations = db.reservations.map(
        ({ vehicleId, plate, vehicle, pickupDate, returnDate, status }) => ({
          vehicleId,
          plate,
          vehicle,
          pickupDate,
          returnDate,
          status,
        }),
      );
      const blocks = services.map(
        ({ plate, date, expectedReturn, status }) => ({
          plate,
          date,
          expectedReturn,
          status,
        }),
      );
      const [check, total] = await Promise.all([
        calculate('availability', { ...input, reservations, services: blocks }),
        calculate('quote', input),
      ]);
      if (!check.available) return check.issue;
      if (total.estimatedTotal !== price.estimatedTotal)
        return 'Rental rate changed. Please refresh.';
    }
    const id = 'RES-' + crypto.randomUUID().slice(0, 12).toUpperCase();
    const record = {
      id,
      cid,
      vehicleId,
      plate: vehicle.plate,
      vehicle: vehicle.name,
      deposit: Number(vehicle.deposit || 0),
      pickupDate: start,
      returnDate: until,
      pickupBranch: vehicle.branch,
      returnBranch,
      customer: {
        fullName: person.name,
        email: person.email,
        phone: person.phone,
        licenseNumber: person.license || '',
      },
      status: 'Pending Approval',
      addOns,
      ...price,
      createdAt: new Date().toISOString(),
    };
    if (
      save(
        bookingPatch(db, record, {}, user.name, 'Reservation requested'),
        'Bookings',
        'Reservation requested',
        id,
      )
    ) {
      notify('Reservation ' + id + ' saved.');
      navigate(list + '?id=' + id, { replace: true });
    }
  }

  return (
    <Form
      onSave={submit}
      className="r-card r-editor"
      submit="Submit reservation request"
      cancel={list}
      disabled={!!issue || !person}
    >
      <h2>Vehicle and driver</h2>
      {vehicle && (
        <div className="mb-5 flex items-center gap-4 rounded-xl bg-slate-50 p-3">
          <VehicleImage vehicle={vehicle} className="w-1/3 max-w-[156px] shrink-0 rounded-lg" />
          <div>
            <strong>{vehicle.name} · {vehicle.year}</strong>
            <p>{vehicle.plate} · {vehicle.branch}</p>
            <p>{formatLKR(vehicle.dailyRate)} / day</p>
          </div>
        </div>
      )}
      <div className="r-grid">
        <Field
          label="Vehicle · pickup branch"
          name="vehicle"
          value={vehicleId || ''}
          onChange={(e) => setVehicleId(e.target.value)}
          options={[
            { value: '', label: 'Select a vehicle' },
            ...vehicles.map((v) => ({
              value: v.id,
              label: v.name + ' · ' + v.plate + ' · ' + v.branch,
            })),
          ]}
        />
        <Field
          key={vehicleId}
          label="Return branch"
          name="returnBranch"
          options={branches}
          defaultValue={
            branches.includes(params.get('returnBranch'))
              ? params.get('returnBranch')
              : vehicle?.branch
          }
        />
        <Field
          label="Customer"
          name="cid"
          options={customers.map((u) => ({
            label: u.name + ' · ' + u.cid,
            value: u.cid,
          }))}
          value={cid || ''}
          disabled={!!user.cid}
          onChange={(e) => setCid(e.target.value)}
        />
        <Field
          label="License verification"
          value={status || 'Select a customer'}
          readOnly
        />
        <Field
          label="Pickup date"
          name="pickup"
          type="date"
          min={today()}
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
        />
        <Field
          label="Pickup time"
          name="pickupTime"
          type="time"
          value={pickupTime}
          onChange={(e) => setPickupTime(e.target.value)}
        />
        <Field
          label="Return date"
          name="end"
          type="date"
          min={pickup}
          value={end}
          onChange={(e) => setEnd(e.target.value)}
        />
        <Field
          label="Return time"
          name="returnTime"
          type="time"
          value={returnTime}
          onChange={(e) => setReturnTime(e.target.value)}
        />
      </div>
      <fieldset className="my-6 space-y-2">
        <legend className="font-semibold mb-2">Optional add-ons per day</legend>
        {extras.map((x) => (
          <label className="flex gap-3 items-center" key={x.name}>
            <input
              type="checkbox"
              checked={addOns.includes(x.name)}
              onChange={(e) =>
                setAddOns(
                  e.target.checked
                    ? [...addOns, x.name]
                    : addOns.filter((a) => a !== x.name),
                )
              }
            />
            {x.name} · {formatLKR(x.rate)}
          </label>
        ))}
      </fieldset>
      {issue ? (
        <p role="alert" className="r-error">
          {issue}
        </p>
      ) : (
        <div className="rounded-xl bg-blue-50 p-4" aria-live="polite">
          <p>
            {price.rentalDays} day(s) × {formatLKR(price.dailyRate)} +{' '}
            {formatLKR(price.extraRate * price.rentalDays)} in extras
          </p>
          <strong>Rental total {formatLKR(price.estimatedTotal)}</strong>
          <p>Refundable deposit {formatLKR(vehicle.deposit)}</p>
        </div>
      )}
    </Form>
  );
}
