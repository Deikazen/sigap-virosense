import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, ubahStatus, update } from '../../services/gejalaService';
import { getAll as getKelompokAll } from '../../services/kelompokGejalaService';
import { getAll as getPenyakitAll } from '../../services/penyakitService';
import { getAll as getRelasiAll } from '../../services/gejalaPenyakitService';
import { bangunPetaPenyakitKelompok, namaPenyakitDariKelompok } from '../../utils/relasi';
import type {
  GejalaTerkelompok,
  KelompokGejala,
  Penyakit,
  RelasiGejalaPenyakit,
  StatusKonten,
} from '../../types/database';

const PERAN_OPTIONS: Array<{ value: 'pemicu' | 'pendukung'; label: string }> = [
  { value: 'pemicu', label: 'Pemicu' },
  { value: 'pendukung', label: 'Pendukung' },
];

const JENIS_OPTIONS: Array<{ value: 'gejala' | 'paparan'; label: string }> = [
  { value: 'gejala', label: 'Gejala / tanda' },
  { value: 'paparan', label: 'Riwayat paparan' },
];

const splitArray = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export default function AdminGejala() {
  const [data, setData] = useState<GejalaTerkelompok[]>([]);
  const [kelompokList, setKelompokList] = useState<KelompokGejala[]>([]);
  const [penyakitList, setPenyakitList] = useState<Penyakit[]>([]);
  const [relasiList, setRelasiList] = useState<RelasiGejalaPenyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [kode, setKode] = useState('');
  const [kelompokKode, setKelompokKode] = useState('');
  const [namaId, setNamaId] = useState('');
  const [namaEn, setNamaEn] = useState('');
  const [peran, setPeran] = useState<'pemicu' | 'pendukung'>('pemicu');
  const [jenis, setJenis] = useState<'gejala' | 'paparan'>('gejala');
  const [jugaPendukung, setJugaPendukung] = useState('');
  const [sumber, setSumber] = useState('');
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [gejalaResult, kelompokResult, penyakitResult, relasiResult] = await Promise.all([
        getAll(),
        getKelompokAll(),
        getPenyakitAll(),
        // Relasi opsional: bila migrasi 011 belum dijalankan, kolom
        // peran/status belum ada. Halaman gejala tetap harus bisa dibuka.
        getRelasiAll().catch(() => [] as RelasiGejalaPenyakit[]),
      ]);
      setData(gejalaResult);
      setKelompokList(kelompokResult);
      setPenyakitList(penyakitResult);
      setRelasiList(relasiResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data gejala.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setKode('');
    setKelompokKode('');
    setNamaId('');
    setNamaEn('');
    setPeran('pemicu');
    setJenis('gejala');
    setJugaPendukung('');
    setSumber('');
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      if (!kode.trim() || !kelompokKode || !namaId.trim()) {
        throw new Error('Kode, kelompok, dan nama gejala wajib diisi.');
      }
      const payload = {
        kode: kode.trim(),
        kelompok_kode: kelompokKode,
        nama_id: namaId.trim(),
        nama_en: namaEn.trim() || null,
        jenis,
        peran,
        juga_pendukung_kelompok: splitArray(jugaPendukung),
        sumber_kode: splitArray(sumber),
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };
      const kodeValue = kode.trim();
      const existing = data.find((item) => item.kode === kodeValue);
      if (existing) {
        await update(kodeValue, payload);
        setMessage({
          type: 'success',
          text: `Data gejala ${kodeValue} berhasil diperbarui.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      } else {
        await create(payload);
        setMessage({
          type: 'success',
          text: `Data gejala ${kodeValue} berhasil ditambahkan.${status !== 'terbit' ? ' Status belum terbit, jadi belum tampil ke pengguna. Klik Terbitkan.' : ''}`,
        });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data gejala.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus data gejala ${kodeValue}?`)) return;
    try {
      await remove(kodeValue);
      setMessage({ type: 'success', text: `Data gejala ${kodeValue} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data gejala.' });
    }
  };

  const onTerbitkan = async (kodeValue: string) => {
    try {
      await ubahStatus(kodeValue, 'terbit');
      setMessage({ type: 'success', text: `Gejala ${kodeValue} berhasil diterbitkan.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan gejala.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data gejala.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  const peta = bangunPetaPenyakitKelompok(relasiList);

  const namaPenyakitGejala = (kodeGejala: string, kelompokKode: string) => {
    const dariRelasi = relasiList
      .filter((relasi) => relasi.gejala_kode === kodeGejala)
      .map((relasi) => relasi.penyakit?.nama_id ?? relasi.penyakit_kode);
    if (dariRelasi.length > 0) return dariRelasi.join(', ');
    return namaPenyakitDariKelompok(kelompokKode, penyakitList, peta.kelompokKePenyakit);
  };

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Gejala</h2>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={kode} onChange={(event) => setKode(event.target.value)} placeholder="G35" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kelompok
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={kelompokKode} onChange={(event) => setKelompokKode(event.target.value)}>
                <option value="">Pilih kelompok</option>
                {kelompokList.map((item) => (
                  <option key={item.kode} value={item.kode}>{item.kode} - {item.nama_id}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama ID
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={namaId} onChange={(event) => setNamaId(event.target.value)} placeholder="Sakit kepala" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama EN (opsional)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={namaEn} onChange={(event) => setNamaEn(event.target.value)} placeholder="Headache" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Jenis
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={jenis} onChange={(event) => setJenis(event.target.value as 'gejala' | 'paparan')}>
                {JENIS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Peran
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={peran} onChange={(event) => setPeran(event.target.value as 'pemicu' | 'pendukung')}>
                {PERAN_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Gejala pendukung di kelompok lain (array)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={jugaPendukung} onChange={(event) => setJugaPendukung(event.target.value)} placeholder="D,E" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Sumber pustaka (array, mis. 1,2)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={sumber} onChange={(event) => setSumber(event.target.value)} placeholder="1,2" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Status
            <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
              <option value="draf">Draf</option>
              <option value="tinjauan">Tinjauan</option>
              <option value="terbit">Terbit</option>
            </select>
          </label>
          <div className="flex gap-3">
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
            {kelompokKode && kode.trim() && (
              <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#d7aa24] font-bold text-[15px] text-[#715b26] bg-[#fff1c9] hover:bg-[#ffe9a8] cursor-pointer transition-colors" type="button" onClick={() => void onTerbitkan(kode.trim())}>
                Terbitkan
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Gejala</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Kelompok</th>
                <th className="py-3 pr-4">Penyakit</th>
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Jenis</th>
                <th className="py-3 pr-4">Peran</th>
                <th className="py-3 pr-4">Sumber</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.kelompok ? `${item.kelompok.kode} - ${item.kelompok.nama_id}` : item.kelompok_kode}</td>
                  <td className="py-3 pr-4">{namaPenyakitGejala(item.kode, item.kelompok_kode)}</td>
                  <td className="py-3 pr-4">{item.nama_id}</td>
                  <td className="py-3 pr-4">{item.jenis === 'paparan' ? 'Riwayat paparan' : 'Gejala'}</td>
                  <td className="py-3 pr-4">{item.peran}</td>
                  <td className="py-3 pr-4">{item.sumber_kode?.join(', ') ?? '-'}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button className="text-sm font-bold text-[#254a73] underline cursor-pointer" type="button" onClick={() => { setKode(item.kode); setKelompokKode(item.kelompok_kode); setNamaId(item.nama_id); setNamaEn(item.nama_en ?? ''); setJenis(item.jenis ?? 'gejala'); setPeran(item.peran); setJugaPendukung((item.juga_pendukung_kelompok ?? []).join(',')); setSumber((item.sumber_kode ?? []).join(',')); setUrutan(String(item.urutan)); setStatus(item.status); }}>
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <button className="text-sm font-bold text-[#715b26] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.kode)}>
                        Terbitkan
                      </button>
                    )}{' '}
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
