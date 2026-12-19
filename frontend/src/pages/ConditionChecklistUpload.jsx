import { useRef, useState } from 'react';

const DEFAULT_CHECKLIST = [
  { id: 'front-bumper', label: 'Front Bumper & Grille', checked: true },
  { id: 'rear-bumper', label: 'Rear Bumper & Tailgate', checked: true },
  { id: 'doors-panels', label: 'Left & Right Doors / Panels', checked: true },
  { id: 'windshield-wipers', label: 'Windshield, Windows & Wipers', checked: true },
  { id: 'tires-spare', label: 'Tires, Rims & Spare Wheel', checked: true },
  { id: 'interior-infotainment', label: 'Interior Upholstery & Infotainment', checked: true },
  { id: 'lights-signals', label: 'Headlights, Brake Lights & Indicators', checked: true },
  { id: 'mirrors-glass', label: 'Side Mirrors & Rearview Glass', checked: true },
  { id: 'fluids-battery', label: 'Engine Bay, Fluids & Battery', checked: true },
  { id: 'brakes-steering', label: 'Brakes, Suspension & Steering', checked: true },
];

const DEFAULT_SLOTS = [
  {
    id: 'front-left',
    title: 'Front & Left Angle',
    status: 'Uploaded',
    required: true,
    fileName: 'front_left_angle.jpg',
    mode: 'upload',
  },
  {
    id: 'rear-right',
    title: 'Rear & Right Angle',
    status: 'Uploaded',
    required: true,
    fileName: 'rear_right_angle.jpg',
    mode: 'upload',
  },
  {
    id: 'dashboard-odo',
    title: 'Dashboard & Odometer',
    status: 'Uploaded',
    required: true,
    fileName: 'dashboard_odometer.jpg',
    mode: 'upload',
  },
  {
    id: 'damage-closeup',
    title: 'Damage Close-Up',
    status: 'Optional',
    required: false,
    fileName: '',
    mode: 'camera',
  },
];

export default function ConditionChecklistUpload({
  initialChecklist = DEFAULT_CHECKLIST,
  initialSlots = DEFAULT_SLOTS,
  onSaveReport,
}) {
  const [checklist, setChecklist] = useState(initialChecklist);
  const [slots, setSlots] = useState(initialSlots);
  const [savedBanner, setSavedBanner] = useState('');
  const inputRefs = useRef({});

  const toggleItem = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
    setSavedBanner('');
  };

  const handleFileChange = (slotId) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSlots((prev) =>
      prev.map((slot) =>
        slot.id === slotId ? { ...slot, status: 'Uploaded', fileName: file.name } : slot
      )
    );
    setSavedBanner('');
  };

  const handleSaveReport = () => {
    const checkedCount = checklist.filter((i) => i.checked).length;
    const uploadedCount = slots.filter((s) => s.status === 'Uploaded').length;
    const payload = {
      checklist,
      checkedCount,
      totalChecklistItems: checklist.length,
      slots,
      uploadedCount,
      savedAt: new Date().toISOString(),
    };
    onSaveReport?.(payload);
    setSavedBanner(
      `Condition report saved (${checkedCount}/${checklist.length} checks passed, ${uploadedCount}/${slots.length} photos uploaded).`
    );
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#64748B]">
        Operations &gt;{' '}
        <span className="text-[#0F172A] font-medium">Condition Checklist &amp; Photos</span>
      </div>

      {/* Header + Save Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-[20px] font-semibold text-[#0F172A]">
            Vehicle Condition Checklist &amp; Photo Upload
          </h2>
          <p className="text-[13px] text-[#64748B]">
            Record exterior, interior, and mechanical condition items and upload timestamped inspection photos.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveReport}
          className="bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[13px] font-medium px-4 py-2 rounded-[8px] transition-colors shrink-0"
        >
          Save Condition Report
        </button>
      </div>

      {savedBanner && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          {savedBanner}
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: 10-Point Inspection Checklist */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0F172A]">
              10-Point Inspection Checklist
            </h3>
            <span className="text-[12px] font-medium text-[#64748B]">
              {checklist.filter((i) => i.checked).length}/{checklist.length} Checked
            </span>
          </div>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {checklist.map((item) => (
              <label
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC]/60 hover:bg-[#F8FAFC] cursor-pointer transition-colors"
              >
                <span className="text-[13px] font-medium text-[#0F172A]">{item.label}</span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggleItem(item.id)}
                  className="w-4 h-4 rounded-[4px] accent-[#2563EB] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </section>

        {/* Right: Inspection Photo Upload */}
        <section className="lg:col-span-6 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Inspection Photo Upload
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {slots.map((slot) => {
              const isUploaded = slot.status === 'Uploaded';
              return (
                <div key={slot.id}>
                  <button
                    type="button"
                    onClick={() => inputRefs.current[slot.id]?.click()}
                    className={`w-full h-32 rounded-[10px] border border-dashed px-4 py-3 flex flex-col items-center justify-center text-center transition-colors ${
                      isUploaded
                        ? 'border-[#CBD5E1] bg-[#F8FAFC]/60 hover:border-[#2563EB]'
                        : 'border-[#CBD5E1] bg-[#FFFFFF] hover:border-[#2563EB] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span
                      className={`text-[20px] leading-none mb-2 ${
                        isUploaded ? 'text-[#2563EB]' : 'text-[#475569]'
                      }`}
                    >
                      {slot.mode === 'camera' ? '📷' : '☁'}
                    </span>
                    <span className="text-[12px] font-semibold text-[#0F172A]">{slot.title}</span>
                    <span
                      className={`text-[11px] font-medium mt-1 ${
                        isUploaded ? 'text-[#16A34A]' : 'text-[#64748B]'
                      }`}
                    >
                      {slot.fileName ? `${slot.status} · ${slot.fileName}` : slot.status}
                    </span>
                  </button>

                  <input
                    ref={(el) => {
                      inputRefs.current[slot.id] = el;
                    }}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange(slot.id)}
                    className="hidden"
                  />
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}