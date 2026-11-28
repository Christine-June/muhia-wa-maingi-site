import { useCallback, useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Brands from './components/Brands.jsx';
import About from './components/About.jsx';
import LatestVideos, { VideoModal } from './components/LatestVideos.jsx';
import { Services, Packages, Faq } from './components/Services.jsx';
import Contact from './components/Contact.jsx';
import Admin from './admin/Admin.jsx';
import Privacy from './components/Privacy.jsx';
import { useSite, useVideos } from './lib/useSite.js';

function Home() {
  const site = useSite();
  const videos = useVideos();
  const [playing, setPlaying] = useState(null);
  const close = useCallback(() => setPlaying(null), []);

  return (
    <>
      <Navbar />
      <main>
        <Hero site={site} />
        <Brands brands={site.brands} />
        <About site={site} latest={videos.videos[0]} onPlay={setPlaying} />
        <LatestVideos state={videos} onPlay={setPlaying} />
        <Services />
        <Packages />
        <Faq />
      </main>
      <Contact site={site} />
      <VideoModal video={playing} onClose={close} />
    </>
  );
}

// Change the admin address by setting VITE_ADMIN_PATH (e.g. /mwm-studio-4821) before building.
const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '/admin').replace(/\/+$/, '');

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === ADMIN_PATH) return <Admin />;
  if (path === '/privacy') return <Privacy />;
  return <Home />;
}
