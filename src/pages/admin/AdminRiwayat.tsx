import { useEffect, useMemo, useRef, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { getRiwayat } from '../../services/riwayatService';
import type { AksiRiwayat, RiwayatPerubahan } from '../../types/database';

const PAGE_SIZE = 50;

const TABEL_OPTIONS = [
  { value: 'penyakit', label: 'Penyakit' },
  { value: 'rumpun', label: 'Rumpun' },
  { value: 'kelompok_gejala', label: 'Kelompok Gejala' },
  { value: 'gejala', label: 'Gejala' },
  { value: 'gejala_penyakit', label: 'Relasi Gejala-Penyakit' },
  { value: 'rekomendasi_lab', label: 'Rekomendasi Lab' },
  { value: 'pustaka', label: 'Pustaka' },
  { value: 'artikel', label: 'Artikel' },
  { value: 'stadium_hiv', label: 'Stadium HIV' },
  { value: 'faskes', label: 'Faskes' },
  { value: 'kuis', label: 'Kuis' },
] as const;

const AKSI_OPTIONS: Array<{ value: AksiRiwayat; label: string }> = [
  { value: 'INSERT', label: 'INSERT — tambah' },
  { value: 'UPDATE', label: 'UPDATE — ubah' },
  { value: 'DELETE', label: 'DELETE — hapus' },
];

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

function formatWaktu(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatNilai(value: unknown): string {
  if (value === undefined) return '—';
  if (value === null) return 'NULL';
  if (typeof value === 'string') return value.length === 0 ? '(kosong)' : value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

interface BarisDiff {
  field: string;
  lama: unknown;
  baru: unknown;
}

function hitungDiff(item: RiwayatPerubahan): BarisDiff[] {
  const lama = item.data_lama ?? {};
  const baru = item.data_baru ?? {};
  const fields = Array.from(new Set([...Object.keys(lama), ...Object.keys(baru)])).sort();

  return fields
    .map((field) => ({ field, lama: lama[field], baru: baru[field] }))
    .filter((row) => {
      if (item.aksi !== 'UPDATE') return true;
      return JSON.stringify(row.lama) !== JSON.stringify(row.baru);
    });
}

function Nilai({ value }: { value: unknown }) {
  const text = formatNilai(value);
  const kosong = value === undefined || value === null;

  return (
    <pre
      className={`m-0 max-h-56 overflow-auto whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed ${
        kosong ? 'italic text-[#8a9bb0]' : 'text-[#345575]'
      }`}
    >
      {text}
    </pre>
  );
}

function AksiBadge({ aksi }: { aksi: AksiRiwayat }) {
  const style =
    aksi === 'INSERT'
      ? 'bg-[#e8f6ee] text-[#1d6a41]'
      : aksi === 'DELETE'
        ? 'bg-[#fdeceb] text-[#a12c2c]'
        : 'bg-[#fff4d6] text-[#8a6410]';

  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wider ${style}`}>
      {aksi}
    </span>
  );
}

export default function AdminRiwayat() {
  const [rows, setRows] = useState<RiwayatPerubahan[]>([]);
  const [selected, setSelected] = useState<RiwayatPerubahan | null>(null);
  const [tabel, setTabel] = useState('');
  const [aksi, setAksi] = useState<AksiRiwayat | ''>('');
  const [mulai, setMulai] = useState('');
  const [selesai, setSelesai] = useState('');
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  const load = async (reset: boolean) => {
    const id = ++requestId.current;
    if (reset) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }
    setError('');

    try {
      let mulaiIso: string | undefined;
      let selesaiIso: string | undefined;

      if (mulai) {
        const start = new Date(`${mulai}T00:00:00`);
        if (Number.isNaN(start.getTime())) {
          throw new Error('Tanggal mulai tidak valid.');
        }
        mulaiIso = start.toISOString();
      }

      if (selesai) {
        const end = new Date(`${selesai}T00:00:00`);
        if (Number.isNaN(end.getTime())) {
          throw new Error('Tanggal selesai tidak valid.');
        }
        // Batas atas eksklusif: sertakan seluruh hari yang dipilih.
        end.setDate(end.getDate() + 1);
        selesaiIso = end.toISOString();
      }

      if (mulaiIso && selesaiIso && mulaiIso >= selesaiIso) {
        throw new Error('Tanggal mulai harus sebelum tanggal selesai.');
      }

      const currentOffset = reset ? 0 : offset;
      const hasil = await getRiwayat({
        tabel,
        aksi,
        mulai: mulaiIso,
        selesai: selesaiIso,
        limit: PAGE_SIZE,
        offset: currentOffset,
      });

      if (id !== requestId.current) return;

      setRows((previous) => (reset ? hasil : [...previous, ...hasil]));
      setOffset(currentOffset + hasil.length);
      setHasMore(hasil.length === PAGE_SIZE);
      if (reset) {
        setSelected(hasil[0] ?? null);
      }
    } catch (err) {
      if (id !== requestId.current) return;
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat perubahan.');
      if (reset) {
        setRows([]);
        setSelected(null);
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setLoadingMore(false);
      }
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabel, aksi, mulai, selesai]);

  const diff = useMemo(() => (selected ? hitungDiff(selected) : []), [selected]);

  const resetFilter = () => {
    setTabel('');
    setAksi('');
    setMulai('');
    setSelesai('');
  };

  return (
    <>
      <section className="mb-6">
        <p className="m-0 mb-2 text-[#b08014] text-xs font-extrabold tracking-wider">
          JEJAK AUDIT DATA MASTER
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="m-0 text-[#203f66] text-[clamp(26px,3vw,34px)] font-bold leading-tight">
              Riwayat Perubahan
            </h1>
            <p className="mt-2 mb-0 max-w-[720px] text-sm leading-relaxed text-[#647b96]">
              Catatan otomatis setiap penambahan, perubahan, dan penghapusan data master.
              Halaman ini hanya-baca dan tidak bisa mengubah data.
            </p>
          </div>
          <button
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#294c75] bg-white px-4 text-sm font-bold text-[#27496f] transition-colors hover:bg-[#edf3f8]"
            type="button"
            onClick={() => void load(true)}
          >
            Muat ulang
          </button>
        </div>
      </section>

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Tabel
            <select
              className={inputClass}
              value={tabel}
              onChange={(event) => setTabel(event.target.value)}
            >
              <option value="">Semua tabel</option>
              {TABEL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Aksi
            <select
              className={inputClass}
              value={aksi}
              onChange={(event) => setAksi(event.target.value as AksiRiwayat | '')}
            >
              <option value="">Semua aksi</option>
              {AKSI_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Dari tanggal
            <input
              className={inputClass}
              type="date"
              value={mulai}
              onChange={(event) => setMulai(event.target.value)}
            />
          </label>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Sampai tanggal
            <input
              className={inputClass}
              type="date"
              value={selesai}
              onChange={(event) => setSelesai(event.target.value)}
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-xs leading-relaxed text-[#7a8fa6]">
            Filter tanggal memakai waktu lokal perangkat. Tanggal selesai termasuk seluruh hari.
          </p>
          <button
            className="text-sm font-bold text-[#254a73] underline"
            type="button"
            onClick={resetFilter}
          >
            Reset filter
          </button>
        </div>
      </section>

      {error && <AdminAlert type="error">{error}</AdminAlert>}

      <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">
        <section className="min-w-0 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">
              Daftar Riwayat
            </h2>
            <span className="text-xs font-bold text-[#7a8fa6]">
              {rows.length} baris dimuat
            </span>
          </div>

          {loading && rows.length === 0 ? (
            <p className="m-0 rounded-xl bg-[#f6f9fc] p-4 text-sm text-[#647b96]">
              Memuat riwayat perubahan.
            </p>
          ) : rows.length === 0 ? (
            <p className="m-0 rounded-xl bg-[#f6f9fc] p-4 text-sm text-[#647b96]">
              Belum ada riwayat yang cocok dengan filter. Data baru tercatat setelah ada
              penambahan, perubahan, atau penghapusan di menu data master.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-[#345575]">
                <thead>
                  <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                    <th className="py-3 pr-4">Waktu</th>
                    <th className="py-3 pr-4">Tabel</th>
                    <th className="py-3 pr-4">Aksi</th>
                    <th className="py-3 pr-4">Kunci</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => (
                    <tr
                      key={item.id}
                      className={`cursor-pointer border-b border-[#f0f4f8] transition-colors hover:bg-[#f6f9fc] ${
                        selected?.id === item.id ? 'bg-[#eef4fa]' : ''
                      }`}
                      onClick={() => setSelected(item)}
                    >
                      <td className="whitespace-nowrap py-3 pr-4 text-xs">
                        {formatWaktu(item.waktu)}
                      </td>
                      <td className="py-3 pr-4">
                        {TABEL_OPTIONS.find((option) => option.value === item.tabel)?.label ??
                          item.tabel}
                      </td>
                      <td className="py-3 pr-4">
                        <AksiBadge aksi={item.aksi} />
                      </td>
                      <td className="max-w-[180px] truncate py-3 pr-4 font-mono text-xs">
                        {item.kunci || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {hasMore && (
            <div className="mt-4 text-center">
              <button
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#294c75] bg-white px-4 text-sm font-bold text-[#27496f] transition-colors hover:bg-[#edf3f8] disabled:cursor-not-allowed disabled:opacity-60"
                type="button"
                disabled={loadingMore}
                onClick={() => void load(false)}
              >
                {loadingMore ? 'Memuat…' : 'Muat lebih banyak'}
              </button>
            </div>
          )}
        </section>

        <section className="min-w-0 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)] xl:sticky xl:top-6 xl:self-start">
          <h2 className="m-0 mb-1 text-[19px] font-bold leading-snug text-[#24466e]">
            Detail Perubahan
          </h2>

          {!selected ? (
            <p className="mt-3 mb-0 rounded-xl bg-[#f6f9fc] p-4 text-sm text-[#647b96]">
              Pilih satu baris riwayat untuk melihat data lama dan data baru.
            </p>
          ) : (
            <>
              <p className="mt-1 mb-4 text-xs leading-relaxed text-[#7a8fa6]">
                {formatWaktu(selected.waktu)} ·{' '}
                {TABEL_OPTIONS.find((option) => option.value === selected.tabel)?.label ??
                  selected.tabel}{' '}
                · <span className="font-mono">{selected.kunci || '—'}</span>
              </p>

              <div className="mb-4 flex flex-wrap items-center gap-2">
                <AksiBadge aksi={selected.aksi} />
                <span className="text-xs text-[#647b96]">
                  {selected.aksi === 'INSERT'
                    ? 'Data baru ditambahkan'
                    : selected.aksi === 'DELETE'
                      ? 'Data dihapus'
                      : `${diff.length} field berubah`}
                </span>
              </div>

              <dl className="mb-4 grid gap-2 rounded-xl bg-[#f8fafc] p-3 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="font-bold text-[#647b96]">Oleh</dt>
                  <dd className="m-0 break-all text-right font-mono text-[#345575]">
                    {selected.oleh ?? '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="font-bold text-[#647b96]">Waktu</dt>
                  <dd className="m-0 text-right text-[#345575]">
                    {formatWaktu(selected.waktu)}
                  </dd>
                </div>
              </dl>

              {diff.length === 0 ? (
                <p className="m-0 rounded-xl bg-[#f6f9fc] p-4 text-sm text-[#647b96]">
                  Tidak ada perubahan nilai yang tercatat.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full table-fixed text-left text-sm text-[#345575]">
                    <thead>
                      <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                        <th className="w-[26%] py-2 pr-3">Field</th>
                        <th className="w-[37%] py-2 pr-3">Sebelum</th>
                        <th className="w-[37%] py-2">Sesudah</th>
                      </tr>
                    </thead>
                    <tbody>
                      {diff.map((row) => (
                        <tr key={row.field} className="border-b border-[#f0f4f8] align-top">
                          <td className="break-words py-2.5 pr-3 font-mono text-[11px] font-bold text-[#203f66]">
                            {row.field}
                          </td>
                          <td className="py-2.5 pr-3">
                            <Nilai value={row.lama} />
                          </td>
                          <td className="py-2.5">
                            <Nilai value={row.baru} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      <p className="mt-6 mb-0 rounded-xl bg-[#f6f9fc] p-4 text-xs leading-relaxed text-[#647b96]">
        Riwayat diisi trigger database setiap ada INSERT, UPDATE, atau DELETE. Halaman ini
        tidak menyediakan tombol ubah/hapus. Nilai ditampilkan apa adanya dari kolom JSON
        <span className="font-mono"> data_lama </span>dan
        <span className="font-mono"> data_baru</span>.
      </p>
    </>
  );
}
