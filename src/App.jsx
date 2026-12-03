import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import NavBar from './components/NavBar/NavBar';
import Hero from './components/Hero/Hero';
import { About, Collection, Contact, Exhibition, Journey } from './components/Rooms/Rooms';
import Footer from './components/Footer/Footer';
import NotFound from './components/NotFound/NotFound';
import Terminal from './components/Terminal/Terminal';
import { CommandPalette, Flashlight, MatrixRain, Toast, useConsoleGreeting } from './components/Easter/Easter';
import { GalleryProvider } from './lib/gallery';
import './styles/globals.sass';

// Old multi-page URLs land on the matching room.
const LEGACY = { '/about': 'about', '/skills': 'collection', '/projects': 'exhibition' };
const HOME = ['/', '/index.html'];
const path = () => window.location.pathname.replace(/\/+$/, '') || '/';

function Gallery() {
  const { t } = useTranslation();
  useConsoleGreeting();

  useEffect(() => {
    const room = LEGACY[window.location.pathname];
    const id = room || window.location.hash.slice(1);
    if (room) history.replaceState(null, '', `/#${room}`);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">
        {t('nav.skip')}
      </a>
      <NavBar />
      <main id="main">
        <Hero />
        <About />
        <Journey />
        <Collection />
        <Exhibition />
        <Contact />
      </main>
      <Footer />
      <Flashlight />
      <MatrixRain />
      <CommandPalette />
      <Terminal />
      <Toast />
    </>
  );
}

function Lost() {
  useConsoleGreeting();
  return (
    <>
      <NotFound />
      <MatrixRain />
      <Terminal />
      <Toast />
    </>
  );
}

export default function App() {
  const p = path();
  const known = HOME.includes(p) || p in LEGACY;
  return (
    <GalleryProvider>
      {known ? <Gallery /> : <Lost />}
    </GalleryProvider>
  );
}
