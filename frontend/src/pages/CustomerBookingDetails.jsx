import { useRef, useState } from 'react';

const DEFAULT_BOOKING = {
  bookingCode: 'RES-0845',
  driverName: 'Kasun Perera',
  nicOrPassport: '941820415V',
  mobile: '+94 77 482 1904',
  emergencyContact: '+94 71 209 3312',
  address: '42/B Temple Road, Nawala, Rajagiriya',
  licenseFile: 'DL_B4829104.jpg',
  idFile: 'NIC_941820415V.pdf',
  pickup: {
    dateTime: 'Dec 10, 2026 · 09:00 AM',
    branch: 'Colombo Airport Branch',
  },
  returnInfo: {
    dateTime: 'Dec 14, 2026 · 09:00 AM',
    branch: 'Colombo Airport Branch',
  },
  duration: '4 Days (96 Hours)',
};

export default function CustomerBookingDetails({
  initialData = DEFAULT_BOOKING,
  onBackToCart,
  onSaveDetails,
}) {
  const [form, setForm] = useState(initialData);
  const [showBanner, setShowBanner] = useState(true);
  const [showToast, setShowToast] = useState(true);
  const [savedMessage, setSavedMessage] = useState('');

  const licenseInputRef = useRef(null);
  const idInputRef = useRef(null);

  const handleFieldChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleFileReplace = (field) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setForm((prev) => ({ ...prev, [field]: file.name }));
    setShowBanner(true);
    setShowToast(true);
    setSavedMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveDetails?.(form);
    setShowToast(true);
    setSavedMessage(`Booking details saved for #${form.bookingCode}.`);
  };

  return (
    <div className="relative space-y-5">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#64748B]">
        Operations &gt; Reservations &gt;{' '}
        <span className="text-[#0F172A] font-medium">Customer Details &amp; Period</span>
      </div>

      {/* Inline Upload Banner */}
      {showBanner && (
        <div className="bg-[#DCFCE7]/70 border border-[#86EFAC] text-[#166534] rounded-[8px] px-4 py-3 flex items-center justify-between gap-3 text-[13px]">
          <div className="flex items-center gap-2.5">
            <span className="w-5 h-5 rounded-full bg-[#16A34A] text-[#FFFFFF] text-[11px] font-bold flex items-center justify-center shrink-0">
              ✓
            </span>
            <div>
              <div className="font-semibold">Driver ID &amp; License Documents Uploaded</div>
              <div className="text-[12px] text-[#15803D]">
                {form.idFile} and {form.licenseFile} are attached and ready for agent review.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            className="text-[#166534]/70 hover:text-[#166534] text-[14px] px-1"
            aria-label="Dismiss banner"
          >
            ✕
          </button>
        </div>
      )}

      {/* Floating Toast Notification */}
      {showToast && (
        <div className="fixed top-20 right-6 z-30 max-w-sm bg-[#FFFFFF] border border-[#E2E8F0] shadow-lg rounded-[10px] px-4 py-3 flex items-start gap-3">
          <span className="w-6 h-6 rounded-full bg-[#DCFCE7] text-[#16A34A] text-[12px] font-bold flex items-center justify-center shrink-0 mt-0.5">
            ✓
          </span>
          <div className="text-[12px] leading-snug flex-1">
            <div className="font-semibold text-[#0F172A]">Upload Confirmed</div>
            <div className="text-[#64748B] mt-0.5">
              Driver documents saved to booking #{form.bookingCode}.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowToast(false)}
            className="text-[#94A3B8] hover:text-[#334155] text-[13px]"
            aria-label="Close toast"
          >
            ✕
          </button>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h2 className="text-[20px] font-semibold text-[#0F172A]">
          Customer Booking Details &amp; Rental Period
        </h2>
        <p className="text-[13px] text-[#64748B]">
          Enter driver contact information, emergency contact, and exact pickup/return schedule.
        </p>
      </div>

      {savedMessage && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          {savedMessage}
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Left 2 Columns: Driver & Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-6 space-y-5"
        >
          <h3 className="text-[16px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Driver &amp; Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                Primary Driver Full Name
              </label>
              <input
                type="text"
                value={form.driverName}
                onChange={handleFieldChange('driverName')}
                className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                NIC / Passport Number
              </label>
              <input
                type="text"
                value={form.nicOrPassport}
                onChange={handleFieldChange('nicOrPassport')}
                className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                Mobile Number
              </label>
              <input
                type="tel"
                value={form.mobile}
                onChange={handleFieldChange('mobile')}
                className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
                Emergency Contact
              </label>
              <input
                type="tel"
                value={form.emergencyContact}
                onChange={handleFieldChange('emergencyContact')}
                className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#334155] mb-1.5">
              Residential Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={handleFieldChange('address')}
              className="w-full border border-[#CBD5E1] rounded-[6px] px-3 py-2 text-[14px] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {/* Identity & Driving License Uploads */}
          <div className="space-y-2.5 pt-1">
            <div className="text-[12px] font-medium text-[#334155]">
              Identity &amp; Driving License Uploads
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#0F172A] truncate">
                    {form.licenseFile}
                  </div>
                  <div className="text-[11px] font-medium text-[#16A34A]">Uploaded</div>
                </div>
                <button
                  type="button"
                  onClick={() => licenseInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-[6px] text-[12px] font-medium bg-[#FFFFFF] border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9] shrink-0"
                >
                  Replace
                </button>
                <input
                  ref={licenseInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileReplace('licenseFile')}
                  className="hidden"
                />
              </div>

              <div className="border border-[#E2E8F0] bg-[#F8FAFC] rounded-[8px] px-3.5 py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[#0F172A] truncate">
                    {form.idFile}
                  </div>
                  <div className="text-[11px] font-medium text-[#16A34A]">Uploaded</div>
                </div>
                <button
                  type="button"
                  onClick={() => idInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-[6px] text-[12px] font-medium bg-[#FFFFFF] border border-[#CBD5E1] text-[#334155] hover:bg-[#F1F5F9] shrink-0"
                >
                  Replace
                </button>
                <input
                  ref={idInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileReplace('idFile')}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => onBackToCart?.()}
              className="px-4 py-2 rounded-[6px] text-[13px] font-medium bg-[#FFFFFF] border border-[#CBD5E1] text-[#334155] hover:bg-[#F8FAFC]"
            >
              Back to Cart
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-[6px] text-[13px] font-medium bg-[#2563EB] text-[#FFFFFF] hover:bg-[#1D4ED8]"
            >
              Save Booking Details
            </button>
          </div>
        </form>

        {/* Right Column: Rental Period Summary */}
        <aside className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0F172A] border-b border-[#E2E8F0] pb-3">
            Rental Period Summary
          </h3>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 space-y-3.5 text-[13px]">
            <div>
              <div className="text-[11px] font-medium text-[#64748B]">Pickup</div>
              <div className="font-semibold text-[#0F172A] mt-0.5">{form.pickup.dateTime}</div>
              <div className="text-[12px] text-[#475569]">{form.pickup.branch}</div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-3">
              <div className="text-[11px] font-medium text-[#64748B]">Return</div>
              <div className="font-semibold text-[#0F172A] mt-0.5">{form.returnInfo.dateTime}</div>
              <div className="text-[12px] text-[#475569]">{form.returnInfo.branch}</div>
            </div>

            <div className="border-t border-[#E2E8F0] pt-3 flex items-center justify-between">
              <span className="text-[12px] text-[#64748B]">Duration</span>
              <span className="text-[12px] font-semibold text-[#2563EB]">{form.duration}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}