import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, update } from '../../services/titikRawanService';
import type { StatusKonten, TitikRawan } from '../../types/database';

export default function AdminTitikRawan() {
  const [data, setData] = useState<TitikRawan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [urutan, setUrutan] = useState('0');
  const [titikRawanId, setTitikRawanId] = useState('');
  const [titikRawanEn, setTitikRawanEn] = useState('');
  const [alasanId, setAlasanId] = useState('');
  const [pengamanId, setPengamanId] = useState('');
  const [sumber, setSumber] = useState('');
  const [status, setStatus] = useState<StatusKonten>('terbit');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data titik rawan.');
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
    setTitikRawanId('');
    setTitikRawanEn('');
    setAlasanId('');
    setPengamanId('');
    setSumber('');
    setStatus('terbit');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      if (!titikRawanId.trim()) {
        throw new Error('Titik rawan wajib diisi.');
      }
      const payload = {
        urutan: Number.parseInt(urutan, 10) || 0,
        titik_rawan_id: titikRawanId.trim(),
        titik_rawan_en: titikRawanEn.trim() || null,
        alasan_id: alasanId.trim() || null,
        pengaman_id: pengamanId.trim() || null,
        sumber_kode: sumber.trim() ? sumber.split(',').map((item) => item.trim()).filter((item) => item.length > 0) : [],
        status,
      };
      const existing = data.find((item) => item.titik_rawan_id === titikRawanId.trim());
      if (existing) {
        await update(existing.id, payload);
        setMessage({ type: 'success', text: `Data titik rawan ${titikRawanId.trim()} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Data titik rawan ${titikRawanId.trim()} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data titik rawan.' });
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm(`Yakin ingin menghapus data titik rawan dengan id ${id}?`)) return;
    try {
      await remove(id);
      setMessage({ type: 'success', text: `Data titik rawan dengan id ${id} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data titik rawan.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data titik rawan.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Titik Rawan</h2>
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
              Titik Rawan ID
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={titikRawanId} onChange={(event) => setTitikRawanId(event.target.value)} placeholder="Benjolan dan lepuh tertukar" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Titik Rawan EN (opsional)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={titikRawanEn} onChange={(event) => setTitikRawanEn(event.target.value)} placeholder="Lumps and blisters confused" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Alasan ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={alasanId} onChange={(event) => setAlasanId(event.target.value)} placeholder="WHO menyebut herpes dapat tampak sebagai benjolan" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Pengaman ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={pengamanId} onChange={(event) => setPengamanId(event.target.value)} placeholder="Pertanyaan pembeda di awal" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Sumber (array, mis. 8)
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={sumber} onChange={(event) => setSumber(event.target.value)} placeholder="8" />
          </label>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Titik Rawan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">ID</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Titik Rawan</th>
                <th className="py-3 pr-4">Alasan</th>
                <th className="py-3 pr-4">Pengaman</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.id}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.titik_rawan_id}</td>
                  <td className="py-3 pr-4">{item.alasan_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.pengaman_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button className="text-sm font-bold text-[#254a73] underline cursor-pointer" type="button" onClick={() => { setUrutan(String(item.urutan)); setTitikRawanId(item.titik_rawan_id); setTitikRawanEn(item.titik_rawan_en ?? ''); setAlasanId(item.alasan_id ?? ''); setPengamanId(item.pengaman_id ?? ''); setSumber((item.sumber_kode ?? []).join(',')); setStatus(item.status); }}>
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
