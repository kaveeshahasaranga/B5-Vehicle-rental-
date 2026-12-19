import { useSearchParams } from 'react-router-dom';
import { today } from '../rentora/model';
import { useState } from 'react';
import { Search, FileText, CreditCard } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Field, Form, Modal, Status } from '../rentora/UI';
import {
  initialInvoices,
  initialPayments,
  formatLKR,
} from '../data/financeData';

export default function InvoiceManagement() {
  const { db, save, can } = useRental();
  const [params] = useSearchParams();
  const invoices = db.invoices || initialInvoices;
  const payments = db.payments || initialPayments;
  const [search, setSearch] = useState(params.get('booking') || '');
  const [statusFilter, setStatusFilter] = useState('');

  const [openRecord, setOpenRecord] = useState(null);
  const [openView, setOpenView] = useState(null);

  const recordPayment = (invoice, values) => {
    const amount = Number(values.amount);
    const current = invoices.find((i) => i.id === invoice.id);
    if (!current || !(amount > 0 && amount <= current.balance))
      return 'Enter a positive payment within the outstanding balance.';
    const next = {
      id: 'PAY-' + String(2000 + payments.length + 1),
      bookingId: invoice.bookingId,
      customer: invoice.customer,
      cid: invoice.cid,
      type: 'Balance',
      amount,
      status: 'Completed',
      method: values.method,
      date:
        values.date || new Date().toISOString().slice(0, 10).replace(/-/g, ' '),
      invoiceId: invoice.id,
      reference: values.reference || '',
    };
    const updatedPayments = [next, ...payments];

    const updated = invoices.map((i) => {
      if (i.id !== invoice.id) return i;
      const paid = Number(i.paid || 0) + amount;
      return {
        ...i,
        paid,
        balance: Number(i.total || 0) - paid,
        status: paid >= Number(i.total || 0) ? 'Paid' : 'Partial',
      };
    });
    if (
      !save(
        { invoices: updated, payments: updatedPayments },
        'Finance',
        'Payment recorded',
        invoice.id,
      )
    )
      return 'Could not save payment.';
    setOpenRecord(null);
    return null;
  };

  const filtered = invoices.filter(
    (i) =>
      (
        i.id +
        ' ' +
        i.bookingId +
        ' ' +
        i.customer +
        ' ' +
        i.vehicle +
        ' ' +
        i.status
      )
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!statusFilter || i.status === statusFilter),
  );

  const totalBalance = filtered
    .filter((i) => i.status !== 'Paid')
    .reduce((s, i) => s + Number(i.balance || 0), 0);

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Invoice Management
          </h1>
          <p className="text-[#53657c] mt-0.5">
            View, track and record payments against invoices.
          </p>
        </div>
        {can('Finance', 'Create') && can('Bookings', 'Manage') && (
          <Button secondary to="/bookings">
            <FileText size={16} strokeWidth={1.6} />
            Invoice a return
          </Button>
        )}
        <div className="r-push" style={{ fontWeight: 600, color: '#ac2335' }}>
          Outstanding: {formatLKR(totalBalance)}
        </div>
      </div>

      <div className="r-card" style={{ minHeight: 400 }}>
        <div className="r-tools" style={{ marginBottom: 12 }}>
          <div className="rt-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by invoice, customer or vehicle…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className=":is(input, select, textarea, .r-date)"
          >
            <option value="">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Unpaid">Unpaid</option>
          </select>
          <div className="r-push" />
        </div>

        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Due date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map((i) => (
                  <tr key={i.id}>
                    <td className="font-medium">{i.id}</td>
                    <td>{i.customer}</td>
                    <td>{i.vehicle}</td>
                    <td className="font-medium">{formatLKR(i.total)}</td>
                    <td className="font-medium">{formatLKR(i.paid)}</td>
                    <td
                      className="font-medium"
                      style={{
                        color: i.status === 'Paid' ? '#096849' : '#ac2335',
                      }}
                    >
                      {formatLKR(i.balance)}
                    </td>
                    <td>{i.dueDate}</td>
                    <td>
                      <Status>{i.status}</Status>
                    </td>
                    <td>
                      <div className="r-links" style={{ gap: 8 }}>
                        <Button secondary onClick={() => setOpenView(i)}>
                          View
                        </Button>
                        {i.status !== 'Paid' && can('Finance', 'Create') && (
                          <Button secondary onClick={() => setOpenRecord(i)}>
                            <CreditCard size={14} strokeWidth={1.6} />
                            Record payment
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9}>
                    <div className="rt-empty">
                      <span style={{ fontSize: 26 }}>🧾</span>
                      {search || statusFilter
                        ? 'No invoices match your filters.'
                        : 'No invoices yet.'}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record payment modal */}
      {openRecord && (
        <Modal title="Record Payment" close={() => setOpenRecord(null)}>
          <p style={{ marginBottom: 14 }}>
            Invoice: <strong>{openRecord.id}</strong> · {openRecord.customer} ·
            Total: <strong>{formatLKR(openRecord.total)}</strong> · Remaining:{' '}
            <strong style={{ color: '#ac2335' }}>
              {formatLKR(openRecord.balance)}
            </strong>
          </p>
          <Form
            onSave={(values) => recordPayment(openRecord, values)}
            submit="Record payment"
            cancel={() => setOpenRecord(null)}
          >
            <div className="r-grid">
              <Field
                label="Amount (LKR)"
                name="amount"
                min="1"
                max={openRecord.balance}
                defaultValue={openRecord.balance}
                type="number"
              />
              <Field
                label="Method"
                name="method"
                options={['Cash', 'Card', 'Bank Transfer']}
              />
              <Field
                label="Date"
                name="date"
                defaultValue={today()}
                type="date"
              />
              <Field
                label="Reference"
                name="reference"
                required={false}
                placeholder="Optional"
              />
            </div>
          </Form>
        </Modal>
      )}

      {/* View invoice modal */}
      {openView && (
        <Modal title={'Invoice ' + openView.id} close={() => setOpenView(null)}>
          <div className="r-grid">
            <div>
              <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>
                Invoice no.
              </p>
              <strong>{openView.id}</strong>
              <p
                style={{
                  fontSize: 13,
                  color: '#53657c',
                  marginTop: 10,
                  marginBottom: 4,
                }}
              >
                Booking
              </p>
              <strong>{openView.bookingId}</strong>
              <p
                style={{
                  fontSize: 13,
                  color: '#53657c',
                  marginTop: 10,
                  marginBottom: 4,
                }}
              >
                Customer
              </p>
              <strong>{openView.customer}</strong> ({openView.cid})
            </div>
            <div>
              <p style={{ fontSize: 13, color: '#53657c', marginBottom: 4 }}>
                Vehicle
              </p>
              <strong>{openView.vehicle}</strong> ({openView.plate})
              <p
                style={{
                  fontSize: 13,
                  color: '#53657c',
                  marginTop: 10,
                  marginBottom: 4,
                }}
              >
                Period
              </p>
              <strong>
                {openView.startDate} → {openView.endDate}
              </strong>
              <p
                style={{
                  fontSize: 13,
                  color: '#53657c',
                  marginTop: 10,
                  marginBottom: 4,
                }}
              >
                Days
              </p>
              <strong>{openView.days}</strong>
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
              <strong>{formatLKR(openView.subtotal)}</strong>
              {!!openView.charges && (
                <>
                  <span>Return charges</span>
                  <strong>{formatLKR(openView.charges)}</strong>
                </>
              )}
            </div>
            {openView.discount > 0 && (
              <div
                className="r-row"
                style={{
                  justifyContent: 'space-between',
                  marginBottom: 6,
                  color: '#0b7c5a',
                }}
              >
                <span>Discount</span>
                <strong>- {formatLKR(openView.discount)}</strong>
              </div>
            )}
            <div
              className="r-row"
              style={{ justifyContent: 'space-between', marginBottom: 6 }}
            >
              <span>Deposit</span>
              <strong>{formatLKR(openView.deposit)}</strong>
            </div>
            <div
              className="r-row"
              style={{ justifyContent: 'space-between', marginBottom: 6 }}
            >
              <span>Total</span>
              <strong>{formatLKR(openView.total)}</strong>
            </div>
            <div
              className="r-row"
              style={{ justifyContent: 'space-between', marginBottom: 6 }}
            >
              <span>Paid to date</span>
              <strong>{formatLKR(openView.paid)}</strong>
            </div>
            <div
              className="r-row"
              style={{
                justifyContent: 'space-between',
                marginBottom: 6,
                fontSize: 16,
                fontWeight: 600,
                color: '#ac2335',
                borderTop: '1px solid #dde5ef',
                paddingTop: 8,
              }}
            >
              <span>Outstanding balance</span>
              <strong>{formatLKR(openView.balance)}</strong>
            </div>
          </div>
          <div className="r-actions" style={{ marginTop: 16 }}>
            {openView.status !== 'Paid' && can('Finance', 'Create') && (
              <Button
                secondary
                onClick={() => {
                  setOpenView(null);
                  setOpenRecord(openView);
                }}
              >
                <CreditCard size={16} strokeWidth={1.6} />
                Record payment
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
