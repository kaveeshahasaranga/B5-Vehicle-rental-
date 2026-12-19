import { useRef, useState } from 'react';
import { Trash2, FileSignature } from 'lucide-react';
import { terms } from '../rentora/terms';
export default function AgreementVerificationPage({ booking, onSign }) {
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

  function handleFinalize() {
    if (!confirmed || !hasSignature)
      return setToast('Accept the terms and draw a signature to continue.');
    onSign(canvasRef.current.toDataURL('image/png'));
  }
  return (
    <div className="space-y-4">
      <div className="r-card p-5 space-y-2">
        <h2>Rental agreement · {booking.id}</h2>
        {terms.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {toast && <p role="alert">{toast}</p>}
      </div>
      <section className="bg-white border border-[#E2E8F0] rounded-[10px] p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-[#0F172A]">
            Customer Signature
          </h2>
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
            I confirm that the lessee&apos;s driving license has been verified
            and the customer agrees to all rental terms above.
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
  );
}
