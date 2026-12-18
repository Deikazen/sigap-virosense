import { adminSupabase, publicSupabase } from '../utils/supabase';
import type { Faskes, StatusKonten } from '../types/database';

export type DataFaskes = Omit<Faskes, 'id' | 'created_at' | 'updated_at'>;

/** Query admin: semua faskes (draf/tinjauan/terbit). */
export async function getAll(): Promise<Faskes[]> {
  const { data, error } = await adminSupabase
    .from('faskes')
    .select('*')
    .order('nama', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data faskes: ${error.message}`);
  }
  return (data ?? []) as Faskes[];
}

/**
 * Query publik untuk halaman hasil skrining dan halaman faskes.
 *
 * Memakai `publicSupabase` (tanpa persistensi) dan hanya membaca faskes
 * berstatus `terbit`. RLS juga membatasi role `anon` ke data `terbit`.
 */
export async function getPublished(): Promise<Faskes[]> {
  const { data, error } = await publicSupabase
    .from('faskes')
    .select('*')
    .eq('status', 'terbit')
    .order('nama', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data faskes: ${error.message}`);
  }
  return (data ?? []) as Faskes[];
}

export async function create(data: DataFaskes): Promise<Faskes> {
  const { data: inserted, error } = await adminSupabase
    .from('faskes')
    .insert(data)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan faskes: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Faskes gagal disimpan.');
  }
  return inserted as Faskes;
}

export async function update(id: number, data: DataFaskes): Promise<Faskes> {
  const { data: updated, error } = await adminSupabase
    .from('faskes')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui faskes: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Faskes dengan id ${id} tidak ditemukan.`);
  }
  return updated as Faskes;
}

export async function remove(id: number): Promise<void> {
  const { error } = await adminSupabase.from('faskes').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus faskes: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<Faskes> {
  const { data: updated, error } = await adminSupabase
    .from('faskes')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status faskes: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Faskes dengan id ${id} tidak ditemukan.`);
  }
  return updated as Faskes;
}
