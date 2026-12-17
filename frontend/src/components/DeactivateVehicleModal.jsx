import { useState } from 'react';
import { AlertTriangle, Power, X } from 'lucide-react';

export default function DeactivateVehicleModal({ vehicle, onCancel, onConfirm }) {
  const [reason, setReason] = useState('Sold / removed from fleet');
  const [effectiveDate, setEffectiveDate] = useState('2026-12-09');
  const hasUpcomingBooking = vehicle.nextBooking && vehicle.nextBooking !== 'None';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="deactivate-title"
        className="w-full max-w-[500px] rounded-[10px] border border-[#E2E8F0] bg-white p-5 shadow-xl"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEE2E2] text-[#EF4444]">
          <Power className="h-5 w-5" />
        </div>
        <div className="mt-3 flex items-start justify-between gap-4">
          <div>
            <h2 id="deactivate-title" className="text-[17px] font-semibold text-[#1E293B]">
              Deactivate {vehicle.name}?
            </h2>
            <p className="mt-1 text-[13px] leading-5 text-[#64748B]">
              {vehicle.plate} will be hidden from search and cannot be booked. You can reactivate it at any time.
            </p>
          </div>
          <button type="button" onClick={onCancel} aria-label="Close dialog" className="text-[#64748B] hover:text-[#334155]">
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="mt-5 block text-[13px] font-medium text-[#334155]">
          Reason *
          <select
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[14px] font-normal text-[#334155] outline-none focus:border-[#2563EB]"
          >
            <option>Sold / removed from fleet</option>
            <option>Temporarily unavailable</option>
            <option>Vehicle retired</option>
            <option>Other</option>
          </select>
        </label>

        <label className="mt-4 block text-[13px] font-medium text-[#334155]">
          Effective from
          <input
            type="date"
            value={effectiveDate}
            onChange={(event) => setEffectiveDate(event.target.value)}
            className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[14px] font-normal text-[#334155] outline-none focus:border-[#2563EB]"
          />
        </label>

        {hasUpcomingBooking && (
          <div className="mt-4 flex gap-2 rounded-[7px] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-3 text-[13px] leading-5 text-[#B45309]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>Upcoming booking ({vehicle.nextBooking}) must be moved to another vehicle before deactivation.</span>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[14px] font-medium text-[#334155] hover:bg-[#F8FAFC]">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm({ reason, effectiveDate })}
            className="h-[40px] rounded-[6px] bg-[#DC2626] px-4 text-[14px] font-medium text-white hover:bg-[#B91C1C]"
          >
            Deactivate
          </button>
        </div>
      </section>
    </div>
  );
}
