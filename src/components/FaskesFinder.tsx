import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FaskesMap from './FaskesMap';
import FaskesOverviewMap from './FaskesOverviewMap';
import { getPublished } from '../services/faskesService';
import type { Faskes, JenisFaskes } from '../types/database';
import { hitungJarakKm } from '../utils/geo';
import { useLanguage } from '../i18n/useLanguage';

const JENIS_KEYS: Record<JenisFaskes, string> = {
  rumah_sakit: 'faskes.type.rumah_sakit',
  klinik: 'faskes.type.klinik',
  puskesmas: 'faskes.type.puskesmas',
  lab: 'faskes.type.lab',
  vct: 'faskes.type.vct',
  lainnya: 'faskes.type.lainnya',
};

type Koordinat = { lat: number; lon: number };

const urlPetaLuar = (item: Faskes): string | null => {
  if (item.latitude === null || item.longitude === null) return null;
  return `https://www.openstreetmap.org/?mlat=${item.latitude}&mlon=${item.longitude}#map=16/${item.latitude}/${item.longitude}`;
};

/**
 * Daftar faskes publik untuk halaman hasil skrining dan halaman faskes.
 *
 * - Hanya membaca faskes berstatus `terbit` lewat `publicSupabase`.
 * - Lokasi pengguna hanya dipakai di browser untuk mengurutkan jarak.
 * - Peta OpenStreetMap baru dimuat setelah pengguna menekan tombol.
 */
export default function FaskesFinder({ compact = false }: { compact?: boolean }) {
  const { t } = useLanguage();
  const [items, setItems] = useState<Faskes[] | null>(null);
  const [gagal, setGagal] = useState(false);
  const [kota, setKota] = useState('');
  const [layanan, setLayanan] = useState('');
  const [anonim, setAnonim] = useState(false);
  const [tesMandiri, setTesMandiri] = useState(false);
  const [lokasi, setLokasi] = useState<Koordinat | null>(null);
  const [statusLokasi, setStatusLokasi] = useState<'idle' | 'loading' | 'error'>('idle');
  const [petaTerbuka, setPetaTerbuka] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getPublished()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setGagal(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const daftarKota = useMemo(() => {
    const unik = new Set((items ?? []).map((item) => item.kota).filter(Boolean));
    return [...unik].sort((a, b) => a.localeCompare(b, 'id'));
  }, [items]);

  const daftar = useMemo(() => {
    const kataKunci = layanan.trim().toLowerCase();
    const hasil = (items ?? []).filter((item) => {
      if (kota && item.kota !== kota) return false;
      if (anonim && !item.anonim) return false;
      if (tesMandiri && !item.tes_mandiri) return false;
      if (
        kataKunci &&
        !(item.layanan ?? []).some((layananItem) =>
          layananItem.toLowerCase().includes(kataKunci),
        )
      ) {
        return false;
      }
      return true;
    });

    if (!lokasi) return hasil;

    return [...hasil].sort((a, b) => {
      const jarakA =
        a.latitude !== null && a.longitude !== null
          ? hitungJarakKm(lokasi.lat, lokasi.lon, a.latitude, a.longitude)
          : Number.POSITIVE_INFINITY;
      const jarakB =
        b.latitude !== null && b.longitude !== null
          ? hitungJarakKm(lokasi.lat, lokasi.lon, b.latitude, b.longitude)
          : Number.POSITIVE_INFINITY;
      if (!Number.isFinite(jarakA) && !Number.isFinite(jarakB)) return 0;
      return jarakA - jarakB;
    });
  }, [items, kota, anonim, tesMandiri, layanan, lokasi]);

  const tampil = compact ? daftar.slice(0, 3) : daftar;

  const mintaLokasi = () => {
    if (!('geolocation' in navigator)) {
      setStatusLokasi('error');
      return;
    }
    setStatusLokasi('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLokasi({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setStatusLokasi('idle');
      },
      () => {
        setStatusLokasi('error');
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 0 },
    );
  };

  const jarakKe = (item: Faskes): number | null => {
    if (!lokasi || item.latitude === null || item.longitude === null) return null;
    return hitungJarakKm(lokasi.lat, lokasi.lon, item.latitude, item.longitude);
  };

  const formatJarak = (jarak: number): string => {
    if (jarak < 1) {
      const meter = Math.max(10, Math.round((jarak * 1000) / 10) * 10);
      return t('faskes.distanceM', { value: meter });
    }
    return t('faskes.distanceKm', {
      value: jarak < 10 ? jarak.toFixed(1) : Math.round(jarak),
    });
  };

  return (
    <section
      className={
        compact
          ? 'mt-6 border-t border-[#e5ebf1] pt-5'
          : 'mb-6 rounded-2xl border border-[#e4ebf2] bg-white p-7 shadow-[0_8px_24px_rgba(35,68,105,0.06)] max-[560px]:p-5'
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[19px] font-bold leading-snug text-[#24466e]">
            {compact ? t('faskes.resultTitle') : t('faskes.title')}
          </h2>
          <p className="mt-1.5 mb-0 max-w-[760px] text-sm leading-relaxed text-[#647b96]">
            {compact ? t('faskes.resultText') : t('faskes.text')}
          </p>
        </div>
        {compact && (
          <Link
            className="shrink-0 text-sm font-extrabold text-[#244b75] no-underline hover:underline"
            to="/rekomendasi-lab"
          >
            {t('faskes.viewAll')}
          </Link>
        )}
      </div>

      {items === null ? (
        <p className="mt-4 rounded-xl bg-[#edf4fa] p-4 text-sm text-[#345575]">
          {t('faskes.loading')}
        </p>
      ) : gagal ? (
        <p className="mt-4 rounded-xl bg-[#fff0ef] p-4 text-sm text-[#9d3333]" role="alert">
          {t('faskes.error')}
        </p>
      ) : (
        <>
          <div className="mt-4 grid gap-3 rounded-xl border border-[#dce5ee] bg-[#f8fafc] p-4">
            <div className="flex flex-wrap items-end gap-3">
              <label className="grid min-w-[190px] flex-1 gap-1.5 text-xs font-bold text-[#24466e]">
                {t('faskes.filterCity')}
                <select
                  className="min-h-11 rounded-lg border border-[#dce5ee] bg-white px-3 text-sm font-normal text-[#203f66]"
                  value={kota}
                  onChange={(event) => setKota(event.target.value)}
                >
                  <option value="">{t('faskes.allCities')}</option>
                  {daftarKota.map((namaKota) => (
                    <option key={namaKota} value={namaKota}>
                      {namaKota}
                    </option>
                  ))}
                </select>
              </label>

              {!compact && (
                <label className="grid min-w-[190px] flex-1 gap-1.5 text-xs font-bold text-[#24466e]">
                  {t('faskes.filterService')}
                  <input
                    className="min-h-11 rounded-lg border border-[#dce5ee] bg-white px-3 text-sm font-normal text-[#203f66]"
                    value={layanan}
                    onChange={(event) => setLayanan(event.target.value)}
                    placeholder={t('faskes.servicePlaceholder')}
                  />
                </label>
              )}

              <button
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[#294c75] bg-[#203f66] px-4 text-sm font-bold text-white transition-colors hover:bg-[#315b8a] disabled:opacity-60"
                type="button"
                disabled={statusLokasi === 'loading'}
                onClick={mintaLokasi}
              >
                {statusLokasi === 'loading'
                  ? t('faskes.locationLoading')
                  : t('faskes.useLocation')}
              </button>

              {lokasi && (
                <button
                  className="min-h-11 text-sm font-bold text-[#254a73] underline"
                  type="button"
                  onClick={() => {
                    setLokasi(null);
                    setStatusLokasi('idle');
                  }}
                >
                  {t('faskes.resetLocation')}
                </button>
              )}
            </div>

            {!compact && (
              <div className="flex flex-wrap gap-5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#24466e]">
                  <input
                    className="h-4 w-4 accent-[#254a73]"
                    type="checkbox"
                    checked={anonim}
                    onChange={(event) => setAnonim(event.target.checked)}
                  />
                  {t('faskes.filterAnonim')}
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-[#24466e]">
                  <input
                    className="h-4 w-4 accent-[#254a73]"
                    type="checkbox"
                    checked={tesMandiri}
                    onChange={(event) => setTesMandiri(event.target.checked)}
                  />
                  {t('faskes.filterTesMandiri')}
                </label>
              </div>
            )}

            <p className="m-0 text-xs leading-relaxed text-[#647b96]">
              {lokasi ? t('faskes.locationActive') : t('faskes.locationPrivacy')}
            </p>
            {statusLokasi === 'error' && (
              <p className="m-0 text-xs font-bold text-[#a12c2c]" role="alert">
                {t('faskes.locationError')}
              </p>
            )}
          </div>

          {daftar.length === 0 ? (
            <p className="mt-4 rounded-xl border border-[#e4ebf2] bg-white p-4 text-sm leading-relaxed text-[#647b96]">
              {t('faskes.empty')}
            </p>
          ) : (
            <>
              <FaskesOverviewMap
                compact={compact}
                emptyText={t('faskes.overviewEmpty')}
                items={tampil}
                label={t('faskes.mapLabel')}
                lokasi={lokasi}
                note={t('faskes.overviewNote')}
                userLabel={t('faskes.yourLocation')}
              />
              <p className="mb-2 mt-4 text-xs font-bold text-[#647b96]">
                {compact && daftar.length > tampil.length
                  ? t('faskes.topResults', {
                      count: tampil.length,
                      total: daftar.length,
                    })
                  : t('faskes.count', { count: daftar.length })}
              </p>
              <div className="grid gap-3">
                {tampil.map((item) => {
                  const jarak = jarakKe(item);
                  const punyaKoordinat = item.latitude !== null && item.longitude !== null;
                  const petaLuar = urlPetaLuar(item);
                  return (
                    <article
                      className="rounded-xl border border-[#dce5ee] bg-[#f8fafc] p-4"
                      key={item.id}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="m-0 text-base font-bold text-[#24466e]">
                            {item.nama}
                          </h3>
                          <p className="m-0 mt-1 text-xs text-[#647b96]">
                            {t(JENIS_KEYS[item.jenis])} · {item.kota}
                            {item.provinsi ? `, ${item.provinsi}` : ''}
                          </p>
                        </div>
                        {jarak !== null && (
                          <span className="rounded-full bg-[#e9f0f7] px-3 py-1 text-xs font-bold text-[#254a73]">
                            {formatJarak(jarak)}
                          </span>
                        )}
                      </div>

                      <p className="mb-0 mt-2 text-sm leading-relaxed text-[#345575]">
                        {item.alamat}
                      </p>

                      {(item.anonim || item.tes_mandiri) && (
                        <p className="mb-0 mt-2 flex flex-wrap gap-2 text-xs font-bold text-[#254a73]">
                          {item.anonim && (
                            <span className="rounded-full bg-[#e6f2ea] px-2.5 py-1">
                              {t('faskes.anonymousBadge')}
                            </span>
                          )}
                          {item.tes_mandiri && (
                            <span className="rounded-full bg-[#fff3d6] px-2.5 py-1">
                              {t('faskes.selfTestBadge')}
                            </span>
                          )}
                        </p>
                      )}

                      {(item.layanan ?? []).length > 0 && (
                        <p className="mb-0 mt-2 text-xs leading-relaxed text-[#647b96]">
                          <b className="font-bold text-[#24466e]">
                            {t('faskes.servicesLabel')}:
                          </b>{' '}
                          {(item.layanan ?? []).join(', ')}
                        </p>
                      )}
                      {item.kontak && (
                        <p className="mb-0 mt-1 text-xs leading-relaxed text-[#647b96]">
                          <b className="font-bold text-[#24466e]">
                            {t('faskes.contactLabel')}:
                          </b>{' '}
                          {item.kontak}
                        </p>
                      )}
                      {item.jam_operasional && (
                        <p className="mb-0 mt-1 text-xs leading-relaxed text-[#647b96]">
                          <b className="font-bold text-[#24466e]">
                            {t('faskes.hoursLabel')}:
                          </b>{' '}
                          {item.jam_operasional}
                        </p>
                      )}
                      <p className="mb-0 mt-2 text-[11px] text-[#7a8fa6]">
                        {t('faskes.verified', { date: item.tanggal_verifikasi })}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-bold">
                        {punyaKoordinat && (
                          <button
                            className="text-[#254a73] underline"
                            type="button"
                            onClick={() =>
                              setPetaTerbuka(petaTerbuka === item.id ? null : item.id)
                            }
                          >
                            {petaTerbuka === item.id
                              ? t('faskes.hideMap')
                              : t('faskes.showMap')}
                          </button>
                        )}
                        {petaLuar && (
                          <a
                            className="text-[#254a73] underline"
                            href={petaLuar}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {t('faskes.openMap')}
                          </a>
                        )}
                        {!punyaKoordinat && (
                          <span className="font-normal text-[#7a8fa6]">
                            {t('faskes.noCoordinates')}
                          </span>
                        )}
                      </div>

                      {petaTerbuka === item.id &&
                        item.latitude !== null &&
                        item.longitude !== null && (
                          <div>
                            <FaskesMap
                              label={t('faskes.mapTitle', { name: item.nama })}
                              latitude={item.latitude}
                              longitude={item.longitude}
                              nama={item.nama}
                            />
                            <p className="mb-0 mt-1.5 text-[11px] text-[#7a8fa6]">
                              {t('faskes.mapNote')}
                            </p>
                          </div>
                        )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
