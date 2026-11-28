import { ArrowIcon } from './icons.jsx';

// Black pill button with the red arrow dot, like the reference design.
export function PillButton({ href, children, onClick, type, variant = 'dark', className = '', ...rest }) {
  const styles =
    variant === 'dark'
      ? 'bg-brand-ink text-white hover:bg-black'
      : 'bg-white text-brand-ink ring-1 ring-brand-pink hover:ring-brand-red';
  const content = (
    <>
      <span className="pl-1">{children}</span>
      <span className="grid h-7 w-7 place-items-center rounded-full bg-brand-red text-white transition-transform group-hover:translate-x-0.5">
        <ArrowIcon size={13} />
      </span>
    </>
  );
  const cls = `group inline-flex items-center gap-3 rounded-full py-1.5 pl-4 pr-1.5 text-sm font-medium transition ${styles} ${className}`;
  if (href)
    return (
      <a href={href} className={cls} {...rest}>
        {content}
      </a>
    );
  return (
    <button type={type || 'button'} onClick={onClick} className={cls} {...rest}>
      {content}
    </button>
  );
}

export function SectionHeading({ eyebrow, title, action, className = '' }) {
  return (
    <div className={`mb-10 flex flex-wrap items-end justify-between gap-4 ${className}`}>
      <div>
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-red ring-1 ring-brand-pink">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-red" />
            {eyebrow}
          </p>
        )}
        <h2 className="text-3xl font-semibold tracking-tight text-brand-ink sm:text-4xl lg:text-5xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export const Section = ({ id, children, className = '' }) => (
  <section id={id} className={`mx-auto w-full max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8 ${className}`}>
    {children}
  </section>
);
