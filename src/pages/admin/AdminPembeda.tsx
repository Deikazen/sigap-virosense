import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, update } from '../../services/pembedaService';
import type { PembedaPenyakit, StatusKonten } from '../../types/database';

export default function AdminPembeda() {
  const [data, setData] = useState<PembedaPenyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [urutan, setUrutan] = useState('0');
  const [aspekId, setAspekId] = useState('');
  const [aspekEn, setAspekEn] = useState('');
  const [hivId, setHivId] = useState('');
  const [herpesId, setHerpesId] = useState('');
  const [kutilId, setKutilId] = useState('');
  const [sumber, setSumber] = useState('');
  const [status, setStatus] = useState<StatusKonten>('tinjauan');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data pembeda penyakit.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setUrutan('0');
    setAspekId('');
    setAspekEn('');
    setHivId('');
    setHerpesId('');
    setKutilId('');
    setSumber('');
    setStatus('tinjauan');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      if (!aspekId.trim()) {
        throw new Error('Aspek wajib diisi.');
      }
      const payload = {
        urutan: Number.parseInt(urutan, 10) || 0,
        aspek_id: aspekId.trim(),
        aspek_en: aspekEn.trim() || null,
        hiv_id: hivId.trim() || null,
        herpes_id: herpesId.trim() || null,
        kutil_id: kutilId.trim() || null,
        sumber_kode: sumber.trim() ? sumber.split(',').map((item) => item.trim()).filter((item) => item.length > 0) : [],
        status,
      };
      const existing = data.find((item) => item.aspek_id === aspekId.trim());
      if (existing) {
        await update(existing.id, payload);
        setMessage({ type: 'success', text: `Data pembeda penyakit ${aspekId.trim()} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Data pembeda penyakit ${aspekId.trim()} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data pembeda penyakit.' });
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm(`Yakin ingin menghapus data pembeda penyakit dengan id ${id}?`)) return;
    try {
      await remove(id);
      setMessage({ type: 'success', text: `Data pembeda penyakit dengan id ${id} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data pembeda penyakit.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data pembeda penyakit.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Pembeda Penyakit</h2>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" type="number" value={urutan} onChange={(event) => setUrutan(event.target.value)} />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={status} onChange={(event) => setStatus(event.target.value as StatusKonten)}>
                <option value="draf">Draf</option>
                <option value="tinjauan">Tinjauan</option>
                <option value="terbit">Terbit</option>
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Aspek ID
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={aspekId} onChange={(event) => setAspekId(event.target.value)} placeholder="Penyebab" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Aspek EN (opsional)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={aspekEn} onChange={(event) => setAspekEn(event.target.value)} placeholder="Cause" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            HIV ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={hivId} onChange={(event) => setHivId(event.target.value)} placeholder="Human immunodeficiency virus" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Herpes ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={herpesId} onChange={(event) => setHerpesId(event.target.value)} placeholder="HSV-2 (utama) dan HSV-1 (misalnya lewat kontak oral-genital)" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Kutil ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={kutilId} onChange={(event) => setKutilId(event.target.value)} placeholder="Human papillomavirus (HPV); tipe 6 menyebabkan kutil kelamin" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Sumber (array, mis. 1,12)
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={sumber} onChange={(event) => setSumber(event.target.value)} placeholder="1,12" />
          </label>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Pembeda Penyakit</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">ID</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Aspek</th>
                <th className="py-3 pr-4">HIV</th>
                <th className="py-3 pr-4">Herpes</th>
                <th className="py-3 pr-4">Kutil</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.id}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.aspek_id}</td>
                  <td className="py-3 pr-4">{item.hiv_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.herpes_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.kutil_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button className="text-sm font-bold text-[#254a73] underline cursor-pointer" type="button" onClick={() => { setUrutan(String(item.urutan)); setAspekId(item.aspek_id); setAspekEn(item.aspek_en ?? ''); setHivId(item.hiv_id ?? ''); setHerpesId(item.herpes_id ?? ''); setKutilId(item.kutil_id ?? ''); setSumber((item.sumber_kode ?? []).join(',')); setStatus(item.status); }}>
                      Ubah
                    </button>{' '}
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
