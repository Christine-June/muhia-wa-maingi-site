// Fetches the latest uploads from YouTube's public RSS feed (no API key needed).
// Results are cached in memory so we don't hit YouTube on every page view.

const HANDLE = process.env.YOUTUBE_HANDLE || 'Muhiawamaingipodcast';
let channelId = process.env.YOUTUBE_CHANNEL_ID || 'UC0dh507-Aqm9WQIg1vnhW9A';

const TTL_MS = 20 * 60 * 1000; // refresh every 20 minutes
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36';

let cache = { at: 0, data: null };

const decode = (s = '') =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

const pick = (xml, re) => {
  const m = xml.match(re);
  return m ? decode(m[1].trim()) : '';
};

function parseFeed(xml) {
  const entries = xml.split('<entry>').slice(1);
  return entries
    .map((entry) => {
      const id = pick(entry, /<yt:videoId>([^<]+)<\/yt:videoId>/);
      const link = pick(entry, /<link[^>]*href="([^"]+)"/);
      return {
        id,
        title: pick(entry, /<title>([\s\S]*?)<\/title>/),
        published: pick(entry, /<published>([^<]+)<\/published>/),
        views: Number(pick(entry, /<media:statistics[^>]*views="(\d+)"/)) || 0,
        thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        url: link || `https://www.youtube.com/watch?v=${id}`,
        isShort: link.includes('/shorts/'),
      };
    })
    .filter((v) => v.id);
}

async function resolveChannelIdFromHandle() {
  const res = await fetch(`https://www.youtube.com/@${HANDLE}`, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Handle lookup failed (${res.status})`);
  const html = await res.text();
  const m =
    html.match(/"externalId":"(UC[\w-]{22})"/) ||
    html.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{22})"/) ||
    html.match(/"channelId":"(UC[\w-]{22})"/);
  if (!m) throw new Error('Could not find channel id on channel page');
  return m[1];
}

async function fetchFeed(id) {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, {
    headers: { 'User-Agent': UA },
  });
  if (!res.ok) throw new Error(`Feed request failed (${res.status})`);
  return res.text();
}

export async function getLatestVideos() {
  if (cache.data && Date.now() - cache.at < TTL_MS) return cache.data;

  try {
    let xml;
    try {
      xml = await fetchFeed(channelId);
    } catch (err) {
      // Channel id may be wrong/changed: look it up from the @handle and retry once.
      channelId = await resolveChannelIdFromHandle();
      xml = await fetchFeed(channelId);
    }

    const all = parseFeed(xml);
    const longForm = all.filter((v) => !v.isShort);
    const data = {
      channelId,
      channelUrl: `https://www.youtube.com/@${HANDLE}`,
      updatedAt: new Date().toISOString(),
      videos: (longForm.length >= 3 ? longForm : all).slice(0, 9),
    };
    cache = { at: Date.now(), data };
    return data;
  } catch (err) {
    console.error('[youtube]', err.message);
    if (cache.data) return cache.data; // serve stale rather than nothing
    throw err;
  }
}
