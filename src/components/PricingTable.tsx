import React, { useState } from 'react';
import { Vehicle } from '../types/rental';
import { Sparkles, Check, ChevronDown, ChevronUp, Bike, Zap, Volume2, ShieldCheck, HelpCircle } from 'lucide-react';

interface PricingTableProps {
  vehicles: Vehicle[];
  onSelectVehicle: (vehicle: Vehicle) => void;
}

type PricingPeriod = 'day' | 'week' | 'month' | 'holiday';

export const PricingTable: React.FC<PricingTableProps> = ({
  vehicles,
  onSelectVehicle
}) => {
  const [period, setPeriod] = useState<PricingPeriod>('day');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const getPrice = (v: Vehicle) => {
    switch (period) {
      case 'week':
        return {
          amount: v.pricePerWeek,
          label: '/tuần (7 ngày)',
          saving: 'Tiết kiệm ~15%'
        };
      case 'month':
        return {
          amount: v.pricePerMonth,
          label: '/tháng (30 ngày)',
          saving: 'Tiết kiệm ~35%'
        };
      case 'holiday':
        return {
          amount: v.holidayPrice,
          label: '/ngày (Dịp Lễ/Tết)',
          saving: null
        };
      case 'day':
      default:
        return {
          amount: v.pricePerDay,
          label: '/ngày (24 giờ)',
          saving: null
        };
    }
  };

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>MINH BẠCH & CÔNG KHAI</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#6A1B1A]">
            Bảng Giá Thuê Xe & Thiết Bị Niêm Yết
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/80 leading-relaxed">
            Cam kết không phát sinh phụ phí ẩn. Giá đã bao gồm 2 mũ bảo hiểm đạt chuẩn, áo mưa và dịch vụ giao xe miễn phí tận khách sạn.
          </p>
        </div>

        {/* Animated Pricing Period Tabs */}
        <div className="flex justify-center mb-10">
          <div className="p-1.5 rounded-xl bg-[#E8DDD3] flex items-center gap-1 max-w-md w-full shadow-inner">
            <button
              onClick={() => setPeriod('day')}
              className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer text-center ${
                period === 'day'
                  ? 'bg-[#6A1B1A] text-white shadow-md'
                  : 'text-[#2C2C2C]/75 hover:text-[#6A1B1A]'
              }`}
            >
              Theo Ngày
            </button>

            <button
              onClick={() => setPeriod('week')}
              className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer text-center relative ${
                period === 'week'
                  ? 'bg-[#6A1B1A] text-white shadow-md'
                  : 'text-[#2C2C2C]/75 hover:text-[#6A1B1A]'
              }`}
            >
              Theo Tuần
              <span className="absolute -top-2 right-1 px-1.5 py-0.2 rounded-full bg-[#D4AF37] text-[#521312] text-[9px] font-bold">
                -15%
              </span>
            </button>

            <button
              onClick={() => setPeriod('month')}
              className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer text-center relative ${
                period === 'month'
                  ? 'bg-[#6A1B1A] text-white shadow-md'
                  : 'text-[#2C2C2C]/75 hover:text-[#6A1B1A]'
              }`}
            >
              Theo Tháng
              <span className="absolute -top-2 right-1 px-1.5 py-0.2 rounded-full bg-[#D4AF37] text-[#521312] text-[9px] font-bold">
                -35%
              </span>
            </button>

            <button
              onClick={() => setPeriod('holiday')}
              className={`flex-1 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer text-center ${
                period === 'holiday'
                  ? 'bg-[#6A1B1A] text-white shadow-md'
                  : 'text-[#2C2C2C]/75 hover:text-[#6A1B1A]'
              }`}
            >
              Lễ / Tết
            </button>
          </div>
        </div>

        {/* Pricing Cards Table */}
        <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl shadow-md overflow-hidden">
          <div className="divide-y divide-[#E8DDD3]">
            {vehicles.map((v) => {
              const priceInfo = getPrice(v);
              const isExpanded = expandedId === v.id;

              return (
                <div
                  key={v.id}
                  className="p-5 md:p-6 transition-colors hover:bg-[#FAF8F5] duration-200"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    {/* Vehicle info */}
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-[#6A1B1A]/10 text-[#6A1B1A] flex items-center justify-center shrink-0">
                        {v.category === 'motorbike' ? (
                          <Bike className="w-6 h-6" />
                        ) : v.category === 'electric_bike' ? (
                          <Zap className="w-6 h-6" />
                        ) : (
                          <Volume2 className="w-6 h-6" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif font-bold text-[#6A1B1A] text-base md:text-lg">
                            {v.name}
                          </h3>
                          <span className="px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E8DDD3] text-[11px] font-mono text-[#2C2C2C]/70">
                            {v.plateNumber}
                          </span>
                        </div>
                        <p className="text-xs text-[#2C2C2C]/75 mt-0.5 line-clamp-1">
                          {v.engineSpecs}
                        </p>
                      </div>
                    </div>

                    {/* Price and Badges */}
                    <div className="flex items-center justify-between md:justify-end gap-6 shrink-0">
                      <div className="text-left md:text-right">
                        {priceInfo.saving && (
                          <span className="inline-block px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#6A1B1A] text-[10px] font-bold mb-1">
                            {priceInfo.saving}
                          </span>
                        )}
                        <div className="text-xl md:text-2xl font-serif font-bold text-[#6A1B1A] tabular-nums">
                          {priceInfo.amount.toLocaleString('vi-VN')}đ
                        </div>
                        <span className="text-[11px] text-[#2C2C2C]/60 block">
                          {priceInfo.label}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleExpand(v.id)}
                          className="p-2 rounded-lg border border-[#E8DDD3] hover:bg-white text-[#2C2C2C]/70 transition-colors cursor-pointer"
                          title="Xem thông số kỹ thuật chi tiết"
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => onSelectVehicle(v)}
                          className="golden-shine px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer"
                        >
                          Thuê Xe
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expandable Specifications Area */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-[#E8DDD3]/80 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-[#FAF8F5]/80 p-4 rounded-xl animate-in fade-in duration-200">
                      <div>
                        <span className="font-bold text-[#6A1B1A] block mb-1">Thông số vận hành:</span>
                        <div className="text-[#2C2C2C]/80 space-y-1">
                          <div>Thương hiệu: {v.brand}</div>
                          <div>Mức tiêu hao: {v.fuelType}</div>
                          <div>Tiền cọc giữ xe: {v.deposit.toLocaleString('vi-VN')}đ</div>
                        </div>
                      </div>

                      <div>
                        <span className="font-bold text-[#6A1B1A] block mb-1">Quy trình bảo dưỡng:</span>
                        <div className="text-[#2C2C2C]/80 space-y-1">
                          <div>Km hiện tại: {v.currentKm.toLocaleString('vi-VN')} km</div>
                          <div>Thay nhớt định kỳ mỗi: {v.oilChangeIntervalKm.toLocaleString('vi-VN')} km</div>
                          <div className="text-emerald-700 font-medium">✓ Đã kiểm tra phanh, lốp & điện</div>
                        </div>
                      </div>

                      <div>
                        <span className="font-bold text-[#6A1B1A] block mb-1">Trang bị bàn giao:</span>
                        <div className="text-[#2C2C2C]/80 space-y-1">
                          <div>✓ 2 Nón bảo hiểm sạch sẽ</div>
                          <div>✓ 2 Áo mưa & Kẹp điện thoại</div>
                          <div>✓ Hợp đồng thuê xe minh bạch</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Rental Policies Note */}
        <div className="mt-8 p-6 rounded-2xl bg-[#6A1B1A]/5 border border-[#6A1B1A]/15 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div>
            <h4 className="font-serif font-bold text-[#6A1B1A] text-sm mb-1">Thủ tục đơn giản</h4>
            <p className="text-[#2C2C2C]/75">
              Chỉ cần chụp ảnh CCCD hoặc Giấy phép lái xe đối chiếu. Không giữ giấy tờ gốc của du khách.
            </p>
          </div>
          <div>
            <h4 className="font-serif font-bold text-[#6A1B1A] text-sm mb-1">Giao xe tận nơi</h4>
            <p className="text-[#2C2C2C]/75">
              Giao xe miễn phí trong bán kính 7km tại Bãi Trước, Bãi Sau, Bến tàu cánh ngầm, Khách sạn trung tâm.
            </p>
          </div>
          <div>
            <h4 className="font-serif font-bold text-[#6A1B1A] text-sm mb-1">Cứu hộ 24/7</h4>
            <p className="text-[#2C2C2C]/75">
              Đội ngũ kỹ thuật viên sẵn sàng có mặt xử lý sự cố thủng lốp, hết xăng hoặc đổi xe mới trong 15 phút.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
