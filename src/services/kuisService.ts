import { adminSupabase, publicSupabase } from '../utils/supabase';
import type { Kuis, StatusKonten } from '../types/database';

export type DataKuis = Omit<Kuis, 'id' | 'created_at' | 'updated_at'>;

/** Query publik: soal kuis terbit untuk satu artikel. */
export async function getPublishedByArtikel(artikelId: number): Promise<Kuis[]> {
  const { data, error } = await publicSupabase
    .from('kuis')
    .select('*')
    .eq('artikel_id', artikelId)
    .eq('status', 'terbit')
    .order('urutan', { ascending: true })
    .order('id', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat kuis: ${error.message}`);
  }
  return (data ?? []) as Kuis[];
}

/** Query admin: semua soal kuis. */
export async function getAll(): Promise<Kuis[]> {
  const { data, error } = await adminSupabase
    .from('kuis')
    .select('*')
    .order('urutan', { ascending: true })
    .order('id', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data kuis: ${error.message}`);
  }
  return (data ?? []) as Kuis[];
}

export async function create(data: DataKuis): Promise<Kuis> {
  const { data: inserted, error } = await adminSupabase
    .from('kuis')
    .insert(data)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan soal kuis: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Soal kuis gagal disimpan.');
  }
  return inserted as Kuis;
}

export async function update(id: number, data: DataKuis): Promise<Kuis> {
  const { data: updated, error } = await adminSupabase
    .from('kuis')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui soal kuis: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Soal kuis dengan id ${id} tidak ditemukan.`);
  }
  return updated as Kuis;
}

export async function remove(id: number): Promise<void> {
  const { error } = await adminSupabase.from('kuis').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus soal kuis: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<Kuis> {
  const { data: updated, error } = await adminSupabase
    .from('kuis')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status soal kuis: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Soal kuis dengan id ${id} tidak ditemukan.`);
  }
  return updated as Kuis;
}
