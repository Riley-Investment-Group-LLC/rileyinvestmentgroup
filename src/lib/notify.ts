type MailInput = {
  to: string;
  subject: string;
  text: string;
};

export async function notifyOwner(input: Omit<MailInput, "to"> & { to?: string }): Promise<boolean> {
  const to = input.to || process.env.OWNER_NOTIFY_EMAIL || process.env.CONTACT_TO_EMAIL;
  if (!to) return false;
  return sendMail({ to, subject: input.subject, text: input.text });
}

async function sendMail(input: MailInput): Promise<boolean> {
  const host = process.env.SMTP_HOST;
  const from = process.env.SMTP_FROM || process.env.CONTACT_TO_EMAIL;
  if (!host || !from) {
    console.info("Email is not configured; notification stored only.", { subject: input.subject });
    return false;
  }

  // SMTP is optional. Use a minimal STARTTLS-free path only when the owner supplies a relay.
  // Credentials stay in environment variables and are never logged.
  const nodemailerAvailable = await loadNodemailer();
  if (!nodemailerAvailable) {
    console.info("SMTP_HOST is set but no mail transport is installed.");
    return false;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailerAvailable.createTransport({
    host,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  await transporter.sendMail({
    from,
    to: input.to,
    subject: input.subject,
    text: input.text,
  });
  return true;
}

async function loadNodemailer(): Promise<typeof import("nodemailer") | null> {
  try {
    return await import("nodemailer");
  } catch {
    return null;
  }
}
