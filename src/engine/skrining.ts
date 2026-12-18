import type { KategoriPenyakit, PenyakitHasil, PenyakitMaster } from "./types";

/** Peringatan standar yang disampaikan setelah proses skrining. */
export const PERINGATAN =
  "Ini bukan diagnosis. Tidak adanya gejala atau saran bukan berarti bebas infeksi. CDC menganjurkan semua orang berusia 13-64 tahun dites HIV minimum satu kali.";

/**
 * Normalisasi kode gejala yang dipilih user (contoh: "g05 " -> "G05").
 */
const normalisasiKode = (kode: string): string => kode.trim().toUpperCase();

/** Hasil perhitungan skor untuk satu penyakit. */
export interface SkorPenyakit {
  kode: KategoriPenyakit;
  nama: string;
  skor: number;
  persentase: number;
  terpicu: boolean;
  gejalaPemicu: string[];
  gejalaPendukung: string[];
}

/**
 * Menghitung skor (Certainty Factor hasil) dan persentase kecocokan
 * untuk satu penyakit berdasarkan gejala yang dipilih user.
 *
 * Forward chaining (per step per penyakit):
 * - Gejala "Pemicu" yang dipilih dan cocok -> menambah skor (bobot = 1).
 * - Gejala "Pendukung" HANYA dihitung -> bila minimal satu "Pemicu"
 *   dari penyakit yang sama sudah terpilih.
 *
 * Persentase = (skor yang dihitung / skor maksimal penyakit) * 100.
 */
export function hitungSkorPenyakit(
  penyakit: PenyakitMaster,
  gejalaDipilih: readonly string[],
): SkorPenyakit {
  const kodesDipilih = new Set(gejalaDipilih.map(normalisasiKode));

  const pemicuTerpilih = penyakit.gejalaPemicu.filter(
    (gejala) => kodesDipilih.has(gejala.kode),
  );
  const terpicu = pemicuTerpilih.length > 0;
  const pendukungTerpilih = terpicu
    ? penyakit.gejalaPendukung.filter((gejala) => kodesDipilih.has(gejala.kode))
    : [];

  const skor = terpicu
    ? [...penyakit.gejalaPemicu, ...penyakit.gejalaPendukung]
        .filter((gejala) => kodesDipilih.has(gejala.kode))
        .reduce((total, gejala) => total + gejala.bobot, 0)
    : 0;

  const skorMaksimal =
    [...penyakit.gejalaPemicu, ...penyakit.gejalaPendukung].reduce(
      (total, gejala) => total + gejala.bobot,
      0,
    );
  const persentase =
    terpicu && skorMaksimal > 0 ? Math.min(100, (skor / skorMaksimal) * 100) : 0;

  return {
    kode: penyakit.kode,
    nama: penyakit.nama,
    skor,
    persentase: Math.round(persentase * 10) / 10,
    terpicu,
    gejalaPemicu: pemicuTerpilih.map((gejala) => gejala.kode),
    gejalaPendukung: pendukungTerpilih.map((gejala) => gejala.kode),
  };
}

/**
 * Menilai sekumpulan kelompok kandidat (hasil penyingkiran di UI) tanpa
 * memilih pemenang. Dipakai halaman skrining untuk menampilkan kelompok
 * yang masih mungkin dan yang tersingkir.
 */
export function nilaiKelompok(
  kandidat: readonly PenyakitMaster[],
  gejalaDipilih: readonly string[],
): SkorPenyakit[] {
  return kandidat.map((penyakit) => hitungSkorPenyakit(penyakit, gejalaDipilih));
}

/**
 * Mengurutkan hasil yang terpicu: pemicu terbanyak lebih dulu, lalu
 * pendukung terbanyak. Tidak menampilkan persentase/peringkat sebagai
 * diagnosis (keputusan 10.1).
 */
export function urutkanTerpicu(
  hasil: readonly SkorPenyakit[],
): SkorPenyakit[] {
  return hasil
    .filter((item) => item.terpicu)
    .slice()
    .sort(
      (a, b) =>
        b.gejalaPemicu.length - a.gejalaPemicu.length ||
        b.skor - a.skor ||
        b.gejalaPendukung.length - a.gejalaPendukung.length,
    );
}

/** True jika hasil skor penyakit saat ini lebih tinggi/lebih kuat dari hasil sebelumnya. */
function lebihTinggi(a: SkorPenyakit, b: SkorPenyakit): boolean {
  return (
    a.skor > b.skor || (a.skor === b.skor && a.persentase > b.persentase)
  );
}

/**
 * Menentukan penyakit terdekat (Top 1) dari sekumpulan gejala yang dipilih user.
 *
 * - Evaluasi setiap penyakit via forward chaining sederhana (IF-THEN berbasis pemicu).
 * - Gejala pendukung hanya dihitung bila ada pemicu dari penyakit yang sama.
 * - Output: HANYLA 1 objek penyakit (pemenang dengan skor tertinggi / paling mendekati),
 *   lengkap dengan nilai persentase kecocokannya. Null bila tidak ada penyakit yang terpicu.
 */
export function hitungPenyakitTerdekat(
  gejalaDipilih: readonly string[],
  dataMaster: readonly PenyakitMaster[],
): PenyakitHasil | null {
  const terpicu = dataMaster
    .map((penyakit) => ({
      penyakit,
      hasil: hitungSkorPenyakit(penyakit, gejalaDipilih),
    }))
    .filter((entry) => entry.hasil.terpicu);

  if (terpicu.length === 0) {
    return null;
  }

  const pemenang = terpicu.reduce(
    (current, entry) => (lebihTinggi(entry.hasil, current.hasil) ? entry : current),
    terpicu[0],
  );

  return pemenang.hasil;
}
