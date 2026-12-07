import type {
  AlurPilihan,
  AlurSkrining,
  Gejala,
  KelompokGejala,
  Penyakit,
  RekomendasiLab,
  RelasiGejalaPenyakit,
  Rumpun,
} from '../types/database';

export interface RingkasanKelompokAlur {
  kelompok: KelompokGejala;
  rumpun: Rumpun | null;
  penyakit: Penyakit[];
  jumlahPaparan: number;
  jumlahGejala: number;
  jumlahPemicu: number;
  jumlahPendukung: number;
  jumlahRelasi: number;
  jumlahRekomendasi: number;
  alur: AlurSkrining[];
  /** Masalah yang membuat kelompok belum lengkap atau tidak bisa dipakai. */
  masalah: string[];
  /** Informasi tambahan yang tidak menghalangi skrining. */
  catatan: string[];
}

export interface DataAlurData {
  rumpun: readonly Rumpun[];
  penyakit: readonly Penyakit[];
  kelompok: readonly KelompokGejala[];
  gejala: readonly Gejala[];
  relasi: readonly Pick<RelasiGejalaPenyakit, 'penyakit_kode' | 'status' | 'gejala'>[];
  rekomendasi: readonly RekomendasiLab[];
  alur: readonly AlurSkrining[];
  pilihan: readonly AlurPilihan[];
}

/**
 * Merangkum kelengkapan rantai data tiap kelompok: rumpun -> penyakit ->
 * gejala/riwayat -> relasi -> rekomendasi lab -> alur skrining.
 *
 * Fungsi murni (tanpa jaringan) supaya bisa diuji tanpa Supabase.
 */
export function periksaAlurData(data: DataAlurData): RingkasanKelompokAlur[] {
  const urut = [...data.kelompok].sort(
    (a, b) => a.urutan - b.urutan || a.kode.localeCompare(b.kode),
  );

  return urut.map((kelompok) => {
    const daftarGejala = data.gejala.filter(
      (item) => item.kelompok_kode === kelompok.kode,
    );
    const paparan = daftarGejala.filter((item) => item.jenis === 'paparan');
    const gejala = daftarGejala.filter((item) => item.jenis !== 'paparan');
    const relasiKelompok = data.relasi.filter(
      (item) => item.gejala?.kelompok_kode === kelompok.kode,
    );
    const kodePenyakit = [...new Set(relasiKelompok.map((item) => item.penyakit_kode))];
    const penyakit = kodePenyakit
      .map((kode) => data.penyakit.find((item) => item.kode === kode))
      .filter((item): item is Penyakit => item !== undefined);
    const rekomendasi = data.rekomendasi.filter((item) =>
      kodePenyakit.includes(item.penyakit_kode),
    );
    const alur = data.alur.filter((item) =>
      item.kandidat_kelompok.includes(kelompok.kode),
    );

    const masalah: string[] = [];
    const catatan: string[] = [];

    if (kelompok.status !== 'terbit') {
      masalah.push(`Kelompok berstatus ${kelompok.status}; belum tampil ke pengguna.`);
    }
    if (daftarGejala.length === 0) {
      masalah.push('Belum ada gejala atau riwayat perilaku.');
    }
    if (relasiKelompok.length === 0) {
      if (daftarGejala.length > 0) {
        masalah.push('Gejala belum dihubungkan ke penyakit.');
      }
    } else if (!relasiKelompok.some((item) => item.status === 'terbit')) {
      masalah.push('Relasi belum terbit sehingga belum dipakai mesin skrining.');
    }
    if (penyakit.length > 0 && rekomendasi.length === 0) {
      masalah.push('Belum ada rekomendasi lab untuk penyakit ini.');
    }
    if (alur.length === 0) {
      masalah.push('Belum ada keluhan utama yang memuat kelompok ini.');
    } else if (!alur.some((item) => item.status === 'terbit')) {
      masalah.push('Keluhan utama belum terbit; pengguna belum bisa memilihnya.');
    }

    if (paparan.length === 0) {
      catatan.push('Belum ada riwayat perilaku; hanya berisi gejala.');
    }
    const gejalaBelumTerbit = daftarGejala.filter((item) => item.status !== 'terbit').length;
    if (gejalaBelumTerbit > 0) {
      catatan.push(`${gejalaBelumTerbit} gejala/riwayat belum terbit.`);
    }
    const relasiBelumTerbit = relasiKelompok.filter((item) => item.status !== 'terbit').length;
    if (relasiBelumTerbit > 0) {
      catatan.push(`${relasiBelumTerbit} relasi belum terbit.`);
    }

    return {
      kelompok,
      rumpun: data.rumpun.find((item) => item.kode === kelompok.rumpun) ?? null,
      penyakit,
      jumlahPaparan: paparan.length,
      jumlahGejala: gejala.length,
      jumlahPemicu: daftarGejala.filter((item) => item.peran === 'pemicu').length,
      jumlahPendukung: daftarGejala.filter((item) => item.peran === 'pendukung').length,
      jumlahRelasi: relasiKelompok.length,
      jumlahRekomendasi: rekomendasi.length,
      alur,
      masalah,
      catatan,
    };
  });
}
