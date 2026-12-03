import React, { useState, useEffect } from 'react';
import { WalletTransaction, AppNotification } from '../types/rental';
import { Sparkles, Award, Gift, ArrowUpRight, ArrowDownLeft, Bell, CheckCheck, Filter, ShieldCheck, ChevronRight } from 'lucide-react';

interface LoyaltyWalletProps {
  userPoints: number;
  transactions: WalletTransaction[];
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onOpenBooking: () => void;
}

export const LoyaltyWallet: React.FC<LoyaltyWalletProps> = ({
  userPoints,
  transactions,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenBooking
}) => {
  const [filterType, setFilterType] = useState<'all' | 'earn' | 'redeem'>('all');
  const [displayPoints, setDisplayPoints] = useState(0);

  // Number Counter Animation for verified confirmed points
  useEffect(() => {
    let start = 0;
    const end = userPoints;
    const duration = 800; // ms
    const incrementTime = 20;
    const step = Math.max(Math.floor((end - start) / (duration / incrementTime)), 1);

    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setDisplayPoints(end);
        clearInterval(timer);
      } else {
        setDisplayPoints(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [userPoints]);

  const filteredTransactions = transactions.filter((t) => {
    if (filterType === 'all') return true;
    return t.type === filterType;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>ĐẶC QUYỀN KHÁCH HÀNG THÂN THIẾT</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#6A1B1A]">
            Ví Điểm Hoàng Kim & Lịch Sử Tích Lũy
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/80 leading-relaxed">
            Mỗi chuyến thuê xe máy, xe điện hoặc loa kéo hoàn tất đều được tích lũy điểm thưởng 10% phần thanh toán tiền mặt. Đổi điểm trực tiếp để giảm trừ tiền thuê xe.
          </p>
        </div>

        {/* Top KPI Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          
          {/* Main Loyalty Points Card */}
          <div className="card-luxury p-6 bg-gradient-to-br from-[#6A1B1A] via-[#521312] to-[#3B0C0B] text-white border border-[#D4AF37]/40 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-[#D4AF37]/20 blur-2xl pointer-events-none" />
            
            <div className="relative z-10 flex items-center justify-between mb-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                SỐ DƯ ĐIỂM THƯỞNG
              </span>
              <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10">
              <div className="text-4xl font-serif font-extrabold text-[#FAF8F5] tracking-tight tabular-nums">
                {displayPoints.toLocaleString('vi-VN')}
                <span className="text-lg font-sans font-normal text-[#D4AF37] ml-2">điểm</span>
              </div>
              <div className="text-xs text-white/70 mt-1">
                Tương đương: <strong className="text-[#D4AF37]">{(userPoints * 1000).toLocaleString('vi-VN')}đ</strong> giá trị thuê xe
              </div>
            </div>

            <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-[11px] text-white/60">Tỷ lệ quy đổi: 1 điểm = 1.000đ</span>
              <button
                onClick={onOpenBooking}
                className="golden-shine px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Dùng Điểm Ngay
              </button>
            </div>
          </div>

          {/* Member Tier Card */}
          <div className="card-luxury p-6 bg-[#FFFDF9] border border-[#E8DDD3] shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#6A1B1A]">
                  HẠNG THÀNH VIÊN
                </span>
                <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                  <Award className="w-5 h-5" />
                </div>
              </div>

              <div className="text-2xl font-serif font-bold text-[#6A1B1A] flex items-center gap-2">
                <span>Gold Vàng Kim</span>
                <span className="px-2 py-0.5 rounded-full bg-[#D4AF37]/30 text-[#6A1B1A] text-xs font-bold">
                  VIP
                </span>
              </div>

              <p className="text-xs text-[#2C2C2C]/75 mt-2 leading-relaxed">
                Được ưu tiên giao xe nhanh trong 10 phút, miễn phí đổi xe nếu đổi ý, và tặng thêm 10% điểm thưởng cho mỗi đơn thuê cuối tuần.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E8DDD3] flex items-center justify-between text-xs text-[#2C2C2C]/70">
              <span>Đã hoàn thành 5+ chuyến thuê</span>
              <span className="font-semibold text-emerald-700">✓ Đang kích hoạt</span>
            </div>
          </div>

          {/* Quick Perks Card */}
          <div className="card-luxury p-6 bg-[#FFFDF9] border border-[#E8DDD3] shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-[#6A1B1A]">
                  ĐẶC QUYỀN ĐI KÈM
                </span>
                <div className="w-9 h-9 rounded-full bg-[#6A1B1A]/10 flex items-center justify-center text-[#6A1B1A]">
                  <Gift className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#2C2C2C]/85">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  <span>Tặng voucher giảm 50.000đ dịp sinh nhật</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  <span>Miễn 100% phí vệ sinh xe khi trả bẩn nhẹ</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]" />
                  <span>Hỗ trợ mượn áo mưa & giá kẹp điện thoại thêm</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8DDD3]">
              <span className="text-[11px] text-[#2C2C2C]/60 block">Hỗ trợ chăm sóc khách VIP:</span>
              <span className="font-mono font-bold text-[#6A1B1A] text-xs">0934 355 577 (Line ưu tiên)</span>
            </div>
          </div>
        </div>

        {/* 2 Columns: Transactions History + Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Transaction History (7 cols) */}
          <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-[#E8DDD3]">
              <div>
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  Lịch Sử Giao Dịch Điểm
                </h3>
                <span className="text-xs text-[#2C2C2C]/60">Ghi nhận minh bạch mọi lượt tích & dùng điểm</span>
              </div>

              {/* Transaction Filter */}
              <div className="flex items-center gap-1 p-1 bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl text-xs">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    filterType === 'all'
                      ? 'bg-[#6A1B1A] text-white shadow-sm'
                      : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
                  }`}
                >
                  Tất Cả
                </button>
                <button
                  onClick={() => setFilterType('earn')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    filterType === 'earn'
                      ? 'bg-[#6A1B1A] text-white shadow-sm'
                      : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
                  }`}
                >
                  Tích Điểm (+)
                </button>
                <button
                  onClick={() => setFilterType('redeem')}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                    filterType === 'redeem'
                      ? 'bg-[#6A1B1A] text-white shadow-sm'
                      : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
                  }`}
                >
                  Dùng Điểm (-)
                </button>
              </div>
            </div>

            {/* Transaction List */}
            <div className="divide-y divide-[#E8DDD3]">
              {filteredTransactions.map((tx) => {
                const isEarn = tx.type === 'earn';

                return (
                  <div key={tx.id} className="py-3.5 flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isEarn
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {isEarn ? (
                          <ArrowDownLeft className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-semibold text-[#2C2C2C]">
                          {tx.description}
                        </div>
                        <div className="text-[11px] text-[#2C2C2C]/60 flex items-center gap-2 mt-0.5">
                          <span>{tx.date}</span>
                          {tx.bookingCode && (
                            <>
                              <span>·</span>
                              <span className="font-mono text-[#6A1B1A]">{tx.bookingCode}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`font-mono font-bold text-sm tabular-nums ${
                          isEarn ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {isEarn ? `+${tx.points}` : tx.points}
                      </div>
                      <span className="text-[10px] text-[#2C2C2C]/50 uppercase font-semibold">
                        Hoàn thành
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Notifications & Announcements (5 cols) */}
          <div className="lg:col-span-5 bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-md">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8DDD3]">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#6A1B1A]" />
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  Thông Báo
                </h3>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] text-[#521312] text-xs font-bold">
                    {unreadCount} mới
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={onMarkAllNotificationsRead}
                  className="text-xs font-semibold text-[#6A1B1A] hover:text-[#832423] cursor-pointer flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Đọc tất cả</span>
                </button>
              )}
            </div>

            <div className="space-y-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => onMarkNotificationRead(notif.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    notif.isRead
                      ? 'bg-[#FAF8F5]/60 border-[#E8DDD3] opacity-75'
                      : 'bg-white border-[#D4AF37] shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className={`text-xs font-bold ${notif.isRead ? 'text-[#2C2C2C]' : 'text-[#6A1B1A]'}`}>
                      {notif.title}
                    </h4>
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37] shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-xs text-[#2C2C2C]/75 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="text-[10px] text-[#2C2C2C]/50 mt-2 font-mono">
                    {notif.date}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
