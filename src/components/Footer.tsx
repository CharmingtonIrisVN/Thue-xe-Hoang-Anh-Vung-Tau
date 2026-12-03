import React from 'react';
import { Phone, MapPin, Clock, ShieldCheck } from 'lucide-react';
import { ActiveTab } from './Header';

interface FooterProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBooking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenBooking }) => {
  return (
    <footer className="bg-[#521312] text-[#FAF8F5] border-t-2 border-[#D4AF37]/40 relative overflow-hidden">
      {/* Background ambient gold luxury mesh */}
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#D4AF37]/5 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-28 min-[1200px]:pb-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-br from-[#F6DD86] via-[#D4AF37] to-[#8C6D1F] flex items-center justify-center shadow-lg shrink-0">
                <div className="w-full h-full rounded-full bg-[#521312] border border-[#D4AF37]/60 flex items-center justify-center">
                  <span className="font-serif font-bold text-[#F6DD86] text-base">HA</span>
                </div>
              </div>
              <div>
                <span className="font-serif font-bold text-xl text-white tracking-wider uppercase block">
                  HOÀNG ANH VŨNG TÀU
                </span>
                <span className="text-xs text-[#D4AF37] font-semibold tracking-widest uppercase block mt-0.5">
                  CHUYÊN THUÊ XE & LOA KÉO CAO CẤP
                </span>
              </div>
            </div>

            <p className="text-sm text-white/85 leading-relaxed max-w-xl">
              Dịch vụ cho thuê xe máy, xe đạp điện và loa kéo du lịch uy tín hàng đầu tại thành phố biển Vũng Tàu. 100% xe đời mới, bảo dưỡng kỹ lưỡng, giao xe tận nơi chỉ sau 10 phút liên hệ.
            </p>

            <div className="space-y-2.5 text-xs sm:text-sm text-white/90 pt-1">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>119/7 Hoàng Hoa Thám, Phường Vũng Tàu, Thành phố Hồ Chí Minh</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>
                  Hotline đặt xe & Cứu hộ 24/7:{' '}
                  <a href="tel:0934355577" className="font-mono font-bold text-[#D4AF37] underline hover:text-[#F6DD86]">
                    0934 355 577
                  </a>
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>Giờ làm việc: 06:00 – 22:30 tất cả các ngày trong tuần</span>
              </div>
            </div>

            {/* Commitment Box & Booking Button */}
            <div className="pt-4 space-y-3.5 max-w-lg">
              <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest">
                CAM KẾT DỊCH VỤ HOÀNG KIM
              </h4>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 text-xs sm:text-sm text-white/85">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Không giữ giấy tờ tùy thân gốc</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Hoàn cọc 100% ngay khi trả xe</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Đổi xe khác miễn phí nếu có sự cố</span>
                </div>
              </div>

              <button
                onClick={onOpenBooking}
                className="golden-shine w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-xs sm:text-sm font-serif font-bold uppercase tracking-wider shadow-lg hover:shadow-2xl transition-all cursor-pointer text-center block"
              >
                ĐẶT THUÊ XE TRỰC TUYẾN NGAY
              </button>
            </div>
          </div>

          {/* Quick Links (5 cols) */}
          <div className="lg:col-span-5 space-y-4 lg:pl-6">
            <h4 className="text-sm font-bold text-[#D4AF37] uppercase tracking-widest pb-1 border-b border-white/10">
              9 TRANG DỊCH VỤ HOÀNG ANH V3
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 text-xs text-white/85">
              <button
                onClick={() => onNavigate('home')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                1. Trang chủ
              </button>
              <button
                onClick={() => onNavigate('dat-thue-xe')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1 font-semibold text-[#F6DD86]"
              >
                2. Đặt thuê xe trực tuyến
              </button>
              <button
                onClick={() => onNavigate('lich-su-thue-xe')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                3. Lịch sử & Biên nhận
              </button>
              <button
                onClick={() => onNavigate('nap-diem')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                4. Nạp tiền & Ví điểm thưởng
              </button>
              <button
                onClick={() => onNavigate('bang-gia')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                5. Bảng giá thuê niêm yết
              </button>
              <button
                onClick={() => onNavigate('huong-dan')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                6. Hướng dẫn & FAQ 10 bước
              </button>
              <button
                onClick={() => onNavigate('khieu-nai')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                7. Khiếu nại & Hỗ trợ 24/7
              </button>
              <button
                onClick={() => onNavigate('dich-vu-khac')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                8. Thuê loa kéo & Xe điện
              </button>
              <button
                onClick={() => onNavigate('giao-xe-tan-noi')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                9. Giao xe tận nơi 10 phút
              </button>
              <button
                onClick={() => onNavigate('tin-tuc')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                10. Cẩm nang du lịch
              </button>
              <button
                onClick={() => onNavigate('active-rentals')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1"
              >
                11. Theo dõi và quản lý hành trình
              </button>
              <button
                onClick={() => onNavigate('tai-khoan')}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-left py-1 font-semibold text-[#F6DD86]"
              >
                12. Tài khoản &amp; tra cứu phương tiện
              </button>
            </div>
          </div>

        </div>

        {/* Bottom copyright line */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-white/70 gap-3 text-center md:text-left">
          <div>
            © 2026 HOÀNG ANH VŨNG TÀU. Đã đăng ký bản quyền thương hiệu.
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] sm:text-xs">
            <span>119/7 Hoàng Hoa Thám</span>
            <span>·</span>
            <span>Hotline: 0934 355 577</span>
            <span>·</span>
            <span>Vũng Tàu – TP. Hồ Chí Minh</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
