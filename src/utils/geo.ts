/**
 * Perhitungan jarak geografis sederhana untuk halaman faskes.
 *
 * Fungsi ini murni dan hanya dipakai di browser. Koordinat pengguna tidak
 * pernah dikirim ke server (PRIV-6).
 */

const JARI_JARI_BUMI_KM = 6371;

const keRadian = (derajat: number): number => (derajat * Math.PI) / 180;

/**
 * Menghitung jarak antara dua titik dengan rumus haversine.
 * Hasil dalam kilometer (bisa desimal).
 */
export function hitungJarakKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = keRadian(lat2 - lat1);
  const dLon = keRadian(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(keRadian(lat1)) *
      Math.cos(keRadian(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return JARI_JARI_BUMI_KM * c;
}
