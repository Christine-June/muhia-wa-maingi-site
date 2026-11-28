import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadJson, saveJson, updateJson, storageMode } from './store.js';
import { getLatestVideos } from './youtube.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'muhia-admin';

if (!process.env.ADMIN_PASSWORD) {
  console.warn('[admin] ADMIN_PASSWORD not set; using default "muhia-admin". Set it before going live!');
}

app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

const sameSecret = (a = '') => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(x, y);
};

function requireAdmin(req, res, next) {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token || !sameSecret(token)) return res.status(401).json({ error: 'Wrong password' });
  next();
}

const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function sanitize(body) {
  const stats = body?.stats || {};
  const socials = body?.socials || {};
  const contact = body?.contact || {};
  const brands = Array.isArray(body?.brands) ? body.brands : [];
  return {
    stats: {
      youtube: str(stats.youtube, 20),
      tiktok: str(stats.tiktok, 20),
      instagram: str(stats.instagram, 20),
      facebook: str(stats.facebook, 20),
    },
    socials: {
      youtube: str(socials.youtube),
      tiktok: str(socials.tiktok),
      instagram: str(socials.instagram),
      facebook: str(socials.facebook),
    },
    contact: { email: str(contact.email, 120), phone: str(contact.phone, 40) },
    brands: brands
      .filter((b) => str(b?.name, 80))
      .slice(0, 200)
      .map((b) => ({
        id: str(b.id, 80) || crypto.randomUUID(),
        name: str(b.name, 80),
        url: str(b.url),
        // logos are small data URLs (resized in the browser) or image links
        logo: typeof b.logo === 'string' && b.logo.length < 400_000 ? b.logo : '',
        featured: Boolean(b.featured),
      })),
  };
}

app.get('/api/site', async (_req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(await loadJson('site'));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load site content' });
  }
});

app.post('/api/login', (req, res) => {
  if (sameSecret(req.body?.password)) return res.json({ ok: true, storage: storageMode });
  res.status(401).json({ error: 'Wrong password' });
});

app.put('/api/site', requireAdmin, async (req, res) => {
  try {
    res.json(await saveJson('site', sanitize(req.body)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'Could not save' });
  }
});

// ---- Enquiries from the contact form ----
const recent = new Map(); // ip -> timestamps (simple spam protection)
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

app.post('/api/enquiries', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot: bots fill hidden field
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const hits = (recent.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (hits.length >= 5) return res.status(429).json({ error: 'Too many messages. Please try again later.' });

  const enquiry = {
    id: crypto.randomUUID(),
    name: str(b.name, 100),
    email: str(b.email, 150),
    brand: str(b.brand, 120),
    message: str(b.message, 3000),
    createdAt: new Date().toISOString(),
  };
  if (!enquiry.name || !isEmail(enquiry.email) || !enquiry.message) {
    return res.status(400).json({ error: 'Please fill in your name, a valid email and a message.' });
  }
  try {
    await updateJson('enquiries', [], (list) => [enquiry, ...list].slice(0, 500));
    recent.set(ip, [...hits, now]);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not send right now. Please try again.' });
  }
});

app.get('/api/enquiries', requireAdmin, async (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(await loadJson('enquiries', []));
});

app.delete('/api/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    res.json(await updateJson('enquiries', [], (list) => list.filter((e) => e.id !== req.params.id)));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/videos', async (_req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=300');
    res.json(await getLatestVideos());
  } catch (err) {
    res.status(502).json({ error: 'Could not reach YouTube right now', videos: [] });
  }
});

// Serve the built React app in production
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist, { index: false, maxAge: '1h' }));
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(dist, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend not built yet. Run "npm run build" (or use "npm run dev" while developing).');
  });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT} (storage: ${storageMode})`);
});
