import { useEffect, useMemo } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { OSM_ATTRIBUTION, OSM_TILE_URL } from '../utils/map';
import type { Faskes } from '../types/database';
import 'leaflet/dist/leaflet.css';

const PUSAT_AWAL: [number, number] = [-2.5489, 118.0149];

type Koordinat = { lat: number; lon: number };

function SesuaikanTampilan({ posisi }: { posisi: Array<[number, number]> }) {
  const map = useMap();
  useEffect(() => {
    if (posisi.length === 0) return;
    map.invalidateSize();
    if (posisi.length === 1) {
      map.setView(posisi[0], 14);
      return;
    }
    map.fitBounds(posisi, { padding: [32, 32] });
  }, [map, posisi]);
  return null;
}

/**
 * Peta sebaran faskes yang sedang ditampilkan.
 *
 * Hanya faskes dengan koordinat yang digambar. Lokasi pengguna (bila ada)
 * dipakai sebagai titik hijau dan hanya hidup di state React.
 */
export default function FaskesOverviewMap({
  items,
  lokasi,
  label,
  note,
  emptyText,
  userLabel,
  compact = false,
}: {
  items: Faskes[];
  lokasi: Koordinat | null;
  label: string;
  note: string;
  emptyText: string;
  userLabel: string;
  compact?: boolean;
}) {
  const posisi = useMemo(
    () =>
      items
        .filter(
          (item): item is Faskes & { latitude: number; longitude: number } =>
            item.latitude !== null && item.longitude !== null,
        )
        .map((item) => [item.latitude, item.longitude] as [number, number]),
    [items],
  );

  const semuaPosisi = useMemo(() => {
    const hasil = [...posisi];
    if (lokasi) hasil.push([lokasi.lat, lokasi.lon]);
    return hasil;
  }, [posisi, lokasi]);

  if (posisi.length === 0) {
    return (
      <p className="mt-4 rounded-xl border border-[#e4ebf2] bg-white p-4 text-sm leading-relaxed text-[#647b96]">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="mt-4">
      <div
        aria-label={label}
        className="relative z-0 overflow-hidden rounded-xl border border-[#dce5ee] bg-white"
        role="region"
      >
        <MapContainer
          center={semuaPosisi[0] ?? PUSAT_AWAL}
          className={compact ? 'h-[220px] w-full' : 'h-[300px] w-full'}
          scrollWheelZoom={false}
          zoom={12}
        >
          <TileLayer attribution={OSM_ATTRIBUTION} url={OSM_TILE_URL} />
          <SesuaikanTampilan posisi={semuaPosisi} />
          {items.map((item) =>
            item.latitude !== null && item.longitude !== null ? (
              <CircleMarker
                center={[item.latitude, item.longitude]}
                key={item.id}
                pathOptions={{
                  color: '#203f66',
                  fillColor: '#d4a51c',
                  fillOpacity: 1,
                  weight: 2,
                }}
                radius={9}
              >
                <Popup>
                  <b>{item.nama}</b>
                  <br />
                  {item.alamat}
                </Popup>
              </CircleMarker>
            ) : null,
          )}
          {lokasi && (
            <CircleMarker
              center={[lokasi.lat, lokasi.lon]}
              pathOptions={{
                color: '#1d6a41',
                fillColor: '#3aa76d',
                fillOpacity: 1,
                weight: 2,
              }}
              radius={8}
            >
              <Popup>{userLabel}</Popup>
            </CircleMarker>
          )}
        </MapContainer>
      </div>
      <p className="mb-0 mt-1.5 text-[11px] text-[#7a8fa6]">{note}</p>
    </div>
  );
}
