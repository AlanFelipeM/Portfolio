import { useTranslation } from 'react-i18next';
import { useGallery } from '../../lib/gallery';
import { useDevMode } from '../Easter/Easter';
import './Footer.sass';

export default function Footer() {
  const { t } = useTranslation();
  const { setPaletteOpen } = useGallery();
  const devClick = useDevMode();
  return (
    <footer className="footer">
      <div className="footer__inner">
        {/* secret: seven quick clicks turn on dev mode */}
        <p className="footer__name" onClick={devClick}>
          Alan Felipe
        </p>
        <p className="footer__line">{t('footer.line')}</p>
        <button type="button" className="footer__hint" onClick={() => setPaletteOpen(true)}>
          {t('footer.hint')}
        </button>
        <p className="footer__copy">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
