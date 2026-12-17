export default function PublicFooter() {
  return (
    <footer className="grid grid-cols-1 gap-8 bg-[#20334D] px-10 py-10 text-white md:grid-cols-3">
      <div>
        <div className="text-[18px] font-semibold">Rentora</div>
        <p className="mt-3 text-[12px] text-[#C8D3E0]">Simple, secure vehicle rental.</p>
        <p className="mt-8 text-[11px] text-[#B8C5D5]">© 2026 Rentora. All rights reserved.</p>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-[0.12em] text-[#C8D3E0]">Quick links</div>
        <div className="mt-4 flex gap-4 text-[12px] text-[#C8D3E0]">
          <span>Home</span><span>About us</span><span>Contact us</span>
        </div>
      </div>
      <div>
        <div className="text-[11px] uppercase tracking-[0.12em] text-[#C8D3E0]">Contact</div>
        <p className="mt-4 text-[12px] text-[#C8D3E0]">help@rentora.example</p>
      </div>
    </footer>
  );
}
