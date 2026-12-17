import { useRef, useState } from 'react';
import { Car, Plus } from 'lucide-react';

const initialItems = [
  { name: 'Exterior body', note: 'Scratch on rear left door', condition: 'Fair' },
  { name: 'Windscreen & glass', note: 'No chips or cracks', condition: 'Good' },
  { name: 'Tyres', note: 'Tread depth 5 mm, pressure OK', condition: 'Good' },
  { name: 'Lights & indicators', note: 'All working', condition: 'Good' },
  { name: 'Brakes', note: 'Responsive', condition: 'Good' },
  { name: 'Interior & seats', note: 'Coffee stain, rear seat', condition: 'Fair' },
  { name: 'Rear bumper', note: 'Dent, approx. 6 cm', condition: 'Damaged' },
];

const conditionStyles = {
  Good: 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]',
  Fair: 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]',
  Damaged: 'border-[#FECACA] bg-[#FEE2E2] text-[#DC2626]',
};

export default function VehicleCondition({ vehicle, onCancel, onSave }) {
  const [inspectionType, setInspectionType] = useState('Check-in');
  const [items, setItems] = useState(initialItems);
  const [odometer, setOdometer] = useState(vehicle.odometer?.replace(' km', '') || '49,860');
  const [fuelLevel, setFuelLevel] = useState(3);
  const [overallCondition, setOverallCondition] = useState('Needs repair');
  const [charge, setCharge] = useState('15000');
  const [photos, setPhotos] = useState([]);
  const fileInput = useRef(null);

  const updateCondition = (index, condition) => {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, condition } : item));
  };

  const addPhotos = (files) => {
    setPhotos((current) => [...current, ...Array.from(files).map((file) => ({ name: file.name, url: URL.createObjectURL(file) }))]);
  };

  const save = () => {
    onSave({
      ...vehicle,
      odometer: `${Number(odometer.replace(/,/g, '')).toLocaleString()} km`,
      condition: overallCondition,
      inspection: { type: inspectionType, fuelLevel, charge: Number(charge), items, photos },
    });
  };

  return (
    <div className="p-[20px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[10px] text-[#64748B]">Vehicles / {vehicle.id} / Condition</div>
          <h2 className="mt-1 text-[20px] font-semibold text-[#334155]">Vehicle Condition</h2>
          <p className="mt-0.5 text-[11px] text-[#64748B]">Inspection report recorded at {inspectionType.toLowerCase()} · Booking B-1044</p>
        </div>
        <div className="flex rounded-[6px] border border-[#CBD5E1] bg-white p-1">
          {['Check-out', 'Check-in'].map((type) => <button key={type} onClick={() => setInspectionType(type)} className={`h-[30px] rounded-[5px] px-3 text-[11px] ${inspectionType === type ? 'bg-[#DBEAFE] text-[#2563EB]' : 'text-[#64748B]'}`}>{type}</button>)}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(270px,0.9fr)]">
        <div className="space-y-4">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[13px] font-medium text-[#334155]">Inspection checklist</h3>
            <p className="mt-1 text-[10px] text-[#64748B]">{vehicle.name} · {vehicle.plate} · Inspected by Amaya Silva, 09 Dec 2026 10:15</p>
            <div className="mt-3 divide-y divide-[#E2E8F0]">
              {items.map((item, index) => (
                <div key={item.name} className="grid grid-cols-[110px_minmax(100px,1fr)_auto] items-center gap-2 py-2 text-[10px]">
                  <span className="font-medium text-[#334155]">{item.name}</span>
                  <span className="truncate text-[#64748B]">{item.note}</span>
                  <div className="flex gap-1">
                    {['Good', 'Fair', 'Damaged'].map((condition) => (
                      <button key={condition} onClick={() => updateCondition(index, condition)} className={`h-[24px] rounded-[5px] border px-2 text-[9px] ${item.condition === condition ? conditionStyles[condition] : 'border-[#E2E8F0] bg-white text-[#64748B]'}`}>{condition}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[13px] font-medium text-[#334155]">Readings</h3>
            <div className="mt-3 grid grid-cols-1 items-end gap-4 md:grid-cols-[160px_minmax(160px,1fr)_160px]">
              <label className="text-[10px] font-medium text-[#334155]">Odometer *
                <input value={odometer} onChange={(event) => setOdometer(event.target.value)} className="mt-1.5 h-[36px] w-full rounded-[6px] border border-[#CBD5E1] px-2.5 text-[11px] outline-none focus:border-[#2563EB]" />
              </label>
              <div>
                <div className="text-[10px] font-medium text-[#334155]">Fuel level *</div>
                <div className="mt-2 flex items-center gap-2">
                  {[1, 2, 3, 4].map((level) => <button key={level} onClick={() => setFuelLevel(level)} aria-label={`Set fuel level to ${level} of 4`} className={`h-3.5 flex-1 rounded-[3px] ${fuelLevel >= level ? 'bg-[#2563EB]' : 'bg-[#E2E8F0]'}`} />)}
                  <span className="text-[10px] text-[#334155]">{fuelLevel}/4</span>
                </div>
              </div>
              <label className="text-[10px] font-medium text-[#334155]">Overall condition *
                <select value={overallCondition} onChange={(event) => setOverallCondition(event.target.value)} className={`mt-1.5 h-[36px] w-full rounded-[6px] border px-2.5 text-[11px] outline-none ${overallCondition === 'Needs repair' ? 'border-[#F87171] text-[#DC2626]' : 'border-[#CBD5E1] text-[#334155]'}`}><option>Good</option><option>Fair</option><option>Needs repair</option></select>
                {overallCondition === 'Needs repair' && <span className="mt-1 block text-[9px] text-[#DC2626]">Damage must be reviewed before the next rental.</span>}
              </label>
            </div>
          </section>
        </div>

        <aside className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium text-[#334155]">Damage report</h3>
            <span className="rounded-full bg-[#FEE2E2] px-2.5 py-1 text-[9px] text-[#DC2626]">1 new</span>
          </div>
          <div className="mt-3 flex h-[130px] items-center justify-center rounded-[7px] border border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="relative text-[#94A3B8]">
              <Car className="h-16 w-16" />
              <span className="absolute -left-1 top-8 flex h-4 w-4 items-center justify-center rounded-full bg-[#DC2626] text-[8px] font-semibold text-white">1</span>
              <span className="absolute right-4 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F59E0B] text-[8px] font-semibold text-white">2</span>
            </div>
          </div>
          <div className="mt-2 divide-y divide-[#E2E8F0]">
            <div className="flex items-center gap-2 py-2 text-[10px]"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FEE2E2] text-[8px] text-[#DC2626]">1</span><span className="flex-1"><strong className="block font-medium text-[#334155]">Rear bumper dent</strong><span className="text-[#64748B]">New · reported at check-in</span></span></div>
            <div className="flex items-center gap-2 py-2 text-[10px]"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FEF3C7] text-[8px] text-[#B45309]">2</span><span className="flex-1"><strong className="block font-medium text-[#334155]">Rear left door scratch</strong><span className="text-[#64748B]">Existing · since 14 Oct 2026</span></span></div>
          </div>

          <input ref={fileInput} type="file" accept="image/*" multiple className="hidden" onChange={(event) => addPhotos(event.target.files)} />
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[...photos, { name: 'Damage photo 1' }, { name: 'Damage photo 2' }].slice(0, 3).map((photo, index) => (
              photo.url
                ? <img key={`${photo.name}-${index}`} src={photo.url} alt={photo.name} className="h-[52px] w-full rounded-[6px] object-cover" />
                : <div key={`${photo.name}-${index}`} className="flex h-[52px] items-center justify-center rounded-[6px] bg-[#F1F5F9] text-[#94A3B8]"><Car className="h-5 w-5" /></div>
            ))}
            <button onClick={() => fileInput.current?.click()} aria-label="Add damage photo" className="flex h-[52px] items-center justify-center rounded-[6px] border border-dashed border-[#93C5FD] text-[#2563EB]"><Plus className="h-4 w-4" /></button>
          </div>

          <label className="mt-3 block text-[10px] font-medium text-[#334155]">Charge to customer
            <span className="mt-1.5 flex h-[36px] overflow-hidden rounded-[6px] border border-[#CBD5E1] focus-within:border-[#2563EB]"><span className="flex items-center border-r border-[#CBD5E1] px-2.5 text-[10px] text-[#64748B]">LKR</span><input type="number" min="0" value={charge} onChange={(event) => setCharge(event.target.value)} className="min-w-0 flex-1 px-3 text-[11px] outline-none" /></span>
            <span className="mt-1 block text-[9px] font-normal text-[#64748B]">Deducted from the LKR 25,000 deposit.</span>
          </label>
        </aside>
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <button onClick={onCancel} className="h-[36px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[10px] text-[#334155]">Cancel</button>
        <button onClick={save} className="h-[36px] rounded-[6px] bg-[#2563EB] px-4 text-[10px] font-medium text-white hover:bg-[#1D4ED8]">Save inspection</button>
      </div>
    </div>
  );
}
