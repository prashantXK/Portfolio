# Prashant Kumar — Portfolio (React + Vite)

The full portfolio as a proper **React 18 + Vite** project with a **self-hosted serverless contact form** — mail is sent by your own backend (`api/contact.js` on Vercel), with no third-party form services and no client-side secrets. Everything ships in this folder — including all project images (`public/images/`).

## What's inside
```
portfolio-react/
├── index.html            # entry (fonts, favicon, theme boot)
├── src/
│   ├── App.jsx           # layout, reveal/scrollspy/scroll effects, toast
│   ├── data.js           # ★ edit projects, skills, social links here
│   ├── index.css         # all styling
│   └── components/       # Header, Hero, Stack (3D orbit), Projects (scroll-driven cards), Contact, Snow…
├── api/contact.js        # ★ serverless email endpoint (Vercel function)
├── public/images/        # project card images (moresi, aquella, realestategin, stsdew, atc, jerusalem, vexora)
└── dist/                 # pre-built static output (npm run build regenerates it)
```

## Run locally
```bash
npm install
npm run dev      # dev server
npm run build    # production build → dist/
```

## Testing the form on your localhost (sends real mail)
`npm run dev` now runs **the real backend** — `vite.config.js` executes the exact same `api/contact.js` function that Vercel deploys, inside the dev server. One credential is needed:

1. Get `RESEND_API_KEY` (Vercel → Integrations → Resend after you deploy there, or free at [resend.com](https://resend.com) using your `prashantxkumar04@gmail.com` Gmail).
2. Create a file named `.env.local` in the project root — it stays on your machine only (git-ignored, never pushed to GitHub) — and paste the key: `RESEND_API_KEY=re_xxxxxxxx`
3. `npm run dev` → open the contact form → submit. Mail goes **from your own backend to your Gmail** — no third-party form service, same secure path as production. Health check: open `http://localhost:5173/api/contact` → `{"configured":true,...}`.

`.env.local` is git-ignored — real keys never get committed. (Alternative: `vercel dev` also works and pulls env vars from your linked Vercel project.)

## Deploy to Vercel (with the working contact form)
The form posts to `/api/contact` — a serverless function. To include it, deploy **this folder** (not just dist/):

1. Push this folder to GitHub and "Import Project" in Vercel, **or** install the CLI and run `vercel` inside this folder. Vercel auto-detects Vite and deploys `api/*.js` as functions.
2. Wire up the mail credential — **one click**: Vercel → your project → **Integrations** (Marketplace) → **Resend** → **Install**. It creates and injects `RESEND_API_KEY` into the project automatically — no manual signup, no key copy-paste. Sign in to the integration with your `prashantxkumar04@gmail.com` Gmail. The recipient is already defaulted to that address in code, so **no other env var is needed**.

   Manual alternative: sign up free at [resend.com](https://resend.com) → **API Keys** → create a key → set `RESEND_API_KEY` in Vercel → Settings → Environment Variables. Optional overrides: `CONTACT_TO` (defaults to `prashantxkumar04@gmail.com`), `CONTACT_FROM`. Free Resend tier: 100 emails/day — far more than a contact form needs.

   Or any SMTP provider instead: `SMTP_HOST` (e.g. `smtp.gmail.com`), `SMTP_PORT` (`465`), `SMTP_USER`, `SMTP_PASS` (a Gmail **App Password** — not your normal password).

3. **Redeploy** (env vars only take effect after a redeploy). The form then emails you directly through your own backend — the visitor stays on the site. If the backend is not configured yet, visitors see a clear inline notice under the form — no silent failures.

### Single delivery path (no third-party form services)
Mail goes through **your backend only** — no external apps, no mail-app handoff, no data shared with any form service. Verify your deployment any time by visiting `https://your-site/api/contact` in a browser: it reports `{ configured: true, transports: ["resend"] }` (never any secrets). Every attempt has a hard deadline: the backend gets **9 s**, then the client gives up cleanly; SMTP connections fail fast (10 s connect / 15 s socket) and Resend is tried before SMTP with automatic failover.

### Form not delivering? Checklist
1. **Is the site even public?** Vercel → Project → Settings → **Deployment Protection** → set to *Public*. If it's on, visitors (and `/api/contact`) hit a Vercel login wall instead of your site.
2. **Did you deploy the whole folder?** Open `https://your-site/api/contact` — if you see the JSON status above, the function is live. A 404/405/HTML page means only `dist/` was deployed without `api/`.
3. **Are env vars set?** The same GET shows `"configured": false` if `RESEND_API_KEY`/`SMTP_*` are missing on that deployment — add them in Vercel → Settings → Environment Variables, then **redeploy**.
4. **Check the Network tab** (F12 → Network → the `contact` request): the JSON `error`/`detail` field tells you exactly which step failed.
5. **Resend test mode:** until you verify your own domain, `CONTACT_TO` must be the **email you signed up with** — otherwise Resend returns 403 and mail never arrives.
6. **Check spam.** First-time senders (Resend's `onboarding@resend.dev`) often land in Gmail spam — open one and click "Not spam".
7. **Gmail SMTP:** the password must be a 16-character **App Password** (normal passwords always fail).

## Security of the contact endpoint
- Credentials only in environment variables — never in client code, no third-party form relay.
- Honeypot field (bots that fill it get silently dropped).
- Input sanitization + strict length limits + email format check + 20 KB payload cap.
- Rate limit: max 5 messages / 10 min / IP (per function instance).
- Same-origin check, HTML-escaped email body, `replyTo` = visitor.
- Fast-fail timeouts everywhere: a stalled SMTP host or dead API can never hang a visitor.

## Seasonal effects (automatic)
Falling snow all winter (**Dec 1 – Mar 19**) + santa hats on every button (**Dec 1 – Dec 25** only). Date-based in the browser, so it just works on Vercel. Logic lives in `src/components/Snow.jsx`.

## Customising
- **Projects:** edit `src/data.js` (`CLIENT` — now 6 cards — and `LAB`). Cover images live in `public/images/` — replace the files (keep names) or change the `img` path.
- **Social links:** `SOCIALS` at the top of `src/data.js` — used in the hero, contact section and footer.
- **Skills / tabs:** `SKILLS` and `CATS` in `src/data.js`.
- **Resume:** put `resume.pdf` in `public/` — the hero "Download Resume" button links to it.
- **Colors:** CSS variables at the top of `src/index.css`.
- Card covers zoom smoothly on hover; Visit Site buttons open the real project URLs.