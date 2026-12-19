import { useState } from 'react';

import { Button } from '../rentora/UI';

export default function AgreementSignDownload({ booking }) {
  const [error, setError] = useState('');
  async function download() {
    try {
      const { agreementPdf } = await import('../rentora/agreement');
      agreementPdf(booking).save('AGR-' + booking.id + '.pdf');
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <div className="r-card p-5 space-y-3">
      <h2>Signed rental agreement</h2>
      <p>
        {booking.signedBy} · {booking.signedAt}
      </p>
      {booking.signature && (
        <img src={booking.signature} width="180" alt="Customer signature" />
      )}
      <Button onClick={download}>Download Signed PDF</Button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
