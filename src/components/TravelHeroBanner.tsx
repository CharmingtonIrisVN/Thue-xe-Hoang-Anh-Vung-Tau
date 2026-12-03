import React from 'react';
import { Phone, Calendar, ArrowRight, Compass, ShieldCheck, MapPin, Sparkles, Navigation } from 'lucide-react';

interface TravelHeroBannerProps {
  onOpenBooking: () => void;
  onViewPricing: () => void;
}

export const TravelHeroBanner: React.FC<TravelHeroBannerProps> = ({
  onOpenBooking,
  onViewPricing
}) => {
  return (
    <section className="relative w-full overflow-hidden bg-[#2D090A] text-[#FAF8F5] select-none">
      
      {/* Visual Panorama Backdrop */}
      <div className="absolute inset-0 z-0">
        <svg
          viewBox="0 0 1920 600"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full object-cover"
          aria-hidden="true"
        >
          <defs>
            {/* Sky Gradient */}
            <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1B0506" />
              <stop offset="30%" stopColor="#431011" />
              <stop offset="65%" stopColor="#7E221E" />
              <stop offset="85%" stopColor="#D48A37" />
              <stop offset="100%" stopColor="#F4D58D" />
            </linearGradient>

            {/* Sea Gradient */}
            <linearGradient id="seaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1C4B5E" />
              <stop offset="40%" stopColor="#123545" />
              <stop offset="100%" stopColor="#0B1F2A" />
            </linearGradient>

            {/* Mountain Gradient */}
            <linearGradient id="mountainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#30151A" />
              <stop offset="100%" stopColor="#19090C" />
            </linearGradient>

            {/* Sunset Sun Radiance */}
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF2B8" stopOpacity="0.9" />
              <stop offset="35%" stopColor="#F4D58D" stopOpacity="0.6" />
              <stop offset="70%" stopColor="#D4AF37" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#6A1B1A" stopOpacity="0" />
            </radialGradient>

            {/* Road Gradient */}
            <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#333333" />
              <stop offset="50%" stopColor="#222222" />
              <stop offset="100%" stopColor="#151515" />
            </linearGradient>

            {/* Burgundy Overlay Film */}
            <linearGradient id="burgundyScrim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#250506" stopOpacity="0.94" />
              <stop offset="45%" stopColor="#420B0D" stopOpacity="0.82" />
              <stop offset="80%" stopColor="#6A1B1A" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#1A0405" stopOpacity="0.88" />
            </linearGradient>
          </defs>

          {/* Sky background */}
          <rect width="1920" height="420" fill="url(#skyGrad)" />

          {/* Sunset Sun orb */}
          <circle cx="1280" cy="270" r="140" fill="url(#sunGlow)" />
          <circle cx="1280" cy="270" r="45" fill="#FFFBE6" opacity="0.9" filter="drop-shadow(0 0 25px #F4D58D)" />

          {/* Distant Vũng Tàu Small Mountain & Big Mountain Silhouette */}
          <path
            d="M 900 340 Q 1100 210, 1320 280 T 1700 340 L 1920 360 L 1920 420 L 900 420 Z"
            fill="url(#mountainGrad)"
            opacity="0.85"
          />

          {/* Iconic Vũng Tàu Lighthouse atop Small Mountain */}
          <g transform="translate(1310, 240)">
            {/* Base platform */}
            <rect x="-18" y="32" width="36" height="8" rx="2" fill="#E8DDD3" />
            {/* Lighthouse Tower */}
            <polygon points="-12,32 -8,0 8,0 12,32" fill="#FAF8F5" stroke="#D4AF37" strokeWidth="0.8" />
            {/* Lantern room & Dome */}
            <rect x="-9" y="-6" width="18" height="6" fill="#6A1B1A" />
            <path d="M-8 -6 Q 0 -15, 8 -6 Z" fill="#D4AF37" />
            {/* Glowing Light beam radiating out to sea */}
            <polygon points="0,-3 450,-120 480,-60" fill="#FFF2B8" opacity="0.22" />
          </g>

          {/* Sea ocean surface with gentle ripples */}
          <rect y="330" width="1920" height="150" fill="url(#seaGrad)" />
          {/* Waves glistening with gold reflections */}
          <path d="M 850 350 Q 1050 345, 1250 352 T 1650 348" stroke="#F4D58D" strokeWidth="1.2" opacity="0.4" fill="none" />
          <path d="M 950 370 Q 1180 365, 1400 372 T 1800 368" stroke="#F4D58D" strokeWidth="1.6" opacity="0.5" fill="none" />
          <path d="M 800 395 Q 1100 390, 1380 398 T 1900 392" stroke="#FFF9EB" strokeWidth="2" opacity="0.35" fill="none" />

          {/* Vũng Tàu Scenic Coastal Highway (Hạ Long / Thùy Vân curve) */}
          <path
            d="M 0 460 Q 600 440, 1200 450 T 1920 440 L 1920 600 L 0 600 Z"
            fill="url(#roadGrad)"
          />
          {/* Coastal White & Gold Guardrail Barrier */}
          <path d="M 0 458 Q 600 438, 1200 448 T 1920 438" stroke="#D4AF37" strokeWidth="4" fill="none" />
          <path d="M 0 462 Q 600 442, 1200 452 T 1920 442" stroke="#FAF8F5" strokeWidth="2" fill="none" />

          {/* Highway Dashed Center Line */}
          <path
            d="M 0 525 Q 600 505, 1200 515 T 1920 505"
            stroke="#D4AF37"
            strokeWidth="3"
            strokeDasharray="40 25"
            fill="none"
            opacity="0.8"
          />

          {/* Modern Luxury Burgundy Scooter & Vietnamese traveler art element (right side) */}
          <g transform="translate(1420, 310)">
            {/* Scooter Shadow */}
            <ellipse cx="140" cy="225" rx="145" ry="18" fill="#000000" opacity="0.6" filter="blur(6px)" />
            {/* Wheels with chrome rims & gold brake calipers */}
            <circle cx="50" cy="205" r="32" fill="#151515" stroke="#333333" strokeWidth="5" />
            <circle cx="50" cy="205" r="18" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
            <circle cx="230" cy="205" r="32" fill="#151515" stroke="#333333" strokeWidth="5" />
            <circle cx="230" cy="205" r="18" fill="none" stroke="#D4AF37" strokeWidth="2.5" />
            {/* Scooter Body in Burgundy Red #6A1B1A */}
            <path
              d="M 45 205 L 85 145 L 140 145 L 175 165 L 230 185 L 210 205 L 120 205 Z"
              fill="#6A1B1A"
              stroke="#D4AF37"
              strokeWidth="2"
            />
            {/* Front aerodynamic cowl & LED Headlight */}
            <path d="M 195 130 L 235 155 L 245 185 L 205 175 Z" fill="#832423" stroke="#D4AF37" strokeWidth="1.5" />
            <polygon points="230,165 244,175 236,182" fill="#FFF2B8" filter="drop-shadow(0 0 10px #FFF)" />
            {/* Saddle Seat */}
            <path d="M 80 142 Q 130 135, 175 150 L 165 165 L 90 155 Z" fill="#1E0505" stroke="#D4AF37" strokeWidth="1" />
            {/* Chrome Exhaust & Suspension */}
            <rect x="65" y="195" width="70" height="12" rx="6" fill="#C5A059" stroke="#FFF" strokeWidth="0.8" />
            {/* Cheerful Vietnamese traveler silhouette & helmet facing the sea */}
            <circle cx="120" cy="95" r="18" fill="#521312" stroke="#D4AF37" strokeWidth="1.5" />
            {/* Stylish Visor helmet */}
            <path d="M 115 88 Q 135 90, 136 102" stroke="#FFF2B8" strokeWidth="3" fill="none" strokeLinecap="round" />
            {/* Back scarf floating in the coastal wind */}
            <path d="M 105 105 Q 75 100, 50 115 Q 70 110, 105 112" fill="#D4AF37" opacity="0.85" />
            {/* Traveler Torso */}
            <path d="M 105 112 L 140 120 L 135 145 L 95 145 Z" fill="#832423" />
            {/* Floating Hoang Anh Golden Logo Plate */}
            <circle cx="210" cy="188" r="9" fill="#521312" stroke="#D4AF37" strokeWidth="1.5" />
            <text x="210" y="191" fontSize="6" fontWeight="bold" fill="#F4D58D" textAnchor="middle">HA</text>
          </g>

          {/* Master Burgundy & Charcoal Scrim for guaranteed WCAG contrast */}
          <rect width="1920" height="600" fill="url(#burgundyScrim)" />
        </svg>
      </div>

      {/* Decorative Gold Floating Particles / Sparks */}
      <div className="absolute top-8 right-12 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-80 h-80 bg-[#8B0000]/30 rounded-full blur-[120px] pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="max-w-2xl lg:max-w-3xl">
          
          {/* Top Brand Pill Tag */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5]/10 backdrop-blur-md border border-[#D4AF37]/40 text-[#F4D58D] text-xs font-semibold uppercase tracking-wider mb-4 sm:mb-6">
            <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>HOÀNG ANH VŨNG TÀU • DU LỊCH TỰ DO</span>
          </div>

          {/* Main Hero Typography */}
          <div className="space-y-1 sm:space-y-2">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-black tracking-tight text-white drop-shadow-md">
              KHÁM PHÁ VŨNG TÀU
            </h1>
            <p className="text-2xl sm:text-4xl lg:text-5xl font-serif font-extrabold text-[#F4D58D] tracking-wide drop-shadow-sm">
              THEO CÁCH CỦA BẠN
            </p>
          </div>

          {/* Key Message */}
          <p className="mt-4 sm:mt-6 text-base sm:text-xl text-[#FAF8F5]/90 font-medium leading-relaxed max-w-xl">
            Thuê xe nhanh – Giao xe tận nơi – Chủ động mọi hành trình.
          </p>

          <p className="mt-2 text-xs sm:text-sm text-[#FAF8F5]/70 leading-relaxed max-w-lg">
            Thủ tục chỉ 1 phút, không giữ CCCD gốc, dàn xe Honda, Yamaha đời mới 2024-2026 trang bị Smartkey, phanh ABS cùng dịch vụ cứu hộ 24/7 toàn thành phố.
          </p>

          {/* Hotline Quick Badge */}
          <div className="mt-6 flex flex-wrap items-center gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-xl bg-[#521312]/80 backdrop-blur-md border border-[#D4AF37]/50 max-w-lg shadow-xl">
            <div className="w-10 h-10 rounded-lg bg-[#D4AF37] text-[#521312] flex items-center justify-center shrink-0 shadow-md">
              <Phone className="w-5 h-5 text-[#521312]" />
            </div>
            <div className="flex-1">
              <div className="text-[11px] uppercase tracking-wider text-[#F4D58D] font-bold">
                Hotline Hỗ Trợ & Giao Xe Tận Nơi 24/7
              </div>
              <div className="flex items-center gap-2 mt-0.5 font-mono font-bold text-sm sm:text-base text-white">
                <a href="tel:0931733555" className="hover:text-[#F4D58D] transition-colors underline decoration-[#D4AF37]/50">
                  0931 733 555
                </a>
                <span className="text-[#D4AF37]">•</span>
                <a href="tel:0934355577" className="hover:text-[#F4D58D] transition-colors underline decoration-[#D4AF37]/50">
                  0934 355 577
                </a>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            {/* Primary CTA */}
            <button
              onClick={onOpenBooking}
              className="group relative inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider text-[#521312] bg-gradient-to-r from-[#F4D58D] via-[#D4AF37] to-[#C5A059] shadow-[0_10px_25px_rgba(212,175,55,0.4)] hover:shadow-[0_15px_35px_rgba(212,175,55,0.6)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer overflow-hidden border border-[#FFF2B8]"
            >
              <Calendar className="w-4 h-4 text-[#521312]" />
              <span>ĐẶT XE NGAY</span>
              <ArrowRight className="w-4 h-4 text-[#521312] group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Secondary CTA */}
            <button
              onClick={onViewPricing}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl font-bold text-sm uppercase tracking-wider text-[#FAF8F5] bg-[#FAF8F5]/10 hover:bg-[#FAF8F5]/20 border border-[#D4AF37]/60 hover:border-[#D4AF37] shadow-md backdrop-blur-md transition-all duration-300 cursor-pointer"
            >
              <span>XEM BẢNG GIÁ</span>
            </button>
          </div>

          {/* Trust Highlights Strip */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-[#FAF8F5]/75">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>100% Không giữ CCCD gốc</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-[#D4AF37]" />
              <span>Giao xe miễn phí chỉ sau 10 phút</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              <span>Tặng 2 nón bảo hiểm mới & 2 áo mưa</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
