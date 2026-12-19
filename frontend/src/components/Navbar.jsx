import { useRental } from '../rentora/context';
import { Link } from 'react-router-dom';

export default function Navbar({ title }) {
  const rental = useRental();
  const user = rental?.user ?? null;
  const can = typeof rental?.can === 'function' ? rental.can : () => false;

  const userInitial =
    typeof user?.name === 'string' && user.name.trim().length > 0
      ? user.name.trim()[0].toUpperCase()
      : 'G';

  return (
    <header className="h-[70px] bg-[#FFFFFF] border-b border-[#E2E8F0] px-6 flex items-center justify-between">
      <h1 className="text-[20px] font-semibold text-[#334155]">{title}</h1>

      <div className="flex items-center gap-4">
        {can('Notifications') && (
          <Link
            to="/notifications"
            className="text-[14px] text-[#334155] hover:text-[#2563EB] flex items-center gap-1.5"
          >
            <span>Notifications</span>
            <span className="w-2 h-2 rounded-full bg-[#2563EB]"></span>
          </Link>
        )}
        <span className="text-[14px] font-medium text-[#334155]">
          {user?.role || 'Guest'}
        </span>
        <div className="w-8 h-8 rounded-full bg-[#DBEAFE] text-[#1D4ED8] font-semibold text-[13px] flex items-center justify-center">
          {userInitial}
        </div>
      </div>
    </header>
  );
}