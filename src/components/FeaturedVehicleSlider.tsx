import React, { useState, useEffect, useRef } from 'react';
import { Vehicle } from '../types/rental';
import { ChevronLeft, ChevronRight, Sparkles, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';

interface FeaturedVehicleSliderProps {
  vehicles: Vehicle[];
  onSelectVehicleForBooking: (vehicleId: string) => void;
  onExploreAll: () => void;
}

export const FeaturedVehicleSlider: React.FC<FeaturedVehicleSliderProps> = ({
  vehicles,
  onSelectVehicleForBooking,
  onExploreAll
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  // Pick top featured vehicles or fallback to all available
  const featured = vehicles.filter((v) => v.status === 'available').slice(0, 6);
  const currentVehicle = featured[currentIndex] || vehicles[0];

  useEffect(() => {
    if (isPaused || featured.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featured.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, featured.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % featured.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + featured.length) % featured.length);
  };

  if (!currentVehicle) return null;

  return (
    <div
      id="slider"
      className="slider relative rounded-3xl bg-gradient-to-br from-[#4A1012] via-[#2F0A0C] to-[#1E0608] border-2 border-[#D4AF37]/50 shadow-2xl p-6 sm:p-7 text-white overflow-hidden transition-all duration-300 hover:border-[#D4AF37] hover:shadow-[0_20px_50px_rgba(212,175,55,0.25)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.changedTouches[0].clientX;
        setIsPaused(true);
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const diff = e.changedTouches[0].clientX - touchStartX.current;
          if (diff > 45) handlePrev();
          else if (diff < -45) handleNext();
        }
        setIsPaused(false);
      }}
    >
      {/* Background ambient gold radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

      {/* Slide Header */}
      <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b border-[#D4AF37]/30">
        <div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#F4E8C1] tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>DÒNG XE TIÊU BIỂU</span>
          </div>
          <h3 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-white mt-1">
            {currentVehicle.name}
          </h3>
        </div>

        <div className="text-right shrink-0">
          <span className="text-[11px] text-[#F4E8C1]/70 block">Giá thuê niêm yết</span>
          <div className="text-lg sm:text-2xl font-serif font-extrabold text-[#D4AF37] tabular-nums">
            {currentVehicle.pricePerDay.toLocaleString('vi-VN')}đ
            <span className="text-xs font-sans text-white/70 block sm:inline sm:ml-1">/ngày</span>
          </div>
        </div>
      </div>

      {/* Vehicle Visual Showcase with Floating Animation */}
      <div className="relative z-10 py-5 flex flex-col items-center justify-center">
        <div className="w-full max-w-[340px] sm:max-w-[400px] h-44 sm:h-52 flex items-center justify-center animate-in fade-in zoom-in-95 duration-500">
          {/* Custom vector illustration based on vehicle category */}
          <svg viewBox="0 0 480 250" className="w-full h-full drop-shadow-[0_16px_22px_rgba(0,0,0,0.7)]">
            <defs>
              <linearGradient id={`goldGrad-${currentVehicle.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#FFF8D6" />
                <stop offset="35%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#8C6D1F" />
              </linearGradient>
              <linearGradient id={`bodyGrad-${currentVehicle.id}`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#8C2524" />
                <stop offset="45%" stopColor="#5A1413" />
                <stop offset="100%" stopColor="#300808" />
              </linearGradient>
            </defs>
            {/* Soft ground shadow */}
            <ellipse cx="240" cy="225" rx="175" ry="14" fill="#000000" opacity="0.45" />

            {/* Wheels */}
            <circle cx="115" cy="185" r="54" fill="#141416" stroke="#444" strokeWidth="6" />
            <circle cx="115" cy="185" r="34" fill="#222" stroke={`url(#goldGrad-${currentVehicle.id})`} strokeWidth="4.5" />
            <circle cx="115" cy="185" r="11" fill="#D4AF37" />

            <circle cx="365" cy="185" r="54" fill="#141416" stroke="#444" strokeWidth="6" />
            <circle cx="365" cy="185" r="34" fill="#222" stroke={`url(#goldGrad-${currentVehicle.id})`} strokeWidth="4.5" />
            <circle cx="365" cy="185" r="11" fill="#D4AF37" />

            {/* Exhaust */}
            <path d="M 235 186 L 335 184 L 360 178" stroke="#1d1d1d" strokeWidth="12" strokeLinecap="round" fill="none" />
            <path d="M 260 185 L 340 183" stroke={`url(#goldGrad-${currentVehicle.id})`} strokeWidth="4" strokeLinecap="round" fill="none" />

            {/* Body Chassis */}
            <path
              d="M 100 180 L 150 50 Q 166 32 178 50 L 165 90 L 185 120 Q 230 125 270 110 L 330 102 Q 355 100 375 122 L 395 162 L 340 175 L 280 162 L 215 185 Z"
              fill={`url(#bodyGrad-${currentVehicle.id})`}
              stroke={`url(#goldGrad-${currentVehicle.id})`}
              strokeWidth="4"
            />
            {/* Saddle Leather */}
            <path d="M 220 106 Q 268 88 330 104 L 342 120 L 222 130 Z" fill="#241715" stroke="#D4AF37" strokeWidth="2" />
            {/* Handlebars */}
            <path d="M 158 50 L 165 24 L 205 24" stroke="#222" strokeWidth="8" strokeLinecap="round" fill="none" />
            <ellipse cx="205" cy="24" rx="10" ry="6" fill="#111" />
            {/* Headlight */}
            <polygon points="152,48 182,47 178,66 146,67" fill="#FFFED4" stroke="#D4AF37" strokeWidth="2.5" />
          </svg>
        </div>

        {/* Plate Number Strip */}
        <div className="mt-1 px-3 py-1 rounded-full bg-black/60 border border-[#D4AF37]/50 text-[#F4E8C1] text-xs font-mono tracking-wider">
          Biển số:{' '}
          <span className="text-[#D4AF37] font-bold">
            {currentVehicle.plateNumber || '72C1-888.99'}
          </span>
        </div>
      </div>

      {/* Key Specs Row */}
      <div className="relative z-10 grid grid-cols-3 gap-2.5 my-3">
        <div className="p-2 sm:p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
          <span className="text-[10px] text-white/60 block">Động cơ</span>
          <b className="text-xs sm:text-sm text-white font-medium block truncate">
            {currentVehicle.engineSpecs || 'eSP+ 125cc'}
          </b>
        </div>
        <div className="p-2 sm:p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
          <span className="text-[10px] text-white/60 block">Tiện ích</span>
          <b className="text-xs sm:text-sm text-white font-medium block truncate">
            {currentVehicle.features[0] || 'Khóa Smartkey'}
          </b>
        </div>
        <div className="p-2 sm:p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
          <span className="text-[10px] text-white/60 block">Bảo dưỡng</span>
          <b className="text-xs sm:text-sm text-[#D4AF37] font-medium block truncate">
            Thay nhớt 100%
          </b>
        </div>
      </div>

      {/* Direct Booking CTA */}
      <div className="relative z-10 pt-2 space-y-2.5">
        <button
          onClick={() => onSelectVehicleForBooking(currentVehicle.id)}
          className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#4A1012] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <span>ĐẶT NGAY XE NÀY</span>
          <ArrowRight className="w-4 h-4 text-[#4A1012]" />
        </button>

        <button
          onClick={onExploreAll}
          className="w-full py-2 text-center text-xs text-[#F4E8C1]/80 hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          Xem toàn bộ mẫu xe & loa kéo khác ({vehicles.length}+ phương tiện) →
        </button>
      </div>

      {/* Slider Controls: Arrows & Dots */}
      <div className="relative z-10 flex items-center justify-center gap-3 pt-3 border-t border-white/10">
        <button
          onClick={handlePrev}
          className="w-8 h-8 rounded-full border border-[#D4AF37]/60 text-[#D4AF37] hover:bg-[#D4AF37]/20 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Xe trước"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {featured.map((v, i) => (
            <button
              key={v.id}
              onClick={() => setCurrentIndex(i)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === currentIndex
                  ? 'w-6 bg-[#D4AF37]'
                  : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
              aria-label={`Chuyển đến xe ${i + 1}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-8 h-8 rounded-full border border-[#D4AF37]/60 text-[#D4AF37] hover:bg-[#D4AF37]/20 flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Xe kế tiếp"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
