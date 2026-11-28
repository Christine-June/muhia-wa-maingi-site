import { useState } from 'react';
import { PillButton } from './ui.jsx';
import { SOCIALS } from './icons.jsx';
import { formatCount, totalReach } from '../lib/format.js';

const NAV = [
  ['#home', 'Home'],
  ['#about', 'About Me'],
  ['#videos', 'Videos'],
  ['#brands', 'Brands'],
  ['#services', 'Services'],
];

export default function Contact({ site }) {
  const empty = { name: '', email: '', brand: '', message: '', website: '', consent: false };
  const [form, setForm] = useState(empty);
  const [status, setStatus] = useState({ state: 'idle', msg: '' });
  const { email, phone } = site.contact || {};
  const reach = formatCount(totalReach(site.stats));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ state: 'sending', msg: '' });
    try {
      const r = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Could not send right now.');
      setForm(empty);
      setStatus({ state: 'sent', msg: "Thanks! Your message has been received. We'll get back to you soon." });
    } catch (err) {
      setStatus({ state: 'error', msg: err.message });
    }
  };

  const input =
    'w-full rounded-2xl border-0 bg-white/90 px-4 py-3.5 text-sm text-brand-ink placeholder:text-brand-ink/40 ring-1 ring-brand-pink focus:outline-none focus:ring-2 focus:ring-brand-red';

  return (
    <footer id="contact" className="px-3 pb-3 pt-16 sm:px-6">
      <div className="hero-grid relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-gradient-to-b from-brand-pink to-brand-blush px-6 pb-8 pt-14 sm:px-10 lg:px-16 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <h2 className="text-4xl font-semibold leading-tight tracking-tight text-brand-ink sm:text-5xl">
              Ready to put your brand in front of {reach}+ people?
            </h2>
            <p className="mt-5 max-w-md text-lg text-brand-ink/70">
              Tell me about your brand and what you want to achieve. Let's create something people actually watch.
            </p>
            <div className="mt-8 space-y-2 text-lg font-medium text-brand-ink">
              {email && (
                <a href={`mailto:${email}`} className="block hover:text-brand-red">
                  {email}
                </a>
              )}
              {phone && (
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="block hover:text-brand-red">
                  {phone}
                </a>
              )}
              <p className="text-sm font-normal text-brand-ink/60">MWM Network LTD · Kenya</p>
            </div>
          </div>

          <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
            <input required className={input} placeholder="Your name" value={form.name} onChange={set('name')} />
            <input required type="email" className={input} placeholder="Email" value={form.email} onChange={set('email')} />
            <input className={`${input} sm:col-span-2`} placeholder="Brand / Company" value={form.brand} onChange={set('brand')} />
            <textarea
              required
              rows={5}
              className={`${input} resize-none sm:col-span-2`}
              placeholder="Tell me about your campaign"
              value={form.message}
              onChange={set('message')}
            />
            <label className="flex items-start gap-2.5 text-sm text-brand-ink/70 sm:col-span-2">
              <input
                type="checkbox"
                required
                checked={form.consent}
                onChange={(e) => setForm((f) => ({ ...f, consent: e.target.checked }))}
                className="mt-0.5 h-4 w-4 shrink-0 accent-brand-red"
              />
              <span>
                I agree that MWM Network LTD may use my details only to reply to this enquiry, as explained in the{' '}
                <a href="/privacy" className="font-medium text-brand-red underline">
                  Privacy Policy
                </a>
                .
              </span>
            </label>
            {/* honeypot: hidden from people, bots fill it in */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} className="hidden" aria-hidden />
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <PillButton type="submit" disabled={status.state === 'sending'}>
                {status.state === 'sending' ? 'Sending…' : 'Send enquiry'}
              </PillButton>
              {status.msg && (
                <p role="status" className={`text-sm ${status.state === 'error' ? 'text-brand-red' : 'text-green-700'}`}>
                  {status.msg}
                  {status.state === 'error' && email && (
                    <>
                      {' '}Or email <a className="underline" href={`mailto:${email}`}>{email}</a>.
                    </>
                  )}
                </p>
              )}
            </div>
          </form>
        </div>

        <div className="mt-16 flex flex-wrap justify-center gap-2">
          {NAV.map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full bg-white/60 px-4 py-1.5 text-sm font-medium text-brand-ink/75 ring-1 ring-white transition hover:text-brand-red"
            >
              {label}
            </a>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-brand-ink/10 pt-6 text-sm text-brand-ink/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Muhia Wa Maingi · MWM Network LTD ·{' '}
            <a href="/privacy" className="hover:text-brand-red hover:underline">
              Privacy Policy
            </a>
          </p>
          <div className="flex items-center gap-2">
            {SOCIALS.filter((s) => site.socials[s.key]).map(({ key, label, Icon }) => (
              <a
                key={key}
                href={site.socials[key]}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-10 w-10 place-items-center rounded-full bg-white text-brand-ink shadow-soft transition hover:bg-brand-red hover:text-white"
              >
                <Icon size={17} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
