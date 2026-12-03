import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import {
  create,
  getAll,
  remove,
  update,
  uploadGambarArtikel,
  type DataArtikel,
} from '../../services/artikelService';
import type { Artikel, MediaArtikel, StatusKonten } from '../../types/database';

const STATUS_OPTIONS: Array<{ value: StatusKonten; label: string }> = [
  { value: 'draf', label: 'Draf' },
  { value: 'tinjauan', label: 'Tinjauan' },
  { value: 'terbit', label: 'Terbit' },
];

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';
const textareaClass =
  'min-h-28 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]';
const uploadClass =
  'inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-[#c9d8e7] bg-white px-4 text-sm font-bold text-[#24466e] transition-colors hover:bg-[#f3f7fb]';

type FormArtikel = {
  slug: string;
  kategoriId: string;
  kategoriEn: string;
  judulId: string;
  judulEn: string;
  ringkasanId: string;
  ringkasanEn: string;
  isiId: string;
  isiEn: string;
  gambarUrl: string;
  media: MediaArtikel[];
  urutan: string;
  status: StatusKonten;
};

const buatFormKosong = (): FormArtikel => ({
  slug: '',
  kategoriId: '',
  kategoriEn: '',
  judulId: '',
  judulEn: '',
  ringkasanId: '',
  ringkasanEn: '',
  isiId: '',
  isiEn: '',
  gambarUrl: '',
  media: [],
  urutan: '0',
  status: 'draf',
});

/** URL gambar boleh absolut (http/https) atau path lokal yang diawali "/". */
function normalisasiUrlGambar(nilai: string, label: string): string | null {
  const url = nilai.trim();
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  throw new Error(`URL ${label} harus diawali http://, https://, atau /.`);
}

export default function AdminArtikel() {
  const [data, setData] = useState<Artikel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormArtikel>(buatFormKosong);
  const [mengunggah, setMengunggah] = useState<string | null>(null);

  const set = <K extends keyof FormArtikel>(key: K, value: FormArtikel[K]) =>
    setForm((previous) => ({ ...previous, [key]: value }));

  const setMedia = (index: number, key: keyof MediaArtikel, value: string) =>
    setForm((previous) => ({
      ...previous,
      media: previous.media.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    }));

  const tambahMedia = () =>
    setForm((previous) => ({
      ...previous,
      media: [...previous.media, { url: '', keterangan_id: '', keterangan_en: '' }],
    }));

  const hapusMedia = (index: number) =>
    setForm((previous) => ({
      ...previous,
      media: previous.media.filter((_, i) => i !== index),
    }));

  /** Pakai URL gambar tambahan sebagai thumbnail/sampul artikel. */
  const jadikanThumbnail = (index: number) => {
    const url = form.media[index]?.url.trim();
    if (!url) return;
    set('gambarUrl', url);
  };

  const unggahGambar = async (file: File, target: 'utama' | number) => {
    const kunci = target === 'utama' ? 'utama' : `media-${target}`;
    setMengunggah(kunci);
    setMessage(null);
    try {
      const url = await uploadGambarArtikel(file);
      if (target === 'utama') {
        set('gambarUrl', url);
      } else {
        setMedia(target, 'url', url);
      }
      setMessage({ type: 'success', text: 'Gambar berhasil diunggah.' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal mengunggah gambar.',
      });
    } finally {
      setMengunggah(null);
    }
  };

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const hasil = await getAll();
      setData(hasil);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data artikel.');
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
    setForm(buatFormKosong());
  };

  const submit = async () => {
    setError('');
    setMessage(null);
    try {
      const slug = form.slug.trim().toLowerCase();
      if (!slug || !form.judulId.trim()) {
        throw new Error('Slug dan judul Indonesia wajib diisi.');
      }
      if (!/^[a-z0-9-]+$/.test(slug)) {
        throw new Error('Slug hanya boleh berisi huruf kecil, angka, dan tanda minus.');
      }
      if (data.some((item) => item.slug === slug && item.id !== editId)) {
        throw new Error(`Slug "${slug}" sudah dipakai artikel lain.`);
      }

      const payload: DataArtikel = {
        slug,
        kategori_id: form.kategoriId.trim() || null,
        kategori_en: form.kategoriEn.trim() || null,
        judul_id: form.judulId.trim(),
        judul_en: form.judulEn.trim() || null,
        ringkasan_id: form.ringkasanId.trim() || null,
        ringkasan_en: form.ringkasanEn.trim() || null,
        isi_id: form.isiId.trim() || null,
        isi_en: form.isiEn.trim() || null,
        gambar_url: normalisasiUrlGambar(form.gambarUrl, 'gambar utama'),
        media: form.media
          .filter((item) => item.url.trim().length > 0)
          .map((item) => ({
            url: normalisasiUrlGambar(item.url, 'media') as string,
            keterangan_id: item.keterangan_id?.trim() || null,
            keterangan_en: item.keterangan_en?.trim() || null,
          })),
        urutan: Number.parseInt(form.urutan, 10) || 0,
        status: form.status,
      };

      if (editId !== null) {
        await update(editId, payload);
        setMessage({ type: 'success', text: `Artikel "${payload.judul_id}" berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Artikel "${payload.judul_id}" berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan artikel.',
      });
    }
  };

  const onEdit = (item: Artikel) => {
    setEditId(item.id);
    setForm({
      slug: item.slug,
      kategoriId: item.kategori_id ?? '',
      kategoriEn: item.kategori_en ?? '',
      judulId: item.judul_id,
      judulEn: item.judul_en ?? '',
      ringkasanId: item.ringkasan_id ?? '',
      ringkasanEn: item.ringkasan_en ?? '',
      isiId: item.isi_id ?? '',
      isiEn: item.isi_en ?? '',
      gambarUrl: item.gambar_url ?? '',
      media: (item.media ?? []).map((media) => ({
        url: media.url,
        keterangan_id: media.keterangan_id ?? '',
        keterangan_en: media.keterangan_en ?? '',
      })),
      urutan: String(item.urutan),
      status: item.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (item: Artikel) => {
    if (!window.confirm(`Yakin ingin menghapus artikel "${item.judul_id}"?`)) return;
    try {
      await remove(item.id);
      setMessage({ type: 'success', text: `Artikel "${item.judul_id}" berhasil dihapus.` });
      if (editId === item.id) resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus artikel.',
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat data artikel.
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
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">
            {editId === null ? 'Tambah Artikel' : 'Ubah Artikel'}
          </h2>
          {editId !== null && (
            <button
              className="text-sm font-bold text-[#254a73] underline"
              type="button"
              onClick={resetForm}
            >
              Batal ubah
            </button>
          )}
        </div>

        <div className="grid max-w-[1000px] gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Slug (huruf kecil, angka, minus)
              <input
                className={inputClass}
                value={form.slug}
                onChange={(event) => set('slug', event.target.value)}
                placeholder="memahami-hiv-dan-tes"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kategori ID (opsional)
              <input
                className={inputClass}
                value={form.kategoriId}
                onChange={(event) => set('kategoriId', event.target.value)}
                placeholder="HIV"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Judul ID
              <input
                className={inputClass}
                value={form.judulId}
                onChange={(event) => set('judulId', event.target.value)}
                placeholder="Memahami HIV dan pentingnya tes"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Judul EN (opsional)
              <input
                className={inputClass}
                value={form.judulEn}
                onChange={(event) => set('judulEn', event.target.value)}
                placeholder="Understanding HIV and testing"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kategori EN (opsional)
              <input
                className={inputClass}
                value={form.kategoriEn}
                onChange={(event) => set('kategoriEn', event.target.value)}
                placeholder="HIV"
              />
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
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Ringkasan ID
              <textarea
                className={textareaClass}
                value={form.ringkasanId}
                onChange={(event) => set('ringkasanId', event.target.value)}
                placeholder="Ringkasan singkat artikel."
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Ringkasan EN (opsional)
              <textarea
                className={textareaClass}
                value={form.ringkasanEn}
                onChange={(event) => set('ringkasanEn', event.target.value)}
                placeholder="Short article summary."
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Isi ID
              <textarea
                className="min-h-52 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={form.isiId}
                onChange={(event) => set('isiId', event.target.value)}
                placeholder="Tulis isi artikel. Pisahkan paragraf dengan baris kosong."
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Isi EN (opsional)
              <textarea
                className="min-h-52 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]"
                value={form.isiEn}
                onChange={(event) => set('isiEn', event.target.value)}
                placeholder="Write the English content. Separate paragraphs with a blank line."
              />
            </label>
          </div>

          <div className="grid gap-3 rounded-xl border border-[#e4ebf2] bg-[#fbfdff] p-4">
            <div>
              <p className="m-0 text-sm font-bold text-[#24466e]">Thumbnail artikel (opsional)</p>
              <p className="mt-1 mb-0 text-xs leading-relaxed text-[#667d96]">
                Tampil di kartu daftar artikel dan di atas isi artikel. Unggah berkas gambar
                (maks. 5 MB) atau tempel URL gambar. Bila dikosongkan, kartu memakai gambar
                tambahan pertama.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input
                className={`${inputClass} min-w-[260px] flex-1`}
                value={form.gambarUrl}
                onChange={(event) => set('gambarUrl', event.target.value)}
                placeholder="https://contoh.com/gambar.jpg"
              />
              <label className={uploadClass}>
                {mengunggah === 'utama' ? 'Mengunggah...' : 'Unggah gambar'}
                <input
                  className="sr-only"
                  type="file"
                  accept="image/*"
                  disabled={mengunggah !== null}
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (file) void unggahGambar(file, 'utama');
                  }}
                />
              </label>
              {form.gambarUrl.trim().length > 0 && (
                <button
                  className="text-sm font-bold text-[#a12c2c] underline"
                  type="button"
                  onClick={() => set('gambarUrl', '')}
                >
                  Hapus
                </button>
              )}
            </div>
            {form.gambarUrl.trim().length > 0 && (
              <img
                className="h-40 w-full max-w-[420px] rounded-lg border border-[#dce5ee] object-cover"
                src={form.gambarUrl}
                alt="Pratinjau gambar utama"
              />
            )}
          </div>

          <div className="grid gap-3 rounded-xl border border-[#e4ebf2] bg-[#fbfdff] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="m-0 text-sm font-bold text-[#24466e]">Gambar tambahan (opsional)</p>
                <p className="mt-1 mb-0 text-xs leading-relaxed text-[#667d96]">
                  Ditampilkan sebagai galeri di bawah isi artikel.
                </p>
              </div>
              <button
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-4 text-sm font-bold text-white transition-colors hover:bg-[#315b8a]"
                type="button"
                onClick={tambahMedia}
              >
                Tambah gambar
              </button>
            </div>

            {form.media.length === 0 ? (
              <p className="m-0 text-sm text-[#7a8fa6]">Belum ada gambar tambahan.</p>
            ) : (
              form.media.map((item, index) => (
                <div
                  className="grid gap-3 rounded-lg border border-[#e4ebf2] bg-white p-3"
                  key={index}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#24466e]">Gambar {index + 1}</span>
                    <div className="flex items-center gap-3">
                      <button
                        className="text-sm font-bold text-[#254a73] underline disabled:cursor-not-allowed disabled:opacity-40"
                        type="button"
                        disabled={!item.url.trim()}
                        onClick={() => jadikanThumbnail(index)}
                      >
                        Jadikan thumbnail
                      </button>
                      <button
                        className="text-sm font-bold text-[#a12c2c] underline"
                        type="button"
                        onClick={() => hapusMedia(index)}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      className={`${inputClass} min-w-[260px] flex-1`}
                      value={item.url}
                      onChange={(event) => setMedia(index, 'url', event.target.value)}
                      placeholder="https://contoh.com/gambar.jpg"
                    />
                    <label className={uploadClass}>
                      {mengunggah === `media-${index}` ? 'Mengunggah...' : 'Unggah gambar'}
                      <input
                        className="sr-only"
                        type="file"
                        accept="image/*"
                        disabled={mengunggah !== null}
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          event.target.value = '';
                          if (file) void unggahGambar(file, index);
                        }}
                      />
                    </label>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      className={inputClass}
                      value={item.keterangan_id ?? ''}
                      onChange={(event) => setMedia(index, 'keterangan_id', event.target.value)}
                      placeholder="Keterangan ID (opsional)"
                    />
                    <input
                      className={inputClass}
                      value={item.keterangan_en ?? ''}
                      onChange={(event) => setMedia(index, 'keterangan_en', event.target.value)}
                      placeholder="Keterangan EN (opsional)"
                    />
                  </div>
                  {item.url.trim().length > 0 && (
                    <img
                      className="h-32 w-full max-w-[320px] rounded-lg border border-[#dce5ee] object-cover"
                      src={item.url}
                      alt={`Pratinjau gambar ${index + 1}`}
                    />
                  )}
                </div>
              ))
            )}
          </div>

          <div>
            <button
              className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-5 text-[15px] font-bold text-white transition-colors hover:bg-[#315b8a]"
              type="button"
              onClick={() => void submit()}
            >
              {editId === null ? 'Simpan Artikel' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 mb-2 text-[19px] font-bold leading-snug text-[#24466e]">
          Daftar Artikel
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                <th className="py-3 pr-4">Urutan</th>
                <th className="py-3 pr-4">Thumbnail</th>
                <th className="py-3 pr-4">Judul</th>
                <th className="py-3 pr-4">Slug</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8]">
                  <td className="py-3 pr-4">{item.urutan}</td>
                  <td className="py-3 pr-4">
                    {item.gambar_url ? (
                      <img
                        className="h-12 w-16 rounded-md border border-[#e4ebf2] object-cover"
                        src={item.gambar_url}
                        alt={`Gambar ${item.judul_id}`}
                      />
                    ) : (
                      <span className="text-xs text-[#7a8fa6]">Belum ada</span>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-bold text-[#203f66]">{item.judul_id}</td>
                  <td className="max-w-[220px] truncate py-3 pr-4">{item.slug}</td>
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
                    Belum ada artikel. Tambahkan artikel pertama di atas.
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
