import React, { useState, useEffect, useMemo } from 'react';
import {
  Bike,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bell,
  FileSpreadsheet,
  Search,
  RotateCcw,
  Eye,
  X,
  CreditCard,
  ShieldCheck
} from 'lucide-react';
import type { RentalBooking, Vehicle } from '../../types/rental';
import type { UserProfile } from '../LoginModal';
import {
  apiCreateCustomerBooking,
  apiExportCustomerExcel,
  apiRequestCustomerReturn,
  apiToggleBookingReminder
} from '../../utils/customerApi';

/* ============================================================================
   PAGE 2: ĐẶT THUÊ XE & FORM THÔNG TIN (2 CHẾ ĐỘ + ĐỐI CHIẾU TRÙNG LỊCH)
   ============================================================================ */
interface BookTripProps {
  token: string;
  user: UserProfile;
  vehicles: Vehicle[];
  bookings: RentalBooking[];
  prefillVehicleId?: string;
  pointValueVnd: number;
  promoDiscountPercent: number;
  onBookingCreated: (booking: RentalBooking, updatedUser: UserProfile) => void;
  onGoToGpay: (bookingId: string) => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CustomerBookTripView: React.FC<BookTripProps> = ({
  token,
  user,
  vehicles,
  bookings,
  prefillVehicleId,
  pointValueVnd,
  promoDiscountPercent,
  onBookingCreated,
  onGoToGpay,
  onToast
}) => {
  const [bookingMode, setBookingMode] = useState<'wallet_online' | 'direct_no_topup'>(
    'wallet_online'
  );
  const [paymentMethod, setPaymentMethod] = useState<'gpay' | 'vnpay_qr' | 'cash'>('gpay');
  const [vehicleId, setVehicleId] = useState<string>(
    prefillVehicleId || vehicles.find((v) => v.status !== 'maintenance')?.id || vehicles[0]?.id || ''
  );
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('18:00');
  const [customerName, setCustomerName] = useState(user.name);
  const [customerPhone, setCustomerPhone] = useState(user.phone);
  const [customerEmail, setCustomerEmail] = useState(user.email || '');
  const [customerIdCard, setCustomerIdCard] = useState(user.idCard || '');
  const [deliveryOption, setDeliveryOption] = useState<'store' | 'delivery'>('store');
  const [deliveryAddress, setDeliveryAddress] = useState('119/7 Hoàng Hoa Thám, Vũng Tàu');
  const [usePoints, setUsePoints] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (prefillVehicleId) setVehicleId(prefillVehicleId);
  }, [prefillVehicleId]);

  const selectedVehicle = vehicles.find((v) => v.id === vehicleId) || vehicles[0];

  const pricing = useMemo(() => {
    if (!selectedVehicle) {
      return {
        totalDays: 1,
        rentalCost: 0,
        discount: 0,
        surcharge: 0,
        deposit: 0,
        pointsUsed: 0,
        totalPayable: 0
      };
    }
    const startMs = new Date(`${startDate}T${startTime}:00`).getTime();
    const endMs = new Date(`${endDate}T${endTime}:00`).getTime();
    const diffHours = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60)));
    const totalDays = Math.max(1, Math.ceil(diffHours / 24));
    const subtotal = selectedVehicle.pricePerDay * totalDays;
    const promo = totalDays >= 3 ? Math.round((subtotal * promoDiscountPercent) / 100) : 0;
    const pointsUsed =
      bookingMode === 'wallet_online' && usePoints && user.points > 0
        ? Math.min(user.points, Math.floor((subtotal - promo) / pointValueVnd))
        : 0;
    const discount = promo + pointsUsed * pointValueVnd;
    const surcharge = deliveryOption === 'delivery' ? 20000 : 0;
    const rentalCost = Math.max(0, subtotal - discount);
    const totalPayable = rentalCost + surcharge;
    return {
      totalDays,
      rentalCost,
      discount,
      surcharge,
      deposit: selectedVehicle.deposit,
      pointsUsed,
      totalPayable
    };
  }, [
    selectedVehicle,
    startDate,
    endDate,
    startTime,
    endTime,
    bookingMode,
    usePoints,
    user.points,
    pointValueVnd,
    promoDiscountPercent,
    deliveryOption
  ]);

  const hasLocalConflict = useMemo(() => {
    if (!selectedVehicle) return false;
    const reqStart = new Date(`${startDate}T${startTime}:00`).getTime();
    const reqEnd = new Date(`${endDate}T${endTime}:00`).getTime();
    return bookings.some((b) => {
      if (b.vehicleId !== selectedVehicle.id) return false;
      if (b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') return false;
      const bStart = new Date(`${b.startDate}T${b.startTime || '08:00'}:00`).getTime();
      const bEnd = b.endTimestamp || new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
      return reqStart < bEnd && reqEnd > bStart;
    });
  }, [selectedVehicle, startDate, endDate, startTime, endTime, bookings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedVehicle) return;

    const sMs = new Date(`${startDate}T${startTime}:00`).getTime();
    const eMs = new Date(`${endDate}T${endTime}:00`).getTime();
    if (!Number.isFinite(sMs) || !Number.isFinite(eMs) || eMs <= sMs) {
      setErrorMsg('Thời gian trả xe phải sau thời gian nhận xe.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiCreateCustomerBooking(token, {
        vehicleId: selectedVehicle.id,
        startDate,
        endDate,
        startTime,
        endTime,
        bookingMode,
        paymentMethod: bookingMode === 'direct_no_topup' ? 'cash' : paymentMethod,
        pointsUsed: pricing.pointsUsed,
        surchargeAmount: pricing.surcharge,
        notes:
          deliveryOption === 'delivery'
            ? `Giao tận nơi: ${deliveryAddress}`
            : 'Nhận xe tại cửa hàng 119/7 Hoàng Hoa Thám',
        customerName,
        customerPhone,
        customerEmail,
        customerIdCard
      });
      onBookingCreated(res.booking, res.user);
      if (bookingMode === 'wallet_online' && paymentMethod === 'gpay') {
        onToast(
          'Đã tạo đơn thuê thành công',
          `Đơn ${res.booking.bookingCode} đã lưu. Chuyển sang cổng thanh toán GPAY.`,
          'success'
        );
        onGoToGpay(res.booking.id);
      } else {
        onToast(
          'Đặt thuê xe thành công!',
          `Mã đơn ${res.booking.bookingCode} đã được tạo và kiểm tra trùng lịch trên máy chủ.`,
          'success'
        );
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Không thể tạo đơn thuê xe.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-white rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E8DDD3]">
          <h3 className="font-serif font-bold text-lg text-[#6A1B1A]">
            Thông tin đặt thuê phương tiện
          </h3>
          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
            Tự động điền từ tài khoản
          </span>
        </div>

        {/* 2 Booking Modes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setBookingMode('wallet_online');
              setPaymentMethod('gpay');
            }}
            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all min-h-[44px] ${
              bookingMode === 'wallet_online'
                ? 'border-[#6A1B1A] bg-[#6A1B1A]/5 ring-1 ring-[#D4AF37]'
                : 'border-[#E8DDD3] bg-[#FAF8F5]'
            }`}
          >
            <div className="font-bold text-xs text-[#6A1B1A]">
              Chế độ 1: Thanh toán trực tuyến (GPAY / Ví)
            </div>
            <div className="text-[11px] text-gray-600 mt-1">
              Thanh toán qua cổng GPAY hoặc trừ điểm ví, nhận xe nhanh.
            </div>
          </button>

          <button
            type="button"
            onClick={() => setBookingMode('direct_no_topup')}
            className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all min-h-[44px] ${
              bookingMode === 'direct_no_topup'
                ? 'border-[#6A1B1A] bg-[#6A1B1A]/5 ring-1 ring-[#D4AF37]'
                : 'border-[#E8DDD3] bg-[#FAF8F5]'
            }`}
          >
            <div className="font-bold text-xs text-[#6A1B1A]">
              Chế độ 2: Đặt nhanh không cần nạp tiền
            </div>
            <div className="text-[11px] text-gray-600 mt-1">
              Giữ lịch trực tiếp, thanh toán tiền mặt/chuyển khoản khi nhận xe.
            </div>
          </button>
        </div>

        {/* Vehicle & Schedule */}
        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-bold text-[#2C2C2C] mb-1">
              Chọn phương tiện *
            </label>
            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2.5 text-xs font-medium focus:outline-none focus:border-[#D4AF37]"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id} disabled={v.status === 'maintenance'}>
                  {v.name} ({v.plateNumber}) — {v.pricePerDay.toLocaleString('vi-VN')}đ/ngày
                  {v.status === 'maintenance' ? ' [Đang bảo trì]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Ngày nhận</label>
              <input
                type="date"
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-2.5 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Giờ nhận</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-2.5 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Ngày trả</label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-2.5 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Giờ trả</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-2.5 py-2 text-xs"
                required
              />
            </div>
          </div>

          {/* Customer Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Họ và tên *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Số điện thoại *</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs"
                required
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-gray-700 mb-1">CCCD / Hộ chiếu</label>
              <input
                type="text"
                value={customerIdCard}
                onChange={(e) => setCustomerIdCard(e.target.value)}
                placeholder="Đối chiếu khi nhận xe"
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs"
              />
            </div>
          </div>

          {/* Delivery option */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E8DDD3] cursor-pointer bg-[#FAF8F5]">
              <input
                type="radio"
                checked={deliveryOption === 'store'}
                onChange={() => setDeliveryOption('store')}
              />
              <span>Nhận tại cửa hàng 119/7 Hoàng Hoa Thám (0đ)</span>
            </label>
            <label className="flex items-center gap-2 p-3 rounded-xl border border-[#E8DDD3] cursor-pointer bg-[#FAF8F5]">
              <input
                type="radio"
                checked={deliveryOption === 'delivery'}
                onChange={() => setDeliveryOption('delivery')}
              />
              <span>Giao tận nơi Vũng Tàu (+20.000đ)</span>
            </label>
          </div>

          {deliveryOption === 'delivery' && (
            <div>
              <label className="block font-semibold text-gray-700 mb-1">
                Địa chỉ giao xe tận nơi
              </label>
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] px-3 py-2 text-xs"
                required
              />
            </div>
          )}

          {bookingMode === 'wallet_online' && user.points > 0 && (
            <label className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-[#D4AF37]/40 cursor-pointer">
              <span>
                Sử dụng điểm ví khả dụng (<strong className="notranslate">{user.points}</strong> điểm) để giảm giá
              </span>
              <input
                type="checkbox"
                checked={usePoints}
                onChange={(e) => setUsePoints(e.target.checked)}
              />
            </label>
          )}
        </div>

        {hasLocalConflict && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Xe này có đơn trùng trong khung giờ chọn. Vui lòng đổi giờ hoặc chọn xe khác.</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting || hasLocalConflict}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow cursor-pointer disabled:opacity-50 min-h-[44px]"
        >
          {submitting
            ? 'Đang kiểm tra & tạo đơn...'
            : bookingMode === 'wallet_online'
            ? 'Xác nhận đặt xe & Thanh toán GPAY'
            : 'Gửi đơn đặt nhanh (Trả sau khi nhận xe)'}
        </button>
      </form>

      {/* Transparent Itemized Breakdown */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 shadow-xs space-y-4 h-fit">
        <h3 className="font-serif font-bold text-lg text-[#6A1B1A] pb-3 border-b border-[#E8DDD3]">
          Chi tiết chi phí minh bạch
        </h3>

        {selectedVehicle && (
          <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1 text-xs">
            <div className="font-bold text-[#2C2C2C] text-sm">{selectedVehicle.name}</div>
            <div className="font-mono text-[#6A1B1A] notranslate">
              Biển số: {selectedVehicle.plateNumber}
            </div>
            <div className="text-gray-500">
              Thời lượng tính phí: <strong className="notranslate">{pricing.totalDays} ngày</strong>
            </div>
          </div>
        )}

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">Tiền thuê phương tiện:</span>
            <span className="font-semibold tabular-nums notranslate">
              {(pricing.rentalCost + pricing.discount).toLocaleString('vi-VN')}đ
            </span>
          </div>
          {pricing.discount > 0 && (
            <div className="flex justify-between text-emerald-700">
              <span>Ưu đãi & trừ điểm ví:</span>
              <span className="font-semibold tabular-nums notranslate">
                -{pricing.discount.toLocaleString('vi-VN')}đ
              </span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-600">Phụ phí giao nhận tận nơi:</span>
            <span className="font-semibold tabular-nums notranslate">
              {pricing.surcharge.toLocaleString('vi-VN')}đ
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-dashed border-[#E8DDD3]">
            <span className="text-gray-700 font-semibold">Tiền cọc hoàn 100% khi trả xe:</span>
            <span className="font-bold text-[#6A1B1A] tabular-nums notranslate">
              {pricing.deposit.toLocaleString('vi-VN')}đ
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#E8DDD3] text-sm font-bold text-[#6A1B1A]">
            <span>Cần thanh toán tiền thuê:</span>
            <span className="tabular-nums notranslate">
              {pricing.totalPayable.toLocaleString('vi-VN')}đ
            </span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-500">
            <span>Đã thanh toán trước:</span>
            <span className="notranslate">0đ</span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-700 font-semibold">
            <span>Còn phải trả:</span>
            <span className="notranslate">{pricing.totalPayable.toLocaleString('vi-VN')}đ</span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-[11px] text-gray-600 leading-relaxed">
          Máy chủ tự động kiểm tra lịch xe trống và ngăn tạo đơn trùng lặp. Hệ thống không giữ CCCD bản gốc của khách hàng.
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   PAGE 3: XE ĐANG THUÊ & THEO DÕI THỜI GIAN (KHÔNG GIA HẠN)
   ============================================================================ */
interface ActiveTimerProps {
  token: string;
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  serverOffsetMs: number;
  onUpdateBooking: (booking: RentalBooking) => void;
  onStartNewBooking: () => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CustomerActiveTimerView: React.FC<ActiveTimerProps> = ({
  token,
  bookings,
  vehicles,
  serverOffsetMs,
  onUpdateBooking,
  onStartNewBooking,
  onToast
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now() + serverOffsetMs);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now() + serverOffsetMs), 1000);
    return () => window.clearInterval(id);
  }, [serverOffsetMs]);

  const activeList = bookings.filter((b) =>
    ['active', 'overdue', 'waiting_handover', 'return_requested', 'pending_confirmation'].includes(
      b.rentalStatus
    )
  );

  const handleToggleReminder = async (b: RentalBooking) => {
    setBusyId(b.id);
    try {
      const nextVal = !(b.reminderEnabled ?? true);
      const res = await apiToggleBookingReminder(token, b.id, nextVal);
      onUpdateBooking(res.booking);
      onToast(
        'Đã lưu cài đặt nhắc hạn',
        nextVal ? `Sẽ nhắc trước giờ trả đơn ${b.bookingCode}.` : 'Đã tắt nhắc hạn cho đơn này.',
        'info'
      );
    } catch (err) {
      onToast('Lỗi cập nhật', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusyId(null);
    }
  };

  const handleReturnRequest = async (b: RentalBooking) => {
    setBusyId(b.id);
    try {
      const res = await apiRequestCustomerReturn(token, b.id, {
        returnLocation: '119/7 Hoàng Hoa Thám, Vũng Tàu',
        returnNotes: 'Khách yêu cầu bàn giao trả xe qua trang Khách hàng'
      });
      onUpdateBooking(res.booking);
      onToast(
        'Đã gửi yêu cầu trả xe',
        `Nhân viên cửa hàng sẽ kiểm tra và hoàn cọc đơn ${b.bookingCode}.`,
        'success'
      );
    } catch (err) {
      onToast('Lỗi gửi yêu cầu', err instanceof Error ? err.message : 'Thử lại sau.', 'warning');
    } finally {
      setBusyId(null);
    }
  };

  if (activeList.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8DDD3] p-8 sm:p-10 text-center space-y-4">
        <Clock className="w-12 h-12 text-[#D4AF37] mx-auto" />
        <h3 className="font-serif font-bold text-xl text-[#6A1B1A]">
          Hiện chưa có phương tiện nào đang thuê
        </h3>
        <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
          Khi đơn thuê xe được xác nhận, đồng hồ đếm ngược đồng bộ theo mốc trả từ máy chủ sẽ hiển thị tại đây.
        </p>
        <button
          type="button"
          onClick={onStartNewBooking}
          className="px-6 py-3 rounded-xl bg-[#6A1B1A] text-[#F6DD86] font-serif font-bold text-xs uppercase tracking-wider cursor-pointer min-h-[44px]"
        >
          Đặt chuyến mới ngay
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#D4AF37]/50 text-xs text-gray-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <strong className="text-[#6A1B1A]">Quy định thời gian trả xe:</strong> Thời gian nhận/trả được cố định theo hợp đồng đã xác nhận và lưu đồng bộ trên máy chủ. Hệ thống không tự gia hạn hoặc tự trừ điểm ví.
        </div>
        <button
          type="button"
          onClick={onStartNewBooking}
          className="px-4 py-2 rounded-xl bg-[#6A1B1A] text-white font-semibold shrink-0 cursor-pointer min-h-[44px]"
        >
          + Đặt chuyến mới
        </button>
      </div>

      {activeList.map((b) => {
        const veh = vehicles.find((v) => v.id === b.vehicleId);
        const endMs =
          b.endTimestamp || new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
        const diff = endMs - nowMs;
        const isOverdue = diff < 0;
        const isDueSoon = !isOverdue && diff <= 2 * 3600 * 1000;
        const absSec = Math.floor(Math.abs(diff) / 1000);
        const hh = String(Math.floor(absSec / 3600)).padStart(2, '0');
        const mm = String(Math.floor((absSec % 3600) / 60)).padStart(2, '0');
        const ss = String(absSec % 60).padStart(2, '0');

        return (
          <div
            key={b.id}
            className="bg-white rounded-2xl border border-[#E8DDD3] p-5 sm:p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E8DDD3]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#6A1B1A]/10 text-[#6A1B1A] notranslate">
                    {b.bookingCode}
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#FAF8F5] border border-[#E8DDD3] notranslate">
                    {b.plateNumber || veh?.plateNumber || '—'}
                  </span>
                  {isOverdue && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-100 text-red-700">
                      Quá hạn trả xe
                    </span>
                  )}
                  {isDueSoon && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                      Sắp tới giờ trả xe
                    </span>
                  )}
                </div>
                <h3 className="font-serif font-bold text-lg text-[#2C2C2C]">{b.vehicleName}</h3>
              </div>

              <div className="bg-[#521312] text-white px-5 py-3 rounded-2xl border border-[#D4AF37] text-center min-w-[200px]">
                <div className="text-[10px] uppercase tracking-wider text-[#F4E8C1]">
                  {isOverdue ? 'Thời gian quá hạn' : 'Thời gian còn lại'}
                </div>
                <div className={`font-mono text-2xl font-extrabold tabular-nums notranslate ${
                  isOverdue ? 'text-red-300' : 'text-white'
                }`}>
                  {isOverdue ? '+' : ''}{hh}:{mm}:{ss}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                <span className="text-gray-500 block">Thời gian nhận xe (chỉ đọc)</span>
                <strong className="text-[#2C2C2C] notranslate">{b.startTime} · {b.startDate}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                <span className="text-gray-500 block">Thời gian trả xe (chỉ đọc)</span>
                <strong className="text-[#6A1B1A] notranslate">{b.endTime} · {b.endDate}</strong>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                <span className="text-gray-500 block">Cọc hoàn lại khi bàn giao</span>
                <strong className="text-emerald-700 tabular-nums notranslate">
                  {b.depositAmount.toLocaleString('vi-VN')}đ
                </strong>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={busyId === b.id}
                onClick={() => handleToggleReminder(b)}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#E8DDD3] bg-[#FAF8F5] hover:border-[#D4AF37] text-xs font-semibold cursor-pointer min-h-[44px]"
              >
                <Bell className={`w-4 h-4 ${b.reminderEnabled !== false ? 'text-[#D4AF37]' : 'text-gray-400'}`} />
                <span>
                  {b.reminderEnabled !== false ? 'Đang bật nhắc trước giờ trả' : 'Đã tắt nhắc giờ trả'}
                </span>
              </button>

              <div className="flex flex-wrap gap-2">
                {b.rentalStatus !== 'return_requested' ? (
                  <button
                    type="button"
                    disabled={busyId === b.id}
                    onClick={() => handleReturnRequest(b)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase cursor-pointer min-h-[44px]"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Gửi phiếu trả xe</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-100 text-purple-800 text-xs font-bold">
                    Đã gửi yêu cầu trả xe · Chờ kiểm tra
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ============================================================================
   PAGE 4: TRA CỨU LỊCH SỬ THUÊ XE & XUẤT EXCEL (.XLSX THẬT)
   ============================================================================ */
interface HistoryExcelProps {
  token: string;
  bookings: RentalBooking[];
  focusExcel?: boolean;
  onRebookVehicle: (vehicleId: string) => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

export const CustomerHistoryExcelView: React.FC<HistoryExcelProps> = ({
  token,
  bookings,
  onRebookVehicle,
  onToast
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selectedBooking, setSelectedBooking] = useState<RentalBooking | null>(null);
  const [exportingScope, setExportingScope] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return bookings.filter((b) => {
      if (statusFilter !== 'all' && b.rentalStatus !== statusFilter) return false;
      if (fromDate && b.startDate < fromDate) return false;
      if (toDate && b.endDate > toDate) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${b.bookingCode} ${b.vehicleName} ${b.plateNumber || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, fromDate, toDate, search]);

  const handleExport = async (scope: 'history' | 'payments' | 'single', bookingId?: string) => {
    setExportingScope(scope + (bookingId || ''));
    try {
      await apiExportCustomerExcel(token, {
        scope,
        status: statusFilter,
        search,
        startDate: fromDate,
        endDate: toDate,
        bookingId
      });
      onToast('Xuất Excel thành công', 'Tệp .xlsx đã được tải xuống từ máy chủ.', 'success');
    } catch (err) {
      onToast(
        'Lỗi xuất Excel',
        err instanceof Error ? err.message : 'Không thể xuất file .xlsx.',
        'warning'
      );
    } finally {
      setExportingScope(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Real Excel Export Bar */}
      <div className="bg-white rounded-2xl border border-[#D4AF37]/60 p-4 sm:p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#6A1B1A] font-serif font-bold text-base">
            <FileSpreadsheet className="w-5 h-5 text-emerald-700" />
            <span>Xuất báo cáo Excel (.xlsx) từ dữ liệu tài khoản</span>
          </div>
          <p className="text-xs text-gray-600">
            Xuất file Excel thật theo bộ lọc đang chọn, lịch sử thanh toán GPAY hoặc chi tiết từng đơn thuê.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={Boolean(exportingScope)}
            onClick={() => handleExport('history')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold cursor-pointer min-h-[44px]"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>
              {exportingScope === 'history' ? 'Đang tạo .xlsx...' : 'Xuất lịch sử đang lọc'}
            </span>
          </button>

          <button
            type="button"
            disabled={Boolean(exportingScope)}
            onClick={() => handleExport('payments')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[#6A1B1A] text-[#6A1B1A] hover:bg-[#6A1B1A]/5 text-xs font-semibold cursor-pointer min-h-[44px]"
          >
            <CreditCard className="w-4 h-4" />
            <span>
              {exportingScope === 'payments' ? 'Đang tạo .xlsx...' : 'Xuất lịch sử thanh toán'}
            </span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Mã đơn, tên xe, biển số..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] focus:outline-none focus:border-[#D4AF37]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] px-3 py-2.5"
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="active">Đang thuê</option>
          <option value="completed">Đã hoàn thành</option>
          <option value="pending_confirmation">Chờ xác nhận</option>
          <option value="return_requested">Chờ trả xe</option>
          <option value="cancelled">Đã hủy</option>
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className="rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] px-3 py-2.5"
          aria-label="Từ ngày"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className="rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] px-3 py-2.5"
          aria-label="Đến ngày"
        />
      </div>

      {/* Results: Desktop Table + Mobile Card Layout */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E8DDD3] p-8 text-center text-xs text-gray-500">
          Không có đơn thuê nào khớp với điều kiện tìm kiếm.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#E8DDD3] overflow-x-auto shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] border-b border-[#E8DDD3] text-[#6A1B1A] uppercase">
                <tr>
                  <th className="p-3.5">Mã đơn</th>
                  <th className="p-3.5">Phương tiện</th>
                  <th className="p-3.5">Biển số</th>
                  <th className="p-3.5">Nhận / Trả</th>
                  <th className="p-3.5 text-right">Tổng tiền</th>
                  <th className="p-3.5">Trạng thái</th>
                  <th className="p-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8DDD3]">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF8F5]/60">
                    <td className="p-3.5 font-mono font-bold text-[#6A1B1A] notranslate">
                      {b.bookingCode}
                    </td>
                    <td className="p-3.5 font-medium text-[#2C2C2C]">{b.vehicleName}</td>
                    <td className="p-3.5 font-mono notranslate">{b.plateNumber || '—'}</td>
                    <td className="p-3.5 text-gray-600 notranslate">
                      {b.startTime} {b.startDate} → {b.endTime} {b.endDate}
                    </td>
                    <td className="p-3.5 text-right font-bold tabular-nums notranslate">
                      {b.totalAmount.toLocaleString('vi-VN')}đ
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF8F5] border border-[#E8DDD3]">
                        {b.rentalStatus}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedBooking(b)}
                          className="p-1.5 rounded-lg border border-[#E8DDD3] hover:border-[#D4AF37] cursor-pointer"
                          title="Xem chi tiết"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#6A1B1A]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExport('single', b.id)}
                          className="p-1.5 rounded-lg border border-[#E8DDD3] hover:border-emerald-600 cursor-pointer"
                          title="Xuất Excel đơn này"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRebookVehicle(b.vehicleId)}
                          className="px-2.5 py-1 rounded-lg bg-[#6A1B1A] text-white text-[11px] font-semibold cursor-pointer inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Đặt lại</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className="md:hidden space-y-3">
            {filtered.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-[#E8DDD3] p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#6A1B1A] notranslate">
                    {b.bookingCode}
                  </span>
                  <span className="font-mono text-[11px] bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#E8DDD3] notranslate">
                    {b.plateNumber || '—'}
                  </span>
                </div>
                <div className="font-serif font-bold text-sm text-[#2C2C2C]">{b.vehicleName}</div>
                <div className="text-gray-600 notranslate">
                  {b.startTime} {b.startDate} → {b.endTime} {b.endDate}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E8DDD3]">
                  <span className="font-bold text-sm text-[#6A1B1A] tabular-nums notranslate">
                    {b.totalAmount.toLocaleString('vi-VN')}đ
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(b)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E8DDD3] text-xs font-semibold cursor-pointer min-h-[38px]"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport('single', b.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 text-xs font-semibold cursor-pointer min-h-[38px]"
                    >
                      Excel
                    </button>
                    <button
                      type="button"
                      onClick={() => onRebookVehicle(b.vehicleId)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#6A1B1A] text-white text-xs font-semibold cursor-pointer min-h-[38px]"
                    >
                      Đặt lại
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Detail Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border-2 border-[#D4AF37] max-w-lg w-full p-6 space-y-4 relative text-xs shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedBooking(null)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="font-serif font-bold text-lg text-[#6A1B1A]">
              Chi tiết đơn thuê <span className="font-mono notranslate">{selectedBooking.bookingCode}</span>
            </h4>
            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5">
              <div><strong>Phương tiện:</strong> {selectedBooking.vehicleName}</div>
              <div><strong>Biển số:</strong> <span className="font-mono notranslate">{selectedBooking.plateNumber || '—'}</span></div>
              <div><strong>Nhận:</strong> <span className="notranslate">{selectedBooking.startTime} {selectedBooking.startDate}</span></div>
              <div><strong>Trả:</strong> <span className="notranslate">{selectedBooking.endTime} {selectedBooking.endDate}</span></div>
              <div><strong>Tiền thuê:</strong> <span className="notranslate">{selectedBooking.totalAmount.toLocaleString('vi-VN')}đ</span></div>
              <div><strong>Tiền cọc:</strong> <span className="notranslate">{selectedBooking.depositAmount.toLocaleString('vi-VN')}đ</span></div>
              <div><strong>Ghi chú:</strong> {selectedBooking.notes || '—'}</div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => handleExport('single', selectedBooking.id)}
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white font-semibold cursor-pointer min-h-[44px]"
              >
                Xuất Excel đơn này
              </button>
              <button
                type="button"
                onClick={() => {
                  const vid = selectedBooking.vehicleId;
                  setSelectedBooking(null);
                  onRebookVehicle(vid);
                }}
                className="px-4 py-2 rounded-xl bg-[#6A1B1A] text-white font-semibold cursor-pointer min-h-[44px]"
              >
                Đặt lại phương tiện (Đơn mới)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
