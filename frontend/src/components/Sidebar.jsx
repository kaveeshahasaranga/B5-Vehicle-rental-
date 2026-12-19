const menuItems = [
  'Overview',
  'Vehicles',
  'Categories',
  'Availability',
  'Pricing & rates',
  'Add-ons',
  'Maintenance',
  'Settings',
];

export default function Sidebar({
  activeMenu = 'Vehicles',
  onSelectMenu,
  user,
  logout,
  settings,
}) {
  return (
    <aside className="w-[250px] min-h-screen bg-[#FFFFFF] border-r border-[#E2E8F0] flex flex-col justify-between shrink-0">
      <div>
        {/* Top Brand Header */}
        <div className="h-[70px] px-5 flex items-center gap-3 border-b border-[#E2E8F0]">
          <div className="w-8 h-8 rounded-[6px] bg-[#2563EB] text-[#FFFFFF] font-semibold flex items-center justify-center text-[16px]">
            R
          </div>
          <div>
            <div className="font-semibold text-[16px] text-[#334155] leading-tight">
              Rentora
            </div>
            <div className="text-[10px] tracking-wider uppercase text-[#334155]/70">
              Rental Management
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 pt-6">
          <div className="px-3 mb-2 text-[11px] font-medium uppercase tracking-wider text-[#334155]/60">
            Workspace
          </div>
          <nav className="space-y-1">
            {menuItems
              .filter((item) => settings || item !== 'Settings')
              .map((item) => {
                const isActive = activeMenu === item;
                return (
                  <button
                    key={item}
                    onClick={() => onSelectMenu?.(item)}
                    className={`w-full text-left px-3 py-2.5 rounded-[6px] text-[14px] font-medium transition-colors ${
                      isActive
                        ? 'bg-[#2563EB] text-[#FFFFFF]'
                        : 'text-[#334155] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
          </nav>
        </div>
      </div>

      {/* Bottom Profile / Logout */}
      <div className="p-4">
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[10px] p-3">
          <div className="text-[13px] font-medium text-[#334155]">
            {user?.name || 'Guest'}
          </div>
          <button
            onClick={() => logout?.()}
            className="text-[12px] text-[#334155]/70 hover:text-[#2563EB] mt-0.5"
          >
            Sign out
          </button>
        </div>
      </div>
    </aside>
  );
}