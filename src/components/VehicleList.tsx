import React, { useState, useMemo } from 'react';
import { Vehicle, VehicleCategory, RentalBooking } from '../types/rental';
import { VehicleVisual } from './VehicleVisual';
import { Fuel, ShieldCheck, Sparkles, Eye, CheckCircle2, ChevronRight, Search, SlidersHorizontal, Info, X, MapPin } from 'lucide-react';

interface VehicleListProps {
  vehicles: Vehicle[];
  bookings?: RentalBooking[];
  onSelectVehicleForBooking: (vehicle: Vehicle) => void;
  onViewLiveMap?: (booking: RentalBooking) => void;
}

export const VehicleList: React.FC<VehicleListProps> = ({
  vehicles,
  bookings = [],
  onSelectVehicleForBooking,
  onViewLiveMap
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | VehicleCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [detailVehicle, setDetailVehicle] = useState<Vehicle | null>(null);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      // Category filter
      if (selectedCategory !== 'all' && v.category !== selectedCategory) {
        return false;
      }
      // Type filter (tay_ga, xe_so, etc.)
      if (typeFilter !== 'all' && v.type !== typeFilter) {
        return false;
      }
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = v.name.toLowerCase().includes(q);
        const matchBrand = v.brand.toLowerCase().includes(q);
        const matchPlate = v.plateNumber.toLowerCase().includes(q);
        return matchName || matchBrand || matchPlate;
      }
      return true;
    });
  }, [vehicles, selectedCategory, typeFilter, searchQuery]);

  return (
    <section id="vehicle-catalog" className="py-16 md:py-24 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>ĐỘI XE & THIẾT BỊ HOÀNG ANH</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#6A1B1A] tracking-tight">
            Danh Sách Xe Thuê & Loa Kéo Cao Cấp
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/80 leading-relaxed">
            100% phương tiện được bảo dưỡng thay nhớt định kỳ, rửa sạch sẽ trước khi bàn giao. Miễn phí 2 mũ bảo hiểm đạt chuẩn, 2 áo mưa tiện lợi và giá đỡ điện thoại.
          </p>
        </div>

        {/* Category Tabs & Filter Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E8DDD3]">
          
          {/* Main Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#E8DDD3]/50 w-full md:w-auto">
            <button
              onClick={() => {
                setSelectedCategory('all');
                setTypeFilter('all');
              }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#6A1B1A] text-white shadow-sm'
                  : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
              }`}
            >
              Tất Cả ({vehicles.length})
            </button>
            <button
              onClick={() => {
                setSelectedCategory('motorbike');
                setTypeFilter('all');
              }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'motorbike'
                  ? 'bg-[#6A1B1A] text-white shadow-sm'
                  : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
              }`}
            >
              Xe Máy ({vehicles.filter(v => v.category === 'motorbike').length})
            </button>
            <button
              onClick={() => {
                setSelectedCategory('electric_bike');
                setTypeFilter('all');
              }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'electric_bike'
                  ? 'bg-[#6A1B1A] text-white shadow-sm'
                  : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
              }`}
            >
              Xe Đạp Điện ({vehicles.filter(v => v.category === 'electric_bike').length})
            </button>
            <button
              onClick={() => {
                setSelectedCategory('speaker');
                setTypeFilter('all');
              }}
              className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === 'speaker'
                  ? 'bg-[#6A1B1A] text-white shadow-sm'
                  : 'text-[#2C2C2C]/70 hover:text-[#6A1B1A]'
              }`}
            >
              Loa Kéo Bãi Biển ({vehicles.filter(v => v.category === 'speaker').length})
            </button>
          </div>

          {/* Quick Search & Sub-type Filter */}
          <div className="flex items-center gap-3 w-full md:w-auto">
            {selectedCategory === 'motorbike' && (
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="bg-white border border-[#E8DDD3] rounded-lg px-3 py-2 text-xs font-medium text-[#2C2C2C] focus:outline-none focus:ring-1 focus:ring-[#D4AF37] cursor-pointer"
              >
                <option value="all">Tất cả loại xe máy</option>
                <option value="tay_ga">Xe tay ga (SH, Air Blade, Vision...)</option>
                <option value="xe_so">Xe số (Wave, Future...)</option>
              </select>
            )}

            <div className="relative flex-1 md:w-60">
              <Search className="w-4 h-4 text-[#2C2C2C]/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm tên xe, biển số..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#E8DDD3] rounded-lg text-xs placeholder:text-[#2C2C2C]/40 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Vehicles Grid */}
        {filteredVehicles.length === 0 ? (
          <div className="text-center py-16 bg-[#FFFDF9] rounded-[18px] border border-[#E8DDD3] p-8">
            <Info className="w-10 h-10 text-[#C5A059] mx-auto mb-3" />
            <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
              Không tìm thấy phương tiện phù hợp
            </h3>
            <p className="text-sm text-[#2C2C2C]/70 mt-1 max-w-md mx-auto">
              Vui lòng thử tìm với từ khóa khác hoặc gọi trực tiếp Hotline 0934 355 577 để được kiểm tra kho xe ngay lập tức.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setTypeFilter('all');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-lg bg-[#6A1B1A] text-white text-xs font-semibold cursor-pointer"
            >
              Xem tất cả xe
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7 items-stretch">
            {filteredVehicles.map((vehicle) => {
              const isAvailable = vehicle.status === 'available';
              const isMaintenance = vehicle.status === 'maintenance';
              const activeBooking = bookings.find(
                (b) => b.vehicleId === vehicle.id && b.rentalStatus === 'active'
              );

              return (
                <div
                  key={vehicle.id}
                  className="card-luxury group flex flex-col justify-between overflow-hidden relative cursor-default"
                >
                  {/* Vehicle Visual Header */}
                  <div className="relative">
                    <VehicleVisual
                      category={vehicle.category}
                      name={vehicle.name}
                      badge={vehicle.badge}
                      plateNumber={vehicle.plateNumber}
                    />

                    {/* Quick View Button on Hover */}
                    <button
                      onClick={() => setDetailVehicle(vehicle)}
                      className="absolute bottom-3 right-3 z-20 px-3 py-1.5 rounded-lg bg-[#FAF8F5]/90 hover:bg-white text-[#6A1B1A] text-xs font-semibold backdrop-blur-md shadow-md opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Chi tiết</span>
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      {/* Sub-label & Status */}
                      <div className="flex items-center justify-between gap-2 text-xs mb-1.5 text-[#2C2C2C]/60">
                        <span className="font-medium">
                          {vehicle.category === 'motorbike'
                            ? vehicle.type === 'tay_ga'
                              ? 'Xe Tay Ga'
                              : 'Xe Số'
                            : vehicle.category === 'electric_bike'
                            ? 'Xe Đạp Điện Eco'
                            : 'Loa Kéo Bãi Biển'}
                        </span>
                        <div className="flex items-center gap-2 font-medium flex-wrap justify-end">
                          {isAvailable ? (
                            <span className="text-emerald-700 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                              Sẵn sàng nhận xe
                            </span>
                          ) : isMaintenance ? (
                            <span className="text-red-700 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                              Đang bảo trì
                            </span>
                          ) : (
                            <span className="text-amber-700 flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-amber-500 inline-block animate-pulse" />
                              Đang cho thuê
                            </span>
                          )}

                          {activeBooking && onViewLiveMap && (
                            <button
                              type="button"
                              onClick={() => onViewLiveMap(activeBooking)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#6A1B1A]/10 hover:bg-[#6A1B1A] text-[#6A1B1A] hover:text-[#F6DD86] border border-[#6A1B1A]/25 text-[11px] font-bold transition-colors cursor-pointer"
                              title="Xem vị trí trực tiếp trên Google Maps"
                            >
                              <MapPin className="w-3 h-3 text-[#C5A059]" />
                              <span>View Map</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Title in Burgundy */}
                      <h3
                        onClick={() => setDetailVehicle(vehicle)}
                        className="text-lg font-serif font-bold text-[#6A1B1A] line-clamp-1 group-hover:text-[#832423] transition-colors cursor-pointer"
                        title={vehicle.name}
                      >
                        {vehicle.name}
                      </h3>

                      {/* Engine Specs */}
                      <p className="text-xs text-[#2C2C2C]/75 line-clamp-2 mt-1.5 leading-relaxed">
                        {vehicle.engineSpecs}
                      </p>

                      {/* Key features bullets */}
                      <div className="mt-3 space-y-1 text-xs text-[#2C2C2C]/80">
                        {vehicle.features.slice(0, 2).map((feat, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 line-clamp-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Pricing & CTA Button */}
                    <div className="pt-3 border-t border-[#E8DDD3] flex items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] text-[#2C2C2C]/60">Giá thuê ngày</div>
                        <div className="text-lg md:text-xl font-serif font-bold text-[#6A1B1A] tabular-nums">
                          {vehicle.pricePerDay.toLocaleString('vi-VN')}đ
                          <span className="text-xs font-sans font-normal text-[#2C2C2C]/70">/24h</span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isMaintenance}
                        onClick={() => onSelectVehicleForBooking(vehicle)}
                        className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                          isMaintenance
                            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                            : 'golden-shine bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] shadow-md hover:shadow-lg cursor-pointer'
                        }`}
                      >
                        <span>{isMaintenance ? 'Đang Bảo Trì' : 'Đặt Thuê'}</span>
                        {!isMaintenance && <ChevronRight className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Vehicle Detail Modal */}
      {detailVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            {/* Modal Header Visual */}
            <div className="relative">
              <VehicleVisual
                category={detailVehicle.category}
                name={detailVehicle.name}
                badge={detailVehicle.badge}
                plateNumber={detailVehicle.plateNumber}
              />
              <button
                onClick={() => setDetailVehicle(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <div className="text-xs font-semibold text-[#D4AF37] uppercase tracking-wider">
                  THÔNG TIN CHI TIẾT
                </div>
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  {detailVehicle.name}
                </h3>
                <p className="text-sm text-[#2C2C2C]/80 mt-1 leading-relaxed">
                  {detailVehicle.description}
                </p>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs">
                <div>
                  <span className="text-[#2C2C2C]/60 block">Biển số xe:</span>
                  <span className="font-mono font-bold text-[#6A1B1A]">{detailVehicle.plateNumber}</span>
                </div>
                <div>
                  <span className="text-[#2C2C2C]/60 block">Thương hiệu:</span>
                  <span className="font-semibold text-[#2C2C2C]">{detailVehicle.brand}</span>
                </div>
                <div>
                  <span className="text-[#2C2C2C]/60 block">Nhiên liệu / Nguồn:</span>
                  <span className="font-medium text-[#2C2C2C]">{detailVehicle.fuelType}</span>
                </div>
                <div>
                  <span className="text-[#2C2C2C]/60 block">Tiền cọc giữ xe:</span>
                  <span className="font-bold text-[#D4AF37]">{detailVehicle.deposit.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              {/* Full Features */}
              <div>
                <div className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider mb-2">
                  Trang Bị & Tiện Ích Kèm Theo
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {detailVehicle.features.map((feat, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-[#2C2C2C]/85">
                      <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 text-[#2C2C2C]/85">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>2 Mũ bảo hiểm cao cấp</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#2C2C2C]/85">
                    <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0" />
                    <span>2 Áo mưa & Giá gắn điện thoại</span>
                  </div>
                </div>
              </div>

              {/* Pricing breakdown */}
              <div className="p-3.5 rounded-xl bg-[#6A1B1A]/5 border border-[#6A1B1A]/15 flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#2C2C2C]/70">Giá thuê theo ngày</div>
                  <div className="text-2xl font-serif font-bold text-[#6A1B1A]">
                    {detailVehicle.pricePerDay.toLocaleString('vi-VN')}đ
                    <span className="text-xs font-normal text-[#2C2C2C]/70 font-sans">/24 giờ</span>
                  </div>
                </div>
                <div className="text-right text-xs text-[#2C2C2C]/70">
                  <div>Thuê tuần: <span className="font-bold text-[#6A1B1A]">{detailVehicle.pricePerWeek.toLocaleString('vi-VN')}đ</span></div>
                  <div>Thuê tháng: <span className="font-bold text-[#6A1B1A]">{detailVehicle.pricePerMonth.toLocaleString('vi-VN')}đ</span></div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-4 bg-[#FAF8F5] border-t border-[#E8DDD3] flex items-center justify-between gap-3 flex-wrap">
              <div>
                {(() => {
                  const detailActiveBooking = bookings.find(
                    (b) => b.vehicleId === detailVehicle.id && b.rentalStatus === 'active'
                  );
                  if (!detailActiveBooking || !onViewLiveMap) return null;
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailVehicle(null);
                        onViewLiveMap(detailActiveBooking);
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#6A1B1A]/30 bg-white hover:bg-[#6A1B1A] text-[#6A1B1A] hover:text-[#F6DD86] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>View Map (Live Location)</span>
                    </button>
                  );
                })()}
              </div>
              <div className="flex items-center gap-3 ml-auto">
                <button
                  onClick={() => setDetailVehicle(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#2C2C2C]/70 hover:text-[#2C2C2C] cursor-pointer"
                >
                  Đóng
                </button>
                <button
                  type="button"
                  disabled={detailVehicle.status === 'maintenance'}
                  onClick={() => {
                    const target = detailVehicle;
                    setDetailVehicle(null);
                    onSelectVehicleForBooking(target);
                  }}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
                    detailVehicle.status === 'maintenance'
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'golden-shine bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] cursor-pointer shadow'
                  }`}
                >
                  {detailVehicle.status === 'maintenance' ? 'Xe Đang Bảo Trì' : 'Tiến Hành Đặt Xe'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
