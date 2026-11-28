import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadJson, saveJson, updateJson, storageMode } from './store.js';
import { getLatestVideos } from './youtube.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;
const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.RENDER);

// ---------------------------------------------------------------------------
// Admin password: required (12+ chars) in production. Dev falls back to a default.
// ---------------------------------------------------------------------------
const ENV_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_PASSWORD = ENV_PASSWORD || (IS_PROD ? '' : 'muhia-admin');
const ADMIN_ENABLED = ADMIN_PASSWORD.length >= (IS_PROD ? 12 : 1);
if (!ADMIN_ENABLED) {
  console.error('[admin] DISABLED: set ADMIN_PASSWORD (at least 12 characters) in your environment variables.');
} else if (!ENV_PASSWORD) {
  console.warn('[admin] Using the development password "muhia-admin". Never deploy without ADMIN_PASSWORD.');
}

app.disable('x-powered-by');
app.set('trust proxy', 1); // Render sits behind one proxy; needed for real client IPs

// ---------------------------------------------------------------------------
// Security headers (production only; Vite handles dev)
// ---------------------------------------------------------------------------
if (IS_PROD) {
  app.use((_req, res, next) => {
    res.set({
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self'",
        "style-src 'self' 'unsafe-inline' https://api.fontshare.com",
        "font-src 'self' https://cdn.fontshare.com https://api.fontshare.com",
        "img-src 'self' data: https:",
        'frame-src https://www.youtube-nocookie.com',
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ].join('; '),
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    });
    next();
  });
}

// Small body limit everywhere except saving site content (logos are images).
const smallJson = express.json({ limit: '50kb' });
const bigJson = express.json({ limit: '8mb' });
app.use((req, res, next) => (req.method === 'PUT' && req.path === '/api/site' ? bigJson : smallJson)(req, res, next));

// ---------------------------------------------------------------------------
// Simple in-memory rate limiter
// ---------------------------------------------------------------------------
function limiter({ windowMs, max }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.start > windowMs) hits.delete(k);
  }, windowMs).unref();
  return {
    blocked(key) {
      const h = hits.get(key);
      return Boolean(h && Date.now() - h.start < windowMs && h.count >= max);
    },
    hit(key) {
      const now = Date.now();
      const h = hits.get(key);
      if (!h || now - h.start > windowMs) hits.set(key, { start: now, count: 1 });
      else h.count += 1;
    },
    reset(key) {
      hits.delete(key);
    },
  };
}

const loginLimiter = limiter({ windowMs: 15 * 60 * 1000, max: 5 }); // 5 wrong tries per 15 min per IP
const enquiryLimiter = limiter({ windowMs: 10 * 60 * 1000, max: 5 });

// ---------------------------------------------------------------------------
// Admin sessions: login returns a random token (the password never stays in the browser)
// ---------------------------------------------------------------------------
const SESSION_MS = 8 * 60 * 60 * 1000;
const sessions = new Map(); // token -> expiry

const sameSecret = (a = '') => {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(x, y);
};

function requireAdmin(req, res, next) {
  const token = (req.get('authorization') || '').replace(/^Bearer\s+/i, '');
  const exp = sessions.get(token);
  if (!token || !exp || exp < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Session expired. Please log in again.' });
  }
  next();
}

app.post('/api/login', async (req, res) => {
  if (!ADMIN_ENABLED) return res.status(503).json({ error: 'Admin is disabled until ADMIN_PASSWORD is set on the server.' });
  const ip = req.ip || 'unknown';
  if (loginLimiter.blocked(ip)) {
    return res.status(429).json({ error: 'Too many wrong attempts. Try again in 15 minutes.' });
  }
  await new Promise((r) => setTimeout(r, 400)); // slow down guessing
  if (!sameSecret(req.body?.password)) {
    loginLimiter.hit(ip);
    console.warn(`[admin] failed login from ${ip}`);
    return res.status(401).json({ error: 'Wrong password' });
  }
  loginLimiter.reset(ip);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + SESSION_MS);
  res.json({ ok: true, token, storage: storageMode });
});

app.post('/api/logout', (req, res) => {
  sessions.delete((req.get('authorization') || '').replace(/^Bearer\s+/i, ''));
  res.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Site content
// ---------------------------------------------------------------------------
const str = (v, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Only allow normal web links (blocks javascript: and other dangerous schemes).
const safeUrl = (v) => {
  const s = str(v, 500);
  if (!s) return '';
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
};

const safeLogo = (v) => {
  if (typeof v !== 'string' || v.length > 400_000) return '';
  if (/^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[a-z0-9+/=]+$/i.test(v)) return v;
  return /^https:\/\//i.test(v) ? safeUrl(v) : '';
};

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
      youtube: safeUrl(socials.youtube),
      tiktok: safeUrl(socials.tiktok),
      instagram: safeUrl(socials.instagram),
      facebook: safeUrl(socials.facebook),
    },
    contact: { email: str(contact.email, 120), phone: str(contact.phone, 40) },
    brands: brands
      .filter((b) => str(b?.name, 80))
      .slice(0, 200)
      .map((b) => ({
        id: str(b.id, 80).replace(/[^\w-]/g, '') || crypto.randomUUID(),
        name: str(b.name, 80),
        url: safeUrl(b.url),
        logo: safeLogo(b.logo),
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

app.put('/api/site', requireAdmin, async (req, res) => {
  try {
    res.json(await saveJson('site', sanitize(req.body)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not save. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// Enquiries from the contact form
// ---------------------------------------------------------------------------
const RETENTION_MS = 365 * 24 * 60 * 60 * 1000; // keep enquiries for 12 months (data minimisation)
const isEmail = (v) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(v);

app.post('/api/enquiries', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot: bots fill the hidden field
  const ip = req.ip || 'unknown';
  if (enquiryLimiter.blocked(ip)) return res.status(429).json({ error: 'Too many messages. Please try again later.' });

  const enquiry = {
    id: crypto.randomUUID(),
    name: str(b.name, 100),
    email: str(b.email, 150),
    brand: str(b.brand, 120),
    message: str(b.message, 3000),
    consent: b.consent === true,
    createdAt: new Date().toISOString(),
  };
  if (!enquiry.name || !isEmail(enquiry.email) || !enquiry.message) {
    return res.status(400).json({ error: 'Please fill in your name, a valid email and a message.' });
  }
  if (!enquiry.consent) return res.status(400).json({ error: 'Please agree to the privacy notice before sending.' });

  try {
    const cutoff = Date.now() - RETENTION_MS;
    await updateJson('enquiries', [], (list) =>
      [enquiry, ...list.filter((e) => new Date(e.createdAt).getTime() > cutoff)].slice(0, 500)
    );
    enquiryLimiter.hit(ip);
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
    res.status(500).json({ error: 'Could not delete. Please try again.' });
  }
});

// ---------------------------------------------------------------------------
// YouTube
// ---------------------------------------------------------------------------
app.get('/api/videos', async (_req, res) => {
  try {
    res.set('Cache-Control', 'public, max-age=300');
    res.json(await getLatestVideos());
  } catch (err) {
    res.status(502).json({ error: 'Could not reach YouTube right now', videos: [] });
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// ---------------------------------------------------------------------------
// Serve the built React app in production
// ---------------------------------------------------------------------------
const dist = path.join(__dirname, '..', 'dist');
app.use(express.static(dist, { index: false, maxAge: '1h' }));
app.get('*', (_req, res) => {
  res.sendFile(path.join(dist, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend not built yet. Run "npm run build" (or use "npm run dev" while developing).');
  });
});

// Hide internal error details from visitors
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.type === 'entity.too.large' ? 'Upload too large' : 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT} (storage: ${storageMode}, admin: ${ADMIN_ENABLED ? 'on' : 'OFF'})`);
});
