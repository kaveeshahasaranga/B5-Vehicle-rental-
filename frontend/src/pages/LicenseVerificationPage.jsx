import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const SEED_QUEUE = [
  {
    id: 'RES-8843',
    customerName: 'Nimali Silva',
    bookingRef: '#RES-8843',
    vehicle: 'BYD Atto 3',
    nic: '965410882V',
    licenseNumber: '#B7104829',
    licenseFile: 'DL_Nimali_Front.jpg',
    licenseMeta: 'Category B1 / B · Exp: Nov 2028',
    idFile: 'NIC_Nimali_965410882V.jpg',
    idMeta: 'DOB: May 18, 1996 (Age 30)',
    status: 'Pending',
  },
  {
    id: 'RES-8846',
    customerName: 'Ruwan Bandara',
    bookingRef: '#RES-8846',
    vehicle: 'Toyota Axio',
    nic: '920418221V',
    licenseNumber: '#B5529104',
    licenseFile: 'DL_Ruwan_Front.jpg',
    licenseMeta: 'Category B · Exp: Aug 2027',
    idFile: 'NIC_Ruwan_920418221V.jpg',
    idMeta: 'DOB: Jan 04, 1992 (Age 34)',
    status: 'Pending',
  },
  {
    id: 'RES-8845',
    customerName: 'Kasun Perera',
    bookingRef: '#RES-8845',
    vehicle: 'Toyota RAV4',
    nic: '941820415V',
    licenseNumber: '#B4829104',
    licenseFile: 'DL_Kasun_Front.jpg',
    licenseMeta: 'Category B1 / B · Exp: Aug 2029',
    idFile: 'NIC_Kasun_941820415V.jpg',
    idMeta: 'DOB: Jul 22, 1994 (Age 32)',
    status: 'Verified',
  },
];

const DEFAULT_CHECKLIST = [
  'Driving license is valid and not expired through Dec 15, 2026',
  'Customer name and photo match across NIC and Driving Licence',
  'Customer meets minimum age requirement (21+) and is not flagged',
];

export default function LicenseVerificationPage({
  reservations = [],
  onVerifyLicense,
  onRejectLicense,
}) {
  const queueItems = useMemo(() => {
    if (!reservations.length) return SEED_QUEUE;

    const mapped = reservations.map((r, idx) => {
      const seed = SEED_QUEUE[idx % SEED_QUEUE.length];
      const name = r.customer?.fullName || seed.customerName;
      const firstName = name.split(' ')[0] || 'Customer';
      return {
        id: r.id,
        customerName: name,
        bookingRef: r.refLabel || `#${r.id}`,
        vehicle: r.vehicle || seed.vehicle,
        nic: r.customer?.nic || seed.nic,
        licenseNumber: r.customer?.licenseNumber
          ? `#${String(r.customer.licenseNumber).replace(/^#/, '')}`
          : seed.licenseNumber,
        licenseFile: `DL_${firstName}_Front.jpg`,
        licenseMeta: `Category B1 / B · Exp: ${r.customer?.licenseValidUntil || 'Nov 2028'}`,
        idFile: `NIC_${firstName}_${r.customer?.nic || '965410882V'}.jpg`,
        idMeta: seed.idMeta,
        status: r.licenseStatus || (r.licenseVerified ? 'Verified' : 'Pending'),
      };
    });

    const hasSeedPending = mapped.some((m) => m.status === 'Pending');
    return hasSeedPending ? mapped : [...SEED_QUEUE.slice(0, 2), ...mapped];
  }, [reservations]);

  const [selectedId, setSelectedId] = useState(queueItems[0]?.id || '');
  const [checks, setChecks] = useState([true, true, true]);
  const [toast, setToast] = useState('');

  const activeItem =
    queueItems.find((item) => item.id === selectedId) || queueItems[0] || null;

  const pendingCount = queueItems.filter((item) => item.status === 'Pending').length;

  const toggleCheck = (index) => {
    setChecks((prev) => prev.map((v, i) => (i === index ? !v : v)));
  };

  const handleApprove = () => {
    if (!activeItem) return;
    onVerifyLicense?.(activeItem.id, true);
    setToast(`License verified & approved for ${activeItem.customerName} (${activeItem.bookingRef}).`);
  };

  const handleReject = () => {
    if (!activeItem) return;
    onRejectLicense?.(activeItem.id);
    setToast(`Document rejected for ${activeItem.customerName} (${activeItem.bookingRef}).`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-[#0F172A]">
            Customer Identity &amp; Driving License Verification
          </h1>
          <p className="text-[13px] text-[#64748B]">
            Inspect uploaded National ID / Passport and Driving License documents before releasing vehicles.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[12px] font-medium">
          Pending Agent Review
        </span>
      </div>

      {toast && (
        <div className="bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] rounded-[8px] px-4 py-2.5 text-[13px] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast('')}
            className="text-xs font-medium underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <aside className="bg-white border border-[#E2E8F0] rounded-[10px] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
            <span className="text-[14px] font-semibold text-[#0F172A]">Verification Queue</span>
            <span className="text-[12px] text-[#64748B]">{pendingCount} pending</span>
          </div>

          <div className="divide-y divide-[#E2E8F0]">
            {queueItems.map((item) => {
              const isSelected = activeItem?.id === item.id;
              const isVerified = item.status === 'Verified';
              const isRejected = item.status === 'Rejected';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full p-4 text-left flex items-start justify-between gap-2 transition cursor-pointer ${
                    isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-[#2563EB] truncate">
                      {item.customerName}
                    </div>
                    <div className="text-[11px] text-[#64748B] mt-0.5 truncate">
                      {item.bookingRef} · {item.vehicle}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium shrink-0 ${
                      isVerified
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isRejected
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {item.status}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {activeItem && (
          <section className="lg:col-span-2 bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-5">
            <div className="border-b border-[#E2E8F0] pb-3.5">
              <h2 className="text-[18px] font-semibold text-[#0F172A]">
                {activeItem.customerName} — Document Preview
              </h2>
              <p className="text-[12px] text-[#64748B] mt-0.5">
                NIC: {activeItem.nic} · License: {activeItem.licenseNumber} · Booking{' '}
                {activeItem.bookingRef}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-[#E2E8F0] rounded-[10px] p-4 space-y-3">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#334155]">
                  <span>Driving License (Front)</span>
                  <CreditCard className="w-4 h-4 text-[#2563EB]" />
                </div>
                <div className="rounded-[8px] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] py-7 px-3 text-center space-y-1">
                  <ShieldCheck className="w-6 h-6 text-[#2563EB] mx-auto" />
                  <div className="text-[12px] font-medium text-[#0F172A]">
                    {activeItem.licenseFile}
                  </div>
                  <div className="text-[11px] text-[#64748B]">{activeItem.licenseMeta}</div>
                </div>
              </div>

              <div className="border border-[#E2E8F0] rounded-[10px] p-4 space-y-3">
                <div className="flex items-center justify-between text-[12px] font-medium text-[#334155]">
                  <span>National ID / Passport</span>
                  <FileText className="w-4 h-4 text-[#2563EB]" />
                </div>
                <div className="rounded-[8px] bg-[#F8FAFC] border border-dashed border-[#CBD5E1] py-7 px-3 text-center space-y-1">
                  <FileText className="w-6 h-6 text-[#2563EB] mx-auto" />
                  <div className="text-[12px] font-medium text-[#0F172A]">
                    {activeItem.idFile}
                  </div>
                  <div className="text-[11px] text-[#64748B]">{activeItem.idMeta}</div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[13px] font-semibold text-[#0F172A]">
                Agent Eligibility Checklist
              </div>
              {DEFAULT_CHECKLIST.map((label, idx) => (
                <label
                  key={label}
                  className="flex items-center gap-2.5 text-[13px] text-[#334155] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checks[idx])}
                    onChange={() => toggleCheck(idx)}
                    className="w-4 h-4 accent-[#2563EB]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E2E8F0]">
              <button
                type="button"
                onClick={handleReject}
                className="h-[40px] px-4 rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
              >
                <XCircle className="w-4 h-4" />
                <span>Reject Document</span>
              </button>
              <button
                type="button"
                onClick={handleApprove}
                className="h-[40px] px-5 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify &amp; Approve License</span>
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}