import 'server-only';

export type EmailResult = { ok: true } | { ok: false; error: string };

/**
 * Sends through Resend's HTTP API (no SDK). Needs RESEND_API_KEY and, for real recipients,
 * EMAIL_FROM on a domain verified in Resend. Locally without a key, emails are printed to the server log.
 */
export async function sendEmail(msg: { to: string | string[]; subject: string; text: string; html?: string; replyTo?: string }): Promise<EmailResult> {
  // RESEND_API_KEY2 is accepted too: Vercel won't rename a saved sensitive variable.
  const key = process.env.RESEND_API_KEY || process.env.RESEND_API_KEY2;
  if (!key) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[email:dev] to=${[msg.to].flat().join(', ')}\nsubject: ${msg.subject}\n${msg.text}\n`);
      return { ok: true };
    }
    return { ok: false, error: 'Email is not set up yet (RESEND_API_KEY is missing).' };
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM || 'Gecko Solutions <onboarding@resend.dev>',
        to: [msg.to].flat(), subject: msg.subject, text: msg.text, html: msg.html,
        ...(msg.replyTo ? { reply_to: msg.replyTo } : {}),
      }),
    });
    if (!res.ok) return { ok: false, error: `Resend ${res.status}: ${(await res.text()).slice(0, 300)}` };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
