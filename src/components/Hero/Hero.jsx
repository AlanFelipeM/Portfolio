import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowDown, FiDownload } from 'react-icons/fi';
import { LINKS } from '../../data/content';
import { hasWebGL, scrollToRoom, useGallery, usePrefersReducedMotion } from '../../lib/gallery';
import './Hero.sass';

const Sculpture = lazy(() => import('../Sculpture/Sculpture'));

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    // eslint-disable-next-line react/prop-types
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StaticPiece() {
  return (
    <svg className="hero__static" viewBox="0 0 400 520" aria-hidden="true">
      <defs>
        <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4EC9D1" stopOpacity="0.28" />
          <stop offset="1" stopColor="#4EC9D1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M185 0 L215 0 L330 400 L70 400 Z" fill="url(#cone)" />
      <path d="M118 232 L158 182 L178 182 L138 232 L178 282 L158 282 Z M282 232 L242 182 L222 182 L262 232 L222 282 L242 282 Z M188 290 L205 290 L222 174 L205 174 Z" fill="#14143a" stroke="#4EC9D1" strokeWidth="2" strokeLinejoin="round" />
      <rect x="120" y="380" width="160" height="140" fill="#141432" />
      <rect x="120" y="380" width="160" height="2" fill="#4EC9D1" />
    </svg>
  );
}

export default function Hero() {
  const { t } = useTranslation();
  const { arcade, notify } = useGallery();
  const reduceMotion = usePrefersReducedMotion();
  const stage = useRef(null);
  const [visible, setVisible] = useState(true);
  const [webgl] = useState(() => typeof window !== 'undefined' && hasWebGL());
  const [combo, setCombo] = useState(0);
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 901px)').matches);
  const comboRef = useRef({ count: 0, timer: null });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 901px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  // typewriter: the greeting once, then the name writes, rests, erases and writes again
  const hello = t('hero.hello');
  const name = 'Alan Felipe';
  const total = hello.length + name.length;
  const [typed, setTyped] = useState(0);
  const [busy, setBusy] = useState(true);
  const lens = useRef({ hello: 0, total: 0 });
  lens.current = { hello: hello.length, total };
  useEffect(() => {
    // typing is not travel motion, so it runs for everyone
    let n = 0;
    let dir = 1;
    let timer;
    const tick = () => {
      n += dir;
      setTyped(n);
      if (dir === 1 && n >= lens.current.total) {
        setBusy(false);
        timer = setTimeout(() => {
          dir = -1;
          setBusy(true);
          tick();
        }, 2800);
        return;
      }
      if (dir === -1 && n <= lens.current.hello) {
        setBusy(false);
        timer = setTimeout(() => {
          dir = 1;
          setBusy(true);
          tick();
        }, 600);
        return;
      }
      const h = lens.current.hello;
      const delay = dir === -1 ? 55 : n < h ? 45 : n === h ? 320 : 110;
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
    // the loop runs once per load; a language switch just swaps the greeting text
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const helloN = Math.min(typed, hello.length);
  const nameN = Math.max(0, Math.min(typed, total) - hello.length);
  const onName = typed >= hello.length;
  const caret = <span className={`hero__caret${busy ? ' is-typing' : ''}`} aria-hidden="true" />;

  const onHit = () => {
    const c = comboRef.current;
    clearTimeout(c.timer);
    c.count += 1;
    const count = c.count;
    setCombo(count);
    if (count === 5) notify(t('eggs.ko'), 'arcade');
    c.timer = setTimeout(() => {
      c.count = 0;
      setCombo(0);
    }, 1400);
    return count;
  };

  return (
    <header className="hero" id="top">
      <div className="hero__copy">
        <h1 className="hero__title">
          <span className="visually-hidden">
            {hello} {name}
          </span>
          <span className="hero__hello" aria-hidden="true">
            {hello.slice(0, helloN)}
            {!onName && caret}
            <span className="hero__ghost">{hello.slice(helloN)}</span>
          </span>
          <span className="hero__name" aria-hidden="true">
            {name.slice(0, nameN)}
            {onName && caret}
            <span className="hero__ghost">{name.slice(nameN)}</span>
          </span>
        </h1>
        <p className="hero__role">{t('hero.role')}</p>
        <div className="hero__actions">
          <a className="btn btn--primary" href={LINKS.cv} download={LINKS.cvFileName}>
            <FiDownload aria-hidden="true" />
            {t('hero.cv')}
          </a>
          <a
            className="btn btn--ghost"
            href="#exhibition"
            onClick={(e) => {
              e.preventDefault();
              scrollToRoom('exhibition');
            }}
          >
            {t('hero.tour')}
            <FiArrowDown aria-hidden="true" />
          </a>
        </div>
      </div>

      <figure className="hero__stage" ref={stage}>
        <div className="hero__canvas" role="img" aria-label={t('hero.sculptureAlt')}>
          {webgl ? (
            <SceneBoundary fallback={<StaticPiece />}>
              <Suspense fallback={<StaticPiece />}>
                <Sculpture arcade={arcade} reduceMotion={reduceMotion} onHit={onHit} active={visible} wide={wide} />
              </Suspense>
            </SceneBoundary>
          ) : (
            <StaticPiece />
          )}
          {combo > 1 && (
            <span key={combo} className={`hero__combo${combo >= 5 ? ' is-ko' : ''}`} aria-hidden="true">
              {combo >= 5 ? 'K.O.' : t('eggs.combo', { count: combo })}
            </span>
          )}
        </div>
        <figcaption className="museum-label hero__label">
          <strong>{t('hero.labelTitle')}</strong>
          <span>{t('hero.labelArtist')}</span>
          <span>{t('hero.labelMedium')}</span>
          <em>{t('hero.labelTechnique')}</em>
        </figcaption>
      </figure>

      <a
        className="hero__scroll"
        href="#about"
        onClick={(e) => {
          e.preventDefault();
          scrollToRoom('about');
        }}
      >
        <span>{t('hero.scroll')}</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </a>
    </header>
  );
}
