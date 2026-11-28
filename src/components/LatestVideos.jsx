import { useEffect } from 'react';
import { Section, SectionHeading, PillButton } from './ui.jsx';
import { CloseIcon, PlayIcon, YouTubeIcon } from './icons.jsx';
import { formatCount, formatDate, timeAgo } from '../lib/format.js';

const CHANNEL = 'https://www.youtube.com/@Muhiawamaingipodcast';

function VideoCard({ video, onPlay }) {
  return (
    <button
      onClick={() => onPlay(video)}
      className="group block w-full rounded-[26px] bg-white/70 p-3 text-left shadow-card ring-1 ring-white transition hover:-translate-y-1"
    >
      <div className="relative overflow-hidden rounded-[20px]">
        <img
          src={video.thumbnail}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-black/10 transition group-hover:bg-black/25" />
        {video.views > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-brand-ink backdrop-blur">
            {formatCount(video.views)} views
          </span>
        )}
        <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/30 text-white ring-1 ring-white/60 backdrop-blur-md transition group-hover:scale-110 group-hover:bg-brand-red group-hover:ring-brand-red">
          <PlayIcon size={22} />
        </span>
      </div>
      <div className="px-2 pb-2 pt-4">
        <h3 className="line-clamp-2 min-h-[3rem] font-semibold leading-snug text-brand-ink">{video.title}</h3>
        <p className="mt-2 flex items-center gap-3 text-xs text-brand-ink/55">
          <span>{formatDate(video.published)}</span>
          <span className="h-1 w-1 rounded-full bg-brand-ink/30" />
          <span>{timeAgo(video.published)}</span>
        </p>
      </div>
    </button>
  );
}

const Skeleton = () => (
  <div className="rounded-[26px] bg-white/60 p-3 shadow-card">
    <div className="aspect-video animate-pulse rounded-[20px] bg-brand-pink/60" />
    <div className="mt-4 h-4 w-4/5 animate-pulse rounded bg-brand-pink/60" />
    <div className="mt-2 h-4 w-2/5 animate-pulse rounded bg-brand-pink/40" />
  </div>
);

export function VideoModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [video, onClose]);

  if (!video) return null;
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-black/80 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 grid h-10 w-10 place-items-center rounded-full bg-white text-brand-ink"
          aria-label="Close video"
        >
          <CloseIcon />
        </button>
        <div className="aspect-video overflow-hidden rounded-3xl bg-black shadow-2xl">
          <iframe
            className="h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
        <p className="mt-4 text-center font-medium text-white">{video.title}</p>
      </div>
    </div>
  );
}

export default function LatestVideos({ state, onPlay }) {
  const { loading, videos, channelUrl } = state;
  const link = channelUrl || CHANNEL;

  return (
    <Section id="videos" className="py-16">
      <div className="rounded-[36px] bg-gradient-to-b from-brand-blush to-brand-pink/70 p-6 sm:p-10 lg:p-14">
        <SectionHeading
          eyebrow="Fresh from YouTube"
          title="Latest episodes"
          action={
            <a
              href={`${link}?sub_confirmation=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF0000] px-5 py-2.5 text-sm font-semibold text-white shadow-card transition hover:bg-brand-deep"
            >
              <YouTubeIcon /> Subscribe
            </a>
          }
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)}
          {!loading &&
            videos.slice(0, 6).map((v, i) => (
              <div key={v.id} className={i >= 3 ? 'hidden sm:block' : ''}>
                <VideoCard video={v} onPlay={onPlay} />
              </div>
            ))}
        </div>

        {!loading && videos.length === 0 && (
          <div className="rounded-3xl bg-white/70 p-10 text-center">
            <p className="text-brand-ink/70">Catch every episode on the channel.</p>
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <PillButton href={link} target="_blank" rel="noreferrer">
            View all on YouTube
          </PillButton>
        </div>
      </div>
    </Section>
  );
}
