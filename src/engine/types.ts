export type TipeGejala = "Pemicu" | "Pendukung";

export type KategoriPenyakit = "A" | "B" | "C" | "D" | "E";

/**
 * Satu item gejala dalam basis aturan skrining.
 * - "Pemicu": gejala utama, bobot = 1
 * - "Pendukung": gejala tambahan, bobot = 0.5 (hanya dihitung bila ada pemicu yang cocok)
 */
export interface GejalaMaster {
  kode: string;
  nama: string;
  tipe: TipeGejala;
  bobot: number;
}

/**
 * Satu penyakit dalam basis aturan (Forward Chaining).
 * Gejala "Pendukung" hanya berperan bila minimal satu "Pemicu" dari
 * penyakit yang sama telah cocok/terpilih user.
 */
export interface PenyakitMaster {
  kode: KategoriPenyakit;
  nama: string;
  saran?: string;
  gejalaPemicu: GejalaMaster[];
  gejalaPendukung: GejalaMaster[];
}

/**
 * Output perhitungan untuk satu penyakit: total bobot (skor) + persentase
 * kecocokan serta daftar gejala yang cocok.
 */
export interface PenyakitHasil {
  kode: KategoriPenyakit;
  nama: string;
  skor: number;
  persentase: number;
  terpicu: boolean;
  gejalaPemicu: string[];
  gejalaPendukung: string[];
}
