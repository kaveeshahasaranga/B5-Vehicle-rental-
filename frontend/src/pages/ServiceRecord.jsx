import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, FileText, Plus, Trash2, Upload, X } from 'lucide-react';

const fieldClass = 'mt-1 h-[36px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 text-[11px] text-[#334155] outline-none focus:border-[#2563EB]';

const dateForInput = (value) => {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '2026-12-09';
  return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
};

export default function ServiceRecord({ record, onCancel, onSave }) {
  const [serviceDate, setServiceDate] = useState(() => dateForInput(record.date));
  const [odometer, setOdometer] = useState(record.odometer || '86,420');
  const [serviceType, setServiceType] = useState(record.service || 'Brake service');
  const [provider, setProvider] = useState(record.provider || 'AutoCare Colombo');
  const [invoiceNumber, setInvoiceNumber] = useState(record.invoice || 'AC-55821');
  const [workDescription, setWorkDescription] = useState(record.workDescription || '');
  const [parts, setParts] = useState(record.parts?.map((part) => ({ ...part })) || []);
  const [vehicleStatus, setVehicleStatus] = useState('Available');
  const [nextService, setNextService] = useState('96,420 km or 09 Jun 2027');
  const [invoiceFiles, setInvoiceFiles] = useState(record.invoice ? [{ name: `${record.invoice}.pdf`, size: '412 KB' }] : []);
  const fileInput = useRef(null);

  const totalParts = useMemo(() => parts.reduce((total, part) => total + Number(part.cost || 0), 0), [parts]);
  const labour = parts.filter((part) => part.name.toLowerCase() === 'labour').reduce((total, part) => total + Number(part.cost || 0), 0);
  const partsTotal = totalParts - labour;
  const estimate = 28000;
  const totalCost = totalParts;
  const overEstimate = estimate > 0 ? Math.round(((totalCost - estimate) / estimate) * 100) : 0;

  const save = (status) => {
    onSave({
      ...record,
      date: serviceDate,
      odometer,
      service: serviceType,
      provider,
      invoice: invoiceNumber,
      workDescription,
      parts,
      cost: totalCost,
      status,
      vehicleStatus,
      nextService,
    });
  };

  const updatePart = (index, field, value) => {
    setParts((current) => current.map((part, partIndex) => partIndex === index
      ? { ...part, [field]: field === 'cost' ? Number(value) : value }
      : part
    ));
  };

  const addPart = () => setParts((current) => [...current, { name: '', quantity: '1', cost: 0 }]);

  return (
    <div className="p-[20px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[10px] text-[#64748B]">Maintenance / {record.id}</div>
          <h2 className="mt-1 text-[20px] font-semibold text-[#334155]">Service Record</h2>
          <p className="mt-0.5 text-[11px] text-[#64748B]">Record the work done and close the maintenance job.</p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] text-amber-700">{record.status}</span>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(250px,0.9fr)]">
        <div className="space-y-4">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[12px] font-medium text-[#334155]">Work completed</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <label className="text-[9px] text-[#334155]">Vehicle
                <input readOnly value={`${record.vehicleName} · ${record.plate}`} className={`${fieldClass} bg-[#F8FAFC]`} />
              </label>
              <label className="text-[9px] text-[#334155]">Service date *
                <input type="date" value={serviceDate} onChange={(event) => setServiceDate(event.target.value)} className={fieldClass} />
              </label>
              <label className="text-[9px] text-[#334155]">Odometer at service *
                <input required value={odometer} onChange={(event) => setOdometer(event.target.value)} className={fieldClass} />
              </label>
              <label className="text-[9px] text-[#334155]">Service type *
                <select value={serviceType} onChange={(event) => setServiceType(event.target.value)} className={fieldClass}><option>Brake service</option><option>Oil & filter change</option><option>AC gas refill</option><option>Full service</option><option>Tyre rotation</option><option>{record.service}</option></select>
              </label>
              <label className="text-[9px] text-[#334155]">Service provider *
                <select value={provider} onChange={(event) => setProvider(event.target.value)} className={fieldClass}><option>AutoCare Colombo</option><option>AutoCare Galle</option><option>AutoCare Kandy</option><option>In-house workshop</option></select>
              </label>
              <label className="text-[9px] text-[#334155]">Invoice number
                <input value={invoiceNumber} onChange={(event) => setInvoiceNumber(event.target.value)} className={fieldClass} />
              </label>
            </div>
            <label className="mt-3 block text-[9px] text-[#334155]">Work description *
              <textarea required rows="3" value={workDescription} onChange={(event) => setWorkDescription(event.target.value)} className="mt-1 h-[64px] w-full resize-y rounded-[6px] border border-[#CBD5E1] px-2.5 py-2 text-[11px] text-[#334155] outline-none focus:border-[#2563EB]" />
            </label>
          </section>

          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[12px] font-medium text-[#334155]">Parts &amp; labour</h3>
              <button onClick={addPart} className="flex h-[30px] items-center gap-1 rounded-[5px] border border-[#CBD5E1] px-2.5 text-[10px] text-[#334155]"><Plus className="h-3 w-3" /> Add part</button>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[400px] border-collapse text-left">
                <thead><tr className="h-[32px] bg-[#F1F5F9] text-[9px] text-[#64748B]"><th className="px-3 font-medium">Part / work</th><th className="w-[75px] px-2 font-medium">Qty</th><th className="w-[110px] px-2 font-medium">Cost</th><th className="w-[32px]" /></tr></thead>
                <tbody>
                  {parts.map((part, index) => (
                    <tr key={`${part.name}-${index}`} className="h-[36px] border-b border-[#E2E8F0] text-[10px] text-[#334155]">
                      <td className="px-2"><input aria-label="Part or work name" value={part.name} onChange={(event) => updatePart(index, 'name', event.target.value)} className="w-full outline-none" /></td>
                      <td className="px-2"><input aria-label="Part quantity" value={part.quantity} onChange={(event) => updatePart(index, 'quantity', event.target.value)} className="w-full outline-none" /></td>
                      <td className="px-2"><span className="text-[#64748B]">LKR </span><input aria-label="Part cost" type="number" min="0" value={part.cost} onChange={(event) => updatePart(index, 'cost', event.target.value)} className="w-[64px] outline-none" /></td>
                      <td className="px-2">{part.name.toLowerCase() !== 'labour' && <button onClick={() => setParts((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${part.name}`} className="text-[#DC2626]"><Trash2 className="h-3 w-3" /></button>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[12px] font-medium text-[#334155]">Summary</h3>
            <div className="mt-3 space-y-3 text-[10px]">
              <SummaryLine label="Parts" value={`LKR ${partsTotal.toLocaleString()}`} />
              <SummaryLine label="Labour" value={`LKR ${labour.toLocaleString()}`} />
              <SummaryLine label="Estimated" value="LKR 28,000" muted />
              <div className="border-t border-[#E2E8F0] pt-3"><SummaryLine label="Total cost" value={`LKR ${totalCost.toLocaleString()}`} strong /></div>
            </div>
            {overEstimate > 0 && <div className="mt-3 flex items-center gap-2 rounded-[6px] border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-2 text-[9px] text-[#B45309]"><AlertTriangle className="h-3 w-3" />Total is {overEstimate}% above the estimate.</div>}
          </section>

          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[12px] font-medium text-[#334155]">Invoice &amp; photos</h3>
            {invoiceFiles.map((file) => (
              <div key={file.name} className="mt-3 flex items-center gap-2 rounded-[6px] border border-[#E2E8F0] px-2.5 py-2">
                <FileText className="h-4 w-4 text-red-600" />
                <span className="min-w-0 flex-1 truncate text-[10px] text-[#334155]">{file.name}<small className="block text-[8px] text-[#64748B]">{file.size}</small></span>
                <button onClick={() => setInvoiceFiles((current) => current.filter((entry) => entry.name !== file.name))} aria-label="Remove invoice file" className="text-[#64748B]"><X className="h-3 w-3" /></button>
              </div>
            ))}
            <input ref={fileInput} type="file" accept="image/*,.pdf" multiple className="hidden" onChange={(event) => setInvoiceFiles((current) => [...current, ...Array.from(event.target.files || []).map((file) => ({ name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB` }))])} />
            <button type="button" onClick={() => fileInput.current?.click()} className="mt-3 flex h-[68px] w-full flex-col items-center justify-center gap-1 rounded-[6px] border border-dashed border-[#93C5FD] bg-[#F8FAFC] text-[10px] text-[#2563EB]"><Upload className="h-4 w-4" />Drop files or browse</button>
          </section>

          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <h3 className="text-[12px] font-medium text-[#334155]">After service</h3>
            <label className="mt-3 block text-[9px] text-[#334155]">Set vehicle status to
              <select value={vehicleStatus} onChange={(event) => setVehicleStatus(event.target.value)} className={fieldClass}><option>Available</option><option>In maintenance</option><option>Inactive</option></select>
            </label>
            <label className="mt-3 block text-[9px] text-[#334155]">Next service due
              <input value={nextService} onChange={(event) => setNextService(event.target.value)} className={fieldClass} />
            </label>
          </section>
        </aside>
      </div>

      <div className="mt-4 flex justify-end gap-3">
        <button onClick={onCancel} className="h-[36px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[10px] text-[#334155]">Cancel</button>
        <button onClick={() => save('Draft')} className="h-[36px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[10px] text-[#334155]">Save draft</button>
        <button onClick={() => save('Completed')} className="flex h-[36px] items-center gap-1.5 rounded-[6px] bg-[#16A34A] px-4 text-[10px] font-medium text-white hover:bg-[#15803D]"><Check className="h-3.5 w-3.5" />Complete service</button>
      </div>
    </div>
  );
}

function SummaryLine({ label, value, muted = false, strong = false }) {
  return <div className={`flex justify-between ${muted ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}><span>{label}</span><span className={`${strong ? 'text-[12px] font-semibold text-[#1E293B]' : 'text-[#334155]'}`}>{value}</span></div>;
}
