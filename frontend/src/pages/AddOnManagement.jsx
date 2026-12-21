import { useMemo, useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useRental } from '../rentora/context';

const initialAddOns = [
  { id: '1', name: 'Child seat', description: 'For children 1–4 years', charged: 'Per day', price: 500, stock: 12, capacity: 15, applies: 'Car, SUV, Van', status: 'Active' },
  { id: '2', name: 'GPS navigator', description: 'Offline maps of Sri Lanka', charged: 'Per day', price: 400, stock: 8, capacity: 10, applies: 'Car, SUV, Van', status: 'Active' },
  { id: '3', name: 'Additional driver', description: 'Second licensed driver', charged: 'Per rental', price: 2000, stock: '', capacity: '', applies: 'All vehicles', status: 'Active' },
  { id: '4', name: 'Full insurance cover', description: 'Zero excess on damage', charged: 'Per day', price: 1500, stock: '', capacity: '', applies: 'All vehicles', status: 'Active' },
  { id: '5', name: 'Pocket Wi-Fi', description: 'Unlimited 4G data', charged: 'Per day', price: 600, stock: 0, capacity: 6, applies: 'All vehicles', status: 'Out of stock' },
  { id: '6', name: 'Roof rack', description: 'For luggage and surfboards', charged: 'Per rental', price: 1000, stock: 4, capacity: 4, applies: 'Car, SUV', status: 'Inactive' },
];

const blankAddOn = {
  name: '',
  description: '',
  charged: 'Per day',
  price: '',
  stock: '',
  applies: 'Car, SUV, Van',
  status: 'Active',
};

const controlClass = 'mt-1.5 h-[40px] w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[12px] font-normal text-[#334155] outline-none focus:border-[#2563EB]';

export default function AddOnManagement() {
  const { db, save } = useRental();
  const addOns = (db.addOns && db.addOns.length > 0 ? db.addOns : initialAddOns).map((a) => ({
    ...a,
    id: String(a.id),
    charged: a.charged || a.pricingType || 'Per day',
    price: Number(a.price ?? a.dailyPrice ?? 0),
    stock: a.stock ?? '',
    capacity: a.capacity ?? a.stock ?? '',
    applies: a.applies || a.category || 'All vehicles',
  }));

  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...blankAddOn });

  useEffect(() => {
    if (!db.addOns || db.addOns.length === 0) {
      save({ addOns: initialAddOns }, 'Fleet', 'Add-ons initialized', 'Add-ons');
    }
  }, []);

  const filteredAddOns = useMemo(
    () =>
      addOns.filter((addOn) =>
        `${addOn.name} ${addOn.description}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [addOns, search],
  );

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const editAddOn = (addOn) => {
    setEditingId(String(addOn.id));
    setForm({ ...addOn });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ ...blankAddOn });
  };

  const saveAddOn = (event) => {
    event.preventDefault();
    const saved = {
      ...form,
      price: Number(form.price) || 0,
      pricingType: form.charged,
      category: form.applies,
      stock: form.stock === '' ? '' : Number(form.stock),
      capacity: form.stock === '' ? '' : Number(form.stock),
    };

    const nextAddOns = editingId
      ? addOns.map((addOn) => (String(addOn.id) === editingId ? { ...saved, id: editingId } : addOn))
      : [...addOns, { ...saved, id: String(Date.now()) }];

    save(
      { addOns: nextAddOns },
      'Fleet',
      editingId ? 'Add-on updated' : 'Add-on created',
      saved.name,
    );
    resetForm();
  };

  const deleteAddOn = (id, name) => {
    const nextAddOns = addOns.filter((entry) => String(entry.id) !== String(id));
    save({ addOns: nextAddOns }, 'Fleet', 'Add-on deleted', name);
    if (editingId === String(id)) resetForm();
  };

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <h2 className="text-[24px] font-semibold text-[#334155]">Add-On Management</h2>
        <p className="mt-0.5 text-[14px] text-[#334155]/75">Extras that customers can add to a reservation.</p>
      </div>

      <section className="mb-5 overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search add-ons..." className="h-[40px] w-[280px] rounded-[6px] border border-[#CBD5E1] px-3 text-[12px] outline-none focus:border-[#2563EB]" />
          <button type="button" className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[12px] text-[#334155]">Filter</button>
          <button type="button" onClick={resetForm} className="ml-auto h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[12px] font-medium text-white hover:bg-[#1D4ED8]">Add add-on</button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="h-[38px] border-y border-[#E2E8F0] bg-[#F1F5F9] text-[11px] text-[#64748B]">
                {['Add-on', 'Charged', 'Price', 'Available stock', 'Status', 'Actions'].map((column) => <th key={column} className="px-4 font-medium">{column}</th>)}
              </tr>
            </thead>
            <tbody>
              {filteredAddOns.map((addOn) => (
                <tr key={addOn.id} className="h-[39px] border-b border-[#E2E8F0] text-[11px] text-[#334155]">
                  <td className="px-4 py-1.5">
                    <div className="font-medium">{addOn.name}</div>
                    <div className="text-[10px] text-[#64748B]">{addOn.description}</div>
                  </td>
                  <td className="px-4">{addOn.charged}</td>
                  <td className="px-4">LKR {addOn.price.toLocaleString()}</td>
                  <td className="px-4">{addOn.stock === '' ? '—' : `${addOn.stock} / ${addOn.capacity}`}</td>
                  <td className={`px-4 ${addOn.status === 'Active' ? 'text-emerald-700' : addOn.status === 'Out of stock' ? 'text-red-600' : 'text-[#64748B]'}`}>{addOn.status}</td>
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => editAddOn(addOn)} aria-label={`Edit ${addOn.name}`} className="text-[#2563EB]"><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => deleteAddOn(addOn.id, addOn.name)} aria-label={`Delete ${addOn.name}`} className="text-[#DC2626]"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[10px] text-[#64748B]">
          <span>Showing 1–{filteredAddOns.length} of {addOns.length} add-ons</span>
          <div className="flex gap-3 text-[#2563EB]"><button type="button">Previous</button><span>1</span><button type="button">Next</button></div>
        </div>
      </section>

      <form onSubmit={saveAddOn} className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
        <h3 className="text-[14px] font-medium text-[#334155]">{editingId ? `Edit add-on: ${form.name}` : 'Add add-on'}</h3>
        <p className="mt-1 text-[11px] text-[#64748B]">Add-ons are offered in the “Add-ons” step of the booking flow.</p>
        <div className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="text-[11px] font-medium text-[#334155]">Add-on name *
            <input required value={form.name} onChange={(event) => updateForm('name', event.target.value)} className={controlClass} />
          </label>
          <label className="text-[11px] font-medium text-[#334155]">Charged *
            <select value={form.charged} onChange={(event) => updateForm('charged', event.target.value)} className={controlClass}><option>Per day</option><option>Per rental</option></select>
          </label>
          <label className="text-[11px] font-medium text-[#334155]">Price *
            <span className="mt-1.5 flex h-[40px] overflow-hidden rounded-[6px] border border-[#CBD5E1] focus-within:border-[#2563EB]"><span className="flex items-center border-r border-[#CBD5E1] px-2.5 text-[10px] text-[#64748B]">LKR</span><input required min="0" type="number" value={form.price} onChange={(event) => updateForm('price', event.target.value)} className="min-w-0 flex-1 px-3 text-[12px] outline-none" /></span>
          </label>
          <label className="text-[11px] font-medium text-[#334155]">Available stock
            <input min="0" type="number" value={form.stock} onChange={(event) => updateForm('stock', event.target.value)} className={controlClass} />
            <span className="mt-1 block text-[9px] font-normal text-[#64748B]">Leave blank for unlimited.</span>
          </label>
          <label className="text-[11px] font-medium text-[#334155]">Applies to
            <select value={form.applies} onChange={(event) => updateForm('applies', event.target.value)} className={controlClass}><option>Car, SUV, Van</option><option>All vehicles</option><option>Car, SUV</option><option>Motorcycle, Scooter</option></select>
          </label>
          <label className="text-[11px] font-medium text-[#334155]">Status
            <select value={form.status} onChange={(event) => updateForm('status', event.target.value)} className={controlClass}><option>Active</option><option>Inactive</option><option>Out of stock</option></select>
          </label>
          <label className="text-[11px] font-medium text-[#334155] sm:col-span-2 lg:col-span-3">Description
            <input value={form.description} onChange={(event) => updateForm('description', event.target.value)} className={controlClass} />
          </label>
        </div>
        <div className="mt-4 flex justify-end gap-3">
          <button type="button" onClick={resetForm} className="h-[36px] rounded-[6px] border border-[#CBD5E1] px-4 text-[11px] text-[#334155]">Cancel</button>
          <button type="submit" className="h-[36px] rounded-[6px] bg-[#2563EB] px-4 text-[11px] font-medium text-white">Save add-on</button>
        </div>
      </form>
    </div>
  );
}
