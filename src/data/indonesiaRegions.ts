export type IndonesiaTimezone = 'WIB' | 'WITA' | 'WIT';

export interface IndonesiaRegion {
  id: string;
  name: string;
  province: string;
  timezone: IndonesiaTimezone;
  ianaTimezone: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura';
  utcOffsetHours: 7 | 8 | 9;
  latitude: number;
  longitude: number;
}

type RawRegion = [
  id: string,
  name: string,
  province: string,
  timezone: IndonesiaTimezone,
  latitude: number,
  longitude: number,
];

const TIMEZONE_META: Record<
  IndonesiaTimezone,
  { ianaTimezone: IndonesiaRegion['ianaTimezone']; utcOffsetHours: 7 | 8 | 9 }
> = {
  WIB: { ianaTimezone: 'Asia/Jakarta', utcOffsetHours: 7 },
  WITA: { ianaTimezone: 'Asia/Makassar', utcOffsetHours: 8 },
  WIT: { ianaTimezone: 'Asia/Jayapura', utcOffsetHours: 9 },
};

const RAW_INDONESIA_REGIONS: RawRegion[] = [
  // DKI Jakarta & Banten
  ['jkt-pusat', 'Jakarta Pusat', 'DKI Jakarta', 'WIB', -6.1754, 106.8272],
  ['jkt-selatan', 'Jakarta Selatan', 'DKI Jakarta', 'WIB', -6.2615, 106.8106],
  ['jkt-timur', 'Jakarta Timur', 'DKI Jakarta', 'WIB', -6.225, 106.9004],
  ['jkt-barat', 'Jakarta Barat', 'DKI Jakarta', 'WIB', -6.1683, 106.7588],
  ['jkt-utara', 'Jakarta Utara', 'DKI Jakarta', 'WIB', -6.1384, 106.8639],
  ['tangerang', 'Kota Tangerang', 'Banten', 'WIB', -6.1783, 106.6319],
  ['tangsel', 'Tangerang Selatan', 'Banten', 'WIB', -6.2886, 106.7179],
  ['serang', 'Kota Serang', 'Banten', 'WIB', -6.1149, 106.1502],
  ['cilegon', 'Kota Cilegon', 'Banten', 'WIB', -6.0023, 106.0112],
  ['lebak', 'Kab. Lebak (Rangkasbitung)', 'Banten', 'WIB', -6.3596, 106.2484],

  // Jawa Barat
  ['bekasi', 'Kota Bekasi', 'Jawa Barat', 'WIB', -6.2383, 106.9756],
  ['kab-bekasi', 'Kab. Bekasi (Cikarang)', 'Jawa Barat', 'WIB', -6.3646, 107.1725],
  ['depok', 'Kota Depok', 'Jawa Barat', 'WIB', -6.4025, 106.7942],
  ['bogor', 'Kota Bogor', 'Jawa Barat', 'WIB', -6.5971, 106.806],
  ['bandung', 'Kota Bandung', 'Jawa Barat', 'WIB', -6.9175, 107.6191],
  ['cimahi', 'Kota Cimahi', 'Jawa Barat', 'WIB', -6.8722, 107.5425],
  ['karawang', 'Kab. Karawang', 'Jawa Barat', 'WIB', -6.3227, 107.3376],
  ['purwakarta', 'Kab. Purwakarta', 'Jawa Barat', 'WIB', -6.5561, 107.4439],
  ['subang', 'Kab. Subang', 'Jawa Barat', 'WIB', -6.5716, 107.7587],
  ['cirebon', 'Kota Cirebon', 'Jawa Barat', 'WIB', -6.732, 108.5523],
  ['indramayu', 'Kab. Indramayu', 'Jawa Barat', 'WIB', -6.3276, 108.3249],
  ['sukabumi', 'Kota Sukabumi', 'Jawa Barat', 'WIB', -6.9277, 106.93],
  ['cianjur', 'Kab. Cianjur', 'Jawa Barat', 'WIB', -6.8168, 107.1425],
  ['garut', 'Kab. Garut', 'Jawa Barat', 'WIB', -7.2279, 107.9087],
  ['tasikmalaya', 'Kota Tasikmalaya', 'Jawa Barat', 'WIB', -7.3274, 108.2207],
  ['ciamis', 'Kab. Ciamis', 'Jawa Barat', 'WIB', -7.3258, 108.3534],

  // Jawa Tengah & DI Yogyakarta
  ['semarang', 'Kota Semarang', 'Jawa Tengah', 'WIB', -6.9667, 110.4167],
  ['salatiga', 'Kota Salatiga', 'Jawa Tengah', 'WIB', -7.3305, 110.5084],
  ['surakarta', 'Kota Surakarta (Solo)', 'Jawa Tengah', 'WIB', -7.5755, 110.8243],
  ['magelang', 'Kota Magelang', 'Jawa Tengah', 'WIB', -7.4797, 110.2177],
  ['pekalongan', 'Kota Pekalongan', 'Jawa Tengah', 'WIB', -6.8898, 109.6746],
  ['tegal', 'Kota Tegal', 'Jawa Tengah', 'WIB', -6.8694, 109.1402],
  ['brebes', 'Kab. Brebes', 'Jawa Tengah', 'WIB', -6.8706, 109.0447],
  ['banyumas', 'Kab. Banyumas (Purwokerto)', 'Jawa Tengah', 'WIB', -7.4243, 109.2302],
  ['cilacap', 'Kab. Cilacap', 'Jawa Tengah', 'WIB', -7.7279, 109.0059],
  ['kebumen', 'Kab. Kebumen', 'Jawa Tengah', 'WIB', -7.6687, 109.6522],
  ['kudus', 'Kab. Kudus', 'Jawa Tengah', 'WIB', -6.8048, 110.8405],
  ['jepara', 'Kab. Jepara', 'Jawa Tengah', 'WIB', -6.5888, 110.6684],
  ['pati', 'Kab. Pati', 'Jawa Tengah', 'WIB', -6.7559, 111.038],
  ['rembang', 'Kab. Rembang', 'Jawa Tengah', 'WIB', -6.7086, 111.3414],
  ['klaten', 'Kab. Klaten', 'Jawa Tengah', 'WIB', -7.7058, 110.6063],
  ['yogyakarta', 'Kota Yogyakarta', 'DI Yogyakarta', 'WIB', -7.7956, 110.3695],
  ['sleman', 'Kab. Sleman', 'DI Yogyakarta', 'WIB', -7.7162, 110.3556],
  ['bantul', 'Kab. Bantul', 'DI Yogyakarta', 'WIB', -7.8879, 110.3289],

  // Jawa Timur
  ['surabaya', 'Kota Surabaya', 'Jawa Timur', 'WIB', -7.2575, 112.7521],
  ['sidoarjo', 'Kab. Sidoarjo', 'Jawa Timur', 'WIB', -7.4478, 112.7183],
  ['gresik', 'Kab. Gresik', 'Jawa Timur', 'WIB', -7.1566, 112.6555],
  ['malang', 'Kota Malang', 'Jawa Timur', 'WIB', -7.9666, 112.6326],
  ['batu', 'Kota Batu', 'Jawa Timur', 'WIB', -7.8671, 112.5239],
  ['mojokerto', 'Kota Mojokerto', 'Jawa Timur', 'WIB', -7.4722, 112.4336],
  ['jombang', 'Kab. Jombang', 'Jawa Timur', 'WIB', -7.5469, 112.2331],
  ['kediri', 'Kota Kediri', 'Jawa Timur', 'WIB', -7.848, 112.0178],
  ['blitar', 'Kota Blitar', 'Jawa Timur', 'WIB', -8.0955, 112.1609],
  ['tulungagung', 'Kab. Tulungagung', 'Jawa Timur', 'WIB', -8.0657, 111.9024],
  ['madiun', 'Kota Madiun', 'Jawa Timur', 'WIB', -7.6298, 111.5239],
  ['ponorogo', 'Kab. Ponorogo', 'Jawa Timur', 'WIB', -7.8651, 111.4696],
  ['pasuruan', 'Kota Pasuruan', 'Jawa Timur', 'WIB', -7.6453, 112.9075],
  ['probolinggo', 'Kota Probolinggo', 'Jawa Timur', 'WIB', -7.7543, 113.2159],
  ['jember', 'Kab. Jember', 'Jawa Timur', 'WIB', -8.1845, 113.6681],
  ['banyuwangi', 'Kab. Banyuwangi', 'Jawa Timur', 'WIB', -8.2192, 114.3691],
  ['lamongan', 'Kab. Lamongan', 'Jawa Timur', 'WIB', -7.1187, 112.4167],
  ['tuban', 'Kab. Tuban', 'Jawa Timur', 'WIB', -6.8976, 112.0649],
  ['bojonegoro', 'Kab. Bojonegoro', 'Jawa Timur', 'WIB', -7.1502, 111.8817],
  ['bangkalan', 'Kab. Bangkalan', 'Jawa Timur', 'WIB', -7.0456, 112.7351],
  ['sumenep', 'Kab. Sumenep', 'Jawa Timur', 'WIB', -7.0079, 113.8594],

  // Sumatra
  ['banda-aceh', 'Kota Banda Aceh', 'Aceh', 'WIB', 5.5483, 95.3238],
  ['lhokseumawe', 'Kota Lhokseumawe', 'Aceh', 'WIB', 5.1801, 97.1507],
  ['medan', 'Kota Medan', 'Sumatera Utara', 'WIB', 3.5952, 98.6722],
  ['binjai', 'Kota Binjai', 'Sumatera Utara', 'WIB', 3.6001, 98.4854],
  ['pematangsiantar', 'Kota Pematangsiantar', 'Sumatera Utara', 'WIB', 2.9595, 99.0687],
  ['padangsidimpuan', 'Kota Padangsidimpuan', 'Sumatera Utara', 'WIB', 1.3792, 99.273],
  ['padang', 'Kota Padang', 'Sumatera Barat', 'WIB', -0.9471, 100.4172],
  ['bukittinggi', 'Kota Bukittinggi', 'Sumatera Barat', 'WIB', -0.3055, 100.3692],
  ['pekanbaru', 'Kota Pekanbaru', 'Riau', 'WIB', 0.5071, 101.4478],
  ['dumai', 'Kota Dumai', 'Riau', 'WIB', 1.667, 101.4472],
  ['batam', 'Kota Batam', 'Kepulauan Riau', 'WIB', 1.0456, 104.0305],
  ['tanjungpinang', 'Kota Tanjungpinang', 'Kepulauan Riau', 'WIB', 0.9186, 104.4665],
  ['jambi', 'Kota Jambi', 'Jambi', 'WIB', -1.6101, 103.6131],
  ['bengkulu', 'Kota Bengkulu', 'Bengkulu', 'WIB', -3.7928, 102.2608],
  ['palembang', 'Kota Palembang', 'Sumatera Selatan', 'WIB', -2.9761, 104.7754],
  ['lubuklinggau', 'Kota Lubuklinggau', 'Sumatera Selatan', 'WIB', -3.2967, 102.8617],
  ['pangkalpinang', 'Kota Pangkalpinang', 'Kepulauan Bangka Belitung', 'WIB', -2.1316, 106.1169],
  ['bandar-lampung', 'Kota Bandar Lampung', 'Lampung', 'WIB', -5.4292, 105.261],
  ['metro', 'Kota Metro', 'Lampung', 'WIB', -5.1131, 105.3067],

  // Kalimantan Barat & Tengah (WIB)
  ['pontianak', 'Kota Pontianak', 'Kalimantan Barat', 'WIB', -0.0263, 109.3425],
  ['singkawang', 'Kota Singkawang', 'Kalimantan Barat', 'WIB', 0.9093, 108.9846],
  ['palangkaraya', 'Kota Palangka Raya', 'Kalimantan Tengah', 'WIB', -2.2161, 113.9139],
  ['sampit', 'Kab. Kotawaringin Timur (Sampit)', 'Kalimantan Tengah', 'WIB', -2.5315, 112.9496],

  // Kalimantan Selatan, Timur & Utara (WITA)
  ['banjarmasin', 'Kota Banjarmasin', 'Kalimantan Selatan', 'WITA', -3.3186, 114.5944],
  ['banjarbaru', 'Kota Banjarbaru', 'Kalimantan Selatan', 'WITA', -3.4404, 114.8321],
  ['samarinda', 'Kota Samarinda', 'Kalimantan Timur', 'WITA', -0.5022, 117.1536],
  ['balikpapan', 'Kota Balikpapan', 'Kalimantan Timur', 'WITA', -1.2379, 116.8529],
  ['bontang', 'Kota Bontang', 'Kalimantan Timur', 'WITA', 0.1333, 117.5],
  ['tarakan', 'Kota Tarakan', 'Kalimantan Utara', 'WITA', 3.3274, 117.5785],
  ['tanjung-selor', 'Kab. Bulungan (Tanjung Selor)', 'Kalimantan Utara', 'WITA', 2.8375, 117.3653],

  // Bali, NTB & NTT (WITA)
  ['denpasar', 'Kota Denpasar', 'Bali', 'WITA', -8.6705, 115.2126],
  ['singaraja', 'Kab. Buleleng (Singaraja)', 'Bali', 'WITA', -8.112, 115.0882],
  ['mataram', 'Kota Mataram', 'Nusa Tenggara Barat', 'WITA', -8.5833, 116.1167],
  ['bima', 'Kota Bima', 'Nusa Tenggara Barat', 'WITA', -8.46, 118.7267],
  ['kupang', 'Kota Kupang', 'Nusa Tenggara Timur', 'WITA', -10.1772, 123.607],
  ['labuan-bajo', 'Kab. Manggarai Barat (Labuan Bajo)', 'Nusa Tenggara Timur', 'WITA', -8.4964, 119.8877],
  ['ende', 'Kab. Ende', 'Nusa Tenggara Timur', 'WITA', -8.8432, 121.6623],

  // Sulawesi (WITA)
  ['makassar', 'Kota Makassar', 'Sulawesi Selatan', 'WITA', -5.1477, 119.4327],
  ['parepare', 'Kota Parepare', 'Sulawesi Selatan', 'WITA', -4.0135, 119.6255],
  ['palopo', 'Kota Palopo', 'Sulawesi Selatan', 'WITA', -2.9925, 120.1969],
  ['mamuju', 'Kab. Mamuju', 'Sulawesi Barat', 'WITA', -2.677, 118.8871],
  ['palu', 'Kota Palu', 'Sulawesi Tengah', 'WITA', -0.8917, 119.8707],
  ['kendari', 'Kota Kendari', 'Sulawesi Tenggara', 'WITA', -3.9985, 122.5129],
  ['baubau', 'Kota Baubau', 'Sulawesi Tenggara', 'WITA', -5.4666, 122.6167],
  ['gorontalo', 'Kota Gorontalo', 'Gorontalo', 'WITA', 0.5435, 123.0568],
  ['manado', 'Kota Manado', 'Sulawesi Utara', 'WITA', 1.4748, 124.8421],
  ['bitung', 'Kota Bitung', 'Sulawesi Utara', 'WITA', 1.4404, 125.1217],

  // Maluku & Papua (WIT)
  ['ambon', 'Kota Ambon', 'Maluku', 'WIT', -3.6954, 128.1814],
  ['tual', 'Kota Tual', 'Maluku', 'WIT', -5.6301, 132.7495],
  ['ternate', 'Kota Ternate', 'Maluku Utara', 'WIT', 0.7893, 127.3637],
  ['tidore', 'Kota Tidore Kepulauan', 'Maluku Utara', 'WIT', 0.6778, 127.4025],
  ['sorong', 'Kota Sorong', 'Papua Barat Daya', 'WIT', -0.8762, 131.2558],
  ['manokwari', 'Kab. Manokwari', 'Papua Barat', 'WIT', -0.8615, 134.062],
  ['nabire', 'Kab. Nabire', 'Papua Tengah', 'WIT', -3.3682, 135.496],
  ['timika', 'Kab. Mimika (Timika)', 'Papua Tengah', 'WIT', -4.5468, 136.8874],
  ['jayapura', 'Kota Jayapura', 'Papua', 'WIT', -2.5916, 140.669],
  ['wamena', 'Kab. Jayawijaya (Wamena)', 'Papua Pegunungan', 'WIT', -4.0954, 138.9498],
  ['merauke', 'Kab. Merauke', 'Papua Selatan', 'WIT', -8.4932, 140.4018],
];

export const INDONESIA_REGIONS: IndonesiaRegion[] = RAW_INDONESIA_REGIONS.map(
  ([id, name, province, timezone, latitude, longitude]) => ({
    id,
    name,
    province,
    timezone,
    ianaTimezone: TIMEZONE_META[timezone].ianaTimezone,
    utcOffsetHours: TIMEZONE_META[timezone].utcOffsetHours,
    latitude,
    longitude,
  })
);

export const DEFAULT_INDONESIA_REGION: IndonesiaRegion = INDONESIA_REGIONS[0];

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

export function findNearestIndonesianRegion(
  latitude: number,
  longitude: number
): { region: IndonesiaRegion; distanceKm: number; isWithinIndonesia: boolean } {
  let nearest = INDONESIA_REGIONS[0];
  let minDistance = Number.POSITIVE_INFINITY;

  for (const region of INDONESIA_REGIONS) {
    const dist = haversineDistanceKm(latitude, longitude, region.latitude, region.longitude);
    if (dist < minDistance) {
      minDistance = dist;
      nearest = region;
    }
  }

  return {
    region: nearest,
    distanceKm: Math.round(minDistance * 10) / 10,
    isWithinIndonesia: minDistance <= 450,
  };
}

export function inferTimezoneFromLongitude(longitude: number): IndonesiaTimezone {
  if (longitude >= 127) return 'WIT';
  if (longitude >= 114.5) return 'WITA';
  return 'WIB';
}

export function searchIndonesianRegions(
  query: string,
  timezoneFilter: IndonesiaTimezone | 'ALL' = 'ALL'
): IndonesiaRegion[] {
  const normalized = query.trim().toLowerCase();
  return INDONESIA_REGIONS.filter((region) => {
    if (timezoneFilter !== 'ALL' && region.timezone !== timezoneFilter) {
      return false;
    }
    if (!normalized) return true;
    return (
      region.name.toLowerCase().includes(normalized) ||
      region.province.toLowerCase().includes(normalized) ||
      region.timezone.toLowerCase().includes(normalized)
    );
  });
}
