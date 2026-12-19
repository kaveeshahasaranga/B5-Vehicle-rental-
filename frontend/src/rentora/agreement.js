import { terms } from './terms.js';
import { jsPDF } from 'jspdf';

export function agreementPdf(booking) {
  if (!booking.signed || !booking.signature)
    throw new Error('A signed agreement is required.');
  const pdf = new jsPDF();
  pdf.setProperties({ title: 'Rentora rental agreement ' + booking.id });
  pdf.setTextColor(27, 76, 182);
  pdf.setFontSize(20);
  pdf.text('Rentora  /  Rental agreement', 18, 24);
  pdf.setTextColor(26, 40, 62);
  pdf.setFontSize(11);
  const lines = [
    'Reference: ' + booking.id,
    'Customer: ' + booking.customer.fullName,
    'License: ' + booking.customer.licenseNumber,
    'Vehicle: ' + booking.vehicle + '  /  ' + booking.plate,
    'Pickup: ' + booking.pickupDate + '  /  ' + booking.pickupBranch,
    'Return: ' + booking.returnDate + '  /  ' + booking.returnBranch,
    'Rental: ' +
      booking.rentalDays +
      ' day(s) at LKR ' +
      booking.dailyRate +
      ' per day',
    'Extras: ' + (booking.addOns?.join(', ') || 'None'),
    'Total: LKR ' +
      booking.estimatedTotal +
      '  /  Refundable deposit: LKR ' +
      booking.deposit,
    ...terms,
    'Approved by ' + booking.decidedBy + ' on ' + booking.decidedAt,
    'Signed by ' + booking.signedBy + ' on ' + booking.signedAt,
  ];
  let y = 40;
  for (const line of lines) {
    const wrapped = pdf.splitTextToSize(line, 170);
    if (y + wrapped.length * 6 > 270) {
      pdf.addPage();
      y = 20;
    }
    pdf.text(wrapped, 18, y);
    y += wrapped.length * 6 + 4;
  }
  if (y > 235) {
    pdf.addPage();
    y = 20;
  }
  pdf.addImage(booking.signature, 'PNG', 18, y, 90, 30);
  return pdf;
}
