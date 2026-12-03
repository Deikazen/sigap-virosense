import { adminSupabase as supabase } from '../utils/supabase';
import type { KelompokGejala, StatusKonten } from '../types/database';

export type DataKelompokGejala = Omit<KelompokGejala, 'created_at' | 'updated_at'>;

export async function getAll(): Promise<KelompokGejala[]> {
  const { data, error } = await supabase.from('kelompok_gejala').select('*').order('urutan');
  if (error) {
    throw new Error(`Gagal memuat data kelompok gejala: ${error.message}`);
  }
  return (data ?? []) as KelompokGejala[];
}

export async function getByKode(kode: string): Promise<KelompokGejala> {
  const { data, error } = await supabase.from('kelompok_gejala').select('*').eq('kode', kode).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data kelompok gejala: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data kelompok gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return data as KelompokGejala;
}

export async function create(data: DataKelompokGejala): Promise<KelompokGejala> {
  const { data: inserted, error } = await supabase.from('kelompok_gejala').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data kelompok gejala: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data kelompok gejala gagal disimpan.');
  }
  return inserted as KelompokGejala;
}

export async function update(kode: string, data: DataKelompokGejala): Promise<KelompokGejala> {
  const { data: updated, error } = await supabase.from('kelompok_gejala').update(data).eq('kode', kode).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data kelompok gejala: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data kelompok gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as KelompokGejala;
}

export async function remove(kode: string): Promise<void> {
  const { error } = await supabase.from('kelompok_gejala').delete().eq('kode', kode);
  if (error) {
    throw new Error(`Gagal menghapus data kelompok gejala: ${error.message}`);
  }
}

export async function ubahStatus(kode: string, status: StatusKonten): Promise<KelompokGejala> {
  const { data: updated, error } = await supabase
    .from('kelompok_gejala')
    .update({ status })
    .eq('kode', kode)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status kelompok gejala: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data kelompok gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as KelompokGejala;
}
