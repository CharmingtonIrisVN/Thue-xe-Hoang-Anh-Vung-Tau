import React, { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  Coins,
  CreditCard,
  Clock,
  ArrowRight,
  Calendar,
  Wrench,
  FileSpreadsheet,
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import type { RentalBooking, Vehicle } from '../../types/rental';
import type { UserProfile } from '../LoginModal';
import type { VehicleMaintenanceItem } from '../../utils/customerApi';

interface OverviewProps {
  user: UserProfile;
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  maintenanceItems: VehicleMaintenanceItem[];
  kpis: {
    activeCount: number;
    completedCount: number;
    pointsBalance: number;
    totalPaidVnd: number;
  };
  monthlySpending: { month: string; amount: number }[];
  serverOffsetMs: number;
  onSelectPage: (page: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8, subFocus?: string) => void;
}

function formatCountdown(targetMs: number, nowMs: number) {
  const diff = targetMs - nowMs;
  const isOverdue = diff < 0;
  const absSec = Math.floor(Math.abs(diff) / 1000);
  const h = Math.floor(absSec / 3600);
  const m = Math.floor((absSec % 3600) / 60);
  const s = absSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    isOverdue,
    text: `${isOverdue ? '+' : ''}${pad(h)}:${pad(m)}:${pad(s)}`
  };
}

export const CustomerDashboardOverview: React.FC<OverviewProps> = ({
  user,
  bookings,
  vehicles,
  maintenanceItems,
  kpis,
  monthlySpending,
  serverOffsetMs,
  onSelectPage
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);

  useEffect(() => {
    const id = window.setInterval(() => {
      setNowMs(Date.now() + serverOffsetMs);
    }, 1000);
    return () => window.clearInterval(id);
  }, [serverOffsetMs]);

  const activeBookings = bookings.filter((b) =>
    ['active', 'overdue', 'waiting_handover', 'return_requested', 'pending_confirmation'].includes(
      b.rentalStatus
    )
  );
  const primaryActive = activeBookings[0];
  const activeVehicle = primaryActive
    ? vehicles.find((v) => v.id === primaryActive.vehicleId)
    : undefined;

  const endMs = primaryActive
    ? primaryActive.endTimestamp ||
      new Date(`${primaryActive.endDate}T${primaryActive.endTime || '18:00'}:00`).getTime()
    : 0;
  const timer = primaryActive ? formatCountdown(endMs, nowMs) : null;

  const maxSpend = Math.max(...monthlySpending.map((m) => m.amount), 100000);

  const dueMaintenance = maintenanceItems.filter(
    (m) => m.isCustomerRentedVehicle && m.alertLevel !== 'safe'
  );

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#521312] via-[#6A1B1A] to-[#420C0E] border border-[#D4AF37]/60 p-5 sm:p-6 text-white shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#F4E8C1]">
              Xin chào quý khách · Thành viên hạng {user.tier}
            </div>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white">
              {user.name}
            </h2>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
              Toàn bộ thông số dưới đây thuộc riêng tài khoản của bạn. Theo dõi chuyến đi, lịch sử giao dịch GPAY và tình trạng xe đã đặt.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectPage(2)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow cursor-pointer whitespace-nowrap min-h-[44px]"
            >
              Đặt thuê xe ngay
            </button>
            <button
              type="button"
              onClick={() => onSelectPage(4, 'excel')}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-[#D4AF37]/50 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap min-h-[44px]"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
              <span>Xuất Excel</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Customer-Only KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-semibold uppercase tracking-wider">Đơn đang thuê</span>
            <Bike className="w-4 h-4 text-[#6A1B1A]" />
          </div>
          <div className="mt-2 text-2xl font-serif font-bold text-[#6A1B1A] tabular-nums notranslate">
            {kpis.activeCount}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            {kpis.activeCount > 0 ? 'Đang đồng bộ thời gian thực' : 'Hiện chưa có xe đang chạy'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-semibold uppercase tracking-wider">Chuyến hoàn thành</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-serif font-bold text-emerald-700 tabular-nums notranslate">
            {kpis.completedCount}
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Đã hoàn cọc & đối soát</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-semibold uppercase tracking-wider">Điểm ví khả dụng</span>
            <Coins className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="mt-2 text-2xl font-serif font-bold text-[#B8860B] tabular-nums notranslate">
            {kpis.pointsBalance.toLocaleString('vi-VN')} đ
          </div>
          <div className="text-[11px] text-gray-500 mt-1">
            Quy đổi trực tiếp 1 điểm = 1.000đ
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span className="font-semibold uppercase tracking-wider">Tổng đã thanh toán</span>
            <CreditCard className="w-4 h-4 text-[#6A1B1A]" />
          </div>
          <div className="mt-2 text-2xl font-serif font-bold text-[#2C2C2C] tabular-nums notranslate">
            {kpis.totalPaidVnd.toLocaleString('vi-VN')}đ
          </div>
          <div className="text-[11px] text-gray-500 mt-1">Tổng chi tiêu thuê xe cá nhân</div>
        </div>
      </div>

      {/* Active Rental Card OR Clean Empty State */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-[#D4AF37]/60 p-8 sm:p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF8F5] border border-[#D4AF37] text-[#6A1B1A] flex items-center justify-center mx-auto">
            <Bike className="w-7 h-7" />
          </div>
          <h3 className="font-serif font-bold text-xl text-[#6A1B1A]">
            Bạn chưa có chuyến thuê xe nào
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
            Tài khoản mới chưa phát sinh đơn hàng. Chọn dòng xe máy hoặc xe điện phù hợp để trải nghiệm dịch vụ giao xe tận nơi chỉ sau 10 phút tại Vũng Tàu.
          </p>
          <button
            type="button"
            onClick={() => onSelectPage(2)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6A1B1A] hover:bg-[#521312] text-[#F6DD86] text-xs font-serif font-bold uppercase tracking-wider shadow cursor-pointer min-h-[44px]"
          >
            <span>Đặt thuê xe ngay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Active Vehicle Card (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8DDD3] p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E8DDD3]">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#6A1B1A]" />
                <h3 className="font-serif font-bold text-base text-[#6A1B1A]">
                  {primaryActive ? 'Phương tiện đang thuê' : 'Trạng thái thuê xe hiện tại'}
                </h3>
              </div>
              {primaryActive && (
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#6A1B1A]/10 text-[#6A1B1A] notranslate">
                  {primaryActive.bookingCode}
                </span>
              )}
            </div>

            {primaryActive && timer ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl p-4">
                  <div className="space-y-1">
                    <div className="font-serif font-bold text-base text-[#2C2C2C]">
                      {primaryActive.vehicleName}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                      <span>Biển số:</span>
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-white border border-[#D4AF37]/50 text-[#6A1B1A] notranslate">
                        {primaryActive.plateNumber || activeVehicle?.plateNumber || '72C1'}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        primaryActive.paymentStatus === 'paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {primaryActive.paymentStatus === 'paid' ? 'Đã thanh toán' : 'Chờ thanh toán'}
                      </span>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-[11px] uppercase tracking-wider text-gray-500">
                      {timer.isOverdue ? 'Đã quá hạn trả xe' : 'Thời gian còn lại'}
                    </div>
                    <div className={`font-mono text-2xl font-extrabold tabular-nums notranslate ${
                      timer.isOverdue ? 'text-red-600' : 'text-[#6A1B1A]'
                    }`}>
                      {timer.text}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-[#E8DDD3]">
                    <span className="text-gray-500 block text-[11px]">Nhận xe</span>
                    <strong className="text-[#2C2C2C] notranslate">
                      {primaryActive.startTime} · {primaryActive.startDate}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E8DDD3]">
                    <span className="text-gray-500 block text-[11px]">Hạn trả xe</span>
                    <strong className="text-[#6A1B1A] notranslate">
                      {primaryActive.endTime} · {primaryActive.endDate}
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl border border-[#E8DDD3] col-span-2 sm:col-span-1">
                    <span className="text-gray-500 block text-[11px]">Tổng tiền thuê</span>
                    <strong className="text-[#2C2C2C] tabular-nums notranslate">
                      {primaryActive.totalAmount.toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectPage(3)}
                    className="px-4 py-2 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer min-h-[44px]"
                  >
                    Mở bộ đếm thời gian chi tiết
                  </button>
                  {primaryActive.paymentStatus !== 'paid' && (
                    <button
                      type="button"
                      onClick={() => onSelectPage(5, primaryActive.id)}
                      className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#521312] text-xs font-bold hover:brightness-95 cursor-pointer min-h-[44px]"
                    >
                      Thanh toán GPAY ngay
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <p className="text-xs sm:text-sm text-gray-600">
                  Hiện tại bạn không có xe nào đang chạy. Bạn có thể xem lại các chuyến đã hoàn thành hoặc đặt chuyến mới.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectPage(2)}
                  className="px-4 py-2 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer min-h-[44px]"
                >
                  Đặt chuyến thuê mới
                </button>
              </div>
            )}
          </div>

          {/* Personal Spending Chart (5 cols) */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8DDD3] p-5 shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
              <h3 className="font-serif font-bold text-base text-[#6A1B1A]">
                Chi tiêu thuê xe theo tháng
              </h3>
              <span className="text-[11px] text-gray-500">Chỉ tính đơn của bạn</span>
            </div>

            {monthlySpending.length === 0 ? (
              <div className="py-8 text-center text-xs text-gray-500">
                Chưa có dữ liệu chi tiêu phát sinh.
              </div>
            ) : (
              <div className="space-y-3">
                {monthlySpending.map((item) => {
                  const pct = Math.max(8, Math.round((item.amount / maxSpend) * 100));
                  return (
                    <div key={item.month} className="space-y-1 text-xs">
                      <div className="flex justify-between font-medium">
                        <span className="font-mono text-gray-600 notranslate">{item.month}</span>
                        <span className="font-bold text-[#6A1B1A] tabular-nums notranslate">
                          {item.amount.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#FAF8F5] border border-[#E8DDD3] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#6A1B1A] to-[#D4AF37]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-[#E8DDD3] grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => onSelectPage(7)}
                className="p-2.5 rounded-xl bg-[#FAF8F5] hover:border-[#D4AF37] border border-[#E8DDD3] text-left cursor-pointer flex items-center gap-2 min-h-[44px]"
              >
                <Wrench className="w-4 h-4 text-[#6A1B1A] shrink-0" />
                <span className="font-semibold text-[#2C2C2C]">Kiểm tra nhớt xe</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectPage(6)}
                className="p-2.5 rounded-xl bg-[#FAF8F5] hover:border-[#D4AF37] border border-[#E8DDD3] text-left cursor-pointer flex items-center gap-2 min-h-[44px]"
              >
                <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="font-semibold text-[#2C2C2C]">Xem bảng giá</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Maintenance Warning Notice if customer's vehicle is due soon */}
      {dueMaintenance.length > 0 && (
        <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-900">
                Thông báo kiểm tra bảo dưỡng định kỳ trên xe bạn đã/đang thuê
              </div>
              <div className="text-amber-800 mt-0.5">
                {dueMaintenance[0].name} (<span className="font-mono notranslate">{dueMaintenance[0].plateNumber}</span>) còn khoảng{' '}
                <strong className="notranslate">{Math.max(0, dueMaintenance[0].remainingKm)} km</strong> trước mốc thay nhớt tiếp theo.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectPage(7)}
            className="px-3.5 py-2 rounded-xl bg-amber-900 text-white font-semibold shrink-0 cursor-pointer min-h-[44px]"
          >
            Xem dữ liệu kỹ thuật
          </button>
        </div>
      )}

      {/* Recent Rentals List */}
      {bookings.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#6A1B1A]" />
              <h3 className="font-serif font-bold text-base text-[#6A1B1A]">
                Chuyến thuê gần đây
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectPage(4)}
              className="text-xs font-semibold text-[#6A1B1A] hover:underline cursor-pointer"
            >
              Xem toàn bộ & Xuất Excel →
            </button>
          </div>

          <div className="divide-y divide-[#E8DDD3]">
            {bookings.slice(0, 4).map((b) => (
              <div
                key={b.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono font-bold text-[#6A1B1A] notranslate">
                      {b.bookingCode}
                    </span>
                    <span className="font-semibold text-[#2C2C2C]">{b.vehicleName}</span>
                    {b.plateNumber && (
                      <span className="font-mono text-[11px] bg-[#FAF8F5] px-1.5 py-0.5 rounded border border-[#E8DDD3] notranslate">
                        {b.plateNumber}
                      </span>
                    )}
                  </div>
                  <div className="text-gray-500 notranslate">
                    {b.startTime} {b.startDate} → {b.endTime} {b.endDate}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#2C2C2C] tabular-nums notranslate">
                    {b.totalAmount.toLocaleString('vi-VN')}đ
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      b.rentalStatus === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.rentalStatus === 'cancelled'
                        ? 'bg-gray-100 text-gray-600'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {b.rentalStatus === 'completed'
                      ? 'Hoàn thành'
                      : b.rentalStatus === 'active'
                      ? 'Đang thuê'
                      : b.rentalStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
