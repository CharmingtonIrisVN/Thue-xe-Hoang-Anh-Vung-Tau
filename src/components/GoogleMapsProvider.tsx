import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { APIProvider, APIProviderContext } from '@vis.gl/react-google-maps';
import {
  DEFAULT_STORE_LOCATION_CONFIG,
  OFFICIAL_STORE_ADDRESS,
  OFFICIAL_STORE_NAME,
  VUNG_TAU_AREA_CENTER,
  activateGoogleMapsLoader,
  getConfiguredGoogleMapsApiKey,
  getConfiguredGoogleMapsMapId,
  hasActivatedGoogleMaps,
  isValidGoogleMapsKey,
  isVerifiedStoreCoords,
  subscribeGoogleMapsActivation
} from '../utils/googleMapsLoader';

export {
  VUNG_TAU_AREA_CENTER,
  OFFICIAL_STORE_NAME,
  OFFICIAL_STORE_ADDRESS,
  DEFAULT_STORE_LOCATION_CONFIG,
  isValidGoogleMapsKey,
  isVerifiedStoreCoords
};

interface GoogleMapsContextValue {
  apiKey: string;
  mapId: string;
  hasApiKey: boolean;
  isMapsActivated: boolean;
  requestMapsLoad: () => void;
}

const GoogleMapsContext = createContext<GoogleMapsContextValue>({
  apiKey: '',
  mapId: 'DEMO_MAP_ID',
  hasApiKey: false,
  isMapsActivated: false,
  requestMapsLoad: () => {}
});

export const useGoogleMapsConfig = () => useContext(GoogleMapsContext);

export const GoogleMapsProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const apiKey = getConfiguredGoogleMapsApiKey();
  const hasApiKey = Boolean(apiKey);
  const mapId = getConfiguredGoogleMapsMapId();
  const [isMapsActivated, setIsMapsActivated] = useState<boolean>(() =>
    hasActivatedGoogleMaps()
  );

  useEffect(() => {
    return subscribeGoogleMapsActivation(() => {
      setIsMapsActivated(true);
    });
  }, []);

  const contextValue = useMemo<GoogleMapsContextValue>(
    () => ({
      apiKey,
      mapId,
      hasApiKey,
      isMapsActivated,
      requestMapsLoad: activateGoogleMapsLoader
    }),
    [apiKey, mapId, hasApiKey, isMapsActivated]
  );

  return (
    <GoogleMapsContext.Provider value={contextValue}>
      {children}
    </GoogleMapsContext.Provider>
  );
};

/**
 * Lazy APIProvider boundary: only injects the Google Maps JS API script
 * when a map page or map modal is actually rendered (never on home landing idle load).
 * Reuses an existing APIProviderContext if already mounted in an ancestor.
 */
export const GoogleMapsApiBoundary: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const { apiKey, hasApiKey, requestMapsLoad } = useGoogleMapsConfig();
  const existingProvider = useContext(APIProviderContext);

  useEffect(() => {
    if (hasApiKey) {
      requestMapsLoad();
    }
  }, [hasApiKey, requestMapsLoad]);

  if (!hasApiKey) {
    return <>{children}</>;
  }

  if (existingProvider) {
    return <>{children}</>;
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker', 'places']}
      language="vi"
      region="VN"
    >
      {children}
    </APIProvider>
  );
};
