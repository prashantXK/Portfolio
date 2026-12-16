import { useState } from "react";
import { EMAIL, SOCIALS } from "../data.js";
import { toast } from "../toast.js";
import Hat from "./Hat.jsx";

// Delivery: YOUR backend only — api/contact.js (the exact function Vercel deploys,
// also run by `npm run dev` on localhost through vite.config.js).
// No third-party form services, no client-side secrets, no mail-app handoffs.
//
// One credential required: RESEND_API_KEY (Vercel Resend integration on deploy;
// locally put it in .env.local — git-ignored). See README.

const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

const sendViaApi = async (payload) => {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 9000); // hard deadline — never hang
  try {
    const r = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ac.signal,
    });
    const j = await r.json().catch(() => ({}));
    if (r.ok && j.ok) return { ok: true };
    if (r.status === 400) return { ok: false, kind: "input", message: j.error || "" };
    if (r.status === 429) return { ok: false, kind: "busy", message: j.error || "" };
    return { ok: false, kind: "down", message: j.error || "" }; // unconfigured / failed / non-JSON
  } catch {
    return { ok: false, kind: "down", message: "" }; // network error or 9 s deadline hit
  } finally {
    clearTimeout(timer);
  }
};

export default function Contact() {
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const f = e.currentTarget, d = new FormData(f);
    setSending(true);
    setErr("");
    try {
      if (d.get("website")) return; // honeypot filled → silently drop the bot
      const a = await sendViaApi({
        name: d.get("name"), email: d.get("email"),
        subject: d.get("subject"), message: d.get("message"),
        website: d.get("website"),
      });
      if (a.ok) {
        toast("Message sent — I'll get back to you soon!");
        f.reset();
        return;
      }
      if (a.kind === "input" || a.kind === "busy") {
        setErr(a.message || "Please check the fields and try again.");
      } else {
        // Backend unreachable / not configured / send failed — say exactly what to do.
        setErr(isLocal
          ? `${a.message || "The mail backend isn't reachable on localhost."} Local fix: create a .env.local file with RESEND_API_KEY (see README → "Testing the form on your localhost") and restart npm run dev.`
          : `Couldn't send right now — please email me directly at ${EMAIL}.`);
      }
      toast("Couldn't send — see the note under the form.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="contact" className="section alt">
      <div className="container contact-grid">
        <div className="contact-copy">
          <p className="eyebrow reveal">Contact</p>
          <h2 className="h2 reveal">Have a <span className="serif grad">project</span> in mind?</h2>
          <p className="lead reveal">Let’s build something useful, fast and beautiful.</p>
          <p className="reveal">Whether you need a React website, WordPress development, API integration or a custom web experience, let’s talk.</p>
          <div className="c-rows reveal">
            <a className="c-row" href={`mailto:${EMAIL}`}><span className="c-ic"><svg className="ic" aria-hidden="true"><use href="#i-mail" /></svg></span><span>{EMAIL}</span></a>
            {SOCIALS.map(([label, href, icon]) => (
              <a className="c-row" key={label} href={href} target="_blank" rel="noopener">
                <span className="c-ic"><svg className="ic" aria-hidden="true"><use href={`#${icon}`} /></svg></span>
                <span>{label}</span>
              </a>
            ))}
          </div>
        </div>
        <form className="form-card reveal" onSubmit={onSubmit}>
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
            style={{ position: "absolute", left: "-9999px", width: 0, height: 0, opacity: 0 }} />
          <div className="form-row">
            <div className="field"><label htmlFor="f-name">Name</label><input id="f-name" name="name" required /></div>
            <div className="field"><label htmlFor="f-email">Email</label><input id="f-email" name="email" type="email" required /></div>
          </div>
          <div className="field"><label htmlFor="f-subject">Subject</label><input id="f-subject" name="subject" required /></div>
          <div className="field"><label htmlFor="f-msg">Message</label><textarea id="f-msg" name="message" required /></div>
          <button className="btn btn-primary" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Send Message"} <Hat /><svg className="ic" aria-hidden="true"><use href="#i-send" /></svg>
          </button>
          {err ? <p className="form-err" role="alert">{err}</p> : null}
        </form>
      </div>
    </section>
  );
}
