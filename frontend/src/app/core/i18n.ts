import { Injectable, effect, signal } from '@angular/core';
import { Lang, TRANSLATIONS } from './translations';

const STORAGE_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class I18n {
  lang = signal<Lang>(this.initialLang());

  constructor() {
    // keep the choice after a refresh, and tell the browser the page language
    effect(() => {
      const current = this.lang();
      localStorage.setItem(STORAGE_KEY, current);
      document.documentElement.lang = current;
    });
  }

  /** Translate a key. Unknown keys are returned as they are (handy for server messages). */
  t(key: string, params?: Record<string, string | number>): string {
    let text = TRANSLATIONS[this.lang()][key] ?? TRANSLATIONS.en[key] ?? key;

    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }
    return text;
  }

  set(lang: Lang) {
    this.lang.set(lang);
  }

  private initialLang(): Lang {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
    return navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
  }
}