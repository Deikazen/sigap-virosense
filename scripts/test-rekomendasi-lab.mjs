// Cek pemetaan rekomendasi lab ke kelompok skrining (dinamis dari data relasi).
// Jalankan dari folder frontend:
//   node --experimental-strip-types scripts/test-rekomendasi-lab.mjs
import assert from 'node:assert/strict';
import {
  adalahKelompokHiv,
  bangunPetaPenyakitKelompok,
  rekomendasiUntukKelompok,
} from '../src/utils/relasi.ts';

const daftar = [
  {
    id: 1,
    penyakit_kode: 'P01',
    pemeriksaan_id: 'Tes cepat anti-HIV',
    pemeriksaan_en: 'Rapid anti-HIV test',
    tindak_lanjut_id: 'Konseling dan tes HIV',
    tindak_lanjut_en: 'Counselling and HIV testing',
    alasan_ilmiah_id: 'Alasan ilmiah HIV',
    alasan_ilmiah_en: 'HIV rationale',
    window_min_hari: null,
    window_maks_hari: 84,
  },
  {
    id: 2,
    penyakit_kode: 'P02',
    pemeriksaan_id: 'Tes HIV dan CD4',
    pemeriksaan_en: null,
    tindak_lanjut_id: null,
    tindak_lanjut_en: null,
    alasan_ilmiah_id: null,
    alasan_ilmiah_en: null,
    window_min_hari: null,
    window_maks_hari: null,
  },
  {
    id: 3,
    penyakit_kode: 'P04',
    pemeriksaan_id: 'PCR HSV',
    pemeriksaan_en: 'HSV PCR',
    tindak_lanjut_id: 'Temui dokter',
    tindak_lanjut_en: null,
    alasan_ilmiah_id: 'Alasan ilmiah herpes',
    alasan_ilmiah_en: null,
    window_min_hari: null,
    window_maks_hari: null,
  },
  {
    id: 4,
    penyakit_kode: 'P05',
    pemeriksaan_id: '',
    pemeriksaan_en: null,
    tindak_lanjut_id: '',
    tindak_lanjut_en: null,
    alasan_ilmiah_id: null,
    alasan_ilmiah_en: null,
    window_min_hari: null,
    window_maks_hari: null,
  },
  {
    id: 5,
    penyakit_kode: 'P06',
    pemeriksaan_id: 'Rapid test HBsAg',
    pemeriksaan_en: null,
    tindak_lanjut_id: null,
    tindak_lanjut_en: null,
    alasan_ilmiah_id: null,
    alasan_ilmiah_en: null,
    window_min_hari: null,
    window_maks_hari: null,
  },
];

// Peta dibangun dari relasi DB (dinamis), bukan hardcoded.
const peta = bangunPetaPenyakitKelompok([
  { penyakit_kode: 'P01', gejala: { kelompok_kode: 'A' } },
  { penyakit_kode: 'P02', gejala: { kelompok_kode: 'B' } },
  { penyakit_kode: 'P03', gejala: { kelompok_kode: 'C' } },
  { penyakit_kode: 'P04', gejala: { kelompok_kode: 'D' } },
  { penyakit_kode: 'P05', gejala: { kelompok_kode: 'E' } },
  { penyakit_kode: 'P06', gejala: { kelompok_kode: 'F' } },
]);
assert.deepEqual(peta.kelompokKePenyakit.F, 'P06');
assert.deepEqual(peta.penyakitKeKelompok.P06, 'F');

// Kelompok A memakai rekomendasi P01, bukan rekomendasi kelompok lain.
const hiv = rekomendasiUntukKelompok('A', daftar, peta.kelompokKePenyakit);
assert.equal(hiv?.penyakit_kode, 'P01');
assert.equal(hiv?.pemeriksaan_id, 'Tes cepat anti-HIV');
assert.equal(hiv?.alasan_ilmiah_id, 'Alasan ilmiah HIV');
assert.equal(hiv?.window_maks_hari, 84);

// Kelompok B dan D tidak tertukar.
const stadiumAwal = rekomendasiUntukKelompok('B', daftar, peta.kelompokKePenyakit);
assert.equal(stadiumAwal?.penyakit_kode, 'P02');
assert.equal(stadiumAwal?.pemeriksaan_id, 'Tes HIV dan CD4');

const herpes = rekomendasiUntukKelompok('D', daftar, peta.kelompokKePenyakit);
assert.equal(herpes?.penyakit_kode, 'P04');
assert.equal(herpes?.pemeriksaan_id, 'PCR HSV');
assert.notEqual(herpes?.pemeriksaan_id, hiv?.pemeriksaan_id);

// Field kosong tetap kosong; UI yang menggantinya dengan "Belum diisi".
assert.equal(stadiumAwal?.alasan_ilmiah_id, null);
assert.equal(stadiumAwal?.alasan_ilmiah_en, null);
assert.equal(stadiumAwal?.window_maks_hari, null);

const kutil = rekomendasiUntukKelompok('E', daftar, peta.kelompokKePenyakit);
assert.equal(kutil?.penyakit_kode, 'P05');
assert.equal(kutil?.pemeriksaan_id.trim(), '');
assert.equal(kutil?.tindak_lanjut_id.trim(), '');
assert.equal(kutil?.alasan_ilmiah_id, null);

// Kelompok baru (F) ikut terbaca selama ada di relasi DB.
const hepatitisB = rekomendasiUntukKelompok('F', daftar, peta.kelompokKePenyakit);
assert.equal(hepatitisB?.penyakit_kode, 'P06');
assert.equal(hepatitisB?.pemeriksaan_id, 'Rapid test HBsAg');

// Window period hanya relevan untuk rumpun HIV (dinamis dari rumpun kelompok).
const rumpun = { A: 'HIV', B: 'HIV', C: 'HIV', D: 'HERPES', E: 'HPV', F: 'HEP' };
assert.equal(adalahKelompokHiv('A', rumpun), true);
assert.equal(adalahKelompokHiv('B', rumpun), true);
assert.equal(adalahKelompokHiv('C', rumpun), true);
assert.equal(adalahKelompokHiv('D', rumpun), false);
assert.equal(adalahKelompokHiv('E', rumpun), false);
assert.equal(adalahKelompokHiv('F', rumpun), false);

// Kelompok tanpa rekomendasi tidak mengambil data kelompok lain.
assert.equal(rekomendasiUntukKelompok('Z', daftar, peta.kelompokKePenyakit), null);

console.log('OK: pemetaan rekomendasi lab dan field kosong');
