import type { PenyakitMaster } from "./types";

/** Bobot nilai untuk gejala kategori "Pemicu" (gejala utama). */
export const BOBOT_PEMCU = 1;

/** Bobot nilai untuk gejala kategori "Pendukung" (gejala tambahan). */
export const BOBOT_PENUKUNG = 0.5;

/**
 * Master data skrining: daftar penyakit dan gejalanya.
 * Seluruh logika inferensi murni berjalan di sisi browser (client-side only).
 */
export const DATA_PENYAKIT: PenyakitMaster[] = [
  {
    kode: "A",
    nama: "Risiko Paparan HIV",
    saran:
      "Tes anti-HIV (tes cepat/ICT); ulangi setelah periode jendela (sampai 12 minggu setelah paparan).",
    gejalaPemicu: [
      { kode: "G01", nama: "Hubungan seksual tanpa kondom dengan pasangan berisiko", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G02", nama: "Berbagi jarum suntik atau alat suntik", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G03", nama: "Paparan darah atau produk darah yang tidak aman", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G04", nama: "Pasangan diketahui hidup dengan HIV atau status HIV tidak diketahui", tipe: "Pemicu", bobot: BOBOT_PEMCU },
    ],
    gejalaPendukung: [],
  },
  {
    kode: "B",
    nama: "Gejala Awal HIV",
    saran: "Tes anti-HIV; ulangi bila paparan baru terjadi.",
    gejalaPemicu: [
      { kode: "G05", nama: "Demam akut setelah kemungkinan paparan", tipe: "Pemicu", bobot: BOBOT_PEMCU },
    ],
    gejalaPendukung: [
      { kode: "G06", nama: "Ruam kulit", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G07", nama: "Sakit tenggorokan", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G08", nama: "Pembengkakan kelenjar getah bening", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G09", nama: "Sakit kepala", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G10", nama: "Nyeri otot atau sendi", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G11", nama: "Kelelahan", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G12", nama: "Sariawan atau luka mulut", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G13", nama: "Keringat malam", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G14", nama: "Diare", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
    ],
  },
  {
    kode: "C",
    nama: "HIV Tahap Lanjut",
    saran:
      "Konfirmasi anti-HIV, CD4, viral load, evaluasi infeksi oportunistik; segera ke fasilitas kesehatan.",
    gejalaPemicu: [
      { kode: "G15", nama: "Penurunan berat badan tanpa sebab", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G16", nama: "Demam berkepanjangan", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G17", nama: "Diare berkepanjangan", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G18", nama: "Batuk lama atau sesak napas", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G19", nama: "Sariawan berat atau berulang", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G20", nama: "Infeksi kulit berat atau berulang", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G21", nama: "Gangguan penglihatan baru", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G22", nama: "Kelemahan atau gangguan saraf baru", tipe: "Pemicu", bobot: BOBOT_PEMCU },
    ],
    gejalaPendukung: [],
  },
  {
    kode: "D",
    nama: "Herpes Genital",
    saran:
      "Disarankan PCR HSV dari usap isi lepuh/luka. Jika tanpa lesi atau PCR negatif, lakukan serologi tipe-spesifik. Segera temui dokter.",
    gejalaPemicu: [
      { kode: "G23", nama: "Lepuhan berisi cairan di area genital", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G24", nama: "Luka nyeri di area genital", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G25", nama: "Rasa terbakar atau kesemutan sebelum luka muncul", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G26", nama: "Luka berulang di area genital", tipe: "Pemicu", bobot: BOBOT_PEMCU },
    ],
    gejalaPendukung: [
      { kode: "G27", nama: "Demam saat muncul luka", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G28", nama: "Pembengkuan kelenjar di selangkangan", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
    ],
  },
  {
    kode: "E",
    nama: "Kutil Kelamin / Infeksi HPV",
    saran:
      "Disarankan pemeriksaan langsung oleh dokter. Tidak ada tes status HPV. Perempuan usia >= 30 tahun dianjurkan skrining kanker serviks.",
    gejalaPemicu: [
      { kode: "G29", nama: "Benjolan kecil di area genital", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G30", nama: "Benjolan menyerupai kembang kol", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G31", nama: "Pertumbuhan kulit di area anus atau genital", tipe: "Pemicu", bobot: BOBOT_PEMCU },
      { kode: "G32", nama: "Benjolan genital yang bertambah banyak", tipe: "Pemicu", bobot: BOBOT_PEMCU },
    ],
    gejalaPendukung: [
      { kode: "G33", nama: "Gatal di area genital", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
      { kode: "G34", nama: "Perdarahan ringan dari benjolan", tipe: "Pendukung", bobot: BOBOT_PENUKUNG },
    ],
  },
];
