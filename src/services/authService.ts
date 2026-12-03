import { adminSupabase as supabase } from '../utils/supabase';

export async function login(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    throw new Error(`Gagal login admin: ${error.message}`);
  }
  return data;
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Gagal logout admin: ${error.message}`);
  }
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(`Gagal membaca sesi admin: ${error.message}`);
  }
  return data.session;
}

/**
 * Mengubah password admin yang sedang login.
 *
 * Aman dijalankan di browser karena hanya mengubah user pada sesi aktif;
 * tidak memerlukan `service_role`.
 */
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    throw new Error(`Gagal mengubah password: ${error.message}`);
  }
}
