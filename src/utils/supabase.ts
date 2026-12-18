import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Env VITE_SUPABASE_URL atau VITE_SUPABASE_PUBLISHABLE_KEY belum diisi.');
}

/**
 * Client publik untuk halaman pengguna.
 *
 * PRIV-3: client ini TIDAK boleh menyentuh storage perangkat. Semua opsi
 * persistensi dimatikan agar tidak ada sesi/cookie yang ditulis ke browser.
 * Dengan demikian halaman publik selalu berjalan sebagai role `anon`.
 */
export const publicSupabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

/**
 * Client admin untuk area `/admin`.
 *
 * Pengecualian yang diizinkan AGENTS.md: satu-satunya sesi yang boleh
 * disimpan adalah sesi login admin. storageKey dipisahkan agar tidak
 * bercampur dengan client publik.
 */
export const adminSupabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storageKey: 'sigap-virosense-admin-auth',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
