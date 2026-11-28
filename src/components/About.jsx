import { Section, PillButton } from './ui.jsx';
import { PlayIcon } from './icons.jsx';
import { formatCount, totalReach } from '../lib/format.js';

export default function About({ site, latest, onPlay }) {
  const reach = formatCount(totalReach(site.stats));
  const stats = [
    { value: `${reach}+`, label: 'Combined followers' },
    { value: `${site.stats.tiktok}+`, label: 'TikTok followers' },
    { value: `${site.stats.youtube}+`, label: 'YouTube subscribers' },
    { value: `${site.brands.length}+`, label: site.brands.length === 1 ? 'Brand partner' : 'Brand partners' },
  ];

  return (
    <>
      <Section id="about" className="py-12">
        <div className="grid items-center gap-10 rounded-[36px] bg-white/60 p-6 shadow-card ring-1 ring-white sm:p-10 lg:grid-cols-[1.1fr_1fr] lg:p-14">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-blush px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-red">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-red" /> About me
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl lg:text-5xl">
              Hey, I'm Muhia Wa Maingi
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-brand-ink/70">
              I'm a social affairs reporter and the host of the <strong className="text-brand-ink">Muhia Wa Maingi Podcast</strong>,
              a visual podcast where I sit down with people to talk about life, culture and the issues that matter to Kenyans.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-brand-ink/70">
              As CEO of <strong className="text-brand-ink">MWM Network LTD</strong>, I partner with brands to tell their stories
              through honest conversations, on YouTube, TikTok, Facebook and Instagram.
            </p>
            <PillButton href="#contact" className="mt-8">
              Let's work together
            </PillButton>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[28px] shadow-card">
              {latest ? (
                <button onClick={() => onPlay(latest)} className="group relative block w-full text-left">
                  <img src={latest.thumbnail} alt={latest.title} className="aspect-video w-full object-cover" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand-red text-white shadow-lg transition group-hover:scale-110">
                    <PlayIcon size={24} />
                  </span>
                  <span className="absolute bottom-4 left-4 right-4">
                    <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-white/70">Latest episode</span>
                    <span className="line-clamp-2 font-semibold text-white">{latest.title}</span>
                  </span>
                </button>
              ) : (
                <img src="/muhia.jpg" alt="Muhia Wa Maingi" className="aspect-video w-full object-cover object-[50%_25%]" />
              )}
            </div>
            <div className="absolute -bottom-6 -left-4 hidden animate-float items-center gap-3 rounded-2xl bg-white p-3 pr-5 shadow-card sm:flex">
              <img src="/muhia-square.jpg" alt="" className="h-11 w-11 rounded-full object-cover" />
              <div className="leading-tight">
                <p className="text-sm font-semibold text-brand-ink">Muhia Wa Maingi</p>
                <p className="text-xs text-brand-ink/60">Host & CEO, MWM Network</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section className="py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl lg:text-5xl">Why me</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-brand-ink/70">
              People don't skip a good conversation. My audience tunes in for real talk, which means your brand gets
              attention, not just impressions.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-3xl bg-gradient-to-br from-white to-brand-blush p-6 text-center shadow-card ring-1 ring-brand-pink/60 sm:p-8"
              >
                <p className="text-3xl font-semibold text-brand-ink sm:text-4xl">
                  <span className="text-brand-red">+</span>
                  {s.value.replace(/\+$/, '')}
                </p>
                <p className="mt-2 text-sm text-brand-ink/60">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}
