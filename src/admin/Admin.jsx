import { useEffect, useRef, useState } from 'react';
import { SOCIALS } from '../components/icons.jsx';

const KEY = 'mwm-admin-session';

// Shrinks an uploaded logo so it can be stored with the site content.
function resizeImage(file, max = 320) {
  return new Promise((resolve, reject) => {
    if (file.type === 'image/svg+xml') {
      const r = new FileReader();
      r.onload = () => resolve(r.result);
      r.onerror = reject;
      r.readAsDataURL(file);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/webp', 0.88));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = () => reject(new Error('Could not read that image'));
    img.src = URL.createObjectURL(file);
  });
}

const input =
  'w-full rounded-xl border-0 bg-white px-3.5 py-2.5 text-sm text-brand-ink ring-1 ring-brand-pink placeholder:text-brand-ink/35 focus:outline-none focus:ring-2 focus:ring-brand-red';
const btn = 'rounded-full px-4 py-2 text-sm font-medium transition disabled:opacity-50';

function Card({ title, subtitle, children }) {
  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-card ring-1 ring-white">
      <h2 className="text-lg font-semibold text-brand-ink">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-brand-ink/60">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Login({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const r = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Wrong password');
      sessionStorage.setItem(KEY, data.token); // only a temporary session token is kept, never the password
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white/90 p-8 shadow-card">
        <img src="/muhia-square.jpg" alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-brand-red" />
        <h1 className="mt-4 text-2xl font-semibold text-brand-ink">Site admin</h1>
        <p className="mt-1 text-sm text-brand-ink/60">Manage brands, stats and links.</p>
        <input
          type="password"
          className={`${input} mt-6`}
          placeholder="Admin password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        {error && <p className="mt-2 text-sm text-brand-red">{error}</p>}
        <button disabled={busy} className={`${btn} mt-4 w-full bg-brand-ink py-3 text-white hover:bg-black`}>
          {busy ? 'Checking…' : 'Log in'}
        </button>
      </form>
    </div>
  );
}

function BrandForm({ onAdd }) {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [logo, setLogo] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const pickFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLogo(await resizeImage(file));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  const add = () => {
    if (!name.trim()) return setError('Brand name is required');
    onAdd({ id: crypto.randomUUID(), name: name.trim(), url: url.trim(), logo, featured: false });
    setName('');
    setUrl('');
    setLogo('');
    setError('');
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="rounded-2xl bg-brand-blush p-4">
      <p className="mb-3 text-sm font-semibold text-brand-ink">Add a new brand</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={input} placeholder="Brand name *" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={input} placeholder="Website (optional)" value={url} onChange={(e) => setUrl(e.target.value)} />
        <div className="flex items-center gap-3 sm:col-span-2">
          <label className={`${btn} cursor-pointer bg-white text-brand-ink ring-1 ring-brand-pink hover:ring-brand-red`}>
            {logo ? 'Change logo' : 'Upload logo'}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickFile} />
          </label>
          {logo ? (
            <img src={logo} alt="" className="h-10 max-w-[120px] rounded bg-white object-contain p-1" />
          ) : (
            <span className="text-xs text-brand-ink/50">PNG/SVG with transparent background looks best. Optional: the name shows if no logo.</span>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-brand-red">{error}</p>}
      <button onClick={add} className={`${btn} mt-4 bg-brand-red text-white hover:bg-brand-deep`}>
        + Add brand
      </button>
    </div>
  );
}

function BrandRow({ brand, index, total, onChange, onMove, onRemove }) {
  const replaceLogo = async (e) => {
    const file = e.target.files?.[0];
    if (file) onChange({ ...brand, logo: await resizeImage(file) });
  };
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 ring-1 ring-brand-pink/60 sm:flex-row sm:items-center">
      <label className="grid h-14 w-28 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl bg-brand-mist ring-1 ring-brand-pink/60" title="Click to change logo">
        {brand.logo ? (
          <img src={brand.logo} alt="" className="max-h-12 max-w-[100px] object-contain" />
        ) : (
          <span className="px-2 text-center text-[11px] text-brand-ink/50">No logo · click to add</span>
        )}
        <input type="file" accept="image/*" className="hidden" onChange={replaceLogo} />
      </label>
      <div className="grid flex-1 gap-2 sm:grid-cols-2">
        <input className={input} value={brand.name} onChange={(e) => onChange({ ...brand, name: e.target.value })} />
        <input className={input} placeholder="Website" value={brand.url} onChange={(e) => onChange({ ...brand, url: e.target.value })} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex items-center gap-1.5 text-xs font-medium text-brand-ink/70">
          <input
            type="checkbox"
            checked={brand.featured}
            onChange={(e) => onChange({ ...brand, featured: e.target.checked })}
            className="h-4 w-4 accent-brand-red"
          />
          Main partner
        </label>
        <button disabled={index === 0} onClick={() => onMove(-1)} className={`${btn} bg-brand-mist px-3`} aria-label="Move up">↑</button>
        <button disabled={index === total - 1} onClick={() => onMove(1)} className={`${btn} bg-brand-mist px-3`} aria-label="Move down">↓</button>
        {brand.logo && (
          <button onClick={() => onChange({ ...brand, logo: '' })} className={`${btn} bg-brand-mist px-3 text-xs`}>
            Remove logo
          </button>
        )}
        <button
          onClick={() => window.confirm(`Remove ${brand.name}?`) && onRemove()}
          className={`${btn} bg-brand-blush px-3 text-brand-red hover:bg-brand-pink`}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function Enquiries({ password }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    fetch('/api/enquiries', { headers: { Authorization: `Bearer ${password}` } })
      .then((r) => {
        if (r.status === 401) {
          sessionStorage.removeItem(KEY);
          window.location.reload();
        }
        return r.ok ? r.json() : Promise.reject(new Error('Could not load enquiries'));
      })
      .then(setList)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return;
    const r = await fetch(`/api/enquiries/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${password}` } });
    if (r.ok) setList(await r.json());
  };

  return (
    <Card title={`Enquiries${list ? ` (${list.length})` : ''}`} subtitle="Messages sent through the contact form on the website.">
      <div className="mb-3 flex justify-end">
        <button onClick={load} className={`${btn} bg-brand-mist text-brand-ink`}>
          Refresh
        </button>
      </div>
      {error && <p className="text-sm text-brand-red">{error}</p>}
      {list && list.length === 0 && <p className="text-sm text-brand-ink/50">No enquiries yet.</p>}
      <div className="space-y-3">
        {list?.map((e) => (
          <div key={e.id} className="rounded-2xl bg-white p-4 ring-1 ring-brand-pink/60">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-brand-ink">
                  {e.name} {e.brand && <span className="font-normal text-brand-ink/60">· {e.brand}</span>}
                </p>
                <a href={`mailto:${e.email}`} className="text-sm text-brand-red hover:underline">
                  {e.email}
                </a>
              </div>
              <span className="text-xs text-brand-ink/50">{new Date(e.createdAt).toLocaleString('en-KE')}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-brand-ink/80">{e.message}</p>
            <div className="mt-3 flex gap-2">
              <a
                href={`mailto:${e.email}?subject=${encodeURIComponent('Re: your enquiry to Muhia Wa Maingi')}`}
                className={`${btn} bg-brand-ink text-white hover:bg-black`}
              >
                Reply
              </a>
              <button onClick={() => remove(e.id)} className={`${btn} bg-brand-blush text-brand-red hover:bg-brand-pink`}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Admin() {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    document.title = 'Admin';
    return () => meta.remove();
  }, []);
  const [password, setPassword] = useState(() => sessionStorage.getItem(KEY) || '');
  const [site, setSite] = useState(null);
  const [status, setStatus] = useState({ type: '', msg: '' });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!password) return;
    fetch('/api/site')
      .then((r) => r.json())
      .then(setSite)
      .catch(() => setStatus({ type: 'error', msg: 'Could not load site content. Is the server running?' }));
  }, [password]);

  useEffect(() => {
    const warn = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!password) return <Login onLogin={setPassword} />;
  if (!site) return <div className="grid min-h-screen place-items-center text-brand-ink/60">{status.msg || 'Loading…'}</div>;

  const update = (fn) => {
    setSite((s) => fn(structuredClone(s)));
    setDirty(true);
    setStatus({ type: '', msg: '' });
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await fetch('/api/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${password}` },
        body: JSON.stringify(site),
      });
      const data = await r.json();
      if (r.status === 401) {
        sessionStorage.removeItem(KEY);
        setPassword('');
        return;
      }
      if (!r.ok) throw new Error(data.error || 'Save failed');
      setSite(data);
      setDirty(false);
      setStatus({ type: 'ok', msg: 'Saved! Changes are live on the website.' });
    } catch (err) {
      setStatus({ type: 'error', msg: err.message });
    } finally {
      setSaving(false);
    }
  };

  const logout = () => {
    fetch('/api/logout', { method: 'POST', headers: { Authorization: `Bearer ${password}` } }).catch(() => {});
    sessionStorage.removeItem(KEY);
    setPassword('');
    setSite(null);
  };

  return (
    <div className="min-h-screen pb-32">
      <header className="sticky top-0 z-20 border-b border-brand-pink/60 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img src="/muhia-square.jpg" alt="" className="h-9 w-9 rounded-full object-cover" />
            <span className="font-semibold text-brand-ink">Site admin</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className={`${btn} bg-brand-mist text-brand-ink`}>
              View site ↗
            </a>
            <button onClick={logout} className={`${btn} text-brand-ink/60 hover:text-brand-ink`}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-8">
        <Enquiries password={password} />
        <Card title="Brands" subtitle="Add brands as you work with them. Tick “Main partner” to feature a brand in a big card at the top.">
          <BrandForm onAdd={(b) => update((s) => ((s.brands = [...s.brands, b]), s))} />
          <div className="mt-5 space-y-3">
            {site.brands.length === 0 && <p className="text-sm text-brand-ink/50">No brands yet.</p>}
            {site.brands.map((brand, i) => (
              <BrandRow
                key={brand.id}
                brand={brand}
                index={i}
                total={site.brands.length}
                onChange={(b) => update((s) => ((s.brands[i] = b), s))}
                onRemove={() => update((s) => (s.brands.splice(i, 1), s))}
                onMove={(dir) =>
                  update((s) => {
                    const [item] = s.brands.splice(i, 1);
                    s.brands.splice(i + dir, 0, item);
                    return s;
                  })
                }
              />
            ))}
          </div>
        </Card>

        <Card title="Follower counts" subtitle='Use short numbers like "203K" or "1.2M". The total reach is calculated automatically.'>
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIALS.map(({ key, label, unit }) => (
              <label key={key} className="block">
                <span className="mb-1.5 block text-xs font-medium text-brand-ink/70">
                  {label} {unit.toLowerCase()}
                </span>
                <input className={input} value={site.stats[key]} onChange={(e) => update((s) => ((s.stats[key] = e.target.value), s))} />
              </label>
            ))}
          </div>
        </Card>

        <Card title="Social links" subtitle="Full profile links. Icons appear in the footer and on the stat chips once a link is added.">
          <div className="grid gap-4 sm:grid-cols-2">
            {SOCIALS.map(({ key, label }) => (
              <label key={key} className="block">
                <span className="mb-1.5 block text-xs font-medium text-brand-ink/70">{label}</span>
                <input
                  className={input}
                  placeholder={`https://…`}
                  value={site.socials[key]}
                  onChange={(e) => update((s) => ((s.socials[key] = e.target.value), s))}
                />
              </label>
            ))}
          </div>
        </Card>

        <Card title="Contact details" subtitle="Shown in the contact section of the website.">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-brand-ink/70">Email</span>
              <input className={input} type="email" value={site.contact.email} onChange={(e) => update((s) => ((s.contact.email = e.target.value), s))} />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-brand-ink/70">Phone (optional)</span>
              <input className={input} value={site.contact.phone} onChange={(e) => update((s) => ((s.contact.phone = e.target.value), s))} />
            </label>
          </div>
        </Card>

        <p className="text-center text-xs text-brand-ink/50">
          The “Latest episodes” section updates from YouTube automatically. Nothing to do here.
        </p>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-pink/60 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
          <p className={`text-sm ${status.type === 'error' ? 'text-brand-red' : status.type === 'ok' ? 'text-green-600' : 'text-brand-ink/60'}`}>
            {status.msg || (dirty ? 'You have unsaved changes' : 'All changes saved')}
          </p>
          <button
            onClick={save}
            disabled={!dirty || saving}
            className={`${btn} bg-brand-ink px-6 py-2.5 text-white hover:bg-black`}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
