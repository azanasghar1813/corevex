import { jsPDF } from 'jspdf';
import { formatCurrency, formatDate } from './formatters';

export function generateDocumentPdf(docType, docData, settings = {}) {
  const isInvoice = docType === 'invoice';
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const currency = settings.currency || 'USD';
  const dateFormat = settings.date_format || 'YYYY-MM-DD';

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryColor = settings.primary_color || '#4f46e5';
  const darkText = [15, 23, 42];
  const mutedText = [100, 116, 139];
  const borderLight = [226, 232, 240];

  // Helper to convert hex to rgb
  const hexToRgb = (hex) => {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    const num = parseInt(c, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };
  const primaryRgb = hexToRgb(primaryColor);

  let y = margin;

  // Header Banner / Accent Line
  doc.setFillColor(...primaryRgb);
  doc.rect(margin, y, contentWidth, 3, 'F');
  y += 10;

  // Company Branding (Left) & Document Title (Right)
  const companyName = settings.company_name || 'CoreVex CRM';
  const companyAddress = settings.company_address || '';
  const companyCity = settings.company_city ? `${settings.company_city}, ${settings.company_country || ''}` : '';
  const companyPhone = settings.company_phone || '';
  const companyEmail = settings.company_email || '';

  // Left: Company Info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...primaryRgb);
  doc.text(companyName, margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedText);
  if (companyAddress) {
    doc.text(companyAddress, margin, y);
    y += 4.5;
  }
  if (companyCity) {
    doc.text(companyCity, margin, y);
    y += 4.5;
  }
  if (companyPhone || companyEmail) {
    doc.text(`${companyPhone} ${companyPhone && companyEmail ? '• ' : ''}${companyEmail}`, margin, y);
    y += 4.5;
  }

  // Right: Document Title & Metadata
  const docTitle = isInvoice ? 'INVOICE' : 'QUOTATION';
  const docNumber = isInvoice ? docData.invoice_number : docData.quotation_number;
  const docDate = formatDate(docData.date, dateFormat);
  const secondaryDate = isInvoice
    ? `Due Date: ${formatDate(docData.due_date, dateFormat)}`
    : `Valid Until: ${formatDate(docData.valid_until, dateFormat)}`;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(...primaryRgb);
  doc.text(docTitle, pageWidth - margin, margin + 12, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...darkText);
  doc.text(`# ${docNumber}`, pageWidth - margin, margin + 19, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedText);
  doc.text(`Date: ${docDate}`, pageWidth - margin, margin + 25, { align: 'right' });
  doc.text(secondaryDate, pageWidth - margin, margin + 30, { align: 'right' });

  // Status Badge on the right
  const status = (docData.status || 'Draft').toUpperCase();
  let statusBg = [241, 245, 249];
  let statusText = [100, 116, 139];
  if (status === 'PAID' || status === 'ACCEPTED' || status === 'WON') {
    statusBg = [209, 250, 229];
    statusText = [6, 95, 70];
  } else if (status === 'UNPAID' || status === 'PENDING') {
    statusBg = [254, 243, 199];
    statusText = [146, 64, 14];
  } else if (status === 'REJECTED' || status === 'LOST') {
    statusBg = [254, 226, 226];
    statusText = [153, 27, 27];
  }

  const badgeWidth = 28;
  const badgeHeight = 7;
  const badgeX = pageWidth - margin - badgeWidth;
  const badgeY = margin + 34;
  doc.setFillColor(...statusBg);
  doc.roundedRect(badgeX, badgeY, badgeWidth, badgeHeight, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(...statusText);
  doc.text(status, badgeX + badgeWidth / 2, badgeY + 4.8, { align: 'center' });

  y = Math.max(y + 8, margin + 46);

  // Bill-To Section
  doc.setDrawColor(...borderLight);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...mutedText);
  doc.text('BILL TO:', margin, y);
  y += 5;

  const clientName = docData.customer_name || 'Valued Customer';
  const clientCompany = docData.customer_company || '';
  const clientAddress = docData.customer_address || '';
  const clientCityStateZip = [docData.customer_city, docData.customer_state, docData.customer_zip].filter(Boolean).join(', ');
  const clientEmail = docData.customer_email || '';
  const clientPhone = docData.customer_phone || '';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...darkText);
  doc.text(clientName, margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedText);
  if (clientCompany) {
    doc.text(clientCompany, margin, y);
    y += 4.5;
  }
  if (clientAddress) {
    doc.text(clientAddress, margin, y);
    y += 4.5;
  }
  if (clientCityStateZip) {
    doc.text(clientCityStateZip, margin, y);
    y += 4.5;
  }
  if (clientEmail || clientPhone) {
    doc.text(`${clientEmail} ${clientEmail && clientPhone ? '• ' : ''}${clientPhone}`, margin, y);
    y += 4.5;
  }

  y += 6;

  // Items Table Header
  const tableHeaderY = y;
  const colDescX = margin + 3;
  const colQtyX = pageWidth - margin - 75;
  const colPriceX = pageWidth - margin - 45;
  const colTotalX = pageWidth - margin - 5;

  doc.setFillColor(241, 245, 249);
  doc.rect(margin, tableHeaderY, contentWidth, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...darkText);
  doc.text('DESCRIPTION', colDescX, tableHeaderY + 5.5);
  doc.text('QTY', colQtyX, tableHeaderY + 5.5, { align: 'right' });
  doc.text('PRICE', colPriceX, tableHeaderY + 5.5, { align: 'right' });
  doc.text('TOTAL', colTotalX, tableHeaderY + 5.5, { align: 'right' });

  y += 8;

  // Line items
  const items = docData.items || [];
  if (items.length === 0) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...mutedText);
    doc.text('No line items recorded', colDescX, y + 6);
    y += 12;
  } else {
    items.forEach((item, index) => {
      const isEven = index % 2 === 0;
      if (!isEven) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, contentWidth, 8, 'F');
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(...darkText);

      // Description
      const desc = item.description || 'Custom Item';
      doc.text(desc, colDescX, y + 5.5, { maxWidth: contentWidth - 85 });

      // Quantity
      doc.text(String(item.quantity || 1), colQtyX, y + 5.5, { align: 'right' });

      // Price
      doc.text(formatCurrency(item.price || 0, currency), colPriceX, y + 5.5, { align: 'right' });

      // Total
      const lineTotal = item.total !== undefined ? item.total : (item.quantity * item.price);
      doc.setFont('helvetica', 'bold');
      doc.text(formatCurrency(lineTotal, currency), colTotalX, y + 5.5, { align: 'right' });

      y += 8;

      // Page break check
      if (y > pageHeight - 65) {
        doc.addPage();
        y = margin + 10;
      }
    });
  }

  y += 4;
  doc.setDrawColor(...borderLight);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  // Totals Section (Right side)
  const totalsBoxWidth = 75;
  const totalsX = pageWidth - margin - totalsBoxWidth;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedText);
  doc.text('Subtotal:', totalsX, y);
  doc.setTextColor(...darkText);
  doc.text(formatCurrency(docData.subtotal || 0, currency), pageWidth - margin, y, { align: 'right' });
  y += 6;

  const taxRate = docData.tax_rate || 0;
  doc.setTextColor(...mutedText);
  doc.text(`Tax (${taxRate}%):`, totalsX, y);
  doc.setTextColor(...darkText);
  doc.text(formatCurrency(docData.tax || 0, currency), pageWidth - margin, y, { align: 'right' });
  y += 8;

  // Grand Total Highlight
  doc.setFillColor(...primaryRgb);
  doc.rect(totalsX - 4, y - 5, totalsBoxWidth + 4, 10, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('Total:', totalsX, y + 2);
  doc.text(formatCurrency(docData.total || 0, currency), pageWidth - margin - 2, y + 2, { align: 'right' });
  y += 16;

  // Notes & Terms
  if (docData.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(...mutedText);
    doc.text('NOTES & PAYMENT TERMS', margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...darkText);
    const splitNotes = doc.splitTextToSize(docData.notes, contentWidth - totalsBoxWidth);
    doc.text(splitNotes, margin, y);
  }

  // Footer
  const footerY = pageHeight - 12;
  doc.setDrawColor(...borderLight);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(...mutedText);
  doc.text('CoreVex CRM • 100% Offline, Secure Desktop Business Software', margin, footerY);
  doc.text(`Page 1 of 1`, pageWidth - margin, footerY, { align: 'right' });

  // Save PDF
  const filename = `${docNumber}.pdf`;
  doc.save(filename);
}
