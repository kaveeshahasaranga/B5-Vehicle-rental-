import { useState } from 'react';

const emptyVehicle = {
  make: '',
  model: '',
  year: '',
  plate: '',
  category: 'Car',
  branch: 'Colombo',
  fullTransmission: 'Automatic',
  fuel: 'Petrol',
  seats: 5,
  colour: '',
  odometer: '',
  chassis: '',
  description: '',
  available: true,
};

export default function VehicleForm({ vehicle, onCancel, onSave }) {
  const [form, setForm] = useState(() => {
    if (!vehicle) return emptyVehicle;
    return {
      make: vehicle.make || '',
      model: vehicle.model || '',
      year: vehicle.year || '',
      plate: vehicle.plate || '',
      category: vehicle.category || 'Car',
      branch: vehicle.branch || 'Colombo',
      fullTransmission: vehicle.fullTransmission || 'Automatic',
      fuel: vehicle.fuel || 'Petrol',
      seats: vehicle.seats || 5,
      colour: vehicle.colour || '',
      odometer: vehicle.odometer?.replace(' km', '') || '',
      chassis: vehicle.chassis || '',
      description: vehicle.description || '',
      available: vehicle.status !== 'Inactive',
    };
  });

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const fieldClass = 'h-[42px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[14px] text-[#334155] outline-none focus:border-[#2563EB]';

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <h2 className="text-[24px] font-semibold text-[#334155]">
          {vehicle ? 'Edit Vehicle' : 'Add Vehicle'}
        </h2>
        <p className="mt-0.5 text-[14px] text-[#334155]/75">
          {vehicle ? 'Update the vehicle information.' : 'Create or update a vehicle in the fleet.'}
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave({
            ...vehicle,
            ...form,
            name: `${form.make} ${form.model}`.trim(),
            year: Number(form.year),
            seats: Number(form.seats),
            odometer: `${form.odometer} km`,
            status: form.available ? (vehicle?.status === 'Inactive' ? 'Available' : vehicle?.status || 'Available') : 'Inactive',
            chassis: form.chassis,
          });
        }}
        className="rounded-[10px] border border-[#E2E8F0] bg-white"
      >
        <div className="p-[20px]">
          <h3 className="text-[16px] font-medium text-[#334155]">Vehicle information</h3>
          <p className="mt-1 text-[13px] text-[#334155]/70">Fields marked with * are required.</p>

          <div className="mt-5 grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-3">
            <label className="text-[13px] font-medium text-[#334155]">
              Make *
              <input className={`mt-1.5 ${fieldClass}`} value={form.make} onChange={(e) => update('make', e.target.value)} required />
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Model *
              <input className={`mt-1.5 ${fieldClass}`} value={form.model} onChange={(e) => update('model', e.target.value)} required />
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Year *
              <select className={`mt-1.5 ${fieldClass}`} value={form.year} onChange={(e) => update('year', e.target.value)} required>
                <option value="">Select year</option>
                {[2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018].map((year) => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </label>

            <label className="text-[13px] font-medium text-[#334155]">
              Plate number *
              <input
                className={`mt-1.5 ${fieldClass} ${form.plate && !/^[A-Z]{2,3}-?[0-9]{4}$/i.test(form.plate) ? '!border-[#EF4444]' : ''}`}
                value={form.plate}
                onChange={(e) => update('plate', e.target.value.toUpperCase())}
                required
              />
              {form.plate && !/^[A-Z]{2,3}-?[0-9]{4}$/i.test(form.plate) && (
                <span className="mt-1 block text-[12px] text-[#EF4444]">Plate number format should be ABC-1234.</span>
              )}
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Category *
              <select className={`mt-1.5 ${fieldClass}`} value={form.category} onChange={(e) => update('category', e.target.value)}>
                <option>Car</option><option>Van</option><option>SUV</option><option>Scooter</option><option>Motorcycle</option>
              </select>
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Branch *
              <select className={`mt-1.5 ${fieldClass}`} value={form.branch} onChange={(e) => update('branch', e.target.value)}>
                <option>Colombo</option><option>Kandy</option><option>Galle</option>
              </select>
            </label>

            <label className="text-[13px] font-medium text-[#334155]">
              Transmission
              <select className={`mt-1.5 ${fieldClass}`} value={form.fullTransmission} onChange={(e) => update('fullTransmission', e.target.value)}>
                <option>Automatic</option><option>Manual</option>
              </select>
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Fuel type
              <select className={`mt-1.5 ${fieldClass}`} value={form.fuel} onChange={(e) => update('fuel', e.target.value)}>
                <option>Petrol</option><option>Hybrid</option><option>Diesel</option><option>Electric</option>
              </select>
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Seats
              <input type="number" min="1" className={`mt-1.5 ${fieldClass}`} value={form.seats} onChange={(e) => update('seats', e.target.value)} />
            </label>

            <label className="text-[13px] font-medium text-[#334155]">
              Colour
              <input className={`mt-1.5 ${fieldClass}`} value={form.colour} onChange={(e) => update('colour', e.target.value)} />
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Odometer (km)
              <input type="number" min="0" className={`mt-1.5 ${fieldClass}`} value={form.odometer} onChange={(e) => update('odometer', e.target.value)} />
            </label>
            <label className="text-[13px] font-medium text-[#334155]">
              Chassis number
              <input
                className={`mt-1.5 ${fieldClass} ${form.chassis && form.chassis.length < 8 ? '!border-[#EF4444]' : form.chassis ? '!border-[#22C55E]' : ''}`}
                value={form.chassis}
                onChange={(e) => update('chassis', e.target.value.toUpperCase())}
              />
              {form.chassis && (
                <span className={`mt-1 block text-[12px] ${form.chassis.length < 8 ? 'text-[#EF4444]' : 'text-[#16A34A]'}`}>
                  {form.chassis.length < 8 ? 'Enter a valid chassis number.' : 'Chassis number is valid.'}
                </span>
              )}
            </label>

            <label className="text-[13px] font-medium text-[#334155] md:col-span-3">
              Description
              <textarea
                rows="4"
                className="mt-1.5 w-full resize-y rounded-[6px] border border-[#CBD5E1] bg-white px-3 py-2.5 text-[14px] text-[#334155] outline-none focus:border-[#2563EB]"
                value={form.description}
                onChange={(e) => update('description', e.target.value)}
              />
            </label>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3 text-[13px] text-[#334155]">
            <input
              type="checkbox"
              checked={form.available}
              onChange={(e) => update('available', e.target.checked)}
              className="sr-only"
            />
            <span className={`relative h-5 w-10 rounded-full transition-colors ${form.available ? 'bg-[#2563EB]' : 'bg-[#CBD5E1]'}`}>
              <span className={`absolute top-[2px] h-4 w-4 rounded-full bg-white transition-transform ${form.available ? 'left-[22px]' : 'left-[2px]'}`} />
            </span>
            Available for booking
            <span className="text-[#334155]/60">Customers can find and reserve this vehicle.</span>
          </label>
        </div>

        <div className="flex justify-end gap-3 border-t border-[#E2E8F0] px-[20px] py-4">
          <button type="button" onClick={onCancel} className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[14px] font-medium text-[#334155]">
            Cancel
          </button>
          <button type="submit" className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[14px] font-medium text-white hover:bg-[#1D4ED8]">
            Save vehicle
          </button>
        </div>
      </form>
    </div>
  );
}
