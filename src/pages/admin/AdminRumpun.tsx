import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, update, type DataRumpun } from '../../services/rumpunService';
import type { Rumpun, StatusKonten } from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';

export default function AdminRumpun() {
  const [data, setData] = useState<Rumpun[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editingKode, setEditingKode] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [namaId, setNamaId] = useState('');
  const [namaEn, setNamaEn] = useState('');
  const [deskripsiId, setDeskripsiId] = useState('');
  const [deskripsiEn, setDeskripsiEn] = useState('');
  const [urutan, setUrutan] = useState('0');
  const [status, setStatus] = useState<StatusKonten>('terbit');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data rumpun.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setEditingKode(null);
    setKode('');
    setNamaId('');
    setNamaEn('');
    setDeskripsiId('');
    setDeskripsiEn('');
    setUrutan('0');
    setStatus('terbit');
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      const kodeValue = kode.trim().toUpperCase();
      if (!kodeValue || !namaId.trim()) {
        throw new Error('Kode dan nama rumpun wajib diisi.');
      }
      if (!/^[A-Z0-9_]+$/.test(kodeValue)) {
        throw new Error('Kode rumpun hanya boleh berisi huruf, angka, atau garis bawah (contoh: HIV).');
      }
      const payload: DataRumpun = {
        kode: kodeValue,
        nama_id: namaId.trim(),
        nama_en: namaEn.trim() || null,
        deskripsi_id: deskripsiId.trim() || null,
        deskripsi_en: deskripsiEn.trim() || null,
        urutan: Number.parseInt(urutan, 10) || 0,
        status,
      };

      if (editingKode) {
        await update(editingKode, payload);
        setMessage({
          type: 'success',
          text:
            editingKode === kodeValue
              ? `Rumpun ${kodeValue} berhasil diperbarui.`
              : `Rumpun ${editingKode} berhasil diubah menjadi ${kodeValue}. Kelompok gejala terkait ikut diperbarui.`,
        });
      } else {
        const existing = data.find((item) => item.kode === kodeValue);
        if (existing) {
          throw new Error(`Rumpun dengan kode ${kodeValue} sudah ada. Gunakan tombol Ubah untuk mengeditnya.`);
        }
        await create(payload);
        setMessage({ type: 'success', text: `Rumpun ${kodeValue} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan rumpun.' });
    }
  };

  const onDelete = async (kodeValue: string) => {
    if (!window.confirm(`Yakin ingin menghapus rumpun ${kodeValue}? Kelompok gejala yang masih memakai rumpun ini harus dipindahkan lebih dulu.`)) {
      return;
    }
    try {
      await remove(kodeValue);
      if (editingKode === kodeValue) resetForm();
      setMessage({ type: 'success', text: `Rumpun ${kodeValue} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus rumpun.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data rumpun.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">
          {editingKode ? `Ubah Rumpun ${editingKode}` : 'Tambah Rumpun'}
        </h2>
        <p className="m-0 text-sm leading-relaxed text-[#5a7592]">
          Rumpun dipakai sebagai pilihan pada menu Kelompok Gejala. Kode rumpun sebaiknya singkat dan tidak diubah
          setelah dipakai, kecuali memang perlu.
        </p>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={kode}
                onChange={(event) => setKode(event.target.value)}
                placeholder="HIV"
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
              Nama ID
              <input className={inputClass} value={namaId} onChange={(event) => setNamaId(event.target.value)} placeholder="HIV" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama EN (opsional)
              <input className={inputClass} value={namaEn} onChange={(event) => setNamaEn(event.target.value)} placeholder="HIV" />
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Deskripsi ID (opsional)
              <textarea
                className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={deskripsiId}
                onChange={(event) => setDeskripsiId(event.target.value)}
                placeholder="Keterangan singkat rumpun."
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Deskripsi EN (opsional)
              <textarea
                className="min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={deskripsiEn}
                onChange={(event) => setDeskripsiEn(event.target.value)}
                placeholder="Short description in English."
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors"
              type="button"
              onClick={() => void submit()}
            >
              Simpan
            </button>
            {editingKode && (
              <button
                className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#b9c9d9] font-bold text-[15px] text-[#24466e] bg-white hover:bg-[#f3f7fb] cursor-pointer transition-colors"
                type="button"
                onClick={resetForm}
              >
                Batal ubah
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Rumpun</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Deskripsi</th>
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 && (
                <tr>
                  <td className="py-4 pr-4 text-[#667d96]" colSpan={6}>
                    Belum ada rumpun. Tambahkan rumpun pertama di form atas.
                  </td>
                </tr>
              )}
              {data.map((item) => (
                <tr key={item.kode} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">{item.nama_id}</td>
                  <td className="py-3 pr-4">{item.deskripsi_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button
                      className="text-sm font-bold text-[#254a73] underline cursor-pointer"
                      type="button"
                      onClick={() => {
                        setEditingKode(item.kode);
                        setKode(item.kode);
                        setNamaId(item.nama_id);
                        setNamaEn(item.nama_en ?? '');
                        setDeskripsiId(item.deskripsi_id ?? '');
                        setDeskripsiEn(item.deskripsi_en ?? '');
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
