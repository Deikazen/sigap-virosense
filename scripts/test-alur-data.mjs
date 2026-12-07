// Cek logika rantai kelengkapan alur data admin (kelompok -> gejala -> relasi -> lab -> alur).
// Jalankan dari folder frontend:
//   node --experimental-strip-types scripts/test-alur-data.mjs
import assert from 'node:assert/strict';
import { periksaAlurData } from '../src/utils/alurData.ts';

const data = {
  rumpun: [
    { kode: 'HEPATITIS', nama_id: 'Hepatitis', nama_en: null, deskripsi_id: null, deskripsi_en: null, urutan: 1, status: 'terbit', created_at: null, updated_at: null },
  ],
  penyakit: [
    { kode: 'P06', nama_id: 'Hepatitis B', nama_en: null, penyebab_id: null, penyebab_en: null, deskripsi_id: null, deskripsi_en: null, status: 'terbit', created_at: null, updated_at: null },
  ],
  kelompok: [
    { kode: 'F', nama_id: 'Risiko Hepatitis B', nama_en: null, rumpun: 'HEPATITIS', saran_pemeriksaan_id: 'HBsAg', saran_pemeriksaan_en: null, catatan_id: null, catatan_en: null, urutan: 6, status: 'terbit', created_at: null, updated_at: null },
  ],
  gejala: [
    { kode: 'G35', kelompok_kode: 'F', nama_id: 'Riwayat paparan hepatitis B', nama_en: null, jenis: 'paparan', peran: 'pemicu', juga_pendukung_kelompok: [], sumber_kode: [], urutan: 1, status: 'terbit', created_at: null, updated_at: null },
    { kode: 'G36', kelompok_kode: 'F', nama_id: 'Gejala awal hepatitis B', nama_en: null, jenis: 'gejala', peran: 'pendukung', juga_pendukung_kelompok: [], sumber_kode: [], urutan: 2, status: 'terbit', created_at: null, updated_at: null },
  ],
  relasi: [
    { penyakit_kode: 'P06', status: 'terbit', gejala: { kode: 'G35', kelompok_kode: 'F', nama_id: 'Riwayat paparan hepatitis B', nama_en: null, jenis: 'paparan', peran: 'pemicu', juga_pendukung_kelompok: [], sumber_kode: [], urutan: 1, status: 'terbit', created_at: null, updated_at: null } },
  ],
  rekomendasi: [
    { id: 1, penyakit_kode: 'P06', pemeriksaan_id: 'HBsAg', pemeriksaan_en: null, tindak_lanjut_id: null, tindak_lanjut_en: null, alasan_ilmiah_id: null, alasan_ilmiah_en: null, window_min_hari: null, window_maks_hari: null, sumber_kode: [], status: 'terbit', created_at: null, updated_at: null },
  ],
  alur: [
    { kode: 'hepatitis_b', label_id: 'Pernah berisiko terpapar hepatitis B', label_en: null, kandidat_kelompok: ['F'], tampilkan_waktu_paparan: false, urutan: 7, status: 'terbit', created_at: null, updated_at: null },
  ],
  pilihan: [],
};

const hasil = periksaAlurData(data);
assert.equal(hasil.length, 1);
assert.deepEqual(hasil[0].masalah, []);
assert.equal(hasil[0].jumlahPaparan, 1);
assert.equal(hasil[0].jumlahGejala, 1);
assert.equal(hasil[0].jumlahPemicu, 1);

// Kelompok tanpa riwayat paparan: catatan, bukan masalah.
const dataTanpaRiwayat = { ...data, gejala: data.gejala.filter((item) => item.jenis === 'gejala') };
const tanpaRiwayat = periksaAlurData(dataTanpaRiwayat);
assert.ok(tanpaRiwayat[0].catatan.some((item) => item.includes('Belum ada riwayat perilaku')));

// Kelompok yang belum punya keluhan utama: masuk masalah.
const tanpaAlur = periksaAlurData({ ...data, alur: [] });
assert.ok(tanpaAlur[0].masalah.some((item) => item.includes('Belum ada keluhan utama')));

console.log('OK: logika alur data admin');
