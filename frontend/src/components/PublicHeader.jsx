export default function PublicHeader({ onNavigate }) {
  return (
    <header className="h-[70px] border-b border-[#E2E8F0] bg-white px-10 flex items-center justify-between">
      <button onClick={() => onNavigate('search')} className="flex items-center gap-2 text-[#2563EB]">
        <span className="text-[20px] font-bold">Rentora</span>
      </button>
      <nav className="hidden items-center gap-8 text-[13px] text-[#334155] md:flex">
        <button onClick={() => onNavigate('search')} className="hover:text-[#2563EB]">Home</button>
        <button onClick={() => onNavigate('search')} className="text-[#2563EB]">Vehicles</button>
        <button className="hover:text-[#2563EB]">About us</button>
        <button className="hover:text-[#2563EB]">Contact us</button>
      </nav>
      <div className="flex items-center gap-3">
        <button className="h-[40px] rounded-[6px] border border-[#E2E8F0] px-4 text-[13px] font-medium text-[#334155]">Sign in</button>
        <button className="h-[40px] rounded-[6px] bg-[#2563EB] px-4 text-[13px] font-medium text-white">Register</button>
      </div>
    </header>
  );
}
