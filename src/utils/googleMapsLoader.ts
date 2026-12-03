import { StoreLocationConfig } from '../types/rental';

export const VUNG_TAU_AREA_CENTER = {
  lat: 10.346,
  lng: 107.084
} as const;

export const OFFICIAL_STORE_NAME = 'Hoàng Anh Vũng Tàu';
export const OFFICIAL_STORE_ADDRESS =
  '119/7 Hoàng Hoa Thám, Phường Thắng Tam, TP. Vũng Tàu';

export const DEFAULT_STORE_LOCATION_CONFIG: StoreLocationConfig = {
  name: OFFICIAL_STORE_NAME,
  address: OFFICIAL_STORE_ADDRESS,
  verifiedByAdmin: false
};

const PLACEHOLDER_KEYS = new Set([
  'YOUR_GOOGLE_MAPS_API_KEY',
  'MY_GOOGLE_MAPS_API_KEY',
  'YOUR_API_KEY',
  'REPLACE_ME',
  'API_KEY'
]);

const PLACEHOLDER_MAP_IDS = new Set([
  'YOUR_GOOGLE_MAPS_MAP_ID',
  'YOUR_MAP_ID',
  'REPLACE_ME'
]);

export function isValidGoogleMapsKey(key: string | undefined): key is string {
  if (!key) return false;
  const trimmed = key.trim();
  if (!trimmed || trimmed.length < 15) return false;
  if (PLACEHOLDER_KEYS.has(trimmed.toUpperCase())) return false;
  return true;
}

export function getConfiguredGoogleMapsApiKey(): string {
  const rawKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const trimmed = rawKey.trim();
  return isValidGoogleMapsKey(trimmed) ? trimmed : '';
}

export function getConfiguredGoogleMapsMapId(): string {
  const rawMapId = (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined) || '';
  const trimmed = rawMapId.trim();
  if (!trimmed || PLACEHOLDER_MAP_IDS.has(trimmed.toUpperCase())) {
    return 'DEMO_MAP_ID';
  }
  return trimmed;
}

export function isVerifiedStoreCoords(
  store?: StoreLocationConfig | null
): store is StoreLocationConfig & { latitude: number; longitude: number } {
  return Boolean(
    store &&
      store.verifiedByAdmin &&
      typeof store.latitude === 'number' &&
      Number.isFinite(store.latitude) &&
      typeof store.longitude === 'number' &&
      Number.isFinite(store.longitude)
  );
}

// Single session lazy-activation flag so Maps script is only requested when user enters a map surface
let mapsActivated = false;
const activationListeners = new Set<() => void>();

export function hasActivatedGoogleMaps(): boolean {
  return mapsActivated;
}

export function activateGoogleMapsLoader(): void {
  if (mapsActivated) return;
  mapsActivated = true;
  activationListeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // ignore listener error
    }
  });
}

export function subscribeGoogleMapsActivation(listener: () => void): () => void {
  activationListeners.add(listener);
  return () => {
    activationListeners.delete(listener);
  };
}
