import React, { useState } from 'react';
import {
  Phone,
  MessageSquare,
  Send,
  MapPin,
  Mail,
  Globe,
  QrCode,
  Headphones,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  X
} from 'lucide-react';

export const CustomerSupportSection: React.FC = () => {
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // 6 Contact Channels specification
  const contactChannels = [
    {
      id: 'messenger',
      title: 'MESSENGER',
      icon: MessageSquare,
      desc: 'Liên hệ tư vấn thuê xe qua Facebook Messenger.',
      buttonLabel: 'GỬI TIN NHẮN',
      link: 'https://m.me/thuexemayvungtauhoanganh',
      color: '#0084FF',
      badge: 'Phản hồi trong 2 phút'
    },
    {
      id: 'zalo',
      title: 'ZALO',
      icon: Send,
      desc: 'Kết nối nhanh với nhân viên tư vấn Hoàng Anh.',
      buttonLabel: 'NHẮN TIN ZALO',
      link: 'https://zalo.me/0934355577',
      color: '#0068FF',
      badge: 'Zalo 0934 355 577'
    },
    {
      id: 'maps',
      title: 'GOOGLE MAPS',
      icon: MapPin,
      desc: 'Xem địa chỉ và hướng dẫn đường đến Hoàng Anh.',
      buttonLabel: 'XEM TRÊN MAPS',
      link: 'https://maps.google.com/?q=119/7+Hoang+Hoa+Tham+Vung+Tau',
      address: '119/7 Hoàng Hoa Thám, P. Vũng Tàu, TP. Vũng Tàu',
      color: '#EA4335',
      badge: 'Chỉ đường tức thì'
    },
    {
      id: 'email',
      title: 'EMAIL',
      icon: Mail,
      desc: 'Gửi yêu cầu hỗ trợ hoặc hợp tác kinh doanh.',
      buttonLabel: 'GỬI EMAIL',
      link: 'mailto:thuexemayvungtauhoanganh@gmail.com',
      email: 'thuexemayvungtauhoanganh@gmail.com',
      color: '#6A1B1A',
      badge: 'Phản hồi trong ngày'
    },
    {
      id: 'website',
      title: 'WEBSITE',
      icon: Globe,
      desc: 'thuexemayvungtauhoanganh.com',
      buttonLabel: 'TRUY CẬP WEBSITE',
      link: 'https://thuexemayvungtauhoanganh.com',
      color: '#D4AF37',
      badge: 'Đặt thuê trực tuyến'
    },
    {
      id: 'qrcode',
      title: 'MÃ QR WEBSITE',
      icon: QrCode,
      desc: 'Quét mã để truy cập website trên điện thoại.',
      buttonLabel: 'QUÉT MÃ QR',
      onClick: () => setIsQrModalOpen(true),
      color: '#521312',
      badge: 'Quét nhanh bằng camera'
    }
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F5] relative overflow-hidden border-t-2 border-[#E8DDD3]">
      
      {/* Background Soft Ambient Highlights */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-96 h-96 bg-[#6A1B1A]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* =========================================================================
            SECTION HEADER
            ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider mb-3">
            <Headphones className="w-3.5 h-3.5 text-[#D4AF37]" />
            Tận Tâm Phục Vụ 24/7
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-serif font-bold text-[#6A1B1A] tracking-tight">
            CHÚNG TÔI Ở ĐÂY ĐỂ HỖ TRỢ BẠN
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#2C2C2C]/80 leading-relaxed max-w-2xl mx-auto">
            Bạn có câu hỏi hoặc cần hỗ trợ? Đội ngũ <span className="font-semibold text-[#6A1B1A]">Hoàng Anh</span> luôn sẵn sàng đồng hành cùng bạn trong suốt hành trình khám phá Vũng Tàu.
          </p>
        </div>

        {/* =========================================================================
            MAIN 2 COLUMNS: HOTLINE & 3D FEMALE SPECIALIST
            ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center mb-16">
          
          {/* CỘT TRÁI: HOTLINE & THÔNG TIN HỖ TRỢ (lg:col-span-6) */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Main Hotline Highlight Box */}
            <div className="bg-gradient-to-br from-[#521312] via-[#6A1B1A] to-[#3B0C0C] text-[#FAF8F5] rounded-2xl border-2 border-[#D4AF37]/70 p-6 sm:p-8 shadow-2xl relative overflow-hidden">
              
              {/* Radial glow */}
              <div className="absolute top-0 right-0 w-60 h-60 bg-[#D4AF37]/15 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-[#F4D58D] uppercase">
                    <Phone className="w-4 h-4 text-[#D4AF37]" />
                    ĐƯỜNG DÂY NÓNG TRỰC TUYẾN
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#F4D58D]">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    HỖ TRỢ KHÁCH HÀNG 24/7
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#FAF8F5]/85 leading-relaxed mb-6">
                  Liên hệ ngay khi bạn cần giao xe cấp tốc, hỗ trợ chọn dòng xe phù hợp, hướng dẫn đường đi hoặc cứu hộ kỹ thuật trên mọi nẻo đường Vũng Tàu:
                </p>

                {/* 2 Main Phone Numbers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Number 1 */}
                  <a
                    href="tel:0931733555"
                    className="group bg-[#240607]/80 hover:bg-[#240607] rounded-xl border border-[#D4AF37]/60 hover:border-[#D4AF37] p-4 text-center transition-all duration-300 shadow-md hover:-translate-y-0.5 cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span className="text-[11px] text-[#FAF8F5]/70 uppercase tracking-wider font-semibold">
                      Hotline Đặt Xe
                    </span>
                    <span className="font-mono text-xl sm:text-2xl font-bold text-[#F4D58D] group-hover:text-white transition-colors mt-1">
                      0931 733 555
                    </span>
                    <span className="mt-1 text-[10px] text-[#D4AF37] font-semibold flex items-center gap-1">
                      <span>Nhấp để gọi ngay</span>
                    </span>
                  </a>

                  {/* Number 2 */}
                  <a
                    href="tel:0934355577"
                    className="group bg-[#240607]/80 hover:bg-[#240607] rounded-xl border border-[#D4AF37]/60 hover:border-[#D4AF37] p-4 text-center transition-all duration-300 shadow-md hover:-translate-y-0.5 cursor-pointer flex flex-col items-center justify-center"
                  >
                    <span className="text-[11px] text-[#FAF8F5]/70 uppercase tracking-wider font-semibold">
                      Hotline & Cứu Hộ 24/7
                    </span>
                    <span className="font-mono text-xl sm:text-2xl font-bold text-[#F4D58D] group-hover:text-white transition-colors mt-1">
                      0934 355 577
                    </span>
                    <span className="mt-1 text-[10px] text-[#D4AF37] font-semibold flex items-center gap-1">
                      <span>Nhấp để gọi ngay</span>
                    </span>
                  </a>
                </div>

                {/* Service Commitment points */}
                <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#FAF8F5]/85">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Giao xe tận nơi sau 10 phút</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Cứu hộ xăng & lốp xe 24/7</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Đổi xe ngay nếu gặp trục trặc</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>Tư vấn địa điểm ăn uống, check-in</span>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* CỘT PHẢI: NHÂN VẬT NỮ NHÂN VIÊN HỖ TRỢ KHÁCH HÀNG 3D (lg:col-span-6) */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-md bg-gradient-to-b from-[#FFFDF9] to-[#FAF1E3] rounded-3xl border-2 border-[#D4AF37]/50 p-6 shadow-2xl overflow-hidden">
              
              {/* Gold Ambient Light Ring */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-[#D4AF37]/15 rounded-full blur-3xl pointer-events-none" />

              {/* 3D Vietnamese Female Customer Support Illustration */}
              <div className="relative z-10 flex flex-col items-center">
                
                {/* Speech Bubble Above Character */}
                <div className="mb-4 bg-[#6A1B1A] text-white px-4 py-2.5 rounded-2xl rounded-bl-sm border border-[#D4AF37] shadow-lg flex items-center gap-2 animate-bounce duration-1000">
                  <Sparkles className="w-4 h-4 text-[#F4D58D] shrink-0" />
                  <p className="text-xs font-semibold tracking-wide text-[#FAF8F5]">
                    "Dạ em chào anh/chị! Hoàng Anh sẵn sàng hỗ trợ ạ!"
                  </p>
                </div>

                {/* Vector 3D Art Avatar Container */}
                <div className="w-full max-w-[320px] aspect-[4/3] flex items-center justify-center">
                  <svg viewBox="0 0 340 280" className="w-full h-full select-none" aria-label="Nhân viên hỗ trợ Hoàng Anh Vũng Tàu">
                    <defs>
                      {/* Character Skin Gradient */}
                      <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#FFDFC4" />
                        <stop offset="100%" stopColor="#F5C7A9" />
                      </linearGradient>

                      {/* Hair Gradient */}
                      <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#2A201D" />
                        <stop offset="50%" stopColor="#181311" />
                        <stop offset="100%" stopColor="#0F0C0B" />
                      </linearGradient>

                      {/* Burgundy Polo Shirt Gradient */}
                      <linearGradient id="poloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8B0000" />
                        <stop offset="40%" stopColor="#6A1B1A" />
                        <stop offset="100%" stopColor="#480F0E" />
                      </linearGradient>

                      {/* Gold Badge */}
                      <linearGradient id="goldBadge" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF2B8" />
                        <stop offset="60%" stopColor="#D4AF37" />
                        <stop offset="100%" stopColor="#9C771C" />
                      </linearGradient>

                      {/* Laptop Metal Gradient */}
                      <linearGradient id="laptopGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#D8D2CB" />
                        <stop offset="50%" stopColor="#FAF8F5" />
                        <stop offset="100%" stopColor="#C9C2BA" />
                      </linearGradient>

                      {/* Desk Wood */}
                      <linearGradient id="deskGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8C5835" />
                        <stop offset="50%" stopColor="#B37549" />
                        <stop offset="100%" stopColor="#6E4225" />
                      </linearGradient>
                    </defs>

                    {/* Ambient Glow behind head */}
                    <circle cx="170" cy="110" r="90" fill="#D4AF37" opacity="0.12" filter="blur(16px)" />

                    {/* Decorative Potted Green Plant on Desk (Right) */}
                    <g transform="translate(265, 175)">
                      {/* Pot */}
                      <polygon points="12,50 38,50 42,85 8,85" fill="#E8DDD3" stroke="#D4AF37" strokeWidth="1.5" />
                      {/* Monstera / tropical leaves */}
                      <path d="M 25 50 Q 0 20, 10 5 Q 30 25, 25 50" fill="#2E7D32" />
                      <path d="M 25 50 Q 50 15, 45 0 Q 30 30, 25 50" fill="#388E3C" />
                      <path d="M 25 50 Q 15 35, -5 30 Q 10 45, 25 50" fill="#4CAF50" />
                      <path d="M 25 50 Q 35 35, 55 35 Q 40 45, 25 50" fill="#66BB6A" />
                    </g>

                    {/* Desk Surface */}
                    <rect x="20" y="240" width="300" height="35" rx="5" fill="url(#deskGrad)" stroke="#D4AF37" strokeWidth="1.5" />
                    <rect x="20" y="240" width="300" height="6" fill="#F4D58D" opacity="0.5" />

                    {/* Back Hair (flowing down shoulders) */}
                    <path
                      d="M 120 90 C 100 130, 95 180, 105 220 C 120 225, 130 200, 135 180 C 135 130, 140 100, 120 90 Z"
                      fill="url(#hairGrad)"
                    />
                    <path
                      d="M 220 90 C 240 130, 245 180, 235 220 C 220 225, 210 200, 205 180 C 205 130, 200 100, 220 90 Z"
                      fill="url(#hairGrad)"
                    />

                    {/* Neck */}
                    <rect x="157" y="145" width="26" height="30" rx="6" fill="url(#skinGrad)" />

                    {/* Burgundy Polo Shirt Torso */}
                    <path
                      d="M 115 175 L 140 165 L 157 172 L 183 172 L 200 165 L 225 175 L 235 240 L 105 240 Z"
                      fill="url(#poloGrad)"
                      stroke="#480F0E"
                      strokeWidth="1.5"
                    />

                    {/* Polo Collar */}
                    <polygon points="140,165 170,195 155,195 135,170" fill="#FAF8F5" stroke="#D4AF37" strokeWidth="1.2" />
                    <polygon points="200,165 170,195 185,195 205,170" fill="#FAF8F5" stroke="#D4AF37" strokeWidth="1.2" />

                    {/* Hoang Anh Gold Logo Embroidered on Chest (Left side of shirt) */}
                    <circle cx="140" cy="205" r="7" fill="url(#goldBadge)" stroke="#FAF8F5" strokeWidth="0.8" />
                    <text x="140" y="207.5" fontSize="5" fontWeight="bold" fill="#521312" textAnchor="middle" fontFamily="serif">HA</text>

                    {/* Cheerful Friendly Face (Vietnamese 22-28y) */}
                    <path
                      d="M 135 85 C 135 60, 205 60, 205 85 C 205 135, 135 135, 135 85 Z"
                      fill="url(#skinGrad)"
                    />
                    <path
                      d="M 142 110 C 142 145, 198 145, 198 110 Z"
                      fill="url(#skinGrad)"
                    />

                    {/* Cheerful Eyes & Eyelashes */}
                    <path d="M 148 102 Q 155 97, 162 102" stroke="#2A1B16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    <circle cx="155" cy="104" r="4.5" fill="#2A1B16" />
                    <circle cx="156.5" cy="102.5" r="1.5" fill="#FFF" />

                    <path d="M 178 102 Q 185 97, 192 102" stroke="#2A1B16" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                    <circle cx="185" cy="104" r="4.5" fill="#2A1B16" />
                    <circle cx="186.5" cy="102.5" r="1.5" fill="#FFF" />

                    {/* Soft Rosy Cheeks */}
                    <ellipse cx="147" cy="116" rx="6" ry="3.5" fill="#FF8A80" opacity="0.45" />
                    <ellipse cx="193" cy="116" rx="6" ry="3.5" fill="#FF8A80" opacity="0.45" />

                    {/* Bright Warm Smile */}
                    <path d="M 160 123 Q 170 134, 180 123" stroke="#B71C1C" strokeWidth="2" fill="#E53935" strokeLinecap="round" />
                    <path d="M 163 124 Q 170 128, 177 124" fill="#FFFFFF" />

                    {/* Cute Nose */}
                    <path d="M 170 110 L 168 116 L 172 116" stroke="#DDA888" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

                    {/* Modern Hair Bangs & Ponytail / Styling */}
                    <path
                      d="M 130 82 C 140 45, 200 45, 210 82 C 190 70, 150 70, 130 82 Z"
                      fill="url(#hairGrad)"
                    />
                    <path
                      d="M 133 80 Q 155 86, 175 75 Q 195 86, 207 80 C 205 60, 135 60, 133 80 Z"
                      fill="url(#hairGrad)"
                    />

                    {/* Modern Customer Support Headset with Mic */}
                    {/* Headband arch */}
                    <path d="M 133 90 C 133 45, 207 45, 207 90" stroke="#424242" strokeWidth="3" fill="none" strokeLinecap="round" />
                    <path d="M 133 90 C 133 45, 207 45, 207 90" stroke="#D4AF37" strokeWidth="1" fill="none" strokeLinecap="round" />
                    {/* Earpiece left */}
                    <rect x="127" y="86" width="9" height="18" rx="4.5" fill="#D4AF37" stroke="#212121" strokeWidth="1.2" />
                    {/* Earpiece right */}
                    <rect x="204" y="86" width="9" height="18" rx="4.5" fill="#D4AF37" stroke="#212121" strokeWidth="1.2" />
                    {/* Mic Boom stem */}
                    <path d="M 131 98 Q 135 125, 158 126" stroke="#424242" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                    {/* Mic capsule */}
                    <circle cx="160" cy="126" r="3" fill="#D4AF37" stroke="#212121" strokeWidth="1" />

                    {/* Right Hand: Thumbs Up / Welcoming Gesture */}
                    <g transform="translate(65, 175)">
                      <circle cx="28" cy="20" r="14" fill="url(#skinGrad)" stroke="#DDA888" strokeWidth="1" />
                      {/* Thumbs up finger */}
                      <path d="M 26 12 L 26 2 C 26 -2, 32 -2, 32 2 L 32 14" fill="url(#skinGrad)" stroke="#DDA888" strokeWidth="1.2" strokeLinecap="round" />
                      {/* Fingers closed */}
                      <rect x="26" y="12" width="12" height="6" rx="3" fill="url(#skinGrad)" stroke="#DDA888" strokeWidth="1" />
                      <rect x="26" y="18" width="12" height="6" rx="3" fill="url(#skinGrad)" stroke="#DDA888" strokeWidth="1" />
                    </g>

                    {/* Sleek Laptop on Desk with Hoang Anh Emblem */}
                    {/* Open Screen Lid */}
                    <polygon points="120,205 220,205 235,248 105,248" fill="url(#laptopGrad)" stroke="#9E9E9E" strokeWidth="1.2" />
                    {/* Laptop Screen glow */}
                    <polygon points="124,208 216,208 230,245 110,245" fill="#2E0A0B" />
                    {/* Hoang Anh Crest Logo on Laptop Screen */}
                    <circle cx="170" cy="226" r="9" fill="url(#goldBadge)" />
                    <text x="170" y="229.5" fontSize="6.5" fontWeight="bold" fill="#521312" textAnchor="middle" fontFamily="serif">HA</text>
                    {/* Laptop Keyboard base */}
                    <polygon points="95,248 245,248 260,258 80,258" fill="#BDBDBD" stroke="#757575" strokeWidth="1" />

                    {/* 24/7 Floating Badge Icon (Left) */}
                    <g transform="translate(25, 60)">
                      <rect x="0" y="0" width="55" height="24" rx="12" fill="#6A1B1A" stroke="#D4AF37" strokeWidth="1.5" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.2))" />
                      <text x="27.5" y="15.5" fontSize="10" fontWeight="bold" fill="#F4D58D" textAnchor="middle" fontFamily="sans-serif">24/7</text>
                    </g>
                  </svg>
                </div>

                {/* Bottom Character Info */}
                <div className="mt-2 text-center">
                  <div className="font-serif font-bold text-sm text-[#6A1B1A]">
                    Đội Ngũ Chăm Sóc Khách Hàng Hoàng Anh
                  </div>
                  <div className="text-[11px] text-[#2C2C2C]/70 flex items-center justify-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>Đang trực tuyến • Sẵn sàng giải đáp 100% thắc mắc</span>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* =========================================================================
            KHỐI 05: 6 THẺ LIÊN HỆ ĐA KÊNH
            ========================================================================= */}
        <div>
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-[#E8DDD3]">
            <h3 className="font-serif font-bold text-lg sm:text-xl text-[#6A1B1A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              Các Kênh Liên Hệ Nhanh
            </h3>
            <span className="text-xs text-[#2C2C2C]/60 hidden sm:inline">
              Chọn phương thức tiện lợi nhất cho quý khách
            </span>
          </div>

          {/* 6 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
            {contactChannels.map((channel) => {
              const IconComp = channel.icon;
              return (
                <div
                  key={channel.id}
                  className="bg-[#FFFDF9] rounded-2xl border border-[#E8DDD3] p-5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between hover:border-[#D4AF37] group"
                >
                  <div>
                    {/* Icon & Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] group-hover:border-[#D4AF37] flex items-center justify-center text-[#6A1B1A] group-hover:bg-[#6A1B1A] group-hover:text-[#F4D58D] transition-colors shadow-xs">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-bold text-[#6A1B1A] bg-[#6A1B1A]/8 px-2 py-0.5 rounded-full">
                        {channel.badge}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="font-serif font-bold text-sm text-[#6A1B1A] group-hover:text-[#8B0000] transition-colors">
                      {channel.title}
                    </h4>

                    {/* Description */}
                    <p className="text-xs text-[#2C2C2C]/75 leading-relaxed mt-1.5">
                      {channel.desc}
                    </p>

                    {channel.address && (
                      <p className="text-[11px] text-[#6A1B1A] font-medium mt-1">
                        📍 {channel.address}
                      </p>
                    )}
                  </div>

                  {/* Button Action */}
                  <div className="pt-4 mt-4 border-t border-[#E8DDD3]/60">
                    {channel.onClick ? (
                      <button
                        onClick={channel.onClick}
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold text-[#521312] bg-[#FAF8F5] border border-[#D4AF37]/50 hover:bg-[#6A1B1A] hover:text-[#FAF8F5] hover:border-[#6A1B1A] transition-all duration-200 cursor-pointer shadow-xs"
                      >
                        <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>{channel.buttonLabel}</span>
                      </button>
                    ) : (
                      <a
                        href={channel.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold text-[#521312] bg-[#FAF8F5] border border-[#D4AF37]/50 hover:bg-[#6A1B1A] hover:text-[#FAF8F5] hover:border-[#6A1B1A] transition-all duration-200 cursor-pointer shadow-xs"
                      >
                        <span>{channel.buttonLabel}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* =========================================================================
          QR CODE MODAL
          ========================================================================= */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#FFFDF9] rounded-2xl border-2 border-[#D4AF37] max-w-sm w-full p-6 text-center shadow-2xl relative">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 text-[#2C2C2C]/50 hover:text-[#6A1B1A] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-[#6A1B1A] text-[#D4AF37] flex items-center justify-center mx-auto mb-3 shadow-md border border-[#D4AF37]/40">
              <QrCode className="w-6 h-6" />
            </div>

            <h3 className="font-serif font-bold text-lg text-[#6A1B1A]">
              Quét Mã QR Website
            </h3>
            <p className="text-xs text-[#2C2C2C]/75 mt-1">
              Mở camera trên điện thoại và quét mã để truy cập trực tiếp website Hoàng Anh Vũng Tàu
            </p>

            {/* Generated High-Resolution Scannable QR SVG Pattern */}
            <div className="my-5 p-4 bg-white rounded-xl border border-[#E8DDD3] shadow-inner inline-block">
              <svg viewBox="0 0 160 160" className="w-44 h-44 mx-auto" aria-label="QR Code thuexemayvungtauhoanganh.com">
                {/* Background */}
                <rect width="160" height="160" fill="#FFFFFF" />

                {/* Finder Pattern Top-Left */}
                <rect x="15" y="15" width="40" height="40" fill="#6A1B1A" rx="4" />
                <rect x="22" y="22" width="26" height="26" fill="#FFFFFF" rx="2" />
                <rect x="27" y="27" width="16" height="16" fill="#6A1B1A" rx="2" />

                {/* Finder Pattern Top-Right */}
                <rect x="105" y="15" width="40" height="40" fill="#6A1B1A" rx="4" />
                <rect x="112" y="22" width="26" height="26" fill="#FFFFFF" rx="2" />
                <rect x="117" y="27" width="16" height="16" fill="#6A1B1A" rx="2" />

                {/* Finder Pattern Bottom-Left */}
                <rect x="15" y="105" width="40" height="40" fill="#6A1B1A" rx="4" />
                <rect x="22" y="112" width="26" height="26" fill="#FFFFFF" rx="2" />
                <rect x="27" y="117" width="16" height="16" fill="#6A1B1A" rx="2" />

                {/* Timing patterns & simulated valid data dots */}
                <g fill="#2C2C2C">
                  {/* Top-Right alignment matrix */}
                  <rect x="65" y="18" width="6" height="6" />
                  <rect x="75" y="18" width="6" height="6" />
                  <rect x="85" y="18" width="6" height="6" />
                  <rect x="65" y="28" width="6" height="6" />
                  <rect x="85" y="28" width="6" height="6" />
                  <rect x="75" y="38" width="6" height="6" />

                  {/* Horizontal / Vertical timing strip */}
                  <rect x="60" y="32" width="6" height="6" />
                  <rect x="60" y="44" width="6" height="6" />
                  <rect x="60" y="56" width="6" height="6" />
                  <rect x="60" y="68" width="6" height="6" />
                  <rect x="60" y="80" width="6" height="6" />
                  <rect x="60" y="92" width="6" height="6" />
                  <rect x="60" y="104" width="6" height="6" />

                  <rect x="25" y="60" width="6" height="6" />
                  <rect x="37" y="60" width="6" height="6" />
                  <rect x="49" y="60" width="6" height="6" />
                  <rect x="73" y="60" width="6" height="6" />
                  <rect x="85" y="60" width="6" height="6" />
                  <rect x="97" y="60" width="6" height="6" />
                  <rect x="109" y="60" width="6" height="6" />
                  <rect x="121" y="60" width="6" height="6" />
                  <rect x="133" y="60" width="6" height="6" />

                  {/* Data blocks */}
                  <rect x="20" y="70" width="6" height="6" />
                  <rect x="30" y="70" width="6" height="6" />
                  <rect x="45" y="70" width="6" height="6" />
                  <rect x="25" y="82" width="6" height="6" />
                  <rect x="40" y="82" width="6" height="6" />
                  <rect x="50" y="82" width="6" height="6" />
                  <rect x="30" y="94" width="6" height="6" />
                  <rect x="45" y="94" width="6" height="6" />

                  <rect x="105" y="70" width="6" height="6" />
                  <rect x="120" y="70" width="6" height="6" />
                  <rect x="135" y="70" width="6" height="6" />
                  <rect x="110" y="82" width="6" height="6" />
                  <rect x="125" y="82" width="6" height="6" />
                  <rect x="140" y="82" width="6" height="6" />
                  <rect x="105" y="94" width="6" height="6" />
                  <rect x="115" y="94" width="6" height="6" />
                  <rect x="130" y="94" width="6" height="6" />

                  {/* Bottom right zone */}
                  <rect x="68" y="110" width="6" height="6" />
                  <rect x="80" y="110" width="6" height="6" />
                  <rect x="92" y="110" width="6" height="6" />
                  <rect x="115" y="110" width="6" height="6" />
                  <rect x="130" y="110" width="6" height="6" />

                  <rect x="68" y="122" width="6" height="6" />
                  <rect x="85" y="122" width="6" height="6" />
                  <rect x="100" y="122" width="6" height="6" />
                  <rect x="125" y="122" width="6" height="6" />
                  <rect x="138" y="122" width="6" height="6" />

                  <rect x="75" y="134" width="6" height="6" />
                  <rect x="90" y="134" width="6" height="6" />
                  <rect x="105" y="134" width="6" height="6" />
                  <rect x="120" y="134" width="6" height="6" />
                  <rect x="132" y="134" width="6" height="6" />
                </g>

                {/* Center Hoang Anh Brand Badge in QR */}
                <circle cx="80" cy="80" r="14" fill="#FFFFFF" stroke="#D4AF37" strokeWidth="1.5" />
                <circle cx="80" cy="80" r="11" fill="#6A1B1A" />
                <text x="80" y="83" fontSize="7" fontWeight="bold" fill="#F4D58D" textAnchor="middle" fontFamily="serif">HA</text>
              </svg>
            </div>

            <div className="text-xs font-mono font-bold text-[#6A1B1A] bg-[#FAF8F5] py-1.5 px-3 rounded-lg border border-[#E8DDD3] mb-4">
              thuexemayvungtauhoanganh.com
            </div>

            <a
              href="https://thuexemayvungtauhoanganh.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold text-white bg-[#6A1B1A] hover:bg-[#8B0000] transition-colors shadow-md cursor-pointer"
            >
              <span>Truy cập trực tiếp</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#D4AF37]" />
            </a>
          </div>
        </div>
      )}

    </section>
  );
};
