import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import PublicHeader from '../components/PublicHeader';
import PublicFooter from '../components/PublicFooter';

const formatDate = (value) => new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
}).format(new Date(`${value}T00:00:00`));

const dateDifference = (start, end) => Math.max(
  1,
  Math.ceil((new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000),
);

const toDateInput = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export default function RentalDateLocation({ trip, onNavigate }) {
  const [sameLocation, setSameLocation] = useState(true);
  const [pickupLocation, setPickupLocation] = useState(trip.branch || 'Colombo branch · 45 Galle Road');
  const [returnLocation, setReturnLocation] = useState(trip.branch || 'Colombo branch · 45 Galle Road');
  const [pickupDate, setPickupDate] = useState(()=>trip.pickup || toDateInput(new Date()));
  const [returnDate, setReturnDate] = useState(()=>trip.returnDate || toDateInput(new Date(Date.now()+3*86400000)));
  const [pickupTime, setPickupTime] = useState('09:00');
  const [returnTime, setReturnTime] = useState('09:00');
  const [calendarMonth, setCalendarMonth] = useState(new Date(pickupDate.slice(0,7)+'-01T00:00:00'));
  const calendarOffset = (calendarMonth.getDay() + 6) % 7;
  const monthLength = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarDays = [
    ...Array.from({ length: calendarOffset }, () => null),
    ...Array.from({ length: monthLength }, (_, index) => index + 1),
  ];

  const selectCalendarDay = (day) => {
    if (!day) return;
    const date = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    if (date <= pickupDate) {
      setPickupDate(date);
      if (returnDate <= date) {
        const nextDay = new Date(`${date}T00:00:00`);
        nextDay.setDate(nextDay.getDate() + 1);
        setReturnDate(toDateInput(nextDay));
      }
    } else {
      setReturnDate(date);
    }
  };

  const changeMonth = (amount) => {
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  const duration = dateDifference(pickupDate, returnDate);
  const branchName = pickupLocation.split('·')[0].trim();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <PublicHeader onNavigate={onNavigate} />
      <main className="mx-auto max-w-[1180px] px-10 py-8">
        <h1 className="text-[22px] font-bold text-[#334155]">Plan your rental</h1>
        <p className="mt-1 text-[12px] text-[#334155]/70">Choose where and when you want to pick up and return the vehicle.</p>

        <div className="mt-5 flex items-center rounded-[8px] border border-[#E2E8F0] bg-white px-4 py-3">
          {['Dates & location', 'Choose vehicle', 'Add-ons', 'Review & request'].map((label, index) => (
            <div key={label} className="flex flex-1 items-center text-[11px] text-[#334155]/55">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] ${index === 0 ? 'bg-[#2563EB] text-white' : 'border border-[#CBD5E1] bg-white'}`}>{index + 1}</span>
              <span className={`ml-2 ${index === 0 ? 'font-medium text-[#334155]' : ''}`}>{label}</span>
              {index < 3 && <span className="mx-3 h-px flex-1 bg-[#E2E8F0]" />}
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,2fr)_280px]">
          <section className="rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-[13px] font-semibold text-[#334155]">Pickup &amp; return</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <label className="text-[11px] font-medium text-[#334155]">Pickup location *
                <div className="mt-1.5 flex h-[42px] items-center rounded-[6px] border border-[#2563EB] px-3">
                  <input value={pickupLocation} onChange={(event) => {
                    setPickupLocation(event.target.value);
                    if (sameLocation) setReturnLocation(event.target.value);
                  }} className="min-w-0 flex-1 text-[12px] outline-none" />
                  <MapPin className="h-4 w-4 text-[#2563EB]" />
                </div>
              </label>
              <label className="text-[11px] font-medium text-[#334155]">Return location *
                <div className="mt-1.5 flex h-[42px] items-center rounded-[6px] border border-[#2563EB] px-3">
                  <input value={sameLocation ? pickupLocation : returnLocation} disabled={sameLocation} onChange={(event) => setReturnLocation(event.target.value)} className="min-w-0 flex-1 text-[12px] outline-none disabled:bg-white disabled:text-[#64748B]" />
                  <MapPin className="h-4 w-4 text-[#2563EB]" />
                </div>
              </label>
            </div>

            <label className="mt-3 flex items-center gap-2 text-[11px] text-[#334155]">
              <input type="checkbox" checked={sameLocation} onChange={(event) => {
                const checked = event.target.checked;
                setSameLocation(checked);
                if (checked) setReturnLocation(pickupLocation);
              }} className="h-4 w-4 accent-[#2563EB]" />
              Return to the same location
            </label>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-[220px_1fr]">
              <div className="space-y-4">
                <label className="block text-[11px] font-medium text-[#334155]">Pickup date *
                  <div className="mt-1.5 grid grid-cols-[1fr_100px] gap-2">
                    <div className="flex h-[42px] items-center rounded-[6px] border border-[#CBD5E1] px-3 text-[12px]">{formatDate(pickupDate)}<CalendarDays className="ml-auto h-4 w-4 text-[#334155]/55" /></div>
                    <select value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} className="h-[42px] rounded-[6px] border border-[#CBD5E1] px-2 text-[12px]"><option>09:00</option><option>10:00</option><option>11:00</option><option>12:00</option><option>13:00</option><option>14:00</option><option>15:00</option><option>16:00</option><option>17:00</option><option>18:00</option><option>19:00</option><option>20:00</option></select>
                  </div>
                </label>
                <label className="block text-[11px] font-medium text-[#334155]">Return date *
                  <div className="mt-1.5 grid grid-cols-[1fr_100px] gap-2">
                    <div className="flex h-[42px] items-center rounded-[6px] border border-[#CBD5E1] px-3 text-[12px]">{formatDate(returnDate)}<CalendarDays className="ml-auto h-4 w-4 text-[#334155]/55" /></div>
                    <select value={returnTime} onChange={(event) => setReturnTime(event.target.value)} className="h-[42px] rounded-[6px] border border-[#CBD5E1] px-2 text-[12px]"><option>09:00</option><option>10:00</option><option>11:00</option><option>12:00</option><option>13:00</option><option>14:00</option><option>15:00</option><option>16:00</option><option>17:00</option><option>18:00</option><option>19:00</option><option>20:00</option></select>
                  </div>
                </label>
                <div className="rounded-[6px] border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-[11px] leading-5 text-[#2563EB]">
                  Branches are open 7:00 am – 8:00 pm. A late return after 10:00 am is charged extra by the extra day.
                </div>
              </div>

              <div className="rounded-[8px] border border-[#E2E8F0] p-4">
                <div className="mb-4 flex items-center justify-between text-[11px] font-medium text-[#334155]">
                  <button onClick={() => changeMonth(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
                  <span>{new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(calendarMonth)}</span>
                  <button onClick={() => changeMonth(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
                </div>
                <div className="grid grid-cols-7 gap-y-1 text-center text-[10px]">
                  {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((day) => <div key={day} className="py-1 text-[#334155]/50">{day}</div>)}
                  {calendarDays.map((day, index) => {
                    const date = day ? `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` : '';
                    const isPickup = date === pickupDate;
                    const isReturn = date === returnDate;
                    return (
                      <button key={`${day || 'blank'}-${index}`} type="button" disabled={!day} onClick={() => selectCalendarDay(day)} className={`mx-auto flex h-8 w-8 items-center justify-center rounded-[6px] text-[10px] disabled:pointer-events-none ${isPickup ? 'bg-[#2563EB] text-white' : isReturn ? 'bg-[#DBEAFE] text-[#2563EB]' : 'text-[#334155] hover:bg-[#F1F5F9]'}`}>
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => onNavigate('search')} className="h-[40px] rounded-[6px] border border-[#CBD5E1] px-4 text-[12px] font-medium text-[#334155]">Back</button>
              <button disabled={!pickupDate||!returnDate||returnDate<=pickupDate} onClick={() => onNavigate('search',{branch:branchName.replace(/ branch$/i,''),pickup:pickupDate,returnDate})} className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[12px] font-medium text-white">Continue to vehicles →</button>
            </div>
          </section>

          <aside className="h-fit rounded-[10px] border border-[#E2E8F0] bg-white p-5">
            <h2 className="text-[13px] font-semibold text-[#334155]">Your rental</h2>
            <div className="mt-4 flex gap-3">
              <MapPin className="h-5 w-5 text-[#2563EB]" />
              <div><div className="text-[11px] font-medium">{branchName}</div><div className="text-[10px] text-[#334155]/55">{sameLocation ? 'Pickup and return' : 'Pickup location'}</div></div>
            </div>
            <div className="mt-4 flex gap-3">
              <CalendarDays className="h-5 w-5 text-[#2563EB]" />
              <div><div className="text-[11px] font-medium">{formatDate(pickupDate).replace(/^\w+, /, '')}, {pickupTime} → {formatDate(returnDate).replace(/^\w+, /, '')}, {returnTime}</div><div className="text-[10px] text-[#334155]/55">{duration} {duration === 1 ? 'day' : 'days'}</div></div>
            </div>
            <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-[11px] font-medium text-[#334155]">Vehicle</div>
            <p className="mt-2 text-[10px] text-[#334155]/55">Chosen in the next step</p>
            <p className="mt-5 text-[11px] leading-5 text-[#334155]/65">Continue to compare available vehicles and daily rates.</p>
          </aside>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
