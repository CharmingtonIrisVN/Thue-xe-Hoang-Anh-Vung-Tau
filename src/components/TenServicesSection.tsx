import React, { useState } from 'react';
import { ActiveTab } from './Header';
import { ArrowRight, Sparkles, X, Phone, ShieldCheck, Check } from 'lucide-react';

interface TenServicesSectionProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBooking: () => void;
}

export const TenServicesSection: React.FC<TenServicesSectionProps> = ({
  onNavigate,
  onOpenBooking
}) => {
  const [activeModalItem, setActiveModalItem] = useState<{
    icon: string;
    title: string;
    desc: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  const services = [
    {
      icon: '🛵',
      title: 'Đặt Thuê Xe',
      desc: 'Chọn mẫu xe ưng ý, lọc nhanh thời gian và gửi phiếu đặt trực tuyến với thời gian giữ xe 5 phút.',
      action: onOpenBooking,
      actionText: 'Đặt Xe Ngay'
    },
    {
      icon: '🪙',
      title: 'Điểm Thưởng',
      desc: 'Tích lũy 5% mỗi chuyến thuê. Quy đổi điểm thưởng để giảm giá trực tiếp cho lần thuê kế tiếp.',
      action: () => onNavigate('wallet'),
      actionText: 'Xem Điểm Thưởng'
    },
    {
      icon: '⏱️',
      title: 'Đếm Ngược',
      desc: 'Theo dõi thời lượng thuê với đồng hồ đếm ngược trực quan, nhắc giờ trả xe minh bạch theo hợp đồng.',
      action: () => onNavigate('active-rentals'),
      actionText: 'Theo Dõi Đơn'
    },
    {
      icon: '👛',
      title: 'Ví Điểm & Tài Khoản',
      desc: 'Quản lý số dư điểm thưởng, sao kê giao dịch minh bạch và nâng hạng thành viên thân thiết.',
      action: () => onNavigate('wallet'),
      actionText: 'Mở Ví Điểm'
    },
    {
      icon: '▦',
      title: 'Thanh Toán & Cọc',
      desc: 'Hỗ trợ quét mã QR chuyển khoản nhanh. Cam kết hoàn lại 100% tiền cọc ngay khi nhận bàn giao xe.',
      action: onOpenBooking,
      actionText: 'Thủ Tục Cọc'
    },
    {
      icon: '📋',
      title: 'Lịch Sử Thuê',
      desc: 'Tra cứu hợp đồng và các hành trình đã trải nghiệm tại Vũng Tàu, xuất báo cáo Excel tiện lợi.',
      action: () => onNavigate('tai-khoan'),
      actionText: 'Xem Lịch Sử'
    },
    {
      icon: '📊',
      title: 'Trung Tâm Tài Khoản',
      desc: 'Theo dõi hành trình, ví điểm GPAY, lịch sử đơn thuê và báo cáo chi tiêu cá nhân minh bạch.',
      action: () => onNavigate('tai-khoan'),
      actionText: 'Tài Khoản Của Tôi'
    },
    {
      icon: '🔔',
      title: 'Trung Tâm Thông Báo',
      desc: 'Cập nhật kịp thời tình trạng xe sẵn sàng, nhắc nhở trả xe và các voucher ưu đãi mùa lễ hội.',
      action: () => onNavigate('wallet'),
      actionText: 'Xem Thông Báo'
    },
    {
      icon: '🎧',
      title: 'Cứu Hộ & Hỗ Trợ 24/7',
      desc: 'Hotline 0934 355 577 túc trực 24/7. Cứu hộ tận nơi trong 10-15 phút tại toàn bộ khu vực Vũng Tàu.',
      action: () => {
        window.location.href = 'tel:0934355577';
      },
      actionText: 'Gọi 0934 355 577'
    },
    {
      icon: '⚙️',
      title: 'Quy Chuẩn Bảo Dưỡng',
      desc: '100% xe được kiểm tra phanh, lốp và định mức thay nhớt mỗi 1.500km trước khi giao cho khách hàng.',
      action: () => onNavigate('tai-khoan'),
      actionText: 'Kiểm Tra Nhớt & Xe'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F5] relative overflow-hidden" id="services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#6A1B1A] text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>TRẢI NGHIỆM THUẬN TIỆN</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-extrabold text-[#6A1B1A]">
            10 DỊCH VỤ & TIỆN ÍCH
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/75 leading-relaxed max-w-2xl mx-auto">
            Khám phá các chức năng hỗ trợ đặt thuê xe, quản lý tài khoản và theo dõi hành trình thuận tiện tại Hoàng Anh Vũng Tàu.
          </p>
        </div>

        {/* 10 Services Card Grid (5 cols on lg, 3 on md, 2 on sm, 1 on xs) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
          {services.map((item, idx) => (
            <div
              key={idx}
              onClick={() => {
                setActiveModalItem({
                  icon: item.icon,
                  title: item.title,
                  desc: item.desc,
                  actionLabel: item.actionText,
                  onAction: item.action
                });
              }}
              className="card-luxury p-5 flex flex-col items-center text-center justify-between min-h-[290px] border border-[#E8DDD3] cursor-pointer group hover:border-[#D4AF37] hover:shadow-[0_16px_36px_rgba(106,27,26,0.14)]"
            >
              <div className="flex flex-col items-center">
                {/* 3D Round Golden Disc */}
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-radial from-[#FFFDF7] via-[#FCEECB] to-[#E5BE64] border-2 border-[#D4AF37]/50 shadow-[0_10px_20px_rgba(212,175,55,0.22)] flex items-center justify-center mb-4 group-hover:scale-105 group-hover:shadow-[0_12px_28px_rgba(212,175,55,0.38)] transition-all duration-300">
                  <span className="text-4xl sm:text-5xl drop-shadow-[0_4px_6px_rgba(0,0,0,0.18)]">
                    {item.icon}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-serif font-bold text-[#6A1B1A] group-hover:text-[#832423] transition-colors line-clamp-1 mb-2">
                  {item.title}
                </h3>

                <p className="text-xs text-[#2C2C2C]/70 leading-relaxed line-clamp-3">
                  {item.desc}
                </p>
              </div>

              {/* Round Navigation Arrow */}
              <button
                type="button"
                className="mt-4 w-9 h-9 rounded-full border border-[#D4AF37] text-[#6A1B1A] bg-[#FFFBF4] flex items-center justify-center text-sm font-bold group-hover:bg-[#D4AF37] group-hover:text-white transition-all shadow-sm"
                aria-label={`Xem chi tiết ${item.title}`}
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Detail Modal for Service Cards */}
      {activeModalItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setActiveModalItem(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#FAF3DE] border border-[#D4AF37] flex items-center justify-center text-3xl shrink-0 shadow-inner">
                {activeModalItem.icon}
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                  TIỆN ÍCH HOÀNG ANH
                </span>
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  {activeModalItem.title}
                </h3>
              </div>
            </div>

            <p className="text-sm text-[#2C2C2C]/80 leading-relaxed pt-1">
              {activeModalItem.desc}
            </p>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs space-y-1.5 text-[#2C2C2C]/80">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" />
                <span>Hoạt động trực tiếp trên hệ thống</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" />
                <span>Hỗ trợ tư vấn và giao xe tận khách sạn</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActiveModalItem(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E8DDD3] text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Đóng
              </button>

              {activeModalItem.onAction && (
                <button
                  onClick={() => {
                    const action = activeModalItem.onAction;
                    setActiveModalItem(null);
                    if (action) action();
                  }}
                  className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>{activeModalItem.actionLabel || 'Tiếp tục'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
