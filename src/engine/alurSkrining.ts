/**
 * Alur penyingkiran (narrowing) skrining di sisi pengguna.
 *
 * Sejak migrasi 010, konten alur dikelola lewat admin dan dibaca dari
 * tabel `alur_skrining`, `pembeda_kelompok`, `pembeda_khusus`, dan
 * `opsi_waktu_paparan`. Konstanta di bawah hanyalah cadangan (fallback)
 * bila data belum termigrasi atau gagal dimuat.
 *
 * Modul ini murni: tanpa jaringan, tanpa akses storage. Semua
 * perhitungan tetap berjalan di browser (PRIV-2).
 */

/** Pilihan keluhan utama (tabel `alur_skrining`). */
export interface OpsiAwal {
  kode: string;
  label_id: string;
  label_en: string | null;
  kandidat_kelompok: string[];
  tampilkan_waktu_paparan: boolean;
}

/** Kalimat pembeda per kelompok (tabel `pembeda_kelompok`). */
export interface PembedaKelompok {
  kelompok_kode: string;
  deskripsi_id: string;
  deskripsi_en: string | null;
}

/** Opsi khusus pertanyaan pembeda (tabel `pembeda_khusus`). */
export interface PembedaKhusus {
  kode: string;
  label_id: string;
  label_en: string | null;
  /** Rumpun yang disingkirkan; kosong berarti kandidat dipertahankan. */
  singkirkan_rumpun: string[];
}

/** Pilihan waktu paparan (tabel `opsi_waktu_paparan`). */
export interface OpsiWaktu {
  kode: string;
  label_id: string;
  label_en: string | null;
  peringatan_pep: boolean;
  peringatan_id: string | null;
  peringatan_en: string | null;
}

/** Cadangan bila tabel `alur_skrining` belum tersedia/kosong. */
export const OPSI_AWAL: readonly OpsiAwal[] = [
  {
    kode: "paparan",
    label_id:
      "Pernah melakukan hal yang berisiko tertular (seks tanpa kondom, jarum suntik, transfusi)",
    label_en:
      "I had a risky exposure (unprotected sex, shared needles, transfusion)",
    kandidat_kelompok: ["A", "B"],
    tampilkan_waktu_paparan: true,
  },
  {
    kode: "flu",
    label_id:
      "Demam atau keluhan seperti flu (radang tenggorokan, pegal, lelah)",
    label_en: "Fever or flu-like complaints (sore throat, body aches, fatigue)",
    kandidat_kelompok: ["A", "B"],
    tampilkan_waktu_paparan: true,
  },
  {
    kode: "genital",
    label_id:
      "Ada keluhan di kelamin atau dubur (lepuh, luka, benjolan, gatal)",
    label_en:
      "Something in the genital or anal area (blister, sore, lump, itching)",
    kandidat_kelompok: ["D", "E"],
    tampilkan_waktu_paparan: false,
  },
  {
    kode: "lanjut",
    label_id:
      "Keluhan berat atau infeksi berulang (TBC, cacar ular, jamur mulut, pneumonia, hasil tes HIV reaktif)",
    label_en:
      "Severe complaints or repeated infections (TB, shingles, oral thrush, pneumonia, reactive HIV test)",
    kandidat_kelompok: ["C"],
    tampilkan_waktu_paparan: true,
  },
  {
    kode: "pembengkakan",
    label_id: "Kelenjar getah bening bengkak (leher, ketiak, atau lipat paha)",
    label_en: "Swollen lymph nodes (neck, armpit, or groin)",
    kandidat_kelompok: ["B", "D", "E"],
    tampilkan_waktu_paparan: true,
  },
  {
    kode: "tidak_yakin",
    label_id: "Tidak yakin atau tidak ada keluhan tertentu",
    label_en: "Not sure or no specific complaint",
    kandidat_kelompok: ["A", "B", "C", "D", "E"],
    tampilkan_waktu_paparan: true,
  },
];

/** Cadangan bila tabel `pembeda_kelompok` belum tersedia/kosong. */
export const PEMBEDA_KELOMPOK: readonly PembedaKelompok[] = [
  {
    kelompok_kode: "A",
    deskripsi_id:
      "Tidak ada keluhan khas; saya merasa pernah terpapar HIV dan ingin memeriksa.",
    deskripsi_en:
      "No typical complaint; I think I had an HIV exposure and want to get tested.",
  },
  {
    kelompok_kode: "B",
    deskripsi_id:
      "Demam atau keluhan mirip flu yang muncul setelah kemungkinan paparan.",
    deskripsi_en:
      "Fever or flu-like complaints appearing after a possible exposure.",
  },
  {
    kelompok_kode: "C",
    deskripsi_id: "Keluhan berat atau infeksi berulang yang menetap.",
    deskripsi_en: "Severe or repeated infections that persist.",
  },
  {
    kelompok_kode: "D",
    deskripsi_id: "Ada lepuh atau luka nyeri di kelamin/dubur, bisa kambuh.",
    deskripsi_en:
      "Painful blisters or sores in the genital/anal area, possibly recurring.",
  },
  {
    kelompok_kode: "E",
    deskripsi_id:
      "Ada benjolan padat atau seperti kembang kol di kelamin/dubur.",
    deskripsi_en: "Firm or cauliflower-like lumps in the genital/anal area.",
  },
];

/** Cadangan bila tabel `pembeda_khusus` belum tersedia/kosong. */
export const PEMBEDA_KHUSUS: readonly PembedaKhusus[] = [
  {
    kode: "tidak_yakin",
    label_id: "Tidak yakin atau tidak ada yang cocok",
    label_en: "Not sure or nothing fits",
    singkirkan_rumpun: [],
  },
  {
    kode: "tidak_ada_genital",
    label_id: "Tidak ada masalah di kelamin atau dubur",
    label_en: "No problem in the genital or anal area",
    singkirkan_rumpun: ["HERPES", "HPV"],
  },
];

/** Cadangan bila tabel `opsi_waktu_paparan` belum tersedia/kosong. */
export const OPSI_WAKTU: readonly OpsiWaktu[] = [
  {
    kode: "tidak_tahu",
    label_id: "Tidak ada atau tidak tahu",
    label_en: "None or not sure",
    peringatan_pep: false,
    peringatan_id: null,
    peringatan_en: null,
  },
  {
    kode: "kurang_72_jam",
    label_id: "Kurang dari 72 jam lalu",
    label_en: "Less than 72 hours ago",
    peringatan_pep: true,
    peringatan_id:
      "Paparan kurang dari 72 jam. Segera ke fasilitas kesehatan: tenaga kesehatan akan menilai kebutuhan PEP. PEP hanya efektif bila dimulai dalam 72 jam.",
    peringatan_en:
      "Exposure was less than 72 hours ago. Go to a health facility promptly: a clinician will assess whether PEP is needed. PEP is only effective if started within 72 hours.",
  },
  {
    kode: "sampai_12_minggu",
    label_id: "72 jam sampai 12 minggu lalu",
    label_en: "72 hours to 12 weeks ago",
    peringatan_pep: false,
    peringatan_id: null,
    peringatan_en: null,
  },
  {
    kode: "lebih_12_minggu",
    label_id: "Lebih dari 12 minggu lalu",
    label_en: "More than 12 weeks ago",
    peringatan_pep: false,
    peringatan_id: null,
    peringatan_en: null,
  },
];

/**
 * Menyaring keluhan utama agar hanya memuat kelompok yang tersedia
 * (mis. data master belum diisi lengkap atau statusnya belum terbit).
 */
export function opsiAwalTersedia(
  opsi: readonly OpsiAwal[],
  kodeTersedia: readonly string[],
): OpsiAwal[] {
  return opsi
    .map((item) => ({
      ...item,
      kandidat_kelompok: item.kandidat_kelompok.filter((kode) =>
        kodeTersedia.includes(kode),
      ),
    }))
    .filter((item) => item.kandidat_kelompok.length > 0);
}

/**
 * Menerapkan jawaban pertanyaan pembeda terhadap kandidat kelompok.
 *
 * - Kode kelompok biasa: kandidat dipersempit ke kelompok itu saja.
 * - Opsi khusus: kelompok dengan rumpun di `singkirkan_rumpun`
 *   disingkirkan. Bila kandidat habis, alur diarahkan ke kelompok
 *   lain yang tersedia tanpa rumpun tersebut.
 */
export function terapkanPembeda(
  pilihan: string,
  kandidat: readonly string[],
  semuaKode: readonly string[],
  khusus: readonly PembedaKhusus[],
  rumpunKelompok: Readonly<Record<string, string>>,
): string[] {
  const opsiKhusus = khusus.find((item) => item.kode === pilihan);

  if (opsiKhusus) {
    if (opsiKhusus.singkirkan_rumpun.length === 0) return [...kandidat];

    const disingkirkan = new Set(opsiKhusus.singkirkan_rumpun);
    const lolos = (kode: string) =>
      !disingkirkan.has(rumpunKelompok[kode] ?? "");

    const sisa = kandidat.filter(lolos);
    if (sisa.length > 0) return sisa;

    const cadangan = semuaKode.filter(lolos);
    return cadangan.length > 0 ? cadangan : [...kandidat];
  }

  return kandidat.includes(pilihan) ? [pilihan] : [...kandidat];
}

/**
 * Kandidat kelompok setelah pengguna memilih pilihan langkah kedua.
 * Hanya kelompok yang dikenal dan masih ada di kandidat sebelumnya yang
 * dipakai; bila tidak ada yang valid, kembali ke kandidat sebelumnya.
 */
export function kandidatDariPilihan(
  pilihan: { kandidat_kelompok: readonly string[] } | undefined,
  kandidat: readonly string[],
  kodeTersedia: readonly string[],
): string[] {
  if (!pilihan) return [...kandidat];
  const valid = pilihan.kandidat_kelompok.filter(
    (kode) => kodeTersedia.includes(kode) && kandidat.includes(kode),
  );
  return valid.length > 0 ? valid : [...kandidat];
}

/** Opsi waktu yang dipilih; fallback ke opsi pertama bila kode tidak ada. */
export function cariOpsiWaktu(
  opsi: readonly OpsiWaktu[],
  kode: string,
): OpsiWaktu | null {
  return opsi.find((item) => item.kode === kode) ?? opsi[0] ?? null;
}

/**
 * Memisahkan riwayat paparan dari tanda/gejala.
 *
 * `jenis` kosong (data lama sebelum migrasi 013) diperlakukan sebagai
 * gejala agar tampilan tetap berjalan.
 */
export function pisahkanPaparan<T extends { item: { jenis?: string } }>(
  daftar: readonly T[],
): { paparan: T[]; gejala: T[] } {
  const paparan: T[] = [];
  const gejala: T[] = [];
  for (const entry of daftar) {
    if (entry.item.jenis === "paparan") paparan.push(entry);
    else gejala.push(entry);
  }
  return { paparan, gejala };
}

/**
 * Pertanyaan waktu paparan tampil bila kandidat akhir mencakup HIV.
 *
 * Pilihan awal tidak menentukan: jalur genital dapat beralih ke kelompok
 * HIV setelah pengguna menjawab "tidak ada masalah di kelamin".
 */
export function perluTanyaWaktuPaparan(
  kandidat: readonly string[],
  rumpunKelompok: Readonly<Record<string, string>>,
): boolean {
  return kandidat.some((kode) => rumpunKelompok[kode] === "HIV");
}

/**
 * True bila opsi waktu yang dipilih meminta peringatan PEP < 72 jam
 * (DOC-C layar 3a). Nilai waktu tetap hanya hidup di state React.
 */
export function perluPeringatanPep(
  opsi: readonly OpsiWaktu[],
  kode: string,
): boolean {
  return cariOpsiWaktu(opsi, kode)?.peringatan_pep ?? false;
}
