import { useMemo, useState } from 'react';
import { Camera, CheckCircle2, KeyRound } from 'lucide-react';

const CHECKLIST_ITEMS = [
  'Exterior Body & Paint',
  'Windshield & Mirrors',
  'Tires & Spare Wheel',
  'Headlights & Indicators',
  'Interior Seats & A/C',
  'Toolkit, Jack & First Aid',
];

const PHOTO_SLOTS = [
  { id: 'front', label: 'Front View' },
  { id: 'rear', label: 'Rear View' },
  { id: 'odometer', label: 'Odometer' },
  { id: 'interior', label: 'Interior Cabin' },
];

export default function PickupReturnInspectionPage({
  reservations = [],
  selectedReservationId,
  onSaveInspection,
}) {
  const activeBooking = useMemo(() => {
    if (!reservations.length) return null;
    return (
      reservations.find((r) => r.id === selectedReservationId) || reservations[0]
    );
  }, [reservations, selectedReservationId]);

  const [mode, setMode] = useState('pickup');
  const [odometer, setOdometer] = useState('18420');
  const [fuelLevel, setFuelLevel] = useState('100% (Full Tank)');
  const [checkedItems, setCheckedItems] = useState(CHECKLIST_ITEMS);
  const [remarks, setRemarks] = useState(
    'Minor scuff on rear left bumper noted and photographed.'
  );
  const [photos, setPhotos] = useState({
    front: true,
    rear: true,
    odometer: true,
    interior: true,
  });
  const [toast, setToast] = useState('');

  if (!activeBooking) {
    return (
      <div className="max-w-5xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-6 text-[13px] text-[#64748B]">
        No reservation available for inspection.
      </div>
    );
  }

  const uploadedCount = PHOTO_SLOTS.filter((slot) => photos[slot.id]).length;

  const toggleChecklist = (item) => {
    setCheckedItems((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handlePhotoUpload = (slotId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotos((prev) => ({
      ...prev,
      [slotId]: URL.createObjectURL(file),
    }));
  };

  const handleComplete = () => {
    onSaveInspection?.(activeBooking.id, mode, {
      odometer: Number(odometer) || 0,
      fuel: fuelLevel,
      notes: remarks,
      checklistCount: checkedItems.length,
      photosUploaded: uploadedCount,
    });
    setToast(
      mode === 'pickup'
        ? `Pickup completed & keys released for #${activeBooking.id}.`
        : `Return inspection saved for #${activeBooking.id}.`
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] font-semibold text-[#0F172A]">
              {mode === 'pickup' ? 'Vehicle Pickup Inspection' : 'Vehicle Return Inspection'}
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
              In Progress
            </span>
          </div>
          <p className="text-[12px] text-[#64748B] mt-1">
            Booking{' '}
            <span className="text-[#2563EB] font-medium">#{activeBooking.id}</span> ·{' '}
            {activeBooking.vehicle || 'Toyota RAV4 Hybrid'} ({activeBooking.plate || 'WP CAB-4821'}) ·
            Customer: {activeBooking.customer?.fullName || 'Kasun Perera'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('pickup')}
            className={`h-[38px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer ${
              mode === 'pickup'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-blue-200'
                : 'bg-white text-[#334155] border border-[#CBD5E1]'
            }`}
          >
            Pickup
          </button>
          <button
            type="button"
            onClick={() => setMode('return')}
            className={`h-[38px] px-3 rounded-[6px] text-[12px] font-medium cursor-pointer ${
              mode === 'return'
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-blue-200'
                : 'bg-white text-[#334155] border border-[#CBD5E1]'
            }`}
          >
            Return
          </button>
          <button
            type="button"
            onClick={handleComplete}
            className="h-[38px] px-4 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>
              {mode === 'pickup' ? 'Complete Pickup & Release Keys' : 'Complete Return Inspection'}
            </span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-[8px] px-4 py-2.5 text-[13px] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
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
        <div className="lg:col-span-2 space-y-5">
          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Odometer &amp; Fuel Reading
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
                  {mode === 'pickup' ? 'Pickup Odometer (km)' : 'Return Odometer (km)'}
                </label>
                <input
                  type="number"
                  value={odometer}
                  onChange={(e) => setOdometer(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
                  Fuel Tank Level
                </label>
                <select
                  value={fuelLevel}
                  onChange={(e) => setFuelLevel(e.target.value)}
                  className="w-full h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-[14px]"
                >
                  <option value="100% (Full Tank)">100% (Full Tank)</option>
                  <option value="75% (3/4 Tank)">75% (3/4 Tank)</option>
                  <option value="50% (1/2 Tank)">50% (1/2 Tank)</option>
                  <option value="25% (1/4 Tank)">25% (1/4 Tank)</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Vehicle Condition Checklist
              </h2>
              <span className="text-[12px] text-[#64748B]">
                All items inspected with customer
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = checkedItems.includes(item);
                return (
                  <label
                    key={item}
                    className="flex items-center justify-between p-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] text-[13px] cursor-pointer"
                  >
                    <span className="font-medium text-[#0F172A]">{item}</span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleChecklist(item)}
                      className="w-4 h-4 accent-[#2563EB]"
                    />
                  </label>
                );
              })}
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#475569] mb-1.5">
                Pre-existing Scratches / Remarks
              </label>
              <textarea
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-3 rounded-[6px] border border-[#CBD5E1] text-[13px]"
              />
            </div>
          </section>
        </div>

        <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Pickup Condition Photos
            </h2>
            <span className="text-[12px] font-medium text-[#2563EB]">
              {uploadedCount} of {PHOTO_SLOTS.length} uploaded
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {PHOTO_SLOTS.map((slot) => {
              const value = photos[slot.id];
              const isCustomUrl = typeof value === 'string' && value.startsWith('blob:');
              return (
                <label
                  key={slot.id}
                  className="rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] p-3 flex flex-col items-center justify-center text-center min-h-[116px] cursor-pointer hover:border-[#2563EB] overflow-hidden relative"
                >
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoUpload(slot.id, e)}
                    className="hidden"
                  />
                  {isCustomUrl ? (
                    <img
                      src={value}
                      alt={slot.label}
                      className="w-full h-24 object-cover rounded"
                    />
                  ) : (
                    <>
                      <Camera className="w-5 h-5 text-[#2563EB] mb-1.5" />
                      <div className="text-[12px] font-medium text-[#0F172A]">
                        {slot.label}
                      </div>
                      <div className="text-[11px] font-medium text-emerald-600 mt-0.5">
                        {value ? 'Uploaded' : 'Upload'}
                      </div>
                    </>
                  )}
                </label>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}