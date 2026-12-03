import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Vehicle, RentalBooking, PaymentMethod, RentalLocation, StoreLocationConfig } from '../types/rental';
import { UserProfile } from './LoginModal';
import { buildGoogleMapsDirectionsUrl } from '../utils/locationService';
import { LocationSelectionModal } from './LocationSelectionModal';
import {
  X,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  CreditCard,
  QrCode,
  Banknote,
  ArrowRight,
  ArrowLeft,
  Coins,
  UserCheck,
  RefreshCw,
  Zap,
  MapPin,
  Navigation,
  ExternalLink
} from 'lucide-react';

interface SearchInitParams {
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  quantity?: number;
}

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  vehicles: Vehicle[];
  bookings?: RentalBooking[];
  storeLocation?: StoreLocationConfig;
  initialVehicleId?: string;
  initialSearchParams?: SearchInitParams;
  userPoints: number;
  currentUser?: UserProfile | null;
  pointValueVnd?: number;
  rewardRatePercent?: number;
  holdMinutes?: number;
  promoDiscountPercent?: number;
  onNavigateToWallet?: () => void;
  onConfirmBooking: (booking: RentalBooking) => void;
}

interface StoredHold {
  vehicleId: string;
  expiresAt: number;
}

const HOLD_STORAGE_KEY = 'ha_booking_hold_v1';
const SHARED_HOLDS_KEY = 'ha_vehicle_holds_v3';

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  vehicles,
  bookings = [],
  storeLocation,
  initialVehicleId,
  initialSearchParams,
  userPoints,
  currentUser = null,
  pointValueVnd = 1000,
  rewardRatePercent = 10,
  holdMinutes = 5,
  promoDiscountPercent = 10,
  onNavigateToWallet,
  onConfirmBooking
}) => {
  const holdDurationMs = Math.max(1, holdMinutes) * 60 * 1000;
  const holdDurationSecs = Math.max(1, holdMinutes) * 60;
  const holdLabelFormatted = `${String(Math.max(1, holdMinutes)).padStart(2, '0')}:00`;
  // Booking Flow Mode: 'wallet_online' (Dùng ví điểm / Thanh toán) vs 'direct_no_topup' (Đặt nhanh không cần nạp tiền)
  const [bookingMode, setBookingMode] = useState<'wallet_online' | 'direct_no_topup'>('wallet_online');

  // Stepper state: 1 -> 2 -> 3
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(initialVehicleId || (vehicles[0]?.id || ''));

  // Form inputs
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerIdCard, setCustomerIdCard] = useState('');
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('18:00');
  const [quantity, setQuantity] = useState(1);
  const [deliveryLocation, setDeliveryLocation] = useState('119/7 Hoàng Hoa Thám (Cửa hàng)');
  const [pickupLocationData, setPickupLocationData] = useState<RentalLocation | null>(null);
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const mapTriggerButtonRef = useRef<HTMLButtonElement>(null);
  const [helmetCount, setHelmetCount] = useState(2);
  const [hasPhoneHolder, setHasPhoneHolder] = useState(true);
  const [hasRaincoat, setHasRaincoat] = useState(true);
  const [notes, setNotes] = useState('');

  // Payment & Points
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('vnpay_qr');
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToRedeemInput, setPointsToRedeemInput] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Persistent Hold State (No Reset on Reload)
  const [holdExpiresAt, setHoldExpiresAt] = useState<number>(0);
  const [holdSecondsRemaining, setHoldSecondsRemaining] = useState<number>(holdDurationSecs);

  // Sync initial vehicleId and search params when opening
  useEffect(() => {
    if (initialVehicleId) {
      setSelectedVehicleId(initialVehicleId);
    }
  }, [initialVehicleId]);

  useEffect(() => {
    if (isOpen && initialSearchParams) {
      if (initialSearchParams.startDate) setStartDate(initialSearchParams.startDate);
      if (initialSearchParams.endDate) setEndDate(initialSearchParams.endDate);
      if (initialSearchParams.startTime) setStartTime(initialSearchParams.startTime);
      if (initialSearchParams.endTime) setEndTime(initialSearchParams.endTime);
      if (initialSearchParams.quantity) setQuantity(initialSearchParams.quantity);
    }
  }, [isOpen, initialSearchParams]);

  // Auto-fill logged-in user data (Spec Checklist #7)
  useEffect(() => {
    if (isOpen && currentUser) {
      if (!customerName) setCustomerName(currentUser.name || '');
      if (!customerPhone) setCustomerPhone(currentUser.phone || '');
      if (!customerEmail && currentUser.email) setCustomerEmail(currentUser.email);
      if (!customerIdCard && currentUser.idCard) setCustomerIdCard(currentUser.idCard);
    }
  }, [isOpen, currentUser]);

  // Initialize or restore persistent hold from localStorage
  const initOrRestoreHold = (vehicleId: string, forceRenew = false) => {
    const now = Date.now();
    if (!forceRenew) {
      try {
        const raw = localStorage.getItem(HOLD_STORAGE_KEY);
        if (raw) {
          const parsed: StoredHold = JSON.parse(raw);
          if (parsed.vehicleId === vehicleId && parsed.expiresAt > now) {
            setHoldExpiresAt(parsed.expiresAt);
            setHoldSecondsRemaining(Math.max(0, Math.floor((parsed.expiresAt - now) / 1000)));
            return;
          }
        }
      } catch {
        // Fallback to new hold
      }
    }

    const newExpiry = now + holdDurationMs;
    const holdObj: StoredHold = { vehicleId, expiresAt: newExpiry };
    localStorage.setItem(HOLD_STORAGE_KEY, JSON.stringify(holdObj));
    try {
      const sharedRaw = localStorage.getItem(SHARED_HOLDS_KEY);
      const shared: Record<string, number> = sharedRaw ? JSON.parse(sharedRaw) : {};
      shared[vehicleId] = newExpiry;
      localStorage.setItem(SHARED_HOLDS_KEY, JSON.stringify(shared));
    } catch {
      // ignore storage sync fallback
    }
    setHoldExpiresAt(newExpiry);
    setHoldSecondsRemaining(holdDurationSecs);
  };

  useEffect(() => {
    if (!isOpen) {
      setStep(1);
      setErrorMessage('');
      setIsMapPickerOpen(false);
      return;
    }

    if (selectedVehicleId) {
      initOrRestoreHold(selectedVehicleId, false);
    }
  }, [isOpen, selectedVehicleId]);

  // Real-time countdown against server/persisted timestamp (never auto-resets on expiry!)
  useEffect(() => {
    if (!isOpen || !holdExpiresAt) return;

    const tick = () => {
      const rem = Math.max(0, Math.floor((holdExpiresAt - Date.now()) / 1000));
      setHoldSecondsRemaining(rem);
    };

    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [isOpen, holdExpiresAt]);

  const isHoldExpired = holdExpiresAt > 0 && holdSecondsRemaining <= 0;
  const isHoldWarning = holdSecondsRemaining > 0 && holdSecondsRemaining <= 60;

  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];
  }, [vehicles, selectedVehicleId]);

  // Real-time Overlap Detection: StartA < EndB && EndA > StartB (Spec Section VII)
  const availabilityCheck = useMemo(() => {
    if (!selectedVehicle) {
      return { isAvailable: false, reason: 'Chưa chọn phương tiện.' };
    }
    if (selectedVehicle.status === 'maintenance') {
      return {
        isAvailable: false,
        reason: `${selectedVehicle.name} đang trong lịch bảo trì / thay nhớt. Vui lòng chọn xe khác.`
      };
    }

    const reqStartMs = new Date(`${startDate}T${startTime || '08:00'}:00`).getTime();
    const reqEndMs = new Date(`${endDate}T${endTime || '18:00'}:00`).getTime();

    if (isNaN(reqStartMs) || isNaN(reqEndMs) || reqEndMs <= reqStartMs) {
      return {
        isAvailable: false,
        reason: 'Thời gian trả xe phải sau thời gian nhận xe.'
      };
    }

    const overlappingBooking = bookings.find((b) => {
      if (b.vehicleId !== selectedVehicle.id) return false;
      if (b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') return false;

      const bStartMs = new Date(`${b.startDate}T${b.startTime || '08:00'}:00`).getTime();
      const bEndMs = new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();

      return reqStartMs < bEndMs && reqEndMs > bStartMs;
    });

    if (overlappingBooking) {
      return {
        isAvailable: false,
        reason: `Xe đã có lịch thuê trùng khung giờ (${overlappingBooking.startDate} ${overlappingBooking.startTime} – ${overlappingBooking.endDate} ${overlappingBooking.endTime}). Vui lòng đổi thời gian hoặc chọn dòng xe khác.`
      };
    }

    if (quantity > 1) {
      const sameCategoryAvailable = vehicles.filter((v) => {
        if (v.category !== selectedVehicle.category || v.status === 'maintenance') return false;
        return !bookings.some((b) => {
          if (b.vehicleId !== v.id) return false;
          if (b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') return false;
          const bStartMs = new Date(`${b.startDate}T${b.startTime || '08:00'}:00`).getTime();
          const bEndMs = new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
          return reqStartMs < bEndMs && reqEndMs > bStartMs;
        });
      }).length;
      if (quantity > sameCategoryAvailable) {
        return {
          isAvailable: false,
          reason: `Chỉ còn ${sameCategoryAvailable} phương tiện cùng nhóm còn trống trong khung giờ này (bạn đang chọn ${quantity}).`
        };
      }
    }

    return { isAvailable: true, reason: `Còn trống và sẵn sàng giữ lịch trong ${holdMinutes} phút.` };
  }, [selectedVehicle, vehicles, bookings, startDate, startTime, endDate, endTime, quantity, holdMinutes]);

  // Calculations (Unified 1 point = 1,000 VND; 10% reward on actual cash/paid portion)
  const { totalDays, subtotal, discountAmount, pointsDiscount, pointsUsedCount, finalTotal, deposit, pointsEarned } = useMemo(() => {
    if (!selectedVehicle) {
      return {
        totalDays: 1,
        subtotal: 0,
        discountAmount: 0,
        pointsDiscount: 0,
        pointsUsedCount: 0,
        finalTotal: 0,
        deposit: 0,
        pointsEarned: 0
      };
    }

    const startMs = new Date(`${startDate}T${startTime || '08:00'}:00`).getTime();
    const endMs = new Date(`${endDate}T${endTime || '18:00'}:00`).getTime();
    const diffHours = Math.max((endMs - startMs) / (1000 * 60 * 60), 1);
    const calculatedDays = Math.max(Math.ceil(diffHours / 24), 1);

    const baseRate = selectedVehicle.pricePerDay;
    const baseSubtotal = baseRate * calculatedDays * quantity;

    // Multi-day discount: configured % off if >= 3 days
    const promoDiscount =
      calculatedDays >= 3 ? Math.round(baseSubtotal * (promoDiscountPercent / 100)) : 0;
    const afterPromo = Math.max(baseSubtotal - promoDiscount, 0);

    // Points deduction (only in online mode): 1 point = 1,000 VND
    let usedPts = 0;
    let ptDiscount = 0;
    if (bookingMode === 'wallet_online' && usePoints && userPoints > 0) {
      const maxPointsByTotal = Math.floor(afterPromo / pointValueVnd);
      const requested = pointsToRedeemInput > 0 ? pointsToRedeemInput : Math.min(userPoints, maxPointsByTotal);
      usedPts = Math.min(requested, userPoints, maxPointsByTotal);
      ptDiscount = usedPts * pointValueVnd;
    }

    const totalCashPayable = Math.max(afterPromo - ptDiscount, 0);
    // 10% reward ONLY on actual paid cash/topup portion (anti-double-rewarding rule per Spec Section X)
    const earned = Math.round((totalCashPayable / pointValueVnd) * (rewardRatePercent / 100));

    return {
      totalDays: calculatedDays,
      subtotal: baseSubtotal,
      discountAmount: promoDiscount,
      pointsDiscount: ptDiscount,
      pointsUsedCount: usedPts,
      finalTotal: totalCashPayable,
      deposit: selectedVehicle.deposit * quantity,
      pointsEarned: earned
    };
  }, [selectedVehicle, startDate, startTime, endDate, endTime, quantity, bookingMode, usePoints, userPoints, pointsToRedeemInput, pointValueVnd, rewardRatePercent, promoDiscountPercent]);

  if (!isOpen) return null;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRenewHold = () => {
    if (!availabilityCheck.isAvailable) {
      setErrorMessage(availabilityCheck.reason);
      return;
    }
    setErrorMessage('');
    initOrRestoreHold(selectedVehicle.id, true);
  };

  const handleNextStep = () => {
    setErrorMessage('');
    if (isHoldExpired) {
      setErrorMessage(`Thời gian giữ xe ${holdLabelFormatted} đã hết hiệu lực. Vui lòng bấm "Giữ Lại ${holdLabelFormatted}" để kiểm tra lại xe trống.`);
      return;
    }

    if (step === 1) {
      if (!selectedVehicle) {
        setErrorMessage('Vui lòng chọn xe muốn thuê.');
        return;
      }
      if (!availabilityCheck.isAvailable) {
        setErrorMessage(availabilityCheck.reason);
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!customerName.trim()) {
        setErrorMessage('Vui lòng nhập họ và tên người thuê xe.');
        return;
      }
      if (!customerPhone.trim() || customerPhone.trim().length < 9) {
        setErrorMessage('Vui lòng nhập số điện thoại liên hệ hợp lệ.');
        return;
      }
      setStep(3);
    }
  };

  const handleFinalSubmit = () => {
    if (isHoldExpired) {
      setErrorMessage(`Đã hết thời gian giữ xe ${holdMinutes} phút. Vui lòng giữ lại xe trước khi xác nhận.`);
      return;
    }
    if (!availabilityCheck.isAvailable) {
      setErrorMessage(availabilityCheck.reason);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    setTimeout(() => {
      setIsSubmitting(false);
      const randomCode = `HA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const isDirect = bookingMode === 'direct_no_topup';

      // Clear hold once confirmed
      localStorage.removeItem(HOLD_STORAGE_KEY);
      try {
        const sharedRaw = localStorage.getItem(SHARED_HOLDS_KEY);
        if (sharedRaw) {
          const shared: Record<string, number> = JSON.parse(sharedRaw);
          delete shared[selectedVehicle.id];
          localStorage.setItem(SHARED_HOLDS_KEY, JSON.stringify(shared));
        }
      } catch {
        // ignore
      }

      const confirmedPickup = pickupLocationData?.confirmed ? pickupLocationData : undefined;

      const newBooking: RentalBooking = {
        id: `book-${Date.now()}`,
        bookingCode: randomCode,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        customerIdCard: customerIdCard.trim() || 'Đối chiếu khi nhận xe',
        vehicleId: selectedVehicle.id,
        vehicleName: selectedVehicle.name,
        category: selectedVehicle.category,
        quantity,
        startDate,
        endDate,
        startTime,
        endTime,
        totalDays,
        dailyRate: selectedVehicle.pricePerDay,
        subtotal,
        discountAmount: discountAmount + pointsDiscount,
        totalAmount: finalTotal,
        depositAmount: deposit,
        pointsEarned,
        pointsUsed: isDirect ? 0 : pointsUsedCount,
        pointsCredited: false,
        bookingMode,
        paymentMethod: isDirect ? 'cash' : paymentMethod,
        // Per Spec Checklist #9: Only paid if fully covered by verified wallet points; bank/QR awaits verification; direct is pending
        paymentStatus: isDirect
          ? 'pending'
          : finalTotal === 0 && pointsUsedCount > 0
          ? 'paid'
          : 'pending',
        // Direct bookings go to pending_confirmation; online bookings go to waiting_handover
        rentalStatus: isDirect ? 'pending_confirmation' : 'waiting_handover',
        notes: `${deliveryLocation ? `Địa điểm nhận: ${deliveryLocation}. ` : ''}${notes}`,
        helmetCount,
        hasPhoneHolder,
        hasRaincoat,
        latitude: confirmedPickup?.latitude,
        longitude: confirmedPickup?.longitude,
        locationLabel: confirmedPickup?.address,
        deliveryLocationData: confirmedPickup,
        createdAt: new Date().toISOString()
      };

      onConfirmBooking(newBooking);
      onClose();
    }, 550);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-200">

        {/* Top 5-Minute Persistent Hold Timer Bar */}
        <div
          className={`px-5 py-2.5 flex items-center justify-between text-xs border-b transition-colors ${
            isHoldExpired
              ? 'bg-red-900 text-white border-red-400/50'
              : isHoldWarning
              ? 'bg-amber-800 text-white border-amber-400/50'
              : 'bg-[#6A1B1A] text-white border-[#D4AF37]/30'
          }`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <Clock className={`w-3.5 h-3.5 ${isHoldExpired ? 'text-red-300' : 'text-[#D4AF37] animate-pulse'}`} />
            <span>{isHoldExpired ? 'Hết thời gian giữ xe:' : 'Đang giữ xe theo phiên trong:'}</span>
            <span className="font-mono font-bold text-[#F6DD86] text-sm tabular-nums">
              {formatTimer(holdSecondsRemaining)}
            </span>
            {isHoldExpired && (
              <button
                type="button"
                onClick={handleRenewHold}
                className="ml-2 px-2.5 py-0.5 rounded-lg bg-[#D4AF37] text-[#521312] font-bold text-[11px] hover:brightness-110 cursor-pointer inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                Giữ Lại {holdLabelFormatted}
              </button>
            )}
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Flow Mode Switcher (Spec Section XI & XXIX) */}
        <div className="bg-[#521312] px-5 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-[#D4AF37]/25">
          <span className="text-[11px] font-semibold text-[#F4E8C1] uppercase tracking-wider">
            Hình thức đặt xe:
          </span>
          <div className="flex items-center gap-1.5 bg-[#3B0A0C] p-1 rounded-xl border border-[#D4AF37]/30 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setBookingMode('wallet_online')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                bookingMode === 'wallet_online'
                  ? 'bg-[#D4AF37] text-[#521312] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Đặt Trực Tuyến (Ví Điểm / QR)</span>
            </button>
            <button
              type="button"
              onClick={() => setBookingMode('direct_no_topup')}
              className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                bookingMode === 'direct_no_topup'
                  ? 'bg-[#D4AF37] text-[#521312] shadow-sm'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Đặt Nhanh Không Cần Nạp Tiền</span>
            </button>
          </div>
        </div>

        {/* Stepper Header */}
        <div className="bg-[#FAF8F5] px-6 py-3 border-b border-[#E8DDD3] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 1 ? 'bg-[#6A1B1A] text-[#D4AF37]' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className={`text-xs font-semibold ${step >= 1 ? 'text-[#6A1B1A]' : 'text-gray-400'}`}>
              Chọn Xe & Thời Gian
            </span>
          </div>

          <div className="h-0.5 flex-1 mx-3 bg-[#E8DDD3]" />

          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 2 ? 'bg-[#6A1B1A] text-[#D4AF37]' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
            <span className={`text-xs font-semibold ${step >= 2 ? 'text-[#6A1B1A]' : 'text-gray-400'}`}>
              Khách Hàng
            </span>
          </div>

          <div className="h-0.5 flex-1 mx-3 bg-[#E8DDD3]" />

          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
              step === 3 ? 'bg-[#6A1B1A] text-[#D4AF37]' : 'bg-gray-200 text-gray-600'
            }`}>
              3
            </div>
            <span className={`text-xs font-semibold ${step === 3 ? 'text-[#6A1B1A]' : 'text-gray-400'}`}>
              {bookingMode === 'direct_no_topup' ? 'Xác Nhận Yêu Cầu' : 'Thanh Toán'}
            </span>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* STEP 1: Xe & Thời Gian */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-9">
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1.5">
                    Chọn Phương Tiện Thuê
                  </label>
                  <select
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm font-semibold text-[#2C2C2C] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent cursor-pointer"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.plateNumber}) - {v.pricePerDay.toLocaleString('vi-VN')}đ/ngày {v.status === 'maintenance' ? '[Đang bảo trì]' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1.5">
                    Số Lượng
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm font-mono font-bold text-center text-[#2C2C2C] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              {/* Real-time Availability & Overlap Status Banner */}
              <div
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                  availabilityCheck.isAvailable
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-800'
                }`}
              >
                {availabilityCheck.isAvailable ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <span className="font-bold block">
                    {availabilityCheck.isAvailable ? 'Kiểm tra lịch trống: Khả dụng' : 'Không khả dụng trong khung giờ này'}
                  </span>
                  <span className="text-[11px]">{availabilityCheck.reason}</span>
                </div>
              </div>

              {/* Date & Time Picker */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2">
                  <span className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider block">
                    Ngày & Giờ Nhận Xe
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (endDate < e.target.value) setEndDate(e.target.value);
                      }}
                      className="w-full p-2 rounded-lg bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    />
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="w-full p-2 rounded-lg bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2">
                  <span className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider block">
                    Ngày & Giờ Trả Xe
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={endDate}
                      min={startDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="w-full p-2 rounded-lg bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    />
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="w-full p-2 rounded-lg bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              {/* Accessories options */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2 text-xs">
                <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block">
                  Phụ Kiện Đi Kèm (Miễn Phí)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={helmetCount}
                      onChange={(e) => setHelmetCount(Number(e.target.value))}
                      className="w-12 p-1 text-center bg-white border border-[#E8DDD3] rounded text-xs"
                    />
                    <span>Mũ bảo hiểm</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasPhoneHolder}
                      onChange={(e) => setHasPhoneHolder(e.target.checked)}
                      className="accent-[#6A1B1A]"
                    />
                    <span>Giá gắn điện thoại</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasRaincoat}
                      onChange={(e) => setHasRaincoat(e.target.checked)}
                      className="accent-[#6A1B1A]"
                    />
                    <span>Áo mưa tiện lợi</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Thông Tin Khách Hàng */}
          {step === 2 && (
            <div className="space-y-4">
              {currentUser && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    Đã tự động điền thông tin từ tài khoản <strong>{currentUser.name}</strong> ({currentUser.phone}).
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1">
                    Họ và Tên Khách Hàng *
                  </label>
                  <input
                    type="text"
                    placeholder="Ví dụ: Nguyễn Văn Tuấn"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1">
                    Email (Nhận biên nhận & thông báo)
                  </label>
                  <input
                    type="email"
                    placeholder="email@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1">
                    Số Điện Thoại / Zalo *
                  </label>
                  <input
                    type="tel"
                    placeholder="0912 345 678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1">
                    Số CCCD / Hộ Chiếu
                  </label>
                  <input
                    type="text"
                    placeholder="Chỉ chụp đối chiếu, không giữ gốc"
                    value={customerIdCard}
                    onChange={(e) => setCustomerIdCard(e.target.value)}
                    className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider">
                    Địa Điểm Nhận Xe Tại Vũng Tàu
                  </label>
                  <button
                    ref={mapTriggerButtonRef}
                    type="button"
                    onClick={() => setIsMapPickerOpen(true)}
                    className="golden-shine inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-[11px] font-bold uppercase tracking-wide shadow-sm hover:-translate-y-0.5 hover:shadow transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6A1B1A]"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#6A1B1A]" />
                    <span>CHỌN TRÊN BẢN ĐỒ</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Ví dụ: Khách sạn Imperial, hoặc 119/7 Hoàng Hoa Thám"
                  value={deliveryLocation}
                  onChange={(e) => {
                    setDeliveryLocation(e.target.value);
                    if (pickupLocationData?.confirmed) {
                      setPickupLocationData(null);
                    }
                  }}
                  className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />

                {pickupLocationData?.confirmed && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2 text-emerald-900">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold">Đã ghim tọa độ nhận xe trên Google Maps</div>
                        <div className="text-[11px] font-mono text-emerald-700">
                          {pickupLocationData.latitude.toFixed(5)}, {pickupLocationData.longitude.toFixed(5)}
                        </div>
                      </div>
                    </div>
                    <a
                      href={buildGoogleMapsDirectionsUrl({
                        lat: pickupLocationData.latitude,
                        lng: pickupLocationData.longitude,
                        address: pickupLocationData.address
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-800 font-bold text-[11px] hover:bg-emerald-100 shrink-0"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>XEM CHỈ ĐƯỜNG</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-1">
                  Ghi Chú Thêm
                </label>
                <textarea
                  rows={2}
                  placeholder="Ghi chú thêm về giờ giao xe hoặc yêu cầu riêng..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 rounded-xl bg-white border border-[#E8DDD3] text-sm focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Xác Nhận & Thanh Toán / Đặt Trực Tuyến vs Đặt Nhanh Không Nạp */}
          {step === 3 && (
            <div className="space-y-4">
              {bookingMode === 'direct_no_topup' ? (
                <div className="p-4 rounded-xl bg-amber-50 border border-[#D4AF37] space-y-2 text-xs text-[#521312]">
                  <div className="font-bold text-sm flex items-center gap-2">
                    <Zap className="w-4 h-4 text-[#D4AF37]" />
                    <span>Luồng Đặt Xe Nhanh Không Cần Nạp Tiền</span>
                  </div>
                  <p className="leading-relaxed text-neutral-700">
                    Đơn yêu cầu của bạn sẽ được ghi nhận ở trạng thái <strong>CHỜ XÁC NHẬN</strong>. Nhân viên Hoàng Anh Vũng Tàu sẽ liên hệ qua số <strong>{customerPhone}</strong> để xác nhận lịch giao xe và thanh toán khi nhận xe (Tiền mặt hoặc Chuyển khoản).
                  </p>
                </div>
              ) : (
                <>
                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-2">
                      Phương Thức Thanh Toán
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('vnpay_qr')}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                          paymentMethod === 'vnpay_qr'
                            ? 'border-[#D4AF37] bg-[#6A1B1A]/5 text-[#6A1B1A] font-bold shadow-sm ring-1 ring-[#D4AF37]'
                            : 'border-[#E8DDD3] bg-white text-[#2C2C2C]/70 hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <QrCode className="w-5 h-5 text-[#D4AF37]" />
                        <span className="text-xs">VietQR / VNPAY</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('momo')}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                          paymentMethod === 'momo'
                            ? 'border-[#D4AF37] bg-[#6A1B1A]/5 text-[#6A1B1A] font-bold shadow-sm ring-1 ring-[#D4AF37]'
                            : 'border-[#E8DDD3] bg-white text-[#2C2C2C]/70 hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <CreditCard className="w-5 h-5 text-[#D4AF37]" />
                        <span className="text-xs">Ví MoMo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank_transfer')}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                          paymentMethod === 'bank_transfer'
                            ? 'border-[#D4AF37] bg-[#6A1B1A]/5 text-[#6A1B1A] font-bold shadow-sm ring-1 ring-[#D4AF37]'
                            : 'border-[#E8DDD3] bg-white text-[#2C2C2C]/70 hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                        <span className="text-xs">Chuyển Khoản</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cash')}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                          paymentMethod === 'cash'
                            ? 'border-[#D4AF37] bg-[#6A1B1A]/5 text-[#6A1B1A] font-bold shadow-sm ring-1 ring-[#D4AF37]'
                            : 'border-[#E8DDD3] bg-white text-[#2C2C2C]/70 hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <Banknote className="w-5 h-5 text-[#D4AF37]" />
                        <span className="text-xs">Tiền Mặt Khi Nhận</span>
                      </button>
                    </div>
                  </div>

                  {/* Wallet Points Deduction Option (1 Point = 1,000 VND) */}
                  <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#D4AF37]/40 space-y-2.5 text-xs">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                        <div>
                          <span className="font-semibold text-[#6A1B1A]">
                            Ví điểm khả dụng: {userPoints.toLocaleString('vi-VN')} điểm (= {(userPoints * pointValueVnd).toLocaleString('vi-VN')}đ)
                          </span>
                          <span className="text-[#2C2C2C]/70 block">
                            Quy đổi 1 điểm = {pointValueVnd.toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      </div>

                      {userPoints > 0 && (
                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#6A1B1A]">
                          <input
                            type="checkbox"
                            checked={usePoints}
                            onChange={(e) => {
                              setUsePoints(e.target.checked);
                              if (!e.target.checked) setPointsToRedeemInput(0);
                            }}
                            className="accent-[#6A1B1A] w-4 h-4"
                          />
                          <span>Dùng ví điểm</span>
                        </label>
                      )}
                    </div>

                    {usePoints && userPoints > 0 && (
                      <div className="pt-2 border-t border-[#E8DDD3] flex items-center justify-between gap-3">
                        <span className="text-neutral-600">Số điểm muốn dùng:</span>
                        <input
                          type="number"
                          min={0}
                          max={userPoints}
                          value={pointsToRedeemInput || pointsUsedCount}
                          onChange={(e) => setPointsToRedeemInput(Math.max(0, Math.min(userPoints, Number(e.target.value) || 0)))}
                          className="w-28 p-1.5 rounded-lg border border-[#D4AF37]/50 bg-white font-mono font-bold text-right text-[#6A1B1A]"
                        />
                      </div>
                    )}

                    {/* Insufficient points notice + Topup CTA (Spec Section IX) */}
                    {(userPoints * pointValueVnd < subtotal - discountAmount) && (
                      <div className="pt-2 border-t border-[#E8DDD3] flex items-center justify-between gap-2 text-[11px] text-amber-800">
                        <span>
                          Số dư điểm chưa đủ thanh toán 100% đơn này. Có thể nạp thêm hoặc thanh toán phần còn thiếu.
                        </span>
                        {onNavigateToWallet && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onNavigateToWallet();
                            }}
                            className="shrink-0 px-2.5 py-1 rounded-lg bg-[#6A1B1A] text-[#F6DD86] font-bold hover:bg-[#521312] cursor-pointer"
                          >
                            Nạp Tiền Ví
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* QR Preview if VNPAY / Bank Transfer & payable > 0 */}
                  {finalTotal > 0 && (paymentMethod === 'vnpay_qr' || paymentMethod === 'bank_transfer') && (
                    <div className="p-4 rounded-xl bg-[#6A1B1A]/5 border border-[#6A1B1A]/20 flex items-center gap-4">
                      <div className="w-20 h-20 bg-white p-1 rounded-lg border border-[#E8DDD3] flex items-center justify-center shrink-0">
                        <QrCode className="w-16 h-16 text-[#6A1B1A]" />
                      </div>
                      <div className="text-xs space-y-1">
                        <div className="font-bold text-[#6A1B1A]">Ngân Hàng MB Bank - Chi nhánh Vũng Tàu</div>
                        <div>Số tài khoản: <span className="font-mono font-bold text-[#2C2C2C]">0934355577</span></div>
                        <div>Chủ tài khoản: <span className="font-bold text-[#2C2C2C]">HOÀNG ANH VŨNG TÀU</span></div>
                        <div className="text-[#2C2C2C]/70">
                          Nội dung: <span className="font-mono text-[#6A1B1A]">THUE XE {customerPhone || '[SĐT]'}</span>
                        </div>
                        <div className="text-[11px] text-amber-700 font-medium">
                          * Giao dịch sẽ ở trạng thái chờ đối soát cho đến khi hệ thống xác nhận đã nhận tiền.
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* LIVE PRICE PREVIEW (All Steps) */}
          <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#6A1B1A] border-b border-[#E8DDD3] pb-2">
              <span>Phương tiện: {selectedVehicle?.name} (x{quantity})</span>
              <span className="font-mono">{totalDays} ngày thuê</span>
            </div>

            <div className="space-y-1.5 text-xs text-[#2C2C2C]/80 pt-1">
              <div className="flex justify-between">
                <span>Đơn giá ngày:</span>
                <span>{selectedVehicle?.pricePerDay.toLocaleString('vi-VN')}đ / 24h</span>
              </div>
              <div className="flex justify-between">
                <span>Tạm tính ({totalDays} ngày x {quantity} xe):</span>
                <span>{subtotal.toLocaleString('vi-VN')}đ</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Ưu đãi thuê dài ngày (&ge;3 ngày {promoDiscountPercent}%):</span>
                  <span>-{discountAmount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              {pointsDiscount > 0 && (
                <div className="flex justify-between text-amber-700 font-medium">
                  <span>Trừ từ ví điểm ({pointsUsedCount.toLocaleString('vi-VN')} điểm):</span>
                  <span>-{pointsDiscount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-[#2C2C2C]/70 border-t border-[#E8DDD3] pt-1.5">
                <span>Tiền cọc giữ xe (đối soát hoàn trả khi trả xe):</span>
                <span className="font-semibold text-[#6A1B1A]">{deposit.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-[#6A1B1A] pt-1">
                <span className="font-serif">
                  {bookingMode === 'direct_no_topup' ? 'Tổng tiền dự kiến thanh toán khi nhận:' : 'Số tiền còn phải thanh toán:'}
                </span>
                <span className="text-lg font-serif text-[#6A1B1A] tabular-nums">
                  {finalTotal.toLocaleString('vi-VN')}đ
                </span>
              </div>
              <div className="text-[11px] text-right text-emerald-700 font-medium">
                + Dự kiến tích lũy {pointsEarned} điểm ({rewardRatePercent}% sau khi hoàn tất trả xe & đối soát)
              </div>
            </div>
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="p-4 bg-[#FAF8F5] border-t border-[#E8DDD3] flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3)}
              className="px-4 py-2.5 rounded-xl border border-[#E8DDD3] text-xs font-semibold text-[#2C2C2C] hover:bg-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quay Lại</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#2C2C2C]/70 hover:text-[#2C2C2C] cursor-pointer"
            >
              Hủy
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              disabled={!availabilityCheck.isAvailable || isHoldExpired}
              onClick={handleNextStep}
              className="golden-shine px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Tiếp Tục</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting || !availabilityCheck.isAvailable || isHoldExpired}
              onClick={handleFinalSubmit}
              className="golden-shine px-7 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-[#521312] border-t-transparent rounded-full animate-spin" />
                  <span>Đang Xử Lý Đơn...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {bookingMode === 'direct_no_topup'
                      ? 'Gửi Yêu Cầu Đặt Xe Nhanh'
                      : 'Xác Nhận Đặt Thuê Xe'}
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Shared Google Maps LocationSelectionModal inside Step 2 (preserves 05:00 hold timer) */}
      <LocationSelectionModal
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        triggerRef={mapTriggerButtonRef}
        title="Chọn Địa Điểm Nhận Xe Tại Vũng Tàu"
        subtitle="Chạm bản đồ, tìm kiếm địa điểm hoặc định vị GPS rồi bấm xác nhận"
        mode="pickup"
        selectedLocation={pickupLocationData}
        markerLocations={{
          store: storeLocation,
          pickup: pickupLocationData
        }}
        confirmButtonLabel="XÁC NHẬN ĐỊA ĐIỂM"
        onConfirmLocation={(confirmed) => {
          const deliveryNormalized: RentalLocation = {
            ...confirmed,
            locationType: 'DELIVERY'
          };
          setPickupLocationData(deliveryNormalized);
          setDeliveryLocation(
            deliveryNormalized.detail
              ? `${deliveryNormalized.address} (${deliveryNormalized.detail})`
              : deliveryNormalized.address
          );
          setIsMapPickerOpen(false);
        }}
      />
    </div>
  );
};
