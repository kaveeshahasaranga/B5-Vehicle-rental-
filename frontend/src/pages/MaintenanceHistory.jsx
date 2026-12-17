import { useMemo, useState } from 'react';
import { CalendarDays, Car, Download } from 'lucide-react';

const historyRecords = [
  { id: 'SR-0229', date: '09 Dec 2026', service: 'Brake service', odometer: '86,420 km', provider: 'AutoCare Colombo', cost: 32000, status: 'In progress', type: 'Services' },
  { id: 'SR-0198', date: '02 Sep 2026', service: 'Full service (80,000 km)', odometer: '80,110 km', provider: 'AutoCare Colombo', cost: 41500, status: 'Completed', type: 'Services' },
  { id: 'SR-0172', date: '18 Jun 2026', service: 'Tyre replacement × 4', odometer: '75,300 km', provider: 'Lanka Tyre House', cost: 96000, status: 'Completed', type: 'Services' },
  { id: 'SR-0150', date: '03 Apr 2026', service: 'AC repair', odometer: '71,950 km', provider: 'Cool Air Motors', cost: 18000, status: 'Completed', type: 'Services' },
  { id: 'SR-0121', date: '12 Jan 2026', service: 'Full service (70,000 km)', odometer: '70,040 km', provider: 'AutoCare Colombo', cost: 38000, status: 'Completed', type: 'Services' },
  { id: 'SR-0065', date: '03 Jun 2025', service: 'Oil & filter change', odometer: '60,200 km', provider: 'AutoCare Colombo', cost: 13500, status: 'Completed', type: 'Services' },
  { id: 'SR-0097', date: '21 Oct 2025', service: 'Accident repair · rear bumper', odometer: '66,780 km', provider: 'Kandy Body Works', cost: 54000, status: 'Completed', type: 'Damage' },
  { id: 'IN-0104', date: '09 Dec 2026', service: 'Vehicle condition · Check-in', odometer: '86,420 km', provider: 'Amaya Silva', cost: 0, status: 'Completed', type: 'Inspections' },
];

const amount = (value) => `LKR ${value.toLocaleString()}`;

export default function MaintenanceHistory({ vehicles, onBack, onViewRecord }) {
  const [vehicleId, setVehicleId] = useState(vehicles.find((vehicle) => vehicle.name === 'Toyota KDH Van')?.id || vehicles[0]?.id || '');
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [tab, setTab] = useState('Services');
  const vehicle = vehicles.find((entry) => entry.id === vehicleId) || vehicles[0];

  const visibleRecords = useMemo(() => historyRecords.filter((record) => {
    const matchesSearch = `${record.id} ${record.service} ${record.provider}`.toLowerCase().includes(search.toLowerCase());
    const matchesType = type === 'All' || record.type === type;
    const matchesTab = record.type === tab;
    return matchesSearch && matchesType && matchesTab;
  }), [search, type, tab]);

  const exportHistory = () => {
    const headings = ['Record', 'Date', 'Service', 'Odometer', 'Provider', 'Cost', 'Status'];
    const csv = [
      headings.join(','),
      ...visibleRecords.map((record) => [record.id, record.date, record.service, record.odometer, record.provider, record.cost, record.status]
        .map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${vehicle.name.replaceAll(' ', '-')}-maintenance-history.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openRecord = (record) => {
    onViewRecord({
      ...record,
      vehicleName: vehicle.name,
      plate: vehicle.plate,
      invoice: '',
      workDescription: `${record.service} completed for ${vehicle.name}.`,
      parts: [],
    });
  };

  return (
    <div className="p-[24px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold text-[#334155]">Maintenance History</h2>
          <p className="mt-1 text-[12px] text-[#64748B]">Every service, repair and inspection for a vehicle.</p>
        </div>
        <button onClick={exportHistory} className="flex h-[38px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#334155]"><Download className="h-4 w-4" />Export</button>
      </div>

      <section className="mb-5 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[10px] border border-[#E2E8F0] bg-white p-3.5">
        <div className="flex h-[60px] w-[96px] items-center justify-center rounded-[8px] bg-[#EFF6FF] text-[#93C5FD]"><Car className="h-8 w-8" /></div>
        <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)} className="h-[40px] min-w-[250px] rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#334155]">
          {vehicles.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} · {entry.plate}</option>)}
        </select>
        <Summary label="Odometer" value={vehicle?.odometer || '86,420 km'} />
        <Summary label="Services" value="14" />
        <Summary label="Total spent" value="LKR 412,500" />
        <Summary label="Next service" value={vehicle?.nextService || '90,000 km'} />
      </section>

      <div className="mb-2 flex flex-wrap items-center gap-2.5">
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search records..." className="h-[38px] min-w-[220px] flex-1 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] outline-none focus:border-[#2563EB]" />
        <select value={type} onChange={(event) => setType(event.target.value)} className="h-[38px] rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#334155]"><option value="All">Type: All</option><option>Services</option><option>Inspections</option><option>Damage</option></select>
        <button type="button" className="flex h-[38px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[11px] text-[#334155]"><CalendarDays className="h-3.5 w-3.5" />Oct 2025 – Dec 2026</button>
        <div className="ml-auto flex h-[38px] items-center rounded-[6px] border border-[#E2E8F0] bg-white p-1">
          {['Services', 'Inspections', 'Damage'].map((name) => <button key={name} onClick={() => setTab(name)} className={`h-[30px] rounded-[5px] px-3 text-[11px] ${tab === name ? 'bg-[#DBEAFE] text-[#2563EB]' : 'text-[#64748B]'}`}>{name}</button>)}
        </div>
      </div>

      <section className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] border-collapse text-left">
            <thead>
              <tr className="h-[42px] bg-[#F1F5F9] text-[11px] text-[#64748B]">
                {['Record', 'Date', 'Service', 'Odometer', 'Provider', 'Cost', 'Status', 'Action'].map((heading) => <th key={heading} className="px-4 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {visibleRecords.map((record) => (
                <tr key={record.id} className="h-[44px] border-t border-[#E2E8F0] text-[11px] text-[#334155]">
                  <td className="px-4">{record.id}</td>
                  <td className="px-4">{record.date}</td>
                  <td className="px-4 font-medium">{record.service}</td>
                  <td className="px-4">{record.odometer}</td>
                  <td className="px-4">{record.provider}</td>
                  <td className="px-4">{amount(record.cost)}</td>
                  <td className={`px-4 ${record.status === 'Completed' ? 'text-emerald-700' : 'text-amber-600'}`}>{record.status}</td>
                  <td className="px-4"><button onClick={() => openRecord(record)} className="text-[#2563EB] hover:underline">View</button></td>
                </tr>
              ))}
              {visibleRecords.length === 0 && <tr><td colSpan="8" className="p-8 text-center text-[12px] text-[#64748B]">No history records match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[11px] text-[#64748B]">
          <span>Showing 1–{visibleRecords.length} of 14 records</span>
          <div className="flex gap-3 text-[#2563EB]"><button>Previous</button><span>1</span><button>Next</button></div>
        </div>
      </section>
      <button onClick={onBack} className="mt-4 h-[36px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[11px] text-[#334155]">Back to maintenance</button>
    </div>
  );
}

function Summary({ label, value }) {
  return <div><div className="text-[10px] text-[#64748B]">{label}</div><div className="mt-0.5 whitespace-nowrap text-[14px] font-semibold text-[#1E293B]">{value}</div></div>;
}
