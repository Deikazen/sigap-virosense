import { adminSupabase as supabase } from '../utils/supabase';
import type { TitikRawan, StatusKonten } from '../types/database';

export type DataTitikRawan = Omit<TitikRawan, 'created_at' | 'updated_at' | 'id'>;

export async function getAll(): Promise<TitikRawan[]> {
  const { data, error } = await supabase.from('titik_rawan').select('*').order('urutan');
  if (error) {
    throw new Error(`Gagal memuat data titik rawan: ${error.message}`);
  }
  return (data ?? []) as TitikRawan[];
}

export async function getById(id: number): Promise<TitikRawan> {
  const { data, error } = await supabase.from('titik_rawan').select('*').eq('id', id).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data titik rawan: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data titik rawan dengan id ${id} tidak ditemukan.`);
  }
  return data as TitikRawan;
}

export async function create(data: DataTitikRawan): Promise<TitikRawan> {
  const { data: inserted, error } = await supabase.from('titik_rawan').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data titik rawan: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data titik rawan gagal disimpan.');
  }
  return inserted as TitikRawan;
}

export async function update(id: number, data: DataTitikRawan): Promise<TitikRawan> {
  const { data: updated, error } = await supabase.from('titik_rawan').update(data).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data titik rawan: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data titik rawan dengan id ${id} tidak ditemukan.`);
  }
  return updated as TitikRawan;
}

export async function remove(id: number): Promise<void> {
  const { error } = await supabase.from('titik_rawan').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus data titik rawan: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<TitikRawan> {
  const { data: updated, error } = await supabase.from('titik_rawan').update({ status }).eq('id', id).select().single();
  if (error) {
    throw new Error(`Gagal mengubah status titik rawan: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data titik rawan dengan id ${id} tidak ditemukan.`);
  }
  return updated as TitikRawan;
}
