import React, { useEffect, useMemo, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap
} from '@vis.gl/react-google-maps';
import { RentalBooking, StoreLocationConfig, Vehicle } from '../types/rental';
import {
  OFFICIAL_STORE_ADDRESS,
  OFFICIAL_STORE_NAME,
  VUNG_TAU_AREA_CENTER,
  GoogleMapsApiBoundary,
  isVerifiedStoreCoords,
  useGoogleMapsConfig
} from './GoogleMapsProvider';
import { MapPin, Navigation, Radio, X, AlertCircle, Bike, Clock, Phone, RefreshCw } from 'lucide-react';

interface LiveFleetMapPanelProps {
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  storeLocation?: StoreLocationConfig;
  focusedBookingId?: string | null;
  onSelectBooking?: (bookingId: string | null) => void;
  onRefreshBookingLocation?: (bookingId: string) => void;
  heightClassName?: string;
  headerRightPaddingClass?: string;
  externalPanSeq?: number;
}

const MapCameraController: React.FC<{ target: { lat: number; lng: number } | null; panSeq: number }> = ({
  target,
  panSeq
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;
    map.panTo(target);
  }, [map, target, panSeq]);

  return null;
};

interface ActiveRentalMarkerProps {
  booking: RentalBooking;
  vehicle?: Vehicle;
  isSelected: boolean;
  onSelect: () => void;
  onClose: () => void;
}

const ActiveRentalMarker: React.FC<ActiveRentalMarkerProps> = ({
  booking,
  vehicle,
  isSelected,
  onSelect,
  onClose
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  if (
    typeof booking.latitude !== 'number' ||
    !Number.isFinite(booking.latitude) ||
    typeof booking.longitude !== 'number' ||
    !Number.isFinite(booking.longitude)
  ) {
    return null;
  }

  const lat = booking.latitude;
  const lng = booking.longitude;
  const position = { lat, lng };

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        onClick={onSelect}
        title={`Live Location · ${booking.vehicleName} (${vehicle?.plateNumber || booking.bookingCode})`}
        zIndex={isSelected ? 60 : 25}
      >
        <div className="relative flex flex-col items-center cursor-pointer select-none -translate-y-2">
          <div
            className={`px-2 py-0.5 rounded-md shadow-lg border text-[10px] font-bold whitespace-nowrap flex items-center gap-1.5 transition-transform ${
              isSelected
                ? 'bg-[#6A1B1A] text-[#F6DD86] border-[#D4AF37] scale-110'
                : 'bg-[#FAF8F5] text-[#6A1B1A] border-[#D4AF37] hover:scale-105'
            }`}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Live Location</span>
            <span className="font-mono text-[9px] opacity-85">
              {vehicle?.plateNumber || booking.bookingCode}
            </span>
          </div>

          <div
            className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shadow-xl border-2 ${
              isSelected
                ? 'bg-[#D4AF37] border-[#6A1B1A] text-[#521312]'
                : 'bg-[#6A1B1A] border-[#D4AF37] text-[#F6DD86]'
            }`}
          >
            <Bike className="w-4 h-4" />
          </div>
          <div className="w-2.5 h-2.5 bg-[#6A1B1A] rotate-45 -mt-1.5 border-r border-b border-[#D4AF37]" />
        </div>
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={290} onCloseClick={onClose}>
          <div className="p-1 text-[#2C2C2C] space-y-1.5 min-w-[220px]">
            <div className="flex items-center justify-between gap-2 border-b border-[#E8DDD3] pb-1.5">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Location
              </span>
              <span className="font-mono text-[11px] font-bold text-[#6A1B1A]">
                {booking.bookingCode}
              </span>
            </div>

            <div className="font-serif font-bold text-xs text-[#6A1B1A]">
              {booking.vehicleName}
            </div>

            <div className="text-[11px] space-y-0.5 text-[#2C2C2C]/85">
              <div>
                <strong>Biển số:</strong>{' '}
                <span className="font-mono font-semibold">{vehicle?.plateNumber || '72C1-VT'}</span>
              </div>
              <div>
                <strong>Khách thuê:</strong> {booking.customerName}
              </div>
              <div className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#6A1B1A]" />
                <span className="font-mono">{booking.customerPhone}</span>
              </div>
              {booking.locationLabel && (
                <div className="flex items-start gap-1 pt-0.5 text-[#6A1B1A]">
                  <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-[#C5A059]" />
                  <span>{booking.locationLabel}</span>
                </div>
              )}
            </div>

            <div className="pt-1 border-t border-[#E8DDD3] flex items-center justify-between text-[10px] font-mono text-[#2C2C2C]/65">
              <span>
                {lat.toFixed(5)}, {lng.toFixed(5)}
              </span>
              {booking.lastLocationUpdatedAt && (
                <span>{booking.lastLocationUpdatedAt}</span>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface InnerLiveMapProps {
  activeRentals: RentalBooking[];
  vehicles: Vehicle[];
  storeLocation?: StoreLocationConfig;
  selectedBookingId: string | null;
  onSelectBooking: (id: string | null) => void;
  heightClassName: string;
  panSeq: number;
  mapId: string;
}

const InnerLiveMap: React.FC<InnerLiveMapProps> = ({
  activeRentals,
  vehicles,
  storeLocation,
  selectedBookingId,
  onSelectBooking,
  heightClassName,
  panSeq,
  mapId
}) => {
  const status = useApiLoadingStatus();
  const [hqMarkerRef, hqMarker] = useAdvancedMarkerRef();
  const [hqInfoOpen, setHqInfoOpen] = useState(false);

  const verifiedStore = isVerifiedStoreCoords(storeLocation) ? storeLocation : null;

  const selectedBooking = useMemo(
    () => activeRentals.find((b) => b.id === selectedBookingId) || null,
    [activeRentals, selectedBookingId]
  );

  const panTarget = useMemo(() => {
    if (
      selectedBooking &&
      typeof selectedBooking.latitude === 'number' &&
      typeof selectedBooking.longitude === 'number'
    ) {
      return { lat: selectedBooking.latitude, lng: selectedBooking.longitude };
    }
    return null;
  }, [selectedBooking, panSeq]);

  const initialCenter = useMemo(() => {
    const firstWithCoords = activeRentals.find(
      (b) => typeof b.latitude === 'number' && typeof b.longitude === 'number'
    );
    if (selectedBooking && typeof selectedBooking.latitude === 'number' && typeof selectedBooking.longitude === 'number') {
      return { lat: selectedBooking.latitude, lng: selectedBooking.longitude };
    }
    if (firstWithCoords && typeof firstWithCoords.latitude === 'number' && typeof firstWithCoords.longitude === 'number') {
      return { lat: firstWithCoords.latitude, lng: firstWithCoords.longitude };
    }
    if (verifiedStore) {
      return { lat: verifiedStore.latitude, lng: verifiedStore.longitude };
    }
    return VUNG_TAU_AREA_CENTER;
  }, [activeRentals, selectedBooking, verifiedStore]);

  if (status === APILoadingStatus.LOADING || status === APILoadingStatus.NOT_LOADED) {
    return (
      <div className={`${heightClassName} w-full rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] flex flex-col items-center justify-center p-6 text-center space-y-2 animate-pulse`}>
        <div className="w-9 h-9 border-2 border-[#6A1B1A] border-t-[#D4AF37] rounded-full animate-spin" />
        <p className="text-xs font-serif font-semibold text-[#6A1B1A]">
          Đang tải bản đồ định vị Google Maps...
        </p>
      </div>
    );
  }

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className={`${heightClassName} w-full rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] flex flex-col items-center justify-center p-6 text-center space-y-3`}>
        <AlertCircle className="w-8 h-8 text-[#6A1B1A]" />
        <h4 className="text-sm font-serif font-bold text-[#6A1B1A]">
          Không thể tải bản đồ Google Maps
        </h4>
        <p className="text-xs text-[#2C2C2C]/75 max-w-md">
          Vui lòng kiểm tra kết nối mạng, hạn mức API hoặc cấu hình Google Maps JavaScript API.
        </p>
        {activeRentals.length > 0 && (
          <div className="w-full max-w-lg text-left space-y-2 pt-2">
            {activeRentals.map((b) => (
              <div key={b.id} className="p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-[#6A1B1A]">{b.vehicleName} ({b.bookingCode})</div>
                  <div className="text-[11px] text-[#2C2C2C]/70">{b.locationLabel || 'Vũng Tàu'}</div>
                </div>
                <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                  {typeof b.latitude === 'number' && typeof b.longitude === 'number'
                    ? `${b.latitude.toFixed(4)}, ${b.longitude.toFixed(4)}`
                    : 'Đang đồng bộ'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${heightClassName} w-full rounded-2xl overflow-hidden border border-[#D4AF37]/40 shadow-inner bg-[#EFE9E1]`}>
      <GoogleMap
        mapId={mapId}
        defaultCenter={initialCenter}
        defaultZoom={14}
        gestureHandling="greedy"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        style={{ width: '100%', height: '100%' }}
      >
        <MapCameraController target={panTarget} panSeq={panSeq} />

        {/* Verified Store HQ Marker (only shown after Admin verification) */}
        {verifiedStore && (
          <>
            <AdvancedMarker
              ref={hqMarkerRef}
              position={{ lat: verifiedStore.latitude, lng: verifiedStore.longitude }}
              onClick={() => setHqInfoOpen(true)}
              title={`${verifiedStore.name || OFFICIAL_STORE_NAME} - ${verifiedStore.address || OFFICIAL_STORE_ADDRESS}`}
              zIndex={15}
            >
              <Pin
                background="#D4AF37"
                borderColor="#6A1B1A"
                glyphColor="#521312"
                glyphText="HA"
              />
            </AdvancedMarker>

            {hqInfoOpen && hqMarker && (
              <InfoWindow anchor={hqMarker} maxWidth={260} onCloseClick={() => setHqInfoOpen(false)}>
                <div className="p-1 text-xs text-[#2C2C2C] space-y-1">
                  <div className="font-serif font-bold text-[#6A1B1A]">
                    {verifiedStore.name || OFFICIAL_STORE_NAME} (Cửa Hàng Chính)
                  </div>
                  <div className="text-[11px] text-[#2C2C2C]/80">
                    {verifiedStore.address || OFFICIAL_STORE_ADDRESS}
                  </div>
                  <div className="text-[11px] font-mono font-semibold text-[#6A1B1A]">
                    Hotline 24/7: 0934 355 577
                  </div>
                </div>
              </InfoWindow>
            )}
          </>
        )}

        {/* Active Rental Live Location Markers */}
        {activeRentals.map((booking) => (
          <ActiveRentalMarker
            key={booking.id}
            booking={booking}
            vehicle={vehicles.find((v) => v.id === booking.vehicleId)}
            isSelected={selectedBookingId === booking.id}
            onSelect={() => onSelectBooking(booking.id)}
            onClose={() => onSelectBooking(null)}
          />
        ))}
      </GoogleMap>
    </div>
  );
};

export const LiveFleetMapPanel: React.FC<LiveFleetMapPanelProps> = ({
  bookings,
  vehicles,
  storeLocation,
  focusedBookingId = null,
  onSelectBooking,
  onRefreshBookingLocation,
  heightClassName = 'h-[400px] sm:h-[460px]',
  headerRightPaddingClass = '',
  externalPanSeq = 0
}) => {
  const { hasApiKey, mapId } = useGoogleMapsConfig();
  const activeRentals = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.rentalStatus === 'active' &&
          typeof b.latitude === 'number' &&
          Number.isFinite(b.latitude) &&
          typeof b.longitude === 'number' &&
          Number.isFinite(b.longitude)
      ),
    [bookings]
  );

  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(
    focusedBookingId || activeRentals[0]?.id || null
  );
  const [panSeq, setPanSeq] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  useEffect(() => {
    if (focusedBookingId) {
      setInternalSelectedId(focusedBookingId);
    }
  }, [focusedBookingId]);

  const effectiveSelectedId =
    internalSelectedId && activeRentals.some((b) => b.id === internalSelectedId)
      ? internalSelectedId
      : activeRentals[0]?.id || null;

  const handleSelect = (id: string | null) => {
    setInternalSelectedId(id);
    onSelectBooking?.(id);
  };

  const handleManualRefresh = () => {
    if (!effectiveSelectedId || !onRefreshBookingLocation) return;
    setIsSpinning(true);
    setPanSeq((prev) => prev + 1);
    onRefreshBookingLocation(effectiveSelectedId);
    setTimeout(() => setIsSpinning(false), 450);
  };

  return (
    <div className="rounded-3xl bg-[#FFFDF9] border border-[#D4AF37]/45 shadow-xl overflow-hidden text-[#2C2C2C]">
      {/* Header Bar */}
      <div className={`px-5 py-4 bg-gradient-to-r from-[#521312] via-[#6A1B1A] to-[#521312] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${headerRightPaddingClass}`}>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-200 text-[10px] font-bold uppercase tracking-wider">
              <Radio className="w-3 h-3 animate-pulse" />
              Live Location · GPS Fleet
            </span>
            <span className="text-[11px] font-mono text-[#F4E8C1]">
              {activeRentals.length} xe đang di chuyển
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-serif font-bold text-[#F6DD86]">
            Bản Đồ Định Vị Xe Đang Thuê (Real-Time)
          </h3>
        </div>

        <div className="text-[11px] text-white/80 flex items-center gap-1.5">
          <Navigation className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Theo dõi tín hiệu vị trí khu vực Vũng Tàu</span>
        </div>
      </div>

      {/* Active Rentals Chips */}
      <div className="px-5 py-3 bg-[#FAF8F5] border-b border-[#E8DDD3] flex items-center gap-2 overflow-x-auto">
        {activeRentals.length === 0 ? (
          <div className="text-xs text-[#2C2C2C]/65 flex items-center gap-2 py-1">
            <MapPin className="w-4 h-4 text-[#C5A059]" />
            <span>Hiện chưa có đơn thuê xe ở trạng thái Active có tọa độ trực tuyến.</span>
          </div>
        ) : (
          activeRentals.map((b) => {
            const veh = vehicles.find((v) => v.id === b.vehicleId);
            const active = effectiveSelectedId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => handleSelect(b.id)}
                className={`px-3 py-1.5 rounded-xl border text-xs transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
                  active
                    ? 'bg-[#6A1B1A] text-[#F6DD86] border-[#D4AF37] shadow-md font-bold'
                    : 'bg-white text-[#2C2C2C] border-[#E8DDD3] hover:border-[#D4AF37]'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{veh?.plateNumber || b.bookingCode}</span>
                <span className={`text-[10px] ${active ? 'text-white/80' : 'text-[#2C2C2C]/60'}`}>
                  · {b.vehicleName.split(' ').slice(0, 3).join(' ')}
                </span>
              </button>
            );
          })
        )}
      </div>

      {/* Map Viewport */}
      <div className="p-4">
        {!hasApiKey ? (
          <div className={`${heightClassName} w-full rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] flex flex-col items-center justify-center p-6 text-center space-y-3`}>
            <AlertCircle className="w-8 h-8 text-[#6A1B1A]" />
            <h4 className="text-sm font-serif font-bold text-[#6A1B1A]">
              Bản đồ hiện chưa được cấu hình. Vui lòng liên hệ quản trị viên.
            </h4>
            <p className="text-xs text-[#2C2C2C]/75 max-w-md">
              Vui lòng thiết lập biến môi trường <code className="font-mono bg-white px-1.5 py-0.5 rounded border">VITE_GOOGLE_MAPS_API_KEY</code> để kích hoạt bản đồ định vị Google Maps.
            </p>
            {activeRentals.length > 0 && (
              <div className="w-full max-w-lg text-left space-y-2 pt-2">
                {activeRentals.map((b) => (
                  <div key={b.id} className="p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#6A1B1A]">{b.vehicleName} ({b.bookingCode})</div>
                      <div className="text-[11px] text-[#2C2C2C]/70">{b.locationLabel || 'Vũng Tàu'}</div>
                    </div>
                    <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                      {b.latitude?.toFixed(4)}, {b.longitude?.toFixed(4)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <GoogleMapsApiBoundary>
            <InnerLiveMap
              activeRentals={activeRentals}
              vehicles={vehicles}
              storeLocation={storeLocation}
              selectedBookingId={effectiveSelectedId}
              onSelectBooking={handleSelect}
              heightClassName={heightClassName}
              panSeq={panSeq + externalPanSeq}
              mapId={mapId}
            />
          </GoogleMapsApiBoundary>
        )}
      </div>

      {/* Live Telemetry Footer */}
      {effectiveSelectedId && (
        (() => {
          const current = activeRentals.find((b) => b.id === effectiveSelectedId);
          if (!current) return null;
          return (
            <div className="px-5 py-3 bg-[#FAF8F5] border-t border-[#E8DDD3] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-[#6A1B1A]">
                <MapPin className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span className="font-semibold">{current.vehicleName}:</span>
                <span className="text-[#2C2C2C]/80">{current.locationLabel || 'TP. Vũng Tàu'}</span>
              </div>
              <div className="flex items-center gap-2.5 font-mono text-[11px] text-[#2C2C2C]/75">
                <span>
                  Lat: <strong>{current.latitude?.toFixed(5)}</strong> · Lng: <strong>{current.longitude?.toFixed(5)}</strong>
                </span>
                {current.lastLocationUpdatedAt && (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <Clock className="w-3 h-3" />
                    {current.lastLocationUpdatedAt}
                  </span>
                )}
                {onRefreshBookingLocation && (
                  <button
                    type="button"
                    onClick={handleManualRefresh}
                    aria-label={`Cập nhật vị trí GPS cho đơn ${current.bookingCode}`}
                    title={`Cập nhật vị trí GPS ngay (${current.bookingCode})`}
                    className="p-1.5 rounded-lg bg-[#6A1B1A] hover:bg-[#521312] text-[#F6DD86] border border-[#D4AF37]/60 shadow-sm transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSpinning ? 'animate-spin' : ''}`} />
                  </button>
                )}
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
};

interface LiveRentalMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  storeLocation?: StoreLocationConfig;
  focusedBookingId?: string | null;
  onRefreshBookingLocation?: (bookingId: string) => void;
}

export const LiveRentalMapModal: React.FC<LiveRentalMapModalProps> = ({
  isOpen,
  onClose,
  bookings,
  vehicles,
  storeLocation,
  focusedBookingId,
  onRefreshBookingLocation
}) => {
  const activeRentals = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.rentalStatus === 'active' &&
          typeof b.latitude === 'number' &&
          Number.isFinite(b.latitude) &&
          typeof b.longitude === 'number' &&
          Number.isFinite(b.longitude)
      ),
    [bookings]
  );

  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    focusedBookingId || activeRentals[0]?.id || null
  );
  const [modalSpinning, setModalSpinning] = useState(false);
  const [modalPanSeq, setModalPanSeq] = useState(0);

  useEffect(() => {
    if (focusedBookingId) {
      setSelectedBookingId(focusedBookingId);
    }
  }, [focusedBookingId]);

  const targetBookingId =
    selectedBookingId && activeRentals.some((b) => b.id === selectedBookingId)
      ? selectedBookingId
      : activeRentals[0]?.id || null;

  if (!isOpen) return null;

  const handleModalRefresh = () => {
    if (!targetBookingId || !onRefreshBookingLocation) return;
    setModalSpinning(true);
    setModalPanSeq((prev) => prev + 1);
    onRefreshBookingLocation(targetBookingId);
    setTimeout(() => setModalSpinning(false), 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-3xl shadow-2xl">
        <div className="absolute top-3.5 right-3.5 z-20 flex items-center gap-2">
          {onRefreshBookingLocation && targetBookingId && (
            <button
              type="button"
              onClick={handleModalRefresh}
              aria-label="Làm mới vị trí GPS"
              title="Cập nhật vị trí GPS ngay"
              className="p-2 rounded-full bg-black/45 hover:bg-[#D4AF37] text-[#F6DD86] hover:text-[#521312] border border-[#D4AF37]/60 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${modalSpinning ? 'animate-spin' : ''}`} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bản đồ"
            className="p-2 rounded-full bg-black/45 hover:bg-black/70 text-white border border-white/20 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <LiveFleetMapPanel
          bookings={bookings}
          vehicles={vehicles}
          storeLocation={storeLocation}
          focusedBookingId={targetBookingId}
          onSelectBooking={(id) => setSelectedBookingId(id)}
          onRefreshBookingLocation={onRefreshBookingLocation}
          heightClassName="h-[380px] sm:h-[460px]"
          headerRightPaddingClass="pr-24"
          externalPanSeq={modalPanSeq}
        />
      </div>
    </div>
  );
};
