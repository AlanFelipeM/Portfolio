import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TbBulb, TbBulbOff, TbCommand, TbMenu2, TbX } from 'react-icons/tb';
import { ROOMS } from '../../data/content';
import { scrollToRoom, useGallery } from '../../lib/gallery';
import './NavBar.sass';

export default function NavBar() {
  const { t, i18n } = useTranslation();
  const { lightsOff, toggleLights, setPaletteOpen } = useGallery();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(null);
  const [open, setOpen] = useState(false);

  // active room = the last one whose top has passed 40% of the viewport
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setScrolled(window.scrollY > 24);
      const line = window.innerHeight * 0.4;
      let current = null;
      for (const id of ROOMS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id) => (e) => {
    e.preventDefault();
    setOpen(false);
    scrollToRoom(id);
  };

  const otherLang = i18n.language === 'pt' ? 'en' : 'pt';

  return (
    <nav className={`nav${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`} aria-label="Principal">
      <div className="nav__inner">
        <a className="nav__brand" href="#top" onClick={go('top')}>
          Alan Felipe
        </a>

        <ul className="nav__rooms" id="nav-rooms">
          {ROOMS.map((id) => (
            <li key={id}>
              <a href={`#${id}`} onClick={go(id)} aria-current={active === id ? 'location' : undefined}>
                {t(`nav.${id}`)}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav__tools">
          <button
            type="button"
            className="nav__icon nav__palette"
            onClick={() => setPaletteOpen(true)}
            aria-label={t('palette.label')}
            title="Ctrl + K"
          >
            <TbCommand aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`nav__icon${lightsOff ? ' is-off' : ''}`}
            onClick={toggleLights}
            aria-pressed={lightsOff}
            aria-label={lightsOff ? t('nav.lightsOn') : t('nav.lightsOff')}
            title={lightsOff ? t('nav.lightsOn') : t('nav.lightsOff')}
          >
            {lightsOff ? <TbBulbOff aria-hidden="true" /> : <TbBulb aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="nav__lang"
            onClick={() => i18n.changeLanguage(otherLang)}
            aria-label={t('nav.language')}
          >
            <span className={i18n.language === 'pt' ? 'is-on' : ''}>PT</span>
            <span className={i18n.language === 'en' ? 'is-on' : ''}>EN</span>
          </button>
          <button
            type="button"
            className="nav__icon nav__menu"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="nav-rooms"
            aria-label={open ? t('nav.closeMenu') : t('nav.menu')}
          >
            {open ? <TbX aria-hidden="true" /> : <TbMenu2 aria-hidden="true" />}
          </button>
        </div>
      </div>
    </nav>
  );
}
