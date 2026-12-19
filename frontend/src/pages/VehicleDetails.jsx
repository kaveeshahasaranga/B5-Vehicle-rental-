import VehicleImage from '../components/VehicleImage';
import { useState } from 'react';
import { Power, Pencil, ClipboardCheck } from 'lucide-react';

export default function VehicleDetails({ vehicle, onBack, onEdit, onManagePhotos, onDeactivate, onCondition }) {
  const [activePhoto, setActivePhoto] = useState(0);
  const photos = vehicle.photos || [];
  const [status, setStatus] = useState(vehicle.status);

  return (
    <div className="p-[24px]">
      {/* Breadcrumb + Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div>
          <div className="text-[13px] text-[#334155]/70 mb-1">
            <button onClick={onBack} className="text-[#2563EB] hover:underline">
              Vehicles
            </button>{' '}
            / {vehicle.id}
          </div>
          <h2 className="text-[24px] font-semibold text-[#334155]">
            {vehicle.name} {vehicle.year}
          </h2>
          <p className="text-[13px] text-[#334155]/75 mt-0.5">
            {vehicle.plate} · {vehicle.category} · {vehicle.branch} branch
          </p>
        </div>

        {/* Danger & Primary Buttons (Height: 40px, Radius: 6px, Padding: 16px) */}
        <div className="flex items-center gap-3">
          <button onClick={onCondition} className="h-[40px] px-[14px] rounded-[6px] border border-[#CBD5E1] bg-white text-[#334155] text-[13px] font-medium flex items-center gap-2 transition-colors hover:bg-[#F8FAFC]">
            <ClipboardCheck className="h-4 w-4 text-[#2563EB]" />
            Vehicle condition
          </button>
          {vehicle.status !== 'Inactive' && <button onClick={() => onDeactivate(vehicle)} className="h-[40px] px-[16px] rounded-[6px] bg-red-600 hover:bg-red-700 text-[#FFFFFF] text-[14px] font-medium flex items-center gap-2 transition-colors">
            <Power className="w-4 h-4" />
            Deactivate
          </button>}
          <button onClick={onEdit} className="h-[40px] px-[16px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[14px] font-medium flex items-center gap-2 transition-colors">
            <Pencil className="w-4 h-4" />
            Edit vehicle
          </button>
        </div>
      </div>

      {/* Top Grid: Photos (Left 2 cols) + Status (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Photos Card */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-[20px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-medium text-[#334155]">Photos</h3>
            <button onClick={onManagePhotos} className="text-[13px] font-medium text-[#2563EB] hover:underline">
              Manage photos
            </button>
          </div>

          <VehicleImage vehicle={vehicle} photo={photos[activePhoto]} fit className="mx-auto w-full max-w-[540px] rounded-xl" />
          {photos.length > 1 && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {photos.map((photo, index) => (
                <button key={photo.id} type="button" aria-pressed={index === activePhoto}
                  aria-label={'Show photo ' + (index + 1)} onClick={() => setActivePhoto(index)}
                  className="rounded-lg aria-pressed:ring-2 aria-pressed:ring-blue-600 aria-pressed:ring-offset-2">
                  <VehicleImage vehicle={vehicle} photo={photo} className="w-[75px] rounded-lg" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Status Card */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-[20px] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[16px] font-medium text-[#334155]">Status</h3>
              <span className="px-2.5 py-1 rounded-[6px] text-[12px] font-medium bg-emerald-50 text-emerald-700">
                {status}
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0] text-[14px]">
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Current location</span>
                <span className="font-medium text-[#334155]">{vehicle.branch} branch</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Next booking</span>
                <span className="font-medium text-[#334155]">{vehicle.nextBooking}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Odometer</span>
                <span className="font-medium text-[#334155]">{vehicle.odometer}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Next service</span>
                <span className="font-medium text-[#334155]">{vehicle.nextService}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Condition</span>
                <span className="font-medium text-emerald-600">{vehicle.condition}</span>
              </div>
            </div>
          </div>

          {/* Change Status Form Input (42px height, #CBD5E1 border, 6px radius) */}
          <div className="mt-4 pt-3 border-t border-[#E2E8F0]">
            <label className="block text-[13px] font-medium text-[#334155] mb-1.5">
              Change status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] text-[14px] text-[#334155] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="In maintenance">In maintenance</option>
              <option value="Reserved">Reserved</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Specifications (Left 2 cols) + Rental Rates (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Specifications Card */}
        <div className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-[20px]">
          <h3 className="text-[16px] font-medium text-[#334155] mb-4">Specifications</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 text-[14px]">
            <div className="divide-y divide-[#E2E8F0]">
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Make</span>
                <span className="font-medium text-[#334155]">{vehicle.make}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Model</span>
                <span className="font-medium text-[#334155]">{vehicle.model}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Year</span>
                <span className="font-medium text-[#334155]">{vehicle.year}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Colour</span>
                <span className="font-medium text-[#334155]">{vehicle.colour}</span>
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Transmission</span>
                <span className="font-medium text-[#334155]">{vehicle.fullTransmission}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Fuel type</span>
                <span className="font-medium text-[#334155]">{vehicle.fuel}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Seats</span>
                <span className="font-medium text-[#334155]">{vehicle.seats}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-[#334155]/70">Luggage</span>
                <span className="font-medium text-[#334155]">{vehicle.luggage}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rental Rates Card */}
        <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-[20px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[16px] font-medium text-[#334155]">Rental rates</h3>
            <button className="text-[13px] font-medium text-[#2563EB] hover:underline">
              Edit rates
            </button>
          </div>

          <div className="divide-y divide-[#E2E8F0] text-[14px]">
            <div className="py-2.5 flex justify-between">
              <span className="text-[#334155]/70">Daily</span>
              <span className="font-medium text-[#334155]">
                LKR {vehicle.dailyRate.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#334155]/70">Weekly</span>
              <span className="font-medium text-[#334155]">
                LKR {vehicle.weeklyRate.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#334155]/70">Monthly</span>
              <span className="font-medium text-[#334155]">
                LKR {vehicle.monthlyRate.toLocaleString()}
              </span>
            </div>
            <div className="py-2.5 flex justify-between">
              <span className="text-[#334155]/70">Security deposit</span>
              <span className="font-medium text-[#334155]">
                LKR {vehicle.deposit.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
}