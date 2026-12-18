import { adminSupabase, publicSupabase } from '../utils/supabase';
import type { StatistikGejala, StatistikHarian, StatistikHasil } from '../types/database';

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Tanggal dalam UTC, disamakan dengan `current_date` di Supabase.
 * Hanya tanggal (tanpa jam) yang dipakai untuk pengelompokan.
 */
export function tanggalUtc(date: Date): string {
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

// Penjaga di memori: satu kunjungan dihitung sekali per pemuatan halaman.
// Tidak memakai storage perangkat (PRIV-3).
let kunjunganTercatat = false;

/**
 * Menaikkan counter kunjungan harian.
 *
 * Tidak ada payload dan tidak ada identitas yang dikirim. Kegagalan
 * diabaikan diam-diam supaya halaman pengguna tidak terganggu bila
 * migrasi statistik belum dijalankan.
 */
export async function catatKunjungan(): Promise<void> {
  if (kunjunganTercatat) return;
  kunjunganTercatat = true;
  const { error } = await publicSupabase.rpc('catat_kunjungan');
  if (error) {
    kunjunganTercatat = false;
  }
}

/**
 * Mengirim SATU catatan skrining anonim setelah pengguna memberi izin.
 *
 * Yang dikirim hanya kategori hasil (boleh null) dan daftar kode gejala.
 * Server hanya menaikkan counter lalu membuang payload.
 */
export async function catatSkrining(
  kategori: string | null,
  gejala: readonly string[],
): Promise<void> {
  const { error } = await publicSupabase.rpc('catat_skrining', {
    p_kategori: kategori,
    p_gejala: gejala,
  });
  if (error) {
    throw new Error(`Gagal mengirim statistik anonim: ${error.message}`);
  }
}

export interface RingkasanStatistik {
  harian: StatistikHarian[];
  hasil: StatistikHasil[];
  gejala: StatistikGejala[];
  mulai: string;
  selesai: string;
}

/**
 * Membaca counter agregat untuk `hari` hari terakhir (khusus admin).
 * Tidak ada query per pengguna karena tabelnya memang tidak menyimpannya.
 */
export async function getRingkasan(hari = 14): Promise<RingkasanStatistik> {
  const selesaiDate = new Date();
  const mulaiDate = new Date();
  mulaiDate.setUTCDate(mulaiDate.getUTCDate() - (hari - 1));

  const mulai = tanggalUtc(mulaiDate);
  const selesai = tanggalUtc(selesaiDate);

  const [harian, hasil, gejala] = await Promise.all([
    adminSupabase
      .from('statistik_harian')
      .select('*')
      .gte('tanggal', mulai)
      .lte('tanggal', selesai)
      .order('tanggal', { ascending: true }),
    adminSupabase
      .from('statistik_hasil')
      .select('*')
      .gte('tanggal', mulai)
      .lte('tanggal', selesai),
    adminSupabase
      .from('statistik_gejala')
      .select('*')
      .gte('tanggal', mulai)
      .lte('tanggal', selesai),
  ]);

  const error = harian.error ?? hasil.error ?? gejala.error;
  if (error) {
    throw new Error(`Gagal memuat statistik: ${error.message}`);
  }

  return {
    harian: (harian.data ?? []) as StatistikHarian[],
    hasil: (hasil.data ?? []) as StatistikHasil[],
    gejala: (gejala.data ?? []) as StatistikGejala[],
    mulai,
    selesai,
  };
}
