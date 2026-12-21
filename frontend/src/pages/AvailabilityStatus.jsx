import { useState } from 'react';
import { useRental } from '../rentora/context';
import { initialVehicles } from '../data/vehiclesData';

const STATUS_OPTIONS = ['Available', 'Reserved', 'Rented', 'In maintenance', 'Inactive'];

const statusBadge = (status) => {
  if (status === 'Available') return 'bg-emerald-50 text-emerald-700';
  if (status === 'Reserved') return 'bg-blue-50 text-blue-700';
  if (status === 'Rented') return 'bg-amber-50 text-amber-700';
  if (status === 'In maintenance') return 'bg-orange-50 text-orange-700';
  return 'bg-[#F1F5F9] text-[#64748B]';
};

export default function AvailabilityStatus() {
  const { db, save } = useRental();
  const vehicles = db.vehicles || initialVehicles;
  const [branchFilter, setBranchFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  const visible = vehicles.filter((v) => {
    const matchesBranch = branchFilter === 'All' || v.branch === branchFilter;
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    const matchesSearch = `${v.name} ${v.plate} ${v.category}`.toLowerCase().includes(search.toLowerCase());
    return matchesBranch && matchesStatus && matchesSearch;
  });

  const handleStatusChange = (vehicleId, newStatus) => {
    const nextVehicles = vehicles.map((v) =>
      v.id === vehicleId ? { ...v, status: newStatus } : v,
    );
    save({ vehicles: nextVehicles }, 'Fleet', `Status changed to ${newStatus}`, vehicleId);
  };

  const countByStatus = (st) => vehicles.filter((v) => v.status === st).length;

  return (
    <div className="p-[24px]">
      <div className="mb-5">
        <h2 className="text-[24px] font-semibold text-[#334155]">Availability &amp; Status</h2>
        <p className="mt-0.5 text-[14px] text-[#334155]/75">
          Monitor and update real-time availability across all branches.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="mb-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {STATUS_OPTIONS.map((st) => (
          <div key={st} className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <div className="text-[12px] text-[#64748B]">{st}</div>
            <div className="mt-1 text-[22px] font-semibold text-[#0F172A]">{countByStatus(st)}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar & Table */}
      <div className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#E2E8F0] p-4">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vehicle or plate..."
            className="h-[40px] w-[260px] rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] outline-none focus:border-[#2563EB]"
          />
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] text-[#334155] outline-none"
          >
            <option value="All">Branch: All</option>
            <option value="Colombo">Colombo</option>
            <option value="Kandy">Kandy</option>
            <option value="Galle">Galle</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-3 text-[13px] text-[#334155] outline-none"
          >
            <option value="All">Status: All</option>
            {STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="h-[44px] border-b border-[#E2E8F0] bg-[#F1F5F9] text-[13px] text-[#334155]/80">
                <th className="px-4 font-medium">Vehicle</th>
                <th className="px-4 font-medium">Plate</th>
                <th className="px-4 font-medium">Category</th>
                <th className="px-4 font-medium">Branch</th>
                <th className="px-4 font-medium">Next Booking</th>
                <th className="px-4 font-medium">Current Status</th>
                <th className="px-4 font-medium">Update Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((vehicle) => (
                <tr key={vehicle.id} className="h-[52px] border-b border-[#E2E8F0] text-[13px] text-[#334155]">
                  <td className="px-4 font-medium">{vehicle.name}</td>
                  <td className="px-4">{vehicle.plate}</td>
                  <td className="px-4">{vehicle.category}</td>
                  <td className="px-4">{vehicle.branch}</td>
                  <td className="px-4 text-[#64748B]">{vehicle.nextBooking || 'None'}</td>
                  <td className="px-4">
                    <span className={`rounded-[6px] px-2.5 py-1 text-[12px] ${statusBadge(vehicle.status)}`}>
                      {vehicle.status}
                    </span>
                  </td>
                  <td className="px-4">
                    <select
                      value={vehicle.status}
                      onChange={(e) => handleStatusChange(vehicle.id, e.target.value)}
                      className="h-[34px] rounded-[6px] border border-[#CBD5E1] bg-white px-2.5 text-[12px] text-[#334155] outline-none focus:border-[#2563EB]"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
