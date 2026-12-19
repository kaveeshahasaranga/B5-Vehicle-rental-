import { csv } from './model.js';

export function exportRows(name, data) {
  const columns = [...new Set(data.flatMap((row) => Object.keys(row)))];
  const rows = [columns, ...data.map((row) => columns.map((key) => row[key]))];
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([csv(rows)], { type: 'text/csv;charset=utf-8' }),
  );
  link.download = name + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function dateOf(value) {
  return new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(value) ? value + 'T00:00:00' : value,
  );
}

export function inPeriod(period, now = new Date()) {
  const size = { month: 1, quarter: 3, year: 12 }[period];
  const month = now.getMonth() - (now.getMonth() % size);
  const start = new Date(now.getFullYear(), month, 1);
  const end = new Date(now.getFullYear(), month + size, 1);
  return (row) => dateOf(row.date) >= start && dateOf(row.date) < end;
}

export function incomeByMonth(payments) {
  const totals = new Map();
  for (const p of payments) {
    if (p.status !== 'Completed' || ['Deposit', 'Refund'].includes(p.type))
      continue;
    const d = dateOf(p.date);
    if (Number.isNaN(d.getTime())) continue;
    const key = new Date(d.getFullYear(), d.getMonth(), 1).getTime();
    totals.set(key, (totals.get(key) || 0) + Number(p.amount));
  }
  return [...totals]
    .sort(([a], [b]) => a - b)
    .map(([key, value]) => ({
      label: new Date(key).toLocaleDateString('en-GB', {
        month: 'short',
        year: '2-digit',
      }),
      value,
    }));
}
