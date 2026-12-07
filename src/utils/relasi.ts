import type {
  GejalaTerkelompok,
  KelompokGejala,
  Penyakit,
  RekomendasiLab,
  RelasiGejalaPenyakit,
} from '../types/database';

/**
 * Pemetaan kelompok skrining <-> penyakit, dibangun dari data relasi DB.
 *
 * Sumber utama: tabel `gejala_penyakit` (relasi). Tiap relasi punya
 * `penyakit_kode` dan `gejala.kelompok_kode`, jadi peta bisa diturunkan
 * tanpa daftar hardcoded. Dipakai untuk mencocokkan rekomendasi lab
 * (per penyakit) dengan kelompok skrining, dan sebaliknya.
 */
export function bangunPetaPenyakitKelompok(
  relasi: readonly Pick<RelasiGejalaPenyakit, 'penyakit_kode' | 'gejala'>[],
): { penyakitKeKelompok: Record<string, string>; kelompokKePenyakit: Record<string, string> } {
  const penyakitKeKelompok: Record<string, string> = {};
  const kelompokKePenyakit: Record<string, string> = {};
  for (const item of relasi) {
    const kelompok = item.gejala?.kelompok_kode;
    if (!kelompok || !item.penyakit_kode) continue;
    // Pertahankan pemetaan pertama; relasi normalnya 1 penyakit -> 1 kelompok.
    if (!penyakitKeKelompok[item.penyakit_kode]) penyakitKeKelompok[item.penyakit_kode] = kelompok;
    if (!kelompokKePenyakit[kelompok]) kelompokKePenyakit[kelompok] = item.penyakit_kode;
  }
  return { penyakitKeKelompok, kelompokKePenyakit };
}

// Cadangan lama (A-E) bila relasi DB belum ada. Tidak dipakai saat peta dinamis tersedia.
const FALLBACK_KELOMPOK_KE_PENYAKIT: Record<string, string> = {
  A: 'P01',
  B: 'P02',
  C: 'P03',
  D: 'P04',
  E: 'P05',
};


/** Rekomendasi lab yang cocok dengan satu kelompok skrining. */
export function rekomendasiUntukKelompok(
  kelompok: string,
  daftar: readonly RekomendasiLab[],
  kelompokKePenyakit: Readonly<Record<string, string>> = FALLBACK_KELOMPOK_KE_PENYAKIT,
): RekomendasiLab | null {
  const kode = kelompokKePenyakit[kelompok] ?? FALLBACK_KELOMPOK_KE_PENYAKIT[kelompok] ?? kelompok;
  return daftar.find((item) => item.penyakit_kode === kode) ?? null;
}

/** True bila kelompok termasuk rumpun HIV. */
export function adalahKelompokHiv(
  kelompok: string,
  rumpunByKelompok: Readonly<Record<string, string>> = {},
): boolean {
  if (rumpunByKelompok[kelompok]) return rumpunByKelompok[kelompok] === 'HIV';
  // Cadangan bila rumpun belum dimuat: pakai peta lama.
  const penyakit = FALLBACK_KELOMPOK_KE_PENYAKIT[kelompok];
  return penyakit === 'P01' || penyakit === 'P02' || penyakit === 'P03';
}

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
  kelompokKePenyakit: Readonly<Record<string, string>> = FALLBACK_KELOMPOK_KE_PENYAKIT,
): RelasiPenyakitGejala[] {
  return penyakitList.map((penyakit) => {
    const kelompok =
      kelompokList.find((item) => (kelompokKePenyakit[item.kode] ?? FALLBACK_KELOMPOK_KE_PENYAKIT[item.kode]) === penyakit.kode) ??
      null;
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
  kelompokKePenyakit: Readonly<Record<string, string>> = FALLBACK_KELOMPOK_KE_PENYAKIT,
): string {
  if (!kelompokKode) return '-';
  const kode = kelompokKePenyakit[kelompokKode] ?? FALLBACK_KELOMPOK_KE_PENYAKIT[kelompokKode];
  if (!kode) return '-';
  return penyakitList.find((item) => item.kode === kode)?.nama_id ?? kode;
}
