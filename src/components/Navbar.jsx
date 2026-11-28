import { useEffect, useState } from 'react';
import { PillButton } from './ui.jsx';
import { CloseIcon, MenuIcon } from './icons.jsx';

const LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Me' },
  { href: '#videos', label: 'Videos' },
  { href: '#brands', label: 'Brands' },
  { href: '#services', label: 'Services' },
];

export default function Navbar() {
  const [active, setActive] = useState('#home');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    LINKS.forEach(({ href }) => {
      const el = document.querySelector(href);
      if (el) observer.observe(el);
    });
    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6">
      <nav
        className={`mx-auto flex max-w-7xl items-center justify-between rounded-full px-4 py-2.5 transition-all duration-300 sm:px-6 ${
          scrolled ? 'bg-white/80 shadow-soft backdrop-blur-xl' : 'bg-transparent'
        }`}
      >
        <a href="#home" className="flex items-center gap-2.5">
          <img src="/muhia-square.jpg" alt="" className="h-9 w-9 rounded-full object-cover ring-2 ring-brand-red" />
          <span className="text-lg font-semibold tracking-tight text-brand-ink">
            Muhia <span className="text-brand-red">Wa Maingi</span>
          </span>
        </a>

        <ul className="hidden items-center gap-2 lg:flex">
          {LINKS.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition ${
                  active === href
                    ? 'bg-white text-brand-ink ring-brand-pink shadow-soft'
                    : 'text-brand-ink/70 ring-brand-ink/10 hover:text-brand-ink hover:ring-brand-pink'
                }`}
              >
                {active === href && <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />}
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden lg:block">
          <PillButton href="#contact">Work With Me</PillButton>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full bg-white text-brand-ink shadow-soft lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </nav>

      {open && (
        <div className="mx-auto mt-2 max-w-7xl rounded-3xl bg-white/95 p-4 shadow-card backdrop-blur-xl lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block rounded-2xl px-4 py-3 font-medium text-brand-ink hover:bg-brand-blush"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <PillButton href="#contact" className="mt-3" onClick={() => setOpen(false)}>
            Work With Me
          </PillButton>
        </div>
      )}
    </header>
  );
}
