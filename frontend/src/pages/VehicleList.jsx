import VehicleImage from '../components/VehicleImage';
import { useState } from 'react';
import { Power } from 'lucide-react';

export default function VehicleList({ vehicles, onSelectVehicle, onAddVehicle, onEditVehicle, onDeactivateVehicle }) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700';
      case 'Rented':
        return 'bg-[#DBEAFE] text-[#1D4ED8]';
      case 'In maintenance':
        return 'bg-amber-50 text-amber-700';
      case 'Reserved':
        return 'bg-red-50 text-red-700';
      default:
        return 'bg-[#F1F5F9] text-[#334155]';
    }
  };

  const filteredVehicles = vehicles.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.plate.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || v.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="p-[24px]">
      {/* Page Header */}
      <div className="mb-5">
        <h2 className="text-[24px] font-semibold text-[#334155]">Vehicle List</h2>
        <p className="text-[14px] text-[#334155]/75 mt-0.5">
          Manage the fleet across all branches.
        </p>
      </div>

      {/* Main Card Container */}
      <div className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Search by model or plate number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-[42px] w-[280px] px-3 rounded-[6px] border border-[#CBD5E1] text-[14px] text-[#334155] focus:outline-none focus:border-[#2563EB]"
            />
            <button className="h-[42px] px-4 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] text-[13px] font-medium text-[#334155] hover:bg-[#F8FAFC]">
              Filter
            </button>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] text-[13px] font-medium text-[#334155] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="All">Category: All</option>
              <option value="Car">Car</option>
              <option value="Van">Van</option>
              <option value="SUV">SUV</option>
              <option value="Scooter">Scooter</option>
              <option value="Motorcycle">Motorcycle</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-[42px] px-3 rounded-[6px] border border-[#CBD5E1] bg-[#FFFFFF] text-[13px] font-medium text-[#334155] focus:outline-none focus:border-[#2563EB]"
            >
              <option value="All">Status: All</option>
              <option value="Available">Available</option>
              <option value="Rented">Rented</option>
              <option value="In maintenance">In maintenance</option>
              <option value="Reserved">Reserved</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          {/* Primary Button (40px height, 6px radius, 16px horizontal padding) */}
          <button onClick={onAddVehicle} className="h-[40px] px-[16px] rounded-[6px] bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[14px] font-medium transition-colors">
            Add vehicle
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F1F5F9] border-b border-[#E2E8F0] text-[13px] font-medium text-[#334155]/80 h-[44px]">
                <th className="px-4">ID</th>
                <th className="px-4">Vehicle</th>
                <th className="px-4">Plate no.</th>
                <th className="px-4">Category</th>
                <th className="px-4">Branch</th>
                <th className="px-4">Daily rate</th>
                <th className="px-4">Status</th>
                <th className="px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.map((vehicle) => (
                <tr
                  key={vehicle.id}
                  className="h-[52px] bg-[#FFFFFF] border-b border-[#E2E8F0] hover:bg-[#F8FAFC] transition-colors"
                >
                  <td className="px-4 text-[13px] font-medium text-[#334155]">{vehicle.id}</td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-3">
                      <button onClick={() => onSelectVehicle(vehicle)} aria-label={'View ' + vehicle.name} className="shrink-0 rounded-lg">
                        <VehicleImage vehicle={vehicle} className="w-[84px] rounded-lg" />
                      </button>
                      <div className="whitespace-nowrap">
                    <div className="font-medium text-[14px] text-[#334155]">{vehicle.name}</div>
                    <div className="text-[12px] text-[#334155]/65">
                      {vehicle.year} · {vehicle.fuel} · {vehicle.transmission}
                    </div>
                    </div>
                    </div>
                  </td>
                  <td className="px-4 text-[14px] text-[#334155]">{vehicle.plate}</td>
                  <td className="px-4 text-[14px] text-[#334155]">{vehicle.category}</td>
                  <td className="px-4 text-[14px] text-[#334155]">{vehicle.branch}</td>
                  <td className="px-4 text-[14px] font-medium text-[#334155]">
                    LKR {vehicle.dailyRate.toLocaleString()}
                  </td>
                  <td className="px-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-[6px] text-[12px] font-medium ${getStatusStyle(
                        vehicle.status
                      )}`}
                    >
                      {vehicle.status}
                    </span>
                  </td>
                  <td className="px-4 text-[13px] font-medium">
                    <button
                      onClick={() => onSelectVehicle(vehicle)}
                      className="text-[#2563EB] hover:text-[#1D4ED8] hover:underline"
                    >
                      View
                    </button>
                    <span className="mx-1.5 text-[#334155]/40">·</span>
                    <button onClick={() => onEditVehicle(vehicle)} className="text-[#334155] hover:text-[#2563EB]">Edit</button>
                    {vehicle.status !== 'Inactive' && (
                      <>
                        <span className="mx-1.5 text-[#334155]/40">·</span>
                        <button onClick={() => onDeactivateVehicle(vehicle)} aria-label={`Deactivate ${vehicle.name}`} title="Deactivate vehicle" className="inline-flex items-center text-[#DC2626] hover:text-[#B91C1C]">
                          <Power className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 flex items-center justify-between text-[13px] text-[#334155]/75 bg-[#FFFFFF]">
          <div>Showing 1–{filteredVehicles.length} of 24 vehicles</div>
          <div className="flex items-center gap-3">
            <button className="hover:text-[#2563EB]">Previous</button>
            <span className="w-7 h-7 rounded-[6px] bg-[#DBEAFE] text-[#1D4ED8] font-medium flex items-center justify-center">
              1
            </span>
            <button className="text-[#2563EB] hover:underline">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
}
