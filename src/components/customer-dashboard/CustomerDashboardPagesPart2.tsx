import React, { useState, useMemo } from 'react';
import {
  Coins,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Wrench,
  Zap,
  User,
  Lock,
  Bell,
  LifeBuoy,
  LogOut,
  Bike,
  RefreshCw,
  Info
} from 'lucide-react';
import type {
  RentalBooking,
  WalletTransaction,
  AppNotification,
  SupportTicket,
  Vehicle,
  GpayTransaction
} from '../../types/rental';
import type { UserProfile } from '../LoginModal';
import { INITIAL_TOPUP_PACKAGES } from '../../data/initialData';
import {
  apiCreateGpayTransaction,
  apiSimulateGpayOutcome,
  apiUpdateCustomerProfile,
  apiChangePassword,
  apiCreateCustomerTicket,
  apiMarkNotificationRead,
  VehicleMaintenanceItem
} from '../../utils/customerApi';

/* ============================================================================
   PAGE 5: VÍ ĐIỂM & THANH TOÁN GPAY
   ============================================================================ */
interface GpayWalletProps {
  token: string;
  user: UserProfile;
  bookings: RentalBooking[];
  transactions: WalletTransaction[];
  gpayMode: 'sandbox' | 'live';
  focusedBookingId?: string;
  pointValueVnd: number;
  onSyncAfterPayment: (payload: {
    booking?: RentalBooking;
    user?: UserProfile;
  }) => void;
  onRefreshOverview: () => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CustomerGpayWalletView: React.FC<GpayWalletProps> = ({
  token,
  user,
  bookings,
  transactions,
  gpayMode,
  focusedBookingId,
  pointValueVnd,
  onSyncAfterPayment,
  onRefreshOverview,
  onToast
}) => {
  const payableBookings = bookings.filter((b) => b.rentalStatus !== 'cancelled');
  const [selectedBookingId, setSelectedBookingId] = useState<string>(
    focusedBookingId ||
      payableBookings.find((b) => b.paymentStatus !== 'paid')?.id ||
      payableBookings[0]?.id ||
      ''
  );
  const [activeGpayTx, setActiveGpayTx] = useState<GpayTransaction | null>(() => {
    const b = payableBookings.find((item) => item.id === (focusedBookingId || selectedBookingId));
    return b?.gpayTransaction || null;
  });
  const [busy, setBusy] = useState(false);

  const selectedBooking = payableBookings.find((b) => b.id === selectedBookingId) || null;
  const displayedTx = selectedBooking?.gpayTransaction || activeGpayTx;

  const handleSelectBooking = (id: string) => {
    setSelectedBookingId(id);
    const b = payableBookings.find((item) => item.id === id);
    setActiveGpayTx(b?.gpayTransaction || null);
  };

  const handleCreateGpayOrder = async () => {
    if (!selectedBooking) return;
    setBusy(true);
    try {
      const idemKey = `gpay-${selectedBooking.id}-${selectedBooking.remainingAmount ?? selectedBooking.totalAmount}`;
      const res = await apiCreateGpayTransaction(token, {
        bookingId: selectedBooking.id,
        method: 'GPAY VietQR / E-Wallet',
        idempotencyKey: idemKey
      });
      setActiveGpayTx(res.transaction);
      onRefreshOverview();
      onToast(
        'Đã khởi tạo giao dịch GPAY',
        `Mã giao dịch ${res.transaction.txId} ở chế độ ${
          res.gpayMode === 'sandbox' ? 'Sandbox' : 'Live'
        }.`,
        'info'
      );
    } catch (err) {
      onToast(
        'Không thể tạo giao dịch GPAY',
        err instanceof Error ? err.message : 'Vui lòng thử lại.',
        'warning'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCreateGpayTopup = async (amountVnd: number) => {
    setBusy(true);
    try {
      const idemKey = `topup-${user.id}-${amountVnd}-${Math.floor(Date.now() / 10000)}`;
      const res = await apiCreateGpayTransaction(token, {
        topupAmount: amountVnd,
        method: 'GPAY Topup',
        idempotencyKey: idemKey
      });
      setActiveGpayTx(res.transaction);
      onToast(
        'Đã tạo lệnh nạp GPAY',
        `Chọn trạng thái đối soát Sandbox bên dưới cho mã ${res.transaction.txId}.`,
        'info'
      );
    } catch (err) {
      onToast('Lỗi tạo lệnh nạp', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusy(false);
    }
  };

  const handleSandboxOutcome = async (status: 'paid' | 'processing' | 'failed') => {
    if (!displayedTx) return;
    setBusy(true);
    try {
      const res = await apiSimulateGpayOutcome(token, displayedTx.txId, status);
      setActiveGpayTx(res.transaction);
      onSyncAfterPayment({ booking: res.booking, user: res.user });
      onRefreshOverview();
      onToast(
        status === 'paid'
          ? 'Thanh toán GPAY thành công'
          : status === 'processing'
          ? 'Giao dịch đang xử lý'
          : 'Giao dịch GPAY thất bại',
        res.idempotentAlreadyPaid
          ? 'Giao dịch này đã được thanh toán trước đó (đã khóa chống cộng trùng).'
          : `Mã ${res.transaction.txId} đã cập nhật trạng thái từ máy chủ.`,
        status === 'paid' ? 'success' : status === 'failed' ? 'warning' : 'info'
      );
    } catch (err) {
      onToast(
        'Lỗi cập nhật trạng thái GPAY',
        err instanceof Error ? err.message : 'Thử lại sau.',
        'warning'
      );
    } finally {
      setBusy(false);
    }
  };

  const renderStatusBadge = (st?: string) => {
    if (st === 'paid') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          Đã thanh toán
        </span>
      );
    }
    if (st === 'processing') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
          Đang xử lý
        </span>
      );
    }
    if (st === 'failed') {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-800">
          Thất bại
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700">
        Chưa thanh toán
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Honest Sandbox/Live Banner */}
      <div
        className={`rounded-2xl p-4 border text-xs flex items-start gap-3 ${
          gpayMode === 'sandbox'
            ? 'bg-amber-50 border-amber-300 text-amber-900'
            : 'bg-emerald-50 border-emerald-300 text-emerald-900'
        }`}
      >
        <Info className="w-5 h-5 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold">
            {gpayMode === 'sandbox'
              ? 'Cổng thanh toán GPAY — Chế độ Demo / Sandbox (Chưa gắn Merchant Live)'
              : 'Cổng thanh toán GPAY — Kết nối Merchant Live'}
          </div>
          <p className="mt-0.5 leading-relaxed">
            {gpayMode === 'sandbox'
              ? 'Vì chưa cấu hình GPAY_MERCHANT_ID và GPAY_API_KEY trong biến môi trường, giao dịch chạy ở chế độ Sandbox mô phỏng an toàn có khóa chống trùng lặp (Idempotency) và xác thực phía máy chủ. Hệ thống tuyệt đối không thu thập số thẻ tín dụng trực tiếp.'
              : 'Giao dịch được ký xác thực HMAC từ máy chủ và cập nhật qua GPAY Webhook chính thức.'}
          </p>
        </div>
      </div>

      {/* Wallet Summary + GPAY Order Checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance Card */}
        <div className="lg:col-span-5 bg-[#521312] text-white rounded-2xl border-2 border-[#D4AF37] p-6 shadow-md flex flex-col justify-between space-y-5">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-[#D4AF37] font-bold">
              Ví điểm thành viên của bạn
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-serif font-bold text-3xl sm:text-4xl text-[#F6DD86] tabular-nums notranslate">
                {user.points.toLocaleString('vi-VN')}
              </span>
              <span className="text-xs text-white/80">điểm khả dụng</span>
            </div>
            <p className="text-xs text-white/75 mt-1 notranslate">
              Giá trị quy đổi: {(user.points * pointValueVnd).toLocaleString('vi-VN')} VNĐ
            </p>
          </div>

          <div className="space-y-2 pt-3 border-t border-white/15">
            <div className="text-xs font-bold text-[#F4E8C1] uppercase">
              Nạp điểm nhanh qua GPAY ({gpayMode === 'sandbox' ? 'Sandbox' : 'Live'})
            </div>
            <div className="grid grid-cols-3 gap-2">
              {INITIAL_TOPUP_PACKAGES.slice(0, 3).map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  disabled={busy}
                  onClick={() => handleCreateGpayTopup(pkg.amount)}
                  className="p-2.5 rounded-xl bg-white/10 hover:bg-[#D4AF37] hover:text-[#521312] border border-[#D4AF37]/40 text-center transition-colors cursor-pointer min-h-[44px]"
                >
                  <div className="font-bold text-xs tabular-nums notranslate">
                    {(pkg.amount / 1000).toLocaleString('vi-VN')}k
                  </div>
                  <div className="text-[10px] opacity-80 notranslate">+{pkg.totalPoints}đ</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Itemized GPAY Checkout Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E8DDD3]">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#6A1B1A]" />
              <h3 className="font-serif font-bold text-lg text-[#6A1B1A]">
                Thanh toán đơn thuê qua GPAY
              </h3>
            </div>
            {payableBookings.length > 0 && (
              <select
                value={selectedBookingId}
                onChange={(e) => handleSelectBooking(e.target.value)}
                className="rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold"
              >
                {payableBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.bookingCode} — {b.vehicleName}
                  </option>
                ))}
              </select>
            )}
          </div>

          {!selectedBooking && !displayedTx ? (
            <div className="py-8 text-center text-xs text-gray-500">
              Chưa có đơn thuê nào cần thanh toán. Bạn có thể tạo đơn mới hoặc chọn gói nạp điểm GPAY bên trái.
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {selectedBooking && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                  <div>
                    <span className="text-gray-500 block">Mã đơn hàng:</span>
                    <strong className="font-mono text-[#6A1B1A] notranslate">
                      {selectedBooking.bookingCode}
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Phương tiện & Thời lượng:</span>
                    <strong>
                      {selectedBooking.vehicleName} (<span className="notranslate">{selectedBooking.totalDays} ngày</span>)
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Tiền thuê:</span>
                    <strong className="tabular-nums notranslate">
                      {Math.max(0, selectedBooking.subtotal - selectedBooking.discountAmount).toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Tiền cọc (tại điểm nhận):</span>
                    <strong className="tabular-nums notranslate">
                      {selectedBooking.depositAmount.toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Phụ phí giao nhận:</span>
                    <strong className="tabular-nums notranslate">
                      {(selectedBooking.surchargeAmount || 0).toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Tổng tiền thuê phải trả:</span>
                    <strong className="text-sm text-[#6A1B1A] tabular-nums notranslate">
                      {selectedBooking.totalAmount.toLocaleString('vi-VN')}đ
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Phương thức thanh toán:</span>
                    <strong>{displayedTx?.method || 'Cổng GPAY'}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Trạng thái thanh toán:</span>
                    <div className="mt-0.5">
                      {renderStatusBadge(
                        displayedTx?.status ||
                          (selectedBooking.paymentStatus === 'paid' ? 'paid' : 'unpaid')
                      )}
                    </div>
                  </div>
                </div>
              )}

              {displayedTx && (
                <div className="p-4 rounded-xl border border-[#D4AF37]/60 bg-[#FFFDF9] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-gray-500">Mã giao dịch GPAY: </span>
                      <strong className="font-mono text-[#6A1B1A] notranslate">
                        {displayedTx.txId}
                      </strong>
                    </div>
                    {renderStatusBadge(displayedTx.status)}
                  </div>
                  <div className="text-[11px] text-gray-600">
                    Số tiền giao dịch:{' '}
                    <strong className="notranslate">
                      {displayedTx.amount.toLocaleString('vi-VN')}đ
                    </strong>{' '}
                    · Chế độ: <strong>{displayedTx.mode === 'sandbox' ? 'Sandbox' : 'Live'}</strong>
                  </div>

                  {gpayMode === 'sandbox' && displayedTx.status !== 'paid' && (
                    <div className="pt-2 border-t border-[#E8DDD3] space-y-2">
                      <div className="text-[11px] font-semibold text-amber-900">
                        Kiểm thử đối soát GPAY Sandbox (xác thực tại máy chủ):
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSandboxOutcome('paid')}
                          className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold cursor-pointer min-h-[40px]"
                        >
                          Mô phỏng Thanh toán Thành công
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSandboxOutcome('processing')}
                          className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer min-h-[40px]"
                        >
                          Đặt trạng thái Đang xử lý
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleSandboxOutcome('failed')}
                          className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white font-semibold cursor-pointer min-h-[40px]"
                        >
                          Mô phỏng Thất bại
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {selectedBooking &&
                selectedBooking.paymentStatus !== 'paid' &&
                (!displayedTx || displayedTx.orderCode !== selectedBooking.bookingCode) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCreateGpayOrder}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow cursor-pointer min-h-[44px]"
                  >
                    {busy ? 'Đang tạo mã GPAY...' : 'Tạo giao dịch thanh toán GPAY cho đơn này'}
                  </button>
                )}
            </div>
          )}
        </div>
      </div>

      {/* Transaction History */}
      <div className="bg-white rounded-2xl border border-[#E8DDD3] p-5 shadow-xs space-y-3">
        <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
          Lịch sử giao dịch ví & GPAY của tài khoản
        </h3>
        {transactions.length === 0 ? (
          <p className="text-xs text-gray-500 py-4 text-center">
            Chưa có giao dịch ví hoặc thanh toán GPAY nào.
          </p>
        ) : (
          <div className="divide-y divide-[#E8DDD3] text-xs">
            {transactions.map((tx) => (
              <div key={tx.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#2C2C2C]">{tx.description}</div>
                  <div className="text-[11px] text-gray-500 font-mono notranslate">
                    {tx.id} · {tx.date} {tx.bookingCode ? `· Đơn ${tx.bookingCode}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold tabular-nums text-[#6A1B1A] notranslate">
                    {tx.amountMoney
                      ? `${tx.amountMoney.toLocaleString('vi-VN')}đ`
                      : `${tx.points >= 0 ? `+${tx.points}` : tx.points} điểm`}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E8DDD3] text-[11px] font-semibold">
                    {tx.status === 'completed'
                      ? 'Thành công'
                      : tx.status === 'pending'
                      ? 'Đang xử lý'
                      : 'Thất bại'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
   PAGE 6: BẢNG GIÁ THUÊ PHƯƠNG TIỆN
   ============================================================================ */
interface PricingProps {
  vehicles: Vehicle[];
  onChooseVehicle: (vehicleId: string) => void;
}

export const CustomerPricingTableView: React.FC<PricingProps> = ({
  vehicles,
  onChooseVehicle
}) => {
  const [period, setPeriod] = useState<'day' | 'week' | 'month' | 'holiday'>('day');
  const [cat, setCat] = useState<'all' | 'tay_ga' | 'xe_so' | 'dien' | 'loa'>('all');

  const list = useMemo(() => {
    return vehicles.filter((v) => {
      if (cat === 'all') return true;
      if (cat === 'tay_ga') return v.type === 'tay_ga';
      if (cat === 'xe_so') return v.type === 'xe_so';
      if (cat === 'dien') return v.category === 'electric_bike';
      if (cat === 'loa') return v.category === 'speaker';
      return true;
    });
  }, [vehicles, cat]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'day', label: 'Theo ngày (24h)' },
            { id: 'week', label: 'Theo tuần (7 ngày)' },
            { id: 'month', label: 'Theo tháng (30 ngày)' },
            { id: 'holiday', label: 'Dịp Lễ / Tết' }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id as typeof period)}
              className={`px-3 py-2 rounded-xl font-semibold cursor-pointer min-h-[40px] ${
                period === p.id
                  ? 'bg-[#6A1B1A] text-white'
                  : 'bg-[#FAF8F5] border border-[#E8DDD3] text-gray-700'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'tay_ga', label: 'Xe tay ga' },
            { id: 'xe_so', label: 'Xe số' },
            { id: 'dien', label: 'Xe điện' },
            { id: 'loa', label: 'Loa kéo' }
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id as typeof cat)}
              className={`px-3 py-2 rounded-xl font-semibold cursor-pointer min-h-[40px] ${
                cat === c.id
                  ? 'bg-[#D4AF37] text-[#521312]'
                  : 'bg-[#FAF8F5] border border-[#E8DDD3] text-gray-700'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((v) => {
          const price =
            period === 'day'
              ? v.pricePerDay
              : period === 'week'
              ? v.pricePerWeek
              : period === 'month'
              ? v.pricePerMonth
              : v.holidayPrice;
          return (
            <div
              key={v.id}
              className="bg-white rounded-2xl border border-[#E8DDD3] p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-base text-[#6A1B1A]">{v.name}</span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E8DDD3] notranslate">
                    {v.plateNumber}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{v.engineSpecs}</p>
                <div className="text-[11px] text-gray-500">
                  Cọc hoàn 100%: <strong className="notranslate">{v.deposit.toLocaleString('vi-VN')}đ</strong> · Tặng 2 mũ bảo hiểm & áo mưa
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#E8DDD3]">
                <div>
                  <span className="font-serif font-bold text-xl text-[#6A1B1A] tabular-nums notranslate">
                    {price.toLocaleString('vi-VN')}đ
                  </span>
                  <span className="text-xs text-gray-500">
                    /{period === 'week' ? 'tuần' : period === 'month' ? 'tháng' : 'ngày'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onChooseVehicle(v.id)}
                  className="px-4 py-2 rounded-xl bg-[#6A1B1A] hover:bg-[#521312] text-[#F6DD86] text-xs font-serif font-bold uppercase cursor-pointer min-h-[44px]"
                >
                  Chọn đặt xe
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
   PAGE 7: KIỂM TRA TÌNH TRẠNG PHƯƠNG TIỆN & DỮ LIỆU THAY NHỚT (CHỈ XEM)
   ============================================================================ */
interface MaintenanceProps {
  items: VehicleMaintenanceItem[];
  onRefresh: () => void;
}

export const CustomerMaintenanceCheckView: React.FC<MaintenanceProps> = ({
  items,
  onRefresh
}) => {
  const [filterType, setFilterType] = useState<'all' | 'mine' | 'motorbike' | 'ev'>('all');

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filterType === 'mine') return item.isCustomerRentedVehicle;
      if (filterType === 'motorbike') return item.category === 'motorbike';
      if (filterType === 'ev') return item.category === 'electric_bike';
      return true;
    });
  }, [items, filterType]);

  return (
    <div className="space-y-5">
      {/* Honest Data-Source Banner */}
      <div className="rounded-2xl bg-[#FAF8F5] border border-[#D4AF37]/60 p-4 text-xs text-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#6A1B1A] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[#6A1B1A]">Chế độ Chỉ Xem dành cho Khách Hàng:</strong>{' '}
            Số ODO và dữ liệu thay nhớt do kỹ thuật viên Hoàng Anh cập nhật thủ công tại cửa hàng (không giả lập cảm biến thời gian thực). Khách hàng không thể chỉnh sửa các chỉ số này.
          </div>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#6A1B1A] text-[#6A1B1A] font-semibold shrink-0 cursor-pointer min-h-[40px]"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Làm mới</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: 'all', label: 'Tất cả xe' },
          { id: 'mine', label: 'Xe bạn đã / đang thuê' },
          { id: 'motorbike', label: 'Xe máy xăng (Dữ liệu nhớt)' },
          { id: 'ev', label: 'Xe điện (Pin, Phanh, Lốp)' }
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterType(f.id as typeof filterType)}
            className={`px-3.5 py-2 rounded-xl font-semibold cursor-pointer min-h-[40px] ${
              filterType === f.id
                ? 'bg-[#6A1B1A] text-white'
                : 'bg-white border border-[#E8DDD3] text-gray-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-8 text-center text-xs text-gray-500">
          Chưa có phương tiện phù hợp trong mục lọc này.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const isEv = item.category === 'electric_bike';
            const progressPct = isEv
              ? item.evCheckData?.batteryHealthPercent ?? 95
              : Math.min(100, Math.round((item.usedKm / item.oilChangeIntervalKm) * 100));

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-4 shadow-xs text-xs"
              >
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#E8DDD3]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isEv ? (
                        <Zap className="w-4 h-4 text-emerald-700 shrink-0" />
                      ) : (
                        <Bike className="w-4 h-4 text-[#6A1B1A] shrink-0" />
                      )}
                      <span className="font-serif font-bold text-base text-[#2C2C2C]">
                        {item.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E8DDD3] text-[#6A1B1A] notranslate">
                        {item.plateNumber}
                      </span>
                      {item.isCustomerRentedVehicle && (
                        <span className="px-2 py-0.5 rounded bg-[#D4AF37]/25 text-[#521312] font-bold text-[10px]">
                          Xe trong đơn của bạn
                        </span>
                      )}
                    </div>
                  </div>

                  {!isEv ? (
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                        item.alertLevel === 'overdue'
                          ? 'bg-red-100 text-red-700'
                          : item.alertLevel === 'due_soon'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {item.alertLevel === 'overdue'
                        ? 'Cần thay nhớt ngay'
                        : item.alertLevel === 'due_soon'
                        ? 'Sắp tới hạn thay nhớt'
                        : 'Đạt ngưỡng bảo dưỡng'}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      Xe điện (Không dùng nhớt)
                    </span>
                  )}
                </div>

                {!isEv ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">Ngày thay nhớt gần nhất</span>
                        <strong className="notranslate">{item.lastOilChangeDate || 'Đã kiểm tra'}</strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">ODO lúc thay nhớt</span>
                        <strong className="tabular-nums notranslate">
                          {item.lastOilChangeKm.toLocaleString('vi-VN')} km
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">ODO ghi nhận mới nhất</span>
                        <strong className="tabular-nums text-[#6A1B1A] notranslate">
                          {item.currentKm.toLocaleString('vi-VN')} km
                        </strong>
                        <span className="block text-[10px] text-gray-500 notranslate">
                          Lúc: {item.odoUpdatedAt}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">Định mức dòng xe</span>
                        <strong className="tabular-nums notranslate">
                          {item.oilChangeIntervalKm.toLocaleString('vi-VN')} km
                        </strong>
                        <span className="block text-[10px] text-gray-500 notranslate">
                          Mốc kế tiếp: {item.nextOilChangeKm?.toLocaleString('vi-VN')} km
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between font-medium">
                        <span>
                          Đã chạy sau thay nhớt:{' '}
                          <strong className="notranslate">{item.usedKm.toLocaleString('vi-VN')} km</strong>
                        </span>
                        <span className={item.remainingKm <= 250 ? 'text-amber-700 font-bold' : 'text-emerald-700 font-bold'}>
                          Còn lại: <span className="notranslate">{Math.max(0, item.remainingKm).toLocaleString('vi-VN')} km</span>
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#FAF8F5] border border-[#E8DDD3] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.alertLevel === 'overdue'
                              ? 'bg-red-600'
                              : item.alertLevel === 'due_soon'
                              ? 'bg-amber-500'
                              : 'bg-emerald-600'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">Tình trạng Pin</span>
                        <strong className="text-emerald-700 notranslate">
                          {item.evCheckData?.batteryHealthPercent ?? 95}% Sức khỏe pin
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                        <span className="text-gray-500 block">ODO / Lần kiểm tra</span>
                        <strong className="notranslate">
                          {item.currentKm.toLocaleString('vi-VN')} km
                        </strong>
                        <span className="block text-[10px] text-gray-500 notranslate">
                          {item.evCheckData?.lastInspectedAt || item.odoUpdatedAt}
                        </span>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                      <div><strong>Phanh:</strong> {item.evCheckData?.brakeStatus}</div>
                      <div><strong>Lốp xe:</strong> {item.evCheckData?.tireStatus}</div>
                      <div><strong>Hệ thống điện:</strong> {item.evCheckData?.electricalStatus}</div>
                    </div>
                  </div>
                )}

                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-[11px] text-gray-600">
                  <strong>Nguồn cập nhật:</strong> {item.dataSource}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   PAGE 8: THÔNG TIN CÁ NHÂN, THÔNG BÁO, HỖ TRỢ & BẢO MẬT TÀI KHOẢN
   ============================================================================ */
interface SettingsProfileProps {
  token: string;
  user: UserProfile;
  notifications: AppNotification[];
  tickets: SupportTicket[];
  initialSubTab?: 'profile' | 'notifications' | 'support' | 'security';
  onUserUpdated: (user: UserProfile, newToken?: string) => void;
  onRefreshOverview: () => void;
  onLogout: () => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CustomerSettingsProfileView: React.FC<SettingsProfileProps> = ({
  token,
  user,
  notifications,
  tickets,
  initialSubTab = 'profile',
  onUserUpdated,
  onRefreshOverview,
  onLogout,
  onToast
}) => {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [idCard, setIdCard] = useState(user.idCard || '');
  const [reminderEnabled, setReminderEnabled] = useState(user.reminderEnabled !== false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ticketTitle, setTicketTitle] = useState('');
  const [ticketContent, setTicketContent] = useState('');
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicket['category']>('other');
  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiUpdateCustomerProfile(token, {
        name,
        phone,
        idCard,
        reminderEnabled
      });
      onUserUpdated(res.user);
      onToast('Cập nhật hồ sơ thành công', 'Thông tin cá nhân đã được lưu trên máy chủ.', 'success');
    } catch (err) {
      onToast('Lỗi cập nhật', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusy(false);
    }
  };

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onToast('Mật khẩu chưa đạt chuẩn', 'Cần tối thiểu 6 ký tự.', 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('Xác nhận chưa khớp', 'Mật khẩu mới và nhập lại không trùng khớp.', 'warning');
      return;
    }
    setBusy(true);
    try {
      const res = await apiChangePassword(token, { currentPassword, newPassword });
      onUserUpdated(res.user, res.token);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('Đổi mật khẩu thành công', res.message, 'success');
    } catch (err) {
      onToast('Không thể đổi mật khẩu', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusy(false);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiCreateCustomerTicket(token, {
        title: ticketTitle,
        content: ticketContent,
        category: ticketCategory
      });
      setTicketTitle('');
      setTicketContent('');
      onRefreshOverview();
      onToast('Đã gửi yêu cầu hỗ trợ', 'Bộ phận CSKH Hoàng Anh đã tiếp nhận.', 'success');
    } catch (err) {
      onToast('Lỗi gửi hỗ trợ', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 text-xs">
        {[
          { id: 'profile', label: 'Thông tin cá nhân', icon: User },
          { id: 'notifications', label: `Thông báo (${notifications.filter((n) => !n.isRead).length})`, icon: Bell },
          { id: 'support', label: 'Hỗ trợ & Khiếu nại', icon: LifeBuoy },
          { id: 'security', label: 'Bảo mật & Đổi mật khẩu', icon: Lock }
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl font-semibold cursor-pointer min-h-[42px] ${
                subTab === t.id
                  ? 'bg-[#6A1B1A] text-white'
                  : 'bg-white border border-[#E8DDD3] text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 space-y-4 text-xs shadow-xs"
        >
          <h3 className="font-serif font-bold text-lg text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
            Hồ sơ thành viên
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Họ và tên</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Số điện thoại</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Email tài khoản</label>
              <input
                type="email"
                value={user.email || ''}
                disabled
                className="w-full rounded-xl border border-[#E8DDD3] bg-gray-100 text-gray-500 px-3 py-2.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Số CCCD / Hộ chiếu</label>
              <input
                type="text"
                value={idCard}
                onChange={(e) => setIdCard(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] cursor-pointer">
            <input
              type="checkbox"
              checked={reminderEnabled}
              onChange={(e) => setReminderEnabled(e.target.checked)}
            />
            <span>Nhận thông báo nhắc lịch trả xe trước 2 giờ kết thúc hợp đồng</span>
          </label>

          <button
            type="submit"
            disabled={busy}
            className="px-5 py-2.5 rounded-xl bg-[#6A1B1A] text-[#F6DD86] font-serif font-bold text-xs uppercase cursor-pointer min-h-[44px]"
          >
            {busy ? 'Đang lưu...' : 'Lưu thông tin cá nhân'}
          </button>
        </form>
      )}

      {subTab === 'notifications' && (
        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-3 text-xs shadow-xs">
          <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
            Thông báo tài khoản
          </h3>
          {notifications.length === 0 ? (
            <p className="text-gray-500 py-6 text-center">Không có thông báo mới.</p>
          ) : (
            <div className="divide-y divide-[#E8DDD3]">
              {notifications.map((n) => (
                <div key={n.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-[#2C2C2C] flex items-center gap-2">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />}
                      <span>{n.title}</span>
                    </div>
                    <p className="text-gray-600 mt-0.5">{n.message}</p>
                    <span className="text-[11px] text-gray-400">{n.date}</span>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiMarkNotificationRead(token, n.id);
                        onRefreshOverview();
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#E8DDD3] hover:border-[#D4AF37] text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'support' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <form
            onSubmit={handleCreateTicket}
            className="lg:col-span-6 bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-3 shadow-xs"
          >
            <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
              Gửi yêu cầu hỗ trợ / khiếu nại
            </h3>
            <select
              value={ticketCategory}
              onChange={(e) => setTicketCategory(e.target.value as SupportTicket['category'])}
              className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
            >
              <option value="delivery">Giao nhận xe tận nơi</option>
              <option value="vehicle_issue">Tình trạng kỹ thuật xe</option>
              <option value="payment">Thanh toán GPAY / Ví điểm</option>
              <option value="deposit_refund">Hoàn tiền cọc</option>
              <option value="other">Yêu cầu khác</option>
            </select>
            <input
              type="text"
              value={ticketTitle}
              onChange={(e) => setTicketTitle(e.target.value)}
              placeholder="Tiêu đề yêu cầu..."
              className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
              required
            />
            <textarea
              rows={3}
              value={ticketContent}
              onChange={(e) => setTicketContent(e.target.value)}
              placeholder="Mô tả chi tiết nội dung cần Hoàng Anh hỗ trợ..."
              className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
              required
            />
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2.5 rounded-xl bg-[#6A1B1A] text-[#F6DD86] font-serif font-bold uppercase cursor-pointer min-h-[44px]"
            >
              Gửi yêu cầu hỗ trợ
            </button>
          </form>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-3 shadow-xs">
            <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
              Phiếu hỗ trợ đã gửi ({tickets.length})
            </h3>
            {tickets.length === 0 ? (
              <p className="text-gray-500 py-6 text-center">Bạn chưa gửi yêu cầu hỗ trợ nào.</p>
            ) : (
              <div className="space-y-2.5">
                {tickets.map((t) => (
                  <div key={t.id} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                    <div className="flex justify-between font-bold">
                      <span className="font-mono text-[#6A1B1A] notranslate">{t.ticketCode}</span>
                      <span>{t.status}</span>
                    </div>
                    <div className="font-semibold">{t.title}</div>
                    <p className="text-gray-600">{t.content}</p>
                    {t.adminReply && (
                      <div className="p-2 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 mt-1">
                        <strong>Phản hồi:</strong> {t.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'security' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <form
            onSubmit={handleChangePass}
            className="lg:col-span-6 bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-3 shadow-xs"
          >
            <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
              Đổi mật khẩu tài khoản
            </h3>
            {user.authProvider === 'password' && (
              <div>
                <label className="block font-semibold text-gray-700 mb-1">Mật khẩu hiện tại</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
                  required
                />
              </div>
            )}
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Mật khẩu mới (tối thiểu 6 ký tự)</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Nhập lại mật khẩu mới</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5"
                required
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2.5 rounded-xl bg-[#6A1B1A] text-[#F6DD86] font-serif font-bold uppercase cursor-pointer min-h-[44px]"
            >
              Cập nhật mật khẩu mới
            </button>
          </form>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E8DDD3] p-5 space-y-4 shadow-xs">
            <h3 className="font-serif font-bold text-base text-[#6A1B1A] pb-2 border-b border-[#E8DDD3]">
              Phiên đăng nhập & Đăng xuất
            </h3>
            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5">
              <div><strong>Phương thức đăng nhập:</strong> {user.authProvider || 'password'}</div>
              <div><strong>Nhóm quyền:</strong> Khách hàng (Customer RBAC)</div>
              <div><strong>Ngày tham gia:</strong> {user.joinDate}</div>
              <div className="text-[11px] text-gray-600 pt-1">
                Phiên xác thực dùng token chữ ký HMAC giữ trong bộ nhớ ứng dụng và tách biệt hoàn toàn dữ liệu theo chủ sở hữu tài khoản.
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="w-full py-3 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 font-bold inline-flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
            >
              <LogOut className="w-4 h-4" />
              <span>Đăng xuất khỏi tài khoản</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
