/**
 * Tipe hasil skrining yang dipakai UI.
 *
 * Catatan arsitektur: perhitungan skrining berjalan di browser
 * (`frontend/src/engine/`). Backend FastAPI lama diarsipkan di
 * `archive/backend/` dan tidak lagi menjadi bagian dari runtime.
 */

export interface GejalaItem {
  kode: string;
  nama: string;
  kelompok: string;
  tipe: string;
}

export interface Rekomendasi {
  /** Kode kelompok gejala (A-E bawaan, atau kode buatan admin). */
  kelompok: string;
  judul: string;
  saran: string;
  gejala_pemicu: string[];
  gejala_pendukung: string[];
}

/** Ringkasan penilaian satu kelompok setelah penyingkiran. */
export interface PenilaianKelompok {
  kelompok: string;
  judul: string;
  terpicu: boolean;
  pemicu: string[];
  pendukung: string[];
}

export interface SkriningResponse {
  peringatan: string;
  rekomendasi: Rekomendasi[];
  /**
   * Seluruh kelompok yang masih diperiksa beserta status terpicu/tersingkir.
   * Hanya di memori, tidak dikirim ke server.
   */
  penilaian?: PenilaianKelompok[];
  /**
   * True bila pengguna menyatakan paparan berisiko kurang dari 72 jam.
   * Hanya boolean turunan; tanggal/waktu tidak pernah disimpan atau dikirim.
   */
  darurat_pep?: boolean;
  /**
   * Nama gejala dua bahasa untuk tampilan hasil.
   * Hanya ada di memori (tidak dikirim ke server).
   */
  nama_gejala?: Record<string, { id: string; en: string | null }>;
  /** Kode riwayat paparan yang dipilih, dipisahkan dari gejala. */
  gejala_paparan?: string[];
  /**
   * Kode seluruh gejala yang dipilih. Dipakai untuk statistik anonim
   * SETELAH pengguna memberi izin. Tidak dikirim secara otomatis.
   */
  gejala_dipilih?: string[];
}
