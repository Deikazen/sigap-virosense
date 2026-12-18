import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import {
  create,
  getAll,
  remove,
  update,
  type DataKelompokGejala,
} from '../../services/kelompokGejalaService';
import { getAll as getAllRumpun } from '../../services/rumpunService';
import type { KelompokGejala, Rumpun, StatusKonten } from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

export default function AdminKelompokGejala() {
  const [data, setData] = useState<KelompokGejala[]>([]);
  const [rumpunList, setRumpunList] = useState<Rumpun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [kode, setKode] = useState('');
  const [namaId, setNamaId] = useState('');
  const [namaEn, setNamaEn] = useState('');
  const [rumpun, setRumpun] = useState('HIV');
  const [saranId, setSaranId] = useState('');
  const [saranEn, setSaranEn] = useState('');
  const [catatanId, setCatatanId] = useState('');
  const [catatanEn, setCatatanEn] = useState('');
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [hasil, rumpunData] = await Promise.all([getAll(), getAllRumpun()]);
      setData(hasil);
      setRumpunList(rumpunData);
      setRumpun((current) =>
        rumpunData.some((item) => item.kode === current) ? current : (rumpunData[0]?.kode ?? ''),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data kelompok gejala.');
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
    setNamaId('');
    setNamaEn('');
    setRumpun(rumpunList[0]?.kode ?? '');
    setSaranId('');
    setSaranEn('');
    setCatatanId('');
    setCatatanEn('');
    setUrutan('0');
    setStatus('draf');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      const kodeValue = kode.trim().toUpperCase();
      if (!kodeValue || !namaId.trim()) {
        throw new Error('Kode dan nama kelompok wajib diisi.');
      }
      if (kodeValue.length !== 1) {
        throw new Error('Kode kelompok harus tepat 1 karakter (contoh: A).');
      }
      if (!rumpun) {
        throw new Error('Rumpun wajib dipilih. Tambahkan data rumpun lebih dulu di menu Rumpun.');
      }
      const payload: DataKelompokGejala = {
        kode: kodeValue,
        nama_id: namaId.trim(),
        nama_en: namaEn.trim() || null,
        rumpun,
        saran_pemeriksaan_id: saranId.trim() || null,
        saran_pemeriksaan_en: saranEn.trim() || null,
        catatan_id: catatanId.trim() || null,
        catatan_en: catatanEn.trim() || null,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };
      const existing = data.find((item) => item.kode === kodeValue);
      if (existing) {
        await update(kodeValue, payload);
        setMessage({ type: 'success', text: `Kelompok ${kodeValue} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Kelompok ${kodeValue} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan kelompok gejala.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus kelompok ${kodeValue}? Gejala di dalamnya harus dipindahkan atau dihapus lebih dulu.`)) {
      return;
    }
    try {
      await remove(kodeValue);
      setMessage({ type: 'success', text: `Kelompok ${kodeValue} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus kelompok gejala.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data kelompok gejala.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Kelompok Gejala</h2>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input className={inputClass} value={kode} maxLength={1} onChange={(event) => setKode(event.target.value)} placeholder="A" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Rumpun
              <select className={inputClass} value={rumpun} onChange={(event) => setRumpun(event.target.value)}>
                {rumpunList.length === 0 && <option value="">Belum ada rumpun</option>}
                {rumpunList.map((option) => (
                  <option key={option.kode} value={option.kode}>{option.nama_id}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className={inputClass} type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama ID
              <input className={inputClass} value={namaId} onChange={(event) => setNamaId(event.target.value)} placeholder="Kemungkinan Paparan HIV" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama EN (opsional)
              <input className={inputClass} value={namaEn} onChange={(event) => setNamaEn(event.target.value)} placeholder="Possible HIV Exposure" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Saran Pemeriksaan ID
              <textarea className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={saranId} onChange={(event) => setSaranId(event.target.value)} placeholder="Tes anti-HIV, ulangi setelah periode jendela." />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Saran Pemeriksaan EN (opsional)
              <textarea className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={saranEn} onChange={(event) => setSaranEn(event.target.value)} placeholder="HIV antibody test..." />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Catatan ID (opsional)
              <textarea className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={catatanId} onChange={(event) => setCatatanId(event.target.value)} placeholder="Catatan medis untuk kelompok ini." />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Catatan EN (opsional)
              <textarea className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={catatanEn} onChange={(event) => setCatatanEn(event.target.value)} placeholder="Medical note in English." />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Status
            <select className={inputClass} value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Kelompok Gejala</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Rumpun</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.nama_id}</td>
                  <td className="py-3 pr-4">{rumpunList.find((option) => option.kode === item.rumpun)?.nama_id ?? item.rumpun}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setKode(item.kode);
                        setNamaId(item.nama_id);
                        setNamaEn(item.nama_en ?? '');
                        setRumpun(item.rumpun);
                        setSaranId(item.saran_pemeriksaan_id ?? '');
                        setSaranEn(item.saran_pemeriksaan_en ?? '');
                        setCatatanId(item.catatan_id ?? '');
                        setCatatanEn(item.catatan_en ?? '');
                        setUrutan(String(item.urutan));
                        setStatus(item.status);
                      }}
                    >
                      Ubah
                    </button>{' '}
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
