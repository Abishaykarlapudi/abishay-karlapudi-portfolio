const fields = { name: 100, email: 254, subject: 160, message: 3000 };
export function isEmail(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(value);
}
export function parseContact(body) {
  if (!body || typeof body !== 'object') return null;
  const result = {};
  for (const [name, max] of Object.entries(fields)) {
    if (typeof body[name] !== 'string') return null;
    const value = body[name].trim();
    if (!value || value.length > max || /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value) ||
        (name !== 'message' && /[\r\n\t]/.test(value))) return null;
    result[name] = value;
  }
  return isEmail(result.email) ? result : null;
}
export function mailConfig(env) {
  const key = env.PORTFOLIO_BREVO_API_KEY?.trim();
  const sender = env.PORTFOLIO_MAIL_FROM?.trim();
  const inbox = env.PORTFOLIO_CONTACT_INBOX?.trim();
  return key && isEmail(sender) && isEmail(inbox) ? { key, sender, inbox } : null;
}
export async function sendContactNotice({ key, sender, inbox }, contact, fetcher = fetch) {
  const replyTo = { email: contact.email, name: contact.name };
  const textContent = [
    'A visitor sent a message through your portfolio.',
    '', 'Name: ' + contact.name, 'Email: ' + contact.email,
    'Subject: ' + contact.subject, '', contact.message
  ].join('\n');
  try {
    const res = await fetcher('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        sender: { email: sender, name: 'Portfolio contact form' },
        to: [{ email: inbox }], replyTo, subject: 'New portfolio contact message', textContent,
        tags: ['portfolio-contact']
      })
    });
    return { ok: res.status === 201, retry: res.status === 429 || res.status >= 500, providerStatus: res.status };
  } catch {
    // An ambiguous network failure might have occurred after acceptance. Avoid blindly resending it.
    return { ok: false, retry: false, providerStatus: 'network-unknown' };
  }
}
export function makeLimiter({ windowMs, perClient, globalMax, clock = Date.now }) {
  let windowStart = clock(), total = 0;
  const counts = new Map();
  return (client) => {
    const now = clock();
    if (now - windowStart >= windowMs) {
      windowStart = now; total = 0; counts.clear();
    }
    const count = counts.get(client) || 0;
    if (count >= perClient || total >= globalMax) return Math.max(1, Math.ceil((windowMs - (now - windowStart)) / 1000));
    counts.set(client, count + 1); total += 1; return 0;
  };
}
