import React from 'react';
import { ShieldCheck, MapPin, Sparkles, Clock, CheckCircle2, ChevronRight, Phone, ArrowRight } from 'lucide-react';
import { Vehicle } from '../types/rental';
import { FeaturedVehicleSlider } from './FeaturedVehicleSlider';

interface HeroProps {
  vehicles: Vehicle[];
  onOpenBooking: (vehicleId?: string) => void;
  onViewPricing: () => void;
  onExploreVehicles: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  vehicles,
  onOpenBooking,
  onViewPricing,
  onExploreVehicles
}) => {
  return (
    <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-gradient-to-b from-[#541214] via-[#420C0E] to-[#FAF8F5]">
      {/* Background ambient gold luxury mesh */}
      <div className="absolute inset-0 pointer-events-none opacity-25 bg-[radial-gradient(ellipse_at_top,_#D4AF37_0%,_transparent_65%)]" />
      <div className="absolute top-0 right-0 -mr-28 -mt-28 w-96 h-96 rounded-full bg-[#D4AF37]/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-0 -ml-28 -mb-28 w-96 h-96 rounded-full bg-[#521312]/30 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          
          {/* Left Hero Content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* Eyebrow Kicker */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-[#D4AF37]/50 text-[#F6DD86] text-xs font-semibold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>✦ HOÀNG ANH VŨNG TÀU ✦</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[54px] font-serif font-extrabold text-[#FAF8F5] leading-[1.14] tracking-tight">
              KHÁM PHÁ VŨNG TÀU{' '}
              <span className="italic font-normal text-transparent bg-clip-text bg-gradient-to-r from-[#FFF4A8] via-[#F6DD86] to-[#D4AF37]">
                THEO CÁCH CỦA BẠN
              </span>
            </h1>

            {/* Subtitle Prose */}
            <p className="text-base sm:text-lg text-white/85 font-normal max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Chuyên cho thuê xe máy, xe đạp điện và loa kéo du lịch chất lượng cao tại Vũng Tàu. 100% xe đời mới, bảo dưỡng kỹ lưỡng, giao xe tận nơi chỉ sau 10 phút liên hệ.
            </p>

            {/* 3 Gold Value Commitments */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-1">
              <div className="flex items-center gap-2 text-white/90 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Không giữ CCCD gốc</span>
              </div>
              <div className="flex items-center gap-2 text-white/90 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Hoàn cọc 100% ngay</span>
              </div>
              <div className="flex items-center gap-2 text-white/90 text-xs sm:text-sm">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Đổi xe miễn phí nếu lỗi</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
              <button
                onClick={() => onOpenBooking()}
                className="golden-shine w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] font-serif font-bold text-xs sm:text-sm tracking-wider uppercase shadow-xl hover:shadow-[#D4AF37]/30 transition-all cursor-pointer flex items-center justify-center gap-2 group"
              >
                <span>🛵 ĐẶT THUÊ XE NGAY</span>
                <ArrowRight className="w-4 h-4 text-[#521312] transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onViewPricing}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl border-2 border-[#D4AF37] text-[#FAF8F5] hover:bg-[#D4AF37]/15 font-serif font-semibold text-xs sm:text-sm tracking-wide transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>XEM BẢNG GIÁ</span>
                <ChevronRight className="w-4 h-4 text-[#D4AF37]" />
              </button>
            </div>

            {/* Address & Hotline Trust Strip */}
            <div className="pt-2 text-xs text-white/75 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-4">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                119/7 Hoàng Hoa Thám, Phường Vũng Tàu, TP. Hồ Chí Minh
              </span>
              <span className="hidden sm:inline text-white/40">·</span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
                Hotline 24/7:{' '}
                <a href="tel:0934355577" className="font-mono text-[#F6DD86] font-bold hover:underline">
                  0934 355 577
                </a>
              </span>
            </div>
          </div>

          {/* Right Hero Showcase: Featured Vehicle Slider */}
          <div className="lg:col-span-5 animate-in fade-in slide-in-from-right-8 duration-700">
            <FeaturedVehicleSlider
              vehicles={vehicles}
              onSelectVehicleForBooking={onOpenBooking}
              onExploreAll={onExploreVehicles}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
