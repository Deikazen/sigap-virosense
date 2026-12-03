import { useEffect, useMemo, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { getAll as getAllGejala } from '../../services/gejalaService';
import {
  getRingkasan,
  tanggalUtc,
  type RingkasanStatistik,
} from '../../services/statistikService';
import type { GejalaTerkelompok } from '../../types/database';

const HARI = 14;
const KATEGORI = ['A', 'B', 'C', 'D', 'E'] as const;

const KATEGORI_LABEL: Record<(typeof KATEGORI)[number], string> = {
  A: 'Risiko paparan HIV',
  B: 'Indikasi terkait HIV',
  C: 'Indikasi HIV tahap lanjut',
  D: 'Indikasi herpes genital',
  E: 'Indikasi kutil kelamin / HPV',
};

const labelTanggal = (key: string) => {
  const [, bulan, hari] = key.split('-');
  return `${hari}/${bulan}`;
};

/** Angka di bawah 5 disembunyikan sesuai aturan dashboard (ambang privasi). */
const angka = (value: number) =>
  value < 5 ? '<5' : value.toLocaleString('id-ID');

const persen = (value: number, total: number) => {
  if (value < 5 || total < 5) return '—';
  return `${((value / total) * 100).toFixed(1)}%`;
};

function StatCard({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  tone: 'navy' | 'gold' | 'slate';
}) {
  const styles =
    tone === 'gold'
      ? 'from-[#d6aa1c] to-[#c19512] text-[#20304a]'
      : tone === 'slate'
        ? 'from-[#5b7795] to-[#456180] text-white'
        : 'from-[#203f66] to-[#2d5580] text-white';

  return (
    <article className={`rounded-2xl bg-gradient-to-br p-5 shadow-[0_8px_24px_rgba(35,68,105,0.12)] ${styles}`}>
      <p className="m-0 text-[11px] font-extrabold uppercase tracking-wider opacity-80">{label}</p>
      <p className="m-0 mt-2 text-[34px] font-bold leading-none">{value}</p>
      <p className="m-0 mt-2 text-xs opacity-80">{hint}</p>
    </article>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<RingkasanStatistik | null>(null);
  const [gejalaList, setGejalaList] = useState<GejalaTerkelompok[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [statistik, gejala] = await Promise.all([getRingkasan(HARI), getAllGejala()]);
      setData(statistik);
      setGejalaList(gejala);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat statistik.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const ringkasan = useMemo(() => {
    if (!data) return null;

    const harianMap = new Map(data.harian.map((row) => [row.tanggal, row]));
    const selesai = new Date(`${data.selesai}T00:00:00Z`);
    const days = Array.from({ length: HARI }, (_, index) => {
      const tanggal = new Date(selesai);
      tanggal.setUTCDate(selesai.getUTCDate() - (HARI - 1 - index));
      const key = tanggalUtc(tanggal);
      const row = harianMap.get(key);
      return {
        key,
        label: labelTanggal(key),
        kunjungan: row?.kunjungan ?? 0,
        skrining: row?.skrining ?? 0,
      };
    });

    const totalKunjungan = days.reduce((total, day) => total + day.kunjungan, 0);
    const totalSkrining = days.reduce((total, day) => total + day.skrining, 0);
    const maxHarian = Math.max(1, ...days.flatMap((day) => [day.kunjungan, day.skrining]));

    const hasilPerKategori = KATEGORI.map((kode) => ({
      kode,
      label: KATEGORI_LABEL[kode],
      jumlah: data.hasil
        .filter((row) => row.kategori === kode)
        .reduce((total, row) => total + row.jumlah, 0),
    }));
    const totalHasil = hasilPerKategori.reduce((total, item) => total + item.jumlah, 0);
    const maxHasil = Math.max(1, ...hasilPerKategori.map((item) => item.jumlah));

    const namaGejala = new Map(gejalaList.map((item) => [item.kode, item.nama_id]));
    const gejalaCounter = new Map<string, number>();
    for (const row of data.gejala) {
      gejalaCounter.set(row.gejala_kode, (gejalaCounter.get(row.gejala_kode) ?? 0) + row.jumlah);
    }
    const topGejala = [...gejalaCounter.entries()]
      .map(([kode, jumlah]) => ({ kode, jumlah, nama: namaGejala.get(kode) ?? kode }))
      .sort((a, b) => b.jumlah - a.jumlah)
      .slice(0, 10);
    const totalGejala = data.gejala.reduce((total, row) => total + row.jumlah, 0);
    const maxGejala = Math.max(1, ...topGejala.map((item) => item.jumlah));

    return {
      days,
      totalKunjungan,
      totalSkrining,
      maxHarian,
      hasilPerKategori,
      totalHasil,
      maxHasil,
      topGejala,
      totalGejala,
      maxGejala,
    };
  }, [data, gejalaList]);

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat dashboard.
      </div>
    );
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  if (!ringkasan) {
    return <AdminAlert type="error">Statistik belum tersedia.</AdminAlert>;
  }

  const kosong =
    ringkasan.totalKunjungan === 0 &&
    ringkasan.totalSkrining === 0 &&
    ringkasan.totalHasil === 0 &&
    ringkasan.totalGejala === 0;

  return (
    <>
      <section className="mb-6">
        <p className="m-0 mb-2 text-[#b08014] text-xs font-extrabold tracking-wider">
          RINGKASAN AGREGAT
        </p>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="m-0 text-[#203f66] text-[clamp(26px,3vw,34px)] font-bold leading-tight">
              Dashboard
            </h1>
            <p className="mt-2 mb-0 max-w-[720px] text-sm leading-relaxed text-[#647b96]">
              Hanya angka agregat anonim dari {HARI} hari terakhir. Tidak ada data per pengguna,
              alamat IP, atau kombinasi gejala milik satu orang. Angka di bawah 5 ditampilkan
              sebagai &quot;&lt;5&quot;.
            </p>
          </div>
          <button
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-[#294c75] bg-white px-4 text-sm font-bold text-[#27496f] transition-colors hover:bg-[#edf3f8]"
            type="button"
            onClick={() => void load()}
          >
            Muat ulang
          </button>
        </div>
      </section>

      <div className="mb-6 grid grid-cols-3 gap-4 max-[850px]:grid-cols-1">
        <StatCard
          label="Kunjungan"
          value={angka(ringkasan.totalKunjungan)}
          hint={`Total ${HARI} hari terakhir`}
          tone="navy"
        />
        <StatCard
          label="Skrining"
          value={angka(ringkasan.totalSkrining)}
          hint="Skrining yang diizinkan untuk dicatat"
          tone="gold"
        />
        <StatCard
          label="Pilihan gejala"
          value={angka(ringkasan.totalGejala)}
          hint="Jumlah gejala yang dipilih"
          tone="slate"
        />
      </div>

      {kosong && (
        <AdminAlert type="success">
          Belum ada data statistik. Counter kunjungan terisi saat halaman publik dibuka, sedangkan
          data skrining dan gejala hanya terisi setelah pengguna mencentang izin statistik anonim
          di halaman hasil.
        </AdminAlert>
      )}

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">
            Kunjungan dan skrining per hari
          </h2>
          <div className="flex items-center gap-4 text-xs font-bold text-[#647b96]">
            <span className="flex items-center gap-1.5">
              <i className="block h-2.5 w-2.5 rounded-sm bg-[#203f66]" /> Kunjungan
            </span>
            <span className="flex items-center gap-1.5">
              <i className="block h-2.5 w-2.5 rounded-sm bg-[#d4a51c]" /> Skrining
            </span>
          </div>
        </div>

        <div className="flex h-[190px] items-end gap-1.5 border-b border-[#e4ebf2] pb-0">
          {ringkasan.days.map((day) => (
            <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" key={day.key}>
              <div className="flex h-[150px] w-full items-end justify-center gap-0.5">
                <div
                  className="w-2.5 rounded-t bg-[#203f66] max-[560px]:w-2"
                  style={{ height: `${Math.max((day.kunjungan / ringkasan.maxHarian) * 100, day.kunjungan > 0 ? 3 : 0)}%` }}
                  title={`${day.label}: ${angka(day.kunjungan)} kunjungan`}
                />
                <div
                  className="w-2.5 rounded-t bg-[#d4a51c] max-[560px]:w-2"
                  style={{ height: `${Math.max((day.skrining / ringkasan.maxHarian) * 100, day.skrining > 0 ? 3 : 0)}%` }}
                  title={`${day.label}: ${angka(day.skrining)} skrining`}
                />
              </div>
              <span className="text-[9px] leading-none text-[#7a8fa6]">{day.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 mb-0 text-xs leading-relaxed text-[#7a8fa6]">
          Grafik hanya-baca. Kunjungan dihitung sekali per pemuatan halaman publik; skrining
          dihitung setelah pengguna memberi izin.
        </p>
      </section>

      <div className="grid grid-cols-2 gap-6 max-[850px]:grid-cols-1">
        <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
          <h2 className="m-0 mb-1 text-[19px] font-bold leading-snug text-[#24466e]">
            Persentase hasil per penyakit
          </h2>
          <p className="m-0 mb-5 text-xs leading-relaxed text-[#7a8fa6]">
            Berdasarkan kelompok yang terpicu pada skrining yang diizinkan.
          </p>

          {ringkasan.totalHasil < 5 ? (
            <div className="rounded-xl bg-[#f6f9fc] p-4 text-sm leading-relaxed text-[#647b96]">
              Data belum cukup untuk ditampilkan. Ambang minimum agregat adalah 5.
            </div>
          ) : (
            <div className="grid gap-4">
              {ringkasan.hasilPerKategori.map((item) => (
                <div key={item.kode}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="text-sm font-bold text-[#24466e]">
                      {item.kode} · {item.label}
                    </span>
                    <span className="whitespace-nowrap text-xs font-bold text-[#647b96]">
                      {persen(item.jumlah, ringkasan.totalHasil)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e8eef4]">
                      <div
                        className="h-full rounded-full bg-[#203f66]"
                        style={{ width: `${Math.max((item.jumlah / ringkasan.maxHasil) * 100, item.jumlah > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs font-bold text-[#647b96]">
                      {angka(item.jumlah)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
          <h2 className="m-0 mb-1 text-[19px] font-bold leading-snug text-[#24466e]">
            Gejala paling sering dipilih
          </h2>
          <p className="m-0 mb-5 text-xs leading-relaxed text-[#7a8fa6]">
            Hanya counter kode gejala, bukan kombinasi milik satu pengguna.
          </p>

          {ringkasan.topGejala.length === 0 ? (
            <div className="rounded-xl bg-[#f6f9fc] p-4 text-sm leading-relaxed text-[#647b96]">
              Belum ada data gejala.
            </div>
          ) : (
            <div className="grid gap-3">
              {ringkasan.topGejala.map((item, index) => (
                <div key={item.kode}>
                  <div className="mb-1 flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-sm text-[#345575]">
                      <b className="mr-1.5 text-[#a47d12]">{index + 1}.</b>
                      {item.nama}
                    </span>
                    <span className="whitespace-nowrap text-xs font-bold text-[#647b96]">
                      {angka(item.jumlah)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#e8eef4]">
                    <div
                      className="h-full rounded-full bg-[#d4a51c]"
                      style={{ width: `${Math.max((item.jumlah / ringkasan.maxGejala) * 100, item.jumlah > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <p className="mt-6 mb-0 rounded-xl bg-[#f6f9fc] p-4 text-xs leading-relaxed text-[#647b96]">
        Statistik berasal dari fungsi RPC yang hanya menaikkan counter per tanggal. Server tidak
        menyimpan pilihan gejala per orang, tidak menyimpan jam, dan tidak menyimpan identitas.
      </p>
    </>
  );
}
