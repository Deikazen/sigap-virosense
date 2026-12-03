import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import {
  create,
  getAll,
  remove,
  update,
  type DataStadiumHiv,
} from '../../services/stadiumHivService';
import type { StadiumHiv, StatusKonten } from '../../types/database';

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';
const textareaClass =
  'min-h-28 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]';

const kosongkanForm = {
  kode: '',
  namaId: '',
  namaEn: '',
  penjelasanId: '',
  penjelasanEn: '',
  gejala: '',
  rekomendasiLab: '',
  urutan: '0',
  status: 'tinjauan' as StatusKonten,
};

const pisahDaftar = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export default function AdminStadiumHiv() {
  const [data, setData] = useState<StadiumHiv[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(kosongkanForm);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data stadium HIV.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setForm(kosongkanForm);
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      const kode = form.kode.trim().toUpperCase();
      if (!/^S[0-9]{1,2}$/.test(kode)) {
        throw new Error('Kode stadium harus berbentuk S1, S2, S3, dan seterusnya.');
      }
      if (!form.namaId.trim()) {
        throw new Error('Nama stadium wajib diisi.');
      }
      if (data.some((item) => item.kode === kode && item.id !== editId)) {
        throw new Error(`Kode stadium "${kode}" sudah dipakai.`);
      }

      const gejala = pisahDaftar(form.gejala).map((item) => item.toUpperCase());
      const gejalaTidakValid = gejala.find((item) => !/^G[0-9]{2}$/.test(item));
      if (gejalaTidakValid) {
        throw new Error(`Kode gejala "${gejalaTidakValid}" tidak valid. Gunakan format G01-G34.`);
      }

      const rekomendasiLab = pisahDaftar(form.rekomendasiLab).map((item) =>
        Number.parseInt(item, 10),
      );
      if (rekomendasiLab.some((item) => !Number.isFinite(item) || item <= 0)) {
        throw new Error('ID rekomendasi lab harus berupa angka positif, mis. 1,2.');
      }

      const payload: DataStadiumHiv = {
        kode,
        nama_id: form.namaId.trim(),
        nama_en: form.namaEn.trim() || null,
        penjelasan_imunologi_id: form.penjelasanId.trim() || null,
        penjelasan_imunologi_en: form.penjelasanEn.trim() || null,
        gejala_kode: gejala,
        rekomendasi_lab_id: rekomendasiLab,
        urutan: Number.parseInt(form.urutan, 10) || 0,
        status: form.status,
      };

      if (editId !== null) {
        await update(editId, payload);
        setMessage({ type: 'success', text: `Stadium ${kode} berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Stadium ${kode} berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan stadium HIV.',
      });
    }
  };

  const onEdit = (item: StadiumHiv) => {
    setEditId(item.id);
    setForm({
      kode: item.kode,
      namaId: item.nama_id,
      namaEn: item.nama_en ?? '',
      penjelasanId: item.penjelasan_imunologi_id ?? '',
      penjelasanEn: item.penjelasan_imunologi_en ?? '',
      gejala: (item.gejala_kode ?? []).join(','),
      rekomendasiLab: (item.rekomendasi_lab_id ?? []).join(','),
      urutan: String(item.urutan),
      status: item.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (item: StadiumHiv) => {
    if (!window.confirm(`Yakin ingin menghapus stadium ${item.kode}?`)) return;
    try {
      await remove(item.id);
      setMessage({ type: 'success', text: `Stadium ${item.kode} berhasil dihapus.` });
      if (editId === item.id) resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus stadium HIV.',
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat data stadium HIV.
      </div>
    );
  }

  if (error) {
    return <AdminAlert type="error">{error}</AdminAlert>;
  }

  return (
    <>
      {message && <AdminAlert type={message.type}>{message.text}</AdminAlert>}

      <section className="mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-8 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:px-5 max-[560px]:py-6">
        <h2 className="m-0 mb-1 text-[19px] font-bold leading-snug text-[#24466e]">
          {editId === null ? 'Tambah Stadium HIV' : 'Ubah Stadium HIV'}
        </h2>
        <p className="m-0 mb-4 max-w-[760px] text-xs leading-relaxed text-[#647b96]">
          Tabel ini terpisah dari data penyakit P01-P03 dan belum dipakai mesin skrining.
          Kolom penjelasan imunologi, gejala, dan tes boleh dikosongkan sambil menunggu
          tinjauan dosen/klinisi. Jangan mengisi data yang belum ada sumbernya.
        </p>

        {editId !== null && (
          <button
            className="mb-4 text-sm font-bold text-[#254a73] underline"
            type="button"
            onClick={resetForm}
          >
            Batal ubah
          </button>
        )}

        <div className="grid max-w-[1000px] gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kode
              <input
                className={inputClass}
                value={form.kode}
                onChange={(event) => set('kode', event.target.value)}
                placeholder="S1"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama ID
              <input
                className={inputClass}
                value={form.namaId}
                onChange={(event) => set('namaId', event.target.value)}
                placeholder="Stadium 1"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Nama EN (opsional)
              <input
                className={inputClass}
                value={form.namaEn}
                onChange={(event) => set('namaEn', event.target.value)}
                placeholder="Stage 1"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penjelasan imunologi ID (opsional)
              <textarea
                className={textareaClass}
                value={form.penjelasanId}
                onChange={(event) => set('penjelasanId', event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Penjelasan imunologi EN (opsional)
              <textarea
                className={textareaClass}
                value={form.penjelasanEn}
                onChange={(event) => set('penjelasanEn', event.target.value)}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Gejala terkait (kode, pisahkan koma)
              <input
                className={inputClass}
                value={form.gejala}
                onChange={(event) => set('gejala', event.target.value)}
                placeholder="G01,G02"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              ID rekomendasi lab terkait (pisahkan koma)
              <input
                className={inputClass}
                value={form.rekomendasiLab}
                onChange={(event) => set('rekomendasiLab', event.target.value)}
                placeholder="1,2"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Urutan
              <input
                className={inputClass}
                type="number"
                value={form.urutan}
                onChange={(event) => set('urutan', event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Status
              <select
                className={inputClass}
                value={form.status}
                onChange={(event) => set('status', event.target.value as StatusKonten)}
              >
                <option value="draf">Draf</option>
                <option value="tinjauan">Tinjauan</option>
                <option value="terbit">Terbit</option>
              </select>
            </label>
          </div>

          <div>
            <button
              className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#315b8a]"
              type="button"
              onClick={() => void submit()}
            >
              {editId === null ? 'Simpan Stadium' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 mb-2 text-[19px] font-bold leading-snug text-[#24466e]">
          Daftar Stadium HIV
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                <th className="py-3 pr-4">Kode</th>
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Gejala</th>
                <th className="py-3 pr-4">Tes</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8] align-top">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.kode}</td>
                  <td className="py-3 pr-4">
                    {item.nama_id}
                    {item.nama_en ? (
                      <span className="block text-xs text-[#7a8fa6]">{item.nama_en}</span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4">
                    {(item.gejala_kode ?? []).length > 0
                      ? item.gejala_kode.join(', ')
                      : '—'}
                  </td>
                  <td className="py-3 pr-4">
                    {(item.rekomendasi_lab_id ?? []).length > 0
                      ? item.rekomendasi_lab_id.join(', ')
                      : '—'}
                  </td>
                  <td className="py-3 pr-4">{item.status}</td>
                  <td className="whitespace-nowrap py-3 pr-4 text-right">
                    <button
                      className="cursor-pointer text-sm font-bold text-[#254a73] underline"
                      type="button"
                      onClick={() => onEdit(item)}
                    >
                      Ubah
                    </button>{' '}
                    <button
                      className="cursor-pointer text-sm font-bold text-[#a12c2c] underline"
                      type="button"
                      onClick={() => void onDelete(item)}
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td className="py-6 text-[#7a8fa6]" colSpan={6}>
                    Belum ada data stadium. Tambahkan stadium pertama di atas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
