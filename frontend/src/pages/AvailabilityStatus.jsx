export default function AvailabilityStatus({ vehicles = [] }) {
  return (
    <div className="p-6 bg-white border border-[#E2E8F0] rounded-lg">
      <h2 className="text-lg font-semibold text-[#0F172A]">Availability &amp; Status</h2>
      <p className="text-sm text-[#64748B] mt-1">
        Total vehicles: {Array.isArray(vehicles) ? vehicles.length : 0}
      </p>
    </div>
  );
}