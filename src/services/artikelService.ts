import { adminSupabase, publicSupabase } from '../utils/supabase';
import type { Artikel, StatusKonten } from '../types/database';

export type DataArtikel = Omit<Artikel, 'id' | 'created_at' | 'updated_at'>;

/** Bucket Supabase Storage untuk gambar artikel (dibuat di migrasi 009). */
const MEDIA_BUCKET = 'artikel-media';
const MAKS_UKURAN_GAMBAR = 5 * 1024 * 1024;

/**
 * Unggah satu gambar artikel ke Supabase Storage dan kembalikan URL publiknya.
 * Hanya dipakai di area admin (butuh sesi login).
 */
export async function uploadGambarArtikel(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Berkas harus berupa gambar (mis. JPG, PNG, atau WebP).');
  }
  if (file.size > MAKS_UKURAN_GAMBAR) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const ekstensi =
    (file.type.split('/')[1] ?? '').replace('jpeg', 'jpg').replace(/[^a-z0-9]/g, '') || 'jpg';
  const acak =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const namaBerkas = `artikel/${Date.now()}-${acak}.${ekstensi}`;

  const { error } = await adminSupabase.storage
    .from(MEDIA_BUCKET)
    .upload(namaBerkas, file, {
      cacheControl: '3600',
      contentType: file.type,
      upsert: false,
    });
  if (error) {
    throw new Error(`Gagal mengunggah gambar: ${error.message}`);
  }

  const { data } = adminSupabase.storage.from(MEDIA_BUCKET).getPublicUrl(namaBerkas);
  return data.publicUrl;
}

/** Query publik: artikel berstatus `terbit`, urut sesuai kolom `urutan`. */
export async function getPublished(): Promise<Artikel[]> {
  const { data, error } = await publicSupabase
    .from('artikel')
    .select('*')
    .eq('status', 'terbit')
    .order('urutan', { ascending: true })
    .order('id', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat artikel: ${error.message}`);
  }
  return (data ?? []) as Artikel[];
}

/** Query publik: satu artikel terbit berdasarkan slug. */
export async function getPublishedBySlug(slug: string): Promise<Artikel | null> {
  const { data, error } = await publicSupabase
    .from('artikel')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'terbit')
    .maybeSingle();
  if (error) {
    throw new Error(`Gagal memuat artikel: ${error.message}`);
  }
  return (data as Artikel | null) ?? null;
}

/** Query admin: semua artikel (draf/tinjauan/terbit). */
export async function getAll(): Promise<Artikel[]> {
  const { data, error } = await adminSupabase
    .from('artikel')
    .select('*')
    .order('urutan', { ascending: true })
    .order('id', { ascending: true });
  if (error) {
    throw new Error(`Gagal memuat data artikel: ${error.message}`);
  }
  return (data ?? []) as Artikel[];
}

export async function create(data: DataArtikel): Promise<Artikel> {
  const { data: inserted, error } = await adminSupabase
    .from('artikel')
    .insert(data)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal menyimpan artikel: ${error.message}`);
  }
  if (!inserted) {
    throw new Error('Artikel gagal disimpan.');
  }
  return inserted as Artikel;
}

export async function update(id: number, data: DataArtikel): Promise<Artikel> {
  const { data: updated, error } = await adminSupabase
    .from('artikel')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal memperbarui artikel: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Artikel dengan id ${id} tidak ditemukan.`);
  }
  return updated as Artikel;
}

export async function remove(id: number): Promise<void> {
  const { error } = await adminSupabase.from('artikel').delete().eq('id', id);
  if (error) {
    throw new Error(`Gagal menghapus artikel: ${error.message}`);
  }
}

export async function ubahStatus(id: number, status: StatusKonten): Promise<Artikel> {
  const { data: updated, error } = await adminSupabase
    .from('artikel')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) {
    throw new Error(`Gagal mengubah status artikel: ${error.message}`);
  }
  if (!updated) {
    throw new Error(`Artikel dengan id ${id} tidak ditemukan.`);
  }
  return updated as Artikel;
}
