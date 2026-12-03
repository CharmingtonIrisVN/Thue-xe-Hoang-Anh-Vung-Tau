import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Vehicle, RentalBooking, ActiveTab, StoreLocationConfig } from '../types/rental';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { BookingModal } from '../components/BookingModal';
import { UserProfile } from '../components/LoginModal';
import {
  Calendar,
  Clock,
  Search,
  Filter,
  CheckCircle2,
  AlertCircle,
  Bike,
  Zap,
  Volume2,
  X,
  Award,
  MapPin
} from 'lucide-react';

interface BookingPageProps {
  vehicles: Vehicle[];
  bookings: RentalBooking[];
  storeLocation?: StoreLocationConfig;
  userPoints: number;
  currentUser?: UserProfile | null;
  pointValueVnd?: number;
  rewardRatePercent?: number;
  holdMinutes?: number;
  promoDiscountPercent?: number;
  initialCategoryFilter?: string;
  onConfirmBooking: (booking: RentalBooking) => void;
  onNavigate: (tab: ActiveTab) => void;
  onViewLiveMap?: (booking: RentalBooking) => void;
}

export const BookingPage: React.FC<BookingPageProps> = ({
  vehicles,
  bookings,
  storeLocation,
  userPoints,
  currentUser = null,
  pointValueVnd = 1000,
  rewardRatePercent = 10,
  holdMinutes = 5,
  promoDiscountPercent = 10,
  initialCategoryFilter = 'all',
  onConfirmBooking,
  onNavigate,
  onViewLiveMap
}) => {
  const formRef = useRef<HTMLDivElement>(null);

  // Search parameters
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [startTime, setStartTime] = useState('08:00');
  const [endDate, setEndDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [endTime, setEndTime] = useState('18:00');
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategoryFilter || 'all');
  const [quantity, setQuantity] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Search & Loading state
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [formError, setFormError] = useState<string>('');

  // Selected vehicle for booking or details
  const [activeBookingVehicleId, setActiveBookingVehicleId] = useState<string | undefined>(undefined);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [detailVehicle, setDetailVehicle] = useState<Vehicle | null>(null);

  // Active hold timers stored in localStorage
  // Key: vehicleId -> expiry timestamp (ms)
  const [activeHolds, setActiveHolds] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('ha_vehicle_holds_v3');
      if (!saved) return {};
      const parsed = JSON.parse(saved);
      const now = Date.now();
      const valid: Record<string, number> = {};
      Object.keys(parsed).forEach((k) => {
        if (parsed[k] > now) valid[k] = parsed[k];
      });
      return valid;
    } catch {
      return {};
    }
  });

  // Prune holds every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      setActiveHolds((prev) => {
        let changed = false;
        const next: Record<string, number> = {};
        Object.entries(prev).forEach(([id, expiry]) => {
          if (expiry > now) {
            next[id] = expiry;
          } else {
            changed = true;
          }
        });
        if (changed) {
          localStorage.setItem('ha_vehicle_holds_v3', JSON.stringify(next));
          return next;
        }
        return prev;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (initialCategoryFilter) {
      setSelectedCategory(initialCategoryFilter);
    }
  }, [initialCategoryFilter]);

  const scrollToSearch = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (end.getTime() <= start.getTime()) {
      setFormError('Ngày & giờ trả xe phải sau thời gian nhận xe ít nhất 1 giờ.');
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    // Simulate backend verification query
    setTimeout(() => {
      setIsLoading(false);
    }, 450);
  };

  // Filter vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      // Category filter
      if (selectedCategory !== 'all') {
        if (selectedCategory === 'motorbike' && v.category !== 'motorbike') return false;
        if (selectedCategory === 'tay_ga' && v.type !== 'tay_ga') return false;
        if (selectedCategory === 'xe_so' && v.type !== 'xe_so') return false;
        if (selectedCategory === 'dien' && v.category !== 'electric_bike') return false;
        if (selectedCategory === 'loa' && v.category !== 'speaker') return false;
      }

      // Search text
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = v.name.toLowerCase().includes(q);
        const matchesPlate = v.plateNumber.toLowerCase().includes(q);
        const matchesBrand = v.brand.toLowerCase().includes(q);
        if (!matchesName && !matchesPlate && !matchesBrand) return false;
      }

      return true;
    });
  }, [vehicles, selectedCategory, searchQuery]);

  const handleOpenBooking = (vehicleId: string) => {
    const target = vehicles.find((v) => v.id === vehicleId);
    if (!target || target.status === 'maintenance') return;

    // Put a configured holdMinutes lock on this vehicle
    const expiry = Date.now() + Math.max(1, holdMinutes) * 60 * 1000;
    const nextHolds = { ...activeHolds, [vehicleId]: expiry };
    setActiveHolds(nextHolds);
    localStorage.setItem('ha_vehicle_holds_v3', JSON.stringify(nextHolds));

    setActiveBookingVehicleId(vehicleId);
    setIsBookingModalOpen(true);
  };

  const handleBookingConfirmed = (newBooking: RentalBooking) => {
    // Clear hold
    const nextHolds = { ...activeHolds };
    delete nextHolds[newBooking.vehicleId];
    setActiveHolds(nextHolds);
    localStorage.setItem('ha_vehicle_holds_v3', JSON.stringify(nextHolds));

    setIsBookingModalOpen(false);
    onConfirmBooking(newBooking);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 5.2. Khu vực A – Banner */}
      <PageHeaderBanner
        badge="Dịch Vụ Cho Thuê Cao Cấp Hoàng Anh"
        title="ĐẶT THUÊ XE MÁY VŨNG TÀU"
        highlightText="100% XE ĐỜI MỚI"
        description="Lựa chọn phương tiện phù hợp, chủ động thời gian và trải nghiệm Vũng Tàu theo cách của bạn. Cam kết giao xe tận nơi chỉ sau 10 phút, không giữ CCCD gốc."
        breadcrumbItems={[{ label: 'Đặt thuê xe' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'TÌM XE CÒN TRỐNG',
          onClick: scrollToSearch,
          icon: <Search className="w-4 h-4" />
        }}
      />

      {/* 5.2. Khu vực B – Form tìm xe */}
      <section ref={formRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-[#521312] border-2 border-[#D4AF37] rounded-3xl p-5 sm:p-7 shadow-2xl text-white">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-[#D4AF37]">
              <Search className="w-5 h-5" />
              <h2 className="text-base sm:text-lg font-serif font-bold uppercase tracking-wider text-white">
                Tra Cứu & Đặt Giữ Xe Còn Trống Theo Giờ
              </h2>
            </div>
            <span className="text-xs text-white/70">
              ✦ Giữ xe {holdMinutes} phút · Hoàn 100% cọc ngay khi trả xe ✦
            </span>
          </div>

          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 sm:gap-4">
            {/* Ngày nhận */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/90 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Ngày nhận xe</span>
              </label>
              <input
                type="date"
                value={startDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-[#3D0A0B] border border-[#D4AF37]/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#F6DD86]"
                required
              />
            </div>

            {/* Giờ nhận */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/90 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Giờ nhận xe</span>
              </label>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full bg-[#3D0A0B] border border-[#D4AF37]/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#F6DD86] cursor-pointer"
              >
                {Array.from({ length: 33 }).map((_, i) => {
                  const hour = Math.floor(i / 2) + 6;
                  if (hour > 22) return null;
                  const minute = i % 2 === 0 ? '00' : '30';
                  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
                  return <option key={time} value={time}>{time}</option>;
                })}
              </select>
            </div>

            {/* Ngày trả */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/90 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Ngày trả xe</span>
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-[#3D0A0B] border border-[#D4AF37]/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#F6DD86]"
                required
              />
            </div>

            {/* Giờ trả */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/90 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Giờ trả xe</span>
              </label>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full bg-[#3D0A0B] border border-[#D4AF37]/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#F6DD86] cursor-pointer"
              >
                {Array.from({ length: 33 }).map((_, i) => {
                  const hour = Math.floor(i / 2) + 6;
                  if (hour > 22) return null;
                  const minute = i % 2 === 0 ? '00' : '30';
                  const time = `${hour.toString().padStart(2, '0')}:${minute}`;
                  return <option key={time} value={time}>{time}</option>;
                })}
              </select>
            </div>

            {/* Loại phương tiện */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-white/90 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Loại phương tiện</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-[#3D0A0B] border border-[#D4AF37]/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#F6DD86] cursor-pointer"
              >
                <option value="all">Tất cả phương tiện</option>
                <option value="motorbike">Tất cả xe máy</option>
                <option value="tay_ga">Xe tay ga (SH, Air Blade...)</option>
                <option value="xe_so">Xe số (Wave, Future...)</option>
                <option value="dien">Xe đạp & máy điện</option>
                <option value="loa">Loa kéo bãi biển</option>
              </select>
            </div>

            {/* Nút tìm kiếm */}
            <div className="space-y-1 flex flex-col justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="golden-shine w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2 h-[41px]"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#521312] border-t-transparent rounded-full animate-spin" />
                    <span>ĐANG TÌM...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>TÌM XE TRỐNG</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {formError && (
            <div className="mt-3 p-3 rounded-xl bg-red-950/70 border border-red-500/60 text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
        </div>
      </section>

      {/* 5.3. Khu vực C – Danh Sách Xe & Bộ Lọc Nhanh */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-[#E8DDD3]">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'motorbike', label: 'Xe máy' },
              { id: 'tay_ga', label: 'Xe tay ga' },
              { id: 'xe_so', label: 'Xe số' },
              { id: 'dien', label: 'Xe đạp điện' },
              { id: 'loa', label: 'Loa kéo' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  selectedCategory === tab.id
                    ? 'bg-[#6A1B1A] text-white shadow-md border border-[#D4AF37]'
                    : 'bg-white border border-[#E8DDD3] text-[#2C2C2C] hover:border-[#D4AF37]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search box by name */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên xe, biển số..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E8DDD3] rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* Notice of vehicle count */}
        <div className="py-4 flex items-center justify-between text-xs text-gray-600">
          <div>
            Tìm thấy <strong className="text-[#6A1B1A]">{filteredVehicles.length}</strong> phương tiện phù hợp
            {hasSearched && (
              <span className="text-[#D4AF37] font-semibold ml-2">
                (Từ {startTime} ngày {startDate} đến {endTime} ngày {endDate})
              </span>
            )}
          </div>
          <div className="text-[11px] text-[#6A1B1A] font-medium hidden sm:block">
            ✦ Miễn phí 2 nón bảo hiểm · Áo mưa · Giá đỡ điện thoại
          </div>
        </div>

        {/* Vehicle Cards Grid */}
        {filteredVehicles.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E8DDD3] p-12 text-center max-w-xl mx-auto my-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#FAF8F5] border border-[#D4AF37] flex items-center justify-center mx-auto text-[#6A1B1A] mb-4">
              <Bike className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#6A1B1A] mb-2">
              Không tìm thấy xe phù hợp với thời gian đã chọn
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6">
              Vui lòng thay đổi ngày, giờ hoặc lựa chọn dòng xe khác trong danh mục để tiếp tục hành trình.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
            >
              Xem tất cả xe đang có
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
            {filteredVehicles.map((vehicle) => {
              const holdExpiry = activeHolds[vehicle.id];
              const isHeld = holdExpiry && holdExpiry > Date.now();
              const reqStartMs = new Date(`${startDate}T${startTime}:00`).getTime();
              const reqEndMs = new Date(`${endDate}T${endTime}:00`).getTime();
              const hasTimeOverlap = bookings.some((b) => {
                if (b.vehicleId !== vehicle.id) return false;
                if (b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') return false;
                const bStartMs = new Date(`${b.startDate}T${b.startTime || '08:00'}:00`).getTime();
                const bEndMs = new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
                return reqStartMs < bEndMs && reqEndMs > bStartMs;
              });
              const isMaintenance = vehicle.status === 'maintenance';
              const isAvailable = vehicle.status === 'available' && !isHeld && !hasTimeOverlap;
              const activeBooking = bookings.find(
                (b) => b.vehicleId === vehicle.id && b.rentalStatus === 'active'
              );

              return (
                <div
                  key={vehicle.id}
                  className="card-luxury overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    {/* Visual / Header of Card */}
                    <div className="relative h-48 bg-gradient-to-br from-[#420C0E] to-[#6A1B1A] p-4 flex flex-col justify-between text-white overflow-hidden">
                      <div className="flex items-center justify-between relative z-10">
                        {vehicle.badge ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#521312] uppercase tracking-wider shadow">
                            {vehicle.badge}
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-white backdrop-blur-sm">
                            {vehicle.brand}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono text-[#F4E8C1] bg-black/40 px-2 py-0.5 rounded-md border border-white/10">
                            {vehicle.plateNumber}
                          </span>
                        </div>
                      </div>

                      {/* Icon / Emblem */}
                      <div className="flex items-center justify-center py-2 relative z-10">
                        <div className="w-20 h-20 rounded-full bg-white/10 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6DD86] group-hover:scale-110 transition-transform duration-300">
                          {vehicle.category === 'electric_bike' ? (
                            <Zap className="w-10 h-10" />
                          ) : vehicle.category === 'speaker' ? (
                            <Volume2 className="w-10 h-10" />
                          ) : (
                            <Bike className="w-10 h-10" />
                          )}
                        </div>
                      </div>

                      {/* Status pill bottom left */}
                      <div className="flex items-center justify-between text-[11px] relative z-10 gap-2">
                        {isMaintenance ? (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                            <AlertCircle className="w-3 h-3" />
                            Đang bảo trì
                          </span>
                        ) : isAvailable ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            Còn xe sẵn sàng
                          </span>
                        ) : isHeld ? (
                          <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
                            <Clock className="w-3 h-3" />
                            Đang giữ xe {holdMinutes} phút
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-300 font-medium">
                            <AlertCircle className="w-3 h-3" />
                            {hasTimeOverlap ? 'Trùng lịch thuê' : 'Đang cho thuê'}
                          </span>
                        )}

                        {activeBooking && onViewLiveMap ? (
                          <button
                            type="button"
                            onClick={() => onViewLiveMap(activeBooking)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D4AF37] text-[#521312] font-bold text-[10px] hover:bg-[#F4E8C1] transition-colors cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" />
                            <span>View Map</span>
                          </button>
                        ) : (
                          <span className="text-white/80 font-mono text-[10px]">
                            Hoàn 100% Cọc
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3.5">
                      <div>
                        <h3 className="font-serif font-bold text-base sm:text-lg text-[#6A1B1A] group-hover:text-[#D4AF37] transition-colors leading-snug">
                          {vehicle.name}
                        </h3>
                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">
                          {vehicle.description}
                        </p>
                      </div>

                      {/* Specs */}
                      <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5 text-xs text-gray-700">
                        <div className="flex items-start gap-1.5">
                          <span className="font-semibold text-[#6A1B1A] shrink-0">Động cơ:</span>
                          <span className="text-gray-600 truncate">{vehicle.engineSpecs}</span>
                        </div>
                        <div className="flex items-start gap-1.5">
                          <span className="font-semibold text-[#6A1B1A] shrink-0">Nhiên liệu:</span>
                          <span className="text-gray-600 truncate">{vehicle.fuelType}</span>
                        </div>
                      </div>

                      {/* Features pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {vehicle.features.slice(0, 3).map((feat, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 rounded-md bg-[#F4E8C1]/50 text-[#6A1B1A] text-[10px] font-medium border border-[#D4AF37]/30"
                          >
                            ✓ {feat}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom / Price & Actions */}
                  <div className="p-5 pt-0 border-t border-[#E8DDD3] mt-3">
                    <div className="flex items-baseline justify-between py-3">
                      <div>
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Giá thuê ngày</span>
                        <span className="font-serif font-bold text-xl text-[#6A1B1A]">
                          {vehicle.pricePerDay.toLocaleString('vi-VN')}đ
                        </span>
                        <span className="text-xs text-gray-500">/ngày</span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 uppercase tracking-wider block">Tiền cọc</span>
                        <span className="text-xs font-bold text-gray-700">
                          {vehicle.deposit.toLocaleString('vi-VN')}đ
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setDetailVehicle(vehicle)}
                        className="py-2.5 px-3 rounded-xl border border-[#D4AF37] text-[#6A1B1A] text-xs font-semibold hover:bg-[#D4AF37]/15 transition-colors cursor-pointer text-center"
                      >
                        Xem chi tiết
                      </button>

                      <button
                        onClick={() => handleOpenBooking(vehicle.id)}
                        disabled={!isAvailable}
                        className={`py-2.5 px-3 rounded-xl font-serif font-bold text-xs uppercase tracking-wider transition-all text-center cursor-pointer ${
                          isAvailable
                            ? 'golden-shine bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md hover:shadow-lg'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {isMaintenance ? 'BẢO TRÌ' : isAvailable ? 'ĐẶT THUÊ' : isHeld ? 'ĐANG GIỮ' : hasTimeOverlap ? 'TRÙNG LỊCH' : 'ĐÃ ĐẶT'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Detail Modal for Vehicle Specifications */}
      {detailVehicle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setDetailVehicle(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-[#D4AF37] tracking-wider mb-2">
              <Award className="w-4 h-4 text-[#D4AF37]" />
              <span>THÔNG SỐ XE HOÀNG ANH VŨNG TÀU</span>
            </div>

            <h3 className="font-serif font-bold text-2xl text-[#6A1B1A] mb-1">
              {detailVehicle.name}
            </h3>
            <p className="text-xs font-mono text-[#D4AF37] font-semibold mb-4">
              Biển số kiểm soát: {detailVehicle.plateNumber} · {detailVehicle.brand}
            </p>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-600">Động cơ & Công nghệ:</span>
                  <span className="font-semibold text-gray-900 text-right">{detailVehicle.engineSpecs}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-600">Tiêu hao nhiên liệu / Pin:</span>
                  <span className="font-semibold text-gray-900 text-right">{detailVehicle.fuelType}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-600">Giá thuê ngày thường:</span>
                  <span className="font-bold text-[#6A1B1A] text-right">{detailVehicle.pricePerDay.toLocaleString('vi-VN')}đ / ngày</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-600">Giá thuê theo tuần (7 ngày):</span>
                  <span className="font-bold text-emerald-700 text-right">{detailVehicle.pricePerWeek.toLocaleString('vi-VN')}đ</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-600">Tiền cọc hoàn trả 100%:</span>
                  <span className="font-bold text-gray-900 text-right">{detailVehicle.deposit.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-2">Trang bị & Tiện ích đi kèm:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {detailVehicle.features.map((feat, i) => (
                    <div key={i} className="flex items-center gap-2 p-2 rounded-xl bg-amber-50/50 border border-[#D4AF37]/30 text-gray-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50/50 border border-[#D4AF37]/30 text-gray-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>2 Mũ bảo hiểm chất lượng</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50/50 border border-[#D4AF37]/30 text-gray-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span>Áo mưa & Giá đỡ điện thoại</span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#6A1B1A]/5 border border-[#6A1B1A]/20 text-[#6A1B1A] leading-relaxed">
                <strong>Cam kết Hoàng Anh:</strong> Xe luôn được thay nhớt định kỳ dưới 1.500km, rửa sạch bóng, đổ sẵn xăng ban đầu và bàn giao tận nơi tại khách sạn/bến tàu.
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8DDD3] flex gap-3">
              <button
                onClick={() => setDetailVehicle(null)}
                className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={() => {
                  const id = detailVehicle.id;
                  setDetailVehicle(null);
                  handleOpenBooking(id);
                }}
                className="flex-1 golden-shine py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl cursor-pointer"
              >
                ĐẶT XE NÀY NGAY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5.4. Popup đặt xe ba bước & 5.5 Giữ xe 5 phút */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        vehicles={vehicles}
        bookings={bookings}
        storeLocation={storeLocation}
        initialVehicleId={activeBookingVehicleId}
        initialSearchParams={{
          startDate,
          endDate,
          startTime,
          endTime,
          quantity
        }}
        userPoints={userPoints}
        currentUser={currentUser}
        pointValueVnd={pointValueVnd}
        rewardRatePercent={rewardRatePercent}
        holdMinutes={holdMinutes}
        promoDiscountPercent={promoDiscountPercent}
        onNavigateToWallet={() => {
          setIsBookingModalOpen(false);
          onNavigate('nap-diem');
        }}
        onConfirmBooking={handleBookingConfirmed}
      />
    </div>
  );
};
