import { dateOf } from '../rentora/finance';
import { useState } from 'react';
import { FileText } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Field, Form } from '../rentora/UI';
import { initialVehicles } from '../data/vehiclesData';
import { initialPromotions, formatLKR } from '../data/financeData';

export default function BookingQuotation() {
  const { db, save, can } = useRental();
  const vehicles = db.vehicles || initialVehicles;
  const promotions = db.promotions || initialPromotions;

  const empty = {
    customer: '',
    cid: '',
    plate: '',
    startDate: '',
    endDate: '',
    promoCode: '',
    dailyRate: 0,
    deposit: 0,
  };
  const [draft, setDraft] = useState(empty);
  const [preview, setPreview] = useState(null);
  const handleChange = (name, value) =>
    setDraft((q) => ({ ...q, [name]: value }));
  const vehicle = vehicles.find((v) => v.plate === draft.plate);
  function onVehicleChange(e) {
    const v = vehicles.find((v) => v.plate === e.target.value);
    setDraft({
      ...draft,
      plate: v?.plate || '',
      dailyRate: v?.dailyRate || 0,
      deposit: v?.deposit || 0,
    });
  }
  const days =
    Math.max(
      0,
      (Date.parse(draft.endDate) - Date.parse(draft.startDate)) / 86400000,
    ) || 0;
  const subtotal = days * Number(draft.dailyRate);
  const promo = promotions.find(
    (p) =>
      p.code === draft.promoCode.trim().toUpperCase() &&
      p.status === 'Active' &&
      dateOf(p.startDate) <= dateOf(draft.startDate) &&
      dateOf(draft.startDate) <= dateOf(p.endDate) &&
      (!p.maxUses || p.uses < p.maxUses) &&
      subtotal >= Number(p.minSpend || 0),
  );
  const discount = promo
    ? Math.min(
        subtotal,
        Number(promo.maxDiscount || subtotal),
        promo.type === 'Percentage'
          ? (subtotal * Number(promo.value)) / 100
          : Number(promo.value),
      )
    : 0;
  const total = subtotal - discount;
  const quote = {
    ...draft,
    vehicle: vehicle?.name,
    branch: vehicle?.branch,
    days,
    subtotal,
    discount,
    total,
    tax: 0,
    grandTotal: total + Number(draft.deposit),
  };

  const saveQuote = () => {
    if (!vehicle || !days)
      return 'Select a vehicle and a return date after pickup.';
    if (draft.promoCode.trim() && !promo)
      return 'Promotion is invalid or unavailable for this rental.';
    const next = {
      id: 'Q-' + String(5001 + (db.quotes?.length || 0)),
      ...quote,
      status: 'Saved',
      date: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    const all = db.quotes ? [...db.quotes, next] : [next];
    if (!save({ quotes: all }, 'Finance', 'Quote created', next.id))
      return 'Could not save quotation.';
    setPreview(next);

    return null;
  };

  const printQuote = () => window.print();

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Booking Quotation
          </h1>
          <p className="text-[#53657c] mt-0.5">
            Generate a rental quotation with rates, discounts and deposit.
          </p>
        </div>
        <div className="r-push">
          {preview && (
            <Button onClick={printQuote}>
              <FileText size={16} strokeWidth={1.6} />
              Print quotation
            </Button>
          )}
          <Button
            onClick={() => {
              setPreview(null);
              setDraft(empty);
            }}
          >
            <FileText size={16} strokeWidth={1.6} />
            New quotation
          </Button>
        </div>
      </div>

      <div className="r-grid" style={{ gap: 24 }}>
        {/* Quotation form */}
        <div
          className="r-card"
          style={{ minHeight: 520, gridColumn: '1 / -1' }}
        >
          <Form
            onSave={saveQuote}
            submit="Save quotation"
            disabled={!can('Finance', 'Create')}
            cancel="/finance"
          >
            <div className="r-grid">
              <Field
                label="Customer name"
                name="customer"
                value={quote.customer}
                onChange={(e) => handleChange('customer', e.target.value)}
              />
              <Field
                label="Customer ID"
                name="cid"
                value={quote.cid}
                onChange={(e) => handleChange('cid', e.target.value)}
              />
              <Field
                label="Vehicle"
                name="plate"
                options={[
                  { label: 'Choose a vehicle', value: '' },
                  ...vehicles.map((v) => ({
                    label: v.name + ' · ' + v.plate,
                    value: v.plate,
                  })),
                ]}
                value={quote.plate}
                onChange={onVehicleChange}
              />
              <Field
                label="Pickup date"
                name="startDate"
                type="date"
                value={quote.startDate}
                onChange={(e) => {
                  handleChange('startDate', e.target.value);
                }}
              />
              <Field
                label="Return date"
                name="endDate"
                type="date"
                value={quote.endDate}
                onChange={(e) => {
                  handleChange('endDate', e.target.value);
                }}
              />
              <Field
                label="Rental days"
                name="days"
                type="number"
                value={quote.days}
                readOnly
              />
              <Field
                label="Daily rate (LKR)"
                name="dailyRate"
                min="1"
                type="number"
                value={quote.dailyRate}
                onChange={(e) => {
                  handleChange('dailyRate', e.target.value);
                }}
              />
              <Field
                label="Promo code"
                name="promoCode"
                required={false}
                value={quote.promoCode}
                onChange={(e) => {
                  handleChange('promoCode', e.target.value);
                }}
              />
              <Field
                label="Discount (LKR)"
                name="discount"
                type="number"
                value={quote.discount}
                readOnly
              />
              <Field
                label="Deposit (LKR)"
                name="deposit"
                min="0"
                type="number"
                value={quote.deposit}
                onChange={(e) => {
                  handleChange('deposit', e.target.value);
                }}
              />
              <Field
                label="Total (excl. deposit)"
                name="total"
                type="number"
                value={quote.total}
                readOnly
              />
              <Field
                label="Grand total (LKR)"
                name="grandTotal"
                type="number"
                value={quote.grandTotal}
                readOnly
                wide
              />
            </div>
          </Form>
        </div>

        {/* Quotation preview */}
        {preview && (
          <div
            className="r-card"
            style={{ minHeight: 520, gridColumn: '1 / -1' }}
          >
            <div
              className="r-row"
              style={{
                marginBottom: 16,
                gap: 12,
                borderBottom: '1px solid #dde5ef',
                paddingBottom: 12,
              }}
            >
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>
                Quotation preview
              </h2>
              <div className="r-push">
                <Button secondary onClick={() => setPreview(null)}>
                  Close preview
                </Button>
              </div>
            </div>
            <div className="r-grid">
              <div>
                <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>
                  Quotation no.
                </p>
                <strong>{preview.id}</strong>
                <p
                  style={{
                    fontSize: 13,
                    color: '#53657c',
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  Date
                </p>
                <strong>{preview.date}</strong>
                <p
                  style={{
                    fontSize: 13,
                    color: '#53657c',
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  Customer
                </p>
                <strong>{preview.customer}</strong> ({preview.cid})
              </div>
              <div>
                <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>
                  Vehicle
                </p>
                <strong>{preview.vehicle}</strong>
                <p
                  style={{
                    fontSize: 13,
                    color: '#53657c',
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  Plate
                </p>
                <strong>{preview.plate}</strong>
                <p
                  style={{
                    fontSize: 13,
                    color: '#53657c',
                    marginTop: 8,
                    marginBottom: 4,
                  }}
                >
                  Period
                </p>
                <strong>
                  {preview.startDate} → {preview.endDate}
                </strong>
              </div>
            </div>
            <div
              style={{
                marginTop: 16,
                borderTop: '1px solid #dde5ef',
                paddingTop: 12,
              }}
            >
              <div
                className="r-row"
                style={{ justifyContent: 'space-between', marginBottom: 6 }}
              >
                <span>Rental subtotal</span>
                <strong>{formatLKR(preview.subtotal)}</strong>
              </div>
              {preview.discount > 0 && (
                <div
                  className="r-row"
                  style={{
                    justifyContent: 'space-between',
                    marginBottom: 6,
                    color: '#0b7c5a',
                  }}
                >
                  <span>Promo discount</span>
                  <strong>- {formatLKR(preview.discount)}</strong>
                </div>
              )}
              <div
                className="r-row"
                style={{ justifyContent: 'space-between', marginBottom: 6 }}
              >
                <span>Refundable deposit</span>
                <strong>{formatLKR(preview.deposit)}</strong>
              </div>
              <div
                className="r-row"
                style={{
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#102139',
                  borderTop: '1px solid #dde5ef',
                  paddingTop: 8,
                }}
              >
                <span>Grand total</span>
                <strong>{formatLKR(preview.grandTotal)}</strong>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
