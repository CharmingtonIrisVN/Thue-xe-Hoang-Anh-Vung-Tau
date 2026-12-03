import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  MapMouseEvent,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  APILoadingStatus,
  useMap,
  useMapsLibrary
} from '@vis.gl/react-google-maps';
import {
  LocationPointType,
  LocationSourceType,
  RentalLocation,
  StoreLocationConfig
} from '../types/rental';
import {
  GoogleMapsApiBoundary,
  OFFICIAL_STORE_ADDRESS,
  OFFICIAL_STORE_NAME,
  VUNG_TAU_AREA_CENTER,
  isVerifiedStoreCoords,
  useGoogleMapsConfig
} from './GoogleMapsProvider';
import {
  buildGoogleMapsDirectionsUrl,
  checkDeliveryRegionSupport,
  normalizeRentalLocation
} from '../utils/locationService';
import {
  MapPin,
  Navigation,
  Search,
  LocateFixed,
  CheckCircle2,
  X,
  AlertCircle,
  ExternalLink,
  Store,
  RotateCcw,
  Flag,
  WifiOff,
  ShieldAlert,
  AlertTriangle
} from 'lucide-react';

export { buildGoogleMapsDirectionsUrl };

export type LocationPickerMode = 'pickup' | 'return' | 'store' | 'view';

export interface MarkerLocations {
  store?: StoreLocationConfig;
  pickup?: RentalLocation | null;
  returnPoint?: RentalLocation | null;
}

export interface GoogleMapsLocationPickerProps {
  mode?: LocationPickerMode;
  initialLocation?: { lat: number; lng: number };
  selectedLocation?: RentalLocation | null;
  markerLocations?: MarkerLocations;
  onLocationChange?: (location: RentalLocation | null) => void;
  onConfirmLocation?: (location: RentalLocation) => void;
  onCancelSelection?: () => void;
  readonly?: boolean;
  canEdit?: boolean;
  permissionDeniedMessage?: string;
  saveError?: string;
  mapHeight?: string;
  zoom?: number;
  allowCurrentLocation?: boolean;
  allowAddressSearch?: boolean;
  showDirections?: boolean;
  confirmButtonLabel?: string;
  selectionTitle?: string;
  selectionSubtitle?: string;
}

const CameraPanController: React.FC<{
  target: { lat: number; lng: number } | null;
  panSeq: number;
  targetZoom?: number;
}> = ({ target, panSeq, targetZoom }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;
    map.panTo(target);
    if (typeof targetZoom === 'number') {
      map.setZoom(targetZoom);
    }
  }, [map, target, panSeq, targetZoom]);

  return null;
};

interface PlaceResultLike {
  id?: string;
  displayName?: string | null;
  formattedAddress?: string | null;
  location?: {
    lat: number | (() => number);
    lng: number | (() => number);
  } | null;
  fetchFields: (opts: { fields: string[] }) => Promise<unknown>;
}

interface AutocompleteSuggestionLike {
  placePrediction?: {
    placeId?: string;
    mainText?: { text?: string };
    secondaryText?: { text?: string };
    text?: { text?: string };
    toPlace: () => PlaceResultLike;
  };
}

interface PlacesLibraryLike {
  AutocompleteSessionToken?: new () => object;
  AutocompleteSuggestion?: {
    fetchAutocompleteSuggestions: (request: Record<string, unknown>) => Promise<{
      suggestions?: AutocompleteSuggestionLike[];
    }>;
  };
}

interface MarkerDragEventLike {
  latLng?: {
    lat: () => number;
    lng: () => number;
  } | null;
}

interface AutocompleteResultItem {
  id: string;
  primaryText: string;
  secondaryText?: string;
  suggestion: AutocompleteSuggestionLike;
}

const mapModeToPointType = (mode: LocationPickerMode): LocationPointType => {
  if (mode === 'return') return 'RETURN';
  if (mode === 'store') return 'STORE';
  return 'DELIVERY';
};

const GoogleMapsLocationPickerInner: React.FC<GoogleMapsLocationPickerProps> = ({
  mode = 'pickup',
  initialLocation,
  selectedLocation = null,
  markerLocations,
  onLocationChange,
  onConfirmLocation,
  onCancelSelection,
  readonly = false,
  canEdit = true,
  permissionDeniedMessage,
  saveError,
  mapHeight = 'h-[280px] sm:h-[340px] lg:h-[440px]',
  zoom = 14,
  allowCurrentLocation = true,
  allowAddressSearch = true,
  showDirections = true,
  confirmButtonLabel = 'XÁC NHẬN ĐỊA ĐIỂM',
  selectionTitle,
  selectionSubtitle
}) => {
  const { mapId } = useGoogleMapsConfig();
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  const isInteractive = !readonly && canEdit;

  const verifiedStore = isVerifiedStoreCoords(markerLocations?.store)
    ? markerLocations?.store
    : null;

  // Network connectivity listener (STATE-09)
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  // Pending selection state (STATE-05 until user explicitly confirms -> STATE-06)
  const [pendingLocation, setPendingLocation] = useState<RentalLocation | null>(
    selectedLocation ? { ...selectedLocation } : null
  );
  const [userGeoLocation, setUserGeoLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [validationError, setValidationError] = useState('');

  // Address Search via Places API (New) (STATE-07 for 0 results)
  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState<AutocompleteResultItem[]>([]);
  const [isSearchingPlaces, setIsSearchingPlaces] = useState(false);
  const [hasZeroSearchResults, setHasZeroSearchResults] = useState(false);
  const [placesWarning, setPlacesWarning] = useState('');
  const sessionTokenRef = useRef<object | null>(null);

  // Camera Pan Control
  const [panTarget, setPanTarget] = useState<{ lat: number; lng: number } | null>(null);
  const [panZoom, setPanZoom] = useState<number | undefined>(undefined);
  const [panSeq, setPanSeq] = useState(0);

  // Active Marker InfoWindows
  const [activeInfoWindow, setActiveInfoWindow] = useState<
    'store' | 'pickup' | 'return' | 'pending' | null
  >(null);

  const [storeMarkerRef, storeMarker] = useAdvancedMarkerRef();
  const [pickupMarkerRef, pickupMarker] = useAdvancedMarkerRef();
  const [returnMarkerRef, returnMarker] = useAdvancedMarkerRef();
  const [pendingMarkerRef, pendingMarker] = useAdvancedMarkerRef();

  // Keep synced when caller switches mode or updates external selectedLocation
  useEffect(() => {
    setPendingLocation(selectedLocation ? { ...selectedLocation } : null);
    setValidationError('');
  }, [selectedLocation, mode]);

  const defaultCenter = useMemo(() => {
    if (
      initialLocation &&
      Number.isFinite(initialLocation.lat) &&
      Number.isFinite(initialLocation.lng)
    ) {
      return initialLocation;
    }
    if (
      selectedLocation &&
      Number.isFinite(selectedLocation.latitude) &&
      Number.isFinite(selectedLocation.longitude)
    ) {
      return { lat: selectedLocation.latitude, lng: selectedLocation.longitude };
    }
    if (
      markerLocations?.pickup &&
      Number.isFinite(markerLocations.pickup.latitude) &&
      Number.isFinite(markerLocations.pickup.longitude)
    ) {
      return {
        lat: markerLocations.pickup.latitude,
        lng: markerLocations.pickup.longitude
      };
    }
    if (verifiedStore) {
      return { lat: verifiedStore.latitude, lng: verifiedStore.longitude };
    }
    return VUNG_TAU_AREA_CENTER;
  }, [initialLocation, selectedLocation, markerLocations?.pickup, verifiedStore]);

  const triggerPan = useCallback((coords: { lat: number; lng: number }, nextZoom?: number) => {
    setPanTarget(coords);
    setPanZoom(nextZoom);
    setPanSeq((prev) => prev + 1);
  }, []);

  // Places API New Autocomplete Suggestions with Session Token & Debounce
  useEffect(() => {
    if (!isInteractive || !allowAddressSearch || !placesLib || !isOnline) return;
    const trimmed = searchInput.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSearchingPlaces(false);
      setHasZeroSearchResults(false);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const typedPlacesLib = placesLib as unknown as PlacesLibraryLike;
        const AutocompleteSuggestion = typedPlacesLib.AutocompleteSuggestion;
        const AutocompleteSessionToken = typedPlacesLib.AutocompleteSessionToken;
        if (!AutocompleteSuggestion || !AutocompleteSessionToken) return;

        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }

        setIsSearchingPlaces(true);
        setPlacesWarning('');
        setHasZeroSearchResults(false);

        const response = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input: trimmed,
          sessionToken: sessionTokenRef.current,
          includedRegionCodes: ['VN'],
          language: 'vi',
          locationBias: {
            center: verifiedStore
              ? { lat: verifiedStore.latitude, lng: verifiedStore.longitude }
              : VUNG_TAU_AREA_CENTER,
            radius: 18000
          }
        });

        if (cancelled) return;
        const mapped: AutocompleteResultItem[] = (response.suggestions || [])
          .filter((s: AutocompleteSuggestionLike) => Boolean(s.placePrediction))
          .map((s: AutocompleteSuggestionLike, idx: number) => ({
            id: s.placePrediction?.placeId || `sug-${idx}`,
            primaryText:
              s.placePrediction?.mainText?.text ||
              s.placePrediction?.text?.text ||
              '',
            secondaryText: s.placePrediction?.secondaryText?.text || '',
            suggestion: s
          }));
        setSuggestions(mapped);
        setHasZeroSearchResults(mapped.length === 0);
      } catch {
        if (!cancelled) {
          setSuggestions([]);
          setHasZeroSearchResults(false);
          setPlacesWarning(
            'Không thể gợi ý địa chỉ tự động từ Google Places. Quý khách có thể chạm trực tiếp lên bản đồ hoặc nhập địa chỉ thủ công.'
          );
        }
      } finally {
        if (!cancelled) setIsSearchingPlaces(false);
      }
    }, 280);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchInput, isInteractive, allowAddressSearch, placesLib, verifiedStore, isOnline]);

  const handleSelectSuggestion = async (item: AutocompleteResultItem) => {
    if (!item.suggestion.placePrediction) return;
    try {
      const place = item.suggestion.placePrediction.toPlace();
      await place.fetchFields({
        fields: ['id', 'displayName', 'formattedAddress', 'location']
      });

      const loc = place.location;
      if (!loc) return;
      const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
      const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);

      const addressLabel =
        place.formattedAddress ||
        (place.displayName ? `${place.displayName}, Vũng Tàu` : item.primaryText);

      const nextLoc = normalizeRentalLocation(
        {
          address: addressLabel,
          detail: pendingLocation?.detail,
          latitude: lat,
          longitude: lng,
          placeId: place.id,
          confirmed: false
        },
        {
          locationType: mapModeToPointType(mode),
          source: 'google_autocomplete'
        }
      );

      setPendingLocation(nextLoc);
      setSearchInput(addressLabel);
      setSuggestions([]);
      setHasZeroSearchResults(false);
      setValidationError('');
      setActiveInfoWindow('pending');
      triggerPan({ lat: nextLoc.latitude, lng: nextLoc.longitude }, 16);
      onLocationChange?.(nextLoc);
    } catch {
      setPlacesWarning(
        'Không thể lấy tọa độ từ địa chỉ vừa chọn. Vui lòng chọn trực tiếp trên bản đồ.'
      );
    } finally {
      sessionTokenRef.current = null;
    }
  };

  const handleMapClick = (e: MapMouseEvent) => {
    if (!isInteractive) return;
    const latLng = e.detail?.latLng;
    if (!latLng) return;

    const lat = Number(latLng.lat.toFixed(6));
    const lng = Number(latLng.lng.toFixed(6));

    const fallbackLabel =
      pendingLocation?.address &&
      !pendingLocation.address.startsWith('Vị trí đã ghim') &&
      !pendingLocation.address.startsWith('Vị trí GPS hiện tại')
        ? pendingLocation.address
        : `Vị trí đã ghim tại Vũng Tàu (${lat.toFixed(5)}, ${lng.toFixed(5)})`;

    const nextPending = normalizeRentalLocation(
      {
        address: fallbackLabel,
        detail: pendingLocation?.detail,
        latitude: lat,
        longitude: lng,
        confirmed: false
      },
      {
        locationType: mapModeToPointType(mode),
        source: 'map_click'
      }
    );

    setPendingLocation(nextPending);
    setGeoError('');
    setValidationError('');
    setActiveInfoWindow('pending');
    onLocationChange?.(nextPending);
  };

  const handleMarkerDragEnd = (e: MarkerDragEventLike) => {
    if (!isInteractive || !e.latLng) return;
    const lat = Number(e.latLng.lat().toFixed(6));
    const lng = Number(e.latLng.lng().toFixed(6));

    const nextPending = normalizeRentalLocation(
      {
        address:
          pendingLocation?.address &&
          !pendingLocation.address.startsWith('Vị trí đã ghim') &&
          !pendingLocation.address.startsWith('Vị trí GPS hiện tại')
            ? pendingLocation.address
            : `Vị trí đã ghim tại Vũng Tàu (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
        detail: pendingLocation?.detail,
        latitude: lat,
        longitude: lng,
        placeId: pendingLocation?.placeId,
        confirmed: false
      },
      {
        locationType: mapModeToPointType(mode),
        source: (pendingLocation?.source as LocationSourceType) || 'map_click'
      }
    );

    setPendingLocation(nextPending);
    setValidationError('');
    setActiveInfoWindow('pending');
    onLocationChange?.(nextPending);
  };

  const handleUseCurrentLocation = () => {
    if (!isInteractive) return;
    setGeoError('');
    setValidationError('');

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoError(
        'Bạn chưa cấp quyền định vị. Vui lòng nhập địa chỉ hoặc chọn trực tiếp trên bản đồ.'
      );
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoLoading(false);
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        setUserGeoLocation({ lat, lng });

        const nextPending = normalizeRentalLocation(
          {
            address: `Vị trí GPS hiện tại (${lat.toFixed(5)}, ${lng.toFixed(5)})`,
            detail: pendingLocation?.detail,
            latitude: lat,
            longitude: lng,
            confirmed: false
          },
          {
            locationType: mapModeToPointType(mode),
            source: 'current_location'
          }
        );

        setPendingLocation(nextPending);
        setActiveInfoWindow('pending');
        triggerPan({ lat, lng }, 16);
        onLocationChange?.(nextPending);
      },
      () => {
        setGeoLoading(false);
        setGeoError(
          'Bạn chưa cấp quyền định vị. Vui lòng nhập địa chỉ hoặc chọn trực tiếp trên bản đồ.'
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleConfirmClick = () => {
    if (!pendingLocation) {
      setValidationError('Vui lòng chọn một điểm trên bản đồ trước khi xác nhận.');
      return;
    }
    if (!pendingLocation.address || !pendingLocation.address.trim()) {
      setValidationError('Vui lòng nhập tên địa điểm hoặc địa chỉ rõ ràng trước khi xác nhận.');
      return;
    }
    setValidationError('');
    const confirmed = normalizeRentalLocation(
      {
        ...pendingLocation,
        address: pendingLocation.address.trim(),
        detail: pendingLocation.detail?.trim() || undefined,
        confirmed: true
      },
      {
        locationType: mapModeToPointType(mode),
        source: pendingLocation.source || 'map_click'
      }
    );
    setPendingLocation(confirmed);
    onConfirmLocation?.(confirmed);
  };

  const handleCancelClick = () => {
    setPendingLocation(null);
    setSearchInput('');
    setSuggestions([]);
    setHasZeroSearchResults(false);
    setValidationError('');
    setActiveInfoWindow(null);
    onLocationChange?.(null);
    onCancelSelection?.();
  };

  const handleRecenter = () => {
    if (verifiedStore) {
      triggerPan({ lat: verifiedStore.latitude, lng: verifiedStore.longitude }, 15);
    } else {
      triggerPan(VUNG_TAU_AREA_CENTER, 14);
    }
  };

  const directionsTarget = useMemo(() => {
    if (pendingLocation) {
      return {
        lat: pendingLocation.latitude,
        lng: pendingLocation.longitude,
        address: pendingLocation.address
      };
    }
    if (markerLocations?.pickup) {
      return {
        lat: markerLocations.pickup.latitude,
        lng: markerLocations.pickup.longitude,
        address: markerLocations.pickup.address
      };
    }
    if (verifiedStore) {
      return {
        lat: verifiedStore.latitude,
        lng: verifiedStore.longitude,
        address: verifiedStore.address
      };
    }
    return { address: OFFICIAL_STORE_ADDRESS };
  }, [pendingLocation, markerLocations?.pickup, verifiedStore]);

  const directionsHref = buildGoogleMapsDirectionsUrl(directionsTarget, userGeoLocation);

  const regionCheck = useMemo(() => {
    if (!pendingLocation) return null;
    return checkDeliveryRegionSupport(pendingLocation.latitude, pendingLocation.longitude);
  }, [pendingLocation]);

  const modeLabel =
    mode === 'return'
      ? 'Điểm Trả Xe'
      : mode === 'store'
      ? 'Vị Trí Cửa Hàng Chính Thức'
      : mode === 'view'
      ? 'Vị Trí Giao Nhận'
      : 'Điểm Giao / Nhận Xe';

  const pickupMarkerCoords =
    markerLocations?.pickup &&
    Number.isFinite(markerLocations.pickup.latitude) &&
    Number.isFinite(markerLocations.pickup.longitude)
      ? markerLocations.pickup
      : null;

  const returnMarkerCoords =
    markerLocations?.returnPoint &&
    Number.isFinite(markerLocations.returnPoint.latitude) &&
    Number.isFinite(markerLocations.returnPoint.longitude)
      ? markerLocations.returnPoint
      : null;

  return (
    <div className="rounded-2xl bg-[#FFFDF9] border border-[#D4AF37]/45 shadow-sm overflow-hidden">
      {/* Header & Controls Bar */}
      <div className="p-3.5 sm:p-4 bg-[#FAF8F5] border-b border-[#E8DDD3] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-serif font-bold text-[#6A1B1A]">
                {selectionTitle || `Bản Đồ Chọn ${modeLabel}`}
              </h4>
              <p className="text-[11px] text-[#2C2C2C]/70">
                {selectionSubtitle ||
                  (readonly
                    ? 'Chạm vào từng ghim màu để xem chi tiết tọa độ và địa điểm'
                    : 'Chạm lên bản đồ, kéo ghim hoặc tìm địa chỉ rồi bấm "Xác nhận địa điểm"')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {allowCurrentLocation && isInteractive && (
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl bg-[#6A1B1A] hover:bg-[#521312] text-[#F6DD86] text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-60"
              >
                <LocateFixed className={`w-3.5 h-3.5 ${geoLoading ? 'animate-spin' : ''}`} />
                <span>{geoLoading ? 'Đang định vị...' : 'SỬ DỤNG VỊ TRÍ HIỆN TẠI'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRecenter}
              title={verifiedStore ? 'Quay về cửa hàng Hoàng Anh' : 'Về trung tâm Vũng Tàu'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] rounded-xl bg-white border border-[#E8DDD3] hover:border-[#D4AF37] text-[#6A1B1A] text-[11px] font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{verifiedStore ? 'Quay về cửa hàng' : 'Vũng Tàu'}</span>
            </button>

            {showDirections && (
              <a
                href={directionsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] rounded-xl bg-[#D4AF37]/20 hover:bg-[#D4AF37]/35 border border-[#D4AF37]/60 text-[#521312] text-[11px] font-bold transition-colors"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>XEM CHỈ ĐƯỜNG</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>

        {/* STATE-12: Role Permission Notice */}
        {!canEdit && permissionDeniedMessage && (
          <div className="px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[11px] flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{permissionDeniedMessage}</span>
          </div>
        )}

        {/* Store Verification Notice if official coordinates are not yet confirmed by Admin */}
        {!verifiedStore && (
          <div className="px-3 py-2 rounded-xl bg-amber-50/90 border border-[#D4AF37]/40 text-[11px] text-[#521312] flex items-start gap-2">
            <Store className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
            <span>
              <strong>Cửa hàng chính thức:</strong> {OFFICIAL_STORE_ADDRESS}. Bản đồ đang đặt tâm tại khu vực Vũng Tàu (ghim cửa hàng sẽ hiển thị sau khi Admin xác minh tọa độ chính thức).
            </span>
          </div>
        )}

        {/* Address Search Input via Places API (New) */}
        {allowAddressSearch && isInteractive && (
          <div className="relative">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6A1B1A]/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nhập tên khách sạn, đường phố hoặc địa điểm tại Vũng Tàu…"
                className="w-full bg-white border border-[#E8DDD3] focus:border-[#D4AF37] rounded-xl pl-9 pr-9 py-2.5 text-xs text-[#2C2C2C] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setSuggestions([]);
                    setHasZeroSearchResults(false);
                  }}
                  aria-label="Xóa tìm kiếm địa chỉ"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {isSearchingPlaces && (
              <div className="mt-1.5 text-[11px] text-[#6A1B1A] flex items-center gap-1.5 px-1">
                <span className="w-3 h-3 border-2 border-[#6A1B1A] border-t-transparent rounded-full animate-spin" />
                <span>Đang tìm kiếm địa điểm tại Vũng Tàu...</span>
              </div>
            )}

            {suggestions.length > 0 && (
              <ul className="absolute left-0 right-0 top-full mt-1 z-30 bg-white border border-[#D4AF37]/60 rounded-xl shadow-xl max-h-56 overflow-y-auto divide-y divide-[#E8DDD3]">
                {suggestions.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectSuggestion(item)}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-[#FAF8F5] transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#6A1B1A] truncate">
                          {item.primaryText}
                        </div>
                        {item.secondaryText && (
                          <div className="text-[11px] text-[#2C2C2C]/65 truncate">
                            {item.secondaryText}
                          </div>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* STATE-07: Zero search results fallback (no fake suggestions) */}
            {!isSearchingPlaces && hasZeroSearchResults && searchInput.trim().length >= 2 && (
              <p className="mt-1.5 text-[11px] text-[#6A1B1A] bg-[#FAF8F5] border border-[#D4AF37]/45 rounded-lg px-2.5 py-1.5">
                Không tìm thấy địa điểm khớp từ khóa "{searchInput.trim()}". Quý khách vui lòng chạm trực tiếp lên bản đồ hoặc nhập địa chỉ cụ thể bên dưới.
              </p>
            )}

            {placesWarning && (
              <p className="mt-1.5 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5">
                {placesWarning}
              </p>
            )}
          </div>
        )}

        {/* STATE-08: Geolocation permission denied / unavailable */}
        {geoError && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{geoError}</span>
          </div>
        )}

        {/* STATE-09: Network offline notice */}
        {!isOnline && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-[11px] flex items-start gap-2">
            <WifiOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Kết nối mạng tạm gián đoạn. Dữ liệu bản đồ có thể chưa cập nhật; quý khách vẫn có thể nhập địa chỉ trực tiếp vào biểu mẫu.
            </span>
          </div>
        )}
      </div>

      {/* Interactive Map Viewport */}
      <div className="p-3 sm:p-4 space-y-3">
        {/* STATE-02: Loading skeleton */}
        {apiStatus === APILoadingStatus.LOADING || apiStatus === APILoadingStatus.NOT_LOADED ? (
          <div
            className={`${mapHeight} w-full rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] flex flex-col items-center justify-center p-6 text-center space-y-2 animate-pulse`}
          >
            <div className="w-8 h-8 border-2 border-[#6A1B1A] border-t-[#D4AF37] rounded-full animate-spin" />
            <p className="text-xs font-serif font-semibold text-[#6A1B1A]">
              Đang tải bản đồ Google Maps...
            </p>
          </div>
        ) : apiStatus === APILoadingStatus.FAILED || apiStatus === APILoadingStatus.AUTH_FAILURE ? (
          /* STATE-09: Maps API Load Failure */
          <div
            className={`${mapHeight} w-full rounded-xl bg-[#FAF8F5] border border-red-200 flex flex-col items-center justify-center p-6 text-center space-y-2`}
          >
            <AlertCircle className="w-8 h-8 text-red-600" />
            <h5 className="text-sm font-serif font-bold text-[#6A1B1A]">
              Không thể hiển thị bản đồ Google Maps
            </h5>
            <p className="text-xs text-[#2C2C2C]/75 max-w-md">
              API Key chưa bật Maps JavaScript API / Billing, sai domain giới hạn hoặc mất kết nối mạng. Quý khách vẫn có thể nhập địa chỉ trực tiếp vào biểu mẫu.
            </p>
          </div>
        ) : (
          /* STATE-03: Loaded Map */
          <div
            className={`${mapHeight} w-full rounded-xl overflow-hidden border border-[#D4AF37]/45 shadow-inner bg-[#EFE9E1]`}
          >
            <GoogleMap
              mapId={mapId}
              defaultCenter={defaultCenter}
              defaultZoom={zoom}
              gestureHandling="greedy"
              onClick={handleMapClick}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              <CameraPanController target={panTarget} panSeq={panSeq} targetZoom={panZoom} />

              {/* 1. Gold Store Marker (only shown when Admin-verified official coords exist) */}
              {verifiedStore && (
                <>
                  <AdvancedMarker
                    ref={storeMarkerRef}
                    position={{ lat: verifiedStore.latitude, lng: verifiedStore.longitude }}
                    onClick={() => setActiveInfoWindow('store')}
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
                  {activeInfoWindow === 'store' && storeMarker && (
                    <InfoWindow
                      anchor={storeMarker}
                      maxWidth={250}
                      onCloseClick={() => setActiveInfoWindow(null)}
                    >
                      <div className="p-1 text-xs space-y-1 text-[#2C2C2C]">
                        <div className="font-serif font-bold text-[#6A1B1A]">
                          {verifiedStore.name || OFFICIAL_STORE_NAME}
                        </div>
                        <div className="text-[11px] text-[#2C2C2C]/80">
                          {verifiedStore.address || OFFICIAL_STORE_ADDRESS}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-semibold">
                          ✓ Tọa độ cửa hàng đã xác minh
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}

              {/* 2. Confirmed Pickup / Delivery Marker (Burgundy) */}
              {pickupMarkerCoords && (readonly || mode !== 'pickup') && (
                <>
                  <AdvancedMarker
                    ref={pickupMarkerRef}
                    position={{
                      lat: pickupMarkerCoords.latitude,
                      lng: pickupMarkerCoords.longitude
                    }}
                    onClick={() => setActiveInfoWindow('pickup')}
                    title={`Điểm giao/nhận xe: ${pickupMarkerCoords.address}`}
                    zIndex={25}
                  >
                    <Pin
                      background="#6A1B1A"
                      borderColor="#D4AF37"
                      glyphColor="#F6DD86"
                      glyphText="Nhận"
                    />
                  </AdvancedMarker>
                  {activeInfoWindow === 'pickup' && pickupMarker && (
                    <InfoWindow
                      anchor={pickupMarker}
                      maxWidth={260}
                      onCloseClick={() => setActiveInfoWindow(null)}
                    >
                      <div className="p-1 text-xs space-y-1 text-[#2C2C2C]">
                        <div className="font-bold text-[#6A1B1A]">Điểm Giao / Nhận Xe</div>
                        <div className="text-[11px]">{pickupMarkerCoords.address}</div>
                        {pickupMarkerCoords.detail && (
                          <div className="text-[11px] text-gray-600">
                            Chi tiết: {pickupMarkerCoords.detail}
                          </div>
                        )}
                        <div className="text-[10px] font-mono text-gray-500">
                          {pickupMarkerCoords.latitude.toFixed(5)},{' '}
                          {pickupMarkerCoords.longitude.toFixed(5)}
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}

              {/* 3. Confirmed Return Marker (Distinct Teal) */}
              {returnMarkerCoords && (readonly || mode !== 'return') && (
                <>
                  <AdvancedMarker
                    ref={returnMarkerRef}
                    position={{
                      lat: returnMarkerCoords.latitude,
                      lng: returnMarkerCoords.longitude
                    }}
                    onClick={() => setActiveInfoWindow('return')}
                    title={`Điểm trả xe: ${returnMarkerCoords.address}`}
                    zIndex={25}
                  >
                    <Pin
                      background="#0F766E"
                      borderColor="#FAF8F5"
                      glyphColor="#FFFFFF"
                      glyphText="Trả"
                    />
                  </AdvancedMarker>
                  {activeInfoWindow === 'return' && returnMarker && (
                    <InfoWindow
                      anchor={returnMarker}
                      maxWidth={260}
                      onCloseClick={() => setActiveInfoWindow(null)}
                    >
                      <div className="p-1 text-xs space-y-1 text-[#2C2C2C]">
                        <div className="font-bold text-teal-800">Điểm Trả Xe Dự Kiến</div>
                        <div className="text-[11px]">{returnMarkerCoords.address}</div>
                        {returnMarkerCoords.detail && (
                          <div className="text-[11px] text-gray-600">
                            Chi tiết: {returnMarkerCoords.detail}
                          </div>
                        )}
                        <div className="text-[10px] font-mono text-gray-500">
                          {returnMarkerCoords.latitude.toFixed(5)},{' '}
                          {returnMarkerCoords.longitude.toFixed(5)}
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}

              {/* 4. Active Selectable / Draggable Pin for current mode */}
              {isInteractive && pendingLocation && (
                <>
                  <AdvancedMarker
                    ref={pendingMarkerRef}
                    position={{
                      lat: pendingLocation.latitude,
                      lng: pendingLocation.longitude
                    }}
                    draggable
                    onDragEnd={handleMarkerDragEnd}
                    onClick={() => setActiveInfoWindow('pending')}
                    title={pendingLocation.address}
                    zIndex={40}
                  >
                    <Pin
                      background={
                        mode === 'return'
                          ? '#0F766E'
                          : mode === 'store'
                          ? '#D4AF37'
                          : '#6A1B1A'
                      }
                      borderColor={pendingLocation.confirmed ? '#10B981' : '#F6DD86'}
                      glyphColor={mode === 'store' ? '#521312' : '#FAF8F5'}
                      glyphText={
                        mode === 'return' ? 'Trả' : mode === 'store' ? 'HA' : 'Nhận'
                      }
                    />
                  </AdvancedMarker>
                  {activeInfoWindow === 'pending' && pendingMarker && (
                    <InfoWindow
                      anchor={pendingMarker}
                      maxWidth={260}
                      onCloseClick={() => setActiveInfoWindow(null)}
                    >
                      <div className="p-1 text-xs space-y-1 text-[#2C2C2C]">
                        <div className="font-bold text-[#6A1B1A]">
                          {pendingLocation.confirmed
                            ? `✓ ${modeLabel} đã xác nhận`
                            : `${modeLabel} đang chọn (chưa xác nhận)`}
                        </div>
                        <div className="text-[11px]">{pendingLocation.address}</div>
                        <div className="text-[10px] font-mono text-gray-500">
                          {pendingLocation.latitude.toFixed(5)},{' '}
                          {pendingLocation.longitude.toFixed(5)}
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}
            </GoogleMap>
          </div>
        )}

        {/* Marker Legend */}
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#2C2C2C]/75 px-1">
          {verifiedStore && (
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37] border border-[#6A1B1A]" />
              <span>Cửa hàng Hoàng Anh</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6A1B1A] border border-[#D4AF37]" />
            <span>Điểm giao / nhận xe</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0F766E] border border-white" />
            <span>Điểm trả xe</span>
          </span>
        </div>

        {/* STATE-11: Outside Supported Vung Tau Area Notice */}
        {regionCheck && !regionCheck.isSupported && (
          <div className="p-2.5 rounded-xl bg-amber-50 border border-[#D4AF37] text-[#521312] text-[11px] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
            <span>{regionCheck.message}</span>
          </div>
        )}

        {/* STATE-10: Save / Validation Error Alert */}
        {(validationError || saveError) && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{validationError || saveError}</span>
          </div>
        )}

        {/* STATE-04 / STATE-05 / STATE-06: Selected / Pending Address Preview & Explicit Confirmation Actions */}
        {isInteractive && (
          <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2.5">
            {pendingLocation ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        pendingLocation.confirmed
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {pendingLocation.confirmed ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Đã xác nhận địa điểm</span>
                        </>
                      ) : (
                        <>
                          <Flag className="w-3 h-3" />
                          <span>Đang chọn · Chưa xác nhận</span>
                        </>
                      )}
                    </span>
                    <span className="font-mono text-[11px] text-[#2C2C2C]/65">
                      {pendingLocation.latitude.toFixed(5)}, {pendingLocation.longitude.toFixed(5)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={pendingLocation.address}
                      onChange={(e) => {
                        const updated: RentalLocation = {
                          ...pendingLocation,
                          address: e.target.value,
                          confirmed: false
                        };
                        setPendingLocation(updated);
                        setValidationError('');
                        onLocationChange?.(updated);
                      }}
                      placeholder="Địa chỉ hoặc tên địa điểm tại Vũng Tàu..."
                      className="w-full bg-white border border-[#E8DDD3] rounded-lg px-2.5 py-2 text-xs text-[#2C2C2C] focus:outline-none focus:border-[#D4AF37]"
                    />

                    <input
                      type="text"
                      value={pendingLocation.detail || ''}
                      onChange={(e) => {
                        const updated: RentalLocation = {
                          ...pendingLocation,
                          detail: e.target.value,
                          confirmed: false
                        };
                        setPendingLocation(updated);
                        onLocationChange?.(updated);
                      }}
                      placeholder="Chi tiết bổ sung: số nhà, sảnh khách sạn, số phòng, cổng bến tàu..."
                      className="w-full bg-white border border-[#E8DDD3] rounded-lg px-2.5 py-1.5 text-[11px] text-[#2C2C2C] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCancelClick}
                    className="px-3 py-2 rounded-lg border border-[#E8DDD3] bg-white hover:bg-gray-50 text-xs font-semibold text-[#2C2C2C]/75 cursor-pointer"
                  >
                    Hủy lựa chọn
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClick}
                    className="golden-shine px-4 py-2 rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider shadow hover:brightness-105 transition-all cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{confirmButtonLabel}</span>
                  </button>
                </div>
              </>
            ) : (
              /* STATE-04: No location selected yet */
              <div className="text-xs text-[#2C2C2C]/75 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>
                  Chạm trực tiếp lên bản đồ, tìm địa chỉ ở ô trên, hoặc bấm{' '}
                  <strong>"SỬ DỤNG VỊ TRÍ HIỆN TẠI"</strong> để chọn {modeLabel.toLowerCase()}.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const GoogleMapsLocationPicker: React.FC<GoogleMapsLocationPickerProps> = (
  props
) => {
  const { hasApiKey } = useGoogleMapsConfig();

  const directionsTarget = useMemo(() => {
    if (props.selectedLocation) {
      return {
        lat: props.selectedLocation.latitude,
        lng: props.selectedLocation.longitude,
        address: props.selectedLocation.address
      };
    }
    if (props.markerLocations?.pickup) {
      return {
        lat: props.markerLocations.pickup.latitude,
        lng: props.markerLocations.pickup.longitude,
        address: props.markerLocations.pickup.address
      };
    }
    if (isVerifiedStoreCoords(props.markerLocations?.store)) {
      return {
        lat: props.markerLocations.store.latitude,
        lng: props.markerLocations.store.longitude,
        address: props.markerLocations.store.address
      };
    }
    return { address: OFFICIAL_STORE_ADDRESS };
  }, [props.selectedLocation, props.markerLocations]);

  const directionsHref = buildGoogleMapsDirectionsUrl(directionsTarget, null);

  // STATE-01: Missing or placeholder API key -> graceful Vietnamese notice + manual guidance + Directions link
  if (!hasApiKey) {
    return (
      <div className="rounded-2xl bg-[#FFFDF9] border border-[#E8DDD3] p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#6A1B1A]/10 text-[#6A1B1A] flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1 text-xs">
            <h4 className="font-serif font-bold text-sm text-[#6A1B1A]">
              Bản đồ hiện chưa được cấu hình. Vui lòng liên hệ quản trị viên.
            </h4>
            <p className="text-[#2C2C2C]/75 leading-relaxed">
              Quý khách vẫn có thể nhập địa chỉ cụ thể vào biểu mẫu hoặc liên hệ Hotline{' '}
              <strong className="text-[#6A1B1A]">0934 355 577</strong> để được giao xe tận nơi nhanh chóng.
            </p>
          </div>
        </div>

        {props.showDirections !== false && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E8DDD3]">
            <span className="text-[11px] text-[#2C2C2C]/70">
              Cửa hàng: {OFFICIAL_STORE_ADDRESS}
            </span>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6A1B1A] text-[#F6DD86] text-[11px] font-bold hover:bg-[#521312] transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>XEM CHỈ ĐƯỜNG</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <GoogleMapsApiBoundary>
      <GoogleMapsLocationPickerInner {...props} />
    </GoogleMapsApiBoundary>
  );
};
