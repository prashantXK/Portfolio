// Vercel serverless function — POST /api/contact
// Sends the portfolio contact form straight to your inbox.
// The visitor never leaves the site and no mail app ever opens.
//
// SETUP (one step): install the Resend integration from the Vercel Marketplace
// (Project → Integrations → Resend → Install). It creates and injects
// RESEND_API_KEY automatically — no manual signup, no copy-pasting keys.
// Then redeploy. That's it.
//
// Optional overrides (Vercel → Settings → Environment Variables):
//    CONTACT_TO       defaults to prashantxkumar04@gmail.com
//                     NOTE: until you verify your own domain in Resend, the
//                     Resend account must belong to that same Gmail address.
//    CONTACT_FROM     custom sender, e.g. "Portfolio <hi@yourdomain.com>"
//    SMTP_HOST/PORT/USER/PASS   any SMTP provider instead of Resend
//
// Credentials live ONLY in environment variables — never in this file or the client bundle.

import nodemailer from "nodemailer";

const RATE = new Map();
const WINDOW = 10 * 60 * 1000; // 10 min sliding window
const MAX = 5;                 // max messages per window per IP

const clean = (s) =>
  String(s == null ? "" : s)
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F<>]/g, " ") // strip control chars + angle brackets (keep \n)
    .replace(/\s+/g, " ")
    .trim();

const esc = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The recipient is fixed to the site owner's inbox (overridable via CONTACT_TO) —
// never attacker-controlled, so this endpoint can never be used to email anyone else.
const DEFAULT_TO = "prashantxkumar04@gmail.com";

async function sendResend(env, { email, subj, text, html }) {
  const from = env.CONTACT_FROM || "Portfolio Contact <onboarding@resend.dev>";
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [env.CONTACT_TO || DEFAULT_TO],
      reply_to: email,
      subject: subj,
      text,
      html,
    }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 300)}`);
}

async function sendSMTP(env, { email, subj, text, html }) {
  const port = +(env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    // fail fast — a wrong host/port must not hang the request for ~30s
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });
  await transporter.sendMail({
    from: `"Portfolio Contact" <${env.SMTP_USER}>`,
    to: env.CONTACT_TO || DEFAULT_TO,
    replyTo: email,
    subject: subj,
    text,
    html,
  });
}

export default async function handler(req, res) {
  // Health / config check for the site owner — visit /api/contact in the browser.
  // Reports which transports are wired up. No secrets, ever.
  if (req.method === "GET") {
    const env = process.env;
    const t = [];
    if (env.RESEND_API_KEY) t.push("resend");
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) t.push("smtp");
    return res.status(200).json({ ok: true, service: "contact", configured: t.length > 0, transports: t });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, GET");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  // payload cap — reject oversized bodies before doing any work
  if (+(req.headers["content-length"] || 0) > 20000) {
    return res.status(413).json({ ok: false, error: "Payload too large." });
  }

  // basic same-origin check (origin must match the deployment host)
  const origin = req.headers.origin || "";
  const host = req.headers.host || "";
  if (origin && !origin.includes(host)) {
    return res.status(403).json({ ok: false, error: "Forbidden" });
  }

  // rate limit (per serverless instance — stops obvious spam bursts)
  const ip = String(req.headers["x-forwarded-for"] || "anon").split(",")[0].trim();
  const now = Date.now();
  for (const k of RATE.keys()) if (now - RATE.get(k).first > WINDOW) RATE.delete(k);
  const rec = RATE.get(ip);
  if (rec && now - rec.first < WINDOW && rec.n >= MAX) {
    return res.status(429).json({ ok: false, error: "Too many messages — please try again later." });
  }
  const cur = rec && now - rec.first < WINDOW ? rec : { first: now, n: 0 };
  cur.n++;
  RATE.set(ip, cur);

  let b = req.body || {};
  if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } }

  // honeypot: real users never fill this hidden field — bots do. Pretend success.
  if (b.website) return res.status(200).json({ ok: true });

  const name = clean(b.name), email = clean(b.email), subject = clean(b.subject), message = clean(b.message);
  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: "Name, email and message are required." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return res.status(400).json({ ok: false, error: "Invalid email address." });
  }
  if (name.length > 100 || subject.length > 150 || message.length > 5000) {
    return res.status(400).json({ ok: false, error: "One of the fields is too long." });
  }

  const env = process.env;
  // try every configured transport in order — Resend first (fast HTTP), SMTP as backup
  const transports = [];
  if (env.RESEND_API_KEY) transports.push(["resend", sendResend]);
  if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) transports.push(["smtp", sendSMTP]);
  if (!transports.length) {
    console.error("No mail transport configured (install the Resend integration or set SMTP_* env vars)");
    return res.status(500).json({ ok: false, error: "Email service is not configured yet." });
  }

  const base = subject || "Project inquiry";
  const subj = ("[Portfolio] " + base).slice(0, 180);
  const payload = {
    email,
    subj,
    text: `Name: ${name}\nEmail: ${email}\nSubject: ${base}\n\n${message}`,
    html: `<p><b>Name:</b> ${esc(name)}</p><p><b>Email:</b> ${esc(email)}</p><p><b>Subject:</b> ${esc(base)}</p><p>${esc(message).replace(/\n/g, "<br>")}</p>`,
  };

  let lastErr = "unknown";
  for (const [label, fn] of transports) {
    try {
      await fn(env, payload);
      return res.status(200).json({ ok: true, via: label });
    } catch (e) {
      lastErr = `${label}: ${(e && e.message) || e}`;
      console.error("send failed:", lastErr);
    }
  }
  // Owner-facing hint (visible in devtools/JSON); visitors get the friendly line below.
  const hint = /resend/i.test(lastErr) && /\b403\b|\b422\b/.test(lastErr)
    ? "Resend rejected the send — in test mode CONTACT_TO must be the email you signed up with (verify a domain to lift this)."
    : "Could not send the message right now — please try again or email me directly.";
  return res.status(500).json({ ok: false, error: hint, detail: lastErr.slice(0, 300) });
};
