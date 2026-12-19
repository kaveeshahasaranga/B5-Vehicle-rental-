import { useState } from 'react';
import { Plus, Tag, Search } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Field, Form, Modal, Confirm, Status } from '../rentora/UI';
import { initialPromotions, formatLKR } from '../data/financeData';

export default function DiscountPromotionManagement() {
  const { db, save, can } = useRental();
  const [promotions, setPromotions] = useState(
    db.promotions || initialPromotions,
  );
  const [search, setSearch] = useState('');

  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(null);
  const [openToggle, setOpenToggle] = useState(null);

  const createPromo = (values) => {
    const next = {
      id: 'PROMO-' + String(4000 + promotions.length + 1),
      code: values.code.toUpperCase(),
      type: values.type,
      value: Number(values.value),
      minSpend: Number(values.minSpend || 0),
      maxDiscount: Number(values.maxDiscount || 0),
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
      uses: 0,
      maxUses: Number(values.maxUses || 0),
      description: values.description || '',
    };
    const updated = [next, ...promotions];
    setPromotions(updated);
    save({ promotions: updated }, 'Finance', 'Promotion created', next.id);
    setOpenCreate(false);
    return null;
  };

  const updatePromo = (target, values) => {
    const updated = promotions.map((p) =>
      p.id === target.id
        ? {
            ...target,
            code: values.code.toUpperCase(),
            type: values.type,
            value: Number(values.value),
            minSpend: Number(values.minSpend || 0),
            maxDiscount: Number(values.maxDiscount || 0),
            startDate: values.startDate,
            endDate: values.endDate,
            status: values.status,
            maxUses: Number(values.maxUses || 0),
            description: values.description || '',
          }
        : p,
    );
    setPromotions(updated);
    save({ promotions: updated }, 'Finance', 'Promotion updated', target.id);
    setOpenEdit(null);
    return null;
  };

  const togglePromo = (target) => {
    const updated = promotions.map((p) =>
      p.id === target.id
        ? { ...p, status: p.status === 'Active' ? 'Paused' : 'Active' }
        : p,
    );
    setPromotions(updated);
    save(
      { promotions: updated },
      'Finance',
      'Promotion status changed',
      target.id,
    );
    setOpenToggle(null);
    return null;
  };

  const filtered = promotions.filter((p) =>
    (p.code + ' ' + p.type + ' ' + p.description)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Discount & Promotion Management
          </h1>
          <p className="text-[#53657c] mt-0.5">
            Create and manage promotional codes and discounts.
          </p>
        </div>
        {can('Finance', 'Create') && (
          <Button onClick={() => setOpenCreate(true)}>
            <Plus size={16} strokeWidth={1.6} />
            Add promotion
          </Button>
        )}
      </div>

      <div className="r-card" style={{ minHeight: 400 }}>
        <div className="r-tools" style={{ marginBottom: 12 }}>
          <div className="rt-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by code, type or description…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min spend</th>
                <th>Max discount</th>
                <th>Valid from</th>
                <th>Valid to</th>
                <th>Uses</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium">{p.code}</td>
                    <td>{p.type}</td>
                    <td>
                      {p.type === 'Percentage'
                        ? p.value + '%'
                        : formatLKR(p.value)}
                    </td>
                    <td>{formatLKR(p.minSpend)}</td>
                    <td>{formatLKR(p.maxDiscount)}</td>
                    <td>{p.startDate}</td>
                    <td>{p.endDate}</td>
                    <td>
                      {p.uses} / {p.maxUses || '∞'}
                    </td>
                    <td>
                      <Status>{p.status}</Status>
                    </td>
                    <td>
                      <div className="r-links" style={{ gap: 8 }}>
                        <Button
                          secondary
                          disabled={!can('Finance', 'Edit')}
                          onClick={() => setOpenEdit(p)}
                        >
                          Edit
                        </Button>
                        <Button
                          secondary
                          disabled={!can('Finance', 'Edit')}
                          onClick={() => setOpenToggle(p)}
                        >
                          {p.status === 'Active' ? 'Pause' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={10}>
                    <div className="rt-empty">
                      <Tag size={26} />
                      <span>
                        {search
                          ? 'No promotions match your filters.'
                          : 'No promotions yet.'}
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {openToggle && (
        <Confirm
          title="Change promotion status?"
          onConfirm={() => togglePromo(openToggle)}
          close={() => setOpenToggle(null)}
        >
          {openToggle.status === 'Active' ? 'Pause' : 'Activate'}{' '}
          {openToggle.code}?
        </Confirm>
      )}
      {openCreate && (
        <Modal title="Add Promotion" close={() => setOpenCreate(false)}>
          <Form
            onSave={createPromo}
            submit="Create promotion"
            cancel={() => setOpenCreate(false)}
          >
            <div className="r-grid">
              <Field
                label="Promo code"
                name="code"
                placeholder="e.g. WELCOME10"
              />
              <Field
                label="Discount type"
                name="type"
                options={['Percentage', 'Fixed']}
              />
              <Field label="Value" name="value" type="number" />
              <Field label="Min. spend (LKR)" name="minSpend" type="number" />
              <Field
                label="Max discount (LKR)"
                name="maxDiscount"
                type="number"
              />
              <Field label="Valid from" name="startDate" type="date" />
              <Field label="Valid to" name="endDate" type="date" />
              <Field
                label="Status"
                name="status"
                options={['Active', 'Paused', 'Expired']}
              />
              <Field label="Max uses" name="maxUses" type="number" />
              <Field
                label="Description"
                name="description"
                type="textarea"
                wide
              />
            </div>
          </Form>
        </Modal>
      )}

      {openEdit && (
        <Modal title="Edit Promotion" close={() => setOpenEdit(null)}>
          <Form
            defaultValues={openEdit}
            onSave={(values) => updatePromo(openEdit, values)}
            submit="Save changes"
            cancel={() => setOpenEdit(null)}
          >
            <div className="r-grid">
              <Field
                label="Promo code"
                name="code"
                defaultValue={openEdit.code}
              />
              <Field
                label="Discount type"
                name="type"
                defaultValue={openEdit.type}
                options={['Percentage', 'Fixed']}
              />
              <Field
                label="Value"
                name="value"
                type="number"
                defaultValue={openEdit.value}
              />
              <Field
                label="Min. spend (LKR)"
                name="minSpend"
                type="number"
                defaultValue={openEdit.minSpend}
              />
              <Field
                label="Max discount (LKR)"
                name="maxDiscount"
                type="number"
                defaultValue={openEdit.maxDiscount}
              />
              <Field
                label="Valid from"
                name="startDate"
                type="date"
                defaultValue={openEdit.startDate}
              />
              <Field
                label="Valid to"
                name="endDate"
                type="date"
                defaultValue={openEdit.endDate}
              />
              <Field
                label="Status"
                name="status"
                defaultValue={openEdit.status}
                options={['Active', 'Paused', 'Expired']}
              />
              <Field
                label="Max uses"
                name="maxUses"
                type="number"
                defaultValue={openEdit.maxUses}
              />
              <Field
                label="Description"
                name="description"
                type="textarea"
                defaultValue={openEdit.description}
                wide
              />
            </div>
          </Form>
        </Modal>
      )}
    </div>
  );
}
