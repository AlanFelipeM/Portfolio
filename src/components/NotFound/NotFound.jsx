import { Component, Suspense, lazy, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiArrowRight } from 'react-icons/fi';
import { hasWebGL, useGallery, usePrefersReducedMotion } from '../../lib/gallery';
import './NotFound.sass';

const NotFoundCloud = lazy(() => import('../Particles/NotFoundCloud'));

class Boundary extends Component {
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

export default function NotFound() {
  const { t, i18n } = useTranslation();
  const { arcade } = useGallery();
  const reduceMotion = usePrefersReducedMotion();
  const [webgl] = useState(() => typeof window !== 'undefined' && hasWebGL());
  const [narrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700);

  return (
    <main className="lost" id="main">
      <header className="lost__top">
        <a className="lost__brand" href="/">
          Alan Felipe
        </a>
        <button type="button" className="lost__lang" onClick={() => i18n.changeLanguage(i18n.language === 'pt' ? 'en' : 'pt')}>
          {i18n.language === 'pt' ? 'EN' : 'PT'}
        </button>
      </header>

      <div className="lost__cloud" aria-hidden="true">
        {webgl ? (
          <Boundary>
            <Suspense fallback={<span className="lost__fallback">404</span>}>
              <NotFoundCloud arcade={arcade} reduceMotion={reduceMotion} count={narrow ? 3200 : 4600} />
            </Suspense>
          </Boundary>
        ) : (
          <span className="lost__fallback">404</span>
        )}
      </div>

      <div className="lost__copy">
        <p className="lost__code">
          <span>{t('notFound.code')}</span> · {window.location.pathname}
        </p>
        <h1 className="lost__title">{t('notFound.title')}</h1>
        <p className="lost__text">{t('notFound.text')}</p>
        <div className="lost__actions">
          <a className="btn btn--primary" href="/">
            <FiArrowLeft aria-hidden="true" />
            {t('notFound.home')}
          </a>
          <a className="btn btn--ghost" href="/#exhibition">
            {t('notFound.projects')}
            <FiArrowRight aria-hidden="true" />
          </a>
        </div>
      </div>
    </main>
  );
}
