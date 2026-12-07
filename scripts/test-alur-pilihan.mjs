// Cek logika penyingkiran pilihan langkah kedua dan visibility waktu paparan.
// Jalankan dari folder frontend:
//   node --experimental-strip-types scripts/test-alur-pilihan.mjs
import assert from 'node:assert/strict';
import {
  OPSI_WAKTU,
  kandidatDariPilihan,
  perluPeringatanPep,
  perluTanyaWaktuPaparan,
  pisahkanPaparan,
  terapkanPembeda,
} from '../src/engine/alurSkrining.ts';

const kode = ['A', 'B', 'C', 'D', 'E'];

assert.deepEqual(
  kandidatDariPilihan({ kandidat_kelompok: ['A', 'B'] }, ['A', 'B', 'C'], kode),
  ['A', 'B'],
);

// Kandidat pilihan yang tidak valid tidak boleh mengosongkan alur.
assert.deepEqual(
  kandidatDariPilihan({ kandidat_kelompok: ['X'] }, ['A', 'B'], kode),
  ['A', 'B'],
);

// Kelompok di luar kandidat induk tidak boleh lolos.
assert.deepEqual(
  kandidatDariPilihan({ kandidat_kelompok: ['A', 'C'] }, ['A', 'B'], kode),
  ['A'],
);

const rumpun = { A: 'HIV', B: 'HIV', C: 'HIV', D: 'HERPES', E: 'HPV' };
const setelahTidakAdaGenital = terapkanPembeda(
  'tidak_ada_genital',
  ['D', 'E'],
  kode,
  [
    {
      kode: 'tidak_ada_genital',
      label_id: '',
      label_en: null,
      singkirkan_rumpun: ['HERPES', 'HPV'],
    },
  ],
  rumpun,
);

assert.deepEqual(setelahTidakAdaGenital, ['A', 'B', 'C']);

// Jalur HIV langsung tetap menampilkan pertanyaan waktu paparan.
assert.equal(perluTanyaWaktuPaparan(['A', 'B'], rumpun), true);

// Jalur genital yang masih berisi herpes/HPV tidak menampilkan pertanyaan itu.
assert.equal(perluTanyaWaktuPaparan(['D', 'E'], rumpun), false);

// Genital -> "tidak ada masalah di kelamin" -> kandidat HIV wajib menampilkan
// pertanyaan waktu paparan, meskipun pilihan awal genital.
assert.equal(perluTanyaWaktuPaparan(setelahTidakAdaGenital, rumpun), true);

// Ambang PEP tidak berubah: hanya opsi < 72 jam yang memicu peringatan.
assert.equal(perluPeringatanPep(OPSI_WAKTU, 'kurang_72_jam'), true);
assert.equal(perluPeringatanPep(OPSI_WAKTU, 'sampai_12_minggu'), false);
assert.equal(perluPeringatanPep(OPSI_WAKTU, 'lebih_12_minggu'), false);
assert.equal(perluPeringatanPep(OPSI_WAKTU, 'tidak_tahu'), false);

// Peringatan hanya relevan bila kandidat akhir memang mencakup HIV.
const pepPadaKandidat = (kandidat) =>
  perluTanyaWaktuPaparan(kandidat, rumpun) &&
  perluPeringatanPep(OPSI_WAKTU, 'kurang_72_jam');
assert.equal(pepPadaKandidat(['A', 'B']), true);
assert.equal(pepPadaKandidat(['D', 'E']), false);

// Riwayat paparan dipisah dari gejala; data lama tanpa `jenis` tetap gejala.
const entri = [
  { item: { kode: 'G01', jenis: 'paparan' }, peran: 'pemicu' },
  { item: { kode: 'G05', jenis: 'gejala' }, peran: 'pemicu' },
  { item: { kode: 'G06' }, peran: 'pendukung' },
];
const { paparan, gejala } = pisahkanPaparan(entri);
assert.deepEqual(paparan.map((item) => item.item.kode), ['G01']);
assert.deepEqual(gejala.map((item) => item.item.kode), ['G05', 'G06']);

console.log('OK: logika pilihan langkah kedua dan waktu paparan');
