import { PillButton } from './ui.jsx';
import { SOCIALS } from './icons.jsx';
import { formatCount, totalReach } from '../lib/format.js';

function SocialChip({ item, value, href }) {
  const { Icon, label, unit, color } = item;
  const inner = (
    <>
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-white ${color}`}>
        <Icon size={17} />
      </span>
      <span className="leading-tight">
        <span className="block text-base font-semibold text-brand-ink">{value}+</span>
        <span className="block text-[11px] text-brand-ink/60">
          {label} {unit}
        </span>
      </span>
    </>
  );
  const cls =
    'flex items-center gap-2.5 rounded-2xl bg-white/80 p-2 pr-4 shadow-soft ring-1 ring-white backdrop-blur transition hover:-translate-y-0.5';
  return href ? (
    <a href={href} target="_blank" rel="noreferrer" className={cls}>
      {inner}
    </a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export default function Hero({ site }) {
  const reach = formatCount(totalReach(site.stats));

  return (
    <section id="home" className="px-3 pt-3 sm:px-6">
      <div className="hero-grid relative mx-auto max-w-[1400px] overflow-hidden rounded-[36px] bg-gradient-to-b from-brand-blush via-[#FFE1E7] to-brand-pink pt-28 lg:h-[840px] lg:pt-0">
        {/* Giant name behind the portrait: "Muhia" top-left, "wa Maingi" lower-right */}
        <h1 className="pointer-events-none relative select-none px-4 font-bold leading-[0.82] tracking-tighter lg:static lg:px-0">
          <span className="sr-only">Muhia Wa Maingi</span>
          <span
            aria-hidden
            className="hero-name block text-[25vw] lg:absolute lg:left-[4%] lg:top-[92px] lg:text-[clamp(140px,15vw,225px)]"
          >
            Muhia
          </span>
          <span
            aria-hidden
            className="hero-name-soft mt-2 block whitespace-nowrap text-right text-[15vw] lg:mt-0 lg:absolute lg:right-[3%] lg:top-[350px] lg:text-[clamp(100px,11.5vw,175px)]"
          >
            wa Maingi
          </span>
        </h1>

        {/* Cut-out portrait */}
        <div className="relative z-10 mx-auto -mt-[6vw] w-[92%] max-w-[480px] lg:absolute lg:bottom-0 lg:left-1/2 lg:mt-0 lg:w-[420px] lg:max-w-none lg:-translate-x-1/2 xl:w-[490px]">
          <img
            src="/muhia-cutout.webp"
            alt="Muhia Wa Maingi smiling behind a podcast microphone"
            className="portrait-fade w-full drop-shadow-[0_30px_40px_rgba(184,12,34,0.18)]"
          />
        </div>

        {/* Right card (top-right, like the reference) */}
        <div className="relative z-20 mx-4 -mt-28 animate-fade-up rounded-3xl bg-gradient-to-br from-white/80 to-brand-pink/90 p-5 shadow-card ring-1 ring-white backdrop-blur-xl sm:mx-auto sm:max-w-md lg:absolute lg:right-10 lg:top-[130px] lg:mx-0 lg:mt-0 lg:w-[310px] xl:right-16">
          <p className="text-[15px] leading-relaxed text-brand-ink/80">
            I help brands start real conversations with Kenyans through visual podcasts, interviews and social content.
          </p>
          <div className="mt-4 flex items-end gap-2">
            <span className="text-3xl font-semibold text-brand-red">{reach}+</span>
            <span className="pb-1 text-xs text-brand-ink/60">followers across all platforms</span>
          </div>
        </div>

        {/* Left card (bottom-left) */}
        <div
          className="relative z-20 mx-4 mt-4 animate-fade-up rounded-3xl bg-white/70 p-5 shadow-card ring-1 ring-white backdrop-blur-xl sm:mx-auto sm:max-w-md lg:absolute lg:bottom-[120px] lg:left-8 lg:mx-0 lg:mt-0 lg:w-[290px] xl:left-16 xl:w-[300px]"
          style={{ animationDelay: '0.15s' }}
        >
          <p className="text-lg font-semibold leading-snug text-brand-ink">Let's tell your brand's story.</p>
          <p className="mt-1.5 text-sm text-brand-ink/60">Book a sponsorship or a podcast feature with MWM Network.</p>
          <PillButton href="#contact" className="mt-4">
            Work With Me
          </PillButton>
        </div>

        {/* Tagline + social stats (bottom-right) */}
        <div
          className="relative z-20 mx-4 mt-4 animate-fade-up pb-6 sm:mx-auto sm:max-w-md lg:absolute lg:bottom-10 lg:right-8 lg:mx-0 lg:mt-0 lg:w-[310px] lg:pb-0 xl:right-16 xl:w-[340px]"
          style={{ animationDelay: '0.3s' }}
        >
          <p className="mb-4 text-lg font-medium leading-snug text-brand-ink xl:text-xl">
            — Podcast host, social affairs reporter &amp; CEO of MWM Network LTD
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {SOCIALS.map((item) => (
              <SocialChip key={item.key} item={item} value={site.stats[item.key]} href={site.socials[item.key]} />
            ))}
          </div>
        </div>

        {/* Bottom-left link */}
        <a
          href="#videos"
          className="absolute bottom-10 left-10 z-20 hidden items-center gap-3 rounded-full bg-brand-ink py-2 pl-3 pr-5 text-white shadow-card transition hover:bg-black lg:flex xl:left-16"
        >
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-red opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-brand-red" />
          </span>
          <span className="text-sm font-medium">Watch the latest episodes</span>
        </a>
      </div>
    </section>
  );
}
