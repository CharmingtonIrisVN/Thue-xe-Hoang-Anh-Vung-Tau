export type LocationPointType = 'PICKUP' | 'RETURN' | 'DELIVERY' | 'STORE';

export type LocationSourceType =
  | 'google_autocomplete'
  | 'map_click'
  | 'current_location'
  | 'manual'
  | 'admin_adjusted';

export interface RentalLocation {
  address: string;
  detail?: string;
  latitude: number;
  longitude: number;
  placeId?: string;
  note?: string;
  confirmed: boolean;
  locationType?: LocationPointType;
  source?: LocationSourceType;
  updatedAt?: string;
  updatedBy?: string;
}

export interface LocationAuditHistoryItem {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: 'admin' | 'mod' | 'customer';
  targetType: 'DELIVERY' | 'RETURN' | 'STORE';
  previousLocation?: RentalLocation | null;
  newLocation: RentalLocation;
  adjustmentReason: string;
}

export type MapUIStateId =
  | 'STATE-01' // Missing or invalid API key
  | 'STATE-02' // Maps JS API loading
  | 'STATE-03' // Maps JS API loaded
  | 'STATE-04' // No location chosen yet
  | 'STATE-05' // Temporary point selected (unconfirmed)
  | 'STATE-06' // Confirmed point
  | 'STATE-07' // Address search 0 results
  | 'STATE-08' // Geolocation permission denied / unavailable
  | 'STATE-09' // Network / API failure
  | 'STATE-10' // Save error / validation failure
  | 'STATE-11' // Outside Vung Tau supported delivery region
  | 'STATE-12'; // Role permission denied

export interface RegionValidationResult {
  isSupported: boolean;
  approxDistanceFromVungTauKm: number;
  message?: string;
}
