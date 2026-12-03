/* eslint-disable react/prop-types, react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const GalleryContext = createContext(null);

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// Words typed anywhere on the page (outside inputs). Personal interests live here, off the main path.
export const SECRETS = {
  gol: { emoji: '⚽', msg: 'eggs.goal' },
  goal: { emoji: '⚽', msg: 'eggs.goal' },
  luta: { emoji: '🥊', msg: 'eggs.fight' },
  fight: { emoji: '🥊', msg: 'eggs.fight' },
  jogo: { emoji: '🎮', msg: 'eggs.game' },
  game: { emoji: '🎮', msg: 'eggs.game' },
  cafe: { emoji: '☕', msg: 'eggs.coffee' },
  coffee: { emoji: '☕', msg: 'eggs.coffee' },
  matrix: { event: 'site:matrix', msg: 'eggs.matrix' },
  terminal: { event: 'site:terminal', msg: 'eggs.terminal' },
  sudo: { event: 'site:terminal', msg: 'eggs.terminal' },
};

export function GalleryProvider({ children }) {
  const { t } = useTranslation();
  const [lightsOff, setLightsOff] = useState(false);
  const [arcade, setArcade] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef();

  const notify = useCallback((message, tone = 'info') => {
    clearTimeout(toastTimer.current);
    setToast({ message, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  const toggleLights = useCallback(() => {
    setLightsOff((off) => {
      notify(off ? t('eggs.lightsOn') : t('eggs.lightsOff'));
      return !off;
    });
  }, [notify, t]);

  const toggleArcade = useCallback(() => {
    setArcade((on) => {
      notify(on ? t('eggs.konamiOff') : t('eggs.konami'), 'arcade');
      return !on;
    });
  }, [notify, t]);

  // Global keys: Ctrl/Cmd+K palette, L lights, Esc, Konami code.
  useEffect(() => {
    let progress = 0;
    let buffer = '';
    let lightTimer;
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, [contenteditable="true"]');
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      if (typing) return;
      // the key left of 1 (` on US, ' on ABNT2) opens the terminal
      if (e.code === 'Backquote' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('site:terminal'));
        return;
      }
      if (e.key === 'Escape' && lightsOff) toggleLights();
      // L waits a beat, so typing a word that contains it ("gol", "luta") doesn't flip the lights
      const plain = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (plain) clearTimeout(lightTimer);
      if (plain && e.key.toLowerCase() === 'l') lightTimer = setTimeout(toggleLights, 380);

      if (e.key.length === 1 && /[a-z]/i.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        buffer = (buffer + e.key.toLowerCase()).slice(-12);
        const word = Object.keys(SECRETS).find((w) => buffer.endsWith(w));
        if (word) {
          buffer = '';
          clearTimeout(lightTimer);
          const secret = SECRETS[word];
          notify(t(secret.msg), 'arcade');
          if (secret.emoji) {
            // the particle cloud lives in the hero: bring it into view first
            if (window.scrollY > window.innerHeight * 0.6) window.scrollTo({ top: 0, behavior: 'smooth' });
            window.dispatchEvent(new CustomEvent('site:secret', { detail: { emoji: secret.emoji } }));
          }
          if (secret.event) window.dispatchEvent(new CustomEvent(secret.event));
        }
      }

      const expected = KONAMI[progress];
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === expected) {
        progress += 1;
        if (progress === KONAMI.length) {
          progress = 0;
          toggleArcade();
        }
      } else {
        progress = key === KONAMI[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(lightTimer);
      window.removeEventListener('keydown', onKey);
    };
  }, [lightsOff, toggleLights, toggleArcade, notify, t]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-dark-room', lightsOff);
    document.documentElement.classList.toggle('is-arcade', arcade);
  }, [lightsOff, arcade]);

  const value = useMemo(
    () => ({ lightsOff, toggleLights, arcade, toggleArcade, paletteOpen, setPaletteOpen, toast, notify }),
    [lightsOff, toggleLights, arcade, toggleArcade, paletteOpen, toast, notify],
  );

  return <GalleryContext.Provider value={value}>{children}</GalleryContext.Provider>;
}

export const useGallery = () => useContext(GalleryContext);

export function scrollToRoom(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

export function usePrefersReducedMotion() {
  const [reduce, setReduce] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

/** Adds `is-lit` to an element the first time it enters the viewport. */
export function useLitOnView(options = { threshold: 0.25 }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        el.classList.add('is-lit');
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
