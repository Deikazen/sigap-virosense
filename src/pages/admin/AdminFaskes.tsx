import { useEffect, useState } from 'react';
import AdminAlert from '../../components/AdminAlert';
import MapPicker from '../../components/MapPicker';
import {
  create,
  getAll,
  remove,
  update,
  type DataFaskes,
} from '../../services/faskesService';
import type { Faskes, JenisFaskes, StatusKonten } from '../../types/database';

const inputClass =
  'min-h-12 rounded-lg border border-[#dce5ee] px-4 text-base font-normal text-[#203f66] bg-[#f8fafc]';
const textareaClass =
  'min-h-24 rounded-lg border border-[#dce5ee] px-4 py-3 text-base font-normal text-[#203f66] bg-[#f8fafc]';

const JENIS: Array<{ value: JenisFaskes; label: string }> = [
  { value: 'rumah_sakit', label: 'Rumah sakit' },
  { value: 'klinik', label: 'Klinik' },
  { value: 'puskesmas', label: 'Puskesmas' },
  { value: 'lab', label: 'Laboratorium' },
  { value: 'vct', label: 'Layanan VCT' },
  { value: 'lainnya', label: 'Lainnya' },
];

const kosongkanForm = {
  nama: '',
  jenis: 'puskesmas' as JenisFaskes,
  alamat: '',
  kota: '',
  provinsi: '',
  latitude: '',
  longitude: '',
  layanan: '',
  anonim: false,
  tesMandiri: false,
  kontak: '',
  jamOperasional: '',
  tanggalVerifikasi: new Date().toISOString().slice(0, 10),
  status: 'draf' as StatusKonten,
};

const pisahDaftar = (value: string) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

export default function AdminFaskes() {
  const [data, setData] = useState<Faskes[]>([]);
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
      setError(err instanceof Error ? err.message : 'Gagal memuat data faskes.');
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
      if (!form.nama.trim() || !form.alamat.trim() || !form.kota.trim()) {
        throw new Error('Nama, alamat, dan kota wajib diisi.');
      }
      if (!form.tanggalVerifikasi) {
        throw new Error('Tanggal verifikasi wajib diisi.');
      }

      const latitude = form.latitude.trim() ? Number(form.latitude.replace(',', '.')) : null;
      const longitude = form.longitude.trim() ? Number(form.longitude.replace(',', '.')) : null;
      if ((latitude === null) !== (longitude === null)) {
        throw new Error('Latitude dan longitude harus diisi bersama atau dikosongkan bersama.');
      }
      if (latitude !== null && (!Number.isFinite(latitude) || latitude < -90 || latitude > 90)) {
        throw new Error('Latitude harus berupa angka antara -90 dan 90.');
      }
      if (longitude !== null && (!Number.isFinite(longitude) || longitude < -180 || longitude > 180)) {
        throw new Error('Longitude harus berupa angka antara -180 dan 180.');
      }

      const payload: DataFaskes = {
        nama: form.nama.trim(),
        jenis: form.jenis,
        alamat: form.alamat.trim(),
        kota: form.kota.trim(),
        provinsi: form.provinsi.trim() || null,
        latitude,
        longitude,
        layanan: pisahDaftar(form.layanan),
        anonim: form.anonim,
        tes_mandiri: form.tesMandiri,
        kontak: form.kontak.trim() || null,
        jam_operasional: form.jamOperasional.trim() || null,
        tanggal_verifikasi: form.tanggalVerifikasi,
        status: form.status,
      };

      if (editId !== null) {
        await update(editId, payload);
        setMessage({ type: 'success', text: `Faskes "${payload.nama}" berhasil diperbarui.` });
      } else {
        await create(payload);
        setMessage({ type: 'success', text: `Faskes "${payload.nama}" berhasil ditambahkan.` });
      }
      resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan faskes.',
      });
    }
  };

  const onEdit = (item: Faskes) => {
    setEditId(item.id);
    setForm({
      nama: item.nama,
      jenis: item.jenis,
      alamat: item.alamat,
      kota: item.kota,
      provinsi: item.provinsi ?? '',
      latitude: item.latitude === null ? '' : String(item.latitude),
      longitude: item.longitude === null ? '' : String(item.longitude),
      layanan: (item.layanan ?? []).join(','),
      anonim: item.anonim,
      tesMandiri: item.tes_mandiri,
      kontak: item.kontak ?? '',
      jamOperasional: item.jam_operasional ?? '',
      tanggalVerifikasi: item.tanggal_verifikasi,
      status: item.status,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDelete = async (item: Faskes) => {
    if (!window.confirm(`Yakin ingin menghapus faskes "${item.nama}"?`)) return;
    try {
      await remove(item.id);
      setMessage({ type: 'success', text: `Faskes "${item.nama}" berhasil dihapus.` });
      if (editId === item.id) resetForm();
      await load();
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus faskes.',
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white border border-[#e4ebf2] rounded-2xl p-8 text-[#345575] text-[15px]">
        Memuat data faskes.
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
          {editId === null ? 'Tambah Faskes' : 'Ubah Faskes'}
        </h2>
        <p className="m-0 mb-4 max-w-[760px] text-xs leading-relaxed text-[#647b96]">
          Hanya faskes berstatus <b>terbit</b> yang tampil di halaman pengguna
          (<b>/rekomendasi-lab</b> dan bagian bawah hasil skrining). Tanggal verifikasi wajib diisi
          setiap kali data diperbarui. Tentukan koordinat lewat peta di bawah kolom
          latitude/longitude agar faskes dapat diurutkan berdasarkan jarak dan ditampilkan
          di peta.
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
              Nama faskes
              <input
                className={inputClass}
                value={form.nama}
                onChange={(event) => set('nama', event.target.value)}
                placeholder="Puskesmas Cimahi Tengah"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Jenis
              <select
                className={inputClass}
                value={form.jenis}
                onChange={(event) => set('jenis', event.target.value as JenisFaskes)}
              >
                {JENIS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Tanggal verifikasi
              <input
                className={inputClass}
                type="date"
                value={form.tanggalVerifikasi}
                onChange={(event) => set('tanggalVerifikasi', event.target.value)}
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Alamat
            <textarea
              className={textareaClass}
              value={form.alamat}
              onChange={(event) => set('alamat', event.target.value)}
              placeholder="Jalan, nomor, kelurahan, kecamatan"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kota
              <input
                className={inputClass}
                value={form.kota}
                onChange={(event) => set('kota', event.target.value)}
                placeholder="Cimahi"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Provinsi (opsional)
              <input
                className={inputClass}
                value={form.provinsi}
                onChange={(event) => set('provinsi', event.target.value)}
                placeholder="Jawa Barat"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Latitude (opsional)
              <input
                className={inputClass}
                value={form.latitude}
                onChange={(event) => set('latitude', event.target.value)}
                placeholder="-6.872"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Longitude (opsional)
              <input
                className={inputClass}
                value={form.longitude}
                onChange={(event) => set('longitude', event.target.value)}
                placeholder="107.542"
              />
            </label>
          </div>

          <div className="grid gap-2">
            <span className="text-sm font-bold text-[#24466e]">Pilih lokasi dari peta</span>
            <MapPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={(latitude, longitude) =>
                setForm((previous) => ({ ...previous, latitude, longitude }))
              }
            />
          </div>

          <label className="grid gap-2 text-sm font-bold text-[#24466e]">
            Layanan (pisahkan koma)
            <input
              className={inputClass}
              value={form.layanan}
              onChange={(event) => set('layanan', event.target.value)}
              placeholder="tes HIV, konseling, tes IMS"
            />
          </label>

          <div className="flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-[#24466e]">
              <input
                className="h-4.5 w-4.5 accent-[#254a73]"
                type="checkbox"
                checked={form.anonim}
                onChange={(event) => set('anonim', event.target.checked)}
              />
              Layanan anonim
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm font-bold text-[#24466e]">
              <input
                className="h-4.5 w-4.5 accent-[#254a73]"
                type="checkbox"
                checked={form.tesMandiri}
                onChange={(event) => set('tesMandiri', event.target.checked)}
              />
              Tes mandiri
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Kontak (opsional)
              <input
                className={inputClass}
                value={form.kontak}
                onChange={(event) => set('kontak', event.target.value)}
                placeholder="Nomor telepon atau situs"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-[#24466e]">
              Jam operasional (opsional)
              <input
                className={inputClass}
                value={form.jamOperasional}
                onChange={(event) => set('jamOperasional', event.target.value)}
                placeholder="Senin-Jumat 08.00-16.00"
              />
            </label>
          </div>

          <div>
            <label className="grid max-w-[260px] gap-2 text-sm font-bold text-[#24466e]">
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
              {editId === null ? 'Simpan Faskes' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#e4ebf2] bg-white p-6 shadow-[0_8px_24px_rgba(35,68,105,0.06)]">
        <h2 className="m-0 mb-2 text-[19px] font-bold leading-snug text-[#24466e]">
          Daftar Faskes
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-[#345575]">
            <thead>
              <tr className="border-b border-[#e4ebf2] font-bold text-[#667d96]">
                <th className="py-3 pr-4">Nama</th>
                <th className="py-3 pr-4">Jenis</th>
                <th className="py-3 pr-4">Kota</th>
                <th className="py-3 pr-4">Fitur</th>
                <th className="py-3 pr-4">Verifikasi</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item.id} className="border-b border-[#f0f4f8] align-top">
                  <td className="py-3 pr-4 font-bold text-[#203f66]">
                    {item.nama}
                    <span className="block max-w-[260px] text-xs font-normal text-[#7a8fa6]">
                      {item.alamat}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    {JENIS.find((option) => option.value === item.jenis)?.label ?? item.jenis}
                  </td>
                  <td className="py-3 pr-4">
                    {item.kota}
                    {item.provinsi ? (
                      <span className="block text-xs text-[#7a8fa6]">{item.provinsi}</span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4 text-xs leading-relaxed">
                    {item.anonim && <span className="mr-2 whitespace-nowrap">Anonim</span>}
                    {item.tes_mandiri && (
                      <span className="mr-2 whitespace-nowrap">Tes mandiri</span>
                    )}
                    {(item.layanan ?? []).length > 0 && (
                      <span className="block text-[#7a8fa6]">{item.layanan.join(', ')}</span>
                    )}
                  </td>
                  <td className="py-3 pr-4">{item.tanggal_verifikasi}</td>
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
                  <td className="py-6 text-[#7a8fa6]" colSpan={7}>
                    Belum ada faskes. Tambahkan data faskes pertama di atas.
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
