import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import { getAll as getAllArtikel } from '../../services/artikelService';
import {
  create,
  getAll,
  remove,
  update,
  type DataKuis,
} from '../../services/kuisService';
import type { Artikel, Kuis, StatusKonten } from '../../types/database';

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';
const textareaClass =
  'min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]';

const kosongkanForm = {
  artikelId: '',
  pertanyaanId: '',
  pertanyaanEn: '',
  pilihanId: '',
  pilihanEn: '',
  jawabanIndex: '0',
  pembahasanId: '',
  pembahasanEn: '',
  urutan: '0',
  status: 'draf' as StatusKonten,
};

const pisahBaris = (value: string) =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export default function AdminKuis() {
  const [data, setData] = useState<Kuis[]>([]);
  const [artikelList, setArtikelList] = useState<Artikel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState(kosongkanForm);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const pilihanIdList = pisahBaris(form.pilihanId);
  const pilihanEnList = pisahBaris(form.pilihanEn);

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [kuis, artikel] = await Promise.all([getAll(), getAllArtikel()]);
      setData(kuis);
      setArtikelList(artikel);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data kuis.');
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
      if (!form.pertanyaanId.trim()) {
        throw new Error('Pertanyaan Indonesia wajib diisi.');
      }
      if (pilihanIdList.length < 2) {
        throw new Error('Isi minimal dua pilihan jawaban, satu pilihan per baris.');
      }
      if (pilihanEnList.length > 0 && pilihanEnList.length !== pilihanIdList.length) {
        throw new Error('Jumlah pilihan EN harus sama dengan jumlah pilihan ID.');
      }

      const jawabanIndex = Number.parseInt(form.jawabanIndex, 10);
      if (!Number.isFinite(jawabanIndex) || jawabanIndex < 0 || jawabanIndex >= pilihanIdList.length) {
        throw new Error('Jawaban benar harus menunjuk salah satu pilihan yang tersedia.');
      }

      const artikelId = form.artikelId.trim()
        ? Number.parseInt(form.artikelId, 10)
        : null;
      if (artikelId !== null && !Number.isFinite(artikelId)) {
        throw new Error('Artikel terkait tidak valid.');
      }

      const payload: DataKuis = {
        artikel_id: artikelId,
        pertanyaan_id: form.pertanyaanId.trim(),
        pertanyaan_en: form.pertanyaanEn.trim() || null,
        pilihan_id: pilihanIdList,
        pilihan_en: pilihanEnList.length > 0 ? pilihanEnList : null,
        jawaban_index: jawabanIndex,
        pembahasan_id: form.pembahasanId.trim() || null,
        pembahasan_en: form.pembahasanEn.trim() || null,
        urutan: Number.parseInt(form.urutan, 10) || 0,
        status: form.status,
      };

      if (editId !== null) {
        await update(editId, payload);
        setMessage({ type: 'success', text: 'Soal kuis berhasil diperbarui.' });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: 'Soal kuis berhasil ditambahkan.' });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan soal kuis.',
      });
    }
  };

  const onEdit = (item: Kuis) => {
    setEditId(item.id);
    setForm({
      artikelId: item.artikel_id === null ? '' : String(item.artikel_id),
      pertanyaanId: item.pertanyaan_id,
      pertanyaanEn: item.pertanyaan_en ?? '',
      pilihanId: item.pilihan_id.join('\n'),
      pilihanEn: (item.pilihan_en ?? []).join('\n'),
      jawabanIndex: String(item.jawaban_index),
      pembahasanId: item.pembahasan_id ?? '',
      pembahasanEn: item.pembahasan_en ?? '',
      urutan: String(item.urutan),
      status: item.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (item: Kuis) => {
    if (!window.confirm(`Yakin ingin menghapus soal "${item.pertanyaan_id}"?`)) return;
    try {
      await remove(item.id);
      setMessage({ type: 'success', text: 'Soal kuis berhasil dihapus.' });
      if (editId === item.id) resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus soal kuis.',
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat data kuis.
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
          {editId === null ? 'Tambah Soal Kuis' : 'Ubah Soal Kuis'}
        </h2>
        <p className="m-0 mb-4 max-w-[760px] text-xs leading-relaxed text-[#647b96]">
          Hanya soal berstatus <b>terbit</b> yang boleh dibaca pengguna umum. Tulis satu
          pilihan per baris; nomor jawaban benar dimulai dari 0 (pilihan pertama).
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
              Artikel terkait (opsional)
              <select
                className={inputClass}
                value={form.artikelId}
                onChange={(event) => set('artikelId', event.target.value)}
              >
                <option value="">— Tidak terikat artikel —</option>
                {artikelList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.judul_id}
                  </option>
                ))}
              </select>
            </label>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pertanyaan ID
              <textarea
                className={textareaClass}
                value={form.pertanyaanId}
                onChange={(event) => set('pertanyaanId', event.target.value)}
                placeholder="Tes apa yang dianjurkan setelah paparan berisiko?"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pertanyaan EN (opsional)
              <textarea
                className={textareaClass}
                value={form.pertanyaanEn}
                onChange={(event) => set('pertanyaanEn', event.target.value)}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pilihan ID (satu per baris)
              <textarea
                className="min-h-40 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={form.pilihanId}
                onChange={(event) => set('pilihanId', event.target.value)}
                placeholder={'Tes anti-HIV\nPemeriksaan CD4\nTidak perlu tes'}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pilihan EN (opsional, jumlah harus sama)
              <textarea
                className="min-h-40 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={form.pilihanEn}
                onChange={(event) => set('pilihanEn', event.target.value)}
                placeholder={'HIV antibody test\nCD4 test\nNo test needed'}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Jawaban benar
              <select
                className={inputClass}
                value={form.jawabanIndex}
                onChange={(event) => set('jawabanIndex', event.target.value)}
              >
                {pilihanIdList.length === 0 ? (
                  <option value="0">Isi pilihan terlebih dahulu</option>
                ) : (
                  pilihanIdList.map((pilihan, index) => (
                    <option key={`${index}-${pilihan}`} value={index}>
                      {index}. {pilihan}
                    </option>
                  ))
                )}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Jumlah pilihan terbaca
              <input
                className={inputClass}
                value={`${pilihanIdList.length} pilihan ID${
                  pilihanEnList.length > 0 ? `, ${pilihanEnList.length} pilihan EN` : ''
                }`}
                readOnly
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pembahasan ID (opsional)
              <textarea
                className={textareaClass}
                value={form.pembahasanId}
                onChange={(event) => set('pembahasanId', event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Pembahasan EN (opsional)
              <textarea
                className={textareaClass}
                value={form.pembahasanEn}
                onChange={(event) => set('pembahasanEn', event.target.value)}
              />
            </label>
          </div>

          <div>
            <button
              className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#315b8a]"
              type="button"
              onClick={() => void submit()}
            >
              {editId === null ? 'Simpan Soal' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 mb-2 text-[19px] font-bold leading-snug text-[#24466e]">
          Daftar Soal Kuis
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Pertanyaan</th>
                <th className="py-3 pr-4">Artikel</th>
                <th className="py-3 pr-4">Pilihan</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => {
                const artikel = artikelList.find((row) => row.id === item.artikel_id);
                return (
                  <tr key={item.id} className="border-b border-[#f0f4f8] align-top">
                    <td className="py-3 pr-4">{item.urutan}</td>
                    <td className="max-w-[380px] py-3 pr-4 font-bold text-[#203f66]">
                      {item.pertanyaan_id}
                      <span className="mt-1 block text-xs font-normal text-[#7a8fa6]">
                        Jawaban: {item.pilihan_id[item.jawaban_index] ?? '—'}
                      </span>
                    </td>
                    <td className="py-3 pr-4">{artikel?.judul_id ?? '—'}</td>
                    <td className="py-3 pr-4">{item.pilihan_id.length}</td>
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
                );
              })}
              {data.length === 0 && (
                <tr>
                  <td className="py-6 text-[#7a8fa6]" colSpan={6}>
                    Belum ada soal kuis. Tambahkan soal pertama di atas.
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
