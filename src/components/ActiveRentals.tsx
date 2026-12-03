import React, { useState, useMemo, useEffect } from 'react';
import { RentalBooking, StoreLocationConfig, Vehicle } from '../types/rental';
import { LuxuryRentalCountdown3D } from './LuxuryRentalCountdown3D';
import { LiveFleetMapPanel } from './LiveRentalMap';
import {
  Clock,
  Phone,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  CreditCard,
  Coins,
  Bike,
  Compass,
  FileText,
  Check,
  Navigation,
  Camera
} from 'lucide-react';

interface ActiveRentalsProps {
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  storeLocation?: StoreLocationConfig;
  userPoints?: number;
  overduePointsPerHour?: number;
  pointValueVnd?: number;
  onRequestReturn: (
    bookingId: string,
    details: { returnLocation: string; returnNotes: string; handoverPhotoName?: string }
  ) => void;
  onOpenBookingModal?: () => void;
  onViewLiveMap?: (booking: RentalBooking) => void;
}

export const ActiveRentals: React.FC<ActiveRentalsProps> = ({
  bookings,
  vehicles,
  storeLocation,
  userPoints = 1450,
  overduePointsPerHour = 30,
  pointValueVnd = 1000,
  onRequestReturn,
  onOpenBookingModal,
  onViewLiveMap
}) => {
  // Include active, overdue, return_requested, waiting_handover, pending_confirmation
  const activeBookings = useMemo(() => {
    return bookings.filter(
      (b) =>
        b.rentalStatus === 'active' ||
        b.rentalStatus === 'overdue' ||
        b.rentalStatus === 'return_requested' ||
        b.rentalStatus === 'waiting_handover' ||
        b.rentalStatus === 'pending_confirmation'
    );
  }, [bookings]);

  const [selectedBookingId, setSelectedBookingId] = useState<string>(() => {
    return activeBookings[0]?.id || '';
  });

  // Real-time timestamp for overdue fee estimation
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNowMs(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);

  // Modal states
  const [returnModalBooking, setReturnModalBooking] = useState<RentalBooking | null>(null);
  const [returnLocation, setReturnLocation] = useState('119/7 Hoàng Hoa Thám (Cửa hàng)');
  const [returnNotes, setReturnNotes] = useState('Xe hoạt động bình thường, đầy đủ 2 mũ bảo hiểm & giá đỡ');
  const [handoverPhotoName, setHandoverPhotoName] = useState('');
  const [returnRequestedSent, setReturnRequestedSent] = useState<boolean>(false);

  const currentBooking = useMemo(() => {
    if (!activeBookings.length) return null;
    const found = activeBookings.find((b) => b.id === selectedBookingId);
    return found || activeBookings[0];
  }, [activeBookings, selectedBookingId]);

  const currentVehicle = useMemo(() => {
    if (!currentBooking) return undefined;
    return vehicles.find((v) => v.id === currentBooking.vehicleId);
  }, [currentBooking, vehicles]);

  // Dual Time Info: Total contracted hours vs Real-time remaining / overdue
  const contractDurationInfo = useMemo(() => {
    if (!currentBooking) return { totalHoursLabel: '0 Giờ', isOverdue: false, overdueHours: 0, overdueFeeVnd: 0, overdueFeePts: 0 };

    const startMs = new Date(`${currentBooking.startDate}T${currentBooking.startTime || '08:00'}:00`).getTime();
    const endMs = new Date(`${currentBooking.endDate}T${currentBooking.endTime || '18:00'}:00`).getTime();
    const totalContractHours = Math.max(Math.round((endMs - startMs) / 3600000), currentBooking.totalDays * 24);

    const diffMs = endMs - nowMs;
    const isOverdue = diffMs < 0 && currentBooking.rentalStatus !== 'completed';
    const overdueHours = isOverdue ? Math.ceil(Math.abs(diffMs) / 3600000) : 0;
    const overdueFeePts = overdueHours * overduePointsPerHour;
    const overdueFeeVnd = overdueFeePts * pointValueVnd;

    return {
      totalHoursLabel: `${totalContractHours} Giờ (${currentBooking.totalDays} Ngày)`,
      isOverdue,
      overdueHours,
      overdueFeeVnd,
      overdueFeePts
    };
  }, [currentBooking, nowMs, overduePointsPerHour, pointValueVnd]);

  const getStatusDisplay = (status: RentalBooking['rentalStatus']) => {
    switch (status) {
      case 'pending_confirmation':
        return { label: 'Chờ xác nhận đơn trực tiếp', cls: 'bg-amber-900/80 border-amber-400 text-amber-200' };
      case 'waiting_handover':
        return { label: 'Đã xác nhận · Chờ nhận xe', cls: 'bg-sky-900/80 border-sky-400 text-sky-200' };
      case 'return_requested':
        return { label: 'Đang yêu cầu trả xe · Chờ đối soát', cls: 'bg-purple-900/80 border-purple-400 text-purple-200' };
      case 'overdue':
        return { label: 'Quá hạn trả xe', cls: 'bg-red-900/80 border-red-400 text-red-200' };
      default:
        return { label: 'Đang thuê xe', cls: 'bg-emerald-900/80 border-emerald-400 text-emerald-200' };
    }
  };

  return (
    <section className="py-12 md:py-20 bg-gradient-to-b from-[#2B0607] via-[#3D0A0B] to-[#1F0405] text-[#FAF8F5] min-h-[85vh] relative overflow-hidden">
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-[#D4AF37]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-[#6A1B1A]/40 rounded-full blur-[160px] pointer-events-none" />

      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D4AF37 1px, transparent 1px)',
          backgroundSize: '28px 28px'
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#521312]/80 border border-[#D4AF37]/40 text-[#F4E8C1] text-xs font-semibold uppercase tracking-widest shadow-lg">
            <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>ĐỒNG HỒ ĐẾM NGƯỢC THỜI GIAN THUÊ LUXURY 3D</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-wide">
            Theo Dõi Hành Trình <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059]">Hoàng Anh Vũng Tàu</span>
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-[#FAF8F5]/80 font-light leading-relaxed max-w-2xl mx-auto">
            Hệ thống đồng bộ thời gian thực theo mốc trả xe trên hợp đồng đã xác nhận. Hỗ trợ gửi phiếu trả xe đối soát cọc minh bạch hoặc đặt thêm chuyến mới nhanh chóng.
          </p>
        </div>

        {!currentBooking ? (
          <div className="max-w-xl mx-auto bg-[#3D0A0B]/80 border border-[#D4AF37]/40 rounded-3xl p-8 sm:p-12 text-center shadow-2xl backdrop-blur-md space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-[#D4AF37]/20 border border-[#D4AF37] flex items-center justify-center mx-auto text-[#D4AF37]">
              <Bike className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-serif font-bold text-white">
              Bạn chưa có đơn thuê xe đang hoạt động
            </h3>

            <p className="text-xs sm:text-sm text-[#FAF8F5]/75 leading-relaxed">
              Hãy chọn mẫu xe yêu thích và đặt ngay chuyến đi khám phá biển Vũng Tàu để kích hoạt đồng hồ theo dõi hành trình Luxury 3D.
            </p>

            <div className="pt-2">
              <button
                onClick={() => onOpenBookingModal?.()}
                className="golden-shine px-6 py-3 rounded-xl bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-xl hover:shadow-2xl transition-all cursor-pointer"
              >
                KHÁM PHÁ XE NGAY
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {activeBookings.length > 1 && (
              <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2">
                <span className="text-xs text-[#FAF8F5]/60 uppercase tracking-wider font-semibold mr-2 shrink-0">
                  Đơn của bạn ({activeBookings.length}):
                </span>
                {activeBookings.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setSelectedBookingId(b.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                      currentBooking.id === b.id
                        ? 'bg-[#D4AF37] text-[#521312] font-bold shadow-md'
                        : 'bg-[#521312]/60 text-[#FAF8F5]/80 hover:bg-[#521312] border border-[#D4AF37]/30'
                    }`}
                  >
                    <span>{b.vehicleName}</span>
                    <span className="font-mono text-[10px] opacity-80 font-bold">({b.bookingCode})</span>
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* CỘT TRÁI: ĐỒNG HỒ 3D, 3 THẺ KPI & 2 NÚT THAO TÁC */}
              <div className="lg:col-span-7 flex flex-col items-center space-y-6">
                <div className="w-full flex justify-center">
                  <LuxuryRentalCountdown3D
                    booking={currentBooking}
                    vehicle={currentVehicle}
                    onReturn={() => {
                      setReturnRequestedSent(false);
                      setReturnModalBooking(currentBooking);
                    }}
                  />
                </div>

                {/* Overdue Warning & Fee Banner (Spec Section XIII) */}
                {contractDurationInfo.isOverdue && (
                  <div className="w-full max-w-[560px] p-4 rounded-2xl bg-red-950/90 border border-red-500/70 text-xs flex items-start gap-3 shadow-lg">
                    <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 flex-1">
                      <div className="font-bold text-red-200 uppercase tracking-wide">
                        Đơn thuê xe đã quá hạn (+{contractDurationInfo.overdueHours} giờ)
                      </div>
                      <p className="text-red-100/80 leading-relaxed">
                        Phí phát sinh theo quy định Admin ({overduePointsPerHour} điểm/giờ):{' '}
                        <strong className="text-white font-mono">
                          {contractDurationInfo.overdueFeeVnd.toLocaleString('vi-VN')}đ ({contractDurationInfo.overdueFeePts} điểm)
                        </strong>
                        . Khoản phí sẽ được đối soát khi trả xe (không làm số dư ví xuống âm).
                      </p>
                    </div>
                  </div>
                )}

                {currentBooking.rentalStatus === 'return_requested' && (
                  <div className="w-full max-w-[560px] p-3.5 rounded-2xl bg-purple-950/80 border border-purple-400/60 text-xs text-purple-200 flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-purple-300 shrink-0" />
                    <span>
                      Đã gửi yêu cầu trả xe tại <strong>{currentBooking.returnLocation || 'Cửa hàng'}</strong>. Nhân viên đang kiểm tra xe và đối soát hoàn cọc.
                    </span>
                  </div>
                )}

                {/* 3 KPI Cards */}
                <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 max-w-[560px]">
                  <div className="p-4 rounded-2xl bg-[#3D0A0B]/85 border border-[#D4AF37]/35 shadow-lg flex flex-col justify-between backdrop-blur-sm">
                    <div className="flex items-center justify-between text-[#D4AF37]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4E8C1]">
                        TỔNG THỜI LƯỢNG
                      </span>
                      <Clock className="w-4 h-4 text-[#D4AF37]" />
                    </div>
                    <div className="mt-2 text-lg sm:text-xl font-mono font-bold text-white tabular-nums">
                      {contractDurationInfo.totalHoursLabel}
                    </div>
                    <span className="text-[10px] text-[#FAF8F5]/60 mt-1">
                      Tính theo hạn trả hợp đồng
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#3D0A0B]/85 border border-[#D4AF37]/35 shadow-lg flex flex-col justify-between backdrop-blur-sm">
                    <div className="flex items-center justify-between text-[#D4AF37]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4E8C1]">
                        TIỀN THUÊ & CỌC
                      </span>
                      <CreditCard className="w-4 h-4 text-[#D4AF37]" />
                    </div>
                    <div className="mt-2 text-lg sm:text-xl font-mono font-bold text-white tabular-nums">
                      {currentBooking.totalAmount.toLocaleString('vi-VN')}đ
                    </div>
                    <span className="text-[10px] text-[#F4E8C1]/80 mt-1">
                      Cọc: {currentBooking.depositAmount.toLocaleString('vi-VN')}đ ({currentBooking.paymentStatus === 'paid' ? 'Đã xác nhận' : 'Chờ đối soát'})
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#3D0A0B]/85 border border-[#D4AF37]/35 shadow-lg flex flex-col justify-between backdrop-blur-sm">
                    <div className="flex items-center justify-between text-[#D4AF37]">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4E8C1]">
                        ĐIỂM DỰ KIẾN
                      </span>
                      <Coins className="w-4 h-4 text-[#D4AF37]" />
                    </div>
                    <div className="mt-2 text-lg sm:text-xl font-mono font-bold text-[#F4E8C1] tabular-nums">
                      +{currentBooking.pointsEarned} Điểm
                    </div>
                    <span className="text-[10px] text-[#FAF8F5]/60 mt-1">
                      Ví hiện có: {userPoints.toLocaleString('vi-VN')}đ
                    </span>
                  </div>
                </div>

                {/* Action Buttons: Book New Trip & Return Request (no rental extension per policy) */}
                <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-3.5 max-w-[560px]">
                  <button
                    type="button"
                    onClick={() => onOpenBookingModal?.()}
                    className="w-full sm:flex-1 py-3.5 px-5 rounded-2xl bg-[#521312] border border-[#D4AF37] hover:bg-[#6A1B1A] text-white text-xs sm:text-sm font-serif font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer group"
                  >
                    <Bike className="w-4 h-4 text-[#D4AF37]" />
                    <span>ĐẶT CHUYẾN MỚI</span>
                  </button>

                  <button
                    disabled={currentBooking.rentalStatus === 'return_requested'}
                    onClick={() => {
                      setReturnRequestedSent(false);
                      setReturnModalBooking(currentBooking);
                    }}
                    className="golden-shine w-full sm:flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059] disabled:opacity-50 text-[#521312] text-xs sm:text-sm font-serif font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl transition-all cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#521312]" />
                    <span>
                      {currentBooking.rentalStatus === 'return_requested' ? 'ĐANG CHỜ TRẢ XE' : 'TRẢ XE NGAY'}
                    </span>
                  </button>
                </div>
              </div>

              {/* CỘT PHẢI: THÔNG TIN HỢP ĐỒNG & HỖ TRỢ 24/7 */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-3xl bg-[#3D0A0B]/90 border border-[#D4AF37]/35 p-6 shadow-2xl backdrop-blur-md space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/20 gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#D4AF37]" />
                      <span className="text-xs font-serif font-bold text-[#F4E8C1] uppercase tracking-wider">
                        HỢP ĐỒNG THUÊ XE
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusDisplay(currentBooking.rentalStatus).cls}`}>
                        {getStatusDisplay(currentBooking.rentalStatus).label}
                      </span>
                      <span className="font-mono text-xs font-bold text-[#F4E8C1] bg-[#521312] px-2.5 py-0.5 rounded-full border border-[#D4AF37]/40">
                        {currentBooking.bookingCode}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-lg font-serif font-bold text-white">
                      {currentBooking.vehicleName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[#FAF8F5]/80">
                      <span className="text-[#D4AF37] font-semibold">Biển số:</span>
                      <span className="font-mono font-bold text-white bg-black/40 px-2 py-0.5 rounded border border-[#D4AF37]/40">
                        {currentVehicle?.plateNumber || '72C1-VŨNG TÀU'}
                      </span>
                      <span className="text-white/40">·</span>
                      <span className="text-emerald-400 font-medium">Bảo hiểm 24/7</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#2A0607]/80 border border-white/5 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[#FAF8F5]/70 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Thời gian nhận:</span>
                      </span>
                      <span className="font-semibold text-white">
                        {currentBooking.startDate} ({currentBooking.startTime})
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-[#FAF8F5]/70 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Hạn trả xe:</span>
                      </span>
                      <span className="font-bold text-[#F4E8C1]">
                        {currentBooking.endDate} ({currentBooking.endTime})
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-white/10">
                      <span className="text-[#FAF8F5]/70 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Điểm giao nhận:</span>
                      </span>
                      <span className="font-medium text-white truncate max-w-[210px]">
                        {currentBooking.notes || '119/7 Hoàng Hoa Thám, Vũng Tàu'}
                      </span>
                    </div>

                    {currentBooking.rentalStatus === 'active' &&
                      typeof currentBooking.latitude === 'number' &&
                      typeof currentBooking.longitude === 'number' && (
                        <div className="flex items-center justify-between pt-2 border-t border-white/10 gap-2">
                          <div className="min-w-0">
                            <span className="text-emerald-300 font-bold flex items-center gap-1.5 text-[11px]">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                              Live Location
                            </span>
                            <div className="text-[10px] font-mono text-[#FAF8F5]/75 truncate">
                              {currentBooking.latitude.toFixed(5)}, {currentBooking.longitude.toFixed(5)}
                              {currentBooking.locationLabel ? ` · ${currentBooking.locationLabel}` : ''}
                            </div>
                          </div>
                          {onViewLiveMap && (
                            <button
                              type="button"
                              onClick={() => onViewLiveMap(currentBooking)}
                              className="shrink-0 px-2.5 py-1 rounded-lg bg-[#D4AF37] text-[#521312] text-[11px] font-bold hover:bg-[#F4E8C1] transition-colors cursor-pointer"
                            >
                              View Map
                            </button>
                          )}
                        </div>
                      )}
                  </div>

                  <div className="space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] block">
                      TIỆN ÍCH HOÀNG ANH ĐI KÈM:
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs text-[#FAF8F5]/85">
                      <div className="flex items-center gap-1.5 bg-[#521312]/50 p-2 rounded-xl border border-white/5">
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{currentBooking.helmetCount} Mũ bảo hiểm</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#521312]/50 p-2 rounded-xl border border-white/5">
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{currentBooking.hasPhoneHolder ? 'Có giá đỡ ĐT' : 'Không giá đỡ ĐT'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#521312]/50 p-2 rounded-xl border border-white/5">
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{currentBooking.hasRaincoat ? 'Có áo mưa tiện lợi' : 'Áo mưa tự túc'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-[#521312]/50 p-2 rounded-xl border border-white/5">
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Cứu hộ tận nơi 24/7</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 24/7 Rescue Support */}
                <div className="rounded-3xl bg-gradient-to-br from-[#521312] to-[#3D0A0B] border border-[#D4AF37]/50 p-5 shadow-xl flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-serif font-bold text-[#F4E8C1] uppercase tracking-wider">
                      ĐỘI CỨU HỘ VŨNG TÀU 24/7
                    </div>
                    <p className="text-[11px] text-[#FAF8F5]/80">
                      Hỗ trợ kỹ thuật, đổi xe tương đương dọc biển Bãi Trước & Bãi Sau
                    </p>
                  </div>

                  <a
                    href="tel:0934355577"
                    className="golden-shine shrink-0 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold flex items-center gap-1.5 shadow-md hover:scale-105 transition-transform"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#521312]" />
                    <span>0934 355 577</span>
                  </a>
                </div>

                {/* Suggested Vũng Tàu Itinerary */}
                <div className="rounded-3xl bg-[#3D0A0B]/80 border border-[#D4AF37]/25 p-5 shadow-lg space-y-3">
                  <div className="flex items-center gap-2 text-[#D4AF37]">
                    <Compass className="w-4 h-4 text-[#D4AF37]" />
                    <span className="text-xs font-serif font-bold text-[#F4E8C1] uppercase tracking-wider">
                      ĐIỂM ĐẾN GỢI Ý CÙNG {currentBooking.vehicleName.split(' ')[1] || 'XE'}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs text-[#FAF8F5]/80">
                    <div className="flex items-start gap-2 bg-[#2A0607]/60 p-2.5 rounded-xl">
                      <Navigation className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-white">Ngọn Hải Đăng Vũng Tàu:</span>
                        <p className="text-[11px] text-[#FAF8F5]/70">Đường Núi Nhỏ uốn lượn, ngắm toàn cảnh vịnh biển và thưởng thức sữa chua cô Tiên.</p>
                      </div>
                    </div>

                    <div className="flex items-start gap-2 bg-[#2A0607]/60 p-2.5 rounded-xl">
                      <Navigation className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-white">Mũi Nghinh Phong & Bãi Sau:</span>
                        <p className="text-[11px] text-[#FAF8F5]/70">Lộng gió biển cả ngày đêm, địa điểm check-in cổng trời và dạo phố ẩm thực đêm.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Real-Time Google Maps Fleet Tracking for all active rentals */}
            <div className="pt-4">
              <LiveFleetMapPanel
                bookings={bookings}
                vehicles={vehicles}
                storeLocation={storeLocation}
                focusedBookingId={currentBooking.id}
                onSelectBooking={(id) => {
                  if (id) setSelectedBookingId(id);
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* MODAL: YÊU CẦU TRẢ XE & ĐỐI SOÁT CỌC */}
      {returnModalBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#3D0A0B] border border-[#D4AF37] rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl text-white space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#D4AF37]/30">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                <h3 className="text-lg font-serif font-bold text-[#F4E8C1]">
                  Phiếu Yêu Cầu Trả Xe & Đối Soát
                </h3>
              </div>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-[#521312] border border-[#D4AF37]/40 text-[#D4AF37]">
                {returnModalBooking.bookingCode}
              </span>
            </div>

            {!returnRequestedSent ? (
              <>
                <p className="text-xs text-[#FAF8F5]/85 leading-relaxed">
                  Gửi yêu cầu bàn giao lại xe <strong className="text-white">{returnModalBooking.vehicleName}</strong>. Nhân viên Hoàng Anh sẽ kiểm tra tình trạng thực tế, phụ kiện và đối soát hoàn cọc theo quy định.
                </p>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#D4AF37] uppercase tracking-wider mb-1">
                      Địa điểm bàn giao trả xe
                    </label>
                    <input
                      type="text"
                      value={returnLocation}
                      onChange={(e) => setReturnLocation(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#2A0607] border border-[#D4AF37]/40 text-white text-xs focus:outline-none focus:border-[#F4E8C1]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#D4AF37] uppercase tracking-wider mb-1">
                      Ghi chú tình trạng xe / Số km / Mức xăng
                    </label>
                    <textarea
                      rows={2}
                      value={returnNotes}
                      onChange={(e) => setReturnNotes(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-[#2A0607] border border-[#D4AF37]/40 text-white text-xs focus:outline-none focus:border-[#F4E8C1]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-[#D4AF37] uppercase tracking-wider mb-1">
                      Đính kèm ảnh bàn giao xe (tuỳ chọn)
                    </label>
                    <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#2A0607] border border-dashed border-[#D4AF37]/50 cursor-pointer hover:bg-[#521312]/50">
                      <Camera className="w-4 h-4 text-[#D4AF37]" />
                      <span className="text-xs text-white/80 truncate">
                        {handoverPhotoName || 'Chọn ảnh chụp đồng hồ km / ngoại quan xe...'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) setHandoverPhotoName(file.name);
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#2A0607] border border-[#D4AF37]/30 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[#FAF8F5]/80">
                    <Coins className="w-4 h-4 text-[#D4AF37]" />
                    <span>Khoản cọc chờ đối soát:</span>
                  </div>
                  <span className="font-mono font-bold text-[#F4E8C1] text-sm">
                    {returnModalBooking.depositAmount.toLocaleString('vi-VN')}đ
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
                  <button
                    onClick={() => setReturnModalBooking(null)}
                    className="w-full sm:w-auto px-4 py-2.5 text-xs font-semibold text-[#FAF8F5]/70 hover:text-white cursor-pointer"
                  >
                    Hủy / Tiếp Tục Sử Dụng
                  </button>

                  <button
                    onClick={() => {
                      setReturnRequestedSent(true);
                      onRequestReturn(returnModalBooking.id, {
                        returnLocation,
                        returnNotes,
                        handoverPhotoName: handoverPhotoName || undefined
                      });
                    }}
                    className="golden-shine w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-lg cursor-pointer"
                  >
                    Gửi Phiếu Yêu Cầu Trả Xe
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-14 h-14 rounded-full bg-purple-500/20 border border-purple-400 text-purple-300 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-lg font-serif font-bold text-white">
                  Đã Ghi Nhận Yêu Cầu Trả Xe
                </h4>
                <p className="text-xs text-[#FAF8F5]/80 max-w-sm mx-auto leading-relaxed">
                  Phiếu trả xe cho đơn <strong>{returnModalBooking.bookingCode}</strong> đã chuyển sang bộ phận giao nhận. Sau khi nhân viên kiểm tra thực tế, hệ thống sẽ hoàn cọc và cộng +{returnModalBooking.pointsEarned} điểm thưởng vào ví của bạn.
                </p>
                <button
                  onClick={() => setReturnModalBooking(null)}
                  className="px-6 py-2 rounded-xl bg-[#521312] border border-[#D4AF37] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Đóng Hộp Thoại
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
