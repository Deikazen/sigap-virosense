import { adminSupabase } from '../utils/supabase';
import type { StadiumHiv, StatusKonten } from '../types/database';

export type DataStadiumHiv = Omit<StadiumHiv, 'id' | 'created_at' | 'updated_at'>;

/** Query admin: semua stadium HIV. */
export async function getAll(): Promise<StadiumHiv[]> {
  const { data, error } = await adminSupabase
    .from('stadium_hiv')
    .select('*')
    .order('urutan', { ascending: true })
    .order('id', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data stadium HIV: ${error.message}`);
  }
  return (data ?? []) as StadiumHiv[];
}

export async function create(data: DataStadiumHiv): Promise<StadiumHiv> {
  const { data: inserted, error } = await adminSupabase
    .from('stadium_hiv')
    .insert(data)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan stadium HIV: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Stadium HIV gagal disimpan.');
  }
  return inserted as StadiumHiv;
}

export async function update(id: number, data: DataStadiumHiv): Promise<StadiumHiv> {
  const { data: updated, error } = await adminSupabase
    .from('stadium_hiv')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui stadium HIV: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Stadium HIV dengan id ${id} tidak ditemukan.`);
  }
  return updated as StadiumHiv;
}

export async function remove(id: number): Promise<void> {
  const { error } = await adminSupabase.from('stadium_hiv').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus stadium HIV: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<StadiumHiv> {
  const { data: updated, error } = await adminSupabase
    .from('stadium_hiv')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status stadium HIV: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Stadium HIV dengan id ${id} tidak ditemukan.`);
  }
  return updated as StadiumHiv;
}
