import type { GejalaTerkelompok, KelompokGejala, Penyakit } from '../types/database';

/**
 * Pemetaan kelompok skrining ke kode penyakit.
 *
 * Dipakai untuk dua hal:
 * - mencocokkan rekomendasi lab (P01-P05) dengan kelompok skrining A-E;
 * - menghubungkan relasi `gejala_penyakit` (kode penyakit) dengan
 *   kelompok kandidat di halaman skrining.
 *
 * Sejak migrasi 011, relasi gejala-penyakit yang dapat diubah admin
 * disimpan di tabel `gejala_penyakit`. Pemetaan ini tetap dipertahankan
 * sebagai jembatan karena mesin skrining bekerja dengan kelompok A-E.
 */
export const KELOMPOK_KE_PENYAKIT: Record<string, string> = {
  A: 'P01',
  B: 'P02',
  C: 'P03',
  D: 'P04',
  E: 'P05',
};

/** Kebalikan dari `KELOMPOK_KE_PENYAKIT`: kode penyakit -> kode kelompok. */
export const PENYAKIT_KE_KELOMPOK: Record<string, string> = Object.fromEntries(
  Object.entries(KELOMPOK_KE_PENYAKIT).map(([kelompok, penyakit]) => [penyakit, kelompok]),
);

export interface RelasiPenyakitGejala {
  penyakit: Penyakit;
  kelompok: KelompokGejala | null;
  gejala: GejalaTerkelompok[];
}

/**
 * Menyusun relasi penyakit -> kelompok skrining -> daftar gejalanya.
 *
 * Fungsi ini adalah cadangan berbasis kelompok. Halaman admin relasi
 * memakai tabel `gejala_penyakit`; fungsi ini dipakai bila tabel relasi
 * belum tersedia/kosong.
 */
export function susunRelasi(
  penyakitList: Penyakit[],
  kelompokList: KelompokGejala[],
  gejalaList: GejalaTerkelompok[],
): RelasiPenyakitGejala[] {
  return penyakitList.map((penyakit) => {
    const kelompok =
      kelompokList.find((item) => KELOMPOK_KE_PENYAKIT[item.kode] === penyakit.kode) ?? null;
    const gejala = kelompok
      ? gejalaList.filter((item) => item.kelompok_kode === kelompok.kode)
      : [];
    return { penyakit, kelompok, gejala };
  });
}

/** Nama penyakit yang terkait dengan sebuah kelompok gejala. */
export function namaPenyakitDariKelompok(
  kelompokKode: string | null | undefined,
  penyakitList: Penyakit[],
): string {
  if (!kelompokKode) return '-';
  const kode = KELOMPOK_KE_PENYAKIT[kelompokKode];
  if (!kode) return '-';
  return penyakitList.find((item) => item.kode === kode)?.nama_id ?? kode;
}
