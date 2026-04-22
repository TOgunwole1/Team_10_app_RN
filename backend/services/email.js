const nodemailer = require('nodemailer');
const { logger } = require('../observability/logger');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else if (process.env.EMAIL_DEV === 'ethereal') {
    // Ethereal: auto-creates a test account and gives a preview URL
    const pending = nodemailer.createTestAccount().then((account) => {
      logger.info({ user: account.user, pass: account.pass }, 'Ethereal test account created');
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: account.user, pass: account.pass },
      });
      // Wrap sendMail to log the preview URL
      const originalSend = transporter.sendMail.bind(transporter);
      transporter.sendMail = async (opts) => {
        const info = await originalSend(opts);
        const previewUrl = nodemailer.getTestMessageUrl(info);
        logger.info({ previewUrl }, '>>> View email in browser <<<');
        return info;
      };
    });
    // Return a temporary transporter that waits for setup
    transporter = {
      sendMail: async (opts) => {
        await pending;
        return transporter.sendMail(opts);
      },
    };
  } else {
    // Dev fallback: log emails to console instead of sending
    transporter = {
      sendMail: async (opts) => {
        logger.info({ to: opts.to, subject: opts.subject }, 'Email (dev mode - not sent)');
        return { messageId: `dev-${Date.now()}` };
      },
    };
    logger.info('Email service using dev console transport (set SMTP_HOST to enable real emails)');
  }

  return transporter;
}

function formatCurrency(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

async function sendOrderConfirmation({ to, order, items }) {
  const transport = getTransporter();

  const itemRows = items
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #eee">${item.title}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right">${formatCurrency(item.lineTotal)}</td>
        </tr>`
    )
    .join('\n');

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif">
  <div style="max-width:560px;margin:24px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08)">
    <div style="background:#1D61E7;padding:24px 32px">
      <h1 style="margin:0;color:#fff;font-size:22px">IGM - Order Confirmed</h1>
    </div>
    <div style="padding:24px 32px">
      <p style="color:#333;font-size:15px;line-height:1.6">
        Thank you for your purchase! Here's a summary of your order.
      </p>
      <table style="width:100%;border-collapse:collapse;margin:16px 0">
        <thead>
          <tr style="background:#f8f9fc">
            <th style="padding:8px 12px;text-align:left;font-size:13px;color:#666">Item</th>
            <th style="padding:8px 12px;text-align:center;font-size:13px;color:#666">Qty</th>
            <th style="padding:8px 12px;text-align:right;font-size:13px;color:#666">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemRows}
        </tbody>
      </table>
      <div style="border-top:2px solid #1D61E7;padding-top:12px;margin-top:8px">
        <p style="margin:4px 0;font-size:14px;color:#555">Subtotal: ${formatCurrency(order.subtotal)}</p>
        <p style="margin:4px 0;font-size:14px;color:#555">Tax: ${formatCurrency(order.tax)}</p>
        <p style="margin:8px 0 0;font-size:18px;font-weight:700;color:#1D61E7">Total: ${formatCurrency(order.total)}</p>
      </div>
      <p style="margin-top:24px;font-size:13px;color:#999">
        Order ID: ${order.id}<br>
        Date: ${new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </p>
    </div>
    <div style="background:#f8f9fc;padding:16px 32px;text-align:center">
      <p style="margin:0;font-size:12px;color:#999">Indie Game Marketplace &bull; Thank you for supporting indie developers</p>
    </div>
  </div>
</body>
</html>`;

  const text = `Order Confirmed - IGM\n\nThank you for your purchase!\n\nOrder ID: ${order.id}\n` +
    items.map((i) => `${i.title} x${i.quantity} - ${formatCurrency(i.lineTotal)}`).join('\n') +
    `\n\nSubtotal: ${formatCurrency(order.subtotal)}\nTax: ${formatCurrency(order.tax)}\nTotal: ${formatCurrency(order.total)}`;

  const result = await transport.sendMail({
    from: process.env.SMTP_FROM || '"IGM Marketplace" <noreply@igm.dev>',
    to,
    subject: `Order Confirmed - ${formatCurrency(order.total)} - IGM`,
    html,
    text,
  });

  return result;
}

module.exports = { sendOrderConfirmation, getTransporter };
