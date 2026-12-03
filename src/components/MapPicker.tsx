import { useEffect } from 'react';
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import { OSM_ATTRIBUTION, OSM_TILE_URL } from '../utils/map';
import 'leaflet/dist/leaflet.css';

const PUSAT_AWAL: [number, number] = [-6.872, 107.542];

function bacaKoordinat(latitude: string, longitude: string): [number, number] | null {
  if (!latitude.trim() || !longitude.trim()) return null;
  const lat = Number(latitude.replace(',', '.'));
  const lon = Number(longitude.replace(',', '.'));
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return [lat, lon];
}

function KlikPeta({ onPick }: { onPick: (lat: number, lon: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function IkutiKoordinat({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    map.setView([lat, lon], Math.max(map.getZoom(), 14));
  }, [lat, lon, map]);
  return null;
}

/**
 * Pemilih koordinat faskes berbasis peta untuk halaman admin.
 *
 * Klik peta akan mengisi latitude/longitude. Nilai tetap bisa diketik manual
 * di kolom input. Tidak ada data yang dikirim ke server selain saat admin
 * menyimpan formulir faskes.
 */
export default function MapPicker({
  latitude,
  longitude,
  onChange,
}: {
  latitude: string;
  longitude: string;
  onChange: (latitude: string, longitude: string) => void;
}) {
  const posisi = bacaKoordinat(latitude, longitude);

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-xs leading-relaxed text-[#647b96]">
          Klik peta untuk mengisi latitude dan longitude. Geser atau zoom peta bila perlu.
          Angka tetap bisa diketik manual.
        </p>
        {posisi && (
          <button
            className="text-xs font-bold text-[#a12c2c] underline"
            type="button"
            onClick={() => onChange('', '')}
          >
            Hapus koordinat
          </button>
        )}
      </div>

      <div
        aria-label="Peta pemilih koordinat faskes"
        className="relative z-0 overflow-hidden rounded-xl border border-[#dce5ee] bg-white"
        role="region"
      >
        <MapContainer
          center={posisi ?? PUSAT_AWAL}
          className="h-[320px] w-full"
          scrollWheelZoom={false}
          zoom={posisi ? 14 : 11}
        >
          <TileLayer attribution={OSM_ATTRIBUTION} url={OSM_TILE_URL} />
          <KlikPeta
            onPick={(lat, lon) => onChange(lat.toFixed(6), lon.toFixed(6))}
          />
          {posisi && (
            <>
              <CircleMarker
                center={posisi}
                pathOptions={{
                  color: '#203f66',
                  fillColor: '#d4a51c',
                  fillOpacity: 1,
                  weight: 2,
                }}
                radius={10}
              />
              <IkutiKoordinat lat={posisi[0]} lon={posisi[1]} />
            </>
          )}
        </MapContainer>
      </div>

      <p className="m-0 text-xs text-[#7a8fa6]">
        {posisi
          ? `Titik dipilih: ${posisi[0]}, ${posisi[1]}`
          : 'Belum ada titik yang dipilih. Klik peta atau isi angka di atas.'}
      </p>
    </div>
  );
}
