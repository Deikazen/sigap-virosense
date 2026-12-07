import { useContext } from 'react';
import { LanguageContext } from './languageContext';

/** Mengambil konteks bahasa. Wajib dipakai di dalam `LanguageProvider`. */
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage harus dipakai di dalam LanguageProvider.');
  }
  return context;
}

/**
 * Memilih teks sesuai bahasa aktif, dengan fallback ke versi Indonesia
 * bila terjemahan Inggris belum tersedia.
 */
export function pick(
  language: 'id' | 'en',
  id: string | null | undefined,
  en: string | null | undefined,
): string {
  if (language === 'en' && en && en.trim().length > 0) return en;
  return id ?? en ?? '';
}
