import React, { useEffect, useRef } from 'react';
import { MapPin, X } from 'lucide-react';
import { RentalLocation, StoreLocationConfig } from '../types/rental';
import {
  GoogleMapsLocationPicker,
  LocationPickerMode,
  MarkerLocations
} from './GoogleMapsLocationPicker';

export interface LocationSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  mode?: LocationPickerMode;
  initialLocation?: { lat: number; lng: number };
  selectedLocation?: RentalLocation | null;
  markerLocations?: MarkerLocations & { store?: StoreLocationConfig };
  onConfirmLocation: (location: RentalLocation) => void;
  onCancelSelection?: () => void;
  confirmButtonLabel?: string;
  triggerRef?: React.RefObject<HTMLElement | null>;
  canEdit?: boolean;
  permissionDeniedMessage?: string;
}

export const LocationSelectionModal: React.FC<LocationSelectionModalProps> = ({
  isOpen,
  onClose,
  title = 'Chọn Địa Điểm Trên Google Maps',
  subtitle,
  mode = 'pickup',
  initialLocation,
  selectedLocation = null,
  markerLocations,
  onConfirmLocation,
  onCancelSelection,
  confirmButtonLabel = 'XÁC NHẬN ĐỊA ĐIỂM',
  triggerRef,
  canEdit = true,
  permissionDeniedMessage
}) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusedRef.current =
      (document.activeElement as HTMLElement | null) || null;

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);

      const targetToRestore = triggerRef?.current || previousFocusedRef.current;
      if (targetToRestore && typeof targetToRestore.focus === 'function') {
        window.requestAnimationFrame(() => {
          targetToRestore.focus();
        });
      }
    };
  }, [isOpen, onClose, triggerRef]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className="bg-[#FAF8F5] border-t-2 sm:border-2 border-[#D4AF37] rounded-t-2xl sm:rounded-2xl max-w-2xl w-full h-[96dvh] sm:h-auto sm:max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        style={{
          paddingBottom: 'env(safe-area-inset-bottom, 0px)'
        }}
      >
        {/* Burgundy Header */}
        <div
          className="px-4 py-3 bg-[#6A1B1A] text-white flex items-center justify-between border-b border-[#D4AF37]/45 shrink-0"
          style={{
            paddingTop: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))'
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#521312] border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-sm sm:text-base text-white truncate">
                {title}
              </h3>
              {subtitle && (
                <p className="text-[11px] text-[#F4E8C1] truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chọn bản đồ"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-white/15 text-[#F6DD86] hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cream Body */}
        <div className="p-3 sm:p-4 overflow-y-auto flex-1 bg-[#FAF8F5]">
          <GoogleMapsLocationPicker
            mode={mode}
            initialLocation={initialLocation}
            selectedLocation={selectedLocation}
            markerLocations={markerLocations}
            mapHeight="h-[280px] sm:h-[360px]"
            confirmButtonLabel={confirmButtonLabel}
            canEdit={canEdit}
            permissionDeniedMessage={permissionDeniedMessage}
            onConfirmLocation={(confirmed) => {
              onConfirmLocation(confirmed);
              onClose();
            }}
            onCancelSelection={() => {
              onCancelSelection?.();
              onClose();
            }}
          />
        </div>
      </div>
    </div>
  );
};
