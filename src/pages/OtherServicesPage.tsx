import React, { useState, useMemo } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { ExtraService, ActiveTab } from '../types/rental';
import { INITIAL_EXTRA_SERVICES } from '../data/initialData';
import {
  Zap,
  Volume2,
  Tent,
  ShieldCheck,
  CheckCircle2,
  X,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  Phone,
  Package
} from 'lucide-react';

interface OtherServicesPageProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: (vehicleId?: string) => void;
}

export const OtherServicesPage: React.FC<OtherServicesPageProps> = ({
  onNavigate,
  onOpenBookingModal
}) => {
  const [services] = useState<ExtraService[]>(INITIAL_EXTRA_SERVICES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [detailService, setDetailService] = useState<ExtraService | null>(null);

  // Booking modal for extra service
  const [bookingService, setBookingService] = useState<ExtraService | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [days, setDays] = useState<number>(1);
  const [startDate, setStartDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [deliveryPlace, setDeliveryPlace] = useState('');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingSuccessCode, setBookingSuccessCode] = useState<string | null>(null);

  const filteredServices = useMemo(() => {
    if (selectedCategory === 'all') return services;
    return services.filter((s) => s.category === selectedCategory);
  }, [services, selectedCategory]);

  const handleOpenBooking = (srv: ExtraService) => {
    setBookingService(srv);
    setQuantity(1);
    setDays(1);
    setBookingSuccessCode(null);
  };

  const calculateTotal = useMemo(() => {
    if (!bookingService) return 0;
    return bookingService.price * quantity * days;
  }, [bookingService, quantity, days]);

  const handleSubmitServiceBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !custPhone.trim()) return;

    const code = `EXT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookingSuccessCode(code);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 11.1. Banner */}
      <PageHeaderBanner
        badge="Tiện Nghi Du Lịch Trọn Gói"
        title="DỊCH VỤ & TIỆN ÍCH BỔ SUNG"
        highlightText="HOÀNG ANH VŨNG TÀU"
        description="Đa dạng phương tiện xe đạp điện, loa kéo tiệc biển, lều cắm trại dã ngoại và phụ kiện du lịch cao cấp. Giao nhận tận nơi đồng bộ cùng xe máy."
        breadcrumbItems={[{ label: 'Dịch vụ khác' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'ĐẶT XE MÁY ĐI KÈM',
          onClick: () => onOpenBookingModal(),
          icon: <Package className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8">
          {[
            { id: 'all', label: 'Tất cả tiện ích' },
            { id: 'electric', label: 'Xe máy điện VinFast' },
            { id: 'speaker', label: 'Loa kéo bãi biển' },
            { id: 'outdoor', label: 'Lều & Dã ngoại BBQ' },
            { id: 'accessories', label: 'Phụ kiện du lịch' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === tab.id
                  ? 'bg-[#6A1B1A] text-white shadow-md border border-[#D4AF37]'
                  : 'bg-white border border-[#E8DDD3] text-[#2C2C2C] hover:border-[#D4AF37]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 11.3. Thẻ dịch vụ Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredServices.map((srv) => (
            <div
              key={srv.id}
              className="card-luxury overflow-hidden flex flex-col justify-between group"
            >
              <div>
                {/* Image */}
                <div className="relative h-44 overflow-hidden bg-gray-100">
                  <img
                    src={srv.imageUrl}
                    alt={srv.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#521312] shadow">
                    Còn {srv.availableStock} thiết bị
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-2">
                  <h4 className="font-serif font-bold text-base text-[#6A1B1A] group-hover:text-[#D4AF37] transition-colors leading-snug line-clamp-2">
                    {srv.name}
                  </h4>

                  <p className="text-xs text-gray-500 line-clamp-2">
                    {srv.description}
                  </p>

                  <div className="space-y-1 pt-1 text-[11px] text-gray-700">
                    {srv.features.slice(0, 3).map((feat, i) => (
                      <div key={i} className="flex items-center gap-1.5 truncate">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[10px] text-amber-800 bg-amber-50 p-2 rounded-lg border border-amber-200 mt-2">
                    <strong>Điều kiện:</strong> {srv.condition}
                  </div>
                </div>
              </div>

              {/* Bottom / Price */}
              <div className="p-4 pt-0 border-t border-[#E8DDD3] mt-2">
                <div className="flex items-baseline justify-between py-2">
                  <div>
                    <span className="font-serif font-bold text-lg text-[#6A1B1A]">
                      {srv.price.toLocaleString('vi-VN')}đ
                    </span>
                    <span className="text-xs text-gray-500">/{srv.unit}</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono">
                    Cọc {srv.deposit.toLocaleString('vi-VN')}đ
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => setDetailService(srv)}
                    className="py-2 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer text-center"
                  >
                    Chi tiết
                  </button>

                  <button
                    onClick={() => handleOpenBooking(srv)}
                    className="golden-shine py-2 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md cursor-pointer text-center"
                  >
                    ĐẶT NGAY
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 11.4. Popup Đặt Dịch Vụ Khác */}
      {bookingService && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setBookingService(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!bookingSuccessCode ? (
              <form onSubmit={handleSubmitServiceBooking} className="space-y-4">
                <div className="pb-3 border-b border-[#E8DDD3]">
                  <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider block">
                    ĐẶT DỊCH VỤ BỔ SUNG
                  </span>
                  <h3 className="font-serif font-bold text-xl text-[#6A1B1A] mt-0.5">
                    {bookingService.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Đơn giá: {bookingService.price.toLocaleString('vi-VN')}đ / {bookingService.unit}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Số lượng</label>
                    <input
                      type="number"
                      min={1}
                      max={bookingService.availableStock}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Số ngày thuê</label>
                    <input
                      type="number"
                      min={1}
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Ngày bắt đầu</label>
                    <input
                      type="date"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Điểm nhận đồ</label>
                    <input
                      type="text"
                      placeholder="Khách sạn hoặc tại cửa hàng"
                      value={deliveryPlace}
                      onChange={(e) => setDeliveryPlace(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Họ và tên</label>
                    <input
                      type="text"
                      placeholder="Người nhận"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">Số điện thoại</label>
                    <input
                      type="tel"
                      placeholder="09xx xxx xxx"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">Ghi chú thêm</label>
                  <textarea
                    rows={2}
                    placeholder="Yêu cầu giờ giao, thời gian dùng..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl p-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Total Cost Box */}
                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] flex items-center justify-between text-xs">
                  <div>
                    <span className="text-gray-500 block">TỔNG CHI PHÍ THUÊ:</span>
                    <span className="font-serif font-bold text-xl text-[#6A1B1A]">
                      {calculateTotal.toLocaleString('vi-VN')} VNĐ
                    </span>
                  </div>
                  <span className="text-gray-500 font-mono text-[11px]">
                    Cọc thiết bị: {(bookingService.deposit * quantity).toLocaleString('vi-VN')}đ
                  </span>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingService(null)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="flex-1 golden-shine py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer"
                  >
                    XÁC NHẬN YÊU CẦU
                  </button>
                </div>
              </form>
            ) : (
              <div className="text-center py-6 space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-xl text-[#6A1B1A]">
                  Đã Gửi Yêu Cầu Thuê Thành Công!
                </h4>
                <p className="text-xs text-gray-600 leading-relaxed max-w-sm mx-auto">
                  Mã yêu cầu của bạn là <strong className="font-mono text-[#6A1B1A]">{bookingSuccessCode}</strong>.
                  Nhân viên phụ trách thiết bị Hoàng Anh sẽ gọi điện xác nhận tình trạng máy và hẹn giờ giao tận nơi trong 10 phút.
                </p>

                <div className="pt-4">
                  <button
                    onClick={() => setBookingService(null)}
                    className="px-6 py-2.5 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
                  >
                    Hoàn tất
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Service Detail Modal */}
      {detailService && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-md w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setDetailService(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={detailService.imageUrl}
              alt={detailService.name}
              className="w-full h-44 object-cover rounded-2xl mb-4 border border-[#E8DDD3]"
            />

            <h4 className="font-serif font-bold text-xl text-[#6A1B1A] mb-2">
              {detailService.name}
            </h4>

            <p className="text-xs text-gray-600 mb-3 leading-relaxed">
              {detailService.description}
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                <div><strong>Giá niêm yết:</strong> {detailService.price.toLocaleString('vi-VN')}đ / {detailService.unit}</div>
                <div><strong>Tiền cọc:</strong> {detailService.deposit.toLocaleString('vi-VN')}đ (Hoàn 100%)</div>
                <div><strong>Điều kiện:</strong> {detailService.condition}</div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/60 border border-[#D4AF37]/30 space-y-1">
                <span className="font-bold text-[#6A1B1A]">Tính năng nổi bật:</span>
                <ul className="list-disc pl-4 space-y-0.5 text-gray-700">
                  {detailService.features.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-[#E8DDD3] flex gap-3">
              <button
                onClick={() => setDetailService(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  const s = detailService;
                  setDetailService(null);
                  handleOpenBooking(s);
                }}
                className="flex-1 golden-shine py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer"
              >
                Đặt dịch vụ này
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
