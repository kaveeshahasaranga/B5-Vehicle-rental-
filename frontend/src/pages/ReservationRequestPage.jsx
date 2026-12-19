import React, { useMemo, useState } from 'react';
import { Car, CheckCircle2, ShoppingCart } from 'lucide-react';

const BRANCHES = [
  'Colombo Airport Branch (BIA)',
  'Colombo City Hub',
  'Kandy Branch',
  'Galle Fort Branch',
];

const ADD_ONS = [
  {
    id: 'child-seat',
    title: 'Child Safety Seat',
    description: 'ISOFIX sanitized rear/forward seat',
    pricePerDay: 12,
  },
  {
    id: 'collision-waiver',
    title: 'Full Collision Waiver',
    description: 'Reduces deductible to $150',
    pricePerDay: 15,
  },
  {
    id: 'gps-wifi',
    title: 'GPS & Mobile Wi-Fi',
    description: 'Unlimited 4G hotspot + offline maps',
    pricePerDay: 8,
  },
  {
    id: 'extra-driver',
    title: 'Additional Driver',
    description: 'Authorize a second licensed driver',
    pricePerDay: 10,
  },
];

const VEHICLE = {
  name: 'Toyota RAV4 Hybrid',
  meta: 'SUV · Automatic · 5 Seats',
  dailyRate: 85,
};

export default function ReservationRequestPage({ onSubmitted, onGoToList }) {
  const [pickupBranch, setPickupBranch] = useState(BRANCHES[0]);
  const [returnBranch, setReturnBranch] = useState(BRANCHES[0]);
  const [pickupDate, setPickupDate] = useState('2026-12-10');
  const [pickupTime, setPickupTime] = useState('09:00');
  const [returnDate, setReturnDate] = useState('2026-12-14');
  const [returnTime, setReturnTime] = useState('09:00');

  const [selectedAddOns, setSelectedAddOns] = useState(['child-seat', 'collision-waiver']);

  const [customer, setCustomer] = useState({
    fullName: 'Kasun Perera',
    email: 'kasun.perera@mail.lk',
    phone: '+94 77 482 1904',
    licenseNumber: 'B4829104',
  });

  const [submittedBooking, setSubmittedBooking] = useState(null);

  const rentalDays = useMemo(() => {
    const start = new Date(`${pickupDate}T${pickupTime}`);
    const end = new Date(`${returnDate}T${returnTime}`);
    const diffMs = end - start;
    if (Number.isNaN(diffMs) || diffMs <= 0) return 4;
    return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }, [pickupDate, pickupTime, returnDate, returnTime]);

  const toggleAddOn = (id) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeAddOns = ADD_ONS.filter((item) => selectedAddOns.includes(item.id));
  const vehicleBaseTotal = VEHICLE.dailyRate * rentalDays;
  const addOnTotals = activeAddOns.map((item) => ({
    ...item,
    total: item.pricePerDay * rentalDays,
  }));
  const estimatedTotal =
    vehicleBaseTotal + addOnTotals.reduce((sum, item) => sum + item.total, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    const record = {
      id: `RES-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      pickupBranch,
      returnBranch,
      pickupDate: `${pickupDate} ${pickupTime}`,
      returnDate: `${returnDate} ${returnTime}`,
      rentalDays,
      vehicle: VEHICLE.name,
      addOns: activeAddOns.map((a) => a.title),
      customer,
      estimatedTotal,
      status: 'Pending Approval',
      licenseVerified: false,
      signed: false,
      rating: 0,
      review: '',
    };

    if (onSubmitted) onSubmitted(record);
    setSubmittedBooking(record);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-6xl w-full mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-[#0F172A]">
            Reservation Request &amp; Add-On Summary
          </h1>
          <p className="text-[13px] text-[#64748B]">
            Configure rental period, select optional add-ons, and confirm customer booking details.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#DBEAFE] text-[#1D4ED8] text-[12px] font-medium">
          Step 2 of 2 · Booking Summary
        </span>
      </div>

      {submittedBooking && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-[10px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-[13px]">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Reservation <strong>{submittedBooking.id}</strong> saved (${submittedBooking.estimatedTotal}.00).
            </span>
          </div>
          <div className="flex items-center gap-3">
            {onGoToList && (
              <button
                type="button"
                onClick={onGoToList}
                className="text-xs font-semibold text-[#1D4ED8] underline cursor-pointer"
              >
                View in Reservations
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubmittedBooking(null)}
              className="text-xs font-medium underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h2 className="text-[16px] font-medium text-[#0F172A]">
              Rental Period &amp; Locations
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Pickup Branch</label>
                <select
                  value={pickupBranch}
                  onChange={(e) => setPickupBranch(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">Return Branch</label>
                <select
                  value={returnBranch}
                  onChange={(e) => setReturnBranch(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-[14px] focus:outline-none focus:border-[#2563EB]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Pickup Date &amp; Time
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="h-[42px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="time"
                    value={pickupTime}
                    onChange={(e) => setPickupTime(e.target.value)}
                    className="h-[42px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Return Date &amp; Time
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="h-[42px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:outline-none focus:border-[#2563EB]"
                  />
                  <input
                    type="time"
                    value={returnTime}
                    onChange={(e) => setReturnTime(e.target.value)}
                    className="h-[42px] px-2.5 rounded-[6px] border border-[#CBD5E1] text-[13px] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-medium text-[#0F172A]">
                Optional Add-Ons &amp; Protection
              </h2>
              <span className="text-[12px] text-[#64748B]">
                Prices per {rentalDays}-day rental
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADD_ONS.map((addon) => {
                const checked = selectedAddOns.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`p-3.5 rounded-[8px] border cursor-pointer transition flex items-start gap-3 ${
                      checked
                        ? 'border-[#2563EB] bg-[#F8FAFC]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAddOn(addon.id)}
                      className="mt-1 accent-[#2563EB]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-[#0F172A]">
                          {addon.title}
                        </span>
                        <span className="text-[12px] font-semibold text-[#2563EB]">
                          +${addon.pricePerDay}/day
                        </span>
                      </div>
                      <p className="text-[12px] text-[#64748B] mt-0.5">
                        {addon.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h2 className="text-[16px] font-medium text-[#0F172A]">
              Customer Booking Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] font-medium mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={customer.email}
                  onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium mb-1.5">
                  Driving License Number
                </label>
                <input
                  type="text"
                  required
                  value={customer.licenseNumber}
                  onChange={(e) =>
                    setCustomer({ ...customer, licenseNumber: e.target.value })
                  }
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px] focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4 sticky top-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">Booking Summary</h2>
            <span className="text-[12px] font-medium text-[#2563EB]">
              {rentalDays} {rentalDays === 1 ? 'Day' : 'Days'}
            </span>
          </div>

          <div className="p-3.5 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[13px] font-semibold text-[#0F172A]">{VEHICLE.name}</div>
              <div className="text-[11px] text-[#64748B]">{VEHICLE.meta}</div>
              <div className="text-[12px] font-semibold text-[#2563EB] mt-0.5">
                ${VEHICLE.dailyRate}.00 / day
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-[13px] border-t border-[#E2E8F0] pt-3">
            <div className="flex justify-between">
              <span className="text-[#64748B]">Vehicle Base ({rentalDays} days)</span>
              <span className="font-medium text-[#0F172A]">${vehicleBaseTotal}.00</span>
            </div>
            {addOnTotals.map((addon) => (
              <div key={addon.id} className="flex justify-between">
                <span className="text-[#64748B]">{addon.title}</span>
                <span className="font-medium text-[#0F172A]">${addon.total}.00</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E2E8F0] pt-3 flex items-baseline justify-between">
            <span className="text-[14px] font-semibold text-[#0F172A]">Estimated Total</span>
            <span className="text-[22px] font-bold text-[#2563EB]">${estimatedTotal}.00</span>
          </div>

          <button
            type="submit"
            className="w-full h-[42px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-medium flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Submit Reservation Request</span>
          </button>
        </aside>
      </div>
    </form>
  );
}