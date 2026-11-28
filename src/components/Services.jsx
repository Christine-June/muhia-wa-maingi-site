import { useState } from 'react';
import { Section, SectionHeading, PillButton } from './ui.jsx';
import { CheckIcon, HandshakeIcon, MegaphoneIcon, MicIcon, PlusIcon, StarIcon } from './icons.jsx';

const SERVICES = [
  {
    Icon: HandshakeIcon,
    title: 'Brand Collaborations',
    text: 'Long-term partnerships where your brand becomes part of the show and the conversation around it.',
  },
  {
    Icon: MicIcon,
    title: 'Sponsored Podcast Segments',
    text: 'Natural, host-read mentions and branded segments inside full visual podcast episodes.',
  },
  {
    Icon: StarIcon,
    title: 'Product Promotions',
    text: 'Honest spotlights, unboxings and reviews that show your product in real everyday use.',
  },
  {
    Icon: MegaphoneIcon,
    title: 'Social Media Campaigns',
    text: 'Short-form clips and posts across TikTok, Facebook and Instagram to push reach even further.',
  },
];

const PACKAGES = [
  {
    name: 'Spotlight',
    tag: 'One-off',
    features: ['1 sponsored segment in an episode', 'Short clip on TikTok & Facebook', 'Link in video description'],
  },
  {
    name: 'Campaign',
    tag: 'Most popular',
    highlight: true,
    features: ['Dedicated branded episode', '3–5 short-form clips across platforms', 'Instagram & Facebook posts', 'Performance summary'],
  },
  {
    name: 'Partnership',
    tag: 'Long-term',
    features: ['Monthly integrations in episodes', 'Ongoing social content', 'Event & launch coverage', 'Priority scheduling'],
  },
];

const FAQS = [
  {
    q: 'What kind of brands do you work with?',
    a: 'Brands that want to reach a Kenyan audience in an authentic way, from tech and retail to lifestyle and services. PhonePlace Kenya is my main partner.',
  },
  {
    q: 'How do I book a promotion with you?',
    a: 'Send a message through the form below with your brand, goals and timeline. My team at MWM Network will get back to you with options and a rate card.',
  },
  {
    q: 'Do you offer customised packages?',
    a: "Yes. The packages above are a starting point; we'll shape a campaign around your budget and goals.",
  },
  {
    q: 'Which platforms will my brand appear on?',
    a: 'YouTube is the home of the podcast, with clips and posts on TikTok, Facebook and Instagram depending on the package.',
  },
];

export function Services() {
  return (
    <Section id="services" className="py-16">
      <SectionHeading eyebrow="What I offer" title="My services" action={<PillButton href="#contact">Book a call</PillButton>} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map(({ Icon, title, text }) => (
          <div
            key={title}
            className="group rounded-[28px] bg-gradient-to-b from-white to-brand-blush p-6 shadow-card ring-1 ring-brand-pink/60 transition hover:-translate-y-1"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-pink text-brand-red transition group-hover:bg-brand-red group-hover:text-white">
              <Icon />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-brand-ink">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-brand-ink/65">{text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Packages() {
  return (
    <Section id="packages" className="py-16">
      <SectionHeading eyebrow="Work together" title="Sponsorship packages" />
      <div className="grid gap-5 lg:grid-cols-3">
        {PACKAGES.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col rounded-[28px] p-8 shadow-card ring-1 ${
              p.highlight ? 'bg-brand-ink text-white ring-brand-ink lg:-translate-y-3' : 'bg-white/80 text-brand-ink ring-brand-pink/60'
            }`}
          >
            <span
              className={`w-fit rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                p.highlight ? 'bg-brand-red text-white' : 'bg-brand-blush text-brand-red'
              }`}
            >
              {p.tag}
            </span>
            <h3 className="mt-5 text-2xl font-semibold">{p.name}</h3>
            <p className={`mt-1 text-sm ${p.highlight ? 'text-white/60' : 'text-brand-ink/60'}`}>Custom quote</p>
            <ul className="mt-6 flex-1 space-y-3">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-red text-white">
                    <CheckIcon size={12} />
                  </span>
                  <span className={p.highlight ? 'text-white/85' : 'text-brand-ink/75'}>{f}</span>
                </li>
              ))}
            </ul>
            <PillButton href="#contact" variant={p.highlight ? 'light' : 'dark'} className="mt-8 w-fit">
              Request rate card
            </PillButton>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <Section id="faq" className="py-16">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl lg:text-5xl">
            Still have any questions?
          </h2>
          <p className="mt-4 text-brand-ink/65">Everything you need to know before we work together.</p>
          <PillButton href="#contact" className="mt-6">
            Ask me directly
          </PillButton>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`rounded-3xl ring-1 transition ${isOpen ? 'bg-brand-pink/70 ring-brand-pink' : 'bg-white/80 ring-brand-pink/50'}`}
              >
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left font-medium text-brand-ink sm:p-6"
                  aria-expanded={isOpen}
                >
                  {item.q}
                  <PlusIcon className={`shrink-0 transition ${isOpen ? 'rotate-45 text-brand-red' : ''}`} />
                </button>
                {isOpen && <p className="-mt-2 px-5 pb-6 text-sm leading-relaxed text-brand-ink/70 sm:px-6">{item.a}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
