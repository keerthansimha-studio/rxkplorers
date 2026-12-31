import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';

export const LANG_STORAGE_KEY = 'rxkplorers:lang';

// English-only UI for this phase: the interface always boots in English,
// even if an earlier visit stored another language preference.
function detectLanguage() {
  return 'en';
}

export function applyDocumentLang(language) {
  try {
    document.documentElement.lang = language === 'hi' ? 'hi' : 'en';
  } catch {
    // Non-DOM contexts keep the default.
  }
}

export function persistLanguage(language) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, language === 'hi' ? 'hi' : 'en');
  } catch {
    // Private browsing or quota errors: the choice stays in-memory only.
  }
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi }
  },
  lng: detectLanguage(),
  fallbackLng: 'en',
  // React escapes every string into text nodes; i18next escaping is off.
  interpolation: { escapeValue: false },
  react: { useSuspense: false }
});

applyDocumentLang(i18n.language);

/** Switch language, persist the choice, and sync <html lang>. */
export function changeLanguage(language) {
  const target = language === 'hi' ? 'hi' : 'en';
  i18n.changeLanguage(target);
  applyDocumentLang(target);
  persistLanguage(target);
}

export default i18n;
