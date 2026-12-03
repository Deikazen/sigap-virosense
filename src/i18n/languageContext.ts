import { createContext } from 'react';

/** Bahasa antarmuka yang didukung. */
export type Language = 'id' | 'en';

/**
 * Nilai konteks bahasa.
 *
 * `t` menerjemahkan kunci kamus. Placeholder `{nama}` diisi lewat `vars`.
 * Pilihan bahasa hanya hidup di state React (PRIV-3): tidak disimpan di
 * localStorage/sessionStorage/cookie, sehingga refresh mengembalikan ke `id`.
 */
export interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);
