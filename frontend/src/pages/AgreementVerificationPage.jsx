import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileSignature,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

export default function AgreementVerificationPage({
  reservations = [],
  selectedReservationId,
  onToggleLicense,
  onSignAgreement,
}) {
  const activeBooking = useMemo(() => {
    if (!reservations.length) return null;
    return (
      reservations.find((r) => r.id === selectedReservationId) || reservations[0]
    );
  }, [reservations, selectedReservationId]);

  const [mileageCap, setMileageCap] = useState('1,000 km (250 km/day)');
  const [extraMileageRate, setExtraMileageRate] = useState('$0.45 per km');
  const [fuelPolicy, setFuelPolicy] = useState('Full-to-Full ($1.80/L shortfall)');
  const [lateFee, setLateFee] = useState('$25.00 per hour after grace');
  const [confirmed, setConfirmed] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [toast, setToast] = useState('');

  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  useEffect(() => {
    clearSignature();
  }, [activeBooking?.id]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    drawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0F172A';
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDraw = () => {
    drawingRef.current = false;
  };

  if (!activeBooking) {
    return (
      <div className="max-w-5xl mx-auto bg-white border border-[#E2E8F0] rounded-[10px] p-6 text-[13px] text-[#64748B]">
        No reservation available to create a rental agreement.
      </div>
    );
  }

  const customer = activeBooking.customer || {};
  const days = activeBooking.rentalDays || 4;
  const dailyRate = activeBooking.dailyRate || 85;
  const vehicleBase = days * dailyRate;
  const addOns = activeBooking.addOnsDetail || [
    { label: `Child Safety Seat (${days} days × $12.00)`, price: days * 12 },
    { label: `Full Collision Waiver (${days} days × $15.00)`, price: days * 15 },
  ];
  const rentalTotal = activeBooking.estimatedTotal ?? vehicleBase;
  const securityDeposit = 300;
  const agreementCode = `AGR-${String(activeBooking.id || '0845')
    .replace(/\D/g, '')
    .padStart(4, '0')
    .slice(-4)}`;

  const handleDownload = () => {
    const lines = [
      `RENTAL AGREEMENT #${agreementCode}`,
      `Linked to Reservation #${activeBooking.id}`,
      `Status: ${activeBooking.signed ? 'Signed' : 'Pending Signature'}`,
      `Lessee: ${customer.fullName || 'Kasun Perera'}`,
      `License: ${customer.licenseNumber || 'B4829104'}`,
      `Vehicle: ${activeBooking.vehicle || 'Toyota RAV4 Hybrid'} (${activeBooking.plate || 'WP CAB-4821'})`,
      `Pickup: ${activeBooking.pickupDate || 'Dec 10, 09:00 AM'} - ${activeBooking.pickupBranch || 'Colombo Airport Branch'}`,
      `Return: ${activeBooking.returnDate || 'Dec 14, 09:00 AM'} - ${activeBooking.returnBranch || 'Colombo Airport Branch'}`,
      `Rental Total: $${rentalTotal}.00`,
      `Refundable Security Deposit: $${securityDeposit}.00`,
      `Mileage Cap: ${mileageCap}`,
      `Extra Mileage: ${extraMileageRate}`,
      `Fuel Policy: ${fuelPolicy}`,
      `Late Return Fee: ${lateFee}`,
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AGR-${agreementCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setToast(`Downloaded agreement #${agreementCode}.`);
  };

  const handleSend = () => {
    setToast(`Agreement #${agreementCode} sent to ${customer.email || customer.fullName}.`);
  };

  const handleFinalize = () => {
    if (!confirmed) {
      setToast('Please confirm license verification and rental terms first.');
      return;
    }
    if (!hasSignature) {
      setToast('Please draw customer signature on the pad before finalizing.');
      return;
    }
    onSignAgreement?.(activeBooking.id, customer.fullName || 'Customer');
    setToast(`Agreement #${agreementCode} signed and finalized.`);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[22px] font-semibold text-[#0F172A]">
              Rental Agreement #{agreementCode}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                activeBooking.signed
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {activeBooking.signed ? 'Signed' : 'Pending Signature'}
            </span>
          </div>
          <p className="text-[12px] text-[#64748B] mt-1">
            Linked to Reservation{' '}
            <span className="text-[#2563EB] font-medium">#{activeBooking.id}</span> · Created Dec 08, 2026 by Binodya S.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownload}
            className="h-[38px] px-3.5 rounded-[6px] bg-white border border-[#CBD5E1] text-[#334155] text-[13px] font-medium flex items-center gap-2 hover:bg-[#F8FAFC] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Agreement</span>
          </button>
          <button
            type="button"
            onClick={handleSend}
            className="h-[38px] px-4 rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Send to Customer</span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] rounded-[8px] px-4 py-2.5 text-[13px] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                Lessee &amp; Vehicle Details
              </h2>
              <button
                type="button"
                onClick={() => onToggleLicense?.(activeBooking.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium flex items-center gap-1.5 cursor-pointer ${
                  activeBooking.licenseVerified
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>
                  {activeBooking.licenseVerified ? 'ID & License Verified' : 'Verify ID & License'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-[12px]">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Customer (Lessee)
                </div>
                <div className="text-[14px] font-semibold text-[#0F172A]">
                  {customer.fullName || 'Kasun Perera'}
                </div>
                <div className="text-[#475569]">NIC: 941820415V</div>
                <div className="text-[#475569]">
                  License: #{customer.licenseNumber || 'B4829104'} (Exp.{' '}
                  {customer.licenseValidUntil || 'Aug 2029'})
                </div>
                <div className="text-[#475569]">{customer.phone || '+94 77 482 1904'}</div>
              </div>

              <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-[12px]">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Assigned Vehicle
                </div>
                <div className="text-[14px] font-semibold text-[#0F172A]">
                  {activeBooking.vehicle || 'Toyota RAV4 Hybrid'} (2025)
                </div>
                <div className="text-[#2563EB] font-medium">
                  Plate: {activeBooking.plate || 'WP CAB-4821'}
                </div>
                <div className="text-[#475569]">VIN: JTMRWRFY5ND091842</div>
                <div className="text-[#475569]">Odometer: 18,420 km · Fuel: 100%</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0] text-[12px]">
              <div>
                <div className="text-[#64748B]">Pickup Date &amp; Branch</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {activeBooking.pickupDate || 'Dec 10, 2026 · 09:00 AM'}
                </div>
                <div className="text-[#64748B]">
                  {activeBooking.pickupBranch || 'Colombo Airport Branch'}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Return Date &amp; Branch</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {activeBooking.returnDate || 'Dec 14, 2026 · 09:00 AM'}
                </div>
                <div className="text-[#64748B]">
                  {activeBooking.returnBranch || 'Colombo Airport Branch'}
                </div>
              </div>
              <div>
                <div className="text-[#64748B]">Rental Duration</div>
                <div className="font-semibold text-[#0F172A] mt-0.5">
                  {days} Days ({days * 24} Hours)
                </div>
                <div className="text-[#64748B]">Grace Period: 60 mins</div>
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-4">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Agreement Terms &amp; Limits
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
              <div>
                <label className="block text-[12px] font-medium text-[#64748B] mb-1">
                  Included Mileage Cap
                </label>
                <input
                  type="text"
                  value={mileageCap}
                  onChange={(e) => setMileageCap(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#64748B] mb-1">
                  Extra Mileage Rate
                </label>
                <input
                  type="text"
                  value={extraMileageRate}
                  onChange={(e) => setExtraMileageRate(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#64748B] mb-1">
                  Fuel Return Policy
                </label>
                <input
                  type="text"
                  value={fuelPolicy}
                  onChange={(e) => setFuelPolicy(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#64748B] mb-1">
                  Late Return Fee
                </label>
                <input
                  type="text"
                  value={lateFee}
                  onChange={(e) => setLateFee(e.target.value)}
                  className="w-full h-[40px] px-3 rounded-[6px] border border-[#CBD5E1]"
                />
              </div>
            </div>

            <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1.5 text-[12px] text-[#475569]">
              <div className="font-semibold text-[#0F172A]">Key Rental Clauses</div>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Only the verified lessee (#{customer.licenseNumber || 'B4829104'}) is authorized to operate the vehicle.
                </li>
                <li>
                  Full Collision Waiver covers accidental exterior damage subject to a $150 deductible.
                </li>
                <li>
                  Vehicle must be returned in clean condition with all keys, spare tire, and toolkit intact.
                </li>
              </ul>
            </div>
          </section>
        </div>

        <div className="space-y-5">
          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-3">
            <h2 className="text-[16px] font-semibold text-[#0F172A]">
              Charges &amp; Security Deposit
            </h2>

            <div className="space-y-2 text-[12px] border-b border-[#E2E8F0] pb-3">
              <div className="flex justify-between">
                <span className="text-[#475569]">
                  {activeBooking.vehicle || 'Toyota RAV4 Hybrid'} ({days} days × ${dailyRate}.00)
                </span>
                <span className="font-medium text-[#0F172A]">${vehicleBase}.00</span>
              </div>
              {addOns.map((a) => (
                <div key={a.label} className="flex justify-between">
                  <span className="text-[#475569]">{a.label}</span>
                  <span className="font-medium text-[#0F172A]">${a.price}.00</span>
                </div>
              ))}
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-[13px] font-semibold text-[#0F172A]">Rental Total</span>
              <span className="text-[20px] font-bold text-[#2563EB]">${rentalTotal}.00</span>
            </div>

            <div className="p-3 rounded-[8px] bg-[#EFF6FF] border border-blue-200 flex items-center justify-between">
              <div className="text-[11px] text-[#1D4ED8]">
                <div className="font-semibold">Refundable Security Deposit</div>
                <div>Hold until return inspection</div>
              </div>
              <div className="text-[16px] font-bold text-[#2563EB]">
                ${securityDeposit}.00
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">Customer Signature</h2>
              <button
                type="button"
                onClick={clearSignature}
                className="text-[12px] text-[#2563EB] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Pad</span>
              </button>
            </div>

            <div className="text-[12px] text-[#64748B]">Draw signature below</div>
            <div className="relative rounded-[8px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] overflow-hidden">
              <canvas
                ref={canvasRef}
                width={420}
                height={140}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={stopDraw}
                onMouseLeave={stopDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={stopDraw}
                className="w-full h-[140px] touch-none cursor-crosshair block"
              />
              {!hasSignature && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-[12px] text-[#94A3B8]">
                  Sign here with mouse or touch
                </div>
              )}
            </div>

            <label className="flex items-start gap-2.5 text-[12px] text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-0.5 accent-[#2563EB]"
              />
              <span>
                I confirm that the lessee&apos;s driving license has been verified and the customer agrees to all rental terms above.
              </span>
            </label>

            <button
              type="button"
              onClick={handleFinalize}
              className="w-full h-[42px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-medium flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileSignature className="w-4 h-4" />
              <span>Sign &amp; Finalize Agreement</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}