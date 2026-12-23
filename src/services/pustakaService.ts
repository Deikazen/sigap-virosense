import { adminSupabase as supabase } from '../utils/supabase';
import type { Pustaka } from '../types/database';

export async function getAll(): Promise<Pustaka[]> {
  const { data, error } = await supabase.from('pustaka').select('*').order('nomor');
  if (error) {
    throw new Error(`Gagal memuat data pustaka: ${error.message}`);
  }
  return (data ?? []) as Pustaka[];
}

export async function getById(nomor: number): Promise<Pustaka> {
  const { data, error } = await supabase.from('pustaka').select('*').eq('nomor', nomor).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data pustaka: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data pustaka dengan nomor ${nomor} tidak ditemukan.`);
  }
  return data as Pustaka;
}

export async function create(data: Omit<Pustaka, 'created_at' | 'updated_at'>): Promise<Pustaka> {
  const { data: inserted, error } = await supabase.from('pustaka').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data pustaka: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data pustaka gagal disimpan.');
  }
  return inserted as Pustaka;
}

export async function update(nomor: number, data: Omit<Pustaka, 'created_at' | 'updated_at'>): Promise<Pustaka> {
  const { data: updated, error } = await supabase.from('pustaka').update(data).eq('nomor', nomor).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data pustaka: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data pustaka dengan nomor ${nomor} tidak ditemukan.`);
  }
  return updated as Pustaka;
}

export async function remove(nomor: number): Promise<void> {
  const { error } = await supabase.from('pustaka').delete().eq('nomor', nomor);
  if (error) {
    throw new Error(`Gagal menghapus data pustaka: ${error.message}`);
  }
}
