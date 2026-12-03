import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { COLLECTION, LINKS, ROOMS, WORKS } from '../../data/content';
import { SECRETS, scrollToRoom, useGallery } from '../../lib/gallery';
import './Terminal.sass';

// Command names in both languages point to the same handler.
const ALIASES = {
  ajuda: 'help', help: 'help', '?': 'help',
  whoami: 'whoami', sobre: 'whoami', about: 'whoami',
  projetos: 'projects', projects: 'projects',
  abrir: 'open', open: 'open',
  stack: 'stack', tecnologias: 'stack', skills: 'stack',
  contato: 'contact', contact: 'contact',
  cv: 'cv', curriculo: 'cv', resume: 'cv',
  email: 'email', linkedin: 'linkedin', github: 'github',
  ir: 'goto', goto: 'goto', cd: 'goto',
  ls: 'ls', cat: 'cat',
  limpar: 'clear', clear: 'clear', cls: 'clear',
  sair: 'exit', exit: 'exit', quit: 'exit',
  sudo: 'sudo', date: 'date', data: 'date', echo: 'echo',
  contratar: 'hire', hire: 'hire',
  rm: 'rm',
};
const COMMANDS = Object.keys(ALIASES);
const FILES = { 'sobre.md': 'whoami', 'about.md': 'whoami', 'projetos/': 'projects', 'stack/': 'stack', 'contato.txt': 'contact', 'contact.txt': 'contact', 'cv.pdf': 'cv' };
const ROOM_ALIASES = {
  sobre: 'about', about: 'about', trajetoria: 'journey', journey: 'journey',
  tecnologias: 'collection', stack: 'collection', projetos: 'exhibition', projects: 'exhibition',
  contato: 'contact', contact: 'contact', topo: 'top', top: 'top', home: 'top', '~': 'top',
};

/** A small fake shell: press the key left of 1, type "terminal", or pick it in Ctrl+K. */
export default function Terminal() {
  const { t, i18n } = useTranslation();
  const { notify } = useGallery();
  const pt = i18n.language !== 'en';
  const dialog = useRef(null);
  const input = useRef(null);
  const screen = useRef(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const [lines, setLines] = useState([]);
  const history = useRef({ list: [], i: -1 });

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener('site:terminal', show);
    return () => window.removeEventListener('site:terminal', show);
  }, []);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      if (!lines.length) setLines([{ kind: 'out', text: t('term.welcome') }]);
      requestAnimationFrame(() => input.current?.focus());
    }
    if (!open && d.open) d.close();
    // greeting only on the first open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [lines]);

  const works = t('exhibition.works', { returnObjects: true });
  const say = (text, kind = 'out') => ({ kind, text });

  const later = (fn, ms = 450) => setTimeout(fn, ms);
  const closeThen = (fn) => {
    later(() => {
      setOpen(false);
      fn();
    }, 380);
  };

  const run = (raw) => {
    const [word = '', ...rest] = raw.trim().split(/\s+/);
    const arg = rest.join(' ').toLowerCase();
    const w = word.toLowerCase();
    if (!w) return [];

    // the site's hidden words work here too
    if (SECRETS[w] && SECRETS[w].event !== 'site:terminal') {
      const secret = SECRETS[w];
      closeThen(() => {
        notify(t(secret.msg), 'arcade');
        if (secret.emoji) {
          if (window.scrollY > window.innerHeight * 0.6) window.scrollTo({ top: 0, behavior: 'smooth' });
          window.dispatchEvent(new CustomEvent('site:secret', { detail: { emoji: secret.emoji } }));
        }
        if (secret.event) window.dispatchEvent(new CustomEvent(secret.event));
      });
      return [say(t('term.secret'), 'ok')];
    }

    const cmd = ALIASES[w];
    switch (cmd) {
      case 'help':
        return [say(t('term.help'))];
      case 'whoami':
        return [say(t('term.whoami'))];
      case 'projects':
        return [
          ...WORKS.map((work, i) => say(`  ${i + 1}  ${works[i]?.title.padEnd(26, ' ')} ${works[i]?.type}`)),
          say(t('term.openHint'), 'dim'),
        ];
      case 'open': {
        const n = parseInt(arg, 10);
        const work = WORKS[n - 1];
        if (!work) return [say(t('term.openUsage', { max: WORKS.length }), 'err')];
        window.open(work.url, '_blank', 'noopener');
        return [say(t('term.opening', { name: works[n - 1]?.title }), 'ok')];
      }
      case 'stack':
        return Object.entries(COLLECTION).map(([cat, items]) => say(`${t(`collection.${cat}`)}\n  ${items.join(' · ')}`));
      case 'contact':
        return [say(`  e-mail     ${LINKS.email}`), say(`  linkedin   ${LINKS.linkedin}`), say(`  github     ${LINKS.github}`), say(t('term.contactHint'), 'dim')];
      case 'cv': {
        const a = document.createElement('a');
        a.href = LINKS.cv;
        a.download = LINKS.cvFileName;
        a.click();
        return [say(t('term.cv'), 'ok')];
      }
      case 'email':
        navigator.clipboard?.writeText(LINKS.email).catch(() => {});
        return [say(t('term.copied', { email: LINKS.email }), 'ok')];
      case 'linkedin':
        window.open(LINKS.linkedin, '_blank', 'noopener');
        return [say(t('term.opening', { name: 'LinkedIn' }), 'ok')];
      case 'github':
        window.open(LINKS.github, '_blank', 'noopener');
        return [say(t('term.opening', { name: 'GitHub' }), 'ok')];
      case 'goto': {
        const room = ROOM_ALIASES[arg.replace(/[/.]/g, '')];
        if (!room) return [say(t('term.gotoUsage'), 'err')];
        closeThen(() => (room === 'top' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : ROOMS.includes(room) && scrollToRoom(room)));
        return [say(t('term.going'), 'ok')];
      }
      case 'ls':
        return [say(pt ? 'sobre.md   projetos/   stack/   contato.txt   cv.pdf' : 'about.md   projects/   stack/   contact.txt   cv.pdf')];
      case 'cat': {
        const target = FILES[arg];
        return target ? run(target) : [say(t('term.noFile', { file: arg || '?' }), 'err')];
      }
      case 'clear':
        return null;
      case 'exit':
        later(() => setOpen(false), 120);
        return [];
      case 'sudo':
        if (/contratar|hire/.test(arg)) return run('hire');
        if (arg.startsWith('rm')) return run('rm');
        return [say(t('term.sudo'), 'err')];
      case 'hire':
        later(() => {
          window.location.href = `mailto:${LINKS.email}?subject=${encodeURIComponent(pt ? 'Vi seu portfólio!' : 'Saw your portfolio!')}`;
        }, 600);
        return [say(t('term.hire'), 'ok')];
      case 'rm':
        return [say(t('term.rm'), 'err')];
      case 'date':
        return [say(new Date().toLocaleString(pt ? 'pt-BR' : 'en-US'))];
      case 'echo':
        return [say(rest.join(' '))];
      default:
        return [say(t('term.unknown', { cmd: word }), 'err')];
    }
  };

  const submit = (e) => {
    e.preventDefault();
    const raw = value;
    setValue('');
    if (raw.trim()) {
      history.current.list.push(raw);
      history.current.i = history.current.list.length;
    }
    const out = run(raw);
    if (out === null) {
      setLines([]);
      return;
    }
    setLines((prev) => [...prev, { kind: 'cmd', text: raw }, ...out]);
  };

  const onKeyDown = (e) => {
    const h = history.current;
    if (e.key === 'ArrowUp' && h.list.length) {
      e.preventDefault();
      h.i = Math.max(0, h.i - 1);
      setValue(h.list[h.i]);
    } else if (e.key === 'ArrowDown' && h.list.length) {
      e.preventDefault();
      h.i = Math.min(h.list.length, h.i + 1);
      setValue(h.list[h.i] ?? '');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const v = value.toLowerCase();
      if (!v || v.includes(' ')) return;
      const hit = COMMANDS.filter((c) => c.startsWith(v));
      if (hit.length === 1) setValue(`${hit[0]} `);
      else if (hit.length > 1) setLines((prev) => [...prev, { kind: 'cmd', text: value }, say(hit.join('   '), 'dim')]);
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <dialog
      ref={dialog}
      className="term"
      aria-label={t('term.label')}
      onClose={() => setOpen(false)}
      onClick={(e) => e.target === dialog.current && setOpen(false)}
    >
      <div className="term__bar">
        <span className="term__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="term__title">alan@portfolio: ~</span>
        <button type="button" className="term__close" onClick={() => setOpen(false)} aria-label={t('exhibition.close')}>
          esc
        </button>
      </div>
      <div className="term__screen" ref={screen} onClick={() => input.current?.focus()}>
        <div role="log" aria-live="polite">
          {lines.map((l, i) =>
            l.kind === 'cmd' ? (
              <p key={i} className="term__line term__line--cmd">
                <span className="term__prompt" aria-hidden="true">
                  ~ $
                </span>{' '}
                {l.text}
              </p>
            ) : (
              <p key={i} className={`term__line term__line--${l.kind}`}>
                {l.text}
              </p>
            ),
          )}
        </div>
        <form className="term__form" onSubmit={submit}>
          <label className="term__prompt" htmlFor="term-input">
            ~ $
          </label>
          <input
            ref={input}
            id="term-input"
            className="term__input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
            enterKeyHint="send"
          />
        </form>
      </div>
    </dialog>
  );
}
