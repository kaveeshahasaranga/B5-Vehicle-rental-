import { useMemo, useState } from 'react';
import {
  CalendarClock,
  Car,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  KeyRound,
  Plus,
  ShieldCheck,
  XCircle,
} from 'lucide-react';

const SEED_ITEMS = [
  {
    id: 'RES-8845',
    refLabel: '#RES-8845',
    customer: {
      fullName: 'Kasun Perera',
      subNote: 'License Verified',
      email: 'kasun.perera@mail.lk',
      phone: '+94 77 482 1904',
      licenseNumber: 'B4829104',
      licenseValidUntil: 'Aug 2029',
    },
    vehicle: 'Toyota RAV4 Hybrid',
    plate: 'WP CAB-4821',
    datesLabel: 'Dec 10–14',
    pickupBranch: 'Colombo Airport',
    returnBranch: 'Colombo Airport Branch (BIA)',
    pickupDate: 'Dec 10, 09:00 AM',
    returnDate: 'Dec 14, 09:00 AM',
    rentalDays: 4,
    mileageCap: '1,000 km cap',
    dailyRate: 85,
    addOnsDetail: [
      { label: 'Child Safety Seat (4 days)', price: 48 },
      { label: 'Full Collision Waiver', price: 60 },
    ],
    estimatedTotal: 448,
    status: 'Pending',
    licenseVerified: true,
    signed: false,
  },
  {
    id: 'RES-8843',
    refLabel: '#RES-8843',
    customer: {
      fullName: 'Nimali Silva',
      subNote: 'ID Check Needed',
      email: 'nimali.silva@mail.lk',
      phone: '+94 71 294 7710',
      licenseNumber: 'B5910233',
      licenseValidUntil: 'Mar 2028',
    },
    vehicle: 'BYD Atto 3 EV',
    plate: 'WP CBE-1190',
    datesLabel: 'Dec 11–15',
    pickupBranch: 'Colombo City Hub',
    returnBranch: 'Colombo City Hub',
    pickupDate: 'Dec 11, 10:00 AM',
    returnDate: 'Dec 15, 10:00 AM',
    rentalDays: 4,
    mileageCap: '1,000 km cap',
    dailyRate: 78,
    addOnsDetail: [{ label: 'GPS & Mobile Wi-Fi (4 days)', price: 32 }],
    estimatedTotal: 344,
    status: 'Pending',
    licenseVerified: false,
    signed: false,
  },
  {
    id: 'RES-8841',
    refLabel: '#RES-8841',
    customer: {
      fullName: 'Kavindu Fernando',
      subNote: 'Agreement Signed',
      email: 'kavindu.f@mail.lk',
      phone: '+94 76 801 4412',
      licenseNumber: 'B3109482',
      licenseValidUntil: 'Nov 2030',
    },
    vehicle: 'Honda Civic RS',
    plate: 'WP CAX-7741',
    datesLabel: 'Dec 08–12',
    pickupBranch: 'Kandy Branch',
    returnBranch: 'Kandy Branch',
    pickupDate: 'Dec 08, 08:30 AM',
    returnDate: 'Dec 12, 08:30 AM',
    rentalDays: 4,
    mileageCap: '1,000 km cap',
    dailyRate: 72,
    addOnsDetail: [{ label: 'Full Collision Waiver', price: 60 }],
    estimatedTotal: 348,
    status: 'Approved',
    licenseVerified: true,
    signed: true,
  },
  {
    id: 'RES-8838',
    refLabel: '#RES-8838',
    customer: {
      fullName: 'Dilshan Jayawardena',
      subNote: 'On Road · 42,180 km',
      email: 'dilshan.j@mail.lk',
      phone: '+94 70 552 9081',
      licenseNumber: 'B2291044',
      licenseValidUntil: 'Jan 2029',
    },
    vehicle: 'Nissan X-Trail',
    plate: 'WP CBK-5502',
    datesLabel: 'Dec 06–09',
    pickupBranch: 'Colombo Airport',
    returnBranch: 'Galle Fort Branch',
    pickupDate: 'Dec 06, 11:00 AM',
    returnDate: 'Dec 09, 11:00 AM',
    rentalDays: 3,
    mileageCap: '750 km cap',
    dailyRate: 82,
    addOnsDetail: [{ label: 'Additional Driver', price: 30 }],
    estimatedTotal: 276,
    status: 'Active',
    licenseVerified: true,
    signed: true,
  },
  {
    id: 'RES-8832',
    refLabel: '#RES-8832',
    customer: {
      fullName: 'Tharushi Bandara',
      subNote: '5.0 ★ Review Left',
      email: 'tharushi.b@mail.lk',
      phone: '+94 77 903 1128',
      licenseNumber: 'B6019283',
      licenseValidUntil: 'Jun 2027',
    },
    vehicle: 'Suzuki Swift GLX',
    plate: 'CP CAO-3094',
    datesLabel: 'Dec 02–05',
    pickupBranch: 'Kandy Branch',
    returnBranch: 'Kandy Branch',
    pickupDate: 'Dec 02, 09:00 AM',
    returnDate: 'Dec 05, 09:00 AM',
    rentalDays: 3,
    mileageCap: '750 km cap',
    dailyRate: 52,
    addOnsDetail: [],
    estimatedTotal: 156,
    status: 'Completed',
    licenseVerified: true,
    signed: true,
  },
  {
    id: 'RES-8830',
    refLabel: '#RES-8830',
    customer: {
      fullName: 'Amal Wickramasinghe',
      subNote: 'License Verified',
      email: 'amal.w@mail.lk',
      phone: '+94 78 331 6640',
      licenseNumber: 'B1928374',
      licenseValidUntil: 'Dec 2029',
    },
    vehicle: 'Toyota Corolla Cross',
    plate: 'WP CBD-8820',
    datesLabel: 'Dec 09–13',
    pickupBranch: 'Colombo City Hub',
    returnBranch: 'Colombo City Hub',
    pickupDate: 'Dec 09, 09:30 AM',
    returnDate: 'Dec 13, 09:30 AM',
    rentalDays: 4,
    mileageCap: '1,000 km cap',
    dailyRate: 76,
    addOnsDetail: [{ label: 'Child Safety Seat (4 days)', price: 48 }],
    estimatedTotal: 352,
    status: 'Approved',
    licenseVerified: true,
    signed: false,
  },
];

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 border border-amber-200',
  'Pending Approval': 'bg-amber-50 text-amber-700 border border-amber-200',
  Approved: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  Active: 'bg-[#DBEAFE] text-[#1D4ED8] border border-blue-200',
  Completed: 'bg-slate-100 text-slate-600 border border-slate-200',
  Rejected: 'bg-rose-50 text-rose-700 border border-rose-200',
  Cancelled: 'bg-rose-50 text-rose-700 border border-rose-200',
};

function normalizeStatus(status) {
  if (status === 'Pending Approval') return 'Pending';
  return status || 'Pending';
}

export default function ReservationsListPage({
  reservations = [],
  onUpdateStatus,
  onOpenRequest,
  onSelectForAgreement,
}) {
  const rows = useMemo(() => {
    if (!reservations.length) return SEED_ITEMS;
    return reservations.map((r, idx) => {
      const seed = SEED_ITEMS[idx % SEED_ITEMS.length];
      const days = r.rentalDays || 4;
      const dailyRate = r.dailyRate || 85;
      const vehicleBase = days * dailyRate;
      const addOnsTotal = Math.max(0, (r.estimatedTotal || vehicleBase) - vehicleBase);
      return {
        ...seed,
        ...r,
        refLabel: r.refLabel || `#${r.id}`,
        plate: r.plate || 'WP CAB-4821',
        datesLabel: r.datesLabel || `${r.pickupDate?.slice(0, 10) || 'Dec 10'}`,
        pickupDate: r.pickupDate || 'Dec 10, 09:00 AM',
        returnDate: r.returnDate || 'Dec 14, 09:00 AM',
        rentalDays: days,
        mileageCap: r.mileageCap || '1,000 km cap',
        dailyRate,
        addOnsDetail:
          r.addOnsDetail ||
          (Array.isArray(r.addOns) && r.addOns.length
            ? r.addOns.map((title) => ({
                label: title,
                price: Math.round(addOnsTotal / r.addOns.length),
              }))
            : seed.addOnsDetail),
        customer: {
          ...seed.customer,
          ...(r.customer || {}),
          subNote:
            r.customer?.subNote ||
            (r.licenseVerified ? 'License Verified' : 'ID Check Needed'),
          licenseValidUntil: r.customer?.licenseValidUntil || 'Aug 2029',
        },
      };
    });
  }, [reservations]);

  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(rows[0]?.id || '');

  const filteredRows = useMemo(() => {
    if (statusFilter === 'All') return rows;
    return rows.filter((r) => normalizeStatus(r.status) === statusFilter);
  }, [rows, statusFilter]);

  const selected =
    filteredRows.find((r) => r.id === selectedId) ||
    rows.find((r) => r.id === selectedId) ||
    filteredRows[0] ||
    null;

  const handleExportCsv = () => {
    const headers = ['Ref ID', 'Customer', 'Vehicle', 'Dates', 'Status', 'Total'];
    const lines = rows.map((r) => [
      r.refLabel,
      `"${r.customer?.fullName || ''}"`,
      `"${r.vehicle || ''}"`,
      `"${r.datesLabel || ''}"`,
      normalizeStatus(r.status),
      r.estimatedTotal ?? 0,
    ]);
    const csv = [headers.join(','), ...lines.map((l) => l.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reservations-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleStatus = (id, nextStatus) => {
    if (onUpdateStatus) onUpdateStatus(id, nextStatus);
  };

  const kpiCards = [
    {
      title: 'Pending Approval',
      value: 12,
      subtitle: '3 awaiting license verification',
      icon: ClipboardList,
      iconBg: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Pickups Today',
      value: 8,
      subtitle: '5 agreements signed',
      icon: KeyRound,
      iconBg: 'bg-[#DBEAFE] text-[#2563EB]',
    },
    {
      title: 'Active Rentals',
      value: 34,
      subtitle: '2 due for return today',
      icon: Car,
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Change Requests',
      value: 4,
      subtitle: '2 date extensions, 2 add-ons',
      icon: CalendarClock,
      iconBg: 'bg-slate-100 text-slate-600',
    },
  ];

  const filterTabs = ['All', 'Pending', 'Approved', 'Active', 'Completed'];

  const selectedVehicleRate =
    (selected?.rentalDays || 4) * (selected?.dailyRate || 85);
  const selectedAddOnsTotal = (selected?.addOnsDetail || []).reduce(
    (sum, item) => sum + (item.price || 0),
    0
  );

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold text-[#0F172A]">
            Reservation &amp; Booking Management
          </h1>
          <p className="text-[13px] text-[#64748B]">
            Review incoming reservation requests, verify customer licenses, and coordinate vehicle handovers.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="h-[38px] px-3.5 rounded-[6px] bg-white border border-[#CBD5E1] text-[#334155] text-[13px] font-medium flex items-center gap-2 hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={onOpenRequest}
            className="h-[38px] px-4 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Reservation</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 flex items-start justify-between"
            >
              <div>
                <div className="text-[12px] font-medium text-[#64748B]">{card.title}</div>
                <div className="text-[28px] font-semibold text-[#0F172A] mt-1 leading-tight">
                  {card.value}
                </div>
                <div className="text-[12px] text-[#64748B] mt-1">{card.subtitle}</div>
              </div>
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${card.iconBg}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab;
            const count =
              tab === 'All'
                ? rows.length
                : rows.filter((r) => normalizeStatus(r.status) === tab).length;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-md text-[12px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {tab === 'All' ? `All (${count})` : tab}
              </button>
            );
          })}
        </div>
        <span className="text-[12px] text-[#64748B]">
          Showing {filteredRows.length} records
        </span>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[12px] font-medium text-[#64748B]">
                <th className="py-3 px-4">Ref ID</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Vehicle</th>
                <th className="py-3 px-4">Dates</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[13px]">
              {filteredRows.map((r) => {
                const isSelected = selected?.id === r.id;
                const statusText = normalizeStatus(r.status);
                const needsId = r.customer?.subNote === 'ID Check Needed';
                return (
                  <tr
                    key={r.id}
                    onClick={() => setSelectedId(r.id)}
                    className={`h-[56px] cursor-pointer transition ${
                      isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <td className="px-4 font-medium text-[#334155]">{r.refLabel}</td>
                    <td className="px-4">
                      <div className="font-medium text-[#0F172A] leading-tight">
                        {r.customer?.fullName}
                      </div>
                      <div
                        className={`text-[11px] leading-tight mt-0.5 ${
                          needsId ? 'text-amber-700 font-medium' : 'text-[#64748B]'
                        }`}
                      >
                        {r.customer?.subNote}
                      </div>
                    </td>
                    <td className="px-4 text-[#334155]">{r.vehicle}</td>
                    <td className="px-4 text-[#334155]">{r.datesLabel}</td>
                    <td className="px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                          STATUS_BADGE[statusText] || STATUS_BADGE.Pending
                        }`}
                      >
                        {statusText}
                      </span>
                    </td>
                    <td className="px-4 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(r.id);
                        }}
                        title="View details"
                        className="p-1.5 rounded-md text-[#2563EB] hover:bg-[#DBEAFE] cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-semibold text-[#2563EB]">
                  {selected.refLabel}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                    STATUS_BADGE[normalizeStatus(selected.status)] || STATUS_BADGE.Pending
                  }`}
                >
                  {normalizeStatus(selected.status)}
                </span>
              </div>
              <h2 className="text-[18px] font-semibold text-[#0F172A] mt-1">
                {selected.customer?.fullName}
              </h2>
              <p className="text-[12px] text-[#64748B]">
                {selected.vehicle} · {selected.plate}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 text-[12px]">
            <div className="space-y-0.5">
              <div className="text-[#64748B] font-medium">Pickup</div>
              <div className="text-[#0F172A] font-medium">{selected.pickupDate}</div>
              <div className="text-[#64748B]">{selected.pickupBranch}</div>
            </div>
            <div className="space-y-0.5">
              <div className="text-[#64748B] font-medium">Return</div>
              <div className="text-[#0F172A] font-medium">{selected.returnDate}</div>
              <div className="text-[#64748B]">
                {selected.rentalDays} Days · {selected.mileageCap}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-[13px] font-semibold text-[#0F172A]">
              Verification &amp; Add-Ons
            </div>

            <div className="flex items-center justify-between p-3 rounded-[8px] border border-[#E2E8F0] text-[12px]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <div className="font-medium text-[#0F172A]">
                    Driving License #{selected.customer?.licenseNumber}
                  </div>
                  <div className="text-[#64748B]">
                    Valid until {selected.customer?.licenseValidUntil}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                {selected.licenseVerified ? 'Verified' : 'Pending Check'}
              </span>
            </div>

            {(selected.addOnsDetail || []).map((addon) => (
              <div
                key={addon.label}
                className="flex items-center justify-between p-3 rounded-[8px] border border-[#E2E8F0] text-[12px]"
              >
                <span className="text-[#334155] font-medium">{addon.label}</span>
                <span className="text-[#0F172A] font-semibold">${addon.price}.00</span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#E2E8F0] pt-3 space-y-1.5 text-[12px]">
            <div className="flex justify-between text-[#64748B]">
              <span>
                Vehicle Rate ({selected.rentalDays} × ${selected.dailyRate}.00)
              </span>
              <span>${selectedVehicleRate}.00</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Selected Add-Ons</span>
              <span>${selectedAddOnsTotal}.00</span>
            </div>
            <div className="flex justify-between items-baseline pt-1 text-[14px] font-semibold">
              <span className="text-[#0F172A]">Total Booking</span>
              <span className="text-[20px] font-bold text-[#2563EB]">
                ${selected.estimatedTotal ?? selectedVehicleRate + selectedAddOnsTotal}.00
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => handleStatus(selected.id, 'Approved')}
              className="h-[40px] rounded-[6px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve</span>
            </button>
            <button
              type="button"
              onClick={() => handleStatus(selected.id, 'Rejected')}
              className="h-[40px] rounded-[6px] bg-[#DC2626] hover:bg-[#B91C1C] text-white text-[13px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectForAgreement?.(selected.id)}
              className="sm:col-span-2 h-[40px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Create Rental Agreement</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}