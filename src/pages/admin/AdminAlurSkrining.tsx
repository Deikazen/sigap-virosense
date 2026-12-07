import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import AdminGejala from './AdminGejala';
import { getAll as getKelompokAll } from '../../services/kelompokGejalaService';
import { getAll as getRumpunAll } from '../../services/rumpunService';
import {
  createAlur,
  createKhusus,
  createPembeda,
  createPilihan,
  createWaktu,
  getAllAlur,
  getAllKhusus,
  getAllPembeda,
  getAllPilihan,
  getAllWaktu,
  removeAlur,
  removeKhusus,
  removePembeda,
  removePilihan,
  removeWaktu,
  ubahStatusAlur,
  ubahStatusKhusus,
  ubahStatusPembeda,
  ubahStatusPilihan,
  ubahStatusWaktu,
  updateAlur,
  updateKhusus,
  updatePembeda,
  updatePilihan,
  updateWaktu,
  type DataAlurPilihan,
  type DataAlurSkrining,
  type DataOpsiWaktu,
  type DataPembedaKelompok,
  type DataPembedaKhusus,
} from '../../services/alurSkriningService';
import type {
  AlurPilihan,
  AlurSkrining,
  KelompokGejala,
  OpsiWaktuPaparan,
  PembedaKelompok,
  PembedaKhusus,
  Rumpun,
  StatusKonten,
} from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

const textareaClass =
  'min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]';

const tombolUtama =
  'inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors';

const tombolSekunder =
  'inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#b9c9d9] font-bold text-[15px] text-[#24466e] bg-white hover:bg-[#f3f7fb] cursor-pointer transition-colors';

const tabClass = (aktif: boolean) =>
  `min-h-[44px] px-4 rounded-lg border font-bold text-sm cursor-pointer transition-colors ${
    aktif
      ? 'border-[#294c75] bg-[#203f66] text-white'
      : 'border-[#dce5ee] bg-white text-[#24466e] hover:bg-[#f3f7fb]'
  }`;

const toggleNilai = (daftar: string[], nilai: string): string[] =>
  daftar.includes(nilai)
    ? daftar.filter((item) => item !== nilai)
    : [...daftar, nilai];

type Tab = 'alur' | 'pilihan' | 'pembeda' | 'khusus' | 'gejala' | 'waktu';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'alur', label: 'Langkah 1 — Gejala Umum' },
  { id: 'pilihan', label: 'Langkah 2 — Gejala Khas (Pilihan)' },
  { id: 'khusus', label: 'Opsi Khusus' },
  { id: 'pembeda', label: 'Teks Pembeda (cadangan)' },
  { id: 'gejala', label: 'Langkah 2 & 3 — Gejala & Riwayat' },
  { id: 'waktu', label: 'Langkah 3 — Waktu Paparan' },
];

export default function AdminAlurSkrining() {
  const [tab, setTab] = useState<Tab>('alur');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [alur, setAlur] = useState<AlurSkrining[]>([]);
  const [pilihan, setPilihan] = useState<AlurPilihan[]>([]);
  const [pembeda, setPembeda] = useState<PembedaKelompok[]>([]);
  const [khusus, setKhusus] = useState<PembedaKhusus[]>([]);
  const [waktu, setWaktu] = useState<OpsiWaktuPaparan[]>([]);
  const [kelompok, setKelompok] = useState<KelompokGejala[]>([]);
  const [rumpun, setRumpun] = useState<Rumpun[]>([]);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [
        hasilAlur,
        hasilPilihan,
        hasilPembeda,
        hasilKhusus,
        hasilWaktu,
        hasilKelompok,
        hasilRumpun,
      ] = await Promise.all([
        getAllAlur(),
        // Opsional: bila migrasi 012 belum dijalankan, halaman tetap
        // bisa dipakai untuk tab lain.
        getAllPilihan().catch(() => [] as AlurPilihan[]),
        getAllPembeda(),
        getAllKhusus(),
        getAllWaktu(),
        getKelompokAll(),
        getRumpunAll(),
      ]);
      setAlur(hasilAlur);
      setPilihan(hasilPilihan);
      setPembeda(hasilPembeda);
      setKhusus(hasilKhusus);
      setWaktu(hasilWaktu);
      setKelompok(hasilKelompok);
      setRumpun(hasilRumpun);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat konten alur skrining.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat konten alur skrining.
      </div>
    );
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          Alur Skrining Bertahap
        </h2>
        <p className="m-0 mb-4 text-sm leading-relaxed text-[#5a7592]">
          Konten di halaman Skrining Awal, mengikuti tiga tahap pengguna: gejala umum, gejala khas
          (pilihan lalu centang gejala), kemudian riwayat perilaku. Opsi khusus, teks pembeda, dan
          waktu paparan juga diatur di sini. Hanya data berstatus <strong>terbit</strong> yang
          tampil untuk pengguna. Perubahan yang memengaruhi hasil skrining wajib melalui draf,
          tinjauan medis, lalu terbit.
        </p>
        <div className="flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={tabClass(tab === item.id)}
              onClick={() => {
                setTab(item.id);
                setMessage(null);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {tab === 'alur' && (
        <AlurTab
          data={alur}
          kelompok={kelompok}
          onReload={load}
          setMessage={setMessage}
        />
      )}
      {tab === 'pilihan' && (
        <PilihanTab
          data={pilihan}
          alur={alur}
          kelompok={kelompok}
          khusus={khusus}
          onReload={load}
          setMessage={setMessage}
        />
      )}
      {tab === 'pembeda' && (
        <PembedaTab
          data={pembeda}
          kelompok={kelompok}
          onReload={load}
          setMessage={setMessage}
        />
      )}
      {tab === 'khusus' && (
        <KhususTab
          data={khusus}
          rumpun={rumpun}
          onReload={load}
          setMessage={setMessage}
        />
      )}
      {tab === 'gejala' && (
        <>
          <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6 mb-6">
            <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
              Langkah 2 & 3 — Gejala dan Riwayat Perilaku
            </h2>
            <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
              Daftar gejala khas dan riwayat perilaku. Pilih <strong>Jenis = Riwayat paparan</strong>{' '}
              agar item tampil di tahap 3; pilihan <strong>Jenis = Gejala</strong> tampil di tahap 2.
              Hanya item <strong>terbit</strong> yang tampil ke pengguna. Waktu paparan diatur di tab
              Langkah 3. CRUD di bawah sama dengan menu Gejala.
            </p>
          </section>
          <AdminGejala />
        </>
      )}
      {tab === 'waktu' && (
        <WaktuTab data={waktu} onReload={load} setMessage={setMessage} />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Keluhan utama                                                       */
/* ------------------------------------------------------------------ */

function AlurTab({
  data,
  kelompok,
  onReload,
  setMessage,
}: {
  data: AlurSkrining[];
  kelompok: KelompokGejala[];
  onReload: () => Promise<void>;
  setMessage: (value: { type: 'success' | 'error'; text: string } | null) => void;
}) {
  const [editingKode, setEditingKode] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [labelId, setLabelId] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [kandidat, setKandidat] = useState<string[]>([]);
  const [tampilWaktu, setTampilWaktu] = useState(true);
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  // Hanya kode kelompok yang benar-benar ada yang boleh disimpan. Kandidat
  // asing (mis. sisa kode lama) membuat pilihan disaring diam-diam oleh
  // `opsiAwalTersedia` di halaman pengguna sehingga terlihat "tidak berubah".
  const kodeKelompokValid = new Set(kelompok.map((item) => item.kode));
  const kandidatTidakDikenal = kandidat.filter(
    (item) => !kodeKelompokValid.has(item),
  );

  const resetForm = () => {
    setEditingKode(null);
    setKode('');
    setLabelId('');
    setLabelEn('');
    setKandidat([]);
    setTampilWaktu(true);
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setMessage(null);
    try {
      const kodeValue = kode.trim().toLowerCase();
      if (!kodeValue || !labelId.trim()) {
        throw new Error('Kode dan label Indonesia wajib diisi.');
      }
      if (!/^[a-z0-9_]+$/.test(kodeValue)) {
        throw new Error('Kode hanya boleh berisi huruf kecil, angka, atau garis bawah (contoh: paparan).');
      }
      if (kandidat.length === 0) {
        throw new Error('Pilih sedikitnya satu kelompok gejala sebagai kandidat.');
      }
      if (kandidatTidakDikenal.length > 0) {
        throw new Error(
          `Kandidat kelompok ${kandidatTidakDikenal.join(', ')} tidak ada di data kelompok gejala. Pilih kelompok yang tersedia lalu simpan.`,
        );
      }
      const payload: DataAlurSkrining = {
        kode: kodeValue,
        label_id: labelId.trim(),
        label_en: labelEn.trim() || null,
        kandidat_kelompok: kandidat,
        tampilkan_waktu_paparan: tampilWaktu,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingKode) {
        await updateAlur(editingKode, payload);
        setMessage({
          type: 'success',
          text: `Keluhan utama ${kodeValue} berhasil diperbarui.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      } else {
        if (data.some((item) => item.kode === kodeValue)) {
          throw new Error(`Keluhan utama dengan kode ${kodeValue} sudah ada. Gunakan tombol Ubah.`);
        }
        await createAlur(payload);
        setMessage({
          type: 'success',
          text: `Keluhan utama ${kodeValue} berhasil ditambahkan.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan keluhan utama.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus keluhan utama ${kodeValue}?`)) return;
    setMessage(null);
    try {
      await removeAlur(kodeValue);
      if (editingKode === kodeValue) resetForm();
      setMessage({ type: 'success', text: `Keluhan utama ${kodeValue} berhasil dihapus.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus keluhan utama.' });
    }
  };

  const onTerbitkan = async (kodeValue: string) => {
    setMessage(null);
    try {
      await ubahStatusAlur(kodeValue, 'terbit');
      setMessage({ type: 'success', text: `Keluhan utama ${kodeValue} berhasil diterbitkan.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan keluhan utama.' });
    }
  };

  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingKode ? `Ubah Keluhan Utama ${editingKode}` : 'Tambah Keluhan Utama'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Pilihan pada langkah pertama skrining. Kandidat kelompok menjadi pool awal; pilihan di tab
          Langkah 2 mempersempitnya dan menentukan gejala yang ditanyakan berikutnya. Centang
          "tampilkan waktu paparan" hanya untuk keluhan yang berkaitan dengan HIV. Pilihan hanya
          tampil ke pengguna bila statusnya <strong>terbit</strong> dan sedikitnya satu kandidat
          kelompoknya ada di data kelompok gejala.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                placeholder="paparan"
                disabled={Boolean(editingKode)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Label ID
            <input className={inputClass} value={labelId} onChange={(event) => setLabelId(event.target.value)} placeholder="Pernah melakukan hal yang berisiko tertular" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Label EN (opsional)
            <input className={inputClass} value={labelEn} onChange={(event) => setLabelEn(event.target.value)} placeholder="I had a risky exposure" />
          </label>
          <fieldset className="grid gap-2 border-0 p-0 m-0">
            <legend className="text-sm font-bold text-[#24466e] mb-2">Kandidat kelompok gejala</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {kelompok.map((item) => (
                <label key={item.kode} className="flex items-center gap-2 text-sm text-[#345575]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#254a73]"
                    checked={kandidat.includes(item.kode)}
                    onChange={() => setKandidat((prev) => toggleNilai(prev, item.kode))}
                  />
                  <span>
                    <strong>{item.kode}</strong> — {item.nama_id} ({item.rumpun})
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {kandidatTidakDikenal.length > 0 && (
            <div className="rounded-xl border border-[#f0c9c9] bg-[#fff0ef] p-4 text-sm leading-relaxed text-[#9d3333]">
              Kandidat kelompok <strong>{kandidatTidakDikenal.join(', ')}</strong> tidak ada di
              data kelompok gejala. Pilihan ini tidak akan tampil ke pengguna. Hapus kandidat
              tersebut atau tambahkan kelompoknya lebih dulu.
            </div>
          )}
          <label className="flex items-center gap-2 text-sm font-bold text-[#24466e]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#254a73]"
              checked={tampilWaktu}
              onChange={(event) => setTampilWaktu(event.target.checked)}
            />
            Tampilkan pertanyaan waktu paparan (khusus jalur HIV)
          </label>
          <div className="flex flex-wrap gap-3">
            <button className={tombolUtama} type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {editingKode && (
              <button className={tombolSekunder} type="button" onClick={resetForm}>
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Keluhan Utama</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Label</th>
                <th className="py-3 pr-4">Kandidat</th>
                <th className="py-3 pr-4">Waktu</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Tampil</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={8}>
                    Belum ada keluhan utama. Tambahkan di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.label_id}</td>
                  <td className="py-3 pr-4">
                    {item.kandidat_kelompok.join(', ')}
                    {item.kandidat_kelompok.some((kode) => !kodeKelompokValid.has(kode)) && (
                      <div className="mt-1 text-xs font-bold leading-snug text-[#a12c2c]">
                        Kandidat tidak dikenal — pilihan ini tidak tampil ke pengguna.
                      </div>
                    )}
                  </td>
                  <td className="py-3 pr-4">{item.tampilkan_waktu_paparan ? 'Ya' : 'Tidak'}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4">
                    {item.status === 'terbit' &&
                    item.kandidat_kelompok.some((kode) => kodeKelompokValid.has(kode)) ? (
                      <span className="font-bold text-[#1d6a41]">Ya</span>
                    ) : (
                      <span className="font-bold text-[#a12c2c]">Tidak</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right whitespace-nowrap">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        const valid = item.kandidat_kelompok.filter((kode) =>
                          kodeKelompokValid.has(kode),
                        );
                        const invalid = item.kandidat_kelompok.filter(
                          (kode) => !kodeKelompokValid.has(kode),
                        );
                        setEditingKode(item.kode);
                        setKode(item.kode);
                        setLabelId(item.label_id);
                        setLabelEn(item.label_en ?? '');
                        setKandidat(valid);
                        setTampilWaktu(item.tampilkan_waktu_paparan);
                        setUrutan(String(item.urutan));
                        setStatus(item.status);
                        if (invalid.length > 0) {
                          setMessage({
                            type: 'error',
                            text: `Kandidat ${invalid.join(', ')} tidak ada di data kelompok gejala dan dihapus dari form. Pilih kelompok yang benar lalu simpan.`,
                          });
                        } else {
                          setMessage(null);
                        }
                      }}
                    >
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <>
                        <button className="text-sm font-bold text-[#1d6a41] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.kode)}>
                          Terbitkan
                        </button>{' '}
                      </>
                    )}
                    <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.kode)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pilihan langkah kedua                                               */
/* ------------------------------------------------------------------ */

function PilihanTab({
  data,
  alur,
  kelompok,
  khusus,
  onReload,
  setMessage,
}: {
  data: AlurPilihan[];
  alur: AlurSkrining[];
  kelompok: KelompokGejala[];
  khusus: PembedaKhusus[];
  onReload: () => Promise<void>;
  setMessage: (value: { type: 'success' | 'error'; text: string } | null) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [alurKode, setAlurKode] = useState('');
  const [kode, setKode] = useState('');
  const [labelId, setLabelId] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [kandidat, setKandidat] = useState<string[]>([]);
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const alurAktif = alur.find((item) => item.kode === alurKode) ?? null;
  const kodeKelompokValid = new Set(kelompok.map((item) => item.kode));
  const kandidatTidakDikenal = kandidat.filter(
    (item) => !kodeKelompokValid.has(item),
  );
  const kandidatDiLuarAlur = alurAktif
    ? kandidat.filter((item) => !alurAktif.kandidat_kelompok.includes(item))
    : [];

  const resetForm = () => {
    setEditingId(null);
    setAlurKode('');
    setKode('');
    setLabelId('');
    setLabelEn('');
    setKandidat([]);
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setMessage(null);
    try {
      const kodeValue = kode.trim().toLowerCase();
      if (!alurKode) {
        throw new Error('Pilih keluhan utama (langkah 1) lebih dulu.');
      }
      if (!kodeValue || !labelId.trim()) {
        throw new Error('Kode dan label Indonesia wajib diisi.');
      }
      if (!/^[a-z0-9_]+$/.test(kodeValue)) {
        throw new Error('Kode hanya boleh berisi huruf kecil, angka, atau garis bawah (contoh: lepuh).');
      }
      if (kandidat.length === 0) {
        throw new Error('Pilih sedikitnya satu kelompok gejala sebagai kandidat.');
      }
      if (kandidatTidakDikenal.length > 0) {
        throw new Error(
          `Kandidat kelompok ${kandidatTidakDikenal.join(', ')} tidak ada di data kelompok gejala. Pilih kelompok yang tersedia lalu simpan.`,
        );
      }
      if (kandidatDiLuarAlur.length > 0) {
        throw new Error(
          `Kandidat ${kandidatDiLuarAlur.join(', ')} bukan kandidat keluhan utama ${alurKode}. Samakan dengan kandidat di tab Langkah 1 atau pilih kelompok lain.`,
        );
      }
      if (khusus.some((item) => item.kode === kodeValue)) {
        throw new Error(`Kode ${kodeValue} sudah dipakai opsi khusus. Gunakan kode lain.`);
      }
      const payload: DataAlurPilihan = {
        alur_kode: alurKode,
        kode: kodeValue,
        label_id: labelId.trim(),
        label_en: labelEn.trim() || null,
        kandidat_kelompok: kandidat,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingId !== null) {
        await updatePilihan(editingId, payload);
        setMessage({
          type: 'success',
          text: `Pilihan ${kodeValue} berhasil diperbarui.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      } else {
        if (
          data.some(
            (item) => item.alur_kode === alurKode && item.kode === kodeValue,
          )
        ) {
          throw new Error(
            `Pilihan dengan kode ${kodeValue} sudah ada untuk keluhan utama ini. Gunakan tombol Ubah.`,
          );
        }
        await createPilihan(payload);
        setMessage({
          type: 'success',
          text: `Pilihan ${kodeValue} berhasil ditambahkan.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan pilihan langkah kedua.' });
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus pilihan ini?')) return;
    setMessage(null);
    try {
      await removePilihan(id);
      if (editingId === id) resetForm();
      setMessage({ type: 'success', text: 'Pilihan berhasil dihapus.' });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus pilihan.' });
    }
  };

  const onTerbitkan = async (id: number) => {
    setMessage(null);
    try {
      await ubahStatusPilihan(id, 'terbit');
      setMessage({ type: 'success', text: 'Pilihan berhasil diterbitkan.' });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan pilihan.' });
    }
  };

  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingId !== null ? `Ubah Pilihan ${kode}` : 'Tambah Pilihan Langkah 2'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Pilihan yang muncul setelah pengguna memilih salah satu keluhan utama. Setiap pilihan
          dapat menunjuk satu atau beberapa kelompok gejala. Kelompok harus termasuk kandidat
          keluhan utama yang dipilih. Pilihan hanya tampil ke pengguna bila statusnya{' '}
          <strong>terbit</strong>.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Keluhan utama (langkah 1)
              <select
                className={inputClass}
                value={alurKode}
                onChange={(event) => {
                  setAlurKode(event.target.value);
                  setKandidat([]);
                }}
                disabled={editingId !== null}
              >
                <option value="">Pilih keluhan utama</option>
                {alur.map((item) => (
                  <option key={item.kode} value={item.kode}>
                    {item.kode} — {item.label_id}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                placeholder="lepuh"
                disabled={editingId !== null}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Label ID
              <input className={inputClass} value={labelId} onChange={(event) => setLabelId(event.target.value)} placeholder="Ada lepuh atau luka nyeri di kelamin/dubur" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Label EN (opsional)
              <input className={inputClass} value={labelEn} onChange={(event) => setLabelEn(event.target.value)} placeholder="Painful blisters or sores in the genital/anal area" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e] sm:max-w-[320px]">
            Status
            <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <fieldset className="grid gap-2 border-0 p-0 m-0">
            <legend className="text-sm font-bold text-[#24466e] mb-2">Kandidat kelompok gejala</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {kelompok.map((item) => (
                <label key={item.kode} className="flex items-center gap-2 text-sm text-[#345575]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#254a73]"
                    checked={kandidat.includes(item.kode)}
                    onChange={() => setKandidat((prev) => toggleNilai(prev, item.kode))}
                  />
                  <span>
                    <strong>{item.kode}</strong> — {item.nama_id} ({item.rumpun})
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {alurAktif && (
            <p className="m-0 text-xs leading-relaxed text-[#7c93ab]">
              Kandidat keluhan utama {alurAktif.kode}: {alurAktif.kandidat_kelompok.join(', ') || 'belum dipilih'}.
            </p>
          )}
          {kandidatTidakDikenal.length > 0 && (
            <div className="rounded-xl border border-[#f0c9c9] bg-[#fff0ef] p-4 text-sm leading-relaxed text-[#9d3333]">
              Kandidat kelompok <strong>{kandidatTidakDikenal.join(', ')}</strong> tidak ada di
              data kelompok gejala. Pilihan ini tidak akan tampil ke pengguna.
            </div>
          )}
          {kandidatDiLuarAlur.length > 0 && (
            <div className="rounded-xl border border-[#f0c9c9] bg-[#fff0ef] p-4 text-sm leading-relaxed text-[#9d3333]">
              Kandidat <strong>{kandidatDiLuarAlur.join(', ')}</strong> bukan kandidat keluhan
              utama {alurKode}. Tambahkan kelompok itu di tab Langkah 1 atau hapus dari pilihan ini.
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <button className={tombolUtama} type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {editingId !== null && (
              <button className={tombolSekunder} type="button" onClick={resetForm}>
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Pilihan Langkah 2</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Keluhan utama</th>
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Label</th>
                <th className="py-3 pr-4">Kandidat</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Tampil</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={8}>
                    Belum ada pilihan langkah kedua. Tambahkan di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => {
                const alurItem = alur.find((entry) => entry.kode === item.alur_kode);
                const kandidatAsing = item.kandidat_kelompok.filter(
                  (kode) => !kodeKelompokValid.has(kode),
                );
                const kandidatLuarAlur = alurItem
                  ? item.kandidat_kelompok.filter(
                      (kode) => !alurItem.kandidat_kelompok.includes(kode),
                    )
                  : [];
                return (
                  <tr key={item.id} className="border-b border-[#f0f4f8]">
                    <td className="py-3 pr-4">
                      <span className="font-bold text-[#203f66]">{item.alur_kode}</span>
                      <span className="block text-xs text-[#7c93ab]">{alurItem?.label_id ?? 'Keluhan utama tidak ditemukan'}</span>
                    </td>
                    <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                    <td className="py-3 pr-4">{item.label_id}</td>
                    <td className="py-3 pr-4">
                      {item.kandidat_kelompok.join(', ')}
                      {kandidatAsing.length > 0 && (
                        <div className="mt-1 text-xs font-bold leading-snug text-[#a12c2c]">
                          Kandidat tidak dikenal — pilihan ini tidak tampil ke pengguna.
                        </div>
                      )}
                      {kandidatLuarAlur.length > 0 && (
                        <div className="mt-1 text-xs font-bold leading-snug text-[#a12c2c]">
                          Di luar kandidat keluhan utama: {kandidatLuarAlur.join(', ')}.
                        </div>
                      )}
                    </td>
                    <td className="py-3 pr-4">{item.urutan}</td>
                    <td className="py-3 pr-4">{item.status}</td>
                    <td className="py-3 pr-4">
                      {item.status === 'terbit' &&
                      item.kandidat_kelompok.some((kode) => kodeKelompokValid.has(kode)) ? (
                        <span className="font-bold text-[#1d6a41]">Ya</span>
                      ) : (
                        <span className="font-bold text-[#a12c2c]">Tidak</span>
                      )}
                    </td>
                    <td className="py-3 pr-4 text-right whitespace-nowrap">
                      <button
                        className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                        type="button"
                        onClick={() => {
                          setEditingId(item.id);
                          setAlurKode(item.alur_kode);
                          setKode(item.kode);
                          setLabelId(item.label_id);
                          setLabelEn(item.label_en ?? '');
                          setKandidat([...item.kandidat_kelompok]);
                          setUrutan(String(item.urutan));
                          setStatus(item.status);
                          setMessage(null);
                        }}
                      >
                        Ubah
                      </button>{' '}
                      {item.status !== 'terbit' && (
                        <>
                          <button className="text-sm font-bold text-[#1d6a41] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.id)}>
                            Terbitkan
                          </button>{' '}
                        </>
                      )}
                      <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.id)}>
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pembeda per kelompok                                                */
/* ------------------------------------------------------------------ */

function PembedaTab({
  data,
  kelompok,
  onReload,
  setMessage,
}: {
  data: PembedaKelompok[];
  kelompok: KelompokGejala[];
  onReload: () => Promise<void>;
  setMessage: (value: { type: 'success' | 'error'; text: string } | null) => void;
}) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [kelompokKode, setKelompokKode] = useState('');
  const [deskripsiId, setDeskripsiId] = useState('');
  const [deskripsiEn, setDeskripsiEn] = useState('');
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const resetForm = () => {
    setEditingId(null);
    setKelompokKode('');
    setDeskripsiId('');
    setDeskripsiEn('');
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setMessage(null);
    try {
      if (!kelompokKode || !deskripsiId.trim()) {
        throw new Error('Kelompok dan deskripsi Indonesia wajib diisi.');
      }
      const payload: DataPembedaKelompok = {
        kelompok_kode: kelompokKode,
        deskripsi_id: deskripsiId.trim(),
        deskripsi_en: deskripsiEn.trim() || null,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingId !== null) {
        await updatePembeda(editingId, payload);
        setMessage({ type: 'success', text: 'Pertanyaan pembeda berhasil diperbarui.' });
      } else {
        if (data.some((item) => item.kelompok_kode === kelompokKode)) {
          throw new Error(`Kelompok ${kelompokKode} sudah punya pertanyaan pembeda. Gunakan tombol Ubah.`);
        }
        await createPembeda(payload);
        setMessage({ type: 'success', text: 'Pertanyaan pembeda berhasil ditambahkan.' });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan pertanyaan pembeda.' });
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm('Yakin ingin menghapus pertanyaan pembeda ini?')) return;
    setMessage(null);
    try {
      await removePembeda(id);
      if (editingId === id) resetForm();
      setMessage({ type: 'success', text: 'Pertanyaan pembeda berhasil dihapus.' });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus pertanyaan pembeda.' });
    }
  };

  const onTerbitkan = async (id: number) => {
    setMessage(null);
    try {
      await ubahStatusPembeda(id, 'terbit');
      setMessage({ type: 'success', text: 'Pertanyaan pembeda berhasil diterbitkan.' });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan pertanyaan pembeda.' });
    }
  };

  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingId !== null ? 'Ubah Pertanyaan Pembeda' : 'Tambah Pertanyaan Pembeda'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Teks cadangan per kelompok gejala. Tab <strong>Langkah 2 — Pilihan</strong> adalah tempat
          utama mengatur pilihan yang tampil ke pengguna; teks di sini hanya dipakai bila keluhan
          utama belum punya pilihan terbit.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kelompok
              <select
                className={inputClass}
                value={kelompokKode}
                onChange={(event) => setKelompokKode(event.target.value)}
                disabled={editingId !== null}
              >
                <option value="">Pilih kelompok</option>
                {kelompok.map((item) => (
                  <option key={item.kode} value={item.kode}>
                    {item.kode} — {item.nama_id}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Deskripsi ID
            <textarea className={textareaClass} value={deskripsiId} onChange={(event) => setDeskripsiId(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Deskripsi EN (opsional)
            <textarea className={textareaClass} value={deskripsiEn} onChange={(event) => setDeskripsiEn(event.target.value)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button className={tombolUtama} type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {editingId !== null && (
              <button className={tombolSekunder} type="button" onClick={resetForm}>
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Pertanyaan Pembeda</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kelompok</th>
                <th className="py-3 pr-4">Deskripsi</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={5}>
                    Belum ada pertanyaan pembeda. Tambahkan di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kelompok_kode}</td>
                  <td className="py-3 pr-4">{item.deskripsi_id}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right whitespace-nowrap">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setKelompokKode(item.kelompok_kode);
                        setDeskripsiId(item.deskripsi_id);
                        setDeskripsiEn(item.deskripsi_en ?? '');
                        setUrutan(String(item.urutan));
                        setStatus(item.status);
                      }}
                    >
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <>
                        <button className="text-sm font-bold text-[#1d6a41] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.id)}>
                          Terbitkan
                        </button>{' '}
                      </>
                    )}
                    <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.id)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Opsi khusus                                                         */
/* ------------------------------------------------------------------ */

function KhususTab({
  data,
  rumpun,
  onReload,
  setMessage,
}: {
  data: PembedaKhusus[];
  rumpun: Rumpun[];
  onReload: () => Promise<void>;
  setMessage: (value: { type: 'success' | 'error'; text: string } | null) => void;
}) {
  const [editingKode, setEditingKode] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [labelId, setLabelId] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [singkirkan, setSingkirkan] = useState<string[]>([]);
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const resetForm = () => {
    setEditingKode(null);
    setKode('');
    setLabelId('');
    setLabelEn('');
    setSingkirkan([]);
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setMessage(null);
    try {
      const kodeValue = kode.trim().toLowerCase();
      if (!kodeValue || !labelId.trim()) {
        throw new Error('Kode dan label Indonesia wajib diisi.');
      }
      if (!/^[a-z0-9_]+$/.test(kodeValue)) {
        throw new Error('Kode hanya boleh berisi huruf kecil, angka, atau garis bawah.');
      }
      const payload: DataPembedaKhusus = {
        kode: kodeValue,
        label_id: labelId.trim(),
        label_en: labelEn.trim() || null,
        singkirkan_rumpun: singkirkan,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingKode) {
        await updateKhusus(editingKode, payload);
        setMessage({ type: 'success', text: `Opsi khusus ${kodeValue} berhasil diperbarui.` });
      } else {
        if (data.some((item) => item.kode === kodeValue)) {
          throw new Error(`Opsi khusus dengan kode ${kodeValue} sudah ada. Gunakan tombol Ubah.`);
        }
        await createKhusus(payload);
        setMessage({ type: 'success', text: `Opsi khusus ${kodeValue} berhasil ditambahkan.` });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan opsi khusus.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus opsi khusus ${kodeValue}?`)) return;
    setMessage(null);
    try {
      await removeKhusus(kodeValue);
      if (editingKode === kodeValue) resetForm();
      setMessage({ type: 'success', text: `Opsi khusus ${kodeValue} berhasil dihapus.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus opsi khusus.' });
    }
  };

  const onTerbitkan = async (kodeValue: string) => {
    setMessage(null);
    try {
      await ubahStatusKhusus(kodeValue, 'terbit');
      setMessage({ type: 'success', text: `Opsi khusus ${kodeValue} berhasil diterbitkan.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan opsi khusus.' });
    }
  };

  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingKode ? `Ubah Opsi Khusus ${editingKode}` : 'Tambah Opsi Khusus'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Opsi tambahan pada pertanyaan pembeda, misalnya "tidak yakin" atau "tidak ada masalah di
          kelamin". Rumpun yang dicentang akan disingkirkan dari kandidat. Biarkan kosong agar
          kandidat dipertahankan.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                placeholder="tidak_yakin"
                disabled={Boolean(editingKode)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Label ID
            <input className={inputClass} value={labelId} onChange={(event) => setLabelId(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Label EN (opsional)
            <input className={inputClass} value={labelEn} onChange={(event) => setLabelEn(event.target.value)} />
          </label>
          <fieldset className="grid gap-2 border-0 p-0 m-0">
            <legend className="text-sm font-bold text-[#24466e] mb-2">Rumpun yang disingkirkan</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {rumpun.map((item) => (
                <label key={item.kode} className="flex items-center gap-2 text-sm text-[#345575]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-[#254a73]"
                    checked={singkirkan.includes(item.kode)}
                    onChange={() => setSingkirkan((prev) => toggleNilai(prev, item.kode))}
                  />
                  <span>
                    <strong>{item.kode}</strong> — {item.nama_id}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap gap-3">
            <button className={tombolUtama} type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {editingKode && (
              <button className={tombolSekunder} type="button" onClick={resetForm}>
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Opsi Khusus</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Label</th>
                <th className="py-3 pr-4">Menyingkirkan</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={6}>
                    Belum ada opsi khusus. Tambahkan di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.label_id}</td>
                  <td className="py-3 pr-4">
                    {item.singkirkan_rumpun.length > 0 ? item.singkirkan_rumpun.join(', ') : 'Tidak ada'}
                  </td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right whitespace-nowrap">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setEditingKode(item.kode);
                        setKode(item.kode);
                        setLabelId(item.label_id);
                        setLabelEn(item.label_en ?? '');
                        setSingkirkan([...item.singkirkan_rumpun]);
                        setUrutan(String(item.urutan));
                        setStatus(item.status);
                      }}
                    >
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <>
                        <button className="text-sm font-bold text-[#1d6a41] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.kode)}>
                          Terbitkan
                        </button>{' '}
                      </>
                    )}
                    <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.kode)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Waktu paparan                                                       */
/* ------------------------------------------------------------------ */

function WaktuTab({
  data,
  onReload,
  setMessage,
}: {
  data: OpsiWaktuPaparan[];
  onReload: () => Promise<void>;
  setMessage: (value: { type: 'success' | 'error'; text: string } | null) => void;
}) {
  const [editingKode, setEditingKode] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [labelId, setLabelId] = useState('');
  const [labelEn, setLabelEn] = useState('');
  const [peringatanPep, setPeringatanPep] = useState(false);
  const [peringatanId, setPeringatanId] = useState('');
  const [peringatanEn, setPeringatanEn] = useState('');
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const resetForm = () => {
    setEditingKode(null);
    setKode('');
    setLabelId('');
    setLabelEn('');
    setPeringatanPep(false);
    setPeringatanId('');
    setPeringatanEn('');
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setMessage(null);
    try {
      const kodeValue = kode.trim().toLowerCase();
      if (!kodeValue || !labelId.trim()) {
        throw new Error('Kode dan label Indonesia wajib diisi.');
      }
      if (!/^[a-z0-9_]+$/.test(kodeValue)) {
        throw new Error('Kode hanya boleh berisi huruf kecil, angka, atau garis bawah.');
      }
      if (peringatanPep && !peringatanId.trim()) {
        throw new Error('Teks peringatan PEP wajib diisi bila peringatan diaktifkan.');
      }
      const payload: DataOpsiWaktu = {
        kode: kodeValue,
        label_id: labelId.trim(),
        label_en: labelEn.trim() || null,
        peringatan_pep: peringatanPep,
        peringatan_id: peringatanId.trim() || null,
        peringatan_en: peringatanEn.trim() || null,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingKode) {
        await updateWaktu(editingKode, payload);
        setMessage({ type: 'success', text: `Opsi waktu ${kodeValue} berhasil diperbarui.` });
      } else {
        if (data.some((item) => item.kode === kodeValue)) {
          throw new Error(`Opsi waktu dengan kode ${kodeValue} sudah ada. Gunakan tombol Ubah.`);
        }
        await createWaktu(payload);
        setMessage({ type: 'success', text: `Opsi waktu ${kodeValue} berhasil ditambahkan.` });
      }
      resetForm();
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan opsi waktu.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus opsi waktu ${kodeValue}?`)) return;
    setMessage(null);
    try {
      await removeWaktu(kodeValue);
      if (editingKode === kodeValue) resetForm();
      setMessage({ type: 'success', text: `Opsi waktu ${kodeValue} berhasil dihapus.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus opsi waktu.' });
    }
  };

  const onTerbitkan = async (kodeValue: string) => {
    setMessage(null);
    try {
      await ubahStatusWaktu(kodeValue, 'terbit');
      setMessage({ type: 'success', text: `Opsi waktu ${kodeValue} berhasil diterbitkan.` });
      await onReload();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan opsi waktu.' });
    }
  };

  return (
    <>
      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingKode ? `Ubah Opsi Waktu ${editingKode}` : 'Tambah Opsi Waktu Paparan'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Pilihan waktu paparan pada jalur HIV. Aktifkan peringatan PEP hanya untuk paparan kurang
          dari 72 jam, lalu tulis teks peringatannya. Tanggal yang diketik pengguna tidak pernah
          dikirim ke server.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                placeholder="kurang_72_jam"
                disabled={Boolean(editingKode)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Label ID
              <input className={inputClass} value={labelId} onChange={(event) => setLabelId(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Label EN (opsional)
              <input className={inputClass} value={labelEn} onChange={(event) => setLabelEn(event.target.value)} />
            </label>
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-[#24466e]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#254a73]"
              checked={peringatanPep}
              onChange={(event) => setPeringatanPep(event.target.checked)}
            />
            Tampilkan peringatan PEP (paparan kurang dari 72 jam)
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Teks peringatan ID
            <textarea className={textareaClass} value={peringatanId} onChange={(event) => setPeringatanId(event.target.value)} />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Teks peringatan EN (opsional)
            <textarea className={textareaClass} value={peringatanEn} onChange={(event) => setPeringatanEn(event.target.value)} />
          </label>
          <div className="flex flex-wrap gap-3">
            <button className={tombolUtama} type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {editingKode && (
              <button className={tombolSekunder} type="button" onClick={resetForm}>
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Opsi Waktu</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Label</th>
                <th className="py-3 pr-4">Peringatan PEP</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={6}>
                    Belum ada opsi waktu. Tambahkan di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.label_id}</td>
                  <td className="py-3 pr-4">{item.peringatan_pep ? 'Ya' : 'Tidak'}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right whitespace-nowrap">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setEditingKode(item.kode);
                        setKode(item.kode);
                        setLabelId(item.label_id);
                        setLabelEn(item.label_en ?? '');
                        setPeringatanPep(item.peringatan_pep);
                        setPeringatanId(item.peringatan_id ?? '');
                        setPeringatanEn(item.peringatan_en ?? '');
                        setUrutan(String(item.urutan));
                        setStatus(item.status);
                      }}
                    >
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <>
                        <button className="text-sm font-bold text-[#1d6a41] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.kode)}>
                          Terbitkan
                        </button>{' '}
                      </>
                    )}
                    <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.kode)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
