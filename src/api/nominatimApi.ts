export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type AddressResult = {
  label: string;
  shortLabel: string;
  latitude: number;
  longitude: number;
};

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org';
const DEFAULT_HEADERS = {
  'Accept-Language': 'en',
  'User-Agent': 'KPGDeliveryDemo/1.0',
};
const LOCAL_KPG_RESULTS: AddressResult[] = [
  {
    shortLabel: 'Rizal Workhouse',
    label: 'Rizal Workhouse, Ko Pha-ngan District, Surat Thani Province, Thailand',
    latitude: 9.7318753,
    longitude: 100.0135929,
  },
  {
    shortLabel: 'Haad Rin',
    label: 'Haad Rin, Ban Tai, Ko Pha-ngan District, Surat Thani Province, Thailand',
    latitude: 9.6767,
    longitude: 100.0667,
  },
  {
    shortLabel: 'Thong Sala',
    label: 'Thong Sala, Ko Pha-ngan District, Surat Thani Province, Thailand',
    latitude: 9.7089,
    longitude: 99.9874,
  },
];

function formatResult(result: any): AddressResult {
  const address = result.address ?? {};
  const displayName = String(result.display_name ?? 'Unknown location');
  const title =
    address.amenity ??
    address.shop ??
    address.building ??
    address.road ??
    displayName.split(',')[0] ??
    'Selected location';

  return {
    label: displayName,
    shortLabel: String(title),
    latitude: Number(result.lat),
    longitude: Number(result.lon),
  };
}

export async function reverseGeocode({
  latitude,
  longitude,
}: Coordinates): Promise<AddressResult> {
  const url =
    `${NOMINATIM_URL}/reverse?format=jsonv2&lat=${latitude}` +
    `&lon=${longitude}&zoom=18&addressdetails=1&email=demo%40kpg.local`;

  const response = await fetch(url, {
    headers: DEFAULT_HEADERS,
  });

  if (!response.ok) {
    throw new Error('Unable to find address for this location');
  }

  const data = await response.json();
  if (!data || data.error) {
    throw new Error('No address found for this location');
  }

  return formatResult(data);
}

export async function searchAddresses(query: string): Promise<AddressResult[]> {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length < 2) {
    return [];
  }

  const localMatches = LOCAL_KPG_RESULTS.filter((result) =>
    `${result.shortLabel} ${result.label}`.toLowerCase().includes(trimmedQuery.toLowerCase()),
  );
  const normalizedQuery = trimmedQuery.toLowerCase().includes('ko pha')
    ? trimmedQuery
    : `${trimmedQuery} Ko Pha-ngan Surat Thani Thailand`;
  const url =
    `${NOMINATIM_URL}/search?format=jsonv2&addressdetails=1&limit=8` +
    '&countrycodes=th&viewbox=99.91,9.84,100.12,9.62&bounded=0&email=demo%40kpg.local&q=' +
    encodeURIComponent(normalizedQuery);

  const response = await fetch(url, {
    headers: DEFAULT_HEADERS,
  });

  if (!response.ok) {
    throw new Error('Unable to search for addresses');
  }

  const data = await response.json();
  const remoteResults = Array.isArray(data) ? data.map(formatResult) : [];
  const merged = [...localMatches, ...remoteResults];
  const seen = new Set<string>();

  return merged.filter((result) => {
    const key = `${result.shortLabel}-${result.latitude.toFixed(4)}-${result.longitude.toFixed(4)}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}
