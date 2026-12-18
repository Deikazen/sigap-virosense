import { adminSupabase as supabase } from '../utils/supabase';
import type { Rumpun, StatusKonten } from '../types/database';

export type DataRumpun = Omit<Rumpun, 'created_at' | 'updated_at'>;

export async function getAll(): Promise<Rumpun[]> {
  const { data, error } = await supabase.from('rumpun').select('*').order('urutan');
  if (error) {
    throw new Error(`Gagal memuat data rumpun: ${error.message}`);
  }
  return (data ?? []) as Rumpun[];
}

export async function getByKode(kode: string): Promise<Rumpun> {
  const { data, error } = await supabase.from('rumpun').select('*').eq('kode', kode).maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data rumpun: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data rumpun dengan kode ${kode} tidak ditemukan.`);
  }
  return data as Rumpun;
}

export async function create(data: DataRumpun): Promise<Rumpun> {
  const { data: inserted, error } = await supabase.from('rumpun').insert(data).select().single();
  if (error) {
    throw new Error(`Gagal menyimpan data rumpun: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data rumpun gagal disimpan.');
  }
  return inserted as Rumpun;
}

export async function update(kode: string, data: DataRumpun): Promise<Rumpun> {
  const { data: updated, error } = await supabase.from('rumpun').update(data).eq('kode', kode).select().single();
  if (error) {
    throw new Error(`Gagal memperbarui data rumpun: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data rumpun dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as Rumpun;
}

export async function remove(kode: string): Promise<void> {
  const { error } = await supabase.from('rumpun').delete().eq('kode', kode);
  if (error) {
    if (error.code === '23503') {
      throw new Error(
        `Rumpun ${kode} masih dipakai oleh kelompok gejala. Pindahkan kelompok tersebut ke rumpun lain sebelum menghapus.`,
      );
    }
    throw new Error(`Gagal menghapus data rumpun: ${error.message}`);
  }
}

export async function ubahStatus(kode: string, status: StatusKonten): Promise<Rumpun> {
  const { data: updated, error } = await supabase
    .from('rumpun')
    .update({ status })
    .eq('kode', kode)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status rumpun: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data rumpun dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as Rumpun;
}
