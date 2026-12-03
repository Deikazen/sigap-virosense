import { adminSupabase as supabase } from '../utils/supabase';
import type { AksiRiwayat, RiwayatPerubahan } from '../types/database';

export interface FilterRiwayat {
  tabel?: string;
  aksi?: AksiRiwayat | '';
  /** Batas bawah waktu (ISO string, inklusif). */
  mulai?: string;
  /** Batas atas waktu (ISO string, eksklusif). */
  selesai?: string;
  limit?: number;
  offset?: number;
}

/**
 * Query admin: daftar riwayat perubahan dengan filter opsional.
 * Hanya bisa dibaca oleh `authenticated` sesuai policy RLS.
 */
export async function getRiwayat(filter: FilterRiwayat = {}): Promise<RiwayatPerubahan[]> {
  let query = supabase
    .from('riwayat_perubahan')
    .select('*')
    .order('waktu', { ascending: false })
    .order('id', { ascending: false });

  if (filter.tabel) {
    query = query.eq('tabel', filter.tabel);
  }
  if (filter.aksi) {
    query = query.eq('aksi', filter.aksi);
  }
  if (filter.mulai) {
    query = query.gte('waktu', filter.mulai);
  }
  if (filter.selesai) {
    query = query.lt('waktu', filter.selesai);
  }

  const limit = filter.limit ?? 50;
  const offset = filter.offset ?? 0;

  const { data, error } = await query.range(offset, offset + limit - 1);
  if (error) {
    throw new Error(`Gagal memuat riwayat perubahan: ${error.message}`);
  }
  return (data ?? []) as RiwayatPerubahan[];
}

/** Query admin: riwayat satu baris data berdasarkan tabel dan kunci. */
export async function getRiwayatByKunci(
  tabel: string,
  kunci: string,
): Promise<RiwayatPerubahan[]> {
  const { data, error } = await supabase
    .from('riwayat_perubahan')
    .select('*')
    .eq('tabel', tabel)
    .eq('kunci', kunci)
    .order('waktu', { ascending: false });
  if (error) {
    throw new Error(`Gagal memuat riwayat perubahan: ${error.message}`);
  }
  return (data ?? []) as RiwayatPerubahan[];
}
