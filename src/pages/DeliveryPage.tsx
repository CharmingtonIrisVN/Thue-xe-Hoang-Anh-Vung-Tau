import React, { useMemo, useRef, useState } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { GoogleMapsLocationPicker } from '../components/GoogleMapsLocationPicker';
import { LocationSelectionModal } from '../components/LocationSelectionModal';
import {
  buildGoogleMapsDirectionsUrl,
  checkDeliveryRegionSupport
} from '../utils/locationService';
import {
  DeliveryRequest,
  RentalLocation,
  StoreLocationConfig,
  Vehicle,
  ActiveTab
} from '../types/rental';
import {
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  AlertCircle,
  Navigation,
  Compass,
  Building,
  Anchor,
  Car,
  ExternalLink
} from 'lucide-react';

interface DeliveryPageProps {
  vehicles: Vehicle[];
  deliveryRequests: DeliveryRequest[];
  storeLocation?: StoreLocationConfig;
  onAddDeliveryRequest: (req: DeliveryRequest) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: (vehicleId?: string) => void;
  onMapModalOpenChange?: (isOpen: boolean) => void;
}

export const DeliveryPage: React.FC<DeliveryPageProps> = ({
  vehicles,
  storeLocation,
  onAddDeliveryRequest,
  onNavigate,
  onMapModalOpenChange
}) => {
  const mapSectionRef = useRef<HTMLDivElement>(null);

  // Form fields
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [selectedVehicleName, setSelectedVehicleName] = useState(
    vehicles[0]?.name || 'Honda Air Blade 160cc'
  );
  const [pickupZone, setPickupZone] = useState('hotel_thuyvan');
  const [detailedAddress, setDetailedAddress] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(
    () => new Date().toISOString().split('T')[0]
  );
  const [deliveryTime, setDeliveryTime] = useState('08:00');
  const [returnLocation, setReturnLocation] = useState('Khách sạn hoặc Bến tàu');
  const [returnDate, setReturnDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [returnTime, setReturnTime] = useState('18:00');
  const [notes, setNotes] = useState('');

  // Interactive Google Maps confirmed locations
  const [mapMode, setMapMode] = useState<'pickup' | 'return'>('pickup');
  const [pickupLocationData, setPickupLocationData] =
    useState<RentalLocation | null>(null);
  const [returnLocationData, setReturnLocationData] =
    useState<RentalLocation | null>(null);
  const [isMobileMapModalOpen, setIsMobileMapModalOpen] = useState(false);
  const pickupTriggerBtnRef = useRef<HTMLButtonElement>(null);
  const returnTriggerBtnRef = useRef<HTMLButtonElement>(null);

  const [formError, setFormError] = useState('');
  const [successReq, setSuccessReq] = useState<DeliveryRequest | null>(null);

  // Delivery fee rules (transparently configured)
  const getDeliveryFee = (zone: string): { fee: number; note: string } => {
    switch (zone) {
      case 'store_pickup':
        return { fee: 0, note: 'Miễn phí tại cửa hàng 119/7 Hoàng Hoa Thám' };
      case 'hotel_thuyvan':
        return { fee: 0, note: 'Miễn phí trong bán kính 1km Bãi Sau & Thùy Vân' };
      case 'greenlines_ferry':
        return { fee: 20000, note: 'Phí giao 20.000đ tại Bến Tàu Cánh Ngầm Cầu Đá' };
      case 'bus_station':
        return { fee: 20000, note: 'Phí giao 20.000đ tại Bến Xe Khách Vũng Tàu' };
      case 'bai_dau':
        return { fee: 35000, note: 'Phí giao 35.000đ khu vực Bãi Dâu / Trần Phú đèo' };
      case 'remote_area':
        return { fee: -1, note: 'Phí giao xe sẽ được xác nhận sau khi nhân viên tiếp nhận địa chỉ.' };
      default:
        return { fee: 0, note: 'Miễn phí' };
    }
  };

  const pickupRegionCheck = useMemo(() => {
    if (!pickupLocationData?.confirmed) return null;
    return checkDeliveryRegionSupport(
      pickupLocationData.latitude,
      pickupLocationData.longitude
    );
  }, [pickupLocationData]);

  const baseFee = getDeliveryFee(pickupZone);
  const currentFee =
    pickupRegionCheck && !pickupRegionCheck.isSupported
      ? {
          fee: -1,
          note: 'Phí giao xe sẽ được xác nhận sau khi nhân viên tiếp nhận địa chỉ.'
        }
      : baseFee;

  const openPickerFor = (targetMode: 'pickup' | 'return') => {
    setMapMode(targetMode);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setIsMobileMapModalOpen(true);
      onMapModalOpenChange?.(true);
    } else if (mapSectionRef.current) {
      mapSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const closeMobileMapModal = () => {
    setIsMobileMapModalOpen(false);
    onMapModalOpenChange?.(false);
  };

  const handleConfirmMapLocation = (confirmed: RentalLocation) => {
    if (mapMode === 'pickup') {
      const normalized: RentalLocation = {
        ...confirmed,
        locationType: 'DELIVERY'
      };
      setPickupLocationData(normalized);
      setDetailedAddress(
        normalized.detail
          ? `${normalized.address} (${normalized.detail})`
          : normalized.address
      );
    } else {
      const normalizedReturn: RentalLocation = {
        ...confirmed,
        locationType: 'RETURN'
      };
      setReturnLocationData(normalizedReturn);
      setReturnLocation(
        normalizedReturn.detail
          ? `${normalizedReturn.address} (${normalizedReturn.detail})`
          : normalizedReturn.address
      );
    }
    if (isMobileMapModalOpen) {
      closeMobileMapModal();
    }
  };

  const handleCancelMapSelection = () => {
    if (mapMode === 'pickup') {
      setPickupLocationData(null);
    } else {
      setReturnLocationData(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!customerName.trim()) {
      setFormError('Vui lòng nhập họ và tên người nhận xe.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 9) {
      setFormError('Vui lòng nhập số điện thoại để nhân viên liên hệ khi giao xe.');
      return;
    }
    if (!detailedAddress.trim()) {
      setFormError(
        'Vui lòng nhập địa chỉ cụ thể hoặc chọn và xác nhận vị trí trên bản đồ Google Maps.'
      );
      return;
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const code = `DL-2026-${randomSuffix}`;

    const confirmedPickup = pickupLocationData?.confirmed
      ? pickupLocationData
      : undefined;
    const confirmedReturn = returnLocationData?.confirmed
      ? returnLocationData
      : undefined;

    const newRequest: DeliveryRequest = {
      id: `del-${Date.now()}`,
      requestCode: code,
      customerName: customerName.trim(),
      phone: phone.trim(),
      bookingCode: bookingCode.trim() || undefined,
      vehicleName: selectedVehicleName,
      pickupLocation: currentFee.note,
      detailedAddress: detailedAddress.trim(),
      deliveryDate,
      deliveryTime,
      returnLocation: returnLocation.trim(),
      returnDate: returnDate || undefined,
      returnTime: returnTime || undefined,
      notes: notes.trim() || undefined,
      estimatedFee: currentFee.fee >= 0 ? currentFee.fee : 0,
      status: 'pending',
      deliveryLocationData: confirmedPickup,
      returnLocationData: confirmedReturn,
      createdAt: new Date().toLocaleString('vi-VN')
    };

    onAddDeliveryRequest(newRequest);
    setSuccessReq(newRequest);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 12.1. Banner */}
      <PageHeaderBanner
        badge="Giao Xe Tận Nơi Trong 10-15 Phút"
        title="NHẬN XE LINH HOẠT"
        highlightText="– GIAO XE TẬN NƠI"
        description="Giao nhận xe máy, xe điện hỏa tốc tại Bến tàu Cánh Ngầm Greenlines DP, Bến xe Vũng Tàu và tất cả khách sạn Bãi Trước - Bãi Sau. Không phải chờ đợi, không lo tiền taxi."
        breadcrumbItems={[{ label: 'Giao xe tận nơi' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'GỌI ĐIỀU XE GẤP',
          onClick: () => (window.location.href = 'tel:0934355577'),
          icon: <Phone className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        {/* Bố cục Desktop 2 cột: Cột Trái 55% (Bản đồ) - Cột Phải 45% (Form) */}
        <div className="grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-7 items-start">
          {/* CỘT TRÁI (~55%): Bản đồ Google Maps địa điểm giao nhận & biểu phí */}
          <div className="space-y-6">
            <div className="bg-white border border-[#E8DDD3] rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center shadow shrink-0">
                  <Navigation className="w-6 h-6 text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg sm:text-xl text-[#6A1B1A]">
                    BẢN ĐỒ ĐỊA ĐIỂM GIAO NHẬN XE
                  </h3>
                  <p className="text-xs text-[#2C2C2C]/75">
                    Quý khách có thể tìm kiếm địa chỉ hoặc chọn trực tiếp vị trí trên bản đồ để đăng ký giao xe tận nơi.
                  </p>
                </div>
              </div>

              {/* 4 Hubs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                  <div className="flex items-center gap-2 text-[#6A1B1A] font-bold">
                    <Anchor className="w-4 h-4 text-[#D4AF37]" />
                    <span>Bến Tàu Cánh Ngầm Cầu Đá</span>
                  </div>
                  <p className="text-gray-600 text-[11px] leading-relaxed">
                    Đón ngay tại cổng tàu Greenlines DP. Khách xuống tàu có xe ngay, tiết kiệm tiền taxi.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                  <div className="flex items-center gap-2 text-[#6A1B1A] font-bold">
                    <Car className="w-4 h-4 text-[#D4AF37]" />
                    <span>Bến Xe Khách Vũng Tàu</span>
                  </div>
                  <p className="text-gray-600 text-[11px] leading-relaxed">
                    Giao xe tại đường Nam Kỳ Khởi Nghĩa. Thuận tiện cho khách đi xe Hoa Mai, Toàn Thắng.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                  <div className="flex items-center gap-2 text-[#6A1B1A] font-bold">
                    <Building className="w-4 h-4 text-[#D4AF37]" />
                    <span>Khách Sạn & Villa Bãi Sau</span>
                  </div>
                  <p className="text-gray-600 text-[11px] leading-relaxed">
                    Tuyến đường Thùy Vân, Phan Chu Trinh, Hoàng Hoa Thám. Giao miễn phí sau 10 phút.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                  <div className="flex items-center gap-2 text-[#6A1B1A] font-bold">
                    <Compass className="w-4 h-4 text-[#D4AF37]" />
                    <span>Bãi Trước & Mũi Nghinh Phong</span>
                  </div>
                  <p className="text-gray-600 text-[11px] leading-relaxed">
                    Đường Hạ Long, Trần Phú, ngắm hoàng hôn và check-in Cổng Trời.
                  </p>
                </div>
              </div>

              {/* Bản đồ Google Maps Tương Tác Trực Tiếp */}
              <div ref={mapSectionRef} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-serif font-bold text-[#6A1B1A] uppercase tracking-wider">
                    Bản Đồ Định Vị Giao & Trả Xe
                  </span>
                  <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] p-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setMapMode('pickup')}
                      className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                        mapMode === 'pickup'
                          ? 'bg-[#6A1B1A] text-[#F6DD86] shadow-sm'
                          : 'text-[#2C2C2C]/75 hover:text-[#6A1B1A]'
                      }`}
                    >
                      Chọn Điểm Giao Xe
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapMode('return')}
                      className={`px-3 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                        mapMode === 'return'
                          ? 'bg-[#0F766E] text-white shadow-sm'
                          : 'text-[#2C2C2C]/75 hover:text-[#0F766E]'
                      }`}
                    >
                      Chọn Điểm Trả Xe
                    </button>
                  </div>
                </div>

                <GoogleMapsLocationPicker
                  mode={mapMode}
                  selectionTitle={
                    mapMode === 'pickup'
                      ? 'Chọn Điểm Giao / Nhận Xe Trên Bản Đồ'
                      : 'Chọn Điểm Trả Xe Dự Kiến Trên Bản Đồ'
                  }
                  selectedLocation={
                    mapMode === 'pickup' ? pickupLocationData : returnLocationData
                  }
                  markerLocations={{
                    store: storeLocation,
                    pickup: pickupLocationData,
                    returnPoint: returnLocationData
                  }}
                  mapHeight="h-[280px] sm:h-[360px] lg:h-[440px]"
                  confirmButtonLabel="XÁC NHẬN ĐỊA ĐIỂM"
                  onConfirmLocation={handleConfirmMapLocation}
                  onCancelSelection={handleCancelMapSelection}
                />

                {/* Confirmed summary badges */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px]">
                  <div
                    className={`p-3 rounded-xl border ${
                      pickupLocationData?.confirmed
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-[#FAF8F5] border-[#E8DDD3]'
                    }`}
                  >
                    <div className="font-bold text-[#6A1B1A] flex items-center justify-between gap-1">
                      <span>Điểm nhận xe đã xác nhận</span>
                      {pickupLocationData?.confirmed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      )}
                    </div>
                    <p className="text-[#2C2C2C]/80 mt-1 line-clamp-2">
                      {pickupLocationData?.confirmed
                        ? pickupLocationData.address
                        : 'Chưa ghim trên bản đồ'}
                    </p>
                  </div>

                  <div
                    className={`p-3 rounded-xl border ${
                      returnLocationData?.confirmed
                        ? 'bg-teal-50/70 border-teal-200'
                        : 'bg-[#FAF8F5] border-[#E8DDD3]'
                    }`}
                  >
                    <div className="font-bold text-teal-800 flex items-center justify-between gap-1">
                      <span>Điểm trả xe đã xác nhận</span>
                      {returnLocationData?.confirmed && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                      )}
                    </div>
                    <p className="text-[#2C2C2C]/80 mt-1 line-clamp-2">
                      {returnLocationData?.confirmed
                        ? returnLocationData.address
                        : 'Chưa ghim trên bản đồ'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bảng giá cước giao nhận công khai */}
              <div className="border border-[#E8DDD3] rounded-2xl overflow-hidden text-xs">
                <div className="bg-[#FAF8F5] p-3 font-bold text-[#6A1B1A] border-b border-[#E8DDD3] flex justify-between">
                  <span>BIỂU PHÍ GIAO XE MINH BẠCH</span>
                  <span>CƯỚC PHÍ</span>
                </div>
                <div className="divide-y divide-gray-100 p-2 text-gray-700">
                  <div className="flex justify-between py-1.5 px-2">
                    <span>Nhận tại cửa hàng Hoàng Anh (119/7 Hoàng Hoa Thám)</span>
                    <strong className="text-emerald-600">MIỄN PHÍ</strong>
                  </div>
                  <div className="flex justify-between py-1.5 px-2">
                    <span>Khách sạn Bãi Sau (Đường Thùy Vân, Phan Chu Trinh &lt; 1km)</span>
                    <strong className="text-emerald-600">MIỄN PHÍ</strong>
                  </div>
                  <div className="flex justify-between py-1.5 px-2">
                    <span>Bến tàu cánh ngầm Greenlines DP (Cầu Đá)</span>
                    <strong className="text-gray-900">20.000đ</strong>
                  </div>
                  <div className="flex justify-between py-1.5 px-2">
                    <span>Bến xe khách Vũng Tàu (Nam Kỳ Khởi Nghĩa)</span>
                    <strong className="text-gray-900">20.000đ</strong>
                  </div>
                  <div className="flex justify-between py-1.5 px-2">
                    <span>Khu vực đèo Bãi Dâu / Đồi Con Heo</span>
                    <strong className="text-gray-900">35.000đ</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (~45%): Form đăng ký giao xe tận nơi */}
          <div className="bg-white border-2 border-[#D4AF37]/50 rounded-3xl p-6 sm:p-7 shadow-md h-fit">
            <div className="pb-4 mb-5 border-b border-[#E8DDD3]">
              <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider block">
                ĐẶT HẸN GIAO XE TẬN NƠI
              </span>
              <h3 className="font-serif font-bold text-xl text-[#6A1B1A] mt-0.5">
                ĐĂNG KÝ GIAO XE TẬN NƠI
              </h3>
              <p className="text-xs text-gray-500">
                Nhân viên sẽ có mặt trước giờ hẹn 10 phút để đón quý khách
              </p>
            </div>

            {successReq ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-3 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-xl text-emerald-900">
                  Đã Tiếp Nhận Yêu Cầu Giao Xe!
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                  Mã giao nhận của bạn:{' '}
                  <strong className="font-mono text-sm text-[#6A1B1A]">
                    {successReq.requestCode}
                  </strong>
                  . Nhân viên Hoàng Anh sẽ gọi điện xác nhận giờ tàu/giờ đến và mang xe đến điểm hẹn đúng lúc.
                </p>

                <div className="p-3.5 rounded-xl bg-white border border-emerald-200 text-xs text-left max-w-md mx-auto space-y-1.5">
                  <div>
                    <strong>Người nhận:</strong> {successReq.customerName} ({successReq.phone})
                  </div>
                  <div>
                    <strong>Phương tiện:</strong> {successReq.vehicleName}
                  </div>
                  <div>
                    <strong>Điểm nhận xe:</strong> {successReq.detailedAddress}
                  </div>
                  {successReq.deliveryLocationData?.confirmed && (
                    <div className="text-[11px] font-mono text-emerald-700">
                      ✓ Tọa độ giao: {successReq.deliveryLocationData.latitude.toFixed(5)},{' '}
                      {successReq.deliveryLocationData.longitude.toFixed(5)}
                    </div>
                  )}
                  <div>
                    <strong>Thời gian giao:</strong> {successReq.deliveryTime} ngày{' '}
                    {successReq.deliveryDate}
                  </div>
                  <div>
                    <strong>Điểm trả xe:</strong> {successReq.returnLocation}
                    {successReq.returnDate && ` (${successReq.returnTime || '18:00'} ${successReq.returnDate})`}
                  </div>
                  {successReq.returnLocationData?.confirmed && (
                    <div className="text-[11px] font-mono text-teal-700">
                      ✓ Tọa độ trả: {successReq.returnLocationData.latitude.toFixed(5)},{' '}
                      {successReq.returnLocationData.longitude.toFixed(5)}
                    </div>
                  )}
                  <div>
                    <strong>Phí giao xe:</strong>{' '}
                    {successReq.estimatedFee === 0
                      ? 'MIỄN PHÍ'
                      : `${successReq.estimatedFee.toLocaleString('vi-VN')}đ`}
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap justify-center gap-3">
                  <a
                    href={buildGoogleMapsDirectionsUrl({
                      lat: successReq.deliveryLocationData?.latitude,
                      lng: successReq.deliveryLocationData?.longitude,
                      address: successReq.detailedAddress
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-white border border-emerald-400 text-emerald-800 text-xs font-bold hover:bg-emerald-100 inline-flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>XEM CHỈ ĐƯỜNG</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSuccessReq(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
                  >
                    Đăng ký đơn giao khác
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('active-rentals')}
                    className="px-5 py-2.5 rounded-xl border border-[#D4AF37] text-[#6A1B1A] text-xs font-semibold hover:bg-white cursor-pointer"
                  >
                    Xem đồng hồ thuê xe
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Họ tên */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Họ và tên người nhận xe <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Minh Tuấn"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  {/* SĐT */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Số điện thoại người nhận <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="09xx xxx xxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Mã đơn nếu có */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Mã đơn thuê (Nếu đã đặt trước)
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: HA-2026-0891"
                      value={bookingCode}
                      onChange={(e) => setBookingCode(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {/* Chọn xe nếu đặt mới */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Dòng xe cần giao
                    </label>
                    <select
                      value={selectedVehicleName}
                      onChange={(e) => setSelectedVehicleName(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} ({v.pricePerDay.toLocaleString('vi-VN')}đ/ngày)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Khu vực nhận xe */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Khu vực giao xe <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={pickupZone}
                    onChange={(e) => setPickupZone(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                  >
                    <option value="hotel_thuyvan">
                      Khách sạn Bãi Sau (Đường Thùy Vân, Phan Chu Trinh &lt; 1km) – Miễn phí
                    </option>
                    <option value="greenlines_ferry">
                      Bến Tàu Cao Tốc Greenlines DP (Cầu Đá, Bãi Trước) – 20.000đ
                    </option>
                    <option value="bus_station">
                      Bến Xe Khách Vũng Tàu (Đường Nam Kỳ Khởi Nghĩa) – 20.000đ
                    </option>
                    <option value="store_pickup">
                      Nhận trực tiếp tại Cửa Hàng 119/7 Hoàng Hoa Thám – Miễn phí
                    </option>
                    <option value="bai_dau">
                      Khu vực Bãi Dâu / Đèo Trần Phú – 35.000đ
                    </option>
                    <option value="remote_area">
                      Khu vực ngoại ô / Khác (Báo phí sau khi tiếp nhận)
                    </option>
                  </select>
                </div>

                {/* Địa chỉ chi tiết + nút Chọn trên bản đồ */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="text-xs font-semibold text-gray-700">
                      Địa chỉ chi tiết nơi đón xe <span className="text-red-500">*</span>
                    </label>
                    <button
                      ref={pickupTriggerBtnRef}
                      type="button"
                      onClick={() => openPickerFor('pickup')}
                      className="golden-shine inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#D4AF37] via-[#F4E8C1] to-[#C5A059] text-[#521312] text-[11px] font-bold uppercase tracking-wide shadow-xs hover:brightness-105 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#6A1B1A]" />
                      <span>CHỌN TRÊN BẢN ĐỒ</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Ví dụ: Khách sạn Imperial, 159 Thùy Vân, P. Thắng Tam"
                    value={detailedAddress}
                    onChange={(e) => {
                      setDetailedAddress(e.target.value);
                      if (pickupLocationData?.confirmed) {
                        setPickupLocationData(null);
                      }
                    }}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                  {pickupLocationData?.confirmed && (
                    <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Đã xác nhận tọa độ giao xe ({pickupLocationData.latitude.toFixed(5)},{' '}
                        {pickupLocationData.longitude.toFixed(5)})
                      </span>
                    </div>
                  )}
                </div>

                {/* Ngày & Giờ giao */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Ngày giao xe <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={deliveryDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Giờ giao xe <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                {/* Điểm trả xe + Ngày/giờ trả xe */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <label className="text-xs font-semibold text-gray-700">
                      Địa điểm dự kiến trả xe
                    </label>
                    <button
                      ref={returnTriggerBtnRef}
                      type="button"
                      onClick={() => openPickerFor('return')}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E] hover:underline cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Chọn điểm trả trên bản đồ</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    placeholder="Tại cùng khách sạn hoặc tại Bến tàu Cầu Đá khi về"
                    value={returnLocation}
                    onChange={(e) => {
                      setReturnLocation(e.target.value);
                      if (returnLocationData?.confirmed) {
                        setReturnLocationData(null);
                      }
                    }}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                  {returnLocationData?.confirmed && (
                    <div className="text-[11px] text-teal-700 font-medium flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        Đã xác nhận tọa độ trả xe ({returnLocationData.latitude.toFixed(5)},{' '}
                        {returnLocationData.longitude.toFixed(5)})
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Ngày trả xe dự kiến
                    </label>
                    <input
                      type="date"
                      value={returnDate}
                      min={deliveryDate}
                      onChange={(e) => setReturnDate(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Giờ trả xe dự kiến
                    </label>
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Ghi chú */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Ghi chú cho nhân viên giao xe
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Yêu cầu số mũ bảo hiểm trẻ em, giờ tàu cập bến..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl p-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Fee summary box */}
                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] flex items-center justify-between gap-2 text-xs">
                  <div>
                    <span className="text-gray-500 block">CƯỚC PHÍ GIAO XE TẬN NƠI:</span>
                    <span className="font-serif font-bold text-lg text-[#6A1B1A]">
                      {currentFee.fee === 0
                        ? 'MIỄN PHÍ'
                        : currentFee.fee > 0
                        ? `${currentFee.fee.toLocaleString('vi-VN')} VNĐ`
                        : 'XÁC NHẬN SAU KHI TIẾP NHẬN'}
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500 text-right">{currentFee.note}</span>
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>XÁC NHẬN YÊU CẦU GIAO XE</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Shared Mobile & Tablet LocationSelectionModal (replaces duplicate modal JSX) */}
      <LocationSelectionModal
        isOpen={isMobileMapModalOpen}
        onClose={closeMobileMapModal}
        triggerRef={mapMode === 'pickup' ? pickupTriggerBtnRef : returnTriggerBtnRef}
        title={mapMode === 'pickup' ? 'Chọn Điểm Giao / Nhận Xe' : 'Chọn Điểm Trả Xe'}
        subtitle="Chạm bản đồ, tìm kiếm địa điểm hoặc định vị GPS rồi bấm xác nhận"
        mode={mapMode}
        selectedLocation={mapMode === 'pickup' ? pickupLocationData : returnLocationData}
        markerLocations={{
          store: storeLocation,
          pickup: pickupLocationData,
          returnPoint: returnLocationData
        }}
        confirmButtonLabel="XÁC NHẬN ĐỊA ĐIỂM"
        onConfirmLocation={handleConfirmMapLocation}
      />
    </div>
  );
};
