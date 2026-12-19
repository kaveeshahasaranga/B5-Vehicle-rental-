import { useMemo, useState } from 'react';

const DEFAULT_SETTLEMENT = {
  bookingRef: 'RES-0838',
  vehicle: 'Nissan X-Trail',
  customerName: 'Dilshan Jayawardena',
  totalDistanceKm: 830,
  includedKm: 750,
  extraKmRate: 0.45,
  fuelShortfallLiters: 15,
  fuelRatePerLiter: 1.8,
  returnedFuelPct: 75,
  pickupFuelPct: 100,
  depositHold: 300,
  lateReturnOrCleaningFee: 0,
  lateReturnNote: 'None recorded',
};

export default function MileageFuelCharges({
  settlement = DEFAULT_SETTLEMENT,
  onPostInvoice,
}) {
  const [posted, setPosted] = useState(false);

  const breakdown = useMemo(() => {
    const extraKm = Math.max(0, settlement.totalDistanceKm - settlement.includedKm);
    const extraMileageFee = Number((extraKm * settlement.extraKmRate).toFixed(2));
    const fuelRefillCharge = Number(
      (settlement.fuelShortfallLiters * settlement.fuelRatePerLiter).toFixed(2)
    );
    const cleaningFee = Number(settlement.lateReturnOrCleaningFee || 0);
    const totalCharges = Number((extraMileageFee + fuelRefillCharge + cleaningFee).toFixed(2));

    return {
      extraKm,
      extraMileageFee,
      fuelRefillCharge,
      cleaningFee,
      totalCharges,
    };
  }, [settlement]);

  const handlePost = () => {
    setPosted(true);
    onPostInvoice?.({
      bookingRef: settlement.bookingRef,
      ...breakdown,
    });
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#64748B]">
        Operations &gt;{' '}
        <span className="text-[#0F172A] font-medium">
          Mileage, Fuel &amp; Additional Charges
        </span>
      </div>

      {/* Header */}
      <div>
        <h2 className="text-[20px] font-semibold text-[#0F172A]">
          Mileage, Fuel &amp; Additional Charges
        </h2>
        <p className="text-[13px] text-[#64748B]">
          Itemized post-rental settlement for #{settlement.bookingRef} ({settlement.vehicle} &middot;{' '}
          {settlement.customerName}).
        </p>
      </div>

      {posted && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          Charges (${breakdown.totalCharges.toFixed(2)}) posted to invoice for #
          {settlement.bookingRef}.
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-4 space-y-1">
          <div className="text-[11px] text-[#64748B]">Total Distance Driven</div>
          <div className="text-[20px] font-bold text-[#0F172A]">
            {settlement.totalDistanceKm} km
          </div>
          <div className="text-[11px] font-medium text-[#D97706]">
            +{breakdown.extraKm} km over {settlement.includedKm} km cap
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-4 space-y-1">
          <div className="text-[11px] text-[#64748B]">Fuel Shortfall</div>
          <div className="text-[20px] font-bold text-[#0F172A]">
            {settlement.fuelShortfallLiters} Liters
          </div>
          <div className="text-[11px] text-[#64748B]">
            Returned at {settlement.returnedFuelPct}% (Pickup {settlement.pickupFuelPct}%)
          </div>
        </div>

        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-4 space-y-1">
          <div className="text-[11px] text-[#64748B]">Total Additional Charges</div>
          <div className="text-[20px] font-bold text-[#DC2626]">
            ${breakdown.totalCharges.toFixed(2)}
          </div>
          <div className="text-[11px] text-[#64748B]">
            Deducted from ${settlement.depositHold} deposit
          </div>
        </div>
      </div>

      {/* Breakdown Table Card */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[15px] font-semibold text-[#0F172A]">
            Additional Charge Breakdown
          </h3>
          <button
            type="button"
            onClick={handlePost}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[12px] font-medium px-4 py-2 rounded-[6px] transition-colors"
          >
            {posted ? 'Posted to Invoice' : 'Post Charges to Invoice'}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
                <th className="py-2.5 px-5">Charge Type</th>
                <th className="py-2.5 px-5">Calculation</th>
                <th className="py-2.5 px-5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0F172A]">Extra Mileage Fee</td>
                <td className="py-3.5 px-5 text-[#64748B]">
                  {breakdown.extraKm} km &times; ${settlement.extraKmRate.toFixed(2)} / km
                </td>
                <td className="py-3.5 px-5 text-right font-semibold text-[#0F172A]">
                  ${breakdown.extraMileageFee.toFixed(2)}
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0F172A]">Fuel Refill Charge</td>
                <td className="py-3.5 px-5 text-[#64748B]">
                  {settlement.fuelShortfallLiters} L &times; ${settlement.fuelRatePerLiter.toFixed(2)} / L
                </td>
                <td className="py-3.5 px-5 text-right font-semibold text-[#0F172A]">
                  ${breakdown.fuelRefillCharge.toFixed(2)}
                </td>
              </tr>

              <tr>
                <td className="py-3.5 px-5 font-medium text-[#0F172A]">
                  Late Return / Cleaning
                </td>
                <td className="py-3.5 px-5 text-[#64748B]">{settlement.lateReturnNote}</td>
                <td className="py-3.5 px-5 text-right font-semibold text-[#0F172A]">
                  ${breakdown.cleaningFee.toFixed(2)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
