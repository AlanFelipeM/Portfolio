import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslations from '../locale/en.json';
import ptTranslations from '../locale/pt.json';

const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null;
const browser = typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('pt') ? 'pt' : 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { ...enTranslations },
    pt: { ...ptTranslations },
  },
  lng: saved || browser,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

const syncHtmlLang = (lng) => {
  document.documentElement.lang = lng === 'pt' ? 'pt-BR' : 'en';
};
syncHtmlLang(i18n.language);
i18n.on('languageChanged', (lng) => {
  syncHtmlLang(lng);
  localStorage.setItem('lang', lng);
});

export default i18n;
