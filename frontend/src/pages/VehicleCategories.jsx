import { useState, useEffect } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { useRental } from '../rentora/context';

const initialCategories = [
  { name: 'Car', description: 'Hatchbacks and sedans for everyday travel', vehicles: 9, rate: 5000, status: 'Active' },
  { name: 'SUV', description: 'Spacious vehicles for families and long trips', vehicles: 4, rate: 15000, status: 'Active' },
  { name: 'Van', description: 'Passenger vans for groups up to 14', vehicles: 5, rate: 13000, status: 'Active' },
  { name: 'Motorcycle', description: 'Bikes for quick city travel', vehicles: 3, rate: 2500, status: 'Active' },
  { name: 'Scooter', description: 'Automatic scooters, easy to ride', vehicles: 3, rate: 2000, status: 'Active' },
  { name: 'Luxury', description: 'Premium sedans for special occasions', vehicles: 0, rate: 30000, status: 'Inactive' },
];

export default function VehicleCategories() {
  const { db, save } = useRental();
  const categories = (db.categories && db.categories.length > 0 ? db.categories : initialCategories).map((c) => ({
    ...c,
    rate: Number(c.rate ?? c.baseRate ?? 0),
    vehicles: c.vehicles ?? (db.vehicles ? db.vehicles.filter((v) => v.category === c.name).length : 0),
  }));

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingName, setEditingName] = useState(null);
  const [name, setName] = useState('');
  const [rate, setRate] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Active');

  useEffect(() => {
    if (!db.categories || db.categories.length === 0) {
      save({ categories: initialCategories }, 'Fleet', 'Categories initialized', 'Categories');
    }
  }, []);

  const visible = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(search.toLowerCase()) &&
      (statusFilter === 'All' || category.status === statusFilter),
  );

  const resetForm = () => {
    setEditingName(null);
    setName('');
    setRate('');
    setDescription('');
    setStatus('Active');
  };

  const startEdit = (category) => {
    setEditingName(category.name);
    setName(category.name);
    setRate(String(category.rate || ''));
    setDescription(category.description || '');
    setStatus(category.status || 'Active');
    document.querySelector('#category-name')?.focus();
  };

  const saveCategory = () => {
    if (!name.trim()) return;
    const updatedItem = {
      name: name.trim(),
      description: description.trim() || 'Custom vehicle category',
      vehicles: editingName
        ? categories.find((c) => c.name === editingName)?.vehicles || 0
        : 0,
      rate: Number(rate) || 0,
      baseRate: Number(rate) || 0,
      status,
    };

    const nextCategories = editingName
      ? categories.map((item) => (item.name === editingName ? updatedItem : item))
      : [...categories, updatedItem];

    save(
      { categories: nextCategories },
      'Fleet',
      editingName ? 'Category updated' : 'Category added',
      updatedItem.name,
    );
    resetForm();
  };

  const deleteCategory = (catName) => {
    const nextCategories = categories.filter((item) => item.name !== catName);
    save({ categories: nextCategories }, 'Fleet', 'Category deleted', catName);
    if (editingName === catName) resetForm();
  };

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <h2 className="text-[24px] font-semibold text-[#334155]">Vehicle Categories</h2>
        <p className="mt-0.5 text-[14px] text-[#334155]/75">Group vehicles so customers can filter and compare them.</p>
      </div>

      <div className="mb-5 overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#E2E8F0] p-4">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search categories..."
            className="h-[42px] w-[280px] rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] outline-none focus:border-[#2563EB]"
          />
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-[42px] rounded-[6px] border border-[#CBD5E1] px-4 text-[13px] text-[#334155] outline-none"
          >
            <option value="All">Status: All</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <button
            type="button"
            onClick={() => {
              resetForm();
              document.querySelector('#category-name')?.focus();
            }}
            className="ml-auto h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[14px] font-medium text-white"
          >
            Add category
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-[44px] border-b border-[#E2E8F0] bg-[#F1F5F9] text-[13px] text-[#334155]/80">
                <th className="px-4 font-medium">Category</th>
                <th className="px-4 font-medium">Description</th>
                <th className="px-4 font-medium">Vehicles</th>
                <th className="px-4 font-medium">Starting rate / day</th>
                <th className="px-4 font-medium">Status</th>
                <th className="px-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((category) => (
                <tr key={category.name} className="h-[52px] border-b border-[#E2E8F0] text-[13px] text-[#334155]">
                  <td className="px-4 font-medium">{category.name}</td>
                  <td className="px-4 text-[#334155]/75">{category.description}</td>
                  <td className="px-4">{category.vehicles}</td>
                  <td className="px-4 font-medium">LKR {category.rate.toLocaleString()}</td>
                  <td className="px-4">
                    <span className={`rounded-[6px] px-2.5 py-1 text-[12px] ${category.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-[#F1F5F9] text-[#64748B]'}`}>
                      {category.status}
                    </span>
                  </td>
                  <td className="px-4">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="text-[#2563EB]"
                        aria-label={`Edit ${category.name}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCategory(category.name)}
                        className="text-[#EF4444]"
                        aria-label={`Delete ${category.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[12px] text-[#334155]/75">
          <span>Showing 1-{visible.length} of {visible.length} categories</span>
          <div className="flex items-center gap-3 text-[#2563EB]">
            <button type="button">Previous</button>
            <span>1</span>
            <button type="button">Next</button>
          </div>
        </div>
      </div>

      <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-[20px]">
        <h3 className="text-[16px] font-medium text-[#334155]">
          {editingName ? `Edit category: ${editingName}` : 'Add category'}
        </h3>
        <p className="mt-1 text-[13px] text-[#334155]/70">New categories appear in the vehicle form and in customer search filters.</p>
        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
          <label className="text-[13px] font-medium text-[#334155]">Category name *
            <input id="category-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Pickup truck" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[14px] font-normal outline-none focus:border-[#2563EB]" />
          </label>
          <label className="text-[13px] font-medium text-[#334155]">Starting rate / day
            <div className="mt-1.5 flex h-[42px] rounded-[6px] border border-[#CBD5E1] overflow-hidden">
              <span className="flex items-center border-r border-[#CBD5E1] px-3 text-[12px] text-[#334155]/70">LKR</span>
              <input type="number" value={rate} onChange={(event) => setRate(event.target.value)} placeholder="0.00" className="min-w-0 flex-1 px-3 text-[14px] font-normal outline-none" />
            </div>
          </label>
          <label className="text-[13px] font-medium text-[#334155]">Status
            <select value={status} onChange={(event) => setStatus(event.target.value)} className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[14px] font-normal outline-none focus:border-[#2563EB]">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
        </div>
                <label className="mt-5 block text-[13px] font-medium text-[#334155]">Description
          <input value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Short description shown to customers" className="mt-1.5 h-[42px] w-full rounded-[6px] border border-[#CBD5E1] px-3 text-[14px] font-normal outline-none focus:border-[#2563EB]" />
        </label>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" onClick={resetForm} className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[14px] font-medium text-[#334155]">Cancel</button>
          <button type="button" onClick={saveCategory} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[14px] font-medium text-white">
            {editingName ? 'Update category' : 'Save category'}
          </button>
        </div>
      </div>
    </div>
  );
}

