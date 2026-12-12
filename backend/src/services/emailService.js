const nodemailer = require('nodemailer');

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getSmtpConfig() {
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '').trim();
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);

  if (!user || !pass) {
    return null;
  }

  return {
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  };
}

async function sendEnquiryNotification({
  enquiry,
  brandName = '',
  productName = '',
  toEmail = '',
}) {
  if (process.env.NODE_ENV === 'test') {
    return { sent: false, reason: 'Skipped in test mode' };
  }

  const smtp = getSmtpConfig();
  if (!smtp) {
    console.warn('[Email] SMTP_USER or SMTP_PASS not set; skipping automatic email notification.');
    return { sent: false, reason: 'SMTP credentials not configured' };
  }

  const recipient = (
    toEmail ||
    process.env.ENQUIRY_TO_EMAIL ||
    'newindiamotors2026@gmail.com'
  ).trim();

  const transporter = nodemailer.createTransport(smtp);

  const modelSummary = [brandName, productName, enquiry.selectedVariant]
    .filter(Boolean)
    .join(' — ');

  const subject = modelSummary
    ? `New Scooter Enquiry: ${modelSummary} (${enquiry.customerName})`
    : `New Showroom Enquiry from ${enquiry.customerName}`;

  const textBody = [
    'NEW INDIA MOTORS - Customer Enquiry',
    '------------------------------------',
    `Customer Name : ${enquiry.customerName}`,
    `Phone Number  : ${enquiry.phone}`,
    `Customer Email: ${enquiry.email || 'Not provided'}`,
    `Scooter Model : ${modelSummary || 'General Showroom Enquiry'}`,
    `Message       : ${enquiry.message || 'No message provided'}`,
    `Submitted At  : ${new Date(enquiry.createdAt || Date.now()).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
    })}`,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #081328; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">NEW INDIA MOTORS — New Enquiry</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #38bdf8;">Sales | Service | Spares • Chennimalai</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #0f172a;">
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; width: 140px;"><strong>Customer Name</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.customerName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Phone Number</strong></td>
            <td style="padding: 8px 0;"><a href="tel:${escapeHtml(enquiry.phone)}" style="color: #0284c7; font-weight: bold;">${escapeHtml(enquiry.phone)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Customer Email</strong></td>
            <td style="padding: 8px 0;">${escapeHtml(enquiry.email || 'Not provided')}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b;"><strong>Scooter Interest</strong></td>
            <td style="padding: 8px 0; font-weight: bold;">${escapeHtml(modelSummary || 'General Showroom Enquiry')}</td>
          </tr>
        </table>
        <div style="margin-top: 16px; padding: 14px; background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;">
          <div style="font-size: 12px; color: #64748b; margin-bottom: 6px;"><strong>Message</strong></div>
          <div style="font-size: 14px; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(enquiry.message || 'No message provided')}</div>
        </div>
      </div>
    </div>
  `;

  try {
    await transporter.sendMail({
      from: `"NEW INDIA MOTORS Website" <${smtp.auth.user}>`,
      to: recipient,
      ...(enquiry.email ? { replyTo: enquiry.email } : {}),
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true };
  } catch (err) {
    console.error('[Email] Failed to send enquiry notification:', err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendEnquiryNotification };
