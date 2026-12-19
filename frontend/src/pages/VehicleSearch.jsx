import { useMemo, useState } from 'react';
import { CalendarDays, MapPin, Search, Settings2, Users } from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';

export default function VehicleSearch({ vehicles, trip = {}, onNavigate }) {
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(
    trip.category ? [trip.category] : [],
  );
  const [sort, setSort] = useState('Lowest price');
  const [location, setLocation] = useState(trip.branch || '');

  const ceiling = Math.max(
    18000,
    ...vehicles.map((v) => Number(v.dailyRate) || 0),
  );
  const [price, setPrice] = useState(ceiling);
  const [gear, setGear] = useState('Any');
  const dates =
    trip.pickup && trip.returnDate
      ? trip.pickup + ' – ' + trip.returnDate
      : 'Choose dates';
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const filtered = vehicles.filter(
      (vehicle) =>
        (!term ||
          `${vehicle.make} ${vehicle.model} ${vehicle.category}`
            .toLowerCase()
            .includes(term)) &&
        (!selectedCategories.length ||
          selectedCategories.includes(vehicle.category)) &&
        (!location ||
          vehicle.branch
            .toLowerCase()
            .includes(location.trim().toLowerCase())) &&
        vehicle.dailyRate <= price &&
        (gear === 'Any' || gear === vehicle.fullTransmission) &&
        vehicle.status === 'Available',
    );
    return [...filtered].sort((a, b) =>
      sort === 'Lowest price'
        ? a.dailyRate - b.dailyRate
        : b.dailyRate - a.dailyRate,
    );
  }, [vehicles, search, selectedCategories, sort, location, gear, price]);

  const toggleCategory = (category) => {
    setSelectedCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category],
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PublicHeader onNavigate={onNavigate} />
      <main className="mx-auto max-w-[1180px] px-4 sm:px-10 py-7">
        <h1 className="text-[20px] font-bold text-[#334155]">Find a vehicle</h1>
        <p className="mt-1 text-[12px] text-[#334155]/70">
          Compare rates and reserve in minutes.
        </p>

        <div className="mt-5 flex gap-3">
          <div className="flex h-[42px] min-w-0 flex-1 items-center rounded-[6px] border border-[#CBD5E1] bg-white px-3">
            <Search className="mr-2 h-4 w-4 text-[#334155]/50" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by make or model..."
              className="w-full text-[13px] outline-none"
            />
          </div>
          <button
            onClick={() =>
              document
                .getElementById('results')
                .scrollIntoView({ behavior: 'smooth' })
            }
            className="h-[42px] rounded-[6px] bg-[#2563EB] px-5 text-[12px] font-medium text-white"
          >
            Search vehicles
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 items-start gap-5 md:grid-cols-[220px_minmax(0,1fr)]">
          <aside className="rounded-[10px] border border-[#E2E8F0] bg-white p-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-[#334155]">
                <Settings2 className="h-4 w-4" />
                Filters
              </h2>
              <button
                onClick={() => {
                  setSelectedCategories([]);
                  setLocation('');
                  setPrice(ceiling);
                  setGear('Any');
                  setSearch('');
                }}
                className="text-[11px] text-[#2563EB]"
              >
                Clear all
              </button>
            </div>

            <label className="mt-4 block text-[11px] font-medium text-[#334155]">
              Pickup location
              <div className="mt-1.5 flex h-[40px] items-center rounded-[6px] border border-[#CBD5E1] px-3">
                <input
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  className="min-w-0 flex-1 text-[12px] outline-none"
                />
                <MapPin className="h-4 w-4 text-[#334155]/60" />
              </div>
            </label>

            <label className="mt-4 block text-[11px] font-medium text-[#334155]">
              Pickup – return
              <div className="mt-1.5 flex h-[40px] items-center rounded-[6px] border border-[#CBD5E1] px-3">
                <button
                  onClick={() => onNavigate('rental', { branch: location })}
                  className="text-[12px]"
                >
                  {dates}
                </button>
                <CalendarDays className="ml-auto h-4 w-4 text-[#334155]/60" />
              </div>
            </label>

            <div className="mt-5 text-[11px] font-medium text-[#334155]">
              Vehicle type
            </div>
            <div className="mt-2 space-y-2">
              {['Car', 'SUV', 'Van', 'Motorcycle', 'Scooter'].map(
                (category) => (
                  <label
                    key={category}
                    className="flex items-center gap-2 text-[12px] text-[#334155]"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() => toggleCategory(category)}
                      className="h-4 w-4 accent-[#2563EB]"
                    />
                    {category}
                    <span className="ml-auto text-[10px] text-[#334155]/55">
                      {
                        vehicles.filter(
                          (v) =>
                            v.category === category && v.status === 'Available',
                        ).length
                      }
                    </span>
                  </label>
                ),
              )}
            </div>

            <div className="mt-5 text-[11px] font-medium text-[#334155]">
              Price per day
            </div>
            <input
              type="range"
              min="500"
              max={ceiling}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-3 w-full accent-[#2563EB]"
            />
            <div className="mt-1 flex justify-between text-[10px] text-[#334155]/70">
              <span>LKR 500</span>
              <span>LKR {Number(price).toLocaleString()}</span>
            </div>

            <div className="mt-5 text-[11px] font-medium text-[#334155]">
              Transmission
            </div>
            <div className="mt-2 flex gap-2">
              {['Any', 'Automatic', 'Manual'].map((item) => (
                <button
                  onClick={() => setGear(item)}
                  key={item}
                  className={`h-8 rounded-[6px] border px-2 text-[10px] ${item === gear ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]' : 'border-[#CBD5E1] text-[#334155]'}`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              onClick={() =>
                document
                  .getElementById('results')
                  .scrollIntoView({ behavior: 'smooth' })
              }
              className="mt-5 h-[40px] w-full rounded-[6px] bg-[#2563EB] text-[12px] font-medium text-white"
            >
              Apply filters
            </button>
          </aside>

          <section id="results">
            <div className="mb-4 flex flex-wrap items-center gap-3 text-[12px] text-[#334155]/75">
              <strong className="text-[#334155]">
                {visible.length} vehicles available
              </strong>
              <span>
                {location || 'All branches'} · {dates}
              </span>
              {selectedCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => toggleCategory(category)}
                  className="rounded-[5px] bg-[#DBEAFE] px-2 py-1 text-[#2563EB]"
                >
                  {category} ×
                </button>
              ))}
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="ml-auto h-[36px] rounded-[6px] border border-[#CBD5E1] bg-white px-2 text-[12px]"
              >
                <option>Lowest price</option>
                <option>Highest price</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {visible.length ? (
                visible.map((vehicle) => (
                  <article
                    key={vehicle.id}
                    className="overflow-hidden rounded-[10px] border border-[#E2E8F0] bg-white"
                  >
                    {vehicle.status === 'Available' && (
                      <span className="absolute ml-3 mt-3 rounded-full bg-emerald-500 px-2 py-1 text-[9px] text-white">
                        Best value
                      </span>
                    )}
                    <div className="flex h-[150px] items-center justify-center bg-[#F8FAFC]">
                      <span className="text-[54px] text-[#94A3B8]">▱</span>
                    </div>
                    <div className="p-3">
                      <h3 className="text-[13px] font-semibold text-[#334155]">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <p className="mt-1 text-[10px] text-[#334155]/65">
                        {vehicle.category} · {vehicle.year} · {vehicle.branch}
                      </p>
                      <div className="mt-2 flex items-center gap-3 text-[10px] text-[#334155]/65">
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {vehicle.seats} seats
                        </span>
                        <span>Gear: {vehicle.transmission}</span>
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <div>
                          <strong className="text-[14px] text-[#334155]">
                            LKR {vehicle.dailyRate.toLocaleString()}
                          </strong>
                          <span className="text-[10px] text-[#334155]/60">
                            {' '}
                            / day
                          </span>
                        </div>
                        <button
                          onClick={() =>
                            onNavigate('reserve', {
                              vehicle: vehicle.id,
                              branch: vehicle.branch,
                            })
                          }
                          className="h-[34px] rounded-[6px] bg-[#2563EB] px-3 text-[11px] font-medium text-white"
                        >
                          Reserve
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="col-span-full rounded-[10px] border border-[#E2E8F0] bg-white p-10 text-center text-[13px] text-[#334155]/70">
                  No vehicles match the selected filters.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
