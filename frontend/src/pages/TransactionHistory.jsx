import { exportRows } from '../rentora/finance';
import { useState } from 'react';
import { Search, Download, Clock } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Status } from '../rentora/UI';
import { initialPayments, formatLKR } from '../data/financeData';

function typeLabel(type) {
  return (
    {
      Deposit: 'Deposit',
      Balance: 'Balance payment',
      'Full payment': 'Full payment',
      Refund: 'Refund',
    }[type] || type
  );
}

export default function TransactionHistory() {
  const { db } = useRental();
  const payments = db.payments || initialPayments;
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = payments.filter(
    (p) =>
      (p.customer + ' ' + p.invoiceId + ' ' + p.type + ' ' + p.reference)
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (!typeFilter || p.type === typeFilter) &&
      (!statusFilter || p.status === statusFilter),
  );

  const total = filtered.reduce((s, p) => s + Number(p.amount || 0), 0);

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Transaction History
          </h1>
          <p className="text-[#53657c] mt-0.5">
            View all deposit and payment transactions.
          </p>
        </div>
        <div className="r-push">
          <Button
            secondary
            disabled={!filtered.length}
            onClick={() => exportRows('transactions', filtered)}
          >
            <Download size={16} strokeWidth={1.6} />
            Export CSV
          </Button>
        </div>
      </div>

      <div className="r-card" style={{ minHeight: 400 }}>
        <div className="r-tools" style={{ marginBottom: 12 }}>
          <div className="rt-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search by customer, invoice or reference…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className=":is(input, select, textarea, .r-date)"
          >
            <option value="">All types</option>
            <option value="Deposit">Deposit</option>
            <option value="Balance">Balance</option>
            <option value="Full payment">Full payment</option>
            <option value="Refund">Refund</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className=":is(input, select, textarea, .r-date)"
          >
            <option value="">All statuses</option>
            <option value="Completed">Completed</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
          </select>
          <div className="r-push" style={{ fontWeight: 600, color: '#102139' }}>
            {formatLKR(total)}
          </div>
        </div>

        <div className="r-scroll">
          <table className="r-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Invoice</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Reference</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length ? (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td>{p.date}</td>
                    <td className="font-medium">{p.invoiceId || '—'}</td>
                    <td>{p.customer}</td>
                    <td>{typeLabel(p.type)}</td>
                    <td className="font-medium">{formatLKR(p.amount)}</td>
                    <td>{p.method}</td>
                    <td>{p.reference || '—'}</td>
                    <td>
                      <Status>{p.status}</Status>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8}>
                    <div className="rt-empty">
                      <Clock size={26} />
                      <span>No transactions found.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
