import { incomeByMonth, inPeriod, exportRows } from '../rentora/finance';
import { useState } from 'react';
import { Download, BarChart3, Clock, TrendingUp, PieChart } from 'lucide-react';
import { useRental } from '../rentora/context';
import { Button } from '../rentora/UI';
import {
  initialInvoices,
  initialPayments,
  initialDeposits,
  formatLKR,
} from '../data/financeData';

function currency(n) {
  return formatLKR(n);
}

function MiniBarChart({ title, bars }) {
  const max = Math.max(...bars.map((b) => b.value), 1);
  return (
    <div className="r-card overflow-x-auto">
      <div className="r-row" style={{ marginBottom: 12, gap: 12 }}>
        <BarChart3 size={16} strokeWidth={1.6} />
        <strong style={{ fontSize: 15 }}>{title}</strong>
      </div>
      <div
        style={{
          height: 150,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 10,
          paddingBottom: 10,
        }}
      >
        {bars.map((b) => {
          const height = Math.round((b.value / max) * 100);
          return (
            <div
              key={b.label}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                flex: 1,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: height + 'px',
                  background: '#1758d6',
                  borderRadius: '6px 6px 0 0',
                }}
              />
              <small style={{ color: '#53657c', fontSize: 11 }}>
                {b.label}
              </small>
              <span style={{ fontSize: 12, fontWeight: 600 }}>
                {currency(b.value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function FinancialReports() {
  const { db } = useRental();
  const [period, setPeriod] = useState('month');
  const [exportFormat, setExportFormat] = useState('invoices');
  const filter = inPeriod(period);
  const invoices = (db.invoices || initialInvoices).filter(filter);
  const payments = (db.payments || initialPayments).filter(filter);
  const deposits = (db.deposits || initialDeposits).filter(filter);
  const monthly = incomeByMonth(payments);
  const totalIncome = monthly.reduce((sum, b) => sum + b.value, 0);
  const totalDepositsHeld = deposits
    .filter((d) => d.status === 'Paid')
    .reduce(
      (s, d) =>
        s +
        Number(d.amount || 0) -
        Number(d.deducted || 0) -
        Number(d.refunded || 0),
      0,
    );
  const outstanding = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((s, i) => s + Number(i.balance || 0), 0);

  const depositByMethod = [...new Set(deposits.map((d) => d.method))].map(
    (label) => ({
      label,
      value: deposits
        .filter((d) => d.method === label && d.status !== 'Pending')
        .reduce((sum, d) => sum + Number(d.amount), 0),
    }),
  );
  const data = { invoices, payments, deposits }[exportFormat];
  const exportCSV = () => exportRows(exportFormat, data);

  return (
    <div className="p-[24px]">
      <div className="r-row r-links" style={{ marginBottom: 16, gap: 12 }}>
        <div>
          <h1 className="text-[28px] font-semibold text-[#102139]">
            Financial Reports
          </h1>
          <p className="text-[#53657c] mt-0.5">
            Rental income, deposits and exportable reports.
          </p>
        </div>
        <div className="r-push">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className=":is(input, select, textarea, .r-date)"
          >
            <option value="month">This month</option>
            <option value="quarter">This quarter</option>
            <option value="year">This year</option>
          </select>
        </div>
      </div>

      <div className="r-stats" style={{ marginBottom: 20 }}>
        <div className="r-card">
          <div className="rt-stat-icon">
            <TrendingUp size={18} strokeWidth={2} />
          </div>
          <div>
            <span>Total income</span>
            <strong>{currency(totalIncome)}</strong>
          </div>
        </div>
        <div className="r-card">
          <div className="rt-stat-icon">
            <PieChart size={18} strokeWidth={2} />
          </div>
          <div>
            <span>Deposits held</span>
            <strong>{currency(totalDepositsHeld)}</strong>
          </div>
        </div>
        <div className="r-card">
          <div className="rt-stat-icon">
            <Clock size={18} strokeWidth={2} />
          </div>
          <div>
            <span>Outstanding balance</span>
            <strong style={{ color: '#ac2335' }}>
              {currency(Math.max(outstanding, 0))}
            </strong>
          </div>
        </div>
        <div className="r-card">
          <div className="rt-stat-icon">
            <Download size={18} strokeWidth={2} />
          </div>
          <div>
            <span>Export format</span>
            <strong>{exportFormat.toUpperCase()}</strong>
          </div>
        </div>
      </div>

      <div className="r-charts" style={{ marginBottom: 20, gap: 20 }}>
        <MiniBarChart title="Monthly income (LKR)" bars={monthly} />
        <MiniBarChart title="Deposits by method (LKR)" bars={depositByMethod} />
      </div>

      <div className="r-card" style={{ minHeight: 300 }}>
        <div className="r-row" style={{ marginBottom: 16, gap: 12 }}>
          <strong>Export report</strong>
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className=":is(input, select, textarea, .r-date)"
            style={{ width: 180 }}
          >
            <option value="invoices">Invoices</option>
            <option value="payments">Payments</option>
            <option value="deposits">Deposits</option>
          </select>
          <div className="r-push">
            <Button disabled={!data.length} onClick={exportCSV}>
              <Download size={16} strokeWidth={1.6} />
              Export CSV
            </Button>
            <Button secondary onClick={() => window.print()}>
              <Download size={16} strokeWidth={1.6} />
              Print
            </Button>
          </div>
        </div>
        <p className="text-[#53657c]" style={{ fontSize: 13 }}>
          Select a dataset and export it as CSV, or print this view. PDF export
          is available via your browser's print-to-PDF option.
        </p>
      </div>
    </div>
  );
}
