import { useState } from 'react';
import { FileText, Plus, Pencil, Trash2 } from 'lucide-react';

const initialRates = [
  { category: 'Car', daily: 5000, weekly: 30000, monthly: 115000, deposit: 25000, extraKm: 40, freeKm: 150, status: 'Active' },
  { category: 'SUV', daily: 15000, weekly: 90000, monthly: 340000, deposit: 50000, extraKm: 60, freeKm: 150, status: 'Active' },
  { category: 'Van', daily: 13000, weekly: 78000, monthly: 300000, deposit: 40000, extraKm: 55, freeKm: 150, status: 'Active' },
  { category: 'Motorcycle', daily: 2500, weekly: 15000, monthly: 55000, deposit: 10000, extraKm: 15, freeKm: 150, status: 'Active' },
  { category: 'Scooter', daily: 2000, weekly: 12000, monthly: 45000, deposit: 10000, extraKm: 15, freeKm: 150, status: 'Active' },
];

const initialRules = [
  { name: 'Christmas & New Year', category: 'All categories', dates: '20 Dec – 05 Jan', adjustment: '+20%', state: 'Upcoming', style: 'bg-[#DBEAFE] text-[#2563EB]' },
  { name: 'Avurudu season', category: 'Car, Van', dates: '10 Apr – 18 Apr', adjustment: '+15%', state: 'Draft', style: 'bg-[#F1F5F9] text-[#64748B]' },
  { name: 'Weekday saver', category: 'Car', dates: 'Mon – Thu, ongoing', adjustment: '−10%', state: 'Active', style: 'bg-emerald-100 text-emerald-700' },
];

const money = (amount) => `LKR ${Number(amount).toLocaleString()}`;

export default function RentalRates({ onRatesChange }) {
  const [rates, setRates] = useState(initialRates);
  const [selectedCategory, setSelectedCategory] = useState('Car');
  const [form, setForm] = useState(initialRates[0]);
  const [rules, setRules] = useState(initialRules);
  const [historyOpen, setHistoryOpen] = useState(false);

  const selectRate = (rate) => {
    setSelectedCategory(rate.category);
    setForm({ ...rate });
  };

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const saveRate = () => {
    const updated = rates.some((rate) => rate.category === selectedCategory)
      ? rates.map((rate) => rate.category === selectedCategory ? { ...form, category: selectedCategory } : rate)
      : [...rates, { ...form, category: selectedCategory, status: 'Active' }];
    setRates(updated);
    onRatesChange(updated.find((rate) => rate.category === selectedCategory));
  };

  const addRule = () => {
    setRules((current) => [
      ...current,
      { name: 'New seasonal rule', category: 'All categories', dates: 'Set dates', adjustment: '+10%', state: 'Draft', style: 'bg-[#F1F5F9] text-[#64748B]' },
    ]);
  };

  return (
    <div className="p-[24px]">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[24px] font-semibold text-[#334155]">Rental Rates &amp; Pricing</h2>
          <p className="mt-0.5 text-[14px] text-[#334155]/75">Set base rates, deposits and seasonal adjustments for each category.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => setHistoryOpen(true)} className="flex h-[40px] items-center gap-2 rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[13px] font-medium text-[#334155]">
            <FileText className="h-4 w-4" /> Rate history
          </button>
          <button onClick={() => { setSelectedCategory(''); setForm({ daily: '', weekly: '', monthly: '', deposit: '', extraKm: 40, freeKm: 150 }); }} className="flex h-[40px] items-center gap-2 rounded-[6px] bg-[#2563EB] px-4 text-[13px] font-medium text-white hover:bg-[#1D4ED8]">
            <Plus className="h-4 w-4" /> Add rate
          </button>
        </div>
      </div>

      <section className="mb-5 overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="h-[44px] border-b border-[#E2E8F0] bg-[#F1F5F9] text-[12px] text-[#334155]/75">
                {['Category', 'Daily', 'Weekly', 'Monthly', 'Deposit', 'Extra km', 'Status', 'Actions'].map((heading) => <th key={heading} className="px-4 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {rates.map((rate) => (
                <tr key={rate.category} className={`h-[52px] border-b border-[#E2E8F0] text-[12px] text-[#334155] ${selectedCategory === rate.category ? 'bg-[#F8FAFC]' : ''}`}>
                  <td className="px-4 font-medium">{rate.category}</td>
                  <td className="px-4">{money(rate.daily)}</td>
                  <td className="px-4">{money(rate.weekly)}</td>
                  <td className="px-4">{money(rate.monthly)}</td>
                  <td className="px-4">{money(rate.deposit)}</td>
                  <td className="px-4">LKR {rate.extraKm}</td>
                  <td className="px-4 text-emerald-700">{rate.status}</td>
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <button onClick={() => selectRate(rate)} aria-label={`Edit ${rate.category} rates`} className="text-[#2563EB]"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => setRates((current) => current.filter((entry) => entry.category !== rate.category))} aria-label={`Delete ${rate.category} rates`} className="text-[#DC2626]"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[12px] text-[#334155]/65">
          <span>Rates include tax. Extra km is charged above 150 km / day.</span>
          <div className="flex items-center gap-3 text-[#2563EB]"><button>Previous</button><span>1</span><button>Next</button></div>
        </div>
      </section>

      <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
          <h3 className="text-[16px] font-medium text-[#334155]">{selectedCategory ? `Edit rate · ${selectedCategory}` : 'Add rate'}</h3>
          <p className="mt-1 text-[12px] text-[#334155]/70">Changes apply to new bookings from the effective date.</p>
          <div className="mt-5 grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
            <label className="text-[12px] font-medium text-[#334155]">Category *
              <select value={selectedCategory} onChange={(event) => {
                const nextCategory = event.target.value;
                const existing = rates.find((rate) => rate.category === nextCategory);
                setSelectedCategory(nextCategory);
                setForm(existing ? { ...existing } : { daily: '', weekly: '', monthly: '', deposit: '', extraKm: 40, freeKm: 150 });
              }} className="mt-1.5 h-[40px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[13px] outline-none focus:border-[#2563EB]">
                <option value="">Select category</option>
                {['Car', 'SUV', 'Van', 'Motorcycle', 'Scooter', 'Luxury'].map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            {[
              ['daily', 'Daily rate *'], ['weekly', 'Weekly rate'], ['monthly', 'Monthly rate'], ['deposit', 'Security deposit *'],
            ].map(([field, label]) => (
              <label key={field} className="text-[12px] font-medium text-[#334155]">{label}
                <div className="mt-1.5 flex h-[40px] overflow-hidden rounded-[6px] border border-[#CBD5E1] focus-within:border-[#2563EB]">
                  <span className="flex items-center border-r border-[#CBD5E1] px-3 text-[11px] text-[#64748B]">LKR</span>
                  <input type="number" min="0" value={form[field] ?? ''} onChange={(event) => updateForm(field, Number(event.target.value))} className="min-w-0 flex-1 px-3 text-[13px] outline-none" />
                </div>
              </label>
            ))}
            <label className="text-[12px] font-medium text-[#334155]">Extra km charge
              <div className="mt-1.5 flex h-[40px] overflow-hidden rounded-[6px] border border-[#CBD5E1] focus-within:border-[#2563EB]">
                <span className="flex items-center border-r border-[#CBD5E1] px-3 text-[11px] text-[#64748B]">LKR</span>
                <input type="number" min="0" value={form.extraKm ?? ''} onChange={(event) => updateForm('extraKm', Number(event.target.value))} className="min-w-0 flex-1 px-3 text-[13px] outline-none" />
              </div>
            </label>
            <label className="text-[12px] font-medium text-[#334155]">Free km per day
              <input type="number" min="0" value={form.freeKm ?? 150} onChange={(event) => updateForm('freeKm', Number(event.target.value))} className="mt-1.5 h-[40px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] outline-none focus:border-[#2563EB]" />
            </label>
            <label className="text-[12px] font-medium text-[#334155]">Effective from *
              <input type="date" defaultValue="2026-12-15" className="mt-1.5 h-[40px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] outline-none focus:border-[#2563EB]" />
            </label>
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={() => selectRate(rates.find((rate) => rate.category === selectedCategory) || rates[0])} className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[13px] font-medium text-[#334155]">Cancel</button>
            <button onClick={saveRate} disabled={!selectedCategory || !form.daily} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[13px] font-medium text-white hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50">Save rate</button>
          </div>
        </section>

        <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-[16px] font-medium text-[#334155]">Seasonal pricing</h3>
              <p className="mt-1 text-[12px] text-[#334155]/70">Adjust prices for holidays and quiet periods.</p>
            </div>
            <button onClick={addRule} className="flex h-[36px] shrink-0 items-center gap-1.5 rounded-[6px] border border-[#CBD5E1] px-3 text-[12px] text-[#334155]"><Plus className="h-3.5 w-3.5" /> Add rule</button>
          </div>
          <div className="mt-4 divide-y divide-[#E2E8F0]">
            {rules.map((rule, index) => (
              <div key={`${rule.name}-${index}`} className="flex items-center justify-between gap-3 py-4">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-[#334155]">{rule.name}</div>
                  <div className="mt-1 text-[11px] text-[#64748B]">{rule.category} · {rule.dates}</div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className={`text-[12px] font-semibold ${rule.adjustment.startsWith('−') ? 'text-emerald-600' : 'text-red-600'}`}>{rule.adjustment}</span>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] ${rule.style}`}>{rule.state}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setHistoryOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="rate-history-title" className="w-full max-w-[480px] rounded-[10px] border border-[#E2E8F0] bg-white p-5 shadow-xl">
            <h2 id="rate-history-title" className="text-[17px] font-semibold text-[#334155]">Rate history</h2>
            <p className="mt-1 text-[13px] text-[#64748B]">Recent rate updates and their effective dates.</p>
            <div className="mt-5 divide-y divide-[#E2E8F0] text-[13px]">
              <div className="flex justify-between py-3"><span>Car · Daily rate</span><span className="text-[#64748B]">LKR 5,000 · 15 Dec 2026</span></div>
              <div className="flex justify-between py-3"><span>SUV · Daily rate</span><span className="text-[#64748B]">LKR 15,000 · 01 Nov 2026</span></div>
              <div className="flex justify-between py-3"><span>Van · Daily rate</span><span className="text-[#64748B]">LKR 13,000 · 01 Oct 2026</span></div>
            </div>
            <div className="mt-5 flex justify-end"><button onClick={() => setHistoryOpen(false)} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[13px] font-medium text-white">Close</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
