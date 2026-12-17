import { CalendarDays, CircleAlert, CreditCard, Wrench } from 'lucide-react';
import { initialUpcomingServices } from '../data/maintenanceData';

const currency = (amount) => `LKR ${Number(amount).toLocaleString()}`;

export default function MaintenanceDashboard({ vehicles, records, onSchedule, onServiceRecord, onHistory }) {
  const inMaintenance = vehicles.filter((vehicle) => vehicle.status === 'In maintenance').length;
  const recentRecords = records.slice(0, 3);
  const chart = [
    { month: 'Jul', value: 92 }, { month: 'Aug', value: 140 }, { month: 'Sep', value: 76 },
    { month: 'Oct', value: 168 }, { month: 'Nov', value: 118 }, { month: 'Dec', value: 186 },
  ];

  const recordForService = (recordId) => records.find((record) => record.id === recordId) || records[0];

  return (
    <div className="p-[20px]">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[22px] font-semibold text-[#334155]">Vehicle Maintenance</h2>
          <p className="mt-0.5 text-[12px] text-[#64748B]">Good morning, Administrator. 3 vehicles need attention this week.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={onHistory} className="h-[40px] rounded-[6px] border border-[#CBD5E1] bg-white px-4 text-[12px] font-medium text-[#334155]">View history</button>
          <button onClick={onSchedule} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[12px] font-medium text-white hover:bg-[#1D4ED8]">＋ Schedule service</button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Wrench className="h-4 w-4" />} tone="amber" label="In maintenance" value={Math.max(2, inMaintenance)} note="Toyota KDH Van, Honda Dio" />
        <Metric icon={<CalendarDays className="h-4 w-4" />} tone="blue" label="Due this week" value="5" note="2 more than last week" />
        <Metric icon={<CircleAlert className="h-4 w-4" />} tone="red" label="Overdue services" value="1" note="Honda Dio · 4 days late" />
        <Metric icon={<CreditCard className="h-4 w-4" />} tone="green" label="Cost this month" value="LKR 186k" note="+12% vs November" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[1.25fr_0.8fr]">
        <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
          <div className="flex items-start justify-between">
            <div><h3 className="text-[14px] font-medium text-[#334155]">Maintenance cost</h3><p className="mt-1 text-[11px] text-[#64748B]">Last 6 months, in LKR</p></div>
            <select className="h-[34px] rounded-[6px] border border-[#CBD5E1] bg-white px-3 text-[11px] text-[#334155]"><option>All branches</option><option>Colombo</option><option>Kandy</option><option>Galle</option></select>
          </div>
          <div className="mt-5 flex h-[195px] items-end justify-around border-b border-[#E2E8F0] px-3">
            {chart.map((item) => (
              <div key={item.month} className="flex h-full flex-col items-center justify-end">
                <span className="mb-1 text-[9px] text-[#94A3B8]">{item.value}k</span>
                <div className={`w-8 rounded-t-[5px] bg-[#2D63E8] ${item.month === 'Dec' ? 'bg-[#2563EB]' : ''}`} style={{ height: `${(item.value / 200) * 145}px` }} />
                <span className="py-2 text-[10px] text-[#64748B]">{item.month}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[14px] font-medium text-[#334155]">Upcoming services</h3>
            <button onClick={onHistory} className="text-[11px] text-[#2563EB]">View all</button>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {initialUpcomingServices.map((service, index) => {
              const record = recordForService(index === 0 ? 'SR-0229' : index === 1 ? 'SR-0231' : 'SR-0230');
              return (
                <button key={`${service.vehicleName}-${service.day}`} onClick={() => onServiceRecord(record)} className="flex w-full items-center gap-3 py-2.5 text-left">
                  <span className="flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-[6px] bg-[#EFF6FF] text-[#2563EB]"><strong className="text-[12px] leading-4">{service.day}</strong><small className="text-[8px]">{service.month}</small></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-medium text-[#334155]">{service.vehicleName} · {service.plate}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-[#64748B]">{service.service}</span>
                  </span>
                  <span className={`shrink-0 text-[10px] ${service.status === 'Overdue' ? 'text-red-600' : service.status === 'In progress' || service.status === 'Due soon' ? 'text-amber-600' : 'text-[#2563EB]'}`}>{service.status}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead><tr className="h-[40px] bg-[#F1F5F9] text-[11px] text-[#64748B]">
              {['Record', 'Vehicle', 'Service', 'Date', 'Cost', 'Status'].map((head) => <th key={head} className="px-4 font-medium">{head}</th>)}
            </tr></thead>
            <tbody>
              {recentRecords.map((record) => (
                <tr key={record.id} className="h-[40px] border-t border-[#E2E8F0] text-[11px] text-[#334155]">
                  <td className="px-4"><button onClick={() => onServiceRecord(record)} className="hover:text-[#2563EB]">{record.id}</button></td>
                  <td className="px-4">{record.vehicleName} · {record.plate}</td>
                  <td className="px-4">{record.service}</td>
                  <td className="px-4">{record.date}</td>
                  <td className="px-4">{currency(record.cost)}</td>
                  <td className={`px-4 ${record.status === 'Completed' ? 'text-emerald-700' : 'text-amber-600'}`}>{record.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-3 text-[10px] text-[#64748B]">
          <span>Showing {recentRecords.length} latest service records</span>
          <div className="flex gap-3 text-[#2563EB]"><button>Previous</button><span>1</span><button>Next</button></div>
        </div>
      </section>
    </div>
  );
}

function Metric({ icon, tone, label, value, note }) {
  const colors = {
    amber: 'bg-amber-100 text-amber-700',
    blue: 'bg-blue-100 text-blue-700',
    red: 'bg-red-100 text-red-600',
    green: 'bg-emerald-100 text-emerald-700',
  };
  return (
    <div className="rounded-[10px] border border-[#E2E8F0] bg-white p-3.5">
      <div className="flex items-center gap-2 text-[11px] text-[#64748B]"><span className={`flex h-7 w-7 items-center justify-center rounded-[6px] ${colors[tone]}`}>{icon}</span>{label}</div>
      <div className="mt-2 text-[23px] font-semibold leading-7 text-[#1E293B]">{value}</div>
      <p className="mt-1 truncate text-[10px] text-[#2563EB]">{note}</p>
    </div>
  );
}
