import { adminSupabase as supabase, publicSupabase } from '../utils/supabase';
import type { RekomendasiLab, StatusKonten } from '../types/database';

export type DataRekomendasiLab = Omit<RekomendasiLab, 'created_at' | 'updated_at' | 'id'>;

export async function getAll(): Promise<RekomendasiLab[]> {
  const { data, error } = await supabase.from('rekomendasi_lab').select('*').order('penyakit_kode');
  if (error) {
    throw new Error(`Gagal memuat data rekomendasi lab: ${error.message}`);
  }
  return (data ?? []) as RekomendasiLab[];
}

/**
 * Query publik untuk halaman hasil skrining.
 *
 * Memakai `publicSupabase` (tanpa persistensi) dan hanya membaca data
 * berstatus `terbit`.
 */
export async function getPublished(): Promise<RekomendasiLab[]> {
  const { data, error } = await publicSupabase
    .from('rekomendasi_lab')
    .select('*')
    .eq('status', 'terbit')
    .order('penyakit_kode');
  if (error) {
    throw new Error(`Gagal memuat data rekomendasi lab: ${error.message}`);
  }
  return (data ?? []) as RekomendasiLab[];
}

export async function getById(id: number): Promise<RekomendasiLab> {
  const { data, error } = await supabase.from('rekomendasi_lab').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data rekomendasi lab: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data rekomendasi lab dengan id ${id} tidak ditemukan.`);
  }
  return data as RekomendasiLab;
}

export async function create(data: DataRekomendasiLab): Promise<RekomendasiLab> {
  const { data: inserted, error } = await supabase.from('rekomendasi_lab').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data rekomendasi lab: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data rekomendasi lab gagal disimpan.');
  }
  return inserted as RekomendasiLab;
}

export async function update(id: number, data: DataRekomendasiLab): Promise<RekomendasiLab> {
  const { data: updated, error } = await supabase.from('rekomendasi_lab').update(data).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data rekomendasi lab: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data rekomendasi lab dengan id ${id} tidak ditemukan.`);
  }
  return updated as RekomendasiLab;
}

export async function remove(id: number): Promise<void> {
  const { error } = await supabase.from('rekomendasi_lab').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus data rekomendasi lab: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<RekomendasiLab> {
  const { data: updated, error } = await supabase.from('rekomendasi_lab').update({ status }).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal mengubah status rekomendasi lab: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data rekomendasi lab dengan id ${id} tidak ditemukan.`);
  }
  return updated as RekomendasiLab;
}
