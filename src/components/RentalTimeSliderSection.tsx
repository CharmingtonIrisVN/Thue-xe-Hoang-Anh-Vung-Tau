import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RentalBooking, Vehicle } from '../types/rental';
import { MotorcycleVisual3D } from './MotorcycleVisual3D';
import { ActiveTab } from './Header';
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Calendar,
  Sparkles,
  Zap,
  MapPin,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface RentalTimeSliderSectionProps {
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  onOpenBooking: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const RentalTimeSliderSection: React.FC<RentalTimeSliderSectionProps> = ({
  bookings,
  vehicles,
  onOpenBooking,
  onNavigate
}) => {
  // 1. Existing Active Booking lookup
  const activeBooking = useMemo(() => {
    return bookings.find(
      (b) => b.rentalStatus === 'active' || b.rentalStatus === 'overdue'
    );
  }, [bookings]);

  const activeVehicle = useMemo(() => {
    if (!activeBooking) return vehicles[0];
    return vehicles.find((v) => v.id === activeBooking.vehicleId) || vehicles[0];
  }, [activeBooking, vehicles]);

  // Real-time ticker
  const [currentMs, setCurrentMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Time calculations
  const timeData = useMemo(() => {
    if (activeBooking) {
      const startStr = `${activeBooking.startDate}T${activeBooking.startTime || '08:00'}:00`;
      const endStr = `${activeBooking.endDate}T${activeBooking.endTime || '18:00'}:00`;
      const endMs = new Date(endStr).getTime();
      const startMs = new Date(startStr).getTime();
      const diffMs = (isNaN(endMs) ? Date.now() + 86400000 : endMs) - currentMs;
      const isOverdue = diffMs < 0;
      const absDiff = Math.abs(diffMs);

      const totalSec = Math.floor(absDiff / 1000);
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      return {
        hasActive: true,
        isOverdue,
        days,
        hours,
        minutes,
        seconds,
        vehicleName: activeBooking.vehicleName,
        bookingCode: activeBooking.bookingCode,
        plateNumber: activeVehicle?.plateNumber || '72C1-888.99',
        endDate: activeBooking.endDate
      };
    } else {
      // Demo preview for visitors without active booking
      // Simulated 1 day, 14 hours, 32 mins, 45 secs decreasing
      const demoRemaining = 138765 - Math.floor((currentMs / 1000) % 86400);
      const safeSec = Math.max(0, demoRemaining);
      const days = Math.floor(safeSec / 86400);
      const hours = Math.floor((safeSec % 86400) / 3600);
      const minutes = Math.floor((safeSec % 3600) / 60);
      const seconds = safeSec % 60;

      return {
        hasActive: false,
        isOverdue: false,
        days: Math.max(0, days),
        hours: Math.max(0, hours),
        minutes: Math.max(0, minutes),
        seconds: Math.max(0, seconds),
        vehicleName: 'Honda SH Mode 125cc Đỏ Burgundy',
        bookingCode: 'DEMO-PREVIEW',
        plateNumber: '72C1-888.99',
        endDate: 'Kích hoạt khi nhận xe'
      };
    }
  }, [activeBooking, currentMs]);

  // 2. Right Side: 5 Service Banners Slider
  const banners = [
    {
      id: 1,
      tag: 'Giao Xe Siêu Tốc',
      title: 'Giao Xe Tận Nơi Trong 10 Phút',
      highlight: 'Miễn Phí Toàn Thành Phố Vũng Tàu',
      desc: 'Đội ngũ nhân viên Hoàng Anh túc trực tại Bãi Trước, Bãi Sau, Bến tàu cánh ngầm và trung tâm TP, giao nhận xe tận sảnh khách sạn hoặc Villa.',
      cta: 'Đặt Xe Giao Tận Nơi',
      action: onOpenBooking,
      bgGradient: 'from-[#4A1011] via-[#6A1B1A] to-[#2E090A]',
      accentColor: '#F4D58D',
      icon: Zap
    },
    {
      id: 2,
      tag: 'Đội Xe Đời Mới',
      title: 'Dàn Xe Honda & Yamaha 2024 - 2026',
      highlight: '100% Khóa Smartkey & Phanh ABS',
      desc: 'SH Mode, Air Blade 160cc, Vision, Lead, Vespa thời thượng. Xe được kiểm tra áp suất lốp, nhớt máy và rửa sạch bóng trước khi bàn giao.',
      cta: 'Khám Phá Danh Sách Xe',
      action: () => onNavigate('vehicles'),
      bgGradient: 'from-[#2C0C0D] via-[#521312] to-[#1F0708]',
      accentColor: '#D4AF37',
      icon: ShieldCheck
    },
    {
      id: 3,
      tag: 'Trải Nghiệm Du Lịch',
      title: 'Cẩm Nang Vi Vu Phố Biển',
      highlight: 'Tặng Bản Đồ Cung Đường Đẹp Nhất',
      desc: 'Chinh phục Đèo Nước Ngọt, ngắm hoàng hôn ngọn Hải Đăng, ghé Mũi Nghinh Phong và thưởng thức hải sản Vũng Tàu với lịch trình gợi ý độc quyền.',
      cta: 'Xem Bảng Giá Ưu Đãi',
      action: () => onNavigate('pricing'),
      bgGradient: 'from-[#3D0A0B] via-[#6A1B1A] to-[#250506]',
      accentColor: '#F6DD86',
      icon: MapPin
    },
    {
      id: 4,
      tag: 'Thủ Tục Đơn Giản',
      title: 'Thuê Xe Chỉ Cần 1 Phút',
      highlight: 'Cam Kết Không Giữ CCCD Gốc',
      desc: 'Chỉ đối chiếu và chụp hình CCCD, nhận xe ngay. Hỗ trợ 2 nón bảo hiểm chuẩn chất lượng, 2 áo mưa cao cấp và 2 lít xăng ban đầu.',
      cta: 'Xem Quy Trình Thuê',
      action: () => onNavigate('home'),
      bgGradient: 'from-[#521312] via-[#751C1A] to-[#36090A]',
      accentColor: '#F4D58D',
      icon: Calendar
    },
    {
      id: 5,
      tag: 'Hoàng Anh Club',
      title: 'Tích Lũy Điểm Thưởng Khách Thân Thiết',
      highlight: 'Tích Đến 10% – Đổi Ngày Thuê Miễn Phí',
      desc: 'Mỗi chuyến thuê đều tự động tích điểm vào ví. Điểm thưởng có thể dùng giảm giá trực tiếp, nâng hạng xe hoặc nhận quà tặng đặc sản Vũng Tàu.',
      cta: 'Xem Ví Điểm Thưởng',
      action: () => onNavigate('wallet'),
      bgGradient: 'from-[#380A0B] via-[#5C1617] to-[#1C0405]',
      accentColor: '#D4AF37',
      icon: Sparkles
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Auto advance every 5s
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, banners.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % banners.length);
  };

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) {
      handleNext();
    } else if (diff < -50) {
      handlePrev();
    }
    touchStartX.current = null;
  };

  const pad = (n: number) => n.toString().padStart(2, '0');

  return (
    <section className="py-14 sm:py-18 bg-[#FAF8F5] relative overflow-hidden border-t border-[#E8DDD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Lead-in */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#6A1B1A] mb-1.5">
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Tiện Ích & Đồng Hồ Hành Trình</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#6A1B1A]">
              Theo Dõi Thuê Xe & Dịch Vụ Nổi Bật
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#2C2C2C]/70 max-w-md">
            Cập nhật thời gian thực theo từng giây giúp quý khách thong dong tận hưởng kỳ nghỉ tại Vũng Tàu.
          </p>
        </div>

        {/* 2 Horizontal Columns Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* =========================================================================
              LEFT BLOCK: THỜI GIAN THUÊ CÒN LẠI (lg:col-span-5)
              ========================================================================= */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#4A1011] via-[#6A1B1A] to-[#2E090A] text-[#FAF8F5] rounded-2xl border-2 border-[#D4AF37]/60 p-6 sm:p-7 shadow-xl flex flex-col justify-between relative overflow-hidden">
            
            {/* Ambient Background Gold Glow */}
            <div className="absolute top-0 right-0 w-56 h-56 bg-[#D4AF37]/15 rounded-full blur-3xl pointer-events-none" />
            
            {/* Top Bar Status */}
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#D4AF37] animate-pulse" />
                <span className="font-serif font-bold text-sm tracking-wider text-[#F4D58D] uppercase">
                  THỜI GIAN THUÊ CÒN LẠI
                </span>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                timeData.hasActive
                  ? timeData.isOverdue
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/40'
                    : 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
                  : 'bg-[#D4AF37]/20 text-[#F4D58D] border-[#D4AF37]/40'
              }`}>
                {timeData.hasActive
                  ? timeData.isOverdue ? 'Quá giờ hẹn' : 'Đang thuê live'
                  : 'Đồng hồ mẫu minh họa'}
              </span>
            </div>

            {/* Vehicle Info & Visual Row */}
            <div className="relative z-10 grid grid-cols-12 gap-3 items-center mb-6">
              <div className="col-span-7">
                <div className="text-xs text-[#FAF8F5]/70 font-mono">
                  Mã đơn: <span className="font-bold text-[#F4D58D]">{timeData.bookingCode}</span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-white mt-0.5 line-clamp-1">
                  {timeData.vehicleName}
                </h3>
                <div className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-1 rounded-md bg-[#250506] border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F4D58D]">
                  <span>Biển số: {timeData.plateNumber}</span>
                </div>
              </div>

              {/* Scooter Visual on the right */}
              <div className="col-span-5 flex items-center justify-center">
                <MotorcycleVisual3D
                  vehicleName={activeVehicle?.name || timeData.vehicleName}
                  category={activeVehicle?.category || 'motorbike'}
                  plateNumber={timeData.plateNumber}
                  colorHex={activeVehicle?.colorHex || '#6A1B1A'}
                  isFloating={true}
                  className="w-full max-h-24 scale-105"
                />
              </div>
            </div>

            {/* 4 Digit Counter Boxes: Ngày - Giờ - Phút - Giây */}
            <div className="relative z-10 grid grid-cols-4 gap-2.5 mb-6">
              
              {/* Days */}
              <div className="bg-[#240607]/90 rounded-xl border border-[#D4AF37]/50 p-2.5 text-center shadow-inner">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#F4D58D] tracking-tight">
                  {pad(timeData.days)}
                </div>
                <div className="text-[10px] uppercase font-bold text-[#FAF8F5]/70 mt-0.5 tracking-wider">
                  Ngày
                </div>
              </div>

              {/* Hours */}
              <div className="bg-[#240607]/90 rounded-xl border border-[#D4AF37]/50 p-2.5 text-center shadow-inner">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#F4D58D] tracking-tight">
                  {pad(timeData.hours)}
                </div>
                <div className="text-[10px] uppercase font-bold text-[#FAF8F5]/70 mt-0.5 tracking-wider">
                  Giờ
                </div>
              </div>

              {/* Minutes */}
              <div className="bg-[#240607]/90 rounded-xl border border-[#D4AF37]/50 p-2.5 text-center shadow-inner">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#F4D58D] tracking-tight">
                  {pad(timeData.minutes)}
                </div>
                <div className="text-[10px] uppercase font-bold text-[#FAF8F5]/70 mt-0.5 tracking-wider">
                  Phút
                </div>
              </div>

              {/* Seconds */}
              <div className="bg-[#240607]/90 rounded-xl border border-[#D4AF37]/50 p-2.5 text-center shadow-inner">
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-[#FFF2B8] tracking-tight animate-pulse">
                  {pad(timeData.seconds)}
                </div>
                <div className="text-[10px] uppercase font-bold text-[#FAF8F5]/70 mt-0.5 tracking-wider">
                  Giây
                </div>
              </div>
            </div>

            {/* Bottom Actions & Guidance */}
            <div className="relative z-10 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <div className="text-xs text-[#FAF8F5]/80">
                {timeData.hasActive ? (
                  <span>Hạn trả xe: <b className="text-[#F4D58D]">{timeData.endDate}</b></span>
                ) : (
                  <span>Bạn chưa có đơn thuê xe active</span>
                )}
              </div>

              {timeData.hasActive ? (
                <button
                  onClick={() => onNavigate('active-rentals')}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#D4AF37] text-[#521312] hover:bg-[#F4D58D] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>Quản lý đơn</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={onOpenBooking}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-[#D4AF37] to-[#F4D58D] text-[#521312] hover:shadow-lg transition-all cursor-pointer flex items-center gap-1"
                >
                  <span>Đặt xe ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

          {/* =========================================================================
              RIGHT BLOCK: SLIDER BANNER DỊCH VỤ HOÀNG ANH (lg:col-span-7)
              ========================================================================= */}
          <div
            className="lg:col-span-7 rounded-2xl border border-[#E8DDD3] shadow-xl overflow-hidden relative flex flex-col justify-between"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Active Slide Background Container */}
            {banners.map((b, idx) => {
              const IconComponent = b.icon;
              const isActive = idx === currentSlide;
              return (
                <div
                  key={b.id}
                  className={`absolute inset-0 bg-gradient-to-br ${b.bgGradient} text-[#FAF8F5] p-6 sm:p-8 flex flex-col justify-between transition-opacity duration-700 ease-in-out ${
                    isActive ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  {/* Decorative background radial spotlight */}
                  <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

                  {/* Header Tag */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5]/10 border border-[#D4AF37]/40 text-[#F4D58D] uppercase tracking-wider">
                        <IconComponent className="w-3.5 h-3.5 text-[#D4AF37]" />
                        {b.tag}
                      </span>
                      <span className="text-xs font-mono text-[#FAF8F5]/60">
                        0{idx + 1} / 0{banners.length}
                      </span>
                    </div>

                    <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif font-bold text-white tracking-tight leading-snug">
                      {b.title}
                    </h3>
                    <div className="text-sm sm:text-base font-bold text-[#F4D58D] mt-1.5">
                      {b.highlight}
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed max-w-xl">
                      {b.desc}
                    </p>
                  </div>

                  {/* Action CTA */}
                  <div className="pt-6 flex items-center justify-between">
                    <button
                      onClick={b.action}
                      className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider text-[#521312] bg-[#D4AF37] hover:bg-[#F4D58D] transition-colors shadow-md cursor-pointer"
                    >
                      <span>{b.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#521312] group-hover:translate-x-1 transition-transform" />
                    </button>

                    <div className="text-[11px] text-[#FAF8F5]/60 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Hoàng Anh Vũng Tàu cam kết</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Slider Navigation Controls (Always Top Layer) */}
            <div className="relative z-20 min-h-[300px] sm:min-h-[320px] pointer-events-none flex flex-col justify-end p-4">
              <div className="pointer-events-auto flex items-center justify-between">
                
                {/* Dots Indicator */}
                <div className="flex items-center gap-2">
                  {banners.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      aria-label={`Chuyển tới slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                        currentSlide === idx ? 'w-7 bg-[#D4AF37]' : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>

                {/* Prev / Next Arrows */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    aria-label="Slide trước"
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-[#6A1B1A] text-white border border-[#D4AF37]/40 flex items-center justify-center transition-colors cursor-pointer shadow-md"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNext}
                    aria-label="Slide tiếp theo"
                    className="w-8 h-8 rounded-full bg-black/40 hover:bg-[#6A1B1A] text-white border border-[#D4AF37]/40 flex items-center justify-center transition-colors cursor-pointer shadow-md"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
