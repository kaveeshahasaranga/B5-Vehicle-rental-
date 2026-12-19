import { useMemo, useState } from 'react';

const DEFAULT_ACTIVE_BOOKING = {
  refId: 'RES-0841',
  customerName: 'Kavindu Fernando',
  vehicle: 'Honda Civic RS',
  statusBadge: 'Approved - Ready for Pickup',
  milestones: [
    { step: 1, label: 'Request Submitted', timestamp: 'Dec 07, 10:15 AM', state: 'done' },
    { step: 2, label: 'License Verified', timestamp: 'Dec 07, 11:40 AM', state: 'done' },
    { step: 3, label: 'Agreement Signed', timestamp: 'Dec 08, 09:05 AM', state: 'active' },
    { step: 4, label: 'Vehicle Handover', timestamp: 'Scheduled Dec 09', state: 'pending' },
  ],
  defaultReturnDate: '2026-12-14',
  defaultNotes: 'Customer requested a 2-day extension for Kandy trip.',
};

const DEFAULT_HISTORY = [
  {
    refId: 'RES-0841',
    vehicle: 'Honda Civic RS',
    dates: 'Dec 09-12',
    total: '$320.00',
    status: 'Approved',
  },
  {
    refId: 'RES-0796',
    vehicle: 'Toyota Corolla Cross',
    dates: 'Nov 16-19',
    total: '$380.00',
    status: 'Completed',
  },
  {
    refId: 'RES-0732',
    vehicle: 'Suzuki Swift GLX',
    dates: 'Oct 03-05',
    total: '$140.00',
    status: 'Cancelled',
  },
];

const STATUS_BADGE_MAP = {
  Approved: 'bg-[#DCFCE7] text-[#15803D]',
  Completed: 'bg-[#E2E8F0] text-[#334155]',
  Cancelled: 'bg-[#FEE2E2] text-[#B91C1C]',
};

export default function BookingStatusHistory({
  activeBooking = DEFAULT_ACTIVE_BOOKING,
  history = DEFAULT_HISTORY,
  onApplyChange,
  onCancelBooking,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRefId, setSelectedRefId] = useState(activeBooking.refId);
  const [requestType, setRequestType] = useState('Extend Rental Return Date');
  const [requestedReturnDate, setRequestedReturnDate] = useState(
    activeBooking.defaultReturnDate
  );
  const [notes, setNotes] = useState(activeBooking.defaultNotes);
  const [feedback, setFeedback] = useState('');

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (row) =>
        row.refId.toLowerCase().includes(q) ||
        row.vehicle.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q)
    );
  }, [history, searchQuery]);

  const handleApplyChange = (e) => {
    e.preventDefault();
    onApplyChange?.({
      refId: selectedRefId,
      requestType,
      requestedReturnDate,
      notes,
    });
    setFeedback(
      `Change request applied for #${selectedRefId} (${requestType} → ${requestedReturnDate}).`
    );
  };

  const handleCancel = () => {
    onCancelBooking?.({ refId: selectedRefId, notes });
    setFeedback(`Cancellation requested for #${selectedRefId}.`);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="text-[12px] text-[#64748B]">
          Operations &gt;{' '}
          <span className="text-[#0F172A] font-medium">Booking Status &amp; History</span>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search booking ID or customer..."
          className="w-full sm:w-72 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[8px] px-3.5 py-2 text-[13px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Header */}
      <div>
        <h2 className="text-[20px] font-semibold text-[#0F172A]">
          Booking Status, History &amp; Change Requests
        </h2>
        <p className="text-[13px] text-[#64748B]">
          Track live reservation milestones, review past bookings, and process date extensions or cancellations.
        </p>
      </div>

      {feedback && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          {feedback}
        </div>
      )}

      {/* Active Reservation Milestone Card */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="text-[13px] font-semibold text-[#2563EB]">
              #{activeBooking.refId}
            </span>
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              {activeBooking.customerName} - {activeBooking.vehicle}
            </h3>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#15803D]">
            {activeBooking.statusBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeBooking.milestones.map((m) => {
            const cardStyle =
              m.state === 'active'
                ? 'bg-[#EFF6FF] border-[#93C5FD]'
                : 'bg-[#FFFFFF] border-[#E2E8F0]';
            const iconStyle =
              m.state === 'done'
                ? 'text-[#16A34A]'
                : m.state === 'active'
                  ? 'text-[#2563EB]'
                  : 'text-[#94A3B8]';
            const icon = m.state === 'done' ? '✓' : m.state === 'active' ? '◔' : '◷';

            return (
              <div
                key={m.step}
                className={`border rounded-[8px] px-3.5 py-2.5 flex items-start justify-between gap-2 ${cardStyle}`}
              >
                <div>
                  <div
                    className={`text-[12px] font-semibold ${
                      m.state === 'active' ? 'text-[#1D4ED8]' : 'text-[#0F172A]'
                    }`}
                  >
                    {m.step}. {m.label}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      m.state === 'active' ? 'text-[#2563EB]' : 'text-[#64748B]'
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
                <span className={`text-[13px] font-bold ${iconStyle}`}>{icon}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lower Grid: History Table + Change & Cancellation Request */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns: Customer Booking History */}
        <section className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0]">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              Customer Booking History
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
                  <th className="py-2.5 px-4">Ref ID</th>
                  <th className="py-2.5 px-4">Vehicle</th>
                  <th className="py-2.5 px-4">Dates</th>
                  <th className="py-2.5 px-4">Total</th>
                  <th className="py-2.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
                {filteredHistory.map((row) => (
                  <tr
                    key={row.refId}
                    onClick={() => setSelectedRefId(row.refId)}
                    className={`cursor-pointer transition-colors ${
                      selectedRefId === row.refId ? 'bg-[#EFF6FF]/50' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <td className="py-3 px-4 font-medium text-[#2563EB]">#{row.refId}</td>
                    <td className="py-3 px-4 text-[#0F172A]">{row.vehicle}</td>
                    <td className="py-3 px-4 text-[#475569]">{row.dates}</td>
                    <td className="py-3 px-4 font-medium text-[#0F172A]">{row.total}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          STATUS_BADGE_MAP[row.status] || 'bg-[#F1F5F9] text-[#334155]'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#64748B]">
                      No bookings match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Change & Cancellation Request */}
        <form
          onSubmit={handleApplyChange}
          className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4"
        >
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Change &amp; Cancellation Request
          </h3>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Request Type
            </label>
            <select
              value={requestType}
              onChange={(e) => setRequestType(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] bg-[#FFFFFF] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="Extend Rental Return Date">Extend Rental Return Date</option>
              <option value="Shorten Rental Return Date">Shorten Rental Return Date</option>
              <option value="Change Return Branch">Change Return Branch</option>
            </select>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Requested Return Date
            </label>
            <input
              type="date"
              value={requestedReturnDate}
              onChange={(e) => setRequestedReturnDate(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Reason / Agent Notes
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[13px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              className="bg-[#C83228] hover:bg-[#A6261D] text-[#FFFFFF] text-[13px] font-medium py-2 px-3 rounded-[6px] transition-colors"
            >
              Cancel Booking
            </button>
            <button
              type="submit"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[13px] font-medium py-2 px-3 rounded-[6px] transition-colors"
            >
              Apply Change
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}