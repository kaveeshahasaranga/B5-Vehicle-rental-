import { useState } from 'react';
import { FileText, Send, CreditCard } from 'lucide-react';
import { useRental } from '../rentora/context';
import {
  Button,
  Field,
  Form,
  Modal,
  Status,
} from '../rentora/UI';
import {
  initialVehicles,
} from '../data/vehiclesData';
import {
  initialPromotions,
  formatLKR,
} from '../data/financeData';

function calcDays(start, end) {
  if (!start || !end) return 0;
  const a = new Date(start + 'T12:00:00');
  const b = new Date(end + 'T12:00:00');
  return Math.max(0, Math.round((b - a) / 86400000)) || 1;
}

export default function BookingQuotation() {
  const { db, save, user, can } = useRental();
  const vehicles = db.vehicles || initialVehicles;
  const promotions = db.promotions || initialPromotions;

  const [quote, setQuote] = useState({
    customer: '',
    cid: '',
    vehicle: '',
    plate: '',
    branch: '',
    startDate: '',
    endDate: '',
    days: 0,
    dailyRate: 0,
    subtotal: 0,
    promoCode: '',
    discount: 0,
    tax: 0,
    total: 0,
    deposit: 0,
    grandTotal: 0,
    status: 'Draft',
  });

  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(null);

  const vehicleMap = {};
  vehicles.forEach((v) => {
    vehicleMap[v.name] = v;
  });

  const handleChange = (name, value) => {
    setQuote((q) => ({ ...q, [name]: value }));
  };

  const onVehicleChange = (e) => {
    const name = e.target.value;
    const v = vehicleMap[name];
    if (v) {
      setQuote((q) => ({
        ...q,
        vehicle: v.name,
        plate: v.plate,
        branch: v.branch,
        dailyRate: v.dailyRate,
        deposit: v.deposit,
      }));
      recalculate();
    }
  };

  const onDateChange = () => {
    setQuote((q) => ({
      ...q,
      days: calcDays(q.startDate, q.endDate),
    }));
    recalculate();
  };

  const recalculate = () => {
    const days = quote.days || 0;
    const dailyRate = Number(quote.dailyRate || 0);
    const subtotal = days * dailyRate;
    let discount = 0;
    if (quote.promoCode) {
      const promo = promotions.find((p) => p.code === quote.promoCode && p.status === 'Active');
      if (promo && subtotal >= Number(promo.minSpend || 0)) {
        if (promo.type === 'Percentage') {
          discount = Math.min((subtotal * Number(promo.value)) / 100, Number(promo.maxDiscount || 0));
        } else {
          discount = Math.min(Number(promo.value), Number(promo.maxDiscount || 0));
        }
      }
    }
    const total = subtotal - discount;
    const deposit = Number(quote.deposit || 0);
    const grandTotal = total + deposit;
    setQuote((q) => ({
      ...q,
      days,
      subtotal,
      discount,
      total,
      deposit,
      grandTotal,
    }));
  };

  const saveQuote = (values) => {
    const next = {
      id: 'Q-' + String(5000 + (db.quotes ? db.quotes.length : 0) + 1),
      ...values,
      days: quote.days,
      dailyRate: quote.dailyRate,
      subtotal: quote.subtotal,
      discount: quote.discount,
      tax: quote.tax,
      total: quote.total,
      deposit: quote.deposit,
      grandTotal: quote.grandTotal,
      status: 'Sent',
      date: new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    };
    const all = db.quotes ? [...db.quotes, next] : [next];
    save({ quotes: all }, 'Finance', 'Quote created', next.id);
    setPreview(next);
    setOpen(true);
    return null;
  };

  const printQuote = () => window.print();

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">Booking Quotation</h1>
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
          <Button onClick={() => setOpen(true)}>
            <FileText size={16} strokeWidth={1.6} />
            New quotation
          </Button>
        </div>
      </div>

      <div className="r-grid" style={{ gap: 24 }}>
        {/* Quotation form */}
        <div className="r-card" style={{ minHeight: 520, gridColumn: '1 / -1' }}>
          <Form onSave={saveQuote} submit="Save & send quotation" cancel>
            <div className="r-grid">
              <Field label="Customer name" name="customer" value={quote.customer} onChange={(e) => handleChange('customer', e.target.value)} />
              <Field label="Customer ID" name="cid" value={quote.cid} onChange={(e) => handleChange('cid', e.target.value)} />
              <Field label="Vehicle" name="vehicle" options={vehicles.map((v) => v.name)} value={quote.vehicle} onChange={onVehicleChange} />
              <Field label="Pickup date" name="startDate" type="date" value={quote.startDate} onChange={(e) => { handleChange('startDate', e.target.value); onDateChange(); }} />
              <Field label="Return date" name="endDate" type="date" value={quote.endDate} onChange={(e) => { handleChange('endDate', e.target.value); onDateChange(); }} />
              <Field label="Rental days" name="days" type="number" value={quote.days} readOnly />
              <Field label="Daily rate (LKR)" name="dailyRate" type="number" value={quote.dailyRate} onChange={(e) => { handleChange('dailyRate', e.target.value); recalculate(); }} />
              <Field label="Promo code" name="promoCode" value={quote.promoCode} onChange={(e) => { handleChange('promoCode', e.target.value); recalculate(); }} />
              <Field label="Discount (LKR)" name="discount" type="number" value={quote.discount} readOnly />
              <Field label="Deposit (LKR)" name="deposit" type="number" value={quote.deposit} onChange={(e) => { handleChange('deposit', e.target.value); recalculate(); }} />
              <Field label="Total (excl. deposit)" name="total" type="number" value={quote.total} readOnly />
              <Field label="Grand total (LKR)" name="grandTotal" type="number" value={quote.grandTotal} readOnly wide />
            </div>
          </Form>
        </div>

        {/* Quotation preview */}
        {preview && (
          <div className="r-card" style={{ minHeight: 520, gridColumn: '1 / -1' }}>
            <div className="r-row" style={{ marginBottom: 16, gap: 12, borderBottom: '1px solid #dde5ef', paddingBottom: 12 }}>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>Quotation preview</h2>
              <div className="r-push">
                <Button secondary onClick={() => setPreview(null)}>
                  <Send size={16} strokeWidth={1.6} />
                  Send to customer
                </Button>
              </div>
            </div>
            <div className="r-grid">
              <div>
                <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>Quotation no.</p>
                <strong>{preview.id}</strong>
                <p style={{ fontSize: 13, color: '#53657c', marginTop: 8, marginBottom: 4 }}>Date</p>
                <strong>{preview.date}</strong>
                <p style={{ fontSize: 13, color: '#53657c', marginTop: 8, marginBottom: 4 }}>Customer</p>
                <strong>{preview.customer}</strong> ({preview.cid})
              </div>
              <div>
                <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>Vehicle</p>
                <strong>{preview.vehicle}</strong>
                <p style={{ fontSize: 13, color: '#53657c', marginTop: 8, marginBottom: 4 }}>Plate</p>
                <strong>{preview.plate}</strong>
                <p style={{ fontSize: 13, color: '#53657c', marginTop: 8, marginBottom: 4 }}>Period</p>
                <strong>{preview.startDate} → {preview.endDate}</strong>
              </div>
            </div>
            <div style={{ marginTop: 16, borderTop: '1px solid #dde5ef', paddingTop: 12 }}>
              <div className="r-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Rental subtotal</span>
                <strong>{formatLKR(preview.subtotal)}</strong>
              </div>
              {preview.discount > 0 && (
                <div className="r-row" style={{ justifyContent: 'space-between', marginBottom: 6, color: '#0b7c5a' }}>
                  <span>Promo discount</span>
                  <strong>- {formatLKR(preview.discount)}</strong>
                </div>
              )}
              <div className="r-row" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                <span>Refundable deposit</span>
                <strong>{formatLKR(preview.deposit)}</strong>
              </div>
              <div className="r-row" style={{ justifyContent: 'space-between', marginBottom: 6, fontSize: 16, fontWeight: 600, color: '#102139', borderTop: '1px solid #dde5ef', paddingTop: 8 }}>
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
