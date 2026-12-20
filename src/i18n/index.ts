import type { SupportedLanguage } from '../types/farmsetu';
import { AVAILABLE_LANGUAGES, TRANSLATIONS, type LanguageOption, type TranslationBundle } from './translations';
import { UI_STRINGS, type UiStrings } from './uiStrings';

export const LANGUAGE_STORAGE_KEY = 'farmsetu_lang_v1';

export function readStoredLanguage(): SupportedLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (raw === 'en' || raw === 'hi' || raw === 'mr') return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'en';
}

export function saveStoredLanguage(lang: SupportedLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota errors
  }
}

export function getLocaleTag(lang: SupportedLanguage): string {
  if (lang === 'mr') return 'mr-IN';
  if (lang === 'hi') return 'hi-IN';
  return 'en-IN';
}

export function getUiStrings(lang: SupportedLanguage): UiStrings {
  return UI_STRINGS[lang];
}

export { AVAILABLE_LANGUAGES, TRANSLATIONS, UI_STRINGS };
export type { LanguageOption, TranslationBundle, UiStrings };
