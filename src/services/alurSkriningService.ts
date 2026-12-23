import { adminSupabase, publicSupabase } from '../utils/supabase';
import type {
  AlurPilihan,
  AlurSkrining,
  OpsiWaktuPaparan,
  PembedaKelompok,
  PembedaKhusus,
  StatusKonten,
} from '../types/database';

export type DataAlurSkrining = Omit<AlurSkrining, 'created_at' | 'updated_at'>;
export type DataPembedaKelompok = Omit<PembedaKelompok, 'id' | 'created_at' | 'updated_at'>;
export type DataPembedaKhusus = Omit<PembedaKhusus, 'created_at' | 'updated_at'>;
export type DataOpsiWaktu = Omit<OpsiWaktuPaparan, 'created_at' | 'updated_at'>;
export type DataAlurPilihan = Omit<AlurPilihan, 'id' | 'created_at' | 'updated_at'>;

export interface BundelAlurSkrining {
  alur: AlurSkrining[];
  pilihan: AlurPilihan[];
  pembeda: PembedaKelompok[];
  khusus: PembedaKhusus[];
  waktu: OpsiWaktuPaparan[];
}

const gagal = (aksi: string, error: { message: string }) =>
  new Error(`Gagal ${aksi}: ${error.message}`);

/**
 * Query publik halaman skrining: hanya baris `terbit`, lewat client
 * tanpa persistensi. RLS juga membatasi role anon ke data terbit.
 */
export async function getPublishedBundle(): Promise<BundelAlurSkrining> {
  const [alur, pilihan, pembeda, khusus, waktu] = await Promise.all([
    publicSupabase
      .from('alur_skrining')
      .select('*')
      .eq('status', 'terbit')
      .order('urutan', { ascending: true }),
    publicSupabase
      .from('alur_pilihan')
      .select('*')
      .eq('status', 'terbit')
      .order('urutan', { ascending: true }),
    publicSupabase
      .from('pembeda_kelompok')
      .select('*')
      .eq('status', 'terbit')
      .order('urutan', { ascending: true }),
    publicSupabase
      .from('pembeda_khusus')
      .select('*')
      .eq('status', 'terbit')
      .order('urutan', { ascending: true }),
    publicSupabase
      .from('opsi_waktu_paparan')
      .select('*')
      .eq('status', 'terbit')
      .order('urutan', { ascending: true }),
  ]);

  if (alur.error) throw gagal('memuat alur skrining', alur.error);
  if (pembeda.error) throw gagal('memuat pertanyaan pembeda', pembeda.error);
  if (khusus.error) throw gagal('memuat opsi pembeda khusus', khusus.error);
  if (waktu.error) throw gagal('memuat opsi waktu paparan', waktu.error);

  return {
    alur: (alur.data ?? []) as AlurSkrining[],
    // Opsional: bila migrasi 012 belum dijalankan, halaman pengguna
    // kembali memakai kelompok kandidat seperti sebelumnya.
    pilihan: pilihan.error ? [] : ((pilihan.data ?? []) as AlurPilihan[]),
    pembeda: (pembeda.data ?? []) as PembedaKelompok[],
    khusus: (khusus.data ?? []) as PembedaKhusus[],
    waktu: (waktu.data ?? []) as OpsiWaktuPaparan[],
  };
}

/* ------------------------------------------------------------------ */
/* Admin: baca semua status                                            */
/* ------------------------------------------------------------------ */

export async function getAllAlur(): Promise<AlurSkrining[]> {
  const { data, error } = await adminSupabase
    .from('alur_skrining')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw gagal('memuat alur skrining', error);
  return (data ?? []) as AlurSkrining[];
}

export async function getAllPilihan(): Promise<AlurPilihan[]> {
  const { data, error } = await adminSupabase
    .from('alur_pilihan')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw gagal('memuat pilihan langkah kedua', error);
  return (data ?? []) as AlurPilihan[];
}

export async function getAllPembeda(): Promise<PembedaKelompok[]> {
  const { data, error } = await adminSupabase
    .from('pembeda_kelompok')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw gagal('memuat pertanyaan pembeda', error);
  return (data ?? []) as PembedaKelompok[];
}

export async function getAllKhusus(): Promise<PembedaKhusus[]> {
  const { data, error } = await adminSupabase
    .from('pembeda_khusus')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw gagal('memuat opsi pembeda khusus', error);
  return (data ?? []) as PembedaKhusus[];
}

export async function getAllWaktu(): Promise<OpsiWaktuPaparan[]> {
  const { data, error } = await adminSupabase
    .from('opsi_waktu_paparan')
    .select('*')
    .order('urutan', { ascending: true });
  if (error) throw gagal('memuat opsi waktu paparan', error);
  return (data ?? []) as OpsiWaktuPaparan[];
}

/* ------------------------------------------------------------------ */
/* Admin: CRUD keluhan utama                                           */
/* ------------------------------------------------------------------ */

export async function createAlur(data: DataAlurSkrining): Promise<AlurSkrining> {
  const { data: inserted, error } = await adminSupabase
    .from('alur_skrining')
    .insert(data)
    .select()
    .single();
  if (error) throw gagal('menyimpan alur skrining', error);
  if (!inserted) throw new Error('Alur skrining gagal disimpan.');
  return inserted as AlurSkrining;
}

export async function updateAlur(
  kode: string,
  data: DataAlurSkrining,
): Promise<AlurSkrining> {
  const { data: updated, error } = await adminSupabase
    .from('alur_skrining')
    .update(data)
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('memperbarui alur skrining', error);
  if (!updated) throw new Error(`Alur skrining ${kode} tidak ditemukan.`);
  return updated as AlurSkrining;
}

export async function removeAlur(kode: string): Promise<void> {
  const { error } = await adminSupabase
    .from('alur_skrining')
    .delete()
    .eq('kode', kode);
  if (error) throw gagal('menghapus alur skrining', error);
}

export async function ubahStatusAlur(
  kode: string,
  status: StatusKonten,
): Promise<AlurSkrining> {
  const { data, error } = await adminSupabase
    .from('alur_skrining')
    .update({ status })
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('mengubah status alur skrining', error);
  if (!data) throw new Error(`Alur skrining ${kode} tidak ditemukan.`);
  return data as AlurSkrining;
}

/* ------------------------------------------------------------------ */
/* Admin: CRUD pilihan langkah kedua                                   */
/* ------------------------------------------------------------------ */

export async function createPilihan(data: DataAlurPilihan): Promise<AlurPilihan> {
  const { data: inserted, error } = await adminSupabase
    .from('alur_pilihan')
    .insert(data)
    .select()
    .single();
  if (error) throw gagal('menyimpan pilihan langkah kedua', error);
  if (!inserted) throw new Error('Pilihan langkah kedua gagal disimpan.');
  return inserted as AlurPilihan;
}

export async function updatePilihan(
  id: number,
  data: DataAlurPilihan,
): Promise<AlurPilihan> {
  const { data: updated, error } = await adminSupabase
    .from('alur_pilihan')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) throw gagal('memperbarui pilihan langkah kedua', error);
  if (!updated) throw new Error('Pilihan langkah kedua tidak ditemukan.');
  return updated as AlurPilihan;
}

export async function removePilihan(id: number): Promise<void> {
  const { error } = await adminSupabase
    .from('alur_pilihan')
    .delete()
    .eq('id', id);
  if (error) throw gagal('menghapus pilihan langkah kedua', error);
}

export async function ubahStatusPilihan(
  id: number,
  status: StatusKonten,
): Promise<AlurPilihan> {
  const { data, error } = await adminSupabase
    .from('alur_pilihan')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw gagal('mengubah status pilihan langkah kedua', error);
  if (!data) throw new Error('Pilihan langkah kedua tidak ditemukan.');
  return data as AlurPilihan;
}

/* ------------------------------------------------------------------ */
/* Admin: CRUD pembeda per kelompok                                    */
/* ------------------------------------------------------------------ */

export async function createPembeda(
  data: DataPembedaKelompok,
): Promise<PembedaKelompok> {
  const { data: inserted, error } = await adminSupabase
    .from('pembeda_kelompok')
    .insert(data)
    .select()
    .single();
  if (error) throw gagal('menyimpan pertanyaan pembeda', error);
  if (!inserted) throw new Error('Pertanyaan pembeda gagal disimpan.');
  return inserted as PembedaKelompok;
}

export async function updatePembeda(
  id: number,
  data: DataPembedaKelompok,
): Promise<PembedaKelompok> {
  const { data: updated, error } = await adminSupabase
    .from('pembeda_kelompok')
    .update(data)
    .eq('id', id)
    .select()
    .single();
  if (error) throw gagal('memperbarui pertanyaan pembeda', error);
  if (!updated) throw new Error('Pertanyaan pembeda tidak ditemukan.');
  return updated as PembedaKelompok;
}

export async function removePembeda(id: number): Promise<void> {
  const { error } = await adminSupabase
    .from('pembeda_kelompok')
    .delete()
    .eq('id', id);
  if (error) throw gagal('menghapus pertanyaan pembeda', error);
}

export async function ubahStatusPembeda(
  id: number,
  status: StatusKonten,
): Promise<PembedaKelompok> {
  const { data, error } = await adminSupabase
    .from('pembeda_kelompok')
    .update({ status })
    .eq('id', id)
    .select()
    .single();
  if (error) throw gagal('mengubah status pertanyaan pembeda', error);
  if (!data) throw new Error('Pertanyaan pembeda tidak ditemukan.');
  return data as PembedaKelompok;
}

/* ------------------------------------------------------------------ */
/* Admin: CRUD opsi khusus                                             */
/* ------------------------------------------------------------------ */

export async function createKhusus(
  data: DataPembedaKhusus,
): Promise<PembedaKhusus> {
  const { data: inserted, error } = await adminSupabase
    .from('pembeda_khusus')
    .insert(data)
    .select()
    .single();
  if (error) throw gagal('menyimpan opsi pembeda khusus', error);
  if (!inserted) throw new Error('Opsi pembeda khusus gagal disimpan.');
  return inserted as PembedaKhusus;
}

export async function updateKhusus(
  kode: string,
  data: DataPembedaKhusus,
): Promise<PembedaKhusus> {
  const { data: updated, error } = await adminSupabase
    .from('pembeda_khusus')
    .update(data)
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('memperbarui opsi pembeda khusus', error);
  if (!updated) throw new Error(`Opsi pembeda khusus ${kode} tidak ditemukan.`);
  return updated as PembedaKhusus;
}

export async function removeKhusus(kode: string): Promise<void> {
  const { error } = await adminSupabase
    .from('pembeda_khusus')
    .delete()
    .eq('kode', kode);
  if (error) throw gagal('menghapus opsi pembeda khusus', error);
}

export async function ubahStatusKhusus(
  kode: string,
  status: StatusKonten,
): Promise<PembedaKhusus> {
  const { data, error } = await adminSupabase
    .from('pembeda_khusus')
    .update({ status })
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('mengubah status opsi pembeda khusus', error);
  if (!data) throw new Error(`Opsi pembeda khusus ${kode} tidak ditemukan.`);
  return data as PembedaKhusus;
}

/* ------------------------------------------------------------------ */
/* Admin: CRUD waktu paparan                                           */
/* ------------------------------------------------------------------ */

export async function createWaktu(
  data: DataOpsiWaktu,
): Promise<OpsiWaktuPaparan> {
  const { data: inserted, error } = await adminSupabase
    .from('opsi_waktu_paparan')
    .insert(data)
    .select()
    .single();
  if (error) throw gagal('menyimpan opsi waktu paparan', error);
  if (!inserted) throw new Error('Opsi waktu paparan gagal disimpan.');
  return inserted as OpsiWaktuPaparan;
}

export async function updateWaktu(
  kode: string,
  data: DataOpsiWaktu,
): Promise<OpsiWaktuPaparan> {
  const { data: updated, error } = await adminSupabase
    .from('opsi_waktu_paparan')
    .update(data)
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('memperbarui opsi waktu paparan', error);
  if (!updated) throw new Error(`Opsi waktu paparan ${kode} tidak ditemukan.`);
  return updated as OpsiWaktuPaparan;
}

export async function removeWaktu(kode: string): Promise<void> {
  const { error } = await adminSupabase
    .from('opsi_waktu_paparan')
    .delete()
    .eq('kode', kode);
  if (error) throw gagal('menghapus opsi waktu paparan', error);
}

export async function ubahStatusWaktu(
  kode: string,
  status: StatusKonten,
): Promise<OpsiWaktuPaparan> {
  const { data, error } = await adminSupabase
    .from('opsi_waktu_paparan')
    .update({ status })
    .eq('kode', kode)
    .select()
    .single();
  if (error) throw gagal('mengubah status opsi waktu paparan', error);
  if (!data) throw new Error(`Opsi waktu paparan ${kode} tidak ditemukan.`);
  return data as OpsiWaktuPaparan;
}
