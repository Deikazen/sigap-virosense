import { useEffect, useMemo, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { getAll as getAllPenyakit } from '../../services/penyakitService';
import { getAll as getAllGejala } from '../../services/gejalaService';
import {
  create,
  getAll as getAllRelasi,
  remove,
  update,
  type PeranRelasi,
} from '../../services/gejalaPenyakitService';
import { bangunPetaPenyakitKelompok } from '../../utils/relasi';
import type {
  GejalaTerkelompok,
  Penyakit,
  RelasiGejalaPenyakit,
  StatusKonten,
} from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

const PERAN_OPTIONS: Array<{ value: PeranRelasi; label: string }> = [
  { value: 'pemicu', label: 'Pemicu' },
  { value: 'pendukung', label: 'Pendukung' },
];

const statusClass = (status: StatusKonten) => {
  if (status === 'terbit') return 'bg-[#e8f5ec] text-[#2d6a3e] border-[#b9dcc2]';
  if (status === 'tinjauan') return 'bg-[#fff6dd] text-[#7a5b13] border-[#e8d59a]';
  return 'bg-[#eef2f6] text-[#5a7087] border-[#d6e0e9]';
};

const peranClass = (peran: PeranRelasi) =>
  peran === 'pemicu'
    ? 'bg-[#eaf1fb] text-[#254a73] border-[#c8d8ea]'
    : 'bg-[#fdf3e4] text-[#7a5b13] border-[#ead8b4]';

/** Bobot diturunkan dari peran sesuai keputusan 10.1. */
const bobot = (peran: PeranRelasi) => (peran === 'pemicu' ? 1 : 0.5);

const inputClass =
  'min-h-12 w-full min-w-0 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

function RelasiItem({
  relasi,
  onChangePeran,
  onChangeStatus,
  onDelete,
}: {
  relasi: RelasiGejalaPenyakit;
  onChangePeran: (id: number, peran: PeranRelasi) => void;
  onChangeStatus: (id: number, status: StatusKonten) => void;
  onDelete: (relasi: RelasiGejalaPenyakit) => void;
}) {
  const gejala = relasi.gejala;
  const nama = gejala?.nama_id ?? relasi.gejala_kode;

  return (
    <li className="rounded-xl border border-[#e4ebf2] bg-white p-3 text-sm text-[#345575] shadow-[0_1px_2px_rgba(35,68,105,0.04)]">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="rounded-md bg-[#eef2f6] px-1.5 py-0.5 font-mono text-[11px] font-bold tracking-wide text-[#203f66]">
              {relasi.gejala_kode}
            </span>
            <span className="min-w-0 break-words font-semibold leading-snug text-[#203f66]">
              {nama}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#7c93ab]">
            {gejala?.kelompok_kode && <span>Kelompok {gejala.kelompok_kode}</span>}
            {gejala?.kelompok_kode && <span aria-hidden="true">·</span>}
            <span>Bobot {bobot(relasi.peran)}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:shrink-0 sm:justify-end">
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${peranClass(relasi.peran)}`}>
            {relasi.peran}
          </span>
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusClass(relasi.status)}`}>
            {relasi.status}
          </span>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#f0f4f8] pt-3 sm:flex sm:flex-wrap sm:items-end">
        <label className="grid gap-1 text-[11px] font-bold text-[#5a7592]">
          Peran
          <select
            className="min-h-10 w-full rounded-md border border-[#dce5ee] bg-[#f8fafc] px-2 text-xs font-normal text-[#203f66] sm:min-h-8 sm:w-auto"
            value={relasi.peran}
            onChange={(event) => onChangePeran(relasi.id, event.target.value as PeranRelasi)}
          >
            {PERAN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-[11px] font-bold text-[#5a7592]">
          Status
          <select
            className="min-h-10 w-full rounded-md border border-[#dce5ee] bg-[#f8fafc] px-2 text-xs font-normal text-[#203f66] sm:min-h-8 sm:w-auto"
            value={relasi.status}
            onChange={(event) => onChangeStatus(relasi.id, event.target.value as StatusKonten)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>

        <button
          className="col-span-2 inline-flex min-h-10 items-center justify-center rounded-md border border-[#f0c9c9] bg-[#fff7f6] px-3 text-xs font-bold text-[#a12c2c] transition-colors hover:bg-[#ffefed] sm:col-span-1 sm:ml-auto sm:min-h-8"
          type="button"
          onClick={() => onDelete(relasi)}
        >
          Hapus relasi
        </button>
      </div>
    </li>
  );
}

export default function AdminRelasi() {
  const [penyakitList, setPenyakitList] = useState<Penyakit[]>([]);
  const [gejalaList, setGejalaList] = useState<GejalaTerkelompok[]>([]);
  const [relasiList, setRelasiList] = useState<RelasiGejalaPenyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [penyakitKode, setPenyakitKode] = useState('');
  const [gejalaKode, setGejalaKode] = useState('');
  const [peran, setPeran] = useState<PeranRelasi>('pemicu');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [penyakitData, gejalaData, relasiData] = await Promise.all([
        getAllPenyakit(),
        getAllGejala(),
        getAllRelasi(),
      ]);
      setPenyakitList(penyakitData);
      setGejalaList(gejalaData);
      setRelasiList(relasiData);
      setPenyakitKode((previous) => previous || penyakitData[0]?.kode || '');
    } catch (err) {
      const pesan = err instanceof Error ? err.message : 'Gagal memuat relasi penyakit dan gejala.';
      setError(
        /column .*(peran|status)|does not exist/i.test(pesan)
          ? `${pesan} Pastikan migrasi 011_relasi_gejala_penyakit.sql sudah dijalankan di Supabase.`
          : pesan,
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const gejalaPerKelompok = useMemo(() => {
    const peta = new Map<string, GejalaTerkelompok[]>();
    for (const item of gejalaList) {
      const daftar = peta.get(item.kelompok_kode) ?? [];
      daftar.push(item);
      peta.set(item.kelompok_kode, daftar);
    }
    return [...peta.entries()];
  }, [gejalaList]);

  const petaPenyakitKelompok = useMemo(() => bangunPetaPenyakitKelompok(relasiList), [relasiList]);

  /** Gejala yang belum terhubung ke penyakit yang sedang dipilih. */
  const gejalaTersedia = useMemo(
    () =>
      gejalaList.filter(
        (item) =>
          !relasiList.some(
            (relasi) =>
              relasi.penyakit_kode === penyakitKode && relasi.gejala_kode === item.kode,
          ),
      ),
    [gejalaList, relasiList, penyakitKode],
  );

  const gejalaTanpaRelasi = useMemo(() => {
    const terhubung = new Set(relasiList.map((relasi) => relasi.gejala_kode));
    return gejalaList.filter((item) => !terhubung.has(item.kode));
  }, [gejalaList, relasiList]);

  const jumlahPemicu = relasiList.filter((item) => item.peran === 'pemicu').length;
  const jumlahPendukung = relasiList.filter((item) => item.peran === 'pendukung').length;

  const tambah = async () => {
    setMessage(null);
    try {
      if (!penyakitKode || !gejalaKode) {
        throw new Error('Pilih penyakit dan gejala yang akan dihubungkan.');
      }
      const sudahAda = relasiList.some(
        (relasi) => relasi.penyakit_kode === penyakitKode && relasi.gejala_kode === gejalaKode,
      );
      if (sudahAda) {
        throw new Error('Relasi antara gejala dan penyakit tersebut sudah ada.');
      }
      await create({
        gejala_kode: gejalaKode,
        penyakit_kode: penyakitKode,
        peran,
        status,
      });
      setMessage({
        type: 'success',
        text: `Relasi ${gejalaKode} → ${penyakitKode} berhasil ditambahkan.`,
      });
      setGejalaKode('');
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menambah relasi gejala-penyakit.',
      });
    }
  };

  const ubahPeran = async (id: number, peranBaru: PeranRelasi) => {
    setMessage(null);
    try {
      // Perubahan peran memengaruhi hasil skrining (MED-4), jadi status
      // dikembalikan ke draf dan harus diterbitkan ulang oleh admin.
      await update(id, { peran: peranBaru, status: 'draf' });
      setMessage({
        type: 'success',
        text: 'Peran relasi diperbarui. Status dikembalikan ke Draf agar ditinjau sebelum terbit.',
      });
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui peran relasi.',
      });
    }
  };

  const ubahStatus = async (id: number, statusBaru: StatusKonten) => {
    setMessage(null);
    try {
      await update(id, { status: statusBaru });
      setMessage({ type: 'success', text: 'Status relasi berhasil diperbarui.' });
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memperbarui status relasi.',
      });
    }
  };

  const hapus = async (relasi: RelasiGejalaPenyakit) => {
    if (!window.confirm(`Yakin ingin menghapus relasi ${relasi.gejala_kode} → ${relasi.penyakit_kode}?`)) {
      return;
    }
    setMessage(null);
    try {
      await remove(relasi.id);
      setMessage({
        type: 'success',
        text: `Relasi ${relasi.gejala_kode} → ${relasi.penyakit_kode} berhasil dihapus.`,
      });
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus relasi gejala-penyakit.',
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat relasi penyakit dan gejala.
      </div>
    );
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-8 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:px-5 max-[560px]:py-6">
        <h1 className="m-0 text-[21px] font-bold leading-snug text-[#24466e]">
          Relasi Penyakit &amp; Gejala
        </h1>
        <p className="mt-2 mb-0 max-w-[860px] text-sm leading-relaxed text-[#5a7592]">
          Relasi disimpan di tabel <code>gejala_penyakit</code>. Setiap baris menghubungkan satu
          gejala ke satu penyakit dengan peran <b>pemicu</b> atau <b>pendukung</b>. Bobot mengikuti
          keputusan 10.1: pemicu = 1 dan pendukung = 0,5. Nilai MB/MD tidak diisi. Relasi berstatus{' '}
          <b>terbit</b> dipakai halaman skrining untuk penyakit yang dipetakan ke kelompok A–E
          (P01–P05); relasi draf/tinjauan belum dipakai. Mengubah peran otomatis mengembalikan
          status relasi ke <b>draf</b> agar ditinjau ulang.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-xl border border-[#e4ebf2] bg-[#f8fafc] p-4">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">Penyakit</p>
            <p className="m-0 mt-1 text-2xl font-bold text-[#203f66]">{penyakitList.length}</p>
          </div>
          <div className="rounded-xl border border-[#e4ebf2] bg-[#f8fafc] p-4">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">Gejala</p>
            <p className="m-0 mt-1 text-2xl font-bold text-[#203f66]">{gejalaList.length}</p>
          </div>
          <div className="rounded-xl border border-[#e4ebf2] bg-[#f8fafc] p-4">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">Relasi</p>
            <p className="m-0 mt-1 text-2xl font-bold text-[#203f66]">{relasiList.length}</p>
            <p className="m-0 mt-1 text-xs text-[#7c93ab]">
              {jumlahPemicu} pemicu · {jumlahPendukung} pendukung
            </p>
          </div>
          <div className="rounded-xl border border-[#e4ebf2] bg-[#f8fafc] p-4">
            <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider text-[#7c93ab]">Gejala belum terhubung</p>
            <p className="m-0 mt-1 text-2xl font-bold text-[#203f66]">{gejalaTanpaRelasi.length}</p>
          </div>
        </div>
      </section>

      {gejalaTanpaRelasi.length > 0 && (
        <div className="mb-6 rounded-xl border border-[#e8d59a] bg-[#fff6dd] p-4 text-sm text-[#7a5b13]">
          <b>Perhatian.</b> Ada {gejalaTanpaRelasi.length} gejala yang belum terhubung ke penyakit
          mana pun: <span className="break-words">{gejalaTanpaRelasi.map((item) => item.kode).join(', ')}</span>. Gejala tanpa relasi
          tidak akan dinilai mesin skrining.
        </div>
      )}

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">Tambah Relasi</h2>
        <p className="mt-1 mb-0 text-sm text-[#5a7592]">
          Pilih penyakit, gejala, dan peran. Satu gejala hanya boleh dihubungkan satu kali ke
          penyakit yang sama.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.4fr_0.8fr_0.8fr_auto] lg:items-end">
          <label className="grid min-w-0 gap-2 text-sm font-bold text-[#24466e]">
            Penyakit
            <select
              className={inputClass}
              value={penyakitKode}
              onChange={(event) => {
                setPenyakitKode(event.target.value);
                setGejalaKode('');
              }}
            >
              <option value="">Pilih penyakit</option>
              {penyakitList.map((item) => (
                <option key={item.kode} value={item.kode}>
                  {item.kode} — {item.nama_id ?? item.kode}
                </option>
              ))}
            </select>
          </label>

          <label className="grid min-w-0 gap-2 text-sm font-bold text-[#24466e]">
            Gejala
            <select
              className={inputClass}
              value={gejalaKode}
              onChange={(event) => setGejalaKode(event.target.value)}
              disabled={!penyakitKode || gejalaTersedia.length === 0}
            >
              <option value="">
                {gejalaTersedia.length === 0
                  ? 'Semua gejala sudah terhubung'
                  : 'Pilih gejala'}
              </option>
              {gejalaPerKelompok.map(([kelompokKode, daftar]) => {
                const tersedia = daftar.filter((item) =>
                  gejalaTersedia.some((calon) => calon.kode === item.kode),
                );
                if (tersedia.length === 0) return null;
                const namaKelompok = tersedia[0]?.kelompok?.nama_id ?? `Kelompok ${kelompokKode}`;
                return (
                  <optgroup key={kelompokKode} label={`${kelompokKode} — ${namaKelompok}`}>
                    {tersedia.map((item) => (
                      <option key={item.kode} value={item.kode}>
                        {item.kode} — {item.nama_id}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </label>

          <label className="grid min-w-0 gap-2 text-sm font-bold text-[#24466e]">
            Peran
            <select
              className={inputClass}
              value={peran}
              onChange={(event) => setPeran(event.target.value as PeranRelasi)}
            >
              {PERAN_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <label className="grid min-w-0 gap-2 text-sm font-bold text-[#24466e]">
            Status
            <select
              className={inputClass}
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusKonten)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <button
            className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#315b8a] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 lg:col-span-1"
            type="button"
            onClick={() => void tambah()}
            disabled={!penyakitKode || !gejalaKode}
          >
            Tambah
          </button>
        </div>
      </section>

      <section className="grid gap-4">
        {penyakitList.map((penyakit) => {
          const relasiPenyakit = relasiList.filter(
            (relasi) => relasi.penyakit_kode === penyakit.kode,
          );
          const pemicu = relasiPenyakit.filter((relasi) => relasi.peran === 'pemicu');
          const pendukung = relasiPenyakit.filter((relasi) => relasi.peran === 'pendukung');

          return (
            <article
              className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:p-4"
              key={penyakit.kode}
            >
              <header className="flex flex-col gap-3 border-b border-[#eef3f8] pb-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#203f66] px-2.5 py-1 text-xs font-extrabold text-white">
                      {penyakit.kode}
                    </span>
                    <h2 className="m-0 text-lg font-bold leading-snug text-[#24466e]">
                      {penyakit.nama_id ?? penyakit.kode}
                    </h2>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusClass(penyakit.status)}`}>
                      {penyakit.status}
                    </span>
                    {!petaPenyakitKelompok.penyakitKeKelompok[penyakit.kode] && (
                      <span className="rounded-full border border-[#e8d59a] bg-[#fff6dd] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#7a5b13]">
                        tidak dipetakan ke kelompok
                      </span>
                    )}
                  </div>
                  <p className="mt-2 mb-0 text-sm leading-relaxed text-[#5a7592]">
                    {penyakit.deskripsi_id ?? 'Belum ada deskripsi penyakit.'}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[#5a7592] sm:block sm:text-right">
                  <p className="m-0 font-bold text-[#203f66]">{relasiPenyakit.length} gejala</p>
                  <p className="m-0 text-xs sm:mt-1">
                    {pemicu.length} pemicu · {pendukung.length} pendukung
                  </p>
                </div>
              </header>

              {relasiPenyakit.length === 0 ? (
                <div className="mt-4 rounded-xl border border-dashed border-[#d6e0e9] bg-[#f8fafc] p-4 text-sm text-[#7c93ab]">
                  Belum ada relasi gejala untuk penyakit ini. Tambahkan lewat form di atas.
                </div>
              ) : (
                <div className="mt-4 grid gap-3 lg:grid-cols-2">
                  <div className="rounded-xl border border-[#eef3f8] bg-[#fbfcfe] p-3">
                    <h3 className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wider text-[#2d6a3e]">
                      Pemicu ({pemicu.length})
                    </h3>
                    {pemicu.length === 0 ? (
                      <p className="m-0 text-sm text-[#7c93ab]">Belum ada gejala pemicu.</p>
                    ) : (
                      <ul className="m-0 grid list-none gap-2 p-0">
                        {pemicu.map((relasi) => (
                          <RelasiItem
                            key={relasi.id}
                            relasi={relasi}
                            onChangePeran={(id, peranBaru) => void ubahPeran(id, peranBaru)}
                            onChangeStatus={(id, statusBaru) => void ubahStatus(id, statusBaru)}
                            onDelete={(item) => void hapus(item)}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-xl border border-[#eef3f8] bg-[#fbfcfe] p-3">
                    <h3 className="m-0 mb-2 text-xs font-extrabold uppercase tracking-wider text-[#7a5b13]">
                      Pendukung ({pendukung.length})
                    </h3>
                    {pendukung.length === 0 ? (
                      <p className="m-0 text-sm text-[#7c93ab]">Belum ada gejala pendukung.</p>
                    ) : (
                      <ul className="m-0 grid list-none gap-2 p-0">
                        {pendukung.map((relasi) => (
                          <RelasiItem
                            key={relasi.id}
                            relasi={relasi}
                            onChangePeran={(id, peranBaru) => void ubahPeran(id, peranBaru)}
                            onChangeStatus={(id, statusBaru) => void ubahStatus(id, statusBaru)}
                            onDelete={(item) => void hapus(item)}
                          />
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </>
  );
}
