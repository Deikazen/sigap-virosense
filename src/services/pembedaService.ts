import { adminSupabase as supabase } from '../utils/supabase';
import type { PembedaPenyakit, StatusKonten } from '../types/database';

export type DataPembedaPenyakit = Omit<PembedaPenyakit, 'created_at' | 'updated_at' | 'id'>;

export async function getAll(): Promise<PembedaPenyakit[]> {
  const { data, error } = await supabase.from('pembeda_penyakit').select('*').order('urutan');
  if (error) {
    throw new Error(`Gagal memuat data pembeda penyakit: ${error.message}`);
  }
  return (data ?? []) as PembedaPenyakit[];
}

export async function getById(id: number): Promise<PembedaPenyakit> {
  const { data, error } = await supabase.from('pembeda_penyakit').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data pembeda penyakit: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data pembeda penyakit dengan id ${id} tidak ditemukan.`);
  }
  return data as PembedaPenyakit;
}

export async function create(data: DataPembedaPenyakit): Promise<PembedaPenyakit> {
  const { data: inserted, error } = await supabase.from('pembeda_penyakit').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data pembeda penyakit: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data pembeda penyakit gagal disimpan.');
  }
  return inserted as PembedaPenyakit;
}

export async function update(id: number, data: DataPembedaPenyakit): Promise<PembedaPenyakit> {
  const { data: updated, error } = await supabase.from('pembeda_penyakit').update(data).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data pembeda penyakit: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data pembeda penyakit dengan id ${id} tidak ditemukan.`);
  }
  return updated as PembedaPenyakit;
}

export async function remove(id: number): Promise<void> {
  const { error } = await supabase.from('pembeda_penyakit').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus data pembeda penyakit: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<PembedaPenyakit> {
  const { data: updated, error } = await supabase.from('pembeda_penyakit').update({ status }).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal mengubah status pembeda penyakit: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data pembeda penyakit dengan id ${id} tidak ditemukan.`);
  }
  return updated as PembedaPenyakit;
}
