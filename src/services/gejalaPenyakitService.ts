import { adminSupabase, publicSupabase } from '../utils/supabase';
import type {
  RelasiGejalaPenyakit,
  StatusKonten,
} from '../types/database';

export type PeranRelasi = 'pemicu' | 'pendukung';

export interface DataRelasiGejalaPenyakit {
  gejala_kode: string;
  penyakit_kode: string;
  peran: PeranRelasi;
  status: StatusKonten;
}

/** Kolom relasi + data induk yang dipakai halaman admin. */
const RELASI_COLUMNS =
  'id, gejala_kode, penyakit_kode, peran, status, mb, md, created_at, updated_at, gejala:gejala(*), penyakit:penyakit(*)';

const bersihkan = (rows: RelasiGejalaPenyakit[]): RelasiGejalaPenyakit[] =>
  rows.filter((row) => row.gejala !== null && row.penyakit !== null);

/** Query admin: seluruh relasi, termasuk status draf/tinjauan. */
export async function getAll(): Promise<RelasiGejalaPenyakit[]> {
  const { data, error } = await adminSupabase
    .from('gejala_penyakit')
    .select(RELASI_COLUMNS)
    .order('penyakit_kode', { ascending: true })
    .order('peran', { ascending: true })
    .order('gejala_kode', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat relasi gejala-penyakit: ${error.message}`);
  }
  return bersihkan((data ?? []) as unknown as RelasiGejalaPenyakit[]);
}

/**
 * Query publik: hanya relasi `terbit` beserta gejala dan penyakit yang
 * juga `terbit`. Dipakai halaman skrining untuk menyusun basis aturan.
 */
export async function getPublished(): Promise<RelasiGejalaPenyakit[]> {
  const { data, error } = await publicSupabase
    .from('gejala_penyakit')
    .select(RELASI_COLUMNS)
    .eq('status', 'terbit')
    .order('penyakit_kode', { ascending: true })
    .order('peran', { ascending: true })
    .order('gejala_kode', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat relasi gejala-penyakit: ${error.message}`);
  }
  return bersihkan((data ?? []) as unknown as RelasiGejalaPenyakit[]).filter(
    (row) => row.gejala?.status === 'terbit' && row.penyakit?.status === 'terbit',
  );
}

export async function create(
  data: DataRelasiGejalaPenyakit,
): Promise<RelasiGejalaPenyakit> {
  const { data: inserted, error } = await adminSupabase
    .from('gejala_penyakit')
    .insert(data)
    .select(RELASI_COLUMNS)
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan relasi gejala-penyakit: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Relasi gejala-penyakit gagal disimpan.');
  }
  return inserted as unknown as RelasiGejalaPenyakit;
}

export async function update(
  id: number,
  data: Partial<Pick<DataRelasiGejalaPenyakit, 'peran' | 'status'>>,
): Promise<RelasiGejalaPenyakit> {
  const { data: updated, error } = await adminSupabase
    .from('gejala_penyakit')
    .update(data)
    .eq('id', id)
    .select(RELASI_COLUMNS)
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui relasi gejala-penyakit: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Relasi gejala-penyakit dengan id ${id} tidak ditemukan.`);
  }
  return updated as unknown as RelasiGejalaPenyakit;
}

export async function remove(id: number): Promise<void> {
  const { error } = await adminSupabase
    .from('gejala_penyakit')
    .delete()
    .eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus relasi gejala-penyakit: ${error.message}`);
  }
}
