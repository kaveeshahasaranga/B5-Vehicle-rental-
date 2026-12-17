import { useState } from 'react';

const vehicles = [
  { name: 'Toyota Aqua', plate: 'CBT-4521', status: 'Available', bookings: [] },
  { name: 'Honda Fit', plate: 'CBT-7783', status: 'Rented', bookings: [{ start: 1, span: 3, label: 'B-1044 · Nurial Perera' }] },
  { name: 'Suzuki Swift', plate: 'CAD-3310', status: 'Reserved', bookings: [{ start: 3, span: 3, label: 'B-1049' }] },
  { name: 'Toyota KDH Van', plate: 'PD-6610', status: 'Maintenance', bookings: [{ start: 0, span: 3, label: 'Brake service' }] },
  { name: 'Mitsubishi Outlander', plate: 'CBK-2045', status: 'Reserved', bookings: [{ start: 2, span: 4, label: 'B-1050' }] },
  { name: 'Bajaj Pulsar 150', plate: 'BEW-8807', status: 'Inactive', bookings: [] },
];

export default function AvailabilityStatus() {
  const [branch, setBranch] = useState('Colombo');
  const [category, setCategory] = useState('All');
  const [view, setView] = useState('Week');
  const [vehicle, setVehicle] = useState('Toyota KDH Van · PD-6610');
  const [newStatus, setNewStatus] = useState('Available');

  const statusStyle = {
    Available: 'bg-emerald-50 text-emerald-700',
    Rented: 'bg-[#2563EB] text-white',
    Reserved: 'bg-[#DBEAFE] text-[#2563EB]',
    Maintenance: 'bg-amber-50 text-amber-700',
    Inactive: 'bg-[#F1F5F9] text-[#94A3B8]',
  };

  return (
    <div className="p-[24px]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] font-semibold text-[#334155]">Availability &amp; Status</h2>
          <p className="mt-0.5 text-[14px] text-[#334155]/75">See which vehicles are free, booked or in the workshop.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex rounded-[6px] border border-[#CBD5E1] bg-white p-1 text-[12px]">
            {['Day', 'Week', 'Month'].map((item) => (
              <button key={item} onClick={() => setView(item)} className={`h-[32px] rounded-[5px] px-3 ${view === item ? 'bg-[#DBEAFE] text-[#2563EB]' : 'text-[#334155]/70'}`}>{item}</button>
            ))}
          </div>
          <div className="flex h-[40px] items-center rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px]">
            <button>‹</button><span className="mx-4 font-medium">07 – 13 Dec 2026</span><button>›</button>
          </div>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <select value={branch} onChange={(event) => setBranch(event.target.value)} className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px]">
          <option>Colombo</option><option>Kandy</option><option>Galle</option>
        </select>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px]">
          <option>All</option><option>Car</option><option>Van</option><option>SUV</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="grid grid-cols-[220px_repeat(7,minmax(100px,1fr))] overflow-x-auto border-b border-[#E2E8F0]">
          <div className="h-[54px] px-4 pt-5 text-[11px] text-[#334155]/70">Vehicle</div>
          {[
            ['Mon', '07 Dec'], ['Tue', '08 Dec'], ['Wed', '09 Dec'], ['Thu', '10 Dec'], ['Fri', '11 Dec'], ['Sat', '12 Dec'], ['Sun', '13 Dec'],
          ].map(([day, date]) => (
            <div key={date} className="h-[54px] border-l border-[#E2E8F0] px-3 pt-3 text-[11px]">
              <div className={day === 'Wed' ? 'text-[#2563EB]' : 'text-[#334155]'}>{day}</div>
              <div className={day === 'Wed' ? 'text-[#2563EB]' : 'text-[#334155]'}>{date}</div>
            </div>
          ))}
        </div>

        {vehicles.map((item) => (
          <div key={item.name} className="grid grid-cols-[220px_repeat(7,minmax(100px,1fr))] border-b border-[#E2E8F0] last:border-b-0">
            <div className="h-[62px] px-4 py-3">
              <div className="text-[12px] font-medium text-[#334155]">{item.name}</div>
              <div className="text-[10px] text-[#334155]/55">{item.plate}</div>
            </div>
            {[0, 1, 2, 3, 4, 5, 6].map((day) => {
              const booking = item.bookings.find((entry) => day >= entry.start && day < entry.start + entry.span);
              if (booking) {
                const spansLeft = day === booking.start;
                return spansLeft ? (
                  <div key={day} className="relative border-l border-[#E2E8F0] py-2" style={{ gridColumn: `span ${Math.min(booking.span, 7 - day)}` }}>
                    <div className={`mx-1 flex h-[38px] items-center rounded-[6px] px-3 text-[10px] ${item.status === 'Maintenance' ? 'bg-amber-50 text-amber-700' : 'bg-[#2563EB] text-white'}`}>
                      {booking.label}
                    </div>
                  </div>
                ) : null;
              }
              return (
                <div key={day} className="flex h-[62px] items-center border-l border-[#E2E8F0] px-2">
                  {item.status === 'Reserved' && day === 5 ? null : (
                    <span className={`w-full rounded-[6px] px-2 py-1 text-center text-[10px] ${item.status === 'Inactive' ? 'text-[#94A3B8]' : 'bg-emerald-50 text-emerald-700'}`}>
                      {item.status === 'Inactive' ? 'Inactive' : 'Available'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
          <h3 className="text-[16px] font-medium text-[#334155]">Update vehicle status</h3>
          <p className="mt-1 text-[12px] text-[#334155]/70">Status changes are recorded in the audit log.</p>
          <label className="mt-5 block text-[12px] font-medium text-[#334155]">Vehicle *
            <select value={vehicle} onChange={(event) => setVehicle(event.target.value)} className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]">
              {vehicles.map((item) => <option key={item.name}>{item.name} · {item.plate}</option>)}
            </select>
          </label>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="text-[12px] font-medium text-[#334155]">New status *
              <select value={newStatus} onChange={(event) => setNewStatus(event.target.value)} className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]">
                <option>Available</option><option>Rented</option><option>Reserved</option><option>Maintenance</option><option>Inactive</option>
              </select>
            </label>
            <label className="text-[12px] font-medium text-[#334155]">Effective from
              <input type="date" defaultValue="2026-12-10" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px]" />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <button className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[12px] text-[#334155]">Cancel</button>
            <button className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[12px] font-medium text-white">Update status</button>
          </div>
        </div>

        <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
          <h3 className="text-[16px] font-medium text-[#334155]">Fleet today</h3>
          <p className="mt-1 text-[12px] text-[#334155]/70">{branch} branch · 9 Dec 2026</p>
          <div className="mt-4 space-y-3">
            {[
              ['Available', 12, '50%', 'Available'], ['Rented', 7, '23%', 'Rented'], ['Reserved', 2, '8%', 'Reserved'],
              ['In maintenance', 2, '8%', 'Maintenance'], ['Inactive', 1, '4%', 'Inactive'],
            ].map((summary) => (
              <div key={summary[0]} className="grid grid-cols-[120px_1fr_40px] items-center gap-3 text-[12px] text-[#334155]/75">
                <span>{summary[0]}</span><div className="h-2 overflow-hidden rounded-full bg-[#F1F5F9]"><div className={`h-full ${statusStyle[summary[3]].split(' ')[0]} ${summary[3] === 'Rented' ? 'w-[23%]' : summary[3] === 'Available' ? 'w-[50%]' : 'w-[8%]'}`} /></div><span className="text-right">{summary[1]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
