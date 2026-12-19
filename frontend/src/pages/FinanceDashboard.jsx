import { incomeByMonth } from '../rentora/finance';
import { TrendingDown, CreditCard, FileText, Wallet } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button, Status } from '../rentora/UI';
import {
  initialDeposits,
  initialPayments,
  initialInvoices,
  formatLKR,
} from '../data/financeData';

function currency(n) {
  return formatLKR(n);
}

function StatCard({ label, value, sub, icon: Icon, trend }) {
  return (
    <div className="r-card" aria-label={label}>
      <div className="rt-stat-icon">
        <Icon size={18} strokeWidth={2} />
      </div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        {sub && <span>{sub}</span>}
      </div>
      {trend !== undefined && (
        <span className={`r-status ${trend >= 0 ? 'green' : 'red'}`}>
          {trend >= 0 ? '+' : ''}
          {trend}%
        </span>
      )}
    </div>
  );
}

function MiniChart({ title, bars, totalLabel, count }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="r-card overflow-x-auto">
      <h2>{title}</h2>
      <div
        style={{
          height: 200,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 12,
          padding: '20px 0',
        }}
      >
        {bars.map((b) => {
          const height = Math.round((b.value / max) * 140);
          return (
            <div
              key={b.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 8,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: height + 'px',
                  background: b.value >= 0 ? '#12936b' : '#dc556a',
                  borderRadius: '6px 6px 0 0',
                }}
              />
              <small style={{ color: '#53657c', fontSize: 11 }}>
                {b.label}
              </small>
              <span style={{ fontSize: 12, fontWeight: 600, color: '#102139' }}>
                {count ? b.value : currency(b.value)}
              </span>
            </div>
          );
        })}
      </div>
      {totalLabel && (
        <div className="r-row" style={{ marginTop: 16, gap: 20 }}>
          <strong>{totalLabel.label}</strong>
          <strong style={{ marginLeft: 'auto' }}>{totalLabel.value}</strong>
        </div>
      )}
    </div>
  );
}

export default function FinanceDashboard() {
  const { db, can } = useRental();
  const deposits = db.deposits || initialDeposits;
  const payments = db.payments || initialPayments;
  const invoices = db.invoices || initialInvoices;

  const totalDeposits = deposits.reduce((s, d) => s + Number(d.amount || 0), 0);
  const paidDeposits = deposits.filter((d) => d.status === 'Paid').length;
  const pendingDeposits = deposits.filter((d) => d.status === 'Pending').length;
  const totalPaid = payments
    .filter((p) => p.status === 'Completed')
    .reduce((s, p) => s + Number(p.amount || 0), 0);
  const totalInvoiced = invoices.reduce((s, i) => s + Number(i.total || 0), 0);
  const totalBalance = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((s, i) => s + Number(i.balance || 0), 0);
  const paidInvoices = invoices.filter((i) => i.status === 'Paid').length;
  const unpaidInvoices = invoices.filter((i) => i.status !== 'Paid').length;

  const monthlyIncome = incomeByMonth(payments).slice(-3);
  const depositStatus = [
    { label: 'Paid', value: paidDeposits },
    { label: 'Pending', value: pendingDeposits },
    {
      label: 'Refunded',
      value: deposits.filter((d) => d.status === 'Refunded').length,
    },
  ];

  const recentPayments = [...payments]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);
  const upcomingDue = [...invoices]
    .filter((i) => i.status !== 'Paid')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  return (
    <div className="p-[24px]">
      <div className="mb-6">
        <h1 className="text-[28px] font-semibold text-[#102139]">
          Financial Dashboard
        </h1>
        <p className="text-[#53657c] mt-0.5">
          Track deposits, payments, invoices and rental income at a glance.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="r-stats" style={{ marginBottom: 24 }}>
        <StatCard
          label="Total Deposits"
          value={currency(totalDeposits)}
          sub={paidDeposits + ' paid · ' + pendingDeposits + ' pending'}
          icon={Wallet}
        />
        <StatCard
          label="Payments Received"
          value={currency(totalPaid)}
          sub={payments.length + ' transactions'}
          icon={CreditCard}
        />
        <StatCard
          label="Invoiced Amount"
          value={currency(totalInvoiced)}
          sub={paidInvoices + ' paid · ' + unpaidInvoices + ' unpaid'}
          icon={FileText}
        />
        <StatCard
          label="Outstanding Balance"
          value={currency(Math.max(totalBalance, 0))}
          sub={unpaidInvoices + ' invoices due'}
          icon={TrendingDown}
        />
      </div>

      <div className="r-charts" style={{ marginBottom: 24 }}>
        <MiniChart
          title="Monthly Rental Income"
          bars={monthlyIncome}
          totalLabel={{
            label: 'Displayed months',
            value: currency(monthlyIncome.reduce((sum, b) => sum + b.value, 0)),
          }}
        />
        <MiniChart
          title="Deposit Status"
          count
          bars={depositStatus}
          totalLabel={{
            label: 'Total deposits',
            value: currency(totalDeposits),
          }}
        />
      </div>

      <div className="r-grid" style={{ gap: 24 }}>
        <div
          className="r-card"
          style={{ gridColumn: '1 / -1', minHeight: 300 }}
        >
          <div className="r-row" style={{ marginBottom: 16, gap: 12 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600 }}>Recent Payments</h2>
            <Button secondary to="/transactions">
              All transactions
            </Button>
          </div>
          <div className="r-scroll" style={{ maxHeight: 320 }}>
            <table className="r-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentPayments.map((p) => (
                  <tr key={p.id}>
                    <td className="font-medium">{p.invoiceId}</td>
                    <td>{p.customer}</td>
                    <td>{p.type}</td>
                    <td className="font-medium">{currency(p.amount)}</td>
                    <td>{p.method}</td>
                    <td>{p.date}</td>
                    <td>
                      <Status>{p.status}</Status>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div
          className="r-card"
          style={{ gridColumn: '1 / -1', minHeight: 300 }}
        >
          <div className="r-row" style={{ marginBottom: 16, gap: 12 }}>
            <h2 style={{ fontSize: 17, fontWeight: 600 }}>
              Upcoming Balances Due
            </h2>
          </div>
          <div className="r-scroll" style={{ maxHeight: 320 }}>
            <table className="r-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Vehicle</th>
                  <th>Total</th>
                  <th>Balance</th>
                  <th>Due Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {upcomingDue.map((i) => (
                  <tr key={i.id}>
                    <td className="font-medium">{i.id}</td>
                    <td>{i.customer}</td>
                    <td>{i.vehicle}</td>
                    <td className="font-medium">{currency(i.total)}</td>
                    <td className="font-medium" style={{ color: '#ac2335' }}>
                      {currency(i.balance)}
                    </td>
                    <td>{i.dueDate}</td>
                    <td>
                      <Status>{i.status}</Status>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="r-editor" style={{ marginTop: 0 }}>
            {can('Finance', 'Create') && (
              <Button to="/invoices">Record a new payment</Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
