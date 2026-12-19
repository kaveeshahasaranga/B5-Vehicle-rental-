import {today} from '../rentora/model';
import { useState } from 'react';
import { AlertTriangle, CalendarDays } from 'lucide-react';

const serviceOptions = ['Full service (50,000 km)', 'Brake service', 'Tyre rotation', 'Oil change', 'AC service', 'Other'];
const servicesForVehicle = [
  { day: '12', month: 'DEC', name: 'Full service', note: 'Draft · AutoCare Colombo', status: 'New' },
  { day: '18', month: 'FEB', name: 'Tyre rotation', note: 'Every 10,000 km', status: 'Scheduled' },
  { day: '15', month: 'JUN', name: 'Revenue licence renewal', note: 'Yearly', status: 'Scheduled' },
];

const inputClass = 'mt-1.5 h-[40px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] text-[#334155] outline-none focus:border-[#2563EB]';

export default function ScheduleMaintenance({ vehicles, onCancel, onSave }) {
  const [vehicleId, setVehicleId] = useState(vehicles.find((vehicle) => vehicle.name === 'Honda Fit')?.id || vehicles[0]?.id || '');
  const [serviceType, setServiceType] = useState(serviceOptions[0]);
  const [priority, setPriority] = useState('Normal');
  const [startDate, setStartDate] = useState(today);
  const [expectedReturn, setExpectedReturn] = useState(today);
  const [provider, setProvider] = useState('AutoCare Colombo');
  const [estimatedCost, setEstimatedCost] = useState('28000');
  const [odometer, setOdometer] = useState('49,860 km');
  const [assignedTo, setAssignedTo] = useState('Sahan Fernando');
  const [notes, setNotes] = useState('Check rear brake noise reported by customer on B-1031.');
  const [notifyStaff, setNotifyStaff] = useState(true);
  const [repeatService, setRepeatService] = useState(true);
  const vehicle = vehicles.find((entry) => entry.id === vehicleId) || vehicles[0];
  const hasBooking = vehicle?.nextBooking && vehicle.nextBooking !== 'None';

  const submit = (event) => {
    event.preventDefault();
    onSave({
      vehicle,
      serviceType,
      priority,
      startDate,
      expectedReturn,
      provider,
      estimatedCost: Number(estimatedCost),
      odometer,
      assignedTo,
      notes,
      notifyStaff,
      repeatService,
    });
  };

  return (
    <div className="p-[20px]">
      <div className="mb-4">
        <div className="text-[11px] text-[#64748B]">Maintenance / Schedule</div>
        <h2 className="mt-1 text-[20px] font-semibold text-[#334155]">Schedule Maintenance</h2>
        <p className="mt-0.5 text-[11px] text-[#64748B]">Plan a service and block the vehicle from bookings.</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(260px,0.9fr)]">
        <form onSubmit={submit} className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
          <h3 className="text-[13px] font-medium text-[#334155]">Service details</h3>
          <p className="mt-1 text-[10px] text-[#64748B]">The vehicle will be marked “In maintenance” for the selected dates.</p>

          <label className="mt-4 block text-[10px] font-medium text-[#334155]">Vehicle *
            <select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)} className={inputClass}>
              {vehicles.map((entry) => <option key={entry.id} value={entry.id}>{entry.name} · {entry.plate}</option>)}
            </select>
          </label>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-medium text-[#334155]">Service type *
              <select value={serviceType} onChange={(event) => setServiceType(event.target.value)} className={inputClass}>{serviceOptions.map((option) => <option key={option}>{option}</option>)}</select>
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Priority
              <select value={priority} onChange={(event) => setPriority(event.target.value)} className={inputClass}><option>Normal</option><option>High</option><option>Urgent</option></select>
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Start date *
              <span className="relative block"><input required type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} className={inputClass} /><CalendarDays className="pointer-events-none absolute right-3 top-4 h-3.5 w-3.5 text-[#64748B]" /></span>
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Expected return *
              <input required type="date" min={startDate} value={expectedReturn} onChange={(event) => setExpectedReturn(event.target.value)} className={inputClass} />
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Service provider *
              <select value={provider} onChange={(event) => setProvider(event.target.value)} className={inputClass}><option>AutoCare Colombo</option><option>AutoCare Kandy</option><option>AutoCare Galle</option><option>In-house workshop</option></select>
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Estimated cost
              <span className="mt-1.5 flex h-[40px] overflow-hidden rounded-[6px] border border-[#CBD5E1] focus-within:border-[#2563EB]"><span className="flex items-center border-r border-[#CBD5E1] px-2.5 text-[10px] text-[#64748B]">LKR</span><input type="number" min="0" value={estimatedCost} onChange={(event) => setEstimatedCost(event.target.value)} className="min-w-0 flex-1 px-3 text-[12px] outline-none" /></span>
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Current odometer
              <input value={odometer} onChange={(event) => setOdometer(event.target.value)} className={inputClass} />
            </label>
            <label className="text-[10px] font-medium text-[#334155]">Assigned to
              <select value={assignedTo} onChange={(event) => setAssignedTo(event.target.value)} className={inputClass}><option>Sahan Fernando</option><option>Kasun Perera</option><option>Workshop team</option></select>
            </label>
          </div>

          <label className="mt-3 block text-[10px] font-medium text-[#334155]">Notes
            <textarea rows="3" value={notes} onChange={(event) => setNotes(event.target.value)} className="mt-1.5 w-full resize-y rounded-[6px] border border-[#CBD5E1] px-3 py-2 text-[12px] text-[#334155] outline-none focus:border-[#2563EB]" />
          </label>

          <div className="mt-3 space-y-2 text-[10px] text-[#334155]">
            <label className="flex items-center gap-2"><input type="checkbox" checked={notifyStaff} onChange={(event) => setNotifyStaff(event.target.checked)} className="h-3.5 w-3.5 accent-[#2563EB]" />Notify assigned staff by email</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={repeatService} onChange={(event) => setRepeatService(event.target.checked)} className="h-3.5 w-3.5 accent-[#2563EB]" />Repeat every 10,000 km</label>
          </div>

          {hasBooking && (
            <div className="mt-3 flex gap-2 rounded-[6px] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5 text-[10px] leading-4 text-[#B45309]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{vehicle.name} has an upcoming reservation ({vehicle.nextBooking}). Move the booking to another vehicle before scheduling.</span>
            </div>
          )}

          <div className="mt-4 flex justify-end gap-3">
            <button type="button" onClick={onCancel} className="h-[36px] rounded-[6px] border border-[#CBD5E1] px-4 text-[11px] text-[#334155]">Cancel</button>
            <button type="submit" className="h-[36px] rounded-[6px] bg-[#2563EB] px-4 text-[11px] font-medium text-white hover:bg-[#1D4ED8]">Schedule service</button>
          </div>
        </form>

        <aside className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
          <h3 className="text-[13px] font-medium text-[#334155]">Scheduled for this vehicle</h3>
          <p className="mt-1 text-[10px] text-[#64748B]">{vehicle?.name} · {vehicle?.plate}</p>
          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {servicesForVehicle.map((service) => (
              <div key={service.name} className="flex items-center gap-3 py-2.5">
                <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-[6px] bg-[#EFF6FF] text-[#2563EB]"><strong className="text-[12px] leading-4">{service.day}</strong><small className="text-[8px]">{service.month}</small></span>
                <span className="min-w-0 flex-1"><span className="block text-[10px] font-medium text-[#334155]">{service.name}</span><span className="mt-0.5 block text-[9px] text-[#64748B]">{service.note}</span></span>
                <span className="text-[9px] text-[#2563EB]">{service.status}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-[6px] bg-[#F8FAFC] p-3 text-[9px] leading-4 text-[#64748B]">
            Last service<br /><strong className="font-medium text-[#334155]">40,000 km service · 14 Jun 2026</strong>
          </div>
        </aside>
      </div>
    </div>
  );
}
