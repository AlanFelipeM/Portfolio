import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TbArrowRight, TbBulb, TbCopy, TbDownload, TbBrandGithub, TbBrandLinkedin, TbLanguage, TbDeviceGamepad2, TbTerminal2,
} from 'react-icons/tb';
import { LINKS, ROOMS } from '../../data/content';
import { scrollToRoom, useGallery } from '../../lib/gallery';
import './Easter.sass';

/** Lights-off mode: the cursor (or finger) becomes a flashlight. */
export function Flashlight() {
  const { lightsOff } = useGallery();
  const ref = useRef(null);
  useEffect(() => {
    if (!lightsOff) return;
    const move = (e) => {
      const p = e.touches ? e.touches[0] : e;
      if (!p || !ref.current) return;
      ref.current.style.setProperty('--x', `${p.clientX}px`);
      ref.current.style.setProperty('--y', `${p.clientY}px`);
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('touchmove', move, { passive: true });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('touchmove', move);
    };
  }, [lightsOff]);
  if (!lightsOff) return null;
  return <div className="flashlight" ref={ref} aria-hidden="true" />;
}

export function Toast() {
  const { toast } = useGallery();
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <p key={toast.id} className={`toast toast--${toast.tone}`}>
          {toast.message}
        </p>
      )}
    </div>
  );
}

export function CommandPalette() {
  const { t, i18n } = useTranslation();
  const { paletteOpen, setPaletteOpen, toggleLights, lightsOff, toggleArcade, notify } = useGallery();
  const dialog = useRef(null);
  const input = useRef(null);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);

  const commands = useMemo(() => {
    const rooms = ROOMS.map((id) => ({
      id,
      label: `${t('palette.go')} ${t(`nav.${id}`)}`,
      icon: TbArrowRight,
      run: () => scrollToRoom(id),
      keywords: id === 'exhibition' ? 'projetos projects obras works' : '',
    }));
    return [
      ...rooms,
      { id: 'cv', label: t('hero.cv'), icon: TbDownload, keywords: 'cv resume curriculo pdf', run: () => {
        const a = document.createElement('a');
        a.href = LINKS.cv;
        a.download = LINKS.cvFileName;
        a.click();
      } },
      { id: 'email', label: t('contact.copy'), icon: TbCopy, keywords: 'email mail contato contact', run: async () => {
        try {
          await navigator.clipboard.writeText(LINKS.email);
          notify(t('contact.copied'));
        } catch {
          window.location.href = `mailto:${LINKS.email}`;
        }
      } },
      { id: 'linkedin', label: 'LinkedIn', icon: TbBrandLinkedin, keywords: 'linkedin', run: () => window.open(LINKS.linkedin, '_blank', 'noopener') },
      { id: 'github', label: 'GitHub', icon: TbBrandGithub, keywords: 'github codigo code', run: () => window.open(LINKS.github, '_blank', 'noopener') },
      { id: 'lang', label: t('nav.language'), icon: TbLanguage, keywords: 'idioma language english portugues', run: () => i18n.changeLanguage(i18n.language === 'pt' ? 'en' : 'pt') },
      { id: 'lights', label: lightsOff ? t('nav.lightsOn') : t('nav.lightsOff'), icon: TbBulb, keywords: 'luz light dark lanterna flashlight', run: toggleLights },
      { id: 'terminal', label: t('palette.terminal'), icon: TbTerminal2, keywords: 'terminal console shell cli bash', run: () => window.dispatchEvent(new CustomEvent('site:terminal')) },
      { id: 'arcade', label: 'Arcade', icon: TbDeviceGamepad2, keywords: 'arcade konami game jogo secret segredo', hidden: true, run: toggleArcade },
    ];
  }, [t, i18n, lightsOff, toggleLights, toggleArcade, notify]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands.filter((c) => !c.hidden);
    return commands.filter((c) => `${c.label} ${c.keywords}`.toLowerCase().includes(q));
  }, [commands, query]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (paletteOpen && !d.open) {
      d.showModal();
      setQuery('');
      setIndex(0);
      requestAnimationFrame(() => input.current?.focus());
    }
    if (!paletteOpen && d.open) d.close();
  }, [paletteOpen]);

  useEffect(() => setIndex(0), [query]);

  const run = (cmd) => {
    setPaletteOpen(false);
    requestAnimationFrame(() => cmd.run());
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndex((i) => (i + 1) % Math.max(results.length, 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndex((i) => (i - 1 + results.length) % Math.max(results.length, 1));
    } else if (e.key === 'Enter' && results[index]) {
      e.preventDefault();
      run(results[index]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label={t('palette.label')}
      onClose={() => setPaletteOpen(false)}
      onClick={(e) => e.target === dialog.current && setPaletteOpen(false)}
    >
      <input
        ref={input}
        className="palette__input"
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={t('palette.placeholder')}
        aria-label={t('palette.placeholder')}
        aria-controls="palette-list"
        aria-activedescendant={results[index] ? `cmd-${results[index].id}` : undefined}
        role="combobox"
        aria-expanded="true"
        autoComplete="off"
        spellCheck="false"
      />
      <ul className="palette__list" id="palette-list" role="listbox">
        {results.length === 0 && <li className="palette__empty">{t('palette.empty')}</li>}
        {results.map((cmd, i) => {
          const Icon = cmd.icon;
          return (
            <li
              key={cmd.id}
              id={`cmd-${cmd.id}`}
              role="option"
              aria-selected={i === index}
              className={`palette__item${i === index ? ' is-active' : ''}`}
              onMouseEnter={() => setIndex(i)}
              onClick={() => run(cmd)}
            >
              <Icon aria-hidden="true" />
              {cmd.label}
            </li>
          );
        })}
      </ul>
      <p className="palette__hint">{t('palette.hint')}</p>
    </dialog>
  );
}

/** A note for the curious ones who open DevTools. */
export function useConsoleGreeting() {
  const { toggleArcade, toggleLights } = useGallery();
  useEffect(() => {
    if (window.__galleryGreeted) return;
    window.__galleryGreeted = true;
    console.log(
      '%cAlan Felipe%c\nBem-vindo aos bastidores. Digite help() para ver os segredos.',
      'font: 400 32px "Bodoni Moda", serif; color: #4EC9D1;',
      'font: 14px system-ui; color: #b4b4c2;',
    );
  }, []);
  useEffect(() => {
    window.help = () => {
      console.log(
        '%cSegredos do site\n%c• Ctrl/Cmd + K: paleta de comandos\n• L: apagar/acender as luzes\n• Clique 5x rápido nas partículas do topo\n• ↑ ↑ ↓ ↓ ← → ← → B A\n• Tecla ao lado do 1 (ou digite terminal): abre o terminal\n• Digite em qualquer lugar: gol, luta, jogo, cafe, matrix\n• Clique 7x no meu nome no rodapé\n• contratar()',
        'font-weight:700;color:#4EC9D1',
        'color:#b4b4c2;line-height:1.8',
      );
      return '🔦';
    };
    window.contratar = () => {
      window.location.href = `mailto:${LINKS.email}?subject=${encodeURIComponent('Vi seu portfólio!')}`;
      return 'Abrindo seu e-mail...';
    };
    window.hire = window.contratar;
    window.arcade = () => {
      toggleArcade();
      return 'GG';
    };
    window.lights = () => {
      toggleLights();
      return 'click';
    };
  }, [toggleArcade, toggleLights]);
}

/** Type "matrix": code rain over the page for a few seconds, in the lamp's colour. */
export function MatrixRain() {
  const { arcade } = useGallery();
  const canvas = useRef(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    // asked for by name, so it runs even with reduced motion (short, and the visitor started it)
    const start = () => setOn(true);
    window.addEventListener('site:matrix', start);
    return () => window.removeEventListener('site:matrix', start);
  }, []);

  useEffect(() => {
    if (!on) return undefined;
    const c = canvas.current;
    const g = c.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 18;
    let cols = [];
    const resize = () => {
      c.width = window.innerWidth * dpr;
      c.height = window.innerHeight * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Array.from({ length: Math.ceil(window.innerWidth / size) }, () => Math.random() * -40);
    };
    resize();
    window.addEventListener('resize', resize);
    const glyphs = 'アカサタナハマヤラワ0123456789<>/{}=;ALANFELIPE';
    const color = arcade ? '168, 85, 247' : '78, 201, 209';
    let raf;
    let last = 0;
    const draw = (now) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 45) return;
      last = now;
      g.fillStyle = 'rgba(9, 9, 22, 0.14)';
      g.fillRect(0, 0, window.innerWidth, window.innerHeight);
      g.font = `600 ${size - 3}px "Hanken Grotesk", monospace`;
      cols.forEach((y, i) => {
        const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
        const x = i * size;
        g.fillStyle = 'rgba(255, 255, 255, 0.9)';
        g.fillText(ch, x, y * size);
        g.fillStyle = `rgba(${color}, 0.75)`;
        g.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], x, (y - 1) * size);
        cols[i] = y * size > window.innerHeight && Math.random() > 0.975 ? 0 : y + 1;
      });
    };
    raf = requestAnimationFrame(draw);
    const stop = setTimeout(() => setOn(false), 7000);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(stop);
      window.removeEventListener('resize', resize);
    };
  }, [on, arcade]);

  if (!on) return null;
  return <canvas ref={canvas} className="matrix-rain" aria-hidden="true" />;
}

/** Seven quick clicks on the footer name: dev mode outlines every box, with the viewport size. */
export function useDevMode() {
  const { notify } = useGallery();
  const { t } = useTranslation();
  const clicks = useRef({ n: 0, timer: null });
  const [on, setOn] = useState(false);
  const onRef = useRef(false);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('is-devmode', on);
    if (!on) return undefined;
    const size = () => html.setAttribute('data-viewport', `${window.innerWidth} × ${window.innerHeight}`);
    size();
    window.addEventListener('resize', size);
    return () => {
      window.removeEventListener('resize', size);
      html.removeAttribute('data-viewport');
    };
  }, [on]);

  return () => {
    const c = clicks.current;
    clearTimeout(c.timer);
    c.n += 1;
    c.timer = setTimeout(() => {
      c.n = 0;
    }, 1500);
    if (c.n >= 7) {
      c.n = 0;
      const next = !onRef.current;
      onRef.current = next;
      setOn(next);
      notify(next ? t('eggs.devOn') : t('eggs.devOff'), 'arcade');
    } else if (c.n >= 4) {
      notify(t('eggs.devCount', { count: 7 - c.n }));
    }
  };
}
