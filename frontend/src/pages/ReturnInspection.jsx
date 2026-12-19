import { useMemo, useState } from 'react';

const DEFAULT_RETURN = {
  bookingRef: 'RES-0828',
  vehicle: 'Nissan X-Trail (WP CAE-7190)',
  customerName: 'Dilshan Jayawardena',
  pickupOdometer: 42180,
  includedKm: 750,
  ratePerExtraKm: 0.45,
  depositHold: 300,
  defaultReturnOdometer: 43010,
  fuelOptions: [
    { label: '100% ($0.00)', shortfallCharge: 0 },
    { label: '75% (-15L · $27.00)', shortfallCharge: 27 },
    { label: '50% (-30L · $54.00)', shortfallCharge: 54 },
    { label: '25% (-45L · $81.00)', shortfallCharge: 81 },
  ],
};

export default function ReturnInspection({
  data = DEFAULT_RETURN,
  onCompleteReturn,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState('Return Pending');
  const [returnOdometer, setReturnOdometer] = useState(data.defaultReturnOdometer);
  const [fuelIndex, setFuelIndex] = useState(1);

  const [noExteriorDamage, setNoExteriorDamage] = useState(true);
  const [keysAndSpareReturned, setKeysAndSpareReturned] = useState(true);
  const [interiorDeepClean, setInteriorDeepClean] = useState(false);
  const [lateReturnFee, setLateReturnFee] = useState(false);
  const [settledMessage, setSettledMessage] = useState('');

  const calc = useMemo(() => {
    const retOdo = Number(returnOdometer) || data.pickupOdometer;
    const distanceDriven = Math.max(0, retOdo - data.pickupOdometer);
    const extraKm = Math.max(0, distanceDriven - data.includedKm);
    const extraMileageCharge = Number((extraKm * data.ratePerExtraKm).toFixed(2));

    const fuelCharge = data.fuelOptions[fuelIndex]?.shortfallCharge ?? 0;
    const cleaningFee = interiorDeepClean ? 25 : 0;
    const lateFee = lateReturnFee ? 50 : 0;
    const cleaningAndLateTotal = cleaningFee + lateFee;

    const totalExtraCharges = Number(
      (extraMileageCharge + fuelCharge + cleaningAndLateTotal).toFixed(2)
    );
    const remainingDepositRefund = Math.max(
      0,
      Number((data.depositHold - totalExtraCharges).toFixed(2))
    );

    return {
      distanceDriven,
      extraKm,
      extraMileageCharge,
      fuelCharge,
      cleaningAndLateTotal,
      totalExtraCharges,
      remainingDepositRefund,
    };
  }, [returnOdometer, fuelIndex, interiorDeepClean, lateReturnFee, data]);

  const handleComplete = () => {
    setStatus('Completed & Settled');
    const summary = {
      bookingRef: data.bookingRef,
      returnOdometer: Number(returnOdometer),
      fuelSelection: data.fuelOptions[fuelIndex]?.label,
      noExteriorDamage,
      keysAndSpareReturned,
      interiorDeepClean,
      lateReturnFee,
      ...calc,
    };
    onCompleteReturn?.(summary);
    setSettledMessage(
      `Return completed for #${data.bookingRef}. Extra charges: $${calc.totalExtraCharges.toFixed(
        2
      )}, Deposit refund: $${calc.remainingDepositRefund.toFixed(2)}.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-[12px] text-[#64748B]">
          Operations &gt; Pickup &amp; Return &gt;{' '}
          <span className="text-[#0F172A] font-medium">Return Inspection &amp; Charges</span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search returning vehicle or booking ID..."
          className="w-full sm:w-72 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[8px] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Header + Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[20px] font-semibold text-[#0F172A]">
              Vehicle Return Inspection &amp; Charges
            </h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                status === 'Completed & Settled'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {status}
            </span>
          </div>
          <p className="text-[12px] text-[#64748B] mt-0.5">
            Booking <span className="text-[#2563EB] font-medium">#{data.bookingRef}</span> &middot;{' '}
            {data.vehicle} &middot; Customer: {data.customerName}
          </p>
        </div>

        <button
          type="button"
          onClick={handleComplete}
          className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[13px] font-medium px-4 py-2 rounded-[8px] transition-colors shrink-0"
        >
          <span>✓</span>
          <span>Complete Return &amp; Settle Charges</span>
        </button>
      </div>

      {settledMessage && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          {settledMessage}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns */}
        <div className="lg:col-span-2 space-y-5">
          {/* Mileage & Fuel Comparison */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
              Mileage &amp; Fuel Comparison
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-end">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-3.5">
                <div className="text-[11px] text-[#64748B]">Pickup Odometer</div>
                <div className="text-[16px] font-bold text-[#0F172A] mt-0.5">
                  {data.pickupOdometer.toLocaleString()} km
                </div>
                <div className="text-[11px] text-[#64748B] mt-0.5">
                  Cap: {data.includedKm} km included
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#334155] mb-1.5">
                  Return Odometer (km)
                </label>
                <input
                  type="number"
                  value={returnOdometer}
                  onChange={(e) => setReturnOdometer(e.target.value)}
                  className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#334155] mb-1.5">
                  Return Fuel Level
                </label>
                <select
                  value={fuelIndex}
                  onChange={(e) => setFuelIndex(Number(e.target.value))}
                  className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] bg-[#FFFFFF] focus:outline-none focus:border-[#2563EB]"
                >
                  {data.fuelOptions.map((opt, idx) => (
                    <option key={opt.label} value={idx}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Damage, Missing Items & Cleaning */}
          <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
              Damage, Missing Items &amp; Cleaning
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="border border-[#E2E8F0] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] text-[#0F172A] cursor-pointer">
                <span>No New Exterior Damage</span>
                <input
                  type="checkbox"
                  checked={noExteriorDamage}
                  onChange={(e) => setNoExteriorDamage(e.target.checked)}
                  className="accent-[#2563EB]"
                />
              </label>

              <label className="border border-[#E2E8F0] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] text-[#0F172A] cursor-pointer">
                <span>Keys &amp; Spare Tire Returned</span>
                <input
                  type="checkbox"
                  checked={keysAndSpareReturned}
                  onChange={(e) => setKeysAndSpareReturned(e.target.checked)}
                  className="accent-[#2563EB]"
                />
              </label>

              <label className="border border-[#E2E8F0] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] text-[#0F172A] cursor-pointer">
                <span>Interior Deep Clean Fee ($25)</span>
                <input
                  type="checkbox"
                  checked={interiorDeepClean}
                  onChange={(e) => setInteriorDeepClean(e.target.checked)}
                  className="accent-[#2563EB]"
                />
              </label>

              <label className="border border-[#E2E8F0] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-2 text-[13px] text-[#0F172A] cursor-pointer">
                <span>Late Return (+2 hrs · $50)</span>
                <input
                  type="checkbox"
                  checked={lateReturnFee}
                  onChange={(e) => setLateReturnFee(e.target.checked)}
                  className="accent-[#2563EB]"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Additional Charge Calculation */}
        <aside className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Additional Charge Calculation
          </h3>

          <div className="space-y-2.5 text-[12px]">
            <div className="flex items-center justify-between text-[#475569]">
              <span>Distance Driven</span>
              <span className="font-medium text-[#0F172A]">
                {calc.distanceDriven} km (+{calc.extraKm} km extra)
              </span>
            </div>

            <div className="flex items-center justify-between text-[#475569]">
              <span>Extra Mileage (${data.ratePerExtraKm.toFixed(2)}/km)</span>
              <span className="font-medium text-[#0F172A]">
                ${calc.extraMileageCharge.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center justify-between text-[#475569]">
              <span>Fuel Shortfall Charge</span>
              <span className="font-medium text-[#0F172A]">${calc.fuelCharge.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-[#475569]">
              <span>Cleaning / Late Return Fees</span>
              <span className="font-medium text-[#0F172A]">
                ${calc.cleaningAndLateTotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#0F172A]">Total Extra Charges</span>
            <span className="text-[17px] font-bold text-[#DC2626]">
              ${calc.totalExtraCharges.toFixed(2)}
            </span>
          </div>

          <div className="bg-[#EFF6FF] border border-[#BFDBFE] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between">
            <span className="text-[11px] font-medium text-[#1D4ED8]">
              Remaining Deposit Refund (${data.depositHold} hold)
            </span>
            <span className="text-[16px] font-bold text-[#2563EB]">
              ${calc.remainingDepositRefund.toFixed(2)}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
