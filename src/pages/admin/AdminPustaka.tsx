import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, update } from '../../services/pustakaService';
import type { Pustaka } from '../../types/database';

type DataPustaka = Omit<Pustaka, 'created_at' | 'updated_at'>;

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

export default function AdminPustaka() {
  const [data, setData] = useState<Pustaka[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [nomor, setNomor] = useState('');
  const [penulis, setPenulis] = useState('');
  const [tahun, setTahun] = useState('');
  const [judul, setJudul] = useState('');
  const [url, setUrl] = useState('');
  const [catatan, setCatatan] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data pustaka.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setNomor('');
    setPenulis('');
    setTahun('');
    setJudul('');
    setUrl('');
    setCatatan('');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      const nomorValue = Number.parseInt(nomor, 10);
      if (!Number.isFinite(nomorValue)) {
        throw new Error('Nomor pustaka wajib diisi dengan angka.');
      }
      if (!penulis.trim() || !judul.trim()) {
        throw new Error('Penulis dan judul wajib diisi.');
      }
      const tahunValue = tahun.trim() ? Number.parseInt(tahun, 10) : null;
      if (tahunValue !== null && !Number.isFinite(tahunValue)) {
        throw new Error('Tahun harus berupa angka atau dikosongkan.');
      }
      const payload: DataPustaka = {
        nomor: nomorValue,
        penulis: penulis.trim(),
        tahun: tahunValue,
        judul: judul.trim(),
        url: url.trim() || null,
        catatan: catatan.trim() || null,
      };
      const existing = data.find((item) => item.nomor === nomorValue);
      if (existing) {
        await update(nomorValue, payload);
        setMessage({ type: 'success', text: `Pustaka [${nomorValue}] berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Pustaka [${nomorValue}] berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data pustaka.' });
    }
  };

  const onDelete = async (nomorValue: number) => {
    if (!window.confirm(`Yakin ingin menghapus pustaka [${nomorValue}]?`)) return;
    try {
      await remove(nomorValue);
      setMessage({ type: 'success', text: `Pustaka [${nomorValue}] berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data pustaka.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data pustaka.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Pustaka</h2>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nomor
              <input className={inputClass} type="number" value={nomor} onChange={(event) => setNomor(event.target.value)} placeholder="13" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Tahun (opsional)
              <input className={inputClass} type="number" value={tahun} onChange={(event) => setTahun(event.target.value)} placeholder="2024" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penulis
              <input className={inputClass} value={penulis} onChange={(event) => setPenulis(event.target.value)} placeholder="WHO" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Judul
            <input className={inputClass} value={judul} onChange={(event) => setJudul(event.target.value)} placeholder="Judul publikasi" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            URL (opsional)
            <input className={inputClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://..." />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Catatan (opsional)
            <textarea className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={catatan} onChange={(event) => setCatatan(event.target.value)} placeholder="Catatan tambahan tentang sumber." />
          </label>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Pustaka</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">No</th>
                <th className="py-3 pr-4">Penulis</th>
                <th className="py-3 pr-4">Tahun</th>
                <th className="py-3 pr-4">Judul</th>
                <th className="py-3 pr-4">URL</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.nomor} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">[{item.nomor}]</td>
                  <td className="py-3 pr-4">{item.penulis}</td>
                  <td className="py-3 pr-4">{item.tahun ?? '-'}</td>
                  <td className="py-3 pr-4">{item.judul}</td>
                  <td className="max-w-[240px] truncate py-3 pr-4">
                    {item.url ? (
                      <a className="text-[#254a73] underline" href={item.url} target="_blank" rel="noreferrer">
                        {item.url}
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="py-3 pr-4 text-right">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setNomor(String(item.nomor));
                        setPenulis(item.penulis);
                        setTahun(item.tahun === null ? '' : String(item.tahun));
                        setJudul(item.judul);
                        setUrl(item.url ?? '');
                        setCatatan(item.catatan ?? '');
                      }}
                    >
                      Ubah
                    </button>{' '}
                    <button className="text-sm font-bold text-[#a12c2c] underline cursor-pointer" type="button" onClick={() => void onDelete(item.nomor)}>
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
