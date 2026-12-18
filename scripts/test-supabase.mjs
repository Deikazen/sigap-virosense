// Skrip tes koneksi Supabase untuk SIGAP ViroSense
// Jalankan dari folder frontend:
//   node --env-file=.env scripts/test-supabase.mjs
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Env VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diisi.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const TABEL_MASTER = [
  'penyakit',
  'rumpun',
  'kelompok_gejala',
  'gejala',
  'rekomendasi_lab',
  'pembeda_penyakit',
  'titik_rawan',
  'pustaka',
];

async function main() {
  console.log('Membaca data master sebagai pengguna anon...');

  for (const tabel of TABEL_MASTER) {
    const { count, error } = await supabase.from(tabel).select('*', { count: 'exact', head: true });
    if (error) {
      console.error(`Gagal membaca tabel ${tabel}: ${error.message}`);
      process.exit(1);
    }
    console.log(`${tabel}: ${count ?? 0} baris`);
  }

  const { error: insertError } = await supabase.from('pustaka').insert({
    nomor: 9999,
    penulis: 'Skrip Tes SIGAP ViroSense',
    judul: 'Tes keamanan RLS',
    url: null,
    catatan: 'Baris sementara untuk menguji apakah insert sebagai anon diblokir.',
  });

  if (insertError) {
    console.log('Insert sebagai anon: DIKENAKAAN (RLS aktif) -> ' + insertError.message);
  } else {
    console.log('Insert sebagai anon: BERHASIL (!!! RLS TIDAK AKTIF) -> hapus baris tes.');
    const { error: deleteError } = await supabase.from('pustaka').delete().eq('nomor', 9999);
    if (deleteError) {
      console.error('Gagal menghapus baris tes: ' + deleteError.message);
    }
  }
}

main();
