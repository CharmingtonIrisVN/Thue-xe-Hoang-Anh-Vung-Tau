import React, { useState } from 'react';
import { ActiveTab } from './Header';
import { ShieldCheck, Zap, Award, ArrowRight, Sparkles, X, Check } from 'lucide-react';

interface TenStepsProcessProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBooking: () => void;
}

export const TenStepsProcess: React.FC<TenStepsProcessProps> = ({
  onNavigate,
  onOpenBooking
}) => {
  const [activeStepModal, setActiveStepModal] = useState<{
    stepNumber: string;
    icon: string;
    title: string;
    desc: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  const steps = [
    {
      number: '01',
      icon: '👤',
      title: 'Đăng Ký & Đặt Xe',
      desc: 'Nhập số điện thoại và tên để tạo hồ sơ trực tuyến trong 30 giây, không thủ tục rườm rà.',
      action: onOpenBooking,
      actionText: 'Đặt Xe Ngay'
    },
    {
      number: '02',
      icon: '🌐',
      title: 'Không Giữ CCCD Gốc',
      desc: 'Chỉ đối chiếu và chụp ảnh CCCD trong 1 phút, quý khách giữ toàn bộ giấy tờ tùy thân.',
      action: onOpenBooking,
      actionText: 'Xem Quy Định Cọc'
    },
    {
      number: '03',
      icon: '📅',
      title: 'Chọn Ngày Nhận & Trả',
      desc: 'Linh hoạt chọn ngày thuê, hệ thống tự động tính ngày và chiết khấu thuê tuần (-15%) hoặc tháng (-35%).',
      action: onOpenBooking,
      actionText: 'Chọn Lịch Thuê'
    },
    {
      number: '04',
      icon: '🕒',
      title: 'Cài Đặt Giờ Nhận Xe',
      desc: 'Chủ động hẹn giờ nhận xe tại khách sạn hoặc Villa. Nhân viên giao xe tận nơi chỉ sau 10 phút.',
      action: onOpenBooking,
      actionText: 'Hẹn Giờ Giao'
    },
    {
      number: '05',
      icon: '🛵',
      title: 'Chọn Xe Yêu Thích',
      desc: 'Xem chi tiết động cơ, cốp rộng, Smartkey, phanh ABS của từng dòng xe tay ga, xe điện hoặc loa kéo.',
      action: () => onNavigate('vehicles'),
      actionText: 'Xem Mẫu Xe'
    },
    {
      number: '06',
      icon: '⏱️',
      title: 'Giữ Xe 5 Phút',
      desc: 'Hệ thống tự động khóa giữ xe trong 5 phút để bạn an tâm hoàn tất thông tin mà không sợ bị trùng xe.',
      action: onOpenBooking,
      actionText: 'Trải Nghiệm Đặt'
    },
    {
      number: '07',
      icon: '🪙',
      title: 'Thanh Toán & Nhận Điểm',
      desc: 'Quét mã QR chuyển khoản nhanh gọn và nhận ngay 5% điểm thưởng tích lũy vào ví thành viên.',
      action: () => onNavigate('wallet'),
      actionText: 'Ví Điểm Thưởng'
    },
    {
      number: '08',
      icon: '🔑',
      title: 'Nhận Xe & Phụ Kiện',
      desc: 'Bàn giao xe kèm 2 mũ bảo hiểm đạt chuẩn an toàn, 2 áo mưa du lịch và giá đỡ điện thoại xem bản đồ.',
      action: onOpenBooking,
      actionText: 'Xem Ưu Đãi Kèm'
    },
    {
      number: '09',
      icon: '⌛',
      title: 'Đếm Ngược Thời Gian',
      desc: 'Mở tab Xe Đang Thuê để theo dõi đồng hồ đếm ngược và nhắc giờ trả xe minh bạch theo hợp đồng.',
      action: () => onNavigate('active-rentals'),
      actionText: 'Theo Dõi Đơn'
    },
    {
      number: '10',
      icon: '🏁',
      title: 'Hoàn Tất & Nhận 100% Cọc',
      desc: 'Nhân viên kiểm tra và hoàn trả ngay 100% tiền đặt cọc bằng tiền mặt hoặc chuyển khoản tức thì.',
      action: () => onNavigate('active-rentals'),
      actionText: 'Chính Sách Hoàn Cọc'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-[#F6EEE4] via-[#FFF9F3] to-[#FAF8F5] relative overflow-hidden" id="process">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#6A1B1A] text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>TỪNG BƯỚC RÕ RÀNG</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-serif font-extrabold text-[#6A1B1A]">
            QUY TRÌNH <span className="text-[#D4AF37]">THUÊ XE</span>
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/75 leading-relaxed max-w-2xl mx-auto">
            10 bước từ đăng ký tài khoản tới bàn giao và hoàn cọc minh bạch, đem đến sự an tâm tuyệt đối cho kỳ nghỉ tại Vũng Tàu.
          </p>
        </div>

        {/* 10 Process Cards Grid (5 cols on lg, 3 on md, 2 on sm) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6 relative">
          {steps.map((step, idx) => (
            <div
              key={idx}
              onClick={() => {
                setActiveStepModal({
                  stepNumber: step.number,
                  icon: step.icon,
                  title: step.title,
                  desc: step.desc,
                  actionLabel: step.actionText,
                  onAction: step.action
                });
              }}
              className="card-luxury p-5 flex flex-col items-center text-center justify-between min-h-[295px] border border-[#E8CA83] relative cursor-pointer group hover:border-[#D4AF37] hover:shadow-[0_18px_36px_rgba(212,175,55,0.22)] bg-gradient-to-b from-[#FFFFFF] to-[#FFF9F2]"
            >
              {/* Sequential Step Badge */}
              <div className="absolute -top-3.5 left-4 w-9 h-9 rounded-full bg-[#6A1B1A] border-2 border-[#D4AF37] text-white font-serif font-bold text-xs flex items-center justify-center shadow-md">
                {step.number}
              </div>

              <div className="flex flex-col items-center pt-2">
                {/* 3D Circular Disc */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-radial from-[#FFFDF7] via-[#FCEECB] to-[#E5BE64] border-2 border-[#D4AF37]/50 shadow-[0_8px_18px_rgba(212,175,55,0.25)] flex items-center justify-center mb-3 group-hover:scale-105 group-hover:shadow-[0_10px_24px_rgba(212,175,55,0.4)] transition-all duration-300">
                  <span className="text-3xl sm:text-4xl drop-shadow-[0_3px_5px_rgba(0,0,0,0.15)]">
                    {step.icon}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-serif font-bold text-[#6A1B1A] group-hover:text-[#832423] transition-colors line-clamp-1 mb-1.5">
                  {step.title}
                </h3>

                <p className="text-xs text-[#2C2C2C]/70 leading-relaxed line-clamp-3">
                  {step.desc}
                </p>
              </div>

              {/* Round Arrow */}
              <button
                type="button"
                className="mt-3 w-8 h-8 rounded-full border border-[#D4AF37] text-[#6A1B1A] bg-[#FFFBF4] flex items-center justify-center text-xs font-bold group-hover:bg-[#D4AF37] group-hover:text-white transition-all shadow-sm"
                aria-label={`Xem bước ${step.number}`}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* 3 Signature Commitment Feature Badges */}
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 mt-14">
          <div className="px-6 py-3 rounded-full bg-white border border-[#E0C789] shadow-sm flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#6A1B1A]">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>An Toàn & Bảo Mật</span>
          </div>

          <div className="px-6 py-3 rounded-full bg-white border border-[#E0C789] shadow-sm flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#6A1B1A]">
            <Zap className="w-4 h-4 text-[#D4AF37]" />
            <span>Nhanh Chóng & Tiện Lợi</span>
          </div>

          <div className="px-6 py-3 rounded-full bg-white border border-[#E0C789] shadow-sm flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#6A1B1A]">
            <Award className="w-4 h-4 text-[#D4AF37]" />
            <span>Trải Nghiệm Đẳng Cấp</span>
          </div>
        </div>
      </div>

      {/* Interactive Detail Modal for Steps */}
      {activeStepModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200 relative">
            <button
              onClick={() => setActiveStepModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full bg-[#6A1B1A] border-2 border-[#D4AF37] text-white flex items-center justify-center text-xl font-serif font-bold shrink-0 shadow-md">
                {activeStepModal.stepNumber}
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37]">
                  QUY TRÌNH BƯỚC {activeStepModal.stepNumber}
                </span>
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  {activeStepModal.title}
                </h3>
              </div>
            </div>

            <p className="text-sm text-[#2C2C2C]/80 leading-relaxed pt-1">
              {activeStepModal.desc}
            </p>

            <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs space-y-1.5 text-[#2C2C2C]/80">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" />
                <span>Hoàn tất quy trình chỉ từ 2 - 5 phút</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" />
                <span>Hỗ trợ kỹ thuật và giải đáp thắc mắc 24/7</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setActiveStepModal(null)}
                className="px-4 py-2.5 rounded-xl border border-[#E8DDD3] text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Đóng
              </button>

              {activeStepModal.onAction && (
                <button
                  onClick={() => {
                    const action = activeStepModal.onAction;
                    setActiveStepModal(null);
                    if (action) action();
                  }}
                  className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span>{activeStepModal.actionLabel || 'Thực hiện ngay'}</span>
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
