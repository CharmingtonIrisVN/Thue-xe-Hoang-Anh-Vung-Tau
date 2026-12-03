import {
  LocationAuditHistoryItem,
  LocationPointType,
  LocationSourceType,
  RegionValidationResult,
  RentalLocation
} from '../types/location.types';
import { OFFICIAL_STORE_ADDRESS, VUNG_TAU_AREA_CENTER } from './googleMapsLoader';

// Geographic boundary guard radius (approx. Bà Rịa – Vũng Tàu delivery area).
// Used strictly to flag out-of-area locations (STATE-11), never as road distance or pricing.
const VUNG_TAU_DELIVERY_ZONE_RADIUS_KM = 28;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function computeGeoBoundingRadiusKm(
  latA: number,
  lngA: number,
  latB: number,
  lngB: number
): number {
  const earthRadiusKm = 6371;
  const dLat = toRadians(latB - latA);
  const dLng = toRadians(lngB - lngA);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(latA)) *
      Math.cos(toRadians(latB)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((earthRadiusKm * c).toFixed(1));
}

export function checkDeliveryRegionSupport(
  latitude: number,
  longitude: number
): RegionValidationResult {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return {
      isSupported: false,
      approxDistanceFromVungTauKm: 0,
      message: 'Tọa độ vị trí không hợp lệ.'
    };
  }

  const distKm = computeGeoBoundingRadiusKm(
    VUNG_TAU_AREA_CENTER.lat,
    VUNG_TAU_AREA_CENTER.lng,
    latitude,
    longitude
  );

  if (distKm > VUNG_TAU_DELIVERY_ZONE_RADIUS_KM) {
    return {
      isSupported: false,
      approxDistanceFromVungTauKm: distKm,
      message:
        'Vị trí đang chọn nằm ngoài khu vực giao xe tiêu chuẩn tại TP. Vũng Tàu. Phí giao xe sẽ được xác nhận sau khi nhân viên tiếp nhận địa chỉ.'
    };
  }

  return {
    isSupported: true,
    approxDistanceFromVungTauKm: distKm
  };
}

export function normalizeRentalLocation(
  input: Partial<RentalLocation> & { latitude: number; longitude: number },
  defaults?: {
    locationType?: LocationPointType;
    source?: LocationSourceType;
    confirmed?: boolean;
    updatedBy?: string;
  }
): RentalLocation {
  const lat = Number(Number(input.latitude).toFixed(6));
  const lng = Number(Number(input.longitude).toFixed(6));
  const cleanAddress =
    (input.address || '').trim() ||
    `Vị trí tại Vũng Tàu (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

  return {
    address: cleanAddress,
    detail: input.detail?.trim() || undefined,
    latitude: lat,
    longitude: lng,
    placeId: input.placeId,
    note: input.note?.trim() || undefined,
    confirmed: input.confirmed ?? defaults?.confirmed ?? false,
    locationType: input.locationType ?? defaults?.locationType,
    source: input.source ?? defaults?.source,
    updatedAt: input.updatedAt ?? new Date().toLocaleString('vi-VN'),
    updatedBy: input.updatedBy ?? defaults?.updatedBy
  };
}

export function buildGoogleMapsDirectionsUrl(
  destination: { lat?: number; lng?: number; address?: string },
  userConsentedOrigin?: { lat: number; lng: number } | null
): string {
  const destStr =
    typeof destination.lat === 'number' &&
    Number.isFinite(destination.lat) &&
    typeof destination.lng === 'number' &&
    Number.isFinite(destination.lng)
      ? `${destination.lat},${destination.lng}`
      : destination.address || OFFICIAL_STORE_ADDRESS;

  const params = new URLSearchParams({
    api: '1',
    destination: destStr,
    travelmode: 'two-wheeler'
  });

  if (
    userConsentedOrigin &&
    Number.isFinite(userConsentedOrigin.lat) &&
    Number.isFinite(userConsentedOrigin.lng)
  ) {
    params.set('origin', `${userConsentedOrigin.lat},${userConsentedOrigin.lng}`);
  }

  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function createLocationAdjustmentRecord(params: {
  actor: string;
  actorRole: 'admin' | 'mod' | 'customer';
  targetType: 'DELIVERY' | 'RETURN' | 'STORE';
  previousLocation?: RentalLocation | null;
  newLocation: RentalLocation;
  adjustmentReason: string;
}): LocationAuditHistoryItem {
  return {
    id: `loc-hist-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toLocaleString('vi-VN'),
    actor: params.actor,
    actorRole: params.actorRole,
    targetType: params.targetType,
    previousLocation: params.previousLocation ? { ...params.previousLocation } : null,
    newLocation: { ...params.newLocation },
    adjustmentReason: params.adjustmentReason.trim()
  };
}
