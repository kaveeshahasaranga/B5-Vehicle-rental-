import { useState } from 'react';

const DEFAULT_AGREEMENT = {
  agreementNo: 'AGR-2026-0841',
  linkedBooking: 'RES-0841',
  branch: 'Colombo Airport Branch',
  statusBadge: 'Signed - Dec 08, 2026',
  lessee: {
    name: 'Kavindu Fernando',
    license: '#95102936',
    nic: '921048219V',
  },
  vehicleAndPeriod: {
    vehicle: 'Honda Civic RS (WP CBK-9021)',
    period: 'Dec 09 – Dec 12, 2026',
    total: '$320.00',
  },
  customerSignature: {
    name: 'Kavindu Fernando',
    signedAt: 'Signed: Dec 08, 2026 at 09:05 AM',
  },
  agentSignature: {
    name: 'Binodya S.',
    verifiedAt: 'Verified: Dec 08, 2026 at 09:07 AM',
  },
};

export default function AgreementSignDownload({
  agreement = DEFAULT_AGREEMENT,
  onDownload,
}) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPdf = () => {
    onDownload?.(agreement);

    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }

    const summaryText = [
      'DriveFlow Official Vehicle Rental Agreement',
      `Agreement: #${agreement.agreementNo} · Linked to #${agreement.linkedBooking}`,
      `Branch: ${agreement.branch}`,
      `Lessee: ${agreement.lessee.name} (License: ${agreement.lessee.license} · NIC: ${agreement.lessee.nic})`,
      `Vehicle & Period: ${agreement.vehicleAndPeriod.vehicle} | ${agreement.vehicleAndPeriod.period} | Total: ${agreement.vehicleAndPeriod.total}`,
      `Customer Signature: ${agreement.customerSignature.name} (${agreement.customerSignature.signedAt})`,
      `Agent Counter-Signature: ${agreement.agentSignature.name} (${agreement.agentSignature.verifiedAt})`,
    ].join('\n');

    const blob = new Blob([summaryText], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${agreement.agreementNo}-signed.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setDownloaded(true);
  };

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <div className="text-[12px] text-[#64748B]">
        Operations &gt; Rental Agreements &gt;{' '}
        <span className="text-[#0F172A] font-medium">Sign &amp; Download</span>
      </div>

      {/* Header + Download Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-[20px] font-semibold text-[#0F172A]">
              Agreement Signing &amp; Download
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#DCFCE7] text-[#15803D]">
              {agreement.statusBadge}
            </span>
          </div>
          <p className="text-[13px] text-[#64748B] mt-0.5">
            Signed Rental Agreement #{agreement.agreementNo} for {agreement.lessee.name} (
            {agreement.vehicleAndPeriod.vehicle.replace(/\s*\(.*?\)/, '')}).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadPdf}
          className="inline-flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-[#FFFFFF] text-[13px] font-medium px-4 py-2 rounded-[8px] transition-colors shrink-0"
        >
          <span>↓</span>
          <span>Download Signed PDF</span>
        </button>
      </div>

      {downloaded && (
        <div className="bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] px-4 py-2.5 rounded-[8px]">
          Agreement #{agreement.agreementNo} export triggered.
        </div>
      )}

      {/* Agreement Document Card */}
      <section className="bg-[#FFFFFF] border border-[#E2E8F0] rounded-[10px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#0F172A]">
              DriveFlow Official Vehicle Rental Agreement
            </h3>
            <div className="text-[12px] font-medium text-[#2563EB] mt-0.5">
              #{agreement.agreementNo} &middot; Linked to #{agreement.linkedBooking}
            </div>
          </div>
          <div className="text-[12px] text-[#64748B]">{agreement.branch}</div>
        </div>

        {/* Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 space-y-1">
            <div className="text-[11px] font-medium text-[#64748B]">Lessee</div>
            <div className="text-[14px] font-semibold text-[#0F172A]">
              {agreement.lessee.name}
            </div>
            <div className="text-[12px] text-[#64748B]">
              License: {agreement.lessee.license} &middot; NIC: {agreement.lessee.nic}
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 space-y-1">
            <div className="text-[11px] font-medium text-[#64748B]">Vehicle &amp; Period</div>
            <div className="text-[14px] font-semibold text-[#0F172A]">
              {agreement.vehicleAndPeriod.vehicle}
            </div>
            <div className="text-[12px] text-[#64748B]">
              {agreement.vehicleAndPeriod.period} &middot; Total: {agreement.vehicleAndPeriod.total}
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 space-y-1">
            <div className="text-[11px] font-medium text-[#64748B]">
              Customer Digital Signature
            </div>
            <div className="text-[17px] italic font-medium text-[#2563EB] leading-snug">
              {agreement.customerSignature.name}
            </div>
            <div className="text-[11px] text-[#64748B]">
              {agreement.customerSignature.signedAt}
            </div>
          </div>

          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-[8px] p-4 space-y-1">
            <div className="text-[11px] font-medium text-[#64748B]">
              Rental Agent Counter-Signature
            </div>
            <div className="text-[17px] italic font-medium text-[#0F172A] leading-snug">
              {agreement.agentSignature.name}
            </div>
            <div className="text-[11px] text-[#64748B]">
              {agreement.agentSignature.verifiedAt}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}