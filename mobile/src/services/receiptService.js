import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

/**
 * Generate a clean HTML receipt for a completed sale.
 * Works fully offline — no network calls needed.
 *
 * @param {Object} params
 * @param {Object} params.business - { name, address, phone, gstNumber }
 * @param {Array}  params.items    - [{ name, quantity, price, discountPercent }]
 * @param {number} params.total
 * @param {string} params.paymentMethod
 * @param {Object} [params.customer] - { name, phone }
 * @param {string} [params.saleId]
 * @param {Date}   [params.date]
 */
export const generateReceiptHTML = ({
  business = {},
  items = [],
  total = 0,
  paymentMethod = 'Cash',
  customer = null,
  saleId = '',
  date = new Date(),
  upiId = null,
}) => {
  const dateStr = date.toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
  const timeStr = date.toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  });

  // Calculate total savings (discounts) and tax aggregates
  let totalSavings = 0;
  const gstBreakdown = {};

  const itemsHTML = items.map((item, i) => {
    const rate = parseFloat(item.price || item.unit_price || 0);
    const qty = parseFloat(item.quantity || 1);
    const discountPercent = parseFloat(item.discountPercent || item.discount_percent || 0);
    const gstPercent = parseFloat(item.gst_percent || item.gstPercent || 0);

    const originalTotal = qty * rate;
    const lineTotal = originalTotal * (1 - discountPercent / 100);
    
    totalSavings += (originalTotal - lineTotal);

    // GST Calculation (Tax Inclusive)
    if (gstPercent > 0) {
      const taxAmount = lineTotal - (lineTotal / (1 + gstPercent / 100));
      const taxableValue = lineTotal - taxAmount;

      if (!gstBreakdown[gstPercent]) {
        gstBreakdown[gstPercent] = { taxable: 0, cgst: 0, sgst: 0, tax: 0 };
      }
      gstBreakdown[gstPercent].taxable += taxableValue;
      gstBreakdown[gstPercent].cgst += taxAmount / 2;
      gstBreakdown[gstPercent].sgst += taxAmount / 2;
      gstBreakdown[gstPercent].tax += taxAmount;
    }

    const discountLabel = discountPercent > 0 ? `(-${discountPercent}%)` : '';

    return `
      <tr>
        <td colspan="4" style="font-size:12px; font-weight:700; padding-top:4px; line-height:1.2;">
          ${i + 1}. ${(item.name || item.product_name || 'Item').toUpperCase()}
        </td>
      </tr>
      <tr>
        <td style="font-size:11px; padding-bottom:4px; color:#333;" colspan="2">
          ${qty} x ₹${rate.toFixed(2)} ${discountLabel}
        </td>
        <td style="font-size:12px; font-weight:700; text-align:right; padding-bottom:4px;" colspan="2">
          ₹${lineTotal.toFixed(2)}
        </td>
      </tr>
    `;
  }).join('');

  const totalQty = items.reduce((s, i) => s + parseFloat(i.quantity || 1), 0);

  // Generate GST Tax Breakdown Rows
  const gstRowsHTML = Object.entries(gstBreakdown).map(([percent, data]) => `
    <tr>
      <td style="font-size:10px; padding:2px 0;">GST ${percent}%</td>
      <td style="font-size:10px; padding:2px 0; text-align:right;">₹${data.taxable.toFixed(2)}</td>
      <td style="font-size:10px; padding:2px 0; text-align:right;">₹${data.cgst.toFixed(2)}</td>
      <td style="font-size:10px; padding:2px 0; text-align:right;">₹${data.sgst.toFixed(2)}</td>
    </tr>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    @page {
      size: 80mm auto;
      margin: 0;
    }
    @media print {
      body {
        width: 80mm;
        padding: 4px;
        margin: 0;
      }
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', Courier, monospace;
      background: #fff;
      color: #000;
      padding: 8px;
      max-width: 290px;
      margin: 0 auto;
      line-height: 1.3;
    }
    .header { text-align: center; margin-bottom: 8px; padding-bottom: 6px; }
    .store-name { font-size: 16px; font-weight: bold; letter-spacing: 0.5px; margin-bottom: 2px; }
    .store-info { font-size: 10px; margin-top: 1px; }
    .divider { border-top: 1px dashed #000; margin: 6px 0; }
    .meta-row { display: flex; justify-content: space-between; font-size: 10px; margin-bottom: 4px; }
    .items-table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
    .items-table th { 
      font-size: 10px; text-transform: uppercase; 
      padding-bottom: 4px; border-bottom: 1px dashed #000;
      text-align: left; font-weight: bold;
    }
    .items-table th:nth-child(2), .items-table th:nth-child(3), .items-table th:nth-child(4) { text-align: right; }
    .total-section { padding-top: 4px; }
    .total-row { display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 2px; }
    .grand-total-row { display: flex; justify-content: space-between; font-size: 14px; font-weight: bold; margin-top: 4px; border-top: 1px dashed #000; padding-top: 4px; }
    .payment-badge {
      display: inline-block; border: 1px solid #000;
      padding: 2px 8px; font-size: 10px; font-weight: bold;
      margin-top: 6px; text-transform: uppercase;
    }
    .footer { text-align: center; margin-top: 12px; padding-top: 6px; border-top: 1px dashed #000; }
    .footer-text { font-size: 9px; line-height: 1.4; }
    .customer-section { padding: 4px 0; font-size: 10px; }
    .customer-name { font-weight: bold; }
    .tax-table { width: 100%; border-collapse: collapse; margin-top: 4px; }
    .tax-table th { font-size: 9px; border-bottom: 1px dashed #000; padding-bottom: 2px; font-weight: bold; text-align: right; }
    .tax-table th:first-child { text-align: left; }
  </style>
</head>
<body>
  <div class="header">
    <div class="store-name">${(business.name || 'StockBhandar Store').toUpperCase()}</div>
    ${business.address ? `<div class="store-info">${business.address}</div>` : ''}
    ${business.phone ? `<div class="store-info">Phone: ${business.phone}</div>` : ''}
    ${business.gstNumber ? `<div class="store-info">GSTIN: ${business.gstNumber}</div>` : ''}
  </div>

  <div class="divider"></div>

  <div class="meta-row">
    <span>BILL: #${saleId ? saleId.substring(0, 8).toUpperCase() : 'TEMP'}</span>
    <span>${dateStr}</span>
  </div>
  <div class="meta-row">
    <span>TIME: ${timeStr}</span>
  </div>

  ${customer ? `
  <div class="divider"></div>
  <div class="customer-section">
    <span>CUSTOMER: </span><span class="customer-name">${customer.name.toUpperCase()}</span>
    ${customer.phone ? `<br/>PHONE: ${customer.phone}` : ''}
  </div>
  ` : ''}

  <div class="divider"></div>

  <table class="items-table">
    <thead>
      <tr>
        <th style="width: 50%;">ITEM</th>
        <th style="width: 50%; text-align: right;">AMOUNT</th>
      </tr>
    </thead>
    <tbody>
      ${itemsHTML}
    </tbody>
  </table>

  <div class="divider"></div>

  <div class="total-section">
    <div class="total-row">
      <span>ITEMS COUNT:</span>
      <span>${items.length}</span>
    </div>
    <div class="total-row">
      <span>TOTAL QTY:</span>
      <span>${totalQty}</span>
    </div>
    ${totalSavings > 0 ? `
    <div class="total-row" style="font-weight: bold;">
      <span>TOTAL SAVINGS:</span>
      <span>₹${totalSavings.toFixed(2)}</span>
    </div>
    ` : ''}
    <div class="grand-total-row">
      <span>NET AMOUNT:</span>
      <span>₹${parseFloat(total).toFixed(2)}</span>
    </div>
    <div style="text-align:center;">
      <span class="payment-badge">MODE: ${paymentMethod}</span>
    </div>
  </div>

  ${Object.keys(gstBreakdown).length > 0 ? `
  <div class="divider"></div>
  <div style="font-size: 10px; font-weight: bold; margin-bottom: 2px;">TAX BREAKDOWN</div>
  <table class="tax-table">
    <thead>
      <tr>
        <th style="text-align: left;">SLAB</th>
        <th>TAXABLE</th>
        <th>CGST</th>
        <th>SGST</th>
      </tr>
    </thead>
    <tbody>
      ${gstRowsHTML}
    </tbody>
  </table>
  ` : ''}

  ${upiId ? `
  <div class="divider"></div>
  <div style="text-align:center; margin: 8px 0 4px;">
    <div style="font-size:9px; font-weight:bold; margin-bottom:4px;">SCAN QR TO PAY</div>
    <img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(`upi://pay?pa=${upiId}&pn=${encodeURIComponent(business.name || 'Store')}&am=${parseFloat(total).toFixed(2)}&cu=INR&tn=Bill${saleId ? '%20%23' + saleId : ''}`)}" 
         width="100" height="100" style="margin: 0 auto; display:block;" />
    <div style="font-size:8px; margin-top:2px;">UPI ID: ${upiId}</div>
  </div>
  ` : ''}

  <div class="footer">
    <div class="footer-text">THANK YOU FOR YOUR VISIT!</div>
    <div class="footer-text" style="margin-top:2px;">POWERED BY STOCKBHANDAR RETAIL OS</div>
  </div>
</body>
</html>
  `.trim();
};



/**
 * Print a receipt using the device's print dialog.
 */
export const printReceipt = async (receiptHTML) => {
  try {
    if (Platform.OS === 'web') {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'absolute';
      iframe.style.width = '0px';
      iframe.style.height = '0px';
      iframe.style.border = 'none';
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(receiptHTML);
      doc.close();

      await new Promise((resolve) => {
        let printed = false;
        const handlePrintEnd = () => {
          if (printed) return;
          printed = true;
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          setTimeout(() => {
            if (iframe.parentNode) {
              document.body.removeChild(iframe);
            }
            resolve();
          }, 1000);
        };

        iframe.onload = handlePrintEnd;
        if (doc.readyState === 'complete') {
          handlePrintEnd();
        }
      });
      return { success: true };
    } else {
      await Print.printAsync({ html: receiptHTML });
      return { success: true };
    }
  } catch (e) {
    console.error('Print failed:', e);
    return { success: false, error: e.message };
  }
};

/**
 * Generate a PDF and share it via the OS share sheet.
 */
export const shareReceipt = async (receiptHTML) => {
  try {
    if (Platform.OS === 'web') {
      // Web fallback: Open browser print dialog (which has Save as PDF)
      return printReceipt(receiptHTML);
    }
    const { uri } = await Print.printToFileAsync({ html: receiptHTML });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Receipt',
        UTI: 'com.adobe.pdf',
      });
      return { success: true };
    }
    return { success: false, error: 'Sharing not available on this device' };
  } catch (e) {
    console.error('Share failed:', e);
    return { success: false, error: e.message };
  }
};

/**
 * Share receipt via WhatsApp.
 * If a customer phone is provided, opens WhatsApp to that number.
 * Falls back to OS share sheet PDF if WhatsApp can't be opened.
 *
 * @param {string} receiptHTML - The receipt HTML
 * @param {string} [customerPhone] - Customer phone number (10-digit Indian)
 * @param {Object} [saleInfo] - { total, saleId, businessName }
 */
export const shareViaWhatsApp = async (receiptHTML, customerPhone, saleInfo = {}) => {
  try {
    const { 
      total = 0, 
      saleId = '', 
      businessName = 'Our Store',
      items = [],
      paymentMethod = 'Cash',
      customerName = '',
    } = saleInfo;

    const itemsStr = items.map(item => {
      const rate = parseFloat(item.price || item.unit_price || 0);
      const qty = parseFloat(item.quantity || 1);
      const lineTotal = qty * rate * (1 - (item.discountPercent || item.discount_percent || 0) / 100);
      return `▪ ${qty}x ${item.name || item.product_name || 'Item'} - ₹${lineTotal.toFixed(2)}`;
    }).join('\n');

    const customerGreeting = customerName ? `Hi ${customerName},\n\n` : '';
    const shortSaleId = saleId ? saleId.split('-')[0].toUpperCase() : '';

    const message = encodeURIComponent(
      `${customerGreeting}🧾 *Receipt from ${businessName}*\n` +
      `━━━━━━━━━━━━━━━━\n` +
      (shortSaleId ? `Bill #${shortSaleId}\n` : '') +
      `📅 ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      (itemsStr ? `${itemsStr}\n━━━━━━━━━━━━━━━━\n` : '') +
      `💰 *Total: ₹${parseFloat(total).toFixed(2)}*\n` +
      `💳 Paid via: ${paymentMethod}\n` +
      `━━━━━━━━━━━━━━━━\n` +
      `Thank you for shopping! 🙏`
    );

    const { Linking } = require('react-native');

    if (Platform.OS === 'web') {
      // Web WhatsApp link
      const phone = customerPhone ? customerPhone.replace(/\D/g, '') : '';
      const fullPhone = phone.length === 10 ? `91${phone}` : phone;
      const url = fullPhone 
        ? `https://web.whatsapp.com/send?phone=${fullPhone}&text=${message}`
        : `https://web.whatsapp.com/send?text=${message}`;
      
      await Linking.openURL(url);
      return { success: true };
    }

    // Native flow: generate PDF
    let uri;
    try {
      const res = await Print.printToFileAsync({ html: receiptHTML });
      uri = res?.uri;
    } catch (e) {
      console.warn('PDF generation not supported', e.message);
    }

    // Try to open WhatsApp with the phone number
    if (customerPhone) {
      const phone = customerPhone.replace(/\D/g, '');
      const fullPhone = phone.length === 10 ? `91${phone}` : phone;
      const whatsappUrl = `whatsapp://send?phone=${fullPhone}&text=${message}`;
      
      const { Linking } = require('react-native');
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
        // Also share the PDF via share sheet (WhatsApp text + PDF)
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          // Small delay so WhatsApp opens first
          setTimeout(async () => {
            await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Send Receipt PDF' });
          }, 1000);
        }
        return { success: true };
      }
    }

    // Fallback: share PDF via generic share sheet
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share Receipt via WhatsApp' });
      return { success: true };
    }
    return { success: false, error: 'WhatsApp not available' };
  } catch (e) {
    console.error('WhatsApp share failed:', e);
    return { success: false, error: e.message };
  }
};

/**
 * Generate a standard ESC/POS command sequence for 58mm/80mm thermal printers.
 * Returns a string containing ESC/POS commands and text.
 *
 * @param {Object} sale - The sale data object
 * @param {Object} business - The business info object
 */
export const generateEscPos = (sale = {}, business = {}) => {
  // ESC/POS Commands
  const ESC = '\u001b';
  const GS = '\u001d';
  const Initialize = ESC + '@';
  const BoldOn = ESC + 'E\u0001';
  const BoldOff = ESC + 'E\u0000';
  const Center = ESC + 'a\u0001';
  const Left = ESC + 'a\u0000';
  const Right = ESC + 'a\u0002';
  const DoubleSize = GS + '!\u0011';
  const NormalSize = GS + '!\u0000';
  const FeedAndCut = ESC + 'd\u0004' + GS + 'V\u0041\u0003';

  let r = Initialize;

  // Header
  r += Center + DoubleSize + BoldOn + (business.name || 'STORE').toUpperCase() + '\n' + NormalSize + BoldOff;
  if (business.address) r += business.address + '\n';
  if (business.phone) r += 'Tel: ' + business.phone + '\n';
  r += '--------------------------------\n';

  // Sale metadata
  const dateObj = sale.date ? new Date(sale.date) : new Date();
  const dateStr = dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  r += Left + 'Date: ' + dateStr + '\n';
  if (sale.saleId) r += 'Bill No: ' + sale.saleId + '\n';
  if (sale.customer) r += 'Cust: ' + sale.customer.name + '\n';
  r += '--------------------------------\n';

  // Items header (32 column layout for 58mm printer)
  r += Left + BoldOn + 'Item          Qty  Price   Total\n' + BoldOff;
  r += '--------------------------------\n';

  // Items
  const items = sale.items || [];
  items.forEach(item => {
    const name = (item.name || item.product_name || 'Item').substring(0, 12).padEnd(12, ' ');
    const qty = String(item.quantity).padStart(4, ' ');
    const rate = parseFloat(item.price || item.unit_price || 0).toFixed(0).padStart(6, ' ');
    const lineTotal = (item.quantity * parseFloat(item.price || item.unit_price || 0)).toFixed(0).padStart(7, ' ');
    r += `${name}${qty}${rate}${lineTotal}\n`;
  });

  r += '--------------------------------\n';

  // Totals
  r += Right + BoldOn + 'TOTAL: INR ' + parseFloat(sale.total).toFixed(2) + '\n' + BoldOff;
  
  if (business.upi_id) {
    r += Center + '\nScan QR on printed bill to pay via UPI\n';
  }
  
  r += Center + '\nThank you for shopping!\n\n\n\n' + FeedAndCut;

  return r;
};

