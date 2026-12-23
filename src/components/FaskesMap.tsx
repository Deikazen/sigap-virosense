import { useEffect } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import { OSM_ATTRIBUTION, OSM_TILE_URL } from '../utils/map';
import 'leaflet/dist/leaflet.css';

function SiapkanPeta() {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
  }, [map]);
  return null;
}

/**
 * Peta lokasi satu faskes untuk halaman pengguna.
 *
 * Tile OpenStreetMap baru diminta saat komponen ini dipasang, yaitu setelah
 * pengguna menekan tombol "Tampilkan peta".
 */
export default function FaskesMap({
  nama,
  latitude,
  longitude,
  label,
}: {
  nama: string;
  latitude: number;
  longitude: number;
  label: string;
}) {
  return (
    <div
      aria-label={label}
      className="relative z-0 mt-3 overflow-hidden rounded-lg border border-[#dce5ee] bg-white"
      role="region"
    >
      <MapContainer
        center={[latitude, longitude]}
        className="h-[240px] w-full"
        scrollWheelZoom={false}
        zoom={16}
      >
        <TileLayer attribution={OSM_ATTRIBUTION} url={OSM_TILE_URL} />
        <SiapkanPeta />
        <CircleMarker
          center={[latitude, longitude]}
          pathOptions={{
            color: '#203f66',
            fillColor: '#d4a51c',
            fillOpacity: 1,
            weight: 2,
          }}
          radius={10}
        >
          <Popup>{nama}</Popup>
        </CircleMarker>
      </MapContainer>
    </div>
  );
}
