import { adminSupabase as supabase, publicSupabase } from '../utils/supabase';
import type { Penyakit } from '../types/database';

export type DataPenyakit = Omit<Penyakit, 'created_at' | 'updated_at'>;

export async function getAll(): Promise<Penyakit[]> {
  const { data, error } = await supabase.from('penyakit').select('*').order('kode');
  if (error) {
    throw new Error(`Gagal memuat data penyakit: ${error.message}`);
  }
  return (data ?? []) as Penyakit[];
}

/**
 * Query publik untuk halaman rekomendasi lab.
 *
 * Memakai `publicSupabase` (tanpa persistensi) dan hanya membaca data
 * berstatus `terbit`.
 */
export async function getPublished(): Promise<Penyakit[]> {
  const { data, error } = await publicSupabase
    .from('penyakit')
    .select('*')
    .eq('status', 'terbit')
    .order('kode');
  if (error) {
    throw new Error(`Gagal memuat data penyakit: ${error.message}`);
  }
  return (data ?? []) as Penyakit[];
}

export async function getByKode(kode: string): Promise<Penyakit> {
  const { data, error } = await supabase.from('penyakit').select('*').eq('kode', kode).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data penyakit: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data penyakit dengan kode ${kode} tidak ditemukan.`);
  }
  return data as Penyakit;
}

export async function create(data: DataPenyakit): Promise<Penyakit> {
  const { data: inserted, error } = await supabase.from('penyakit').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data penyakit: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data penyakit gagal disimpan.');
  }
  return inserted as Penyakit;
}

export async function update(kode: string, data: DataPenyakit): Promise<Penyakit> {
  const { data: updated, error } = await supabase.from('penyakit').update(data).eq('kode', kode).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data penyakit: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data penyakit dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as Penyakit;
}

export async function remove(kode: string): Promise<void> {
  const { error } = await supabase.from('penyakit').delete().eq('kode', kode);
  if (error) {
    throw new Error(`Gagal menghapus data penyakit: ${error.message}`);
  }
}
