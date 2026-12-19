import { useNavigate, useSearchParams } from 'react-router-dom';
import { today } from '../rentora/model';
import { useState } from 'react';
import { Plus, Minus, RotateCcw, Search } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Field, Form, Modal, Status } from '../rentora/UI';
import {
  initialDeposits,
  initialPayments,
  formatLKR,
} from '../data/financeData';

export default function DepositManagement() {
  const { db, save, can } = useRental();
  const deposits = db.deposits || initialDeposits;
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const linked = db.reservations.find(
    (r) =>
      r.id === params.get('booking') && r.status === 'Approved' && r.signed,
  );
  const payments = db.payments || initialPayments;
  function transaction(d, type, amount) {
    return {
      id: 'PAY-' + String(2001 + payments.length),
      bookingId: d.bookingId,
      customer: d.customer,
      cid: d.cid,
      type,
      amount,
      status: 'Completed',
      method: d.method,
      date: type === 'Refund' ? today() : d.date,
      invoiceId: '',
      reference: d.id,
    };
  }
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  /* modals */
  const [openCollect, setOpenCollect] = useState(
    linked && can('Finance', 'Create')
      ? {
          customer: linked.customer.fullName,
          vehicle: linked.vehicle,
          plate: linked.plate,
          bookingId: linked.id,
          amount: linked.deposit,
          dueDate: linked.pickupDate.slice(0, 10),
        }
      : null,
  );
  const [openDeduct, setOpenDeduct] = useState(null);
  const [openRefund, setOpenRefund] = useState(null);
  const collectDeposit = (values) => {
    const previous = deposits.find((d) => d.bookingId === values.bookingId);
    if (previous && previous.status !== 'Pending')
      return 'A deposit has already been collected for this booking.';
    const match = db.reservations.find((r) => r.id === values.bookingId);
    if (
      match &&
      (!match.signed ||
        match.status !== 'Approved' ||
        match.plate !== values.plate ||
        match.deposit !== Number(values.amount) ||
        match.customer.fullName !== values.customer)
    )
      return 'Open the signed booking to collect the correct deposit.';
    const next = {
      id: previous?.id || 'DEP-' + String(1000 + deposits.length + 1),
      bookingId: values.bookingId || 'B-' + String(1000 + deposits.length + 1),
      customer: values.customer,
      cid: match?.cid || previous?.cid || '',
      vehicle: values.vehicle,
      plate: values.plate || '',
      amount: Number(values.amount),
      status: 'Paid',
      method: values.method,
      date:
        values.date || new Date().toISOString().slice(0, 10).replace(/-/g, ' '),
      dueDate: values.dueDate || '',
      refunded: 0,
      deducted: 0,
      notes: values.notes || '',
    };
    const updated = [next, ...deposits.filter((d) => d.id !== next.id)];
    if (
      !save(
        {
          deposits: updated,
          payments: [transaction(next, 'Deposit', next.amount), ...payments],
        },
        'Finance',
        'Deposit collected',
        next.id,
      )
    )
      return 'Unable to save deposit.';
    setOpenCollect(null);
    if (match && can('Bookings'))
      navigate('/bookings?id=' + match.id, { replace: true });
    return null;
  };

  const deductDeposit = (deposit, values) => {
    const amount = Number(values.amount);
    const current = deposits.find((d) => d.id === deposit.id);
    const available = current?.amount - current?.deducted - current?.refunded;
    if (!(amount > 0 && amount <= available))
      return 'Enter a positive amount within the remaining deposit.';
    const updated = deposits.map((d) =>
      d.id === deposit.id
        ? {
            ...d,
            deducted: Number(d.deducted || 0) + amount,
            status: amount === available ? 'Deducted' : d.status,
            notes:
              (d.notes ? d.notes + '; ' : '') +
              'Deducted ' +
              formatLKR(amount) +
              ': ' +
              values.reason,
          }
        : d,
    );
    if (!save({ deposits: updated }, 'Finance', 'Deposit deducted', deposit.id))
      return 'Unable to save deduction.';
    setOpenDeduct(null);
    return null;
  };

  const refundDeposit = (deposit, values) => {
    const amount = Number(values.amount);
    const current = deposits.find((d) => d.id === deposit.id);
    const available = current?.amount - current?.deducted - current?.refunded;
    if (!(amount > 0 && amount <= available))
      return 'Enter a positive amount within the remaining deposit.';
    const updated = deposits.map((d) =>
      d.id === deposit.id
        ? {
            ...d,
            refunded: Number(d.refunded || 0) + amount,
            status: amount === available ? 'Refunded' : d.status,
            notes:
              (d.notes ? d.notes + '; ' : '') +
              'Refunded ' +
              formatLKR(amount) +
              ': ' +
              values.reason,
          }
        : d,
    );
    if (
      !save(
        {
          deposits: updated,
          payments: [transaction(current, 'Refund', amount), ...payments],
        },
        'Finance',
        'Deposit refunded',
        deposit.id,
      )
    )
      return 'Unable to save refund.';
    setOpenRefund(null);
    return null;
  };

  const filtered = deposits.filter(
    (d) =>
      (d.customer + ' ' + d.vehicle + ' ' + d.id)
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!statusFilter || d.status === statusFilter),
  );

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Deposit Management
          </h1>
          <p className="text-[#53657c] mt-0.5">
            Collect, track, deduct and refund security deposits.
          </p>
        </div>
        {can('Finance', 'Create') && (
          <Button onClick={() => setOpenCollect({})}>
            <Plus size={16} strokeWidth={1.6} />
            Collect Deposit
          </Button>
        )}
      </div>

      <div className="r-card" style={{ minHeight: 400 }}>
        <div className="r-tools" style={{ marginBottom: 12 }}>
          <div className="rt-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search deposits by customer, vehicle or ID…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="r-field :is(input, select, textarea, .r-date)"
          >
            <option value="">All statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Refunded">Refunded</option>
            <option value="Deducted">Deducted</option>
          </select>
          <div className="r-push">
            {filtered.length && (
              <Button
                secondary
                onClick={() => {
                  const link = document.createElement('a');
                  const rows = [
                    [
                      'ID',
                      'Booking',
                      'Customer',
                      'Vehicle',
                      'Amount',
                      'Status',
                      'Method',
                      'Date',
                      'Deducted',
                      'Refunded',
                    ],
                    ...filtered.map((d) => [
                      d.id,
                      d.bookingId,
                      d.customer,
                      d.vehicle,
                      formatLKR(d.amount),
                      d.status,
                      d.method,
                      d.date,
                      formatLKR(d.deducted),
                      formatLKR(d.refunded),
                    ]),
                  ];
                  const csv = rows
                    .map((r) =>
                      r
                        .map((v) => '"' + String(v).replaceAll('"', '""') + '"')
                        .join(','),
                    )
                    .join('\r\n');
                  link.href = URL.createObjectURL(
                    new Blob([csv], { type: 'text/csv;charset=utf-8' }),
                  );
                  link.download = 'deposits.csv';
                  link.click();
                }}
              >
                Export CSV
              </Button>
            )}
          </div>
        </div>

        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map((d) => (
                  <tr key={d.id}>
                    <td className="font-medium">{d.id}</td>
                    <td>{d.customer}</td>
                    <td>{d.vehicle}</td>
                    <td className="font-medium">{formatLKR(d.amount)}</td>
                    <td>{d.method}</td>
                    <td>{d.date}</td>
                    <td>
                      <Status>{d.status}</Status>
                    </td>
                    <td>
                      <div className="r-links" style={{ gap: 8 }}>
                        {d.status === 'Pending' && can('Finance', 'Create') && (
                          <Button secondary onClick={() => setOpenCollect(d)}>
                            Collect
                          </Button>
                        )}
                        {d.status === 'Paid' && can('Finance', 'Edit') && (
                          <>
                            <Button secondary onClick={() => setOpenDeduct(d)}>
                              <Minus size={14} strokeWidth={1.6} />
                              Deduct
                            </Button>
                            <Button secondary onClick={() => setOpenRefund(d)}>
                              <RotateCcw size={14} strokeWidth={1.6} />
                              Refund
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="rt-empty">
                      <span style={{ fontSize: 26 }}>📭</span>
                      {search || statusFilter
                        ? 'No deposits match your filters.'
                        : 'No deposits recorded yet.'}
                      {filtered.length === 0 && !search && !statusFilter && (
                        <Button secondary onClick={() => setOpenCollect({})}>
                          Collect your first deposit
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collect Deposit Modal */}
      {openCollect && (
        <Modal title="Collect Deposit" close={() => setOpenCollect(false)}>
          <Form
            onSave={collectDeposit}
            submit="Collect deposit"
            cancel={() => setOpenCollect(false)}
          >
            <div className="r-grid">
              <Field
                label="Customer"
                name="customer"
                defaultValue={openCollect.customer}
                readOnly={!!openCollect.bookingId}
              />
              <Field
                label="Booking ID"
                name="bookingId"
                defaultValue={openCollect.bookingId}
                readOnly={!!openCollect.bookingId}
                placeholder="e.g. B-1030"
              />
              <Field
                label="Vehicle"
                name="vehicle"
                defaultValue={openCollect.vehicle}
                readOnly={!!openCollect.bookingId}
                placeholder="e.g. Toyota KDH Van"
              />
              <Field
                label="Plate No."
                name="plate"
                defaultValue={openCollect.plate}
                readOnly={!!openCollect.bookingId}
                placeholder="e.g. PD-6610"
              />
              <Field
                label="Amount (LKR)"
                name="amount"
                defaultValue={openCollect.amount}
                readOnly={!!openCollect.bookingId}
                min="1"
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
                label="Due date"
                name="dueDate"
                defaultValue={
                  openCollect.dueDate?.includes('-')
                    ? openCollect.dueDate
                    : today()
                }
                type="date"
              />
              <Field
                label="Notes"
                name="notes"
                required={false}
                type="textarea"
                wide
              />
            </div>
          </Form>
        </Modal>
      )}

      {/* Deduct Deposit Modal */}
      {openDeduct && (
        <Modal title="Deduct from Deposit" close={() => setOpenDeduct(null)}>
          <p style={{ marginBottom: 14 }}>
            Deposit: <strong>{formatLKR(openDeduct.amount)}</strong> · Already
            deducted: <strong>{formatLKR(openDeduct.deducted)}</strong> ·
            Refundable:{' '}
            <strong>
              {formatLKR(
                openDeduct.amount - openDeduct.deducted - openDeduct.refunded,
              )}
            </strong>
          </p>
          <Form
            onSave={(values) => deductDeposit(openDeduct, values)}
            submit="Confirm deduction"
            cancel={() => setOpenDeduct(null)}
          >
            <div className="r-grid">
              <Field
                label="Amount to deduct (LKR)"
                name="amount"
                min="1"
                type="number"
              />
              <Field label="Reason" name="reason" type="textarea" wide />
            </div>
          </Form>
        </Modal>
      )}

      {/* Refund Deposit Modal */}
      {openRefund && (
        <Modal title="Refund Deposit" close={() => setOpenRefund(null)}>
          <p style={{ marginBottom: 14 }}>
            Deposit: <strong>{formatLKR(openRefund.amount)}</strong> · Already
            refunded: <strong>{formatLKR(openRefund.refunded)}</strong> ·
            Deducted: <strong>{formatLKR(openRefund.deducted)}</strong> ·
            Remaining refundable:{' '}
            <strong>
              {formatLKR(
                openRefund.amount - openRefund.deducted - openRefund.refunded,
              )}
            </strong>
          </p>
          <Form
            onSave={(values) => refundDeposit(openRefund, values)}
            submit="Confirm refund"
            cancel={() => setOpenRefund(null)}
          >
            <div className="r-grid">
              <Field
                label="Amount to refund (LKR)"
                name="amount"
                min="1"
                type="number"
              />
              <Field label="Reason" name="reason" type="textarea" wide />
            </div>
          </Form>
        </Modal>
      )}
    </div>
  );
}
