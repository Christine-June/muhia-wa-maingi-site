// JSON storage for editable content (data/site.json) and enquiries (data/enquiries.json).
//
// Two modes:
//  1. GitHub mode (recommended for Render): set GITHUB_TOKEN + GITHUB_REPO.
//     Saves are committed to data/*.json in the repo, so they survive restarts
//     and redeploys (Render's free disk is wiped on every restart).
//     Keep the repo PRIVATE: enquiries contain people's emails.
//  2. Local file mode (default): reads/writes data/*.json on disk.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');

const GH_TOKEN = process.env.GITHUB_TOKEN;
const GH_REPO = process.env.GITHUB_REPO; // e.g. "yourname/muhia-wa-maingi-site"
const GH_BRANCH = process.env.GITHUB_BRANCH || 'main';
const useGitHub = Boolean(GH_TOKEN && GH_REPO);

const ghUrl = (name) => `https://api.github.com/repos/${GH_REPO}/contents/data/${name}.json`;
const ghHeaders = (accept = 'application/vnd.github+json') => ({
  Authorization: `Bearer ${GH_TOKEN}`,
  Accept: accept,
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'muhia-site',
});

const cache = new Map();
const queues = new Map(); // serialise writes per file

async function readLocal(name, fallback) {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, `${name}.json`), 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT' && fallback !== undefined) return structuredClone(fallback);
    throw err;
  }
}

export async function loadJson(name, fallback) {
  if (cache.has(name)) return cache.get(name);
  let data;
  if (useGitHub) {
    const res = await fetch(`${ghUrl(name)}?ref=${GH_BRANCH}`, { headers: ghHeaders('application/vnd.github.raw+json') });
    if (res.ok) data = JSON.parse(await res.text());
    else if (res.status !== 404) console.error(`[store] GitHub read ${name} failed (${res.status}), using local file`);
  }
  if (data === undefined) data = await readLocal(name, fallback);
  cache.set(name, data);
  return data;
}

async function write(name, data) {
  const json = JSON.stringify(data, null, 2) + '\n';
  if (useGitHub) {
    const meta = await fetch(`${ghUrl(name)}?ref=${GH_BRANCH}`, { headers: ghHeaders() });
    const sha = meta.ok ? (await meta.json()).sha : undefined;
    const res = await fetch(ghUrl(name), {
      method: 'PUT',
      headers: { ...ghHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        // [skip render] stops Render from redeploying on every content save
        message: `Update ${name} from website [skip render]`,
        content: Buffer.from(json, 'utf8').toString('base64'),
        branch: GH_BRANCH,
        ...(sha ? { sha } : {}),
      }),
    });
    if (!res.ok) throw new Error(`GitHub save failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  } else {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(path.join(DATA_DIR, `${name}.json`), json, 'utf8');
  }
  cache.set(name, data);
  return data;
}

export function saveJson(name, data) {
  const prev = queues.get(name) || Promise.resolve();
  const next = prev.catch(() => {}).then(() => write(name, data));
  queues.set(name, next);
  return next;
}

// Read-modify-write helper that is safe against overlapping requests.
export function updateJson(name, fallback, fn) {
  const prev = queues.get(name) || Promise.resolve();
  const next = prev
    .catch(() => {})
    .then(async () => write(name, fn(structuredClone(await loadJson(name, fallback)))));
  queues.set(name, next);
  return next;
}

export const storageMode = useGitHub ? 'github' : 'local';
