import { create } from 'zustand';
import type { StadiumConfig } from '../types/stadium';
import { ar } from './locales/ar';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { hi } from './locales/hi';
import { ru } from './locales/ru';
import { zh } from './locales/zh';
import {
  LANGUAGES,
  type LanguageCode,
  type LanguageMeta,
  type PresetId,
  type TranslationDictionary,
} from './types';

export { LANGUAGES };
export type { LanguageCode, LanguageMeta, PresetId, TranslationDictionary };

const STORAGE_KEY = 'tiermap_lang';
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

const DICTIONARIES: Record<LanguageCode, TranslationDictionary> = {
  en,
  zh,
  hi,
  es,
  fr,
  ar,
  ru,
};

function isSupportedLanguage(value: string | null): value is LanguageCode {
  return Boolean(value && value in DICTIONARIES);
}

function getInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return DEFAULT_LANGUAGE;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSupportedLanguage(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return DEFAULT_LANGUAGE;
}

export function getLanguageMeta(lang: LanguageCode): LanguageMeta {
  return LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
}

export function applyDocumentLocale(lang: LanguageCode) {
  if (typeof document === 'undefined') return;
  const meta = getLanguageMeta(lang);
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.dir;
}

interface LocaleState {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
}

const initialLanguage = getInitialLanguage();
applyDocumentLocale(initialLanguage);

export const useLocaleStore = create<LocaleState>((set) => ({
  language: initialLanguage,
  setLanguage: (lang) => {
    applyDocumentLocale(lang);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage write errors
    }
    set({ language: lang });
  },
}));

export function getTranslation(lang = useLocaleStore.getState().language): TranslationDictionary {
  return DICTIONARIES[lang] ?? DICTIONARIES[DEFAULT_LANGUAGE];
}

export function useI18n() {
  const language = useLocaleStore((s) => s.language);
  const setLanguage = useLocaleStore((s) => s.setLanguage);
  const meta = getLanguageMeta(language);
  const t = DICTIONARIES[language] ?? DICTIONARIES[DEFAULT_LANGUAGE];
  return { language, setLanguage, dir: meta.dir, meta, t };
}

export function getVenueDisplayName(
  config: StadiumConfig,
  t: TranslationDictionary
): string {
  if (
    config.id === 'classic-english' ||
    config.id === 'modern-european' ||
    config.id === 'olympic'
  ) {
    return t.presets[config.id].label;
  }
  if (
    config.id === 'custom' &&
    config.archStyle &&
    config.archStyle in t.presets
  ) {
    return t.presets[config.archStyle].label;
  }
  return config.name;
}
