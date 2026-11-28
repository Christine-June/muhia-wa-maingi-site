// "203K" -> 203000, "1.2M" -> 1200000, "72,000" -> 72000
export function parseCount(value = '') {
  const m = String(value).replace(/,/g, '').trim().match(/^([\d.]+)\s*([kKmM])?/);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = (m[2] || '').toLowerCase();
  return n * (unit === 'm' ? 1_000_000 : unit === 'k' ? 1_000 : 1);
}

export function formatCount(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${Math.floor(n / 1_000)}K`;
  return String(Math.round(n));
}

export function totalReach(stats = {}) {
  return ['youtube', 'tiktok', 'instagram', 'facebook'].reduce((sum, k) => sum + parseCount(stats[k]), 0);
}

export function timeAgo(iso) {
  if (!iso) return '';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [name, secs] of units) {
    const v = Math.floor(s / secs);
    if (v >= 1) return `${v} ${name}${v > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

export const formatDate = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
