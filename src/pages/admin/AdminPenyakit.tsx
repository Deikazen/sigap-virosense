import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, update, type DataPenyakit } from '../../services/penyakitService';
import type { Penyakit, StatusKonten } from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

export default function AdminPenyakit() {
  const [data, setData] = useState<Penyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [kode, setKode] = useState('');
  const [namaId, setNamaId] = useState('');
  const [namaEn, setNamaEn] = useState('');
  const [penyebabId, setPenyebabId] = useState('');
  const [penyebabEn, setPenyebabEn] = useState('');
  const [deskripsiId, setDeskripsiId] = useState('');
  const [deskripsiEn, setDeskripsiEn] = useState('');
  const [status, setStatus] = useState<StatusKonten>('terbit');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data penyakit.');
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
    setPenyebabId('');
    setPenyebabEn('');
    setDeskripsiId('');
    setDeskripsiEn('');
    setStatus('terbit');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      if (!kode.trim() || !namaId.trim()) {
        throw new Error('Kode dan nama penyakit wajib diisi.');
      }
      const payload: DataPenyakit = {
        kode: kode.trim(),
        nama_id: namaId.trim(),
        nama_en: namaEn.trim() || null,
        penyebab_id: penyebabId.trim() || null,
        penyebab_en: penyebabEn.trim() || null,
        deskripsi_id: deskripsiId.trim() || null,
        deskripsi_en: deskripsiEn.trim() || null,
        status,
      };
      const existing = data.find((item) => item.kode === kode.trim());
      if (existing) {
        await update(kode.trim(), payload);
        setMessage({ type: 'success', text: `Data penyakit ${kode.trim} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Data penyakit ${kode.trim} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data penyakit.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus data penyakit ${kodeValue}?`)) return;
    try {
      await remove(kodeValue);
      setMessage({ type: 'success', text: `Data penyakit ${kodeValue} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data penyakit.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data penyakit.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Penyakit</h2>
        <div className="grid gap-4 mt-4 max-w-[900px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={kode} onChange={(event) => setKode(event.target.value)} placeholder="P06" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama ID
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={namaId} onChange={(event) => setNamaId(event.target.value)} placeholder="HIV Stadium 4" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama EN (opsional)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={namaEn} onChange={(event) => setNamaEn(event.target.value)} placeholder="HIV Stage 4" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penyebab ID
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={penyebabId} onChange={(event) => setPenyebabId(event.target.value)} placeholder="Human Immunodeficiency Virus (HIV)" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penyebab EN (opsional)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={penyebabEn} onChange={(event) => setPenyebabEn(event.target.value)} placeholder="Human Immunodeficiency Virus (HIV)" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Deskripsi ID
              <textarea className="min-h-28 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={deskripsiId} onChange={(event) => setDeskripsiId(event.target.value)} placeholder="Deskripsi penyakit" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Deskripsi EN (opsional)
              <textarea className="min-h-28 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={deskripsiEn} onChange={(event) => setDeskripsiEn(event.target.value)} placeholder="Disease description in English" />
            </label>
          </div>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Penyakit</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Penyebab</th>
                <th className="py-3 pr-4">Deskripsi</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.nama_id}</td>
                  <td className="py-3 pr-4">{item.penyebab_id}</td>
                  <td className="py-3 pr-4">{item.deskripsi_id}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button className="text-sm font-bold text-[#254a73] underline cursor-pointer" type="button" onClick={() => { setKode(item.kode); setNamaId(item.nama_id ?? ''); setNamaEn(item.nama_en ?? ''); setPenyebabId(item.penyebab_id ?? ''); setPenyebabEn(item.penyebab_en ?? ''); setDeskripsiId(item.deskripsi_id ?? ''); setDeskripsiEn(item.deskripsi_en ?? ''); setStatus(item.status); }}>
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
