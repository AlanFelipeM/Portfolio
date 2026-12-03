/* eslint-disable react/prop-types */
import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight, FiCopy, FiDownload, FiGithub, FiLinkedin, FiMail, FiPlay, FiX } from 'react-icons/fi';
import portrait from '/src/img/eu.png';
import { COLLECTION, JOURNEY, LEVELS, LINKS, WORKS } from '../../data/content';
import { hasWebGL, useGallery, useLitOnView, usePrefersReducedMotion } from '../../lib/gallery';
import './Rooms.sass';

const TechSphere = lazy(() => import('../TechSphere/TechSphere'));
const ContactCloud = lazy(() => import('../Particles/ContactCloud'));

/** Mount a WebGL scene a screen early, and only run it while it is on screen. */
function useSceneGate(enabled) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return undefined;
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const vis = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, [enabled]);
  return { ref, near, onScreen };
}

export function About() {
  const { t } = useTranslation();
  const ref = useLitOnView();
  const facts = [
    ['factBase', 'factBaseValue'],
    ['factSince', 'factSinceValue'],
    ['factLanguages', 'factLanguagesValue'],
    ['factFocus', 'factFocusValue'],
  ];
  return (
    <section className="room about" id="about" ref={ref} aria-labelledby="about-title">
      <div className="room__head">
        <h2 className="room__title" id="about-title">
          {t('about.title')}
        </h2>
      </div>
      <div className="about__grid">
        <div className="about__text">
          <p className="about__lead">{t('about.lead')}</p>
          <p>{t('about.p1')}</p>
          <p>{t('about.p2')}</p>
          <p>{t('about.p3')}</p>
          <blockquote className="about__quote">
            <p>{t('about.quote')}</p>
          </blockquote>
        </div>
        <aside className="about__side">
          <figure className="portrait">
            <div className="portrait__frame">
              <img src={portrait} alt={t('about.portraitTitle')} width="500" height="500" loading="lazy" />
            </div>
            <figcaption className="museum-label">
              <strong>{t('about.portraitTitle')}</strong>
              <span>{t('about.portraitMeta')}</span>
            </figcaption>
          </figure>
          <div className="facts">
            <h3 className="facts__title">{t('about.factsTitle')}</h3>
            <dl>
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{t(`about.${k}`)}</dt>
                  <dd>{t(`about.${v}`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </aside>
      </div>
    </section>
  );
}

export function Journey() {
  const { t } = useTranslation();
  const ref = useLitOnView();
  const list = useRef(null);
  const reduceMotion = usePrefersReducedMotion();
  const items = t('journey.items', { returnObjects: true });

  // the rail fills with light as the visitor scrolls through the timeline
  useEffect(() => {
    const el = list.current;
    if (!el) return undefined;
    if (reduceMotion) {
      el.style.setProperty('--fill', '1');
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / r.height;
      el.style.setProperty('--fill', String(Math.min(1, Math.max(0, p))));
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
  }, [reduceMotion]);

  return (
    <section className="room journey" id="journey" ref={ref} aria-labelledby="journey-title">
      <div className="room__head">
        <h2 className="room__title" id="journey-title">
          {t('journey.title')}
        </h2>
        <p className="room__intro">{t('journey.intro')}</p>
      </div>
      <ol className="timeline" ref={list}>
        {Array.isArray(items) &&
          items.map((item, i) => {
            const meta = JOURNEY[i] || {};
            return (
              <li
                key={item.period}
                className={`step${meta.current ? ' is-current' : ''}${meta.future ? ' is-future' : ''}`}
              >
                <p className="step__period">
                  {item.period}
                  {meta.current && <span className="step__now">{t('journey.now')}</span>}
                  {meta.future && <span className="step__now step__now--future">{t('journey.future')}</span>}
                </p>
                <span className="step__dot" aria-hidden="true" />
                <div className="step__body">
                  <h3 className="step__role">{item.role}</h3>
                  <p className="step__org">{item.org}</p>
                  <p className="step__text">{item.text}</p>
                  {meta.tags?.length > 0 && (
                    <ul className="step__tags">
                      {meta.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
      </ol>
    </section>
  );
}

export function Collection() {
  const { t } = useTranslation();
  const { arcade } = useGallery();
  const reduceMotion = usePrefersReducedMotion();
  const ref = useLitOnView();
  const stage = useRef(null);
  const [active, setActive] = useState('ai');
  const [preview, setPreview] = useState(null);
  const [near, setNear] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [webgl] = useState(() => typeof window !== 'undefined' && hasWebGL());

  // load the scene a screen early, render it only while visible
  useEffect(() => {
    const el = stage.current;
    if (!el || !webgl) return;
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    const vis = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting));
    pre.observe(el);
    vis.observe(el);
    return () => {
      pre.disconnect();
      vis.disconnect();
    };
  }, [webgl]);

  const groups = useMemo(
    () =>
      Object.entries(COLLECTION).map(([key, items]) => ({
        key,
        items: items.map((name) => t(`collection.items.${name}`, { defaultValue: name })),
        levels: items.map((name) => LEVELS[name] ?? 0),
      })),
    [t],
  );
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <section className="room collection" id="collection" ref={ref} aria-labelledby="collection-title">
      <div className="room__head">
        <h2 className="room__title" id="collection-title">
          {t('collection.title')}
        </h2>
        <p className="room__intro">{t('collection.intro', { count: total })}</p>
      </div>
      <div className={`collection__body${webgl ? '' : ' is-flat'}`}>
        <ul className="shelves">
          {groups.map((g) => {
            const open = active === g.key;
            return (
              <li key={g.key} className={`shelf${open ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="shelf__head"
                  aria-expanded={open}
                  aria-controls={`shelf-${g.key}`}
                  onClick={() => setActive(g.key)}
                  onPointerEnter={() => setPreview(g.key)}
                  onPointerLeave={() => setPreview(null)}
                  onFocus={() => setPreview(g.key)}
                  onBlur={() => setPreview(null)}
                >
                  <span className="shelf__dot" aria-hidden="true" />
                  <span className="shelf__name">{t(`collection.${g.key}`)}</span>
                  <span className="shelf__count">{String(g.items.length).padStart(2, '0')}</span>
                </button>
                <div className="shelf__panel" id={`shelf-${g.key}`}>
                  <ul className="shelf__items">
                    {g.items.map((name, i) => (
                      <li key={name} style={{ '--level': g.levels[i] / 100, '--i': i }}>
                        <span className="shelf__item-name">{name}</span>
                        <span className="shelf__bar" aria-hidden="true" />
                        <span className="shelf__pct">{g.levels[i]}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ul>
        {webgl && (
          <div className="collection__stage" ref={stage} aria-hidden="true">
            {near && (
              <SceneBoundary>
                <Suspense fallback={null}>
                  <TechSphere
                    groups={groups}
                    focus={preview ?? active}
                    onHover={setPreview}
                    onPick={setActive}
                    reduceMotion={reduceMotion}
                    arcade={arcade}
                    active={onScreen}
                  />
                </Suspense>
              </SceneBoundary>
            )}
            <p className="collection__hint">{t('collection.hint')}</p>
          </div>
        )}
      </div>
    </section>
  );
}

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
    return this.state.failed ? null : this.props.children;
  }
}

function VideoDialog({ open, onClose, src, title }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="video-dialog"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
    >
      <div className="video-dialog__bar">
        <strong>{title}</strong>
        <button type="button" className="video-dialog__close" onClick={onClose} aria-label={t('exhibition.close')}>
          <FiX aria-hidden="true" />
        </button>
      </div>
      {open && (
        <video controls autoPlay playsInline>
          <source src={src} type="video/mp4" />
          {t('exhibition.videoFallback')}
        </video>
      )}
    </dialog>
  );
}

function Project({ work, copy, index, total, onWatch }) {
  const { t } = useTranslation();
  const win = useRef(null);
  const host = work.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = win.current;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.classList.add('is-tilting');
    el.style.setProperty('--ry', `${(x - 0.5) * 8}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 6}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
  };
  const onLeave = () => {
    const el = win.current;
    el.classList.remove('is-tilting');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };
  const n = String(index + 1).padStart(2, '0');
  return (
    <article className="project" aria-labelledby={`work-${work.id}`}>
      <div className="project__info">
        <span className="project__ghost" aria-hidden="true">
          {n}
        </span>
        <p className="project__count">
          <strong>{n}</strong> / {String(total).padStart(2, '0')}
        </p>
        <h3 className="project__title" id={`work-${work.id}`}>
          {copy.title}
        </h3>
        <p className="project__type">{copy.type}</p>
        <p className="project__text">{copy.text}</p>
        <ul className="project__stack" aria-label={t('exhibition.technique')}>
          {work.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="project__links">
          <a className="btn btn--primary" href={work.url} target="_blank" rel="noreferrer">
            {t('exhibition.visit')}
            <FiArrowUpRight aria-hidden="true" />
          </a>
          {work.repo && (
            <a className="btn btn--ghost" href={work.repo} target="_blank" rel="noreferrer">
              <FiGithub aria-hidden="true" />
              {t('exhibition.code')}
            </a>
          )}
          {work.video && (
            <button type="button" className="btn btn--ghost" onClick={onWatch}>
              <FiPlay aria-hidden="true" />
              {t('exhibition.watch')}
            </button>
          )}
        </div>
      </div>
      <a
        className="browser"
        href={work.url}
        target="_blank"
        rel="noreferrer"
        ref={win}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-label={`${t('exhibition.visit')}: ${copy.title}`}
      >
        <span className="browser__bar" aria-hidden="true">
          <span className="browser__dots">
            <i />
            <i />
            <i />
          </span>
          <span className="browser__url">{host}</span>
          <FiArrowUpRight className="browser__go" />
        </span>
        <span className="browser__screen">
          <img src={work.img} alt="" loading="lazy" />
        </span>
      </a>
    </article>
  );
}

export function Exhibition() {
  const { t } = useTranslation();
  const ref = useLitOnView({ threshold: 0.05 });
  const list = useRef(null);
  const reduceMotion = usePrefersReducedMotion();
  const copy = t('exhibition.works', { returnObjects: true });
  const [video, setVideo] = useState(null);

  // each browser window opens like a laptop lid as it rises into view
  useEffect(() => {
    const root = list.current;
    if (!root) return undefined;
    const wins = [...root.querySelectorAll('.browser')];
    if (reduceMotion) {
      wins.forEach((w) => w.style.setProperty('--p', '1'));
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = window.innerHeight;
      wins.forEach((w) => {
        const r = w.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (h - r.top) / (h * 0.65)));
        w.style.setProperty('--p', p.toFixed(3));
      });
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
  }, [reduceMotion]);

  return (
    <section className="room exhibition" id="exhibition" ref={ref} aria-labelledby="exhibition-title">
      <div className="room__head">
        <h2 className="room__title" id="exhibition-title">
          {t('exhibition.title')}
        </h2>
        <p className="room__intro">{t('exhibition.intro')}</p>
      </div>
      <div className="projects" ref={list}>
        {WORKS.map((work, i) => (
          <Project
            key={work.id}
            work={work}
            copy={Array.isArray(copy) ? copy[i] : {}}
            index={i}
            total={WORKS.length}
            onWatch={() => setVideo(work)}
          />
        ))}
      </div>
      <div className="exhibition__more">
        <a className="btn btn--ghost" href={LINKS.github} target="_blank" rel="noreferrer">
          <FiGithub aria-hidden="true" />
          {t('exhibition.more')}
        </a>
      </div>
      <VideoDialog
        open={!!video}
        onClose={() => setVideo(null)}
        src={video?.video}
        title={t('exhibition.videoTitle')}
      />
    </section>
  );
}

export function Contact() {
  const { t } = useTranslation();
  const { notify, arcade } = useGallery();
  const reduceMotion = usePrefersReducedMotion();
  const ref = useLitOnView();
  const [webgl] = useState(() => typeof window !== 'undefined' && hasWebGL());
  const scene = useSceneGate(webgl);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      notify(t('contact.copied'));
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
    }
  };
  return (
    <section className="room contact" id="contact" ref={ref} aria-labelledby="contact-title">
      <div className="contact__grid">
        <div className="contact__intro">
          <h2 className="room__title contact__title" id="contact-title">
            {t('contact.title')}
          </h2>
          <p className="contact__lead">{t('contact.lead')}</p>
          <p className="contact__text">{t('contact.text')}</p>
          {webgl && (
            <div className="contact__cloud" ref={scene.ref} aria-hidden="true">
              {scene.near && (
                <SceneBoundary>
                  <Suspense fallback={null}>
                    <ContactCloud greeting={t('contact.hi')} arcade={arcade} reduceMotion={reduceMotion} active={scene.onScreen} />
                  </Suspense>
                </SceneBoundary>
              )}
            </div>
          )}
        </div>
        <ul className="ledger">
          <li className="ledger__row ledger__row--email">
            <span className="ledger__key">
              <FiMail aria-hidden="true" />
              {t('contact.email')}
            </span>
            <a className="ledger__value" href={`mailto:${LINKS.email}`}>
              {LINKS.email}
            </a>
            <button type="button" className="ledger__action" onClick={copyEmail} aria-label={t('contact.copy')}>
              <FiCopy aria-hidden="true" />
            </button>
          </li>
          <li className="ledger__row">
            <span className="ledger__key">
              <FiLinkedin aria-hidden="true" />
              {t('contact.linkedin')}
            </span>
            <a className="ledger__value" href={LINKS.linkedin} target="_blank" rel="noreferrer">
              /in/alan-felipe
            </a>
            <FiArrowUpRight className="ledger__arrow" aria-hidden="true" />
          </li>
          <li className="ledger__row">
            <span className="ledger__key">
              <FiGithub aria-hidden="true" />
              {t('contact.github')}
            </span>
            <a className="ledger__value" href={LINKS.github} target="_blank" rel="noreferrer">
              /AlanFelipeM
            </a>
            <FiArrowUpRight className="ledger__arrow" aria-hidden="true" />
          </li>
          <li className="ledger__row">
            <span className="ledger__key">
              <FiDownload aria-hidden="true" />
              {t('contact.cv')}
            </span>
            <a className="ledger__value" href={LINKS.cv} download={LINKS.cvFileName}>
              {LINKS.cvFileName}
            </a>
            <FiArrowUpRight className="ledger__arrow" aria-hidden="true" />
          </li>
        </ul>
      </div>
    </section>
  );
}

