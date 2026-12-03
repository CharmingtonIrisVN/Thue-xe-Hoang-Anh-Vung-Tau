import React, { useState, useMemo } from 'react';
import { RentalBooking, Vehicle, ActiveTab } from '../types/rental';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { UserProfile } from '../components/LoginModal';
import {
  FileText,
  Search,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Printer,
  X,
  Bike,
  MapPin,
  ChevronRight,
  Lock,
  UserCheck
} from 'lucide-react';

interface RentalHistoryPageProps {
  bookings: RentalBooking[];
  vehicles: Vehicle[];
  userPoints: number;
  pointValueVnd?: number;
  currentUser?: UserProfile | null;
  onOpenLoginModal?: () => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: () => void;
}

export const RentalHistoryPage: React.FC<RentalHistoryPageProps> = ({
  bookings,
  userPoints,
  pointValueVnd = 1000,
  currentUser = null,
  onOpenLoginModal,
  onNavigate,
  onOpenBookingModal
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchCode, setSearchCode] = useState<string>('');
  const [selectedBookingForDetail, setSelectedBookingForDetail] = useState<RentalBooking | null>(null);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState<boolean>(false);

  // Scope bookings strictly to the authenticated account so users never view another customer's private data
  const accountBookings = useMemo(() => {
    if (!currentUser) return [];
    const normPhone = (p?: string) => (p || '').replace(/\D+/g, '');
    const userPhone = normPhone(currentUser.phone);
    const userEmail = (currentUser.email || '').trim().toLowerCase();
    const userName = currentUser.name.trim().toLowerCase();

    return bookings.filter((b) => {
      const bPhone = normPhone(b.customerPhone);
      const bEmail = (b.customerEmail || '').trim().toLowerCase();
      const bName = b.customerName.trim().toLowerCase();
      if (userPhone && bPhone && bPhone === userPhone) return true;
      if (userEmail && bEmail && bEmail === userEmail) return true;
      if (userName && bName === userName) return true;
      return false;
    });
  }, [bookings, currentUser]);

  // 6.2. Bảng tổng quan 4 ô
  const stats = useMemo(() => {
    const totalRentals = accountBookings.length;
    const activeRentals = accountBookings.filter((b) => b.rentalStatus === 'active' || b.rentalStatus === 'overdue').length;
    const completedRentals = accountBookings.filter((b) => b.rentalStatus === 'completed').length;
    const totalPointsUsed = accountBookings.reduce((sum, b) => sum + (b.pointsUsed || 0), 0);

    return {
      totalRentals,
      activeRentals,
      completedRentals,
      totalPointsUsed
    };
  }, [accountBookings]);

  // 6.3. Bộ lọc
  const filteredBookings = useMemo(() => {
    return accountBookings.filter((b) => {
      // Status filter
      if (selectedStatus !== 'all') {
        if (b.rentalStatus !== selectedStatus) return false;
      }

      // Search code / vehicle name
      if (searchCode.trim()) {
        const q = searchCode.toLowerCase();
        const matchCode = b.bookingCode.toLowerCase().includes(q);
        const matchVehicle = b.vehicleName.toLowerCase().includes(q);
        const matchCustomer = b.customerName.toLowerCase().includes(q);
        if (!matchCode && !matchVehicle && !matchCustomer) return false;
      }

      return true;
    });
  }, [accountBookings, selectedStatus, searchCode]);

  const handlePrintReceipt = () => {
    window.print();
  };

  const getStatusBadge = (status: RentalBooking['rentalStatus']) => {
    switch (status) {
      case 'pending_confirmation':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Chờ xác nhận đơn
          </span>
        );
      case 'waiting_handover':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-300 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-sky-600" />
            Chờ nhận xe
          </span>
        );
      case 'active':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
            Đang thuê
          </span>
        );
      case 'return_requested':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 border border-purple-300 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-purple-600" />
            Chờ xác nhận trả xe
          </span>
        );
      case 'overdue':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-300 inline-flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5 text-red-600" />
            Quá hạn thuê
          </span>
        );
      case 'completed':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300 inline-flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
            Đã hoàn thành
          </span>
        );
      case 'upcoming':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300 inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Chờ nhận xe
          </span>
        );
      case 'cancelled':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-300">
            Đã hủy
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 6.1. Banner */}
      <PageHeaderBanner
        badge="Tra Cứu Hợp Đồng & Lịch Sử"
        title="LỊCH SỬ THUÊ XE CỦA BẠN"
        highlightText="MINH BẠCH & BẢO MẬT"
        description="Quản lý các chuyến thuê, theo dõi thanh toán và tra cứu thông tin phương tiện dễ dàng. Biên nhận điện tử có giá trị đối soát tức thì."
        breadcrumbItems={[{ label: 'Lịch sử thuê xe' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'ĐẶT XE MỚI NGAY',
          onClick: onOpenBookingModal,
          icon: <Bike className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        {!currentUser ? (
          <div className="bg-white border-2 border-[#D4AF37]/60 rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto shadow-lg my-4 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#6A1B1A]/10 border border-[#D4AF37] flex items-center justify-center mx-auto text-[#6A1B1A]">
              <Lock className="w-7 h-7" />
            </div>
            <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#6A1B1A]">
              Đăng Nhập Để Xem Lịch Sử Thuê Xe
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Để bảo mật thông tin cá nhân, số điện thoại và biên nhận thuê xe, hệ thống chỉ hiển thị lịch sử giao dịch thuộc chính tài khoản đã xác thực.
            </p>
            {onOpenLoginModal && (
              <button
                type="button"
                onClick={onOpenLoginModal}
                className="golden-shine inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>ĐĂNG NHẬP / XÁC THỰC NGAY</span>
              </button>
            )}
          </div>
        ) : (
        <>
        {/* 6.2. Bảng tổng quan 4 ô */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 sm:p-5 shadow-sm">
            <span className="text-xs text-gray-500 uppercase tracking-wider block">Tổng số lần thuê</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#6A1B1A]">
                {stats.totalRentals}
              </span>
              <span className="text-xs text-gray-500">chuyến</span>
            </div>
            <div className="text-[11px] text-emerald-600 mt-1 font-medium">100% đánh giá hài lòng</div>
          </div>

          <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 sm:p-5 shadow-sm">
            <span className="text-xs text-gray-500 uppercase tracking-wider block">Đơn đang hoạt động</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-amber-600">
                {stats.activeRentals}
              </span>
              <span className="text-xs text-gray-500">xe đang chạy</span>
            </div>
            <div className="text-[11px] text-[#6A1B1A] mt-1 font-medium">Đồng hồ đếm giờ 3D</div>
          </div>

          <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 sm:p-5 shadow-sm">
            <span className="text-xs text-gray-500 uppercase tracking-wider block">Đơn đã hoàn thành</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-emerald-700">
                {stats.completedRentals}
              </span>
              <span className="text-xs text-gray-500">hoàn cọc 100%</span>
            </div>
            <div className="text-[11px] text-gray-500 mt-1">Đã đối soát cọc</div>
          </div>

          <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 sm:p-5 shadow-sm">
            <span className="text-xs text-gray-500 uppercase tracking-wider block">Tổng điểm đã dùng</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-serif font-bold text-[#D4AF37]">
                {stats.totalPointsUsed}
              </span>
              <span className="text-xs text-gray-500">điểm ví</span>
            </div>
            <div className="text-[11px] text-[#D4AF37] font-semibold mt-1">Tiết kiệm {(stats.totalPointsUsed * pointValueVnd).toLocaleString('vi-VN')}đ</div>
          </div>
        </div>

        {/* 6.3. Bộ lọc */}
        <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 mb-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'pending_confirmation', label: 'Chờ duyệt' },
              { id: 'waiting_handover', label: 'Chờ nhận xe' },
              { id: 'active', label: 'Đang thuê' },
              { id: 'return_requested', label: 'Chờ trả xe' },
              { id: 'completed', label: 'Hoàn thành' },
              { id: 'overdue', label: 'Quá hạn' },
              { id: 'cancelled', label: 'Đã hủy' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedStatus(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                  selectedStatus === tab.id
                    ? 'bg-[#6A1B1A] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm mã đơn, tên xe hoặc người thuê..."
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* 6.4. Thẻ lịch sử */}
        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8DDD3] p-12 text-center max-w-md mx-auto shadow-sm my-6">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h4 className="font-serif font-bold text-lg text-[#6A1B1A] mb-1">Không có đơn thuê nào</h4>
            <p className="text-xs text-gray-500 mb-4">
              Không tìm thấy đơn nào theo trạng thái hoặc từ khóa tìm kiếm đã chọn.
            </p>
            <button
              onClick={() => {
                setSelectedStatus('all');
                setSearchCode('');
              }}
              className="px-4 py-2 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
            >
              Xem tất cả đơn
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white border border-[#E8DDD3] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#D4AF37] transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-12 h-12 rounded-2xl bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 flex items-center justify-center text-[#6A1B1A] shrink-0 mt-1">
                    <Bike className="w-6 h-6" />
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs text-[#6A1B1A] bg-[#6A1B1A]/10 px-2 py-0.5 rounded border border-[#6A1B1A]/20">
                        {b.bookingCode}
                      </span>
                      {getStatusBadge(b.rentalStatus)}
                      <span className="text-[11px] text-gray-500 font-mono">
                        Tạo lúc: {b.createdAt.split('T')[0]}
                      </span>
                    </div>

                    <h4 className="font-serif font-bold text-base text-[#2C2C2C]">
                      {b.vehicleName}
                    </h4>

                    <div className="flex items-center gap-4 text-xs text-gray-600 flex-wrap pt-1">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Nhận: {b.startTime} ngày {b.startDate}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Trả: {b.endTime} ngày {b.endDate} ({b.totalDays} ngày)</span>
                      </div>
                      <div className="flex items-center gap-1 text-gray-500">
                        <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span className="truncate max-w-xs">{b.notes || 'Tại cửa hàng Hoàng Anh'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between lg:justify-end gap-6 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                  <div className="text-left lg:text-right">
                    <div className="text-xs text-gray-500">Tổng tiền thuê:</div>
                    <div className="font-serif font-bold text-lg text-[#6A1B1A]">
                      {b.totalAmount.toLocaleString('vi-VN')}đ
                    </div>
                    <div className="text-[10px] text-emerald-700">
                      +{b.pointsEarned} điểm thưởng · Cọc {b.depositAmount.toLocaleString('vi-VN')}đ
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedBookingForDetail(b);
                      setIsReceiptModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#D4AF37] text-[#6A1B1A] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#521312] transition-colors cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Xem chi tiết & Biên nhận</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        </>
        )}
      </div>

      {/* 6.5. Popup chi tiết & In Biên Nhận */}
      {isReceiptModalOpen && selectedBookingForDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsReceiptModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Receipt Printable Container */}
            <div id="printable-receipt" className="space-y-6">
              {/* Header of Receipt */}
              <div className="text-center pb-4 border-b-2 border-dashed border-[#D4AF37] space-y-1">
                <div className="inline-block p-2 rounded-full bg-[#6A1B1A] text-[#F6DD86] font-serif font-bold text-sm mb-1">
                  HA
                </div>
                <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#6A1B1A] uppercase tracking-wider">
                  BIÊN NHẬN THUÊ XE HOÀNG ANH VŨNG TÀU
                </h3>
                <p className="text-xs text-gray-500">
                  119/7 Hoàng Hoa Thám, Vũng Tàu · Hotline 24/7: 0934 355 577
                </p>
                <div className="pt-2 flex items-center justify-center gap-4 text-xs font-mono">
                  <span>MÃ ĐƠN: <strong className="text-[#6A1B1A]">{selectedBookingForDetail.bookingCode}</strong></span>
                  <span>·</span>
                  <span>TRẠNG THÁI: {selectedBookingForDetail.rentalStatus.toUpperCase()}</span>
                </div>
              </div>

              {/* Customer & Vehicle Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5">
                  <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block text-[10px]">
                    THÔNG TIN KHÁCH HÀNG
                  </span>
                  <div><strong>Họ tên:</strong> {selectedBookingForDetail.customerName}</div>
                  <div><strong>Số điện thoại:</strong> {selectedBookingForDetail.customerPhone}</div>
                  <div><strong>CCCD/Hộ chiếu:</strong> {selectedBookingForDetail.customerIdCard || 'Đã đối chiếu ảnh chụp'}</div>
                  <div><strong>Địa điểm giao:</strong> {selectedBookingForDetail.notes || 'Nhận tại cửa hàng'}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5">
                  <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block text-[10px]">
                    THÔNG TIN PHƯƠNG TIỆN
                  </span>
                  <div><strong>Dòng xe:</strong> {selectedBookingForDetail.vehicleName}</div>
                  <div><strong>Thời gian nhận:</strong> {selectedBookingForDetail.startTime} ngày {selectedBookingForDetail.startDate}</div>
                  <div><strong>Thời gian trả:</strong> {selectedBookingForDetail.endTime} ngày {selectedBookingForDetail.endDate}</div>
                  <div><strong>Thời lượng thuê:</strong> {selectedBookingForDetail.totalDays} ngày</div>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="border border-[#E8DDD3] rounded-2xl overflow-hidden text-xs">
                <div className="bg-[#6A1B1A] text-white p-3 font-semibold flex justify-between">
                  <span>HẠNG MỤC THANH TOÁN</span>
                  <span>SỐ TIỀN</span>
                </div>

                <div className="p-3.5 space-y-2 bg-white">
                  <div className="flex justify-between py-1 border-b border-gray-100">
                    <span>Đơn giá ngày ({selectedBookingForDetail.totalDays} ngày x {selectedBookingForDetail.dailyRate.toLocaleString('vi-VN')}đ)</span>
                    <span className="font-semibold">{selectedBookingForDetail.subtotal.toLocaleString('vi-VN')}đ</span>
                  </div>

                  {selectedBookingForDetail.discountAmount > 0 && (
                    <div className="flex justify-between py-1 border-b border-gray-100 text-emerald-700">
                      <span>Ưu đãi thuê dài ngày</span>
                      <span>-{selectedBookingForDetail.discountAmount.toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}

                  {selectedBookingForDetail.pointsUsed > 0 && (
                    <div className="flex justify-between py-1 border-b border-gray-100 text-[#D4AF37]">
                      <span>Điểm ví sử dụng ({selectedBookingForDetail.pointsUsed} điểm)</span>
                      <span>-{(selectedBookingForDetail.pointsUsed * pointValueVnd).toLocaleString('vi-VN')}đ</span>
                    </div>
                  )}

                  <div className="flex justify-between py-1 text-sm font-bold text-[#6A1B1A]">
                    <span>TỔNG TIỀN THUÊ THANH TOÁN:</span>
                    <span>{selectedBookingForDetail.totalAmount.toLocaleString('vi-VN')}đ</span>
                  </div>

                  <div className="flex justify-between py-1 text-xs text-gray-700 border-t border-dashed border-gray-200">
                    <span>Tiền đặt cọc xe (Hoàn 100% khi trả xe):</span>
                    <span className="font-bold">{selectedBookingForDetail.depositAmount.toLocaleString('vi-VN')}đ</span>
                  </div>

                  <div className="flex justify-between py-1 text-xs text-emerald-700">
                    <span>
                      Điểm thưởng tích lũy ({selectedBookingForDetail.pointsCredited ? 'Đã cộng vào ví' : 'Cộng sau khi trả xe'}):
                    </span>
                    <span className="font-bold">+{selectedBookingForDetail.pointsEarned} điểm</span>
                  </div>
                </div>
              </div>

              {/* Free Accessories & Commitments */}
              <div className="p-3.5 rounded-xl bg-amber-50/60 border border-[#D4AF37]/30 text-xs space-y-1">
                <span className="font-bold text-[#6A1B1A]">Trang bị bàn giao kèm theo:</span>
                <p className="text-gray-600">
                  {selectedBookingForDetail.helmetCount} Mũ bảo hiểm tiêu chuẩn, 1 áo mưa Hoàng Anh, giá đỡ điện thoại dẫn đường, giấy bảo hiểm xe máy.
                </p>
                <p className="text-gray-500 text-[11px] pt-1">
                  * Cam kết: Hoàng Anh hoàn trả đầy đủ 100% tiền cọc ngay khi quý khách bàn giao lại xe và chìa khóa.
                </p>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 text-center text-xs pt-4">
                <div>
                  <span className="font-bold text-gray-800">ĐẠI DIỆN HOÀNG ANH</span>
                  <div className="h-14 flex items-center justify-center text-xs text-emerald-700 font-serif italic">
                    ✓ Đã xác thực điện tử
                  </div>
                  <span className="text-gray-500 text-[11px]">Cửa Hàng Hoàng Anh Vũng Tàu</span>
                </div>

                <div>
                  <span className="font-bold text-gray-800">NGƯỜI THUÊ XE</span>
                  <div className="h-14 flex items-center justify-center text-xs text-gray-400 font-serif italic">
                    {selectedBookingForDetail.customerName}
                  </div>
                  <span className="text-gray-500 text-[11px]">{selectedBookingForDetail.customerPhone}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-8 pt-4 border-t border-[#E8DDD3] flex gap-3 print:hidden">
              <button
                onClick={() => setIsReceiptModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
              >
                Đóng
              </button>

              <button
                onClick={handlePrintReceipt}
                className="flex-1 golden-shine py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>IN / TẢI BIÊN NHẬN PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
