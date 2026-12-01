export type DownloadEmail = {
  to: string;
  downloadUrl: string;
  expiresAt: Date;
  orderId: string;
};

export interface Mailer {
  sendDownloadEmail(email: DownloadEmail): Promise<void>;
}

export function createMemoryMailer(): Mailer & { sent: DownloadEmail[]; failNext: boolean } {
  const state = { sent: [] as DownloadEmail[], failNext: false };
  return {
    sent: state.sent,
    get failNext() {
      return state.failNext;
    },
    set failNext(value: boolean) {
      state.failNext = value;
    },
    async sendDownloadEmail(email) {
      if (state.failNext) {
        state.failNext = false;
        throw new Error("email_failed");
      }
      state.sent.push(email);
    },
  };
}

export function renderDownloadEmail(email: DownloadEmail): { subject: string; text: string; html: string } {
  const expires = email.expiresAt.toISOString();
  const subject = "Your Christmas Complete Pack download";
  const text = [
    "Thank you for buying the Christmas Complete Pack.",
    "",
    "Your download link is below. It will expire on the date shown, and it only works for this purchase.",
    "",
    email.downloadUrl,
    "",
    `This link expires at ${expires} (UTC).`,
    `Order: ${email.orderId}`,
    "",
    "Print at 100% / Actual size. For personal, family, and classroom use. Please do not resell the files.",
    "",
    "If you did not make this purchase, you can ignore this email.",
  ].join("\n");
  const html = `<p>Thank you for buying the Christmas Complete Pack.</p>
<p>Your download link is below. It will expire on the date shown, and it only works for this purchase.</p>
<p><a href="${email.downloadUrl}">Download the Christmas Complete Pack</a></p>
<p>This link expires at ${expires} (UTC).<br/>Order: ${email.orderId}</p>
<p>Print at 100% / Actual size. For personal, family, and classroom use. Please do not resell the files.</p>
<p>If you did not make this purchase, you can ignore this email.</p>`;
  return { subject, text, html };
}

export function createResendMailer(opts: { apiKey: string; from: string }): Mailer {
  return {
    async sendDownloadEmail(email) {
      const content = renderDownloadEmail(email);
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${opts.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: opts.from,
          to: [email.to],
          subject: content.subject,
          text: content.text,
          html: content.html,
        }),
      });
      if (!response.ok) {
        const body = await response.text();
        throw new Error(`resend_failed:${response.status}:${body.slice(0, 200)}`);
      }
    },
  };
}

export function defaultMailer(config: { resendApiKey: string; fromEmail: string }): Mailer {
  if (process.env.PAYMENT_STORE === "memory") {
    return createMemoryMailer();
  }
  return createResendMailer({ apiKey: config.resendApiKey, from: config.fromEmail });
}
