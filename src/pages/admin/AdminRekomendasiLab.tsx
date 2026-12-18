import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { create, getAll, remove, ubahStatus, update } from '../../services/rekomendasiLabService';
import { getAll as getAllPenyakit } from '../../services/penyakitService';
import type { Penyakit, RekomendasiLab, StatusKonten } from '../../types/database';

export default function AdminRekomendasiLab() {
  const [data, setData] = useState<RekomendasiLab[]>([]);
  const [penyakitList, setPenyakitList] = useState<Penyakit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [penyakitKode, setPenyakitKode] = useState('');
  const [pemeriksaanId, setPemeriksaanId] = useState('');
  const [pemeriksaanEn, setPemeriksaanEn] = useState('');
  const [tindakLanjutId, setTindakLanjutId] = useState('');
  const [tindakLanjutEn, setTindakLanjutEn] = useState('');
  const [alasanIlmiahId, setAlasanIlmiahId] = useState('');
  const [alasanIlmiahEn, setAlasanIlmiahEn] = useState('');
  const [windowMinHari, setWindowMinHari] = useState('');
  const [windowMaksHari, setWindowMaksHari] = useState('');
  const [sumber, setSumber] = useState('');
  const [status, setStatus] = useState<StatusKonten>('draf');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [hasil, penyakitData] = await Promise.all([getAll(), getAllPenyakit()]);
      setData(hasil);
      setPenyakitList(penyakitData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data rekomendasi lab.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setPenyakitKode('');
    setPemeriksaanId('');
    setPemeriksaanEn('');
    setTindakLanjutId('');
    setTindakLanjutEn('');
    setAlasanIlmiahId('');
    setAlasanIlmiahEn('');
    setWindowMinHari('');
    setWindowMaksHari('');
    setSumber('');
    setStatus('draf');
  };

  const namaPenyakit = (kode: string) =>
    penyakitList.find((item) => item.kode === kode)?.nama_id ?? kode;

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      if (!penyakitKode.trim() || !pemeriksaanId.trim()) {
        throw new Error('Penyakit dan pemeriksaan wajib diisi.');
      }
      const payload = {
        penyakit_kode: penyakitKode.trim(),
        pemeriksaan_id: pemeriksaanId.trim(),
        pemeriksaan_en: pemeriksaanEn.trim() || null,
        tindak_lanjut_id: tindakLanjutId.trim() || null,
        tindak_lanjut_en: tindakLanjutEn.trim() || null,
        alasan_ilmiah_id: alasanIlmiahId.trim() || null,
        alasan_ilmiah_en: alasanIlmiahEn.trim() || null,
        window_min_hari: windowMinHari.trim() ? Number.parseInt(windowMinHari, 10) : null,
        window_maks_hari: windowMaksHari.trim() ? Number.parseInt(windowMaksHari, 10) : null,
        sumber_kode: sumber.trim() ? sumber.split(',').map((item) => item.trim()).filter((item) => item.length > 0) : [],
        status,
      };
      const target = data.find((item) => item.penyakit_kode === penyakitKode.trim());
      if (target) {
        await update(target.id, payload);
        setMessage({ type: 'success', text: `Data rekomendasi lab untuk ${namaPenyakit(penyakitKode.trim())} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Data rekomendasi lab untuk ${namaPenyakit(penyakitKode.trim())} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menyimpan data rekomendasi lab.' });
    }
  };

  const onDelete = async (id: number) => {
    if (!window.confirm(`Yakin ingin menghapus data rekomendasi lab dengan id ${id}?`)) return;
    try {
      await remove(id);
      setMessage({ type: 'success', text: `Data rekomendasi lab dengan id ${id} berhasil dihapus.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menghapus data rekomendasi lab.' });
    }
  };

  const onTerbitkan = async (id: number) => {
    try {
      await ubahStatus(id, 'terbit');
      setMessage({ type: 'success', text: `Rekomendasi lab dengan id ${id} berhasil diterbitkan.` });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Gagal menerbitkan rekomendasi lab.' });
    }
  };

  if (loading) {
    return <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">Memuat data rekomendasi lab.</div>;
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-8 max-[560px]:py-6 max-[560px]:px-5 mb-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Tambah / Ubah Rekomendasi Lab</h2>
        <div className="grid gap-4 mt-4 max-w-[1000px]">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penyakit
              <select className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={penyakitKode} onChange={(event) => setPenyakitKode(event.target.value)}>
                <option value="">Pilih penyakit</option>
                {penyakitList.map((item) => (
                  <option key={item.kode} value={item.kode}>{item.nama_id ?? 'Nama belum diisi'}</option>
                ))}
              </select>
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
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Pemeriksaan ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={pemeriksaanId} onChange={(event) => setPemeriksaanId(event.target.value)} placeholder="Tes cepat anti-HIV sesuai algoritma pemeriksaan nasional" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Pemeriksaan EN
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={pemeriksaanEn} onChange={(event) => setPemeriksaanEn(event.target.value)} placeholder="Tes cepat anti-HIV (English)" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Tindak Lanjut ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={tindakLanjutId} onChange={(event) => setTindakLanjutId(event.target.value)} placeholder="Datang ke fasilitas kesehatan untuk konseling dan tes HIV" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Tindak Lanjut EN
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={tindakLanjutEn} onChange={(event) => setTindakLanjutEn(event.target.value)} placeholder="Konsultasi ke fasilitas kesehatan (English)" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Alasan Ilmiah ID
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={alasanIlmiahId} onChange={(event) => setAlasanIlmiahId(event.target.value)} placeholder="NULL" />
          </label>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Alasan Ilmiah EN
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={alasanIlmiahEn} onChange={(event) => setAlasanIlmiahEn(event.target.value)} placeholder="NULL" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Window Min (hari)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={windowMinHari} onChange={(event) => setWindowMinHari(event.target.value)} placeholder="NULL" />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Window Maks (hari)
              <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={windowMaksHari} onChange={(event) => setWindowMaksHari(event.target.value)} placeholder="84" />
            </label>
          </div>
          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Sumber (array, mis. 1,2,4)
            <input className="min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]" value={sumber} onChange={(event) => setSumber(event.target.value)} placeholder="1,2,4" />
          </label>
          <div>
            <button className="inline-flex min-h-[46px] items-center justify-center px-5 rounded-lg border border-[#294c75] font-bold text-[15px] text-white bg-[#203f66] hover:bg-[#315b8a] cursor-pointer transition-colors" type="button" onClick={() => void submit()}>
              Simpan
            </button>
          </div>
        </div>
      </section>

      <section className="bg-white border border-[#e4ebf2] rounded-2xl shadow-[0_8px_24px_rgba(35,68,105,0.06)] p-6">
        <h2 className="m-0 mb-2 text-[19px] leading-snug text-[#24466e] font-bold">Daftar Rekomendasi Lab</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] text-[#667d96] font-bold">
                <th className="py-3 pr-4">ID</th>
                <th className="py-3 pr-4">Penyakit</th>
                <th className="py-3 pr-4">Pemeriksaan</th>
                <th className="py-3 pr-4">Tindak Lanjut</th>
                <th className="py-3 pr-4">Window (hari)</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.id}</td>
                  <td className="py-3 pr-4">{namaPenyakit(item.penyakit_kode)}</td>
                  <td className="py-3 pr-4">{item.pemeriksaan_id}</td>
                  <td className="py-3 pr-4">{item.tindak_lanjut_id ?? '-'}</td>
                  <td className="py-3 pr-4">{item.window_maks_hari ? `${item.window_min_hari ?? '-'} - ${item.window_maks_hari}` : '-'}</td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="py-3 pr-4 text-right">
                    <button className="text-sm font-bold text-[#254a73] underline cursor-pointer" type="button" onClick={() => { setPenyakitKode(item.penyakit_kode); setPemeriksaanId(item.pemeriksaan_id); setPemeriksaanEn(item.pemeriksaan_en ?? ''); setTindakLanjutId(item.tindak_lanjut_id ?? ''); setTindakLanjutEn(item.tindak_lanjut_en ?? ''); setAlasanIlmiahId(item.alasan_ilmiah_id ?? ''); setAlasanIlmiahEn(item.alasan_ilmiah_en ?? ''); setWindowMinHari(item.window_min_hari ? String(item.window_min_hari) : ''); setWindowMaksHari(item.window_maks_hari ? String(item.window_maks_hari) : ''); setSumber((item.sumber_kode ?? []).join(',')); setStatus(item.status); }}>
                      Ubah
                    </button>{' '}
                    {item.status !== 'terbit' && (
                      <button className="text-sm font-bold text-[#715b26] underline cursor-pointer" type="button" onClick={() => void onTerbitkan(item.id)}>
                        Terbitkan
                      </button>
                    )}{' '}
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
