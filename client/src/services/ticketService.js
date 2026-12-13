import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';

/**
 * Generates a high-res QR code data URL containing ONLY the opaque booking
 * token / code — never private user emails, phones, or database secrets.
 */
export async function generateTicketQR(tokenOrCode) {
  return QRCode.toDataURL(String(tokenOrCode), {
    width: 300,
    margin: 2,
    color: { dark: '#050814', light: '#FFFFFF' },
  });
}

/**
 * Generates and downloads a real browser-side PDF reservation ticket using jsPDF.
 */
export async function downloadTicketPDF(booking) {
  const qrDataUrl = await generateTicketQR(booking.qr_token || booking.bookingId || booking.booking_code);
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [210, 105] });

  // Dark cyberpunk ticket card background
  doc.setFillColor(5, 8, 20);
  doc.rect(0, 0, 210, 105, 'F');

  // Neon cyan & purple top stripe
  doc.setFillColor(0, 212, 255);
  doc.rect(0, 0, 105, 3.5, 'F');
  doc.setFillColor(168, 85, 247);
  doc.rect(105, 0, 105, 3.5, 'F');

  // Brand header
  doc.setTextColor(0, 212, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('ENGLORAY', 16, 20);

  doc.setTextColor(148, 163, 184);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('EVENT RESERVATION PASS  •  NOT A PAID INVOICE', 16, 27);

  // Event title
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(String(booking.eventTitle || booking.event_title || 'ENGLORAY Event'), 16, 44);

  // Details
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(`Booking ID: ${booking.bookingId || booking.booking_code}`, 16, 58);
  doc.text(`Date & Time: ${booking.date || booking.event_date}  ${booking.time || ''}`, 16, 66);
  doc.text(`Venue: ${booking.venue || booking.location || ''}`, 16, 74);
  doc.text(`Attendee: ${booking.customerName || booking.attendee_name || 'Guest'}`, 16, 82);
  doc.text(
    `Tickets: ${booking.quantity || booking.ticket_quantity}   |   Total: INR ${Number(
      booking.totalAmount ?? booking.total_amount ?? 0
    ).toLocaleString('en-IN')}`,
    16,
    90
  );

  // QR Code panel on right
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(142, 18, 54, 54, 4, 4, 'F');
  doc.addImage(qrDataUrl, 'PNG', 145, 21, 48, 48);

  doc.setTextColor(168, 85, 247);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('SCAN AT VENUE GATE', 169, 80, { align: 'center' });

  doc.save(`ENGLORAY-Ticket-${booking.bookingId || booking.booking_code}.pdf`);
}
