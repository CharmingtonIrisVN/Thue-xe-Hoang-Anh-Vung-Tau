import { RentalBooking } from '../types/rental';

export const VUNG_TAU_HQ_COORDS = {
  lat: 10.3396,
  lng: 107.0837
} as const;

export interface LiveWaypoint {
  lat: number;
  lng: number;
  label: string;
}

export const VUNG_TAU_LIVE_ROUTE_WAYPOINTS: LiveWaypoint[] = [
  { lat: 10.3342, lng: 107.0908, label: 'Đường Thùy Vân - Bãi Sau (Gần KS Mường Thanh)' },
  { lat: 10.3268, lng: 107.0861, label: 'Mũi Nghinh Phong - Cổng Trời Vũng Tàu' },
  { lat: 10.3292, lng: 107.0789, label: 'Đường Hạ Long - Bãi Dứa Vũng Tàu' },
  { lat: 10.3422, lng: 107.0725, label: 'Công Viên Bãi Trước - Đường Quang Trung' },
  { lat: 10.3516, lng: 107.0688, label: 'Đường Trần Phú - Bến Tàu Cáp Treo' },
  { lat: 10.3405, lng: 107.0802, label: 'Đường Hoàng Hoa Thám - Bãi Sau Vũng Tàu' },
  { lat: 10.3396, lng: 107.0837, label: 'Khu vực 119/7 Hoàng Hoa Thám - Vũng Tàu' }
];

function hashBookingSeed(bookingId: string): number {
  let hash = 0;
  for (let i = 0; i < bookingId.length; i += 1) {
    hash = (hash * 31 + bookingId.charCodeAt(i)) % 100000;
  }
  return hash;
}

export function getInitialCoordinatesForBooking(booking: Pick<RentalBooking, 'id' | 'rentalStatus' | 'notes'>): {
  latitude: number;
  longitude: number;
  locationLabel: string;
  lastLocationUpdatedAt: string;
} {
  const nowLabel = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  if (booking.rentalStatus !== 'active') {
    return {
      latitude: VUNG_TAU_HQ_COORDS.lat,
      longitude: VUNG_TAU_HQ_COORDS.lng,
      locationLabel: 'Trụ sở Hoàng Anh 119/7 Hoàng Hoa Thám',
      lastLocationUpdatedAt: nowLabel
    };
  }

  const seed = hashBookingSeed(booking.id);
  const wp = VUNG_TAU_LIVE_ROUTE_WAYPOINTS[seed % VUNG_TAU_LIVE_ROUTE_WAYPOINTS.length];
  const jitterLat = ((seed % 7) - 3) * 0.00025;
  const jitterLng = (((seed >> 2) % 7) - 3) * 0.00025;

  return {
    latitude: Number((wp.lat + jitterLat).toFixed(6)),
    longitude: Number((wp.lng + jitterLng).toFixed(6)),
    locationLabel: wp.label,
    lastLocationUpdatedAt: nowLabel
  };
}

export function backfillBookingCoordinates(bookings: RentalBooking[]): RentalBooking[] {
  return bookings.map((b) => {
    if (
      typeof b.latitude === 'number' &&
      Number.isFinite(b.latitude) &&
      typeof b.longitude === 'number' &&
      Number.isFinite(b.longitude)
    ) {
      return b;
    }
    const coords = getInitialCoordinatesForBooking(b);
    return {
      ...b,
      ...coords
    };
  });
}

function computeSteppedBooking(b: RentalBooking, effectiveStep: number, nowLabel: string): RentalBooking {
  const seed = hashBookingSeed(b.id);
  const totalWps = VUNG_TAU_LIVE_ROUTE_WAYPOINTS.length;
  const progress = (effectiveStep + seed) / 6;
  const wpIdx = Math.floor(progress) % totalWps;
  const nextWpIdx = (wpIdx + 1) % totalWps;
  const frac = progress - Math.floor(progress);

  const fromWp = VUNG_TAU_LIVE_ROUTE_WAYPOINTS[wpIdx];
  const toWp = VUNG_TAU_LIVE_ROUTE_WAYPOINTS[nextWpIdx];

  // Smooth coastal loop interpolation with subtle per-vehicle offset so markers never overlap identically
  const offsetLat = ((seed % 5) - 2) * 0.00018;
  const offsetLng = (((seed >> 3) % 5) - 2) * 0.00018;

  const nextLat = fromWp.lat + (toWp.lat - fromWp.lat) * frac + offsetLat;
  const nextLng = fromWp.lng + (toWp.lng - fromWp.lng) * frac + offsetLng;

  return {
    ...b,
    latitude: Number(nextLat.toFixed(6)),
    longitude: Number(nextLng.toFixed(6)),
    locationLabel: frac < 0.5 ? fromWp.label : toWp.label,
    lastLocationUpdatedAt: nowLabel
  };
}

export function stepActiveBookingCoordinates(
  bookings: RentalBooking[],
  stepCount: number,
  bookingOffsets?: Record<string, number>
): RentalBooking[] {
  const nowLabel = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return bookings.map((b) => {
    if (b.rentalStatus !== 'active') return b;
    const offset = bookingOffsets?.[b.id] ?? 0;
    return computeSteppedBooking(b, stepCount + offset, nowLabel);
  });
}

export function stepSingleBookingCoordinates(
  bookings: RentalBooking[],
  targetBookingId: string,
  effectiveStep: number
): RentalBooking[] {
  const nowLabel = new Date().toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });

  return bookings.map((b) => {
    if (b.id !== targetBookingId || b.rentalStatus !== 'active') return b;
    return computeSteppedBooking(b, effectiveStep, nowLabel);
  });
}
