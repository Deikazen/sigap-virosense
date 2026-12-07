import { adminSupabase, publicSupabase } from '../utils/supabase';
import type { Gejala, GejalaTerkelompok, KelompokGejala, StatusKonten } from '../types/database';

export type DataGejala = Omit<Gejala, 'created_at' | 'updated_at'>;

const KELompok_COLUMNS =
  'kode, nama_id, nama_en, rumpun, saran_pemeriksaan_id, saran_pemeriksaan_en, catatan_id, catatan_en, urutan, status';

/** Query admin: melihat semua status (draf/tinjauan/terbit). */
export async function getAll(): Promise<GejalaTerkelompok[]> {
  const { data, error } = await adminSupabase
    .from('gejala')
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .order('kelompok_kode', { ascending: true })
    .order('urutan', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data gejala: ${error.message}`);
  }
  return (data ?? []) as GejalaTerkelompok[];
}

export async function getByKode(kode: string): Promise<GejalaTerkelompok> {
  const { data, error } = await adminSupabase
    .from('gejala')
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .eq('kode', kode)
    .maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat data gejala: ${error.message}`);
  }
  if (!data) {
    throw new Error(`Data gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return data as GejalaTerkelompok;
}

export async function create(data: DataGejala): Promise<GejalaTerkelompok> {
  const { data: inserted, error } = await adminSupabase
    .from('gejala')
    .insert({ ...data, status: 'draf' })
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan data gejala: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Data gejala gagal disimpan.');
  }
  return inserted as GejalaTerkelompok;
}

export async function update(kode: string, data: DataGejala): Promise<GejalaTerkelompok> {
  const { data: updated, error } = await adminSupabase
    .from('gejala')
    .update(data)
    .eq('kode', kode)
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui data gejala: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as GejalaTerkelompok;
}

export async function remove(kode: string): Promise<void> {
  const { error } = await adminSupabase.from('gejala').delete().eq('kode', kode);
  if (error) {
    throw new Error(`Gagal menghapus data gejala: ${error.message}`);
  }
}

export async function ubahStatus(kode: string, status: StatusKonten): Promise<GejalaTerkelompok> {
  const { data: updated, error } = await adminSupabase
    .from('gejala')
    .update({ status })
    .eq('kode', kode)
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status gejala: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Data gejala dengan kode ${kode} tidak ditemukan.`);
  }
  return updated as GejalaTerkelompok;
}

/**
 * Query publik untuk halaman skrining.
 *
 * Memakai `publicSupabase` (tanpa persistensi) dan hanya membaca gejala
 * berstatus `terbit`. RLS juga membatasi role `anon` ke data `terbit`.
 */
export async function getGejalaTerkelompok(): Promise<Array<{ kelompok: KelompokGejala; gejala: GejalaTerkelompok[] }>> {
  const { data, error } = await publicSupabase
    .from('gejala')
    .select(`*, kelompok:kelompok_gejala(${KELompok_COLUMNS})`)
    .eq('status', 'terbit')
    .order('kelompok_kode', { ascending: true })
    .order('urutan', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data gejala: ${error.message}`);
  }

  const hasil = new Map<string, { kelompok: KelompokGejala; gejala: GejalaTerkelompok[] }>();

  for (const item of (data ?? []) as GejalaTerkelompok[]) {
    const kelompokKode = item.kelompok_kode;
    const kelompok = item.kelompok;
    if (!kelompok) continue;

    const existing = hasil.get(kelompokKode);
    if (existing) {
      existing.gejala.push(item);
    } else {
      hasil.set(kelompokKode, { kelompok, gejala: [item] });
    }
  }

  return [...hasil.values()];
}
