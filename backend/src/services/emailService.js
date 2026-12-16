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
    family: 4,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 7000,
    auth: { user, pass },
  };
}

async function sendViaResend({ recipient, replyTo, subject, textBody, htmlBody }) {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!apiKey) return null;

  const from = (process.env.RESEND_FROM || 'NEW INDIA MOTORS Website <onboarding@resend.dev>').trim();
  const payload = {
    from,
    to: [recipient],
    subject,
    text: textBody,
    html: htmlBody,
    ...(replyTo ? { reply_to: replyTo } : {}),
  };

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend HTTP ${res.status}: ${errText}`);
  }
  return { sent: true, provider: 'resend' };
}

async function sendViaBrevo({ recipient, replyTo, subject, textBody, htmlBody }) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  if (!apiKey) return null;

  const senderEmail = (process.env.BREVO_FROM || recipient).trim();
  const payload = {
    sender: { name: 'NEW INDIA MOTORS Website', email: senderEmail },
    to: [{ email: recipient }],
    subject,
    textContent: textBody,
    htmlContent: htmlBody,
    ...(replyTo ? { replyTo: { email: replyTo } } : {}),
  };

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Brevo HTTP ${res.status}: ${errText}`);
  }
  return { sent: true, provider: 'brevo' };
}

async function sendViaWebhook({ recipient, replyTo, subject, textBody, htmlBody, enquiry, modelSummary }) {
  const webhookUrl = (process.env.EMAIL_WEBHOOK_URL || '').trim();
  if (!webhookUrl) return null;

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: recipient,
      replyTo: replyTo || '',
      subject,
      text: textBody,
      html: htmlBody,
      customerName: enquiry.customerName,
      phone: enquiry.phone,
      email: enquiry.email || '',
      modelSummary,
      message: enquiry.message || '',
    }),
    signal: AbortSignal.timeout(7000),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Webhook HTTP ${res.status}: ${errText}`);
  }
  return { sent: true, provider: 'webhook' };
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

  const recipient = (
    toEmail ||
    process.env.ENQUIRY_TO_EMAIL ||
    'newindiamotors2026@gmail.com'
  ).trim();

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

  const replyTo = enquiry.email ? enquiry.email.trim() : '';

  // 1. Try HTTPS-based providers first (port 443 works on Render Free Tier where SMTP 465/587 is blocked)
  for (const fn of [sendViaWebhook, sendViaResend, sendViaBrevo]) {
    try {
      const res = await fn({
        recipient,
        replyTo,
        subject,
        textBody,
        htmlBody,
        enquiry,
        modelSummary,
      });
      if (res) return res;
    } catch (err) {
      console.error('[Email] HTTPS provider failed:', err.message);
    }
  }

  // 2. Fallback to direct SMTP (works locally and on paid cloud plans)
  const smtp = getSmtpConfig();
  if (!smtp) {
    console.warn('[Email] No email transport configured (SMTP or HTTPS); skipping automatic email notification.');
    return { sent: false, reason: 'Email transport not configured' };
  }

  const transporter = nodemailer.createTransport(smtp);

  try {
    await transporter.sendMail({
      from: `"NEW INDIA MOTORS Website" <${smtp.auth.user}>`,
      to: recipient,
      ...(replyTo ? { replyTo } : {}),
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { sent: true, provider: 'smtp' };
  } catch (err) {
    console.error('[Email] Failed to send enquiry notification:', err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendEnquiryNotification };
