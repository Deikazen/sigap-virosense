// Tipe database untuk tabel master SIGAP ViroSense (Supabase).

export type StatusKonten = 'draf' | 'tinjauan' | 'terbit';

export interface Penyakit {
  kode: string;
  nama_id: string | null;
  nama_en: string | null;
  penyebab_id: string | null;
  penyebab_en: string | null;
  deskripsi_id: string | null;
  deskripsi_en: string | null;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Pengelompokan penyakit untuk kelompok gejala (mis. HIV, Herpes, HPV). */
export interface Rumpun {
  kode: string;
  nama_id: string;
  nama_en: string | null;
  deskripsi_id: string | null;
  deskripsi_en: string | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface KelompokGejala {
  kode: string;
  nama_id: string;
  nama_en: string | null;
  rumpun: string;
  saran_pemeriksaan_id: string | null;
  saran_pemeriksaan_en: string | null;
  catatan_id: string | null;
  catatan_en: string | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Gejala {
  kode: string;
  kelompok_kode: string;
  nama_id: string;
  nama_en: string | null;
  /** `paparan` untuk riwayat/faktor risiko, `gejala` untuk tanda/gejala. */
  jenis: 'gejala' | 'paparan';
  peran: 'pemicu' | 'pendukung';
  juga_pendukung_kelompok: string[] | null;
  sumber_kode: string[] | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface GejalaTerkelompok extends Gejala {
  kelompok: KelompokGejala | null;
}

/**
 * Relasi banyak-ke-banyak antara gejala dan penyakit.
 *
 * `peran` menentukan bobot saat mesin skrining menilai relasi:
 * pemicu = 1 dan pendukung = 0,5 (keputusan 10.1). Kolom `mb`/`md`
 * tetap disediakan untuk Certainty Factor dan sengaja dibiarkan NULL.
 */
export interface GejalaPenyakit {
  id: number;
  gejala_kode: string;
  penyakit_kode: string;
  peran: 'pemicu' | 'pendukung';
  status: StatusKonten;
  mb: number | null;
  md: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Relasi gejala-penyakit lengkap dengan data induknya. */
export interface RelasiGejalaPenyakit extends GejalaPenyakit {
  gejala: Gejala | null;
  penyakit: Penyakit | null;
}

export interface RekomendasiLab {
  id: number;
  penyakit_kode: string;
  pemeriksaan_id: string;
  pemeriksaan_en: string | null;
  tindak_lanjut_id: string | null;
  tindak_lanjut_en: string | null;
  alasan_ilmiah_id: string | null;
  alasan_ilmiah_en: string | null;
  window_min_hari: number | null;
  window_maks_hari: number | null;
  sumber_kode: string[] | null;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface PembedaPenyakit {
  id: number;
  urutan: number;
  aspek_id: string;
  aspek_en: string | null;
  hiv_id: string | null;
  herpes_id: string | null;
  kutil_id: string | null;
  sumber_kode: string[] | null;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface TitikRawan {
  id: number;
  urutan: number;
  titik_rawan_id: string;
  titik_rawan_en: string | null;
  alasan_id: string | null;
  pengaman_id: string | null;
  sumber_kode: string[] | null;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface Pustaka {
  nomor: number;
  penulis: string;
  tahun: number | null;
  judul: string;
  url: string | null;
  catatan: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export type AksiRiwayat = 'INSERT' | 'UPDATE' | 'DELETE';

export interface RiwayatPerubahan {
  id: number;
  tabel: string;
  kunci: string;
  aksi: AksiRiwayat;
  data_lama: Record<string, unknown> | null;
  data_baru: Record<string, unknown> | null;
  oleh: string | null;
  waktu: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Satu gambar tambahan pada artikel (kolom `artikel.media`). */
export interface MediaArtikel {
  url: string;
  keterangan_id: string | null;
  keterangan_en: string | null;
}

export interface Artikel {
  id: number;
  slug: string;
  kategori_id: string | null;
  kategori_en: string | null;
  judul_id: string;
  judul_en: string | null;
  ringkasan_id: string | null;
  ringkasan_en: string | null;
  isi_id: string | null;
  isi_en: string | null;
  gambar_url: string | null;
  media: MediaArtikel[];
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

export type JenisFaskes =
  | 'rumah_sakit'
  | 'klinik'
  | 'puskesmas'
  | 'lab'
  | 'vct'
  | 'lainnya';

/** Data stadium HIV (terpisah dari tabel penyakit; keputusan 10.3). */
export interface StadiumHiv {
  id: number;
  kode: string;
  nama_id: string;
  nama_en: string | null;
  penjelasan_imunologi_id: string | null;
  penjelasan_imunologi_en: string | null;
  gejala_kode: string[];
  rekomendasi_lab_id: number[];
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Fasilitas layanan kesehatan untuk halaman faskes terdekat. */
export interface Faskes {
  id: number;
  nama: string;
  jenis: JenisFaskes;
  alamat: string;
  kota: string;
  provinsi: string | null;
  latitude: number | null;
  longitude: number | null;
  layanan: string[];
  anonim: boolean;
  tes_mandiri: boolean;
  kontak: string | null;
  jam_operasional: string | null;
  tanggal_verifikasi: string;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Soal kuis edukasi; pilihan disimpan sebagai array. */
export interface Kuis {
  id: number;
  artikel_id: number | null;
  pertanyaan_id: string;
  pertanyaan_en: string | null;
  pilihan_id: string[];
  pilihan_en: string[] | null;
  jawaban_index: number;
  pembahasan_id: string | null;
  pembahasan_en: string | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Counter kunjungan dan skrining per tanggal (hanya angka agregat). */
export interface StatistikHarian {
  tanggal: string;
  kunjungan: number;
  skrining: number;
}

/** Counter hasil skrining per kategori kelompok (A-E) per tanggal. */
export interface StatistikHasil {
  tanggal: string;
  kategori: 'A' | 'B' | 'C' | 'D' | 'E';
  jumlah: number;
}

/** Counter gejala terpilih per tanggal (kode G01-G34). */
export interface StatistikGejala {
  tanggal: string;
  gejala_kode: string;
  jumlah: number;
}

/* ------------------------------------------------------------------
 * Alur penyingkiran skrining (migrasi 010)
 * Seluruh konten alur "mengerucut" di halaman /skrining.
 * ------------------------------------------------------------------ */

/** Pilihan keluhan utama pada langkah pertama skrining. */
export interface AlurSkrining {
  kode: string;
  label_id: string;
  label_en: string | null;
  kandidat_kelompok: string[];
  tampilkan_waktu_paparan: boolean;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Pilihan pada langkah kedua skrining, terikat ke satu keluhan utama. */
export interface AlurPilihan {
  id: number;
  alur_kode: string;
  kode: string;
  label_id: string;
  label_en: string | null;
  kandidat_kelompok: string[];
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Kalimat pembeda untuk satu kelompok gejala (satu baris per kelompok). */
export interface PembedaKelompok {
  id: number;
  kelompok_kode: string;
  deskripsi_id: string;
  deskripsi_en: string | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Opsi khusus pada pertanyaan pembeda (mis. "tidak yakin"). */
export interface PembedaKhusus {
  kode: string;
  label_id: string;
  label_en: string | null;
  /** Rumpun yang disingkirkan; kosong berarti kandidat dipertahankan. */
  singkirkan_rumpun: string[];
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}

/** Pilihan waktu paparan berisiko beserta teks peringatan PEP. */
export interface OpsiWaktuPaparan {
  kode: string;
  label_id: string;
  label_en: string | null;
  peringatan_pep: boolean;
  peringatan_id: string | null;
  peringatan_en: string | null;
  urutan: number;
  status: StatusKonten;
  created_at?: string | null;
  updated_at?: string | null;
}
