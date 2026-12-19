import { useState } from 'react';

const DEFAULT_REQUEST = {
  requestId: 'RES-0843',
  customerName: 'Nimali Silva',
  totalLabel: '$380.00 Total',
  status: 'Pending Decision',
  vehicleAvailability: {
    vehicle: 'BYD Atto 3 EV',
    status: 'Available',
    note: 'No maintenance or booking conflicts',
  },
  customerEligibility: {
    licenseExpiry: 'Nov 2028',
    note: 'Not blacklisted · 0 past incidents',
  },
  defaultNotes: 'All eligibility checks passed. Ready for rental agreement generation.',
};

const REJECTION_REASONS = [
  'Vehicle unavailable for requested dates',
  'Expired or unverified driving license',
  'Incomplete security deposit / verification',
  'Customer policy / eligibility restriction',
  'Other (specify in decision notes)',
];

export default function BookingApproval({
  request = DEFAULT_REQUEST,
  onDecision,
}) {
  const [status, setStatus] = useState(request.status || 'Pending Decision');
  const [rejectionReason, setRejectionReason] = useState('');
  const [decisionNotes, setDecisionNotes] = useState(request.defaultNotes || '');
  const [error, setError] = useState('');

  const handleReject = () => {
    if (!rejectionReason) {
      setError('Please select a rejection reason before rejecting the booking.');
      return;
    }
    setError('');
    setStatus('Rejected');
    onDecision?.({
      requestId: request.requestId,
      decision: 'rejected',
      rejectionReason,
      decisionNotes,
    });
  };

  const handleApprove = () => {
    setError('');
    setStatus('Approved');
    onDecision?.({
      requestId: request.requestId,
      decision: 'approved',
      rejectionReason: '',
      decisionNotes,
    });
  };

  const badgeStyles =
    status === 'Approved'
      ? 'bg-[#DCFCE7] text-[#15803D]'
      : status === 'Rejected'
        ? 'bg-[#FEE2E2] text-[#B91C1C]'
        : 'bg-[#FEF3C7] text-[#B45309]';

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#64748B]">
        Operations &gt;{' '}
        <span className="text-[#0F172A] font-medium">Booking Approval &amp; Rejection</span>
      </div>

      {/* Page Header */}
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-[20px] font-semibold text-[#0F172A]">
          Booking Approval &amp; Rejection
        </h2>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${badgeStyles}`}
        >
          {status}
        </span>
      </div>
      <p className="text-[13px] text-[#64748B] -mt-3">
        Review vehicle availability, customer eligibility, and record approval or rejection with reason.
      </p>

      {error && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] px-4 py-2.5 rounded-[8px]">
          {error}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns: Request Summary & Checks */}
        <section className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Request #{request.requestId} &middot; {request.customerName}
            </h3>
            <span className="text-[14px] font-semibold text-[#2563EB]">
              {request.totalLabel}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="border border-[#E2E8F0] rounded-[8px] p-4 bg-[#FFFFFF] space-y-1">
              <div className="text-[11px] font-medium text-[#64748B]">
                Vehicle Availability
              </div>
              <div className="text-[13px] font-semibold text-[#15803D]">
                {request.vehicleAvailability.vehicle} &middot;{' '}
                {request.vehicleAvailability.status}
              </div>
              <div className="text-[12px] text-[#64748B] leading-relaxed">
                {request.vehicleAvailability.note}
              </div>
            </div>

            <div className="border border-[#E2E8F0] rounded-[8px] p-4 bg-[#FFFFFF] space-y-1">
              <div className="text-[11px] font-medium text-[#64748B]">
                Customer Eligibility
              </div>
              <div className="text-[13px] font-semibold text-[#B45309]">
                License Expiry: {request.customerEligibility.licenseExpiry}
              </div>
              <div className="text-[12px] text-[#64748B] leading-relaxed">
                {request.customerEligibility.note}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Agent Decision */}
        <aside className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Agent Decision
          </h3>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Rejection Reason (if rejecting)
            </label>
            <select
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] bg-[#FFFFFF] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="">Select a reason...</option>
              {REJECTION_REASONS.map((reason) => (
                <option key={reason} value={reason}>
                  {reason}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Decision Notes
            </label>
            <textarea
              rows={3}
              value={decisionNotes}
              onChange={(e) => setDecisionNotes(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleReject}
              className="bg-[#C83228] hover:bg-[#A6261D] text-[#FFFFFF] text-[13px] font-medium py-2.5 px-3 rounded-[6px] transition-colors"
            >
              Reject Booking
            </button>
            <button
              type="button"
              onClick={handleApprove}
              className="bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#15803D] text-[13px] font-medium py-2.5 px-3 rounded-[6px] transition-colors"
            >
              Approve Booking
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}