import { Section, SectionHeading, PillButton } from './ui.jsx';
import { ArrowUpRight, PlusIcon } from './icons.jsx';

function BrandMark({ brand, large = false }) {
  if (brand.logo) {
    return (
      <img
        src={brand.logo}
        alt={brand.name}
        className={`${large ? 'max-h-20 max-w-[220px]' : 'max-h-8 max-w-[130px]'} w-auto object-contain`}
        loading="lazy"
      />
    );
  }
  return (
    <span className={`font-semibold tracking-tight text-brand-ink ${large ? 'text-3xl sm:text-4xl' : 'text-base'}`}>
      {brand.name}
    </span>
  );
}

function BrandPill({ brand }) {
  const cls =
    'flex h-16 shrink-0 items-center justify-center gap-2 rounded-2xl bg-white px-7 shadow-soft ring-1 ring-brand-pink/60 transition hover:-translate-y-0.5 hover:ring-brand-red';
  return brand.url ? (
    <a href={brand.url} target="_blank" rel="noreferrer" className={cls} title={brand.name}>
      <BrandMark brand={brand} />
    </a>
  ) : (
    <div className={cls} title={brand.name}>
      <BrandMark brand={brand} />
    </div>
  );
}

export default function Brands({ brands = [] }) {
  const featured = brands.filter((b) => b.featured);
  const others = brands.filter((b) => !b.featured);
  const useMarquee = others.length >= 6;

  return (
    <Section id="brands" className="py-24">
      <SectionHeading eyebrow="Trusted partners" title="Brands I've worked with" />

      {featured.length > 0 && (
        <div className={`grid gap-5 ${featured.length > 1 ? 'md:grid-cols-2' : ''}`}>
          {featured.map((brand) => (
            <div
              key={brand.id}
              className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white to-brand-blush p-8 shadow-card ring-1 ring-brand-pink sm:p-10"
            >
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-red/10 blur-2xl" />
              <span className="inline-flex items-center gap-2 rounded-full bg-brand-red px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                Main partner
              </span>
              <div className="mt-6 flex min-h-[80px] items-center">
                <BrandMark brand={brand} large />
              </div>
              <p className="mt-4 max-w-xl text-brand-ink/70">
                My main brand partner, featured across podcast episodes, product spotlights and social campaigns.
              </p>
              {brand.url && (
                <a
                  href={brand.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-brand-red hover:underline"
                >
                  Visit {brand.name} <ArrowUpRight />
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6">
        {useMarquee ? (
          <div className="marquee-mask overflow-hidden py-2">
            <div className="flex w-max animate-marquee gap-4 hover:[animation-play-state:paused]">
              {[...others, ...others].map((brand, i) => (
                <BrandPill key={`${brand.id}-${i}`} brand={brand} />
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-4">
            {others.map((brand) => (
              <BrandPill key={brand.id} brand={brand} />
            ))}
            <a
              href="#contact"
              className="flex h-16 items-center gap-2 rounded-2xl border-2 border-dashed border-brand-red/40 px-7 font-medium text-brand-red transition hover:border-brand-red hover:bg-white"
            >
              <PlusIcon /> Your brand here
            </a>
          </div>
        )}
      </div>

      {useMarquee && (
        <div className="mt-8">
          <PillButton href="#contact">Partner with me</PillButton>
        </div>
      )}
    </Section>
  );
}
