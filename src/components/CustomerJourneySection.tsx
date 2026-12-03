import React from 'react';
import { CalendarCheck, KeyRound, Clock, RotateCcw, Star, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { ActiveTab } from './Header';

interface CustomerJourneySectionProps {
  onOpenBooking: () => void;
  onNavigate: (tab: ActiveTab) => void;
}

export const CustomerJourneySection: React.FC<CustomerJourneySectionProps> = ({
  onOpenBooking,
  onNavigate
}) => {
  const steps = [
    {
      step: '01',
      title: 'ĐẶT XE',
      subtitle: 'Nhanh chóng & Tiện lợi',
      desc: 'Chọn xe máy yêu thích, lựa chọn thời gian, địa điểm và xác nhận đặt xe trong tích tắc.',
      icon: CalendarCheck,
      actionText: 'Đặt xe ngay',
      onAction: onOpenBooking,
      badge: 'Chỉ 30 giây',
      renderVisual: () => (
        <svg viewBox="0 0 160 110" className="w-full h-24 mx-auto select-none" aria-hidden="true">
          <defs>
            <linearGradient id="phoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2A0B0B" />
              <stop offset="100%" stopColor="#521312" />
            </linearGradient>
            <linearGradient id="goldScreenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF9EB" />
              <stop offset="100%" stopColor="#FAF1DA" />
            </linearGradient>
            <linearGradient id="goldButton" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#F4D58D" />
            </linearGradient>
          </defs>
          {/* Subtle glow */}
          <circle cx="80" cy="55" r="45" fill="#D4AF37" opacity="0.12" filter="blur(10px)" />
          {/* Smartphone mockup */}
          <rect x="52" y="10" width="56" height="90" rx="9" fill="url(#phoneGrad)" stroke="#D4AF37" strokeWidth="1.5" />
          <rect x="56" y="16" width="48" height="78" rx="6" fill="url(#goldScreenGrad)" />
          {/* Phone speaker notch */}
          <rect x="72" y="12" width="16" height="2.5" rx="1" fill="#D4AF37" opacity="0.6" />
          {/* App header inside phone */}
          <rect x="60" y="22" width="40" height="7" rx="3" fill="#6A1B1A" />
          {/* Mini scooter icon representation */}
          <path d="M68 46 L76 46 L82 38 L88 38 M82 38 L86 46 L91 46" stroke="#6A1B1A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="70" cy="50" r="4.5" fill="#521312" stroke="#D4AF37" strokeWidth="1.2" />
          <circle cx="88" cy="50" r="4.5" fill="#521312" stroke="#D4AF37" strokeWidth="1.2" />
          {/* Calendar selector lines */}
          <rect x="61" y="60" width="38" height="3" rx="1.5" fill="#C5A059" opacity="0.7" />
          <rect x="61" y="66" width="26" height="3" rx="1.5" fill="#C5A059" opacity="0.5" />
          {/* Confirm Button inside phone */}
          <rect x="61" y="76" width="38" height="12" rx="4" fill="url(#goldButton)" />
          <text x="80" y="84.5" fontSize="5.5" fontWeight="bold" fill="#521312" textAnchor="middle" fontFamily="sans-serif">XÁC NHẬN</text>
          {/* Floating tap finger check */}
          <circle cx="106" cy="35" r="11" fill="#6A1B1A" stroke="#D4AF37" strokeWidth="1.5" />
          <path d="M102 35 L105 38 L111 31" stroke="#F4D58D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      )
    },
    {
      step: '02',
      title: 'NHẬN XE',
      subtitle: 'Kiểm tra & Bàn giao',
      desc: 'Đến địa điểm nhận xe, xác minh thông tin và kiểm tra xe trước khi khởi hành vi vu phố biển.',
      icon: KeyRound,
      actionText: 'Xem địa điểm',
      onAction: () => onNavigate('vehicles'),
      badge: 'Giao tận nơi',
      renderVisual: () => (
        <svg viewBox="0 0 160 110" className="w-full h-24 mx-auto select-none" aria-hidden="true">
          <defs>
            <linearGradient id="keyGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF2B8" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#9C771C" />
            </linearGradient>
            <radialGradient id="ringLight" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="80" cy="55" r="45" fill="url(#ringLight)" />
          {/* Scooter Silhouette background */}
          <path d="M40 78 L52 78 L65 58 L85 58 L98 78 L120 78" stroke="#E8DDD3" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="80" r="9" fill="#FAF8F5" stroke="#6A1B1A" strokeWidth="2" />
          <circle cx="110" cy="80" r="9" fill="#FAF8F5" stroke="#6A1B1A" strokeWidth="2" />
          {/* Golden Smartkey Key fob */}
          <rect x="66" y="24" width="28" height="42" rx="7" fill="#6A1B1A" stroke="#D4AF37" strokeWidth="2" />
          <rect x="74" y="32" width="12" height="4" rx="2" fill="url(#keyGoldGrad)" />
          <circle cx="80" cy="46" r="4" fill="url(#keyGoldGrad)" />
          <path d="M78 54 H82" stroke="#F4D58D" strokeWidth="1.5" strokeLinecap="round" />
          {/* Handing Key ring */}
          <circle cx="80" cy="18" r="6" fill="none" stroke="url(#keyGoldGrad)" strokeWidth="2" />
          {/* Handover checkmark shield */}
          <circle cx="115" cy="34" r="12" fill="#FAF8F5" stroke="#D4AF37" strokeWidth="1.8" />
          <path d="M110 34 L114 38 L121 30" stroke="#6A1B1A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      )
    },
    {
      step: '03',
      title: 'ĐẾM NGƯỢC',
      subtitle: 'Theo dõi 24/7',
      desc: 'Theo dõi thời gian thuê còn lại trong suốt hành trình để chủ động sắp xếp thời gian trả xe.',
      icon: Clock,
      actionText: 'Xem bộ đếm',
      onAction: () => onNavigate('active-rentals'),
      badge: 'Đồng hồ live',
      renderVisual: () => (
        <svg viewBox="0 0 160 110" className="w-full h-24 mx-auto select-none" aria-hidden="true">
          <defs>
            <radialGradient id="clockDialGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3D0A0B" />
              <stop offset="100%" stopColor="#1E0505" />
            </radialGradient>
          </defs>
          {/* Ambient glow */}
          <circle cx="80" cy="55" r="42" fill="#D4AF37" opacity="0.16" filter="blur(8px)" />
          {/* Clock Outer Rim */}
          <circle cx="80" cy="55" r="38" fill="url(#clockDialGrad)" stroke="#D4AF37" strokeWidth="2" />
          {/* Progress Ring */}
          <circle cx="80" cy="55" r="33" fill="none" stroke="#6A1B1A" strokeWidth="4" />
          <circle
            cx="80"
            cy="55"
            r="33"
            fill="none"
            stroke="#D4AF37"
            strokeWidth="4"
            strokeDasharray="207"
            strokeDashoffset="65"
            strokeLinecap="round"
            transform="rotate(-90 80 55)"
          />
          {/* Center Digital readout */}
          <text x="80" y="52" fontSize="11" fontWeight="bold" fill="#F4D58D" textAnchor="middle" fontFamily="monospace">
            23:45:18
          </text>
          <text x="80" y="63" fontSize="5.5" fontWeight="600" fill="#E8DDD3" textAnchor="middle" fontFamily="sans-serif" letterSpacing="0.5">
            CÒN LẠI
          </text>
          {/* Hour & Minute ticks */}
          <line x1="80" y1="24" x2="80" y2="28" stroke="#D4AF37" strokeWidth="1.5" />
          <line x1="80" y1="82" x2="80" y2="86" stroke="#D4AF37" strokeWidth="1.5" />
          <line x1="49" y1="55" x2="53" y2="55" stroke="#D4AF37" strokeWidth="1.5" />
          <line x1="107" y1="55" x2="111" y2="55" stroke="#D4AF37" strokeWidth="1.5" />
          {/* Miniature pulsing status beacon */}
          <circle cx="114" cy="30" r="5" fill="#D4AF37" />
          <circle cx="114" cy="30" r="2.5" fill="#521312" />
        </svg>
      )
    },
    {
      step: '04',
      title: 'TRẢ XE',
      subtitle: 'Hoàn cọc tức thì',
      desc: 'Trả xe đúng địa điểm, kiểm tra tình trạng xe và hoàn tất thủ tục theo thỏa thuận nhanh gọn.',
      icon: RotateCcw,
      actionText: 'Quy trình trả xe',
      onAction: () => onNavigate('active-rentals'),
      badge: 'Hoàn 100% cọc',
      renderVisual: () => (
        <svg viewBox="0 0 160 110" className="w-full h-24 mx-auto select-none" aria-hidden="true">
          <defs>
            <linearGradient id="shieldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#832423" />
              <stop offset="100%" stopColor="#4A1010" />
            </linearGradient>
          </defs>
          {/* Rotate Circular Arrows */}
          <circle cx="80" cy="55" r="38" fill="none" stroke="#E8DDD3" strokeWidth="1.5" strokeDasharray="6 4" />
          <path d="M50 55 A 30 30 0 0 1 110 55" fill="none" stroke="#D4AF37" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="112,50 116,56 108,58" fill="#D4AF37" />
          <path d="M110 55 A 30 30 0 0 1 50 55" fill="none" stroke="#6A1B1A" strokeWidth="2.5" strokeLinecap="round" />
          <polygon points="48,60 44,54 52,52" fill="#6A1B1A" />
          {/* Center Check Shield */}
          <circle cx="80" cy="55" r="20" fill="url(#shieldGrad)" stroke="#D4AF37" strokeWidth="1.5" />
          <path d="M72 55 L77 60 L89 48" stroke="#F4D58D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Money / Deposit returned note */}
          <rect x="25" y="24" width="30" height="18" rx="3" fill="#FFFDF9" stroke="#D4AF37" strokeWidth="1" />
          <text x="40" y="36" fontSize="7" fontWeight="bold" fill="#6A1B1A" textAnchor="middle">100%</text>
        </svg>
      )
    },
    {
      step: '05',
      title: 'ĐÁNH GIÁ DỊCH VỤ',
      subtitle: 'Tích điểm & Ưu đãi',
      desc: 'Chia sẻ trải nghiệm thuê xe và góp ý để Hoàng Anh không ngừng nâng cao chất lượng dịch vụ.',
      icon: Star,
      actionText: 'Xem điểm thưởng',
      onAction: () => onNavigate('wallet'),
      badge: 'Nhận 200 điểm',
      renderVisual: () => (
        <svg viewBox="0 0 160 110" className="w-full h-24 mx-auto select-none" aria-hidden="true">
          <defs>
            <linearGradient id="starGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF4D0" />
              <stop offset="50%" stopColor="#D4AF37" />
              <stop offset="100%" stopColor="#967018" />
            </linearGradient>
          </defs>
          {/* 5 Golden Stars cluster */}
          <g transform="translate(80, 48) scale(1.1)">
            {/* Center Star */}
            <path
              d="M0 -20 L5 -6 L20 -6 L8 4 L12 18 L0 9 L-12 18 L-8 4 L-20 -6 L-5 -6 Z"
              fill="url(#starGoldGrad)"
              stroke="#521312"
              strokeWidth="0.8"
              filter="drop-shadow(0 4px 6px rgba(212,175,55,0.4))"
            />
            {/* Left stars */}
            <path
              d="M-36 -12 L-33 -2 L-23 -2 L-31 5 L-28 15 L-36 8 L-44 15 L-41 5 L-49 -2 L-39 -2 Z"
              fill="url(#starGoldGrad)"
              transform="scale(0.7)"
            />
            <path
              d="M-66 -6 L-63 4 L-53 4 L-61 11 L-58 21 L-66 14 L-74 21 L-71 11 L-79 4 L-69 4 Z"
              fill="url(#starGoldGrad)"
              transform="scale(0.55)"
            />
            {/* Right stars */}
            <path
              d="M36 -12 L39 -2 L49 -2 L41 5 L44 15 L36 8 L28 15 L31 5 L23 -2 L33 -2 Z"
              fill="url(#starGoldGrad)"
              transform="scale(0.7)"
            />
            <path
              d="M66 -6 L69 4 L79 4 L71 11 L74 21 L66 14 L58 21 L61 11 L53 4 L63 4 Z"
              fill="url(#starGoldGrad)"
              transform="scale(0.55)"
            />
          </g>
          {/* Thumbs up badge */}
          <circle cx="80" cy="85" r="14" fill="#6A1B1A" stroke="#D4AF37" strokeWidth="1.5" />
          <path d="M75 87 L75 83 C75 80 77 77 79 77 C80 77 81 78 81 80 L81 83 L86 83 C87.5 83 88 84 88 85 L86 91 C85.5 92 84.5 92.5 83.5 92.5 L75 92.5" fill="none" stroke="#F4D58D" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="71" y="83" width="3" height="9.5" rx="1" fill="#F4D58D" />
        </svg>
      )
    }
  ];

  return (
    <section className="py-16 bg-[#FAF8F5] relative overflow-hidden border-t border-[#E8DDD3]">
      {/* Decorative ambient subtle background marks */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#6A1B1A]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            Trải Nghiệm Trọn Vẹn
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#6A1B1A] tracking-tight">
            Hành trình của bạn cùng Hoàng Anh
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#2C2C2C]/80 leading-relaxed max-w-2xl mx-auto">
            Các bước đơn giản để tận hưởng chuyến đi của bạn. Minh bạch, nhanh chóng và tận tâm từ lúc nhận xe đến khi hoàn tất chuyến vi vu Vũng Tàu.
          </p>
        </div>

        {/* Desktop 5-Step Horizontal Timeline */}
        <div className="relative">
          
          {/* Continuous Gradient Connector Line (Visible on lg screens) */}
          <div className="hidden lg:block absolute top-[115px] left-[10%] right-[10%] h-[3px] bg-gradient-to-r from-[#6A1B1A] via-[#D4AF37] to-[#8B0000] z-0 rounded-full shadow-sm" />

          {/* Cards Grid: 1 col on mobile, 2/3 on tablet, 5 on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
            {steps.map((item, index) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.step}
                  className="group relative bg-[#FFFDF9] rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between hover:border-[#D4AF37] overflow-hidden"
                >
                  {/* Subtle top indicator bar */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Header: Number & Icon */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      {/* Step Number Circle */}
                      <div className="w-9 h-9 rounded-full bg-[#6A1B1A] text-[#F4D58D] font-serif font-bold text-sm flex items-center justify-center shadow-md border border-[#D4AF37]/50 group-hover:scale-110 transition-transform duration-300">
                        {item.step}
                      </div>

                      {/* Small badge */}
                      <span className="text-[11px] font-medium text-[#6A1B1A] bg-[#6A1B1A]/8 px-2 py-0.5 rounded-full border border-[#6A1B1A]/15">
                        {item.badge}
                      </span>
                    </div>

                    {/* Step Visual Art */}
                    <div className="mb-4 bg-gradient-to-b from-[#FAF8F5] to-[#F5EFE6] rounded-xl p-2 border border-[#E8DDD3]/60 group-hover:border-[#D4AF37]/40 transition-colors">
                      {item.renderVisual()}
                    </div>

                    {/* Step Title & Subtitle */}
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-6 h-6 rounded-md bg-[#D4AF37]/20 flex items-center justify-center text-[#6A1B1A] shrink-0">
                        <IconComp className="w-3.5 h-3.5 text-[#6A1B1A]" />
                      </div>
                      <h3 className="text-base font-serif font-bold text-[#6A1B1A] tracking-wide group-hover:text-[#8B0000] transition-colors">
                        BƯỚC {item.step} – {item.title}
                      </h3>
                    </div>

                    <p className="text-xs text-[#2C2C2C]/75 leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>

                  {/* Interactive Button */}
                  <div className="pt-4 mt-4 border-t border-[#E8DDD3]/70">
                    <button
                      onClick={item.onAction}
                      className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold text-[#6A1B1A] bg-[#FAF8F5] border border-[#E8DDD3] hover:bg-[#6A1B1A] hover:text-[#FAF8F5] hover:border-[#6A1B1A] transition-all duration-200 cursor-pointer shadow-xs group-hover:shadow-sm"
                    >
                      <span>{item.actionText}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile progress indicator info */}
        <div className="mt-8 text-center lg:hidden">
          <p className="text-xs text-[#2C2C2C]/60 flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            Quy trình khép kín 5 bước – Giao nhận tận nơi theo yêu cầu
          </p>
        </div>
      </div>
    </section>
  );
};
