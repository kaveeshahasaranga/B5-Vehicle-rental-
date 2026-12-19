import { useState } from 'react';

export default function BookingCancellationChange({
  bookingCode = 'RES-0841',
  defaultReturnDate = '2026-12-16',
  defaultBranch = 'Colombo Airport Branch',
  policyText = 'Free cancellation up to 24 hours before pickup. 100% deposit refund applies ($300.00).',
  branches,
  onSubmitChange,
  onConfirmCancel,
}) {
  const [newReturnDate, setNewReturnDate] = useState(defaultReturnDate);
  const [returnBranch, setReturnBranch] = useState(defaultBranch);
  const [cancellationReason, setCancellationReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleChangeRequest = (e) => {
    e.preventDefault();
    if (!onSubmitChange({ bookingCode, newReturnDate, returnBranch })) return;
    setFeedback(`Change request submitted for #${bookingCode} (${newReturnDate}, ${returnBranch}).`);
  };

  const handleCancelBooking = (e) => {
    e.preventDefault();
    if(!cancellationReason.trim()) return setFeedback('Enter a cancellation reason.');
    if(!onConfirmCancel({bookingCode,cancellationReason})) return;
    setFeedback(`Cancellation confirmed for #${bookingCode}.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="text-[12px] text-[#64748B] mb-1">
          Operations &gt; Cancellation &amp; Change Request
        </div>
        <h2 className="text-[20px] font-semibold text-[#0F172A]">
          Booking Cancellation &amp; Change Request
        </h2>
        <p className="text-[13px] text-[#64748B]">
          Change the return date or branch, or cancel this booking. Changes require approval.
        </p>
      </div>

      {feedback && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Left Card: Modify Rental Dates / Branch */}
        <form
          onSubmit={handleChangeRequest}
          className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4"
        >
          <h3 className="text-[16px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Modify Rental Dates / Branch
          </h3>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              New Return Date
            </label>
            <input
              type="date" required
              value={newReturnDate}
              onChange={(e) => setNewReturnDate(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Return Branch
            </label>
            <select
              value={returnBranch}
              onChange={(e) => setReturnBranch(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] bg-[#FFFFFF] focus:outline-none focus:border-[#2563EB]"
            >
              {branches.map(b=><option key={b}>{b}</option>)}
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] font-medium text-[14px] py-2.5 rounded-[6px] transition-colors"
          >
            Submit Change Request
          </button>
        </form>

        {/* Right Card: Cancel Booking */}
        <form
          onSubmit={handleCancelBooking}
          className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4"
        >
          <h3 className="text-[16px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Cancel Booking #{bookingCode}
          </h3>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-3.5">
            <div className="text-[12px] font-semibold text-[#334155] mb-1">
              Cancellation Policy Summary
            </div>
            <p className="text-[12px] text-[#64748B] leading-relaxed">{policyText}</p>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Cancellation Reason
            </label>
            <textarea
              rows={3}
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-[#FFFFFF] font-medium text-[14px] py-2.5 rounded-[6px] transition-colors"
          >
            Confirm Cancellation
          </button>
        </form>
      </div>
    </div>
  );
}