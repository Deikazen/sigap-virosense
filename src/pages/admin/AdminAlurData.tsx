import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminAlert from '../../components/AdminAlert';
import { getAll as getAllRumpun } from '../../services/rumpunService';
import { getAll as getAllPenyakit } from '../../services/penyakitService';
import { getAll as getAllKelompok } from '../../services/kelompokGejalaService';
import { getAll as getAllGejala } from '../../services/gejalaService';
import { getAll as getAllRelasi } from '../../services/gejalaPenyakitService';
import { getAll as getAllRekomendasi } from '../../services/rekomendasiLabService';
import { getAllAlur, getAllPilihan } from '../../services/alurSkriningService';
import { periksaAlurData, type DataAlurData } from '../../utils/alurData';
import type { StatusKonten } from '../../types/database';

const LANGKAH = [
  {
    to: '/admin/rumpun',
    judul: 'Rumpun',
    hint: 'Kelompok besar penyakit, mis. HIV, Herpes, HPV.',
  },
  {
    to: '/admin/penyakit',
    judul: 'Penyakit',
    hint: 'Data penyakit (P01–P05) beserta deskripsi.',
  },
  {
    to: '/admin/kelompok-gejala',
    judul: 'Kelompok gejala',
    hint: 'Kelompok skrining (A–E) yang menjadi unit hasil.',
  },
  {
    to: '/admin/gejala',
    judul: 'Gejala & riwayat',
    hint: 'Isi tiap kelompok; jenis paparan tampil di tahap riwayat perilaku.',
  },
  {
    to: '/admin/relasi-penyakit-gejala',
    judul: 'Relasi',
    hint: 'Hubungkan gejala ke penyakit agar dinilai mesin.',
  },
  {
    to: '/admin/rekomendasi-lab',
    judul: 'Rekomendasi lab',
    hint: 'Pemeriksaan yang disarankan per penyakit.',
  },
  {
    to: '/admin/alur-skrining',
    judul: 'Alur skrining',
    hint: 'Keluhan utama yang membuat kelompok bisa dipilih pengguna.',
  },
] as const;

const statusClass = (status: StatusKonten) => {
  if (status === 'terbit') return 'bg-[#e8f5ec] text-[#2d6a3e] border-[#b9dcc2]';
  if (status === 'tinjauan') return 'bg-[#fff6dd] text-[#7a5b13] border-[#e8d59a]';
  return 'bg-[#eef2f6] text-[#5a7087] border-[#d6e0e9]';
};

const tautanAksi =
  'inline-flex min-h-9 items-center rounded-lg border border-[#c8d8ea] bg-[#f4f8fc] px-3 text-xs font-bold text-[#254a73] no-underline transition-colors hover:bg-[#e7f0f8]';

export default function AdminAlurData() {
  const [data, setData] = useState<DataAlurData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      getAllRumpun(),
      getAllPenyakit(),
      getAllKelompok(),
      getAllGejala(),
      getAllRelasi(),
      getAllRekomendasi(),
      getAllAlur(),
      // Opsional: migrasi 012 belum dijalankan.
      getAllPilihan().catch(() => []),
    ])
      .then(([rumpun, penyakit, kelompok, gejala, relasi, rekomendasi, alur, pilihan]) => {
        if (!active) return;
        setData({ rumpun, penyakit, kelompok, gejala, relasi, rekomendasi, alur, pilihan });
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Gagal memuat alur data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ringkasan = useMemo(() => (data ? periksaAlurData(data) : []), [data]);

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat alur data.
      </div>
    );
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  const lengkap = ringkasan.filter((item) => item.masalah.length === 0).length;
  const belumLengkap = ringkasan.length - lengkap;
  const totalGejala = ringkasan.reduce((total, item) => total + item.jumlahGejala, 0);
  const totalPaparan = ringkasan.reduce((total, item) => total + item.jumlahPaparan, 0);

  return (
    <>
      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-8 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:px-5 max-[560px]:py-6">
        <h1 className="m-0 text-[21px] font-bold leading-snug text-[#24466e]">Alur Data</h1>
        <p className="mt-2 mb-0 max-w-[860px] text-sm leading-relaxed text-[#5a7592]">
          Urutan yang benar: rumpun → penyakit → kelompok gejala → gejala &amp; riwayat → relasi →
          rekomendasi lab → alur skrining. Setiap kelompok di bawah menunjukkan bagian yang belum
          lengkap dan tombol yang langsung membuka form dengan data terisi.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            ['Kelompok', String(ringkasan.length)],
            ['Lengkap', String(lengkap)],
            ['Perlu dilengkapi', String(belumLengkap)],
            ['Gejala + riwayat', `${totalGejala} + ${totalPaparan}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-[#e4ebf2] bg-[#f8fafc] p-4">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">{label}</p>
              <p className="m-0 mt-1 text-2xl font-bold text-[#203f66]">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">Urutan Pengerjaan</h2>
        <ol className="mt-4 grid list-none gap-2 p-0 md:grid-cols-2 xl:grid-cols-4">
          {LANGKAH.map((item, index) => (
            <li key={item.to}>
              <Link
                className="flex h-full min-h-[92px] gap-3 rounded-xl border border-[#e4ebf2] bg-[#fbfcfe] p-3 text-[#345575] no-underline transition-colors hover:border-[#c8d8ea] hover:bg-[#f3f7fb]"
                to={item.to}
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#203f66] text-xs font-extrabold text-white">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <b className="block text-sm leading-snug text-[#203f66]">{item.judul}</b>
                  <span className="mt-1 block text-xs leading-relaxed text-[#7c93ab]">{item.hint}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-4">
        {ringkasan.map((item) => {
          const kode = item.kelompok.kode;
          const penyakitKode = item.penyakit[0]?.kode;
          return (
            <article
              key={kode}
              className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:p-4"
            >
              <header className="flex flex-col gap-3 border-b border-[#eef3f8] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#203f66] px-2.5 py-1 text-xs font-extrabold text-white">{kode}</span>
                    <h2 className="m-0 text-lg font-bold leading-snug text-[#24466e]">{item.kelompok.nama_id}</h2>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusClass(item.kelompok.status)}`}>
                      {item.kelompok.status}
                    </span>
                  </div>
                  <p className="mt-2 mb-0 text-xs text-[#7c93ab]">
                    Rumpun: {item.rumpun?.nama_id ?? item.kelompok.rumpun}
                    {item.penyakit.length > 0 ? (
                      <> · Penyakit: {item.penyakit.map((penyakit) => `${penyakit.kode} ${penyakit.nama_id ?? ''}`.trim()).join(', ')}</>
                    ) : (
                      <> · Penyakit: belum terhubung</>
                    )}
                  </p>
                </div>
                <Link
                  className="shrink-0 text-sm font-bold text-[#254a73] underline"
                  to={`/admin/kelompok-gejala?kode=${encodeURIComponent(kode)}`}
                >
                  Ubah kelompok
                </Link>
              </header>

              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-bold text-[#5a7592]">
                {[
                  `${item.jumlahGejala} gejala`,
                  `${item.jumlahPaparan} riwayat perilaku`,
                  `${item.jumlahPemicu} pemicu`,
                  `${item.jumlahPendukung} pendukung`,
                  `${item.jumlahRelasi} relasi`,
                  `${item.jumlahRekomendasi} rekomendasi lab`,
                  `${item.alur.length} keluhan utama`,
                ].map((label) => (
                  <span key={label} className="rounded-full border border-[#dce5ee] bg-[#f8fafc] px-2.5 py-1">
                    {label}
                  </span>
                ))}
              </div>

              {item.masalah.length > 0 ? (
                <div className="mt-4 rounded-xl border border-[#f0c9c9] bg-[#fff7f6] p-4">
                  <b className="text-xs font-extrabold uppercase tracking-wider text-[#a12c2c]">Perlu dilengkapi</b>
                  <ul className="m-0 mt-2 grid list-disc gap-1 pl-5 text-sm leading-relaxed text-[#7a2c2c]">
                    {item.masalah.map((pesan) => (
                      <li key={pesan}>{pesan}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p className="mt-4 mb-0 rounded-xl border border-[#b9dcc2] bg-[#eef8f1] p-4 text-sm font-bold text-[#2d6a3e]">
                  Rantai data lengkap dan siap dipakai skrining.
                </p>
              )}

              {item.catatan.length > 0 && (
                <ul className="m-0 mt-3 grid list-disc gap-1 pl-5 text-xs leading-relaxed text-[#7a5b13]">
                  {item.catatan.map((pesan) => (
                    <li key={pesan}>{pesan}</li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#eef3f8] pt-4">
                <Link className={tautanAksi} to={`/admin/gejala?kelompok=${encodeURIComponent(kode)}&jenis=paparan&peran=pemicu`}>
                  + Riwayat perilaku
                </Link>
                <Link className={tautanAksi} to={`/admin/gejala?kelompok=${encodeURIComponent(kode)}&jenis=gejala&peran=pemicu`}>
                  + Gejala
                </Link>
                <Link
                  className={tautanAksi}
                  to={`/admin/relasi-penyakit-gejala${penyakitKode ? `?penyakit=${encodeURIComponent(penyakitKode)}` : ''}`}
                >
                  Hubungkan relasi
                </Link>
                <Link
                  className={tautanAksi}
                  to={`/admin/rekomendasi-lab${penyakitKode ? `?penyakit=${encodeURIComponent(penyakitKode)}` : ''}`}
                >
                  Rekomendasi lab
                </Link>
                <Link className={tautanAksi} to={`/admin/alur-skrining?tab=alur&kelompok=${encodeURIComponent(kode)}`}>
                  Atur alur
                </Link>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
