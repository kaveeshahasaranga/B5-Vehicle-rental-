import { useMemo, useState } from 'react';

const DEFAULT_VEHICLE = {
  id: 'veh-rav4-2025',
  name: 'Toyota RAV4 Hybrid (2025)',
  specs: 'SUV · Automatic · 5 Seats · Hybrid Petrol',
  schedule: 'Dec 10 – Dec 14, 2026 (4 Days) · Colombo Airport',
  days: 4,
  dailyRate: 85,
  available: true,
};

const DEFAULT_ADDONS = [
  {
    id: 'child-seat',
    name: 'Child Safety Seat (ISOFIX)',
    dailyRate: 12,
    added: true,
  },
  {
    id: 'collision-waiver',
    name: 'Full Collision Waiver',
    dailyRate: 15,
    added: true,
  },
  {
    id: 'wifi-hotspot',
    name: 'Portable 4G Wi-Fi Hotspot',
    dailyRate: 8,
    added: false,
  },
];

export default function BookingSummaryCart({
  vehicle = DEFAULT_VEHICLE,
  initialAddOns = DEFAULT_ADDONS,
  onContinue,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [addOns, setAddOns] = useState(initialAddOns);

  const filteredAddOns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return addOns;
    return addOns.filter((item) => item.name.toLowerCase().includes(q));
  }, [addOns, searchQuery]);

  const vehicleTotal = (vehicle?.dailyRate || 0) * (vehicle?.days || 1);

  const addOnsTotal = useMemo(
    () =>
      addOns
        .filter((item) => item.added)
        .reduce((sum, item) => sum + item.dailyRate * (vehicle?.days || 1), 0),
    [addOns, vehicle?.days]
  );

  const addedCount = addOns.filter((item) => item.added).length;
  const cartItemsCount = (vehicle ? 1 : 0) + addedCount;
  const cartTotal = vehicleTotal + addOnsTotal;

  const toggleAddOn = (id) => {
    setAddOns((prev) =>
      prev.map((item) => (item.id === id ? { ...item, added: !item.added } : item))
    );
  };

  return (
    <div className="space-y-5">
      {/* Top Bar / Breadcrumb + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-[12px] text-[#64748B]">
          Operations &gt; Reservations &gt; <span className="text-[#0F172A] font-medium">Booking Cart</span>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search add-ons or protection packages..."
            className="w-full bg-[#FFFFFF] border border-[#CBD5E1] rounded-[8px] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Selected Vehicle &amp; Add-On Booking Cart
          </h2>
          <p className="text-[13px] text-[#64748B]">
            Review the selected vehicle, adjust add-on quantities, and proceed to customer booking details.
          </p>
        </div>

        <span className="px-3 py-1 rounded-full text-[12px] font-medium bg-[#DBEAFE] text-[#1D4ED8]">
          {cartItemsCount} {cartItemsCount === 1 ? 'Item' : 'Items'} in Cart
        </span>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left Column: Selected Vehicle + Add-Ons Catalog */}
        <div className="lg:col-span-2 space-y-5">
          {/* Selected Vehicle Card */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#0F172A]">Selected Vehicle</h3>
              {vehicle?.available && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#15803D]">
                  Available for Dates
                </span>
              )}
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-[8px] bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0 font-semibold text-[13px]">
                  SUV
                </div>
                <div>
                  <div className="text-[15px] font-semibold text-[#0F172A]">{vehicle.name}</div>
                  <div className="text-[12px] text-[#64748B] mt-0.5">{vehicle.specs}</div>
                  <div className="text-[12px] text-[#475569] mt-1">{vehicle.schedule}</div>
                </div>
              </div>

              <div className="sm:text-right shrink-0">
                <div className="text-[18px] font-semibold text-[#2563EB]">
                  ${vehicleTotal.toFixed(2)}
                </div>
                <div className="text-[12px] text-[#64748B]">${vehicle.dailyRate}.00 / day</div>
              </div>
            </div>
          </section>

          {/* Add-Ons Catalog Card */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-3">
            <h3 className="text-[15px] font-semibold text-[#0F172A] pb-1">Add-Ons Catalog</h3>

            <div className="divide-y divide-[#E2E8F0]">
              {filteredAddOns.map((item) => {
                const itemTotal = item.dailyRate * (vehicle?.days || 1);
                return (
                  <div
                    key={item.id}
                    className="py-3.5 flex items-center justify-between gap-4 first:pt-1 last:pb-1"
                  >
                    <div>
                      <div className="text-[14px] font-medium text-[#0F172A]">{item.name}</div>
                      <div className="text-[12px] text-[#64748B]">
                        ${item.dailyRate}.00 / day · ${itemTotal}.00 for {vehicle?.days || 1} days
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleAddOn(item.id)}
                      className={`px-3.5 py-1.5 rounded-[6px] text-[12px] font-medium transition-colors shrink-0 ${
                        item.added
                          ? 'bg-[#DCFCE7] text-[#15803D] hover:bg-[#BBF7D0]'
                          : 'bg-[#FFFFFF] text-[#334155] border border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      {item.added ? 'Added' : 'Add to Cart'}
                    </button>
                  </div>
                );
              })}

              {filteredAddOns.length === 0 && (
                <div className="py-6 text-center text-[13px] text-[#64748B]">
                  No matching add-ons found.
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Cart Summary */}
        <aside className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Cart Summary
          </h3>

          <div className="space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between text-[#475569]">
              <span>
                {vehicle.name.replace(/\s*\(.*?\)/, '')} ({vehicle.days}d)
              </span>
              <span className="font-medium text-[#0F172A]">${vehicleTotal.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-[#475569]">
              <span>Selected Add-Ons</span>
              <span className="font-medium text-[#0F172A]">${addOnsTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3.5 flex items-center justify-between">
            <span className="text-[14px] font-semibold text-[#0F172A]">Cart Total</span>
            <span className="text-[20px] font-bold text-[#2563EB]">${cartTotal.toFixed(2)}</span>
          </div>

          <button
            type="button"
            onClick={() =>
              onContinue?.({
                vehicle,
                addOns: addOns.filter((item) => item.added),
                vehicleTotal,
                addOnsTotal,
                cartTotal,
              })
            }
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[13px] font-medium py-2.5 px-4 rounded-[8px] transition-colors"
          >
            &rarr; Continue to Booking Details
          </button>
        </aside>
      </div>
    </div>
  );
}