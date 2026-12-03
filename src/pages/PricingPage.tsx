import React, { useState, useMemo } from 'react';
import { Vehicle, ActiveTab } from '../types/rental';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import {
  Calendar,
  Clock,
  ShieldCheck,
  Bike,
  Zap,
  Volume2,
  ChevronDown,
  ChevronUp,
  Award,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface PricingPageProps {
  vehicles: Vehicle[];
  overduePointsPerHour?: number;
  pointValueVnd?: number;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: (vehicleId?: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  vehicles,
  overduePointsPerHour = 30,
  pointValueVnd = 1000,
  onNavigate,
  onOpenBookingModal
}) => {
  const [timePeriod, setTimePeriod] = useState<'day' | 'week' | 'month' | 'holiday'>('day');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'tay_ga' | 'xe_so' | 'dien' | 'loa'>('all');
  const [expandedVehicleId, setExpandedVehicleId] = useState<string | null>(null);

  const toggleAccordion = (id: string) => {
    setExpandedVehicleId((prev) => (prev === id ? null : id));
  };

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (categoryFilter === 'all') return true;
      if (categoryFilter === 'tay_ga') return v.type === 'tay_ga';
      if (categoryFilter === 'xe_so') return v.type === 'xe_so';
      if (categoryFilter === 'dien') return v.category === 'electric_bike';
      if (categoryFilter === 'loa') return v.category === 'speaker';
      return true;
    });
  }, [vehicles, categoryFilter]);

  const getPriceForPeriod = (vehicle: Vehicle) => {
    switch (timePeriod) {
      case 'day':
        return {
          price: vehicle.pricePerDay,
          label: '/ ngày (24 giờ tính từ khi nhận xe)'
        };
      case 'week':
        return {
          price: vehicle.pricePerWeek,
          label: '/ tuần (7 ngày trọn gói)'
        };
      case 'month':
        return {
          price: vehicle.pricePerMonth,
          label: '/ tháng (30 ngày siêu tiết kiệm)'
        };
      case 'holiday':
        return {
          price: vehicle.holidayPrice,
          label: '/ ngày (Dịp Lễ / Tết / Cuối Tuần cao điểm)'
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 8.1. Banner */}
      <PageHeaderBanner
        badge="Niêm Yết Minh Bạch – Không Phí Ẩn"
        title="BẢNG GIÁ THUÊ XE & THIẾT BỊ"
        highlightText="HOÀNG ANH VŨNG TÀU"
        description="Tham khảo giá thuê theo dòng xe, thời gian và các dịch vụ đi kèm. Chu kỳ tính 24 giờ linh hoạt, không lo gò bó mốc giờ trả cố định."
        breadcrumbItems={[{ label: 'Bảng giá niêm yết' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'ĐẶT XE THEO BẢNG GIÁ',
          onClick: () => onOpenBookingModal(),
          icon: <Award className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        {/* 8.2. Bộ lọc thời gian & Phương tiện */}
        <div className="bg-white border-2 border-[#D4AF37]/50 rounded-3xl p-5 sm:p-6 shadow-md mb-8">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            
            {/* Thời gian */}
            <div className="space-y-2 w-full lg:w-auto">
              <span className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider block">
                1. CHỌN KHUNG THỜI GIAN THUÊ:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'day', label: 'Theo Ngày (24h)' },
                  { id: 'week', label: 'Theo Tuần (7 Ngày)' },
                  { id: 'month', label: 'Theo Tháng (30 Ngày)' },
                  { id: 'holiday', label: 'Dịp Lễ / Tết' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTimePeriod(item.id as any)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all text-center ${
                      timePeriod === item.id
                        ? 'bg-[#6A1B1A] text-white shadow-md border border-[#D4AF37]'
                        : 'bg-[#FAF8F5] border border-[#E8DDD3] text-gray-700 hover:border-[#D4AF37]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Loại phương tiện */}
            <div className="space-y-2 w-full lg:w-auto">
              <span className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider block">
                2. LỌC LOẠI PHƯƠNG TIỆN:
              </span>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {[
                  { id: 'all', label: 'Tất cả' },
                  { id: 'tay_ga', label: 'Xe tay ga' },
                  { id: 'xe_so', label: 'Xe số' },
                  { id: 'dien', label: 'Xe điện' },
                  { id: 'loa', label: 'Loa kéo' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setCategoryFilter(item.id as any)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all whitespace-nowrap ${
                      categoryFilter === item.id
                        ? 'bg-[#D4AF37] text-[#521312] shadow'
                        : 'bg-[#FAF8F5] border border-[#E8DDD3] text-gray-700 hover:border-[#D4AF37]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 8.3. Danh sách bảng giá & Accordion chi tiết */}
        <div className="space-y-4">
          {filteredVehicles.map((vehicle) => {
            const pricing = getPriceForPeriod(vehicle);
            const isExpanded = expandedVehicleId === vehicle.id;

            return (
              <div
                key={vehicle.id}
                className={`bg-white border rounded-2xl overflow-hidden transition-all duration-200 ${
                  isExpanded
                    ? 'border-[#D4AF37] shadow-lg ring-1 ring-[#D4AF37]/50'
                    : 'border-[#E8DDD3] shadow-sm hover:border-[#D4AF37]/60'
                }`}
              >
                {/* Main Row */}
                <div className="p-4 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start sm:items-center gap-4 flex-1">
                    <div className="w-14 h-14 rounded-2xl bg-[#521312] text-[#F6DD86] flex items-center justify-center shrink-0 shadow-md">
                      {vehicle.category === 'electric_bike' ? (
                        <Zap className="w-7 h-7" />
                      ) : vehicle.category === 'speaker' ? (
                        <Volume2 className="w-7 h-7" />
                      ) : (
                        <Bike className="w-7 h-7" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-serif font-bold text-lg sm:text-xl text-[#6A1B1A]">
                          {vehicle.name}
                        </span>
                        {vehicle.badge && (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37]/20 text-[#6A1B1A] border border-[#D4AF37]/40 uppercase">
                            {vehicle.badge}
                          </span>
                        )}
                        <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                          {vehicle.plateNumber}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 line-clamp-1 max-w-xl">
                        {vehicle.description}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-gray-600 flex-wrap pt-0.5">
                        <span className="font-medium text-[#6A1B1A]">✓ {vehicle.engineSpecs.split(',')[0]}</span>
                        <span>·</span>
                        <span>✓ Cọc hoàn 100%: <strong>{vehicle.deposit.toLocaleString('vi-VN')}đ</strong></span>
                        <span>·</span>
                        <span>✓ Tặng 2 nón + áo mưa</span>
                      </div>
                    </div>
                  </div>

                  {/* Price column & actions */}
                  <div className="flex items-center justify-between md:justify-end gap-5 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-gray-100">
                    <div className="text-left md:text-right">
                      <div className="font-serif font-bold text-2xl text-[#6A1B1A]">
                        {pricing.price.toLocaleString('vi-VN')}đ
                      </div>
                      <span className="text-[10px] text-gray-500 block">
                        {pricing.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleAccordion(vehicle.id)}
                        className="p-2.5 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer text-xs flex items-center gap-1"
                        aria-label="Xem chi tiết thông số"
                      >
                        <span className="hidden sm:inline">Chi tiết</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#6A1B1A]" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#6A1B1A]" />
                        )}
                      </button>

                      <button
                        onClick={() => onOpenBookingModal(vehicle.id)}
                        className="golden-shine px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer whitespace-nowrap"
                      >
                        ĐẶT XE NÀY
                      </button>
                    </div>
                  </div>
                </div>

                {/* 8.4. Accordion Chi Tiết Khi Mở */}
                {isExpanded && (
                  <div className="p-5 sm:p-6 bg-[#FAF8F5] border-t border-[#E8DDD3] text-xs space-y-4 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Cột 1: Thông số */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD3] space-y-1.5">
                        <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block text-[10px]">
                          THÔNG SỐ KỸ THUẬT & NHIÊN LIỆU
                        </span>
                        <div><strong>Động cơ:</strong> {vehicle.engineSpecs}</div>
                        <div><strong>Tiêu hao / Năng lượng:</strong> {vehicle.fuelType}</div>
                        <div><strong>Quãng đường đã đi (Odo):</strong> {vehicle.currentKm.toLocaleString()} km</div>
                        <div><strong>Bảo dưỡng nhớt gần nhất:</strong> {vehicle.lastOilChangeKm.toLocaleString()} km (Castrol / Motul Scooter)</div>
                      </div>

                      {/* Cột 2: Tiện ích */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD3] space-y-1.5">
                        <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block text-[10px]">
                          TIỆN NGHI & TRANG BỊ MIỄN PHÍ
                        </span>
                        <ul className="space-y-1 text-gray-700">
                          {vehicle.features.map((feat, i) => (
                            <li key={i} className="flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              <span>{feat}</span>
                            </li>
                          ))}
                          <li className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            <span>Kèm 2 mũ bảo hiểm & áo mưa tiện lợi</span>
                          </li>
                        </ul>
                      </div>

                      {/* Cột 3: Chính sách */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD3] space-y-1.5">
                        <span className="font-bold text-[#6A1B1A] uppercase tracking-wider block text-[10px]">
                          CHÍNH SÁCH THỜI GIAN & HOÀN CỌC
                        </span>
                        <div><strong>Chu kỳ tính giờ:</strong> 24 giờ kể từ thời điểm nhận xe.</div>
                        <div>
                          <strong>Trả xe trễ:</strong> {(overduePointsPerHour * pointValueVnd).toLocaleString('vi-VN')}đ/giờ ({overduePointsPerHour} điểm/giờ, quá 6 tiếng tính 1 ngày).
                        </div>
                        <div><strong>Hoàn tiền cọc:</strong> 100% bằng tiền mặt hoặc chuyển khoản ngay khi nhận lại xe.</div>
                        <div><strong>Đổi xe khác:</strong> Miễn phí trong 30 phút nếu quý khách không ưng ý.</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Bảng phụ thu minh bạch & chính sách */}
        <div className="mt-12 bg-white border border-[#E8DDD3] rounded-3xl p-6 sm:p-8 shadow-sm">
          <h4 className="font-serif font-bold text-xl text-[#6A1B1A] mb-4">
            CHÍNH SÁCH BẢO VỆ KHÁCH HÀNG & PHỤ THU MINH BẠCH
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-700">
            <div className="space-y-2">
              <span className="font-bold text-gray-900 block text-sm">✦ Thủ tục giao nhận:</span>
              <p className="leading-relaxed">
                Khách chỉ cần xuất trình CCCD hoặc Hộ chiếu để đối chiếu thông tin và chụp ảnh lưu trữ. Hoàng Anh cam kết tuyệt đối không giữ giấy tờ tùy thân gốc của du khách.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-gray-900 block text-sm">✦ Phí giao nhận tận nơi:</span>
              <p className="leading-relaxed">
                Miễn phí giao xe tại cửa hàng 119/7 Hoàng Hoa Thám và các khách sạn bán kính 1km. Phí giao tại bến tàu Cầu Đá hoặc bến xe chỉ từ 20.000đ - 30.000đ/chuyến.
              </p>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-gray-900 block text-sm">✦ Cứu hộ 24/7 toàn Vũng Tàu:</span>
              <p className="leading-relaxed">
                Nếu xe gặp sự cố thủng lốp, hỏng hóc giữa đường, gọi ngay hotline <strong>0934 355 577</strong>. Đội cứu hộ Hoàng Anh sẽ có mặt trong vòng 15-20 phút để đổi xe mới ngay lập tức.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
