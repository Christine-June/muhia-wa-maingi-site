const base = (size) => ({ width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': true });

export const YouTubeIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.75 15.02V8.98L15.5 12l-5.75 3.02z" />
  </svg>
);

export const TikTokIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
  </svg>
);

export const InstagramIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const FacebookIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M14 8h3V4h-3c-2.76 0-5 2.24-5 5v2H7v4h2v7h4v-7h3l1-4h-4V9c0-.55.45-1 1-1z" />
  </svg>
);

export const ArrowIcon = ({ size = 14, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ArrowUpRight = ({ size = 14, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 17L17 7M8 7h9v9" />
  </svg>
);

export const PlayIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="currentColor">
    <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
  </svg>
);

export const MicIcon = ({ size = 22, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
  </svg>
);

export const HandshakeIcon = ({ size = 22, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 17l2 2a1.4 1.4 0 0 0 2-2M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2l-3.9-3.9a2 2 0 0 0-2.8 0l-.9.9a1.4 1.4 0 0 1-2-2L11.6 6.8a4 4 0 0 1 5 0L21 11M3 11l4.5-4.5M3 11l6 6 1 1M3 11V6M21 11V6" />
  </svg>
);

export const StarIcon = ({ size = 22, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />
  </svg>
);

export const MegaphoneIcon = ({ size = 22, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1zM17 8a5 5 0 0 1 0 8M7 14l1.5 6h2.5l-1-5" />
  </svg>
);

export const PlusIcon = ({ size = 18, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const CheckIcon = ({ size = 16, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const CloseIcon = ({ size = 20, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const MenuIcon = ({ size = 22, className = '' }) => (
  <svg {...base(size)} className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const SOCIALS = [
  { key: 'youtube', label: 'YouTube', unit: 'Subscribers', Icon: YouTubeIcon, color: 'bg-[#FF0000]' },
  { key: 'tiktok', label: 'TikTok', unit: 'Followers', Icon: TikTokIcon, color: 'bg-brand-ink' },
  { key: 'facebook', label: 'Facebook', unit: 'Followers', Icon: FacebookIcon, color: 'bg-[#1877F2]' },
  { key: 'instagram', label: 'Instagram', unit: 'Followers', Icon: InstagramIcon, color: 'bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF]' },
];
