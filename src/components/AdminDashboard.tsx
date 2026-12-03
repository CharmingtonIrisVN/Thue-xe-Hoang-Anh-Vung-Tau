import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Vehicle,
  RentalBooking,
  OilChangeLog,
  WalletTransaction,
  SupportTicket,
  DeliveryRequest,
  RentalLocation,
  SystemConfig,
  AuditLogEntry
} from '../types/rental';
import {
  LayoutDashboard,
  Bike,
  CalendarDays,
  Wrench,
  TrendingUp,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  Users,
  Navigation,
  Coins,
  LifeBuoy,
  MessageSquare,
  Settings,
  FileText,
  X,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Ban,
  RefreshCw,
  MapPin,
  Store,
  ExternalLink,
  CheckCircle2,
  Edit3,
  History,
  AlertCircle
} from 'lucide-react';
import { LiveFleetMapPanel } from './LiveRentalMap';
import { GoogleMapsLocationPicker } from './GoogleMapsLocationPicker';
import { buildGoogleMapsDirectionsUrl } from '../utils/locationService';
import {
  DEFAULT_STORE_LOCATION_CONFIG,
  isVerifiedStoreCoords
} from './GoogleMapsProvider';

interface AdminDashboardProps {
  vehicles: Vehicle[];
  bookings: RentalBooking[];
  oilLogs: OilChangeLog[];
  transactions?: WalletTransaction[];
  tickets?: SupportTicket[];
  deliveryRequests?: DeliveryRequest[];
  systemConfig?: SystemConfig;
  auditLogs?: AuditLogEntry[];
  currentUserRole?: 'admin' | 'mod' | 'customer';
  currentUserName?: string;
  onUpdateBookingStatus: (bookingId: string, newStatus: any) => void;
  onApproveDirectBooking?: (bookingId: string) => void;
  onConfirmHandover?: (bookingId: string) => void;
  onApproveExtension?: (bookingId: string, approve: boolean) => void;
  onUpdateSystemConfig?: (config: SystemConfig) => void;
  onRecordOilChange: (log: Omit<OilChangeLog, 'id'>) => void;
  onUpdateVehicleKm: (vehicleId: string, newKm: number) => void;
  onApproveTopup?: (txId: string) => void;
  onRejectTopup?: (txId: string) => void;
  onReplyTicket?: (ticketId: string, reply: string) => void;
  onUpdateDeliveryStatus?: (delId: string, status: any, extras?: { assignedStaff?: string; notes?: string }) => void;
  onAdjustDeliveryLocation?: (
    delId: string,
    params: {
      targetType: 'DELIVERY' | 'RETURN';
      newLocation: RentalLocation;
      adjustmentReason: string;
    }
  ) => void;
  onToggleVehicleStatus?: (vehicleId: string, status: any) => void;
  onViewLiveMap?: (booking: RentalBooking) => void;
}

type AdminTab =
  | 'overview'
  | 'bookings'
  | 'oil_maintenance'
  | 'vehicles'
  | 'customers'
  | 'deliveries'
  | 'wallet_topups'
  | 'tickets'
  | 'settings_audit';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  vehicles,
  bookings,
  oilLogs,
  transactions = [],
  tickets = [],
  deliveryRequests = [],
  systemConfig = {
    pointValueVnd: 1000,
    rewardRatePercent: 10,
    overduePointsPerHour: 30,
    holdMinutes: 5,
    enableTabletLandscapeNav: true,
    storeLocation: DEFAULT_STORE_LOCATION_CONFIG
  },
  auditLogs = [],
  currentUserRole = 'admin',
  onUpdateBookingStatus,
  onApproveDirectBooking,
  onConfirmHandover,
  onApproveExtension,
  onUpdateSystemConfig,
  onRecordOilChange,
  onUpdateVehicleKm,
  onApproveTopup,
  onRejectTopup,
  onReplyTicket,
  onUpdateDeliveryStatus,
  onAdjustDeliveryLocation,
  onToggleVehicleStatus,
  onViewLiveMap
}) => {
  const isAdminRole = currentUserRole === 'admin';
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('overview');

  // Booking filters & pagination
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingStatusFilter, setBookingStatusFilter] = useState<string>('all');
  const [bookingPage, setBookingPage] = useState(1);
  const itemsPerPage = 6;

  // Oil maintenance modal
  const [selectedVehicleForOil, setSelectedVehicleForOil] = useState<Vehicle | null>(null);
  const [oilBrand, setOilBrand] = useState('Castrol Power1 Scooter 10W-40 0.8L');
  const [oilCost, setOilCost] = useState('165000');
  const [oilMechanic, setOilMechanic] = useState('Hoàng Anh Garage Vũng Tàu');
  const [oilNotes, setOilNotes] = useState('Đã kiểm tra phanh và vệ sinh lọc gió');
  const [newCurrentKm, setNewCurrentKm] = useState('');

  // Ticket reply modal
  const [selectedTicketForReply, setSelectedTicketForReply] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState('');

  // Local state for systemConfig form
  const [cfgPointVnd, setCfgPointVnd] = useState(systemConfig.pointValueVnd);
  const [cfgRewardPct, setCfgRewardPct] = useState(systemConfig.rewardRatePercent);
  const [cfgOverduePts, setCfgOverduePts] = useState(systemConfig.overduePointsPerHour);
  const [cfgHoldMins, setCfgHoldMins] = useState(systemConfig.holdMinutes);
  const [cfgTabletLandscapeNav, setCfgTabletLandscapeNav] = useState(
    systemConfig.enableTabletLandscapeNav !== false
  );
  const [cfgPromoDiscount, setCfgPromoDiscount] = useState(
    systemConfig.promoDiscount3DaysPercent ?? 10
  );
  const [cfgSmtpHost, setCfgSmtpHost] = useState(
    systemConfig.smtpHostLabel ?? 'smtp.hoanganhvungtau.vn (Demo)'
  );
  const [cfgPushBooking, setCfgPushBooking] = useState(
    systemConfig.pushNotifyNewBooking ?? true
  );
  const [cfgPushOverdue, setCfgPushOverdue] = useState(
    systemConfig.pushNotifyOverdue ?? true
  );

  // Delivery inspector, staff assignment & Admin location adjustment state
  const [selectedDeliveryIdForMap, setSelectedDeliveryIdForMap] = useState<string | null>(null);
  const [staffInputs, setStaffInputs] = useState<Record<string, string>>({});
  const [adjustingTarget, setAdjustingTarget] = useState<'DELIVERY' | 'RETURN' | null>(null);
  const [draftAdjustedLocation, setDraftAdjustedLocation] = useState<RentalLocation | null>(null);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [adjustmentError, setAdjustmentError] = useState('');

  // Verified store location editor state (for settings_audit tab)
  const storeLoc = systemConfig.storeLocation || DEFAULT_STORE_LOCATION_CONFIG;
  const [cfgStoreName, setCfgStoreName] = useState(storeLoc.name);
  const [cfgStoreAddress, setCfgStoreAddress] = useState(storeLoc.address);
  const [cfgStoreConfirmedLoc, setCfgStoreConfirmedLoc] = useState<RentalLocation | null>(
    isVerifiedStoreCoords(storeLoc)
      ? {
          address: storeLoc.address,
          latitude: storeLoc.latitude,
          longitude: storeLoc.longitude,
          confirmed: true
        }
      : null
  );

  useEffect(() => {
    setCfgPointVnd(systemConfig.pointValueVnd);
    setCfgRewardPct(systemConfig.rewardRatePercent);
    setCfgOverduePts(systemConfig.overduePointsPerHour);
    setCfgHoldMins(systemConfig.holdMinutes);
    setCfgTabletLandscapeNav(systemConfig.enableTabletLandscapeNav !== false);
    setCfgPromoDiscount(systemConfig.promoDiscount3DaysPercent ?? 10);
    setCfgSmtpHost(systemConfig.smtpHostLabel ?? 'smtp.hoanganhvungtau.vn (Demo)');
    setCfgPushBooking(systemConfig.pushNotifyNewBooking ?? true);
    setCfgPushOverdue(systemConfig.pushNotifyOverdue ?? true);
    const nextStore = systemConfig.storeLocation || DEFAULT_STORE_LOCATION_CONFIG;
    setCfgStoreName(nextStore.name);
    setCfgStoreAddress(nextStore.address);
    setCfgStoreConfirmedLoc(
      isVerifiedStoreCoords(nextStore)
        ? {
            address: nextStore.address,
            latitude: nextStore.latitude,
            longitude: nextStore.longitude,
            confirmed: true
          }
        : null
    );
  }, [systemConfig]);

  // Active 5-minute holds monitor synced from localStorage
  const [activeHoldsList, setActiveHoldsList] = useState<
    Array<{ source: 'modal' | 'page'; vehicleId: string; vehicleName: string; expiry: number }>
  >([]);

  const refreshHoldsSnapshot = useCallback(() => {
    const now = Date.now();
    const list: Array<{ source: 'modal' | 'page'; vehicleId: string; vehicleName: string; expiry: number }> = [];
    try {
      const modalHoldRaw = localStorage.getItem('ha_booking_hold_v1');
      if (modalHoldRaw) {
        const parsed = JSON.parse(modalHoldRaw);
        if (parsed?.expiry && parsed.expiry > now) {
          const v = vehicles.find((item) => item.id === parsed.vehicleId);
          list.push({
            source: 'modal',
            vehicleId: parsed.vehicleId || 'unknown',
            vehicleName: v ? `${v.name} (${v.plateNumber})` : parsed.vehicleId || 'Xe đang giữ trong popup',
            expiry: parsed.expiry
          });
        }
      }
      const pageHoldsRaw = localStorage.getItem('ha_vehicle_holds_v3');
      if (pageHoldsRaw) {
        const parsed = JSON.parse(pageHoldsRaw) as Record<string, number>;
        Object.entries(parsed).forEach(([vehicleId, expiry]) => {
          if (typeof expiry === 'number' && expiry > now) {
            const v = vehicles.find((item) => item.id === vehicleId);
            list.push({
              source: 'page',
              vehicleId,
              vehicleName: v ? `${v.name} (${v.plateNumber})` : vehicleId,
              expiry
            });
          }
        });
      }
    } catch {
      // Ignore storage parse error
    }
    setActiveHoldsList(list);
  }, [vehicles]);

  useEffect(() => {
    refreshHoldsSnapshot();
    const interval = setInterval(refreshHoldsSnapshot, 5000);
    return () => clearInterval(interval);
  }, [refreshHoldsSnapshot]);

  const handleReleaseHold = (source: 'modal' | 'page', vehicleId: string) => {
    try {
      if (source === 'modal') {
        localStorage.removeItem('ha_booking_hold_v1');
      }
      const pageHoldsRaw = localStorage.getItem('ha_vehicle_holds_v3');
      if (pageHoldsRaw) {
        const parsed = JSON.parse(pageHoldsRaw) as Record<string, number>;
        if (vehicleId in parsed) {
          delete parsed[vehicleId];
          localStorage.setItem('ha_vehicle_holds_v3', JSON.stringify(parsed));
        }
      }
    } catch {
      // Ignore storage error
    }
    refreshHoldsSnapshot();
  };

  const pendingActionBookingsCount = useMemo(() => {
    return bookings.filter(
      (b) =>
        b.rentalStatus === 'pending_confirmation' ||
        b.rentalStatus === 'return_requested' ||
        b.extensionStatus === 'pending'
    ).length;
  }, [bookings]);

  // Fleet stats
  const totalRevenue = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);
  }, [bookings]);

  const activeRentalsCount = useMemo(() => {
    return bookings.filter((b) => b.rentalStatus === 'active' || b.rentalStatus === 'overdue').length;
  }, [bookings]);

  const availableVehiclesCount = useMemo(() => {
    return vehicles.filter((v) => v.status === 'available').length;
  }, [vehicles]);

  // Unique customers list
  const customersList = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; idCard: string; rentalCount: number; totalSpent: number; lastRental: string }>();
    bookings.forEach((b) => {
      const existing = map.get(b.customerPhone);
      if (existing) {
        existing.rentalCount += 1;
        existing.totalSpent += b.totalAmount;
        if (b.startDate > existing.lastRental) existing.lastRental = b.startDate;
      } else {
        map.set(b.customerPhone, {
          name: b.customerName,
          phone: b.customerPhone,
          idCard: b.customerIdCard || 'Đã đối chiếu',
          rentalCount: 1,
          totalSpent: b.totalAmount,
          lastRental: b.startDate
        });
      }
    });
    return Array.from(map.values());
  }, [bookings]);

  // Oil change calculation for each vehicle
  const vehiclesWithOilStatus = useMemo(() => {
    return vehicles
      .filter((v) => v.category === 'motorbike') // Only gas motorbikes need engine oil
      .map((v) => {
        const kmSinceLastChange = v.currentKm - v.lastOilChangeKm;
        const kmRemaining = v.oilChangeIntervalKm - kmSinceLastChange;

        let status: 'good' | 'due_soon' | 'overdue' = 'good';
        if (kmRemaining <= 0) {
          status = 'overdue';
        } else if (kmRemaining <= 200) {
          status = 'due_soon';
        }

        return {
          ...v,
          kmSinceLastChange,
          kmRemaining,
          oilStatus: status
        };
      });
  }, [vehicles]);

  const oilAlertCount = useMemo(() => {
    return vehiclesWithOilStatus.filter((v) => v.oilStatus === 'overdue' || v.oilStatus === 'due_soon').length;
  }, [vehiclesWithOilStatus]);

  // Pending topups count
  const pendingTopupCount = useMemo(() => {
    return transactions.filter((t) => t.type === 'topup' && t.status === 'pending').length;
  }, [transactions]);

  // Open tickets count
  const openTicketCount = useMemo(() => {
    return tickets.filter((t) => t.status === 'new' || t.status === 'processing').length;
  }, [tickets]);

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (bookingStatusFilter !== 'all' && b.rentalStatus !== bookingStatusFilter) {
        return false;
      }
      if (bookingSearch.trim()) {
        const q = bookingSearch.toLowerCase();
        return (
          b.bookingCode.toLowerCase().includes(q) ||
          b.customerName.toLowerCase().includes(q) ||
          b.customerPhone.includes(q) ||
          b.vehicleName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [bookings, bookingStatusFilter, bookingSearch]);

  const paginatedBookings = useMemo(() => {
    const startIndex = (bookingPage - 1) * itemsPerPage;
    return filteredBookings.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredBookings, bookingPage]);

  const totalPages = Math.max(Math.ceil(filteredBookings.length / itemsPerPage), 1);

  const escapeCsvCell = (value: string | number | undefined | null) => {
    const str = String(value ?? '');
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // Multi-dataset UTF-8 CSV Export
  const handleExportCSV = (
    type: 'bookings' | 'vehicles' | 'customers' | 'oil' | 'tickets' | 'deliveries' | 'topups' | 'audit'
  ) => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = '';

    if (type === 'bookings') {
      headers = ['Mã Đơn', 'Khách Hàng', 'Số Điện Thoại', 'Xe Thuê', 'Ngày Bắt Đầu', 'Ngày Kết Thúc', 'Tổng Tiền (VNĐ)', 'Tiền Cọc', 'Trạng Thái'];
      rows = filteredBookings.map((b) => [
        b.bookingCode,
        b.customerName,
        b.customerPhone,
        b.vehicleName,
        b.startDate,
        b.endDate,
        b.totalAmount,
        b.depositAmount,
        b.rentalStatus
      ]);
      filename = `danh_sach_don_thue_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'vehicles') {
      headers = ['Mã Xe', 'Tên Xe', 'Biển Số', 'Loại', 'Giá Thuê/Ngày', 'Tiền Cọc', 'Km Hiện Tại', 'Km Đổi Nhớt Gần Nhất', 'Trạng Thái'];
      rows = vehicles.map((v) => [
        v.id,
        v.name,
        v.plateNumber,
        v.type,
        v.pricePerDay,
        v.deposit,
        v.currentKm,
        v.lastOilChangeKm,
        v.status
      ]);
      filename = `doi_xe_hoang_anh_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'customers') {
      headers = ['Họ Tên', 'Số Điện Thoại', 'CCCD/Hộ Chiếu', 'Số Lần Thuê', 'Tổng Chi Tiêu (VNĐ)', 'Lần Thuê Gần Nhất'];
      rows = customersList.map((c) => [
        c.name,
        c.phone,
        c.idCard,
        c.rentalCount,
        c.totalSpent,
        c.lastRental
      ]);
      filename = `danh_sach_khach_hang_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'oil') {
      headers = ['Mã Log', 'Xe', 'Biển Số', 'Ngày Thay', 'Km Lúc Thay', 'Km Tiếp Theo', 'Chi Phí (VNĐ)', 'Thương Hiệu Nhớt', 'Kỹ Thuật Viên'];
      rows = oilLogs.map((l) => [
        l.id,
        l.vehicleName,
        l.plateNumber,
        l.date,
        l.kmAtChange,
        l.nextChangeKm,
        l.cost,
        l.oilBrand,
        l.mechanic
      ]);
      filename = `nhat_ky_thay_nhot_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'tickets') {
      headers = ['Mã Ticket', 'Họ Tên', 'Số Điện Thoại', 'Mã Đơn', 'Danh Mục', 'Tiêu Đề', 'Trạng Thái', 'Ngày Tạo'];
      rows = tickets.map((t) => [
        t.ticketCode,
        t.fullName,
        t.phone,
        t.bookingCode || '',
        t.category,
        t.title,
        t.status,
        t.createdAt
      ]);
      filename = `khieu_nai_khach_hang_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'deliveries') {
      headers = ['Mã Yêu Cầu', 'Khách Hàng', 'Số Điện Thoại', 'Xe Giao', 'Ngày Giao', 'Giờ Giao', 'Địa Chỉ', 'Trạng Thái'];
      rows = deliveryRequests.map((d) => [
        d.requestCode,
        d.customerName,
        d.phone,
        d.vehicleName,
        d.deliveryDate,
        d.deliveryTime,
        d.detailedAddress,
        d.status
      ]);
      filename = `giao_nhan_tan_noi_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'topups') {
      headers = ['Mã GD', 'Thời Gian', 'Loại', 'Điểm', 'Mô Tả', 'Trạng Thái'];
      rows = transactions.map((tx) => [
        tx.id,
        tx.date,
        tx.type,
        tx.points,
        tx.description,
        tx.status
      ]);
      filename = `lich_su_giao_dich_vi_${new Date().toISOString().slice(0, 10)}.csv`;
    } else if (type === 'audit') {
      headers = ['Mã Audit', 'Thời Gian', 'Người Thực Hiện', 'Hành Động', 'Đối Tượng', 'Chi Tiết'];
      rows = auditLogs.map((a) => [
        a.id,
        a.timestamp,
        a.actor,
        a.action,
        a.target,
        a.details
      ]);
      filename = `nhat_ky_audit_${new Date().toISOString().slice(0, 10)}.csv`;
    }

    const csvBody = [
      headers.map(escapeCsvCell).join(','),
      ...rows.map((row) => row.map(escapeCsvCell).join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSaveOilChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleForOil) return;

    const km = Number(newCurrentKm) || selectedVehicleForOil.currentKm;
    const cost = Number(oilCost) || 160000;

    onRecordOilChange({
      vehicleId: selectedVehicleForOil.id,
      vehicleName: selectedVehicleForOil.name,
      plateNumber: selectedVehicleForOil.plateNumber,
      date: new Date().toISOString().split('T')[0],
      kmAtChange: km,
      nextChangeKm: km + selectedVehicleForOil.oilChangeIntervalKm,
      cost,
      oilBrand,
      mechanic: oilMechanic,
      notes: oilNotes
    });

    onUpdateVehicleKm(selectedVehicleForOil.id, km);
    setSelectedVehicleForOil(null);
  };

  const handleSendTicketReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicketForReply || !replyText.trim()) return;

    if (onReplyTicket) {
      onReplyTicket(selectedTicketForReply.id, replyText.trim());
    }
    setSelectedTicketForReply(null);
    setReplyText('');
  };

  return (
    <section className="py-12 md:py-20 bg-[#FAF8F5] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Admin Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-4 border-b border-[#E8DDD3]">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#6A1B1A]/10 border border-[#6A1B1A]/20 text-[#6A1B1A] text-xs font-semibold uppercase tracking-wider mb-1">
              <LayoutDashboard className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>HỆ THỐNG ĐIỀU HÀNH HOÀNG ANH VŨNG TÀU V3</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#6A1B1A]">
              Bảng Quản Trị Trung Tâm & Điều Phối
            </h2>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => handleExportCSV('bookings')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8DDD3] hover:bg-[#FAF8F5] text-xs font-semibold text-[#6A1B1A] shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Xuất danh sách đơn thuê đang lọc ra tệp CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Xuất CSV Đơn Thuê</span>
            </button>
            <button
              onClick={() => handleExportCSV('vehicles')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8DDD3] hover:bg-[#FAF8F5] text-xs font-semibold text-gray-700 shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Xuất danh sách đội xe ra tệp CSV"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              <span>Xuất CSV Đội Xe</span>
            </button>
            <button
              onClick={() => handleExportCSV('customers')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8DDD3] hover:bg-[#FAF8F5] text-xs font-semibold text-gray-700 shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Xuất danh sách khách hàng ra tệp CSV"
            >
              <Download className="w-3.5 h-3.5 text-gray-500" />
              <span>Xuất CSV Khách Hàng</span>
            </button>
          </div>
        </div>

        {/* Admin Layout: Sidebar (3 cols) + Main Content (9 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Burgundy Sidebar (3 cols) */}
          <div className="lg:col-span-3 bg-[#6A1B1A] text-white rounded-2xl p-4 shadow-xl border border-[#D4AF37]/30 space-y-1.5">
            <div className="p-3 border-b border-white/10 mb-2">
              <span className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-widest block">
                DANH MỤC QUẢN TRỊ V3
              </span>
              <div className="text-xs text-white/80 font-serif mt-0.5">
                Trụ sở 119/7 Hoàng Hoa Thám
              </div>
            </div>

            <button
              onClick={() => setActiveAdminTab('overview')}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'overview'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              <span>Tổng Quan & Biểu Đồ</span>
            </button>

            <button
              onClick={() => setActiveAdminTab('bookings')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'bookings'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <CalendarDays className="w-4 h-4" />
                <span>Quản Lý Đơn Thuê</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20">
                {bookings.length}
              </span>
            </button>

            <button
              onClick={() => setActiveAdminTab('oil_maintenance')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'oil_maintenance'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Wrench className="w-4 h-4" />
                <span>Bảo Trì & Thay Nhớt</span>
              </div>
              {oilAlertCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#521312]">
                  {oilAlertCount} xe
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveAdminTab('vehicles')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'vehicles'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Bike className="w-4 h-4" />
                <span>Đội Xe & Thiết Bị</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20">
                {vehicles.length}
              </span>
            </button>

            <button
              onClick={() => setActiveAdminTab('customers')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'customers'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Users className="w-4 h-4" />
                <span>Khách Hàng ({customersList.length})</span>
              </div>
            </button>

            <button
              onClick={() => setActiveAdminTab('deliveries')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'deliveries'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Navigation className="w-4 h-4" />
                <span>Giao Nhận Tận Nơi</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20">
                {deliveryRequests.length}
              </span>
            </button>

            <button
              onClick={() => setActiveAdminTab('wallet_topups')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'wallet_topups'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Coins className="w-4 h-4" />
                <span>Duyệt Nạp Điểm Ví</span>
              </div>
              {pendingTopupCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#521312]">
                  {pendingTopupCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveAdminTab('tickets')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'tickets'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <LifeBuoy className="w-4 h-4" />
                <span>Xử Lý Khiếu Nại</span>
              </div>
              {openTicketCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-400 text-[#521312]">
                  {openTicketCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveAdminTab('settings_audit')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer text-left ${
                activeAdminTab === 'settings_audit'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                  : 'text-white/85 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings className="w-4 h-4" />
                <span>Cấu Hình & Nhật Ký Audit</span>
              </div>
              {auditLogs.length > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/20">
                  {auditLogs.length}
                </span>
              )}
            </button>

            <div className="pt-3 mt-3 border-t border-white/10 text-[11px] text-white/70 space-y-1">
              <div>Hotline Trực Ban Admin:</div>
              <a href="tel:0934355577" className="font-mono font-bold text-[#D4AF37] block">
                0934 355 577
              </a>
            </div>
          </div>

          {/* Main Admin Content (9 cols) */}
          <div className="lg:col-span-9 space-y-6">
            
            {/* 4 Stat KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="card-luxury p-4 bg-[#FFFDF9] border border-[#E8DDD3] shadow-sm">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#2C2C2C]/60 block">
                  Doanh Thu Thực Tế
                </span>
                <div className="text-xl font-serif font-bold text-[#6A1B1A] mt-1 tabular-nums">
                  {totalRevenue.toLocaleString('vi-VN')}đ
                </div>
                <span className="text-[10px] text-emerald-700 font-medium">Đã thanh toán</span>
              </div>

              <div className="card-luxury p-4 bg-[#FFFDF9] border border-[#E8DDD3] shadow-sm">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#2C2C2C]/60 block">
                  Xe Đang Cho Thuê
                </span>
                <div className="text-xl font-serif font-bold text-[#6A1B1A] mt-1 tabular-nums">
                  {activeRentalsCount} <span className="text-xs font-sans font-normal text-[#2C2C2C]/60">xe</span>
                </div>
                <span className="text-[10px] text-[#D4AF37] font-semibold">Đang trên đường</span>
              </div>

              <div className="card-luxury p-4 bg-[#FFFDF9] border border-[#E8DDD3] shadow-sm">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#2C2C2C]/60 block">
                  Xe Sẵn Sàng
                </span>
                <div className="text-xl font-serif font-bold text-[#6A1B1A] mt-1 tabular-nums">
                  {availableVehiclesCount} <span className="text-xs font-sans font-normal text-[#2C2C2C]/60">xe</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-medium">Tại cửa hàng</span>
              </div>

              <div className="card-luxury p-4 bg-[#FFFDF9] border border-[#E8DDD3] shadow-sm">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#2C2C2C]/60 block">
                  Cảnh Báo Nhớt
                </span>
                <div className="text-xl font-serif font-bold text-red-700 mt-1 tabular-nums">
                  {oilAlertCount} <span className="text-xs font-sans font-normal text-[#2C2C2C]/60">xe</span>
                </div>
                <span className="text-[10px] text-amber-700 font-medium">Cần bảo dưỡng</span>
              </div>
            </div>

            {/* TAB: OVERVIEW & CHART */}
            {activeAdminTab === 'overview' && (
              <div className="space-y-6">
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-serif font-bold text-[#6A1B1A]">
                        Biểu Đồ Doanh Thu & Số Lượt Thuê Tuần Này
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">Biểu đồ xu hướng tuần tham khảo (Demo) · 4 thẻ KPI phía trên tính trực tiếp từ dữ liệu đơn</span>
                    </div>
                    <span className="text-xs font-semibold text-[#D4AF37] px-2.5 py-1 rounded-full bg-[#6A1B1A]">
                      Cao điểm cuối tuần T7-CN
                    </span>
                  </div>

                  <div className="h-52 w-full pt-4">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200">
                      <line x1="50" y1="30" x2="680" y2="30" stroke="#E8DDD3" strokeDasharray="3 3" />
                      <line x1="50" y1="80" x2="680" y2="80" stroke="#E8DDD3" strokeDasharray="3 3" />
                      <line x1="50" y1="130" x2="680" y2="130" stroke="#E8DDD3" strokeDasharray="3 3" />
                      <line x1="50" y1="170" x2="680" y2="170" stroke="#E8DDD3" />

                      {[
                        { day: 'Thứ 2', val: 70, rev: '1.2tr' },
                        { day: 'Thứ 3', val: 55, rev: '950k' },
                        { day: 'Thứ 4', val: 65, rev: '1.1tr' },
                        { day: 'Thứ 5', val: 90, rev: '1.6tr' },
                        { day: 'Thứ 6', val: 125, rev: '2.4tr' },
                        { day: 'Thứ 7', val: 155, rev: '3.8tr' },
                        { day: 'Chủ Nhật', val: 145, rev: '3.2tr' }
                      ].map((item, idx) => {
                        const x = 75 + idx * 88;
                        const barHeight = item.val;
                        const y = 170 - barHeight;
                        const isWeekend = idx >= 5;

                        return (
                          <g key={item.day}>
                            <rect
                              x={x}
                              y={y}
                              width="40"
                              height={barHeight}
                              rx="6"
                              fill={isWeekend ? '#6A1B1A' : '#C5A059'}
                              className="transition-all hover:opacity-80"
                            />
                            <text
                              x={x + 20}
                              y={y - 8}
                              textAnchor="middle"
                              className="text-[11px] font-mono fill-[#6A1B1A] font-bold"
                            >
                              {item.rev}
                            </text>
                            <text
                              x={x + 20}
                              y={190}
                              textAnchor="middle"
                              className="text-[11px] fill-[#2C2C2C]/70 font-medium"
                            >
                              {item.day}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                </div>

                {/* Quick Fleet Health Summary */}
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm">
                  <h3 className="text-base font-serif font-bold text-[#6A1B1A] mb-3">
                    Tình Trạng Kỹ Thuật Đội Xe Hôm Nay
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                      <div className="font-bold text-emerald-800">Xe Đạt Chuẩn Hoạt Động</div>
                      <div className="text-xl font-bold text-emerald-900 mt-1">
                        {vehicles.length - oilAlertCount} xe
                      </div>
                      <div className="text-emerald-700 mt-0.5">Nhớt mới, lốp & phanh an toàn</div>
                    </div>

                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <div className="font-bold text-amber-800">Sắp Đến Hạn Thay Nhớt (&lt;200km)</div>
                      <div className="text-xl font-bold text-amber-900 mt-1">
                        {vehiclesWithOilStatus.filter((v) => v.oilStatus === 'due_soon').length} xe
                      </div>
                      <div className="text-amber-700 mt-0.5">Cần chuẩn bị nhớt mới tại tiệm</div>
                    </div>

                    <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                      <div className="font-bold text-red-800">Đã Quá Hạn Định Mức</div>
                      <div className="text-xl font-bold text-red-900 mt-1">
                        {vehiclesWithOilStatus.filter((v) => v.oilStatus === 'overdue').length} xe
                      </div>
                      <div className="text-red-700 mt-0.5">Cần thay ngay trước khi cho thuê</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: BOOKINGS MANAGEMENT */}
            {activeAdminTab === 'bookings' && (
              <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                      Quản Lý Hợp Đồng Thuê Xe
                    </h3>
                    <span className="text-xs text-[#2C2C2C]/60">Theo dõi, duyệt đơn và cập nhật trạng thái trả xe</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#2C2C2C]/40 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Tìm mã đơn, SĐT..."
                        value={bookingSearch}
                        onChange={(e) => {
                          setBookingSearch(e.target.value);
                          setBookingPage(1);
                        }}
                        className="pl-8 pr-3 py-1.5 text-xs bg-white border border-[#E8DDD3] rounded-lg focus:ring-1 focus:ring-[#D4AF37]"
                      />
                    </div>

                    <select
                      value={bookingStatusFilter}
                      onChange={(e) => {
                        setBookingStatusFilter(e.target.value);
                        setBookingPage(1);
                      }}
                      className="text-xs py-1.5 px-3 bg-white border border-[#E8DDD3] rounded-lg focus:ring-1 focus:ring-[#D4AF37]"
                    >
                      <option value="all">Tất cả trạng thái ({bookings.length})</option>
                      <option value="pending_confirmation">Chờ xác nhận đơn trực tiếp</option>
                      <option value="waiting_handover">Chờ nhận xe</option>
                      <option value="active">Đang thuê</option>
                      <option value="return_requested">Yêu cầu trả xe ({bookings.filter((b) => b.rentalStatus === 'return_requested').length})</option>
                      <option value="overdue">Quá hạn</option>
                      <option value="completed">Đã hoàn thành</option>
                      <option value="cancelled">Đã hủy</option>
                    </select>
                  </div>
                </div>

                {pendingActionBookingsCount > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center justify-between">
                    <span>
                      Có <strong>{pendingActionBookingsCount}</strong> đơn hàng cần Admin xác nhận (đặt trực tiếp / trả xe / xin gia hạn).
                    </span>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DDD3] text-[#2C2C2C]/60 uppercase text-[10px] tracking-wider">
                        <th className="py-2.5 px-3">Mã Đơn</th>
                        <th className="py-2.5 px-3">Khách Hàng</th>
                        <th className="py-2.5 px-3">Xe Thuê</th>
                        <th className="py-2.5 px-3">Thời Gian</th>
                        <th className="py-2.5 px-3">Tổng Tiền</th>
                        <th className="py-2.5 px-3">Trạng Thái</th>
                        <th className="py-2.5 px-3 text-right">Thao Tác Admin</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDD3]">
                      {paginatedBookings.map((b) => {
                        const statusLabelMap: Record<RentalBooking['rentalStatus'], { label: string; cls: string }> = {
                          pending_confirmation: { label: 'Chờ xác nhận (Không ví)', cls: 'bg-amber-100 text-amber-800' },
                          waiting_handover: { label: 'Chờ giao xe', cls: 'bg-sky-100 text-sky-800' },
                          active: { label: 'Đang thuê', cls: 'bg-emerald-100 text-emerald-800' },
                          upcoming: { label: 'Sắp tới', cls: 'bg-indigo-100 text-indigo-800' },
                          return_requested: { label: 'Yêu cầu trả xe', cls: 'bg-purple-100 text-purple-800' },
                          overdue: { label: 'Quá hạn', cls: 'bg-red-100 text-red-800' },
                          completed: { label: 'Hoàn thành & Hoàn cọc', cls: 'bg-blue-100 text-blue-800' },
                          cancelled: { label: 'Đã hủy', cls: 'bg-gray-100 text-gray-700' }
                        };
                        const st = statusLabelMap[b.rentalStatus] || { label: b.rentalStatus, cls: 'bg-gray-100 text-gray-700' };
                        const endMs = new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
                        const isOverdueLive =
                          (b.rentalStatus === 'active' || b.rentalStatus === 'return_requested') &&
                          Number.isFinite(endMs) &&
                          Date.now() > endMs;

                        return (
                          <tr key={b.id} className="hover:bg-[#FAF8F5]/80 align-top">
                            <td className="py-3 px-3 font-mono font-bold text-[#6A1B1A]">
                              <div>{b.bookingCode}</div>
                              {b.bookingMode === 'direct_no_topup' && (
                                <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 text-[9px] text-amber-800 font-sans">
                                  Đặt trực tiếp
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-[#2C2C2C]">{b.customerName}</div>
                              <div className="text-[11px] text-[#2C2C2C]/60">{b.customerPhone}</div>
                            </td>
                            <td className="py-3 px-3 font-medium">
                              <div>{b.vehicleName}</div>
                              {b.returnLocation && (
                                <div className="text-[10px] text-purple-700 mt-0.5">
                                  Trả tại: {b.returnLocation} {b.handoverPhotoName ? `(Ảnh: ${b.handoverPhotoName})` : ''}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-[#2C2C2C]/70">
                              <div>{b.startDate} ({b.startTime})</div>
                              <div>→ {b.endDate} ({b.endTime})</div>
                            </td>
                            <td className="py-3 px-3 font-bold font-mono">
                              <div>{b.totalAmount.toLocaleString('vi-VN')}đ</div>
                              {b.pointsEarned > 0 && (
                                <div className="text-[10px] font-sans font-normal text-emerald-700">
                                  +{b.pointsEarned}đ {b.pointsCredited ? '(Đã cộng)' : '(Chờ trả xe)'}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 space-y-1">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${st.cls}`}>
                                {st.label}
                              </span>
                              {isOverdueLive && (
                                <div className="text-[10px] font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded inline-block">
                                  Quá hạn giờ trả
                                </div>
                              )}
                              {b.extensionStatus === 'pending' && (
                                <div className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                                  Xin gia hạn +{b.extensionRequestedDays} ngày
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right space-y-1.5">
                              {b.rentalStatus === 'pending_confirmation' && (
                                <button
                                  onClick={() => onApproveDirectBooking ? onApproveDirectBooking(b.id) : onUpdateBookingStatus(b.id, 'waiting_handover')}
                                  className="px-2.5 py-1 rounded bg-amber-600 text-white text-[11px] font-semibold hover:bg-amber-700 cursor-pointer block ml-auto"
                                >
                                  Xác Nhận Đơn
                                </button>
                              )}

                              {(b.rentalStatus === 'waiting_handover' || b.rentalStatus === 'upcoming') && (
                                <button
                                  onClick={() => onConfirmHandover ? onConfirmHandover(b.id) : onUpdateBookingStatus(b.id, 'active')}
                                  className="px-2.5 py-1 rounded bg-sky-700 text-white text-[11px] font-semibold hover:bg-sky-800 cursor-pointer block ml-auto"
                                >
                                  Xác Nhận Giao Xe
                                </button>
                              )}

                              {(b.rentalStatus === 'pending_confirmation' || b.rentalStatus === 'waiting_handover' || b.rentalStatus === 'upcoming') && (
                                <button
                                  onClick={() => onUpdateBookingStatus(b.id, 'cancelled')}
                                  className="px-2.5 py-1 rounded border border-red-300 text-red-700 bg-white hover:bg-red-50 text-[10px] font-semibold cursor-pointer block ml-auto"
                                >
                                  Hủy Đơn
                                </button>
                              )}

                              {b.extensionStatus === 'pending' && onApproveExtension && (
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    onClick={() => onApproveExtension(b.id, true)}
                                    className="px-2 py-1 rounded bg-emerald-700 text-white text-[10px] font-semibold hover:bg-emerald-800 cursor-pointer"
                                  >
                                    Duyệt Gia Hạn
                                  </button>
                                  <button
                                    onClick={() => onApproveExtension(b.id, false)}
                                    className="px-2 py-1 rounded bg-red-600 text-white text-[10px] font-semibold hover:bg-red-700 cursor-pointer"
                                  >
                                    Từ Chối
                                  </button>
                                </div>
                              )}

                              {(b.rentalStatus === 'active' || b.rentalStatus === 'overdue' || b.rentalStatus === 'return_requested') && (
                                <button
                                  onClick={() => onUpdateBookingStatus(b.id, 'completed')}
                                  className="px-2.5 py-1 rounded bg-[#6A1B1A] text-white text-[11px] font-semibold hover:bg-[#521312] cursor-pointer block ml-auto"
                                >
                                  Xác Nhận Trả Xe & Hoàn Cọc
                                </button>
                              )}

                              {b.rentalStatus === 'active' &&
                                typeof b.latitude === 'number' &&
                                typeof b.longitude === 'number' &&
                                onViewLiveMap && (
                                  <button
                                    type="button"
                                    onClick={() => onViewLiveMap(b)}
                                    className="px-2.5 py-1 rounded border border-[#D4AF37] bg-[#FAF8F5] text-[#6A1B1A] hover:bg-[#D4AF37] hover:text-[#521312] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ml-auto"
                                  >
                                    <MapPin className="w-3 h-3 text-[#C5A059]" />
                                    <span>View Map</span>
                                  </button>
                                )}

                              {(b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') && (
                                <span className="text-[11px] text-gray-400">Đã đối soát xong</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between pt-3 border-t border-[#E8DDD3] text-xs">
                  <span className="text-gray-500">
                    Trang {bookingPage} / {totalPages} (Tổng {filteredBookings.length} đơn)
                  </span>
                  <div className="flex gap-1">
                    <button
                      disabled={bookingPage <= 1}
                      onClick={() => setBookingPage((p) => Math.max(p - 1, 1))}
                      className="p-1.5 rounded border border-[#E8DDD3] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      disabled={bookingPage >= totalPages}
                      onClick={() => setBookingPage((p) => Math.min(p + 1, totalPages))}
                      className="p-1.5 rounded border border-[#E8DDD3] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Active Holds Monitor (Client Storage Sync) */}
                <div className="mt-4 pt-4 border-t border-[#E8DDD3] space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#D4AF37]" />
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#6A1B1A]">
                        Giám Sát Giữ Xe Tạm Thời ({systemConfig.holdMinutes} Phút) · {activeHoldsList.length} xe đang khóa chỗ
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={refreshHoldsSnapshot}
                      className="px-2.5 py-1 rounded-lg border border-[#E8DDD3] bg-white hover:bg-[#FAF8F5] text-[11px] font-semibold text-gray-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Làm mới</span>
                    </button>
                  </div>

                  {activeHoldsList.length === 0 ? (
                    <p className="text-[11px] text-gray-500">
                      Hiện không có xe nào đang bị giữ chỗ tạm thời trong trình duyệt.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      {activeHoldsList.map((hold) => {
                        const remainSec = Math.max(0, Math.ceil((hold.expiry - Date.now()) / 1000));
                        const mins = Math.floor(remainSec / 60);
                        const secs = remainSec % 60;
                        return (
                          <div
                            key={`${hold.source}-${hold.vehicleId}`}
                            className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="font-bold text-[#6A1B1A]">{hold.vehicleName}</div>
                              <div className="text-[11px] text-amber-800 font-mono">
                                Còn lại: {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')} · Nguồn: {hold.source === 'modal' ? 'Popup 3 bước' : 'Trang Đặt Xe'}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleReleaseHold(hold.source, hold.vehicleId)}
                              className="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold cursor-pointer shrink-0"
                            >
                              Mở Khóa
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB: OIL & MAINTENANCE */}
            {activeAdminTab === 'oil_maintenance' && (
              <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                      Giám Sát & Nhắc Lịch Thay Nhớt Định Mức (1.500km – 2.000km)
                    </h3>
                    <span className="text-xs text-[#2C2C2C]/60">Tự động cảnh báo khi xe chạy gần hết chu kỳ an toàn</span>
                  </div>

                  <button
                    onClick={() => handleExportCSV('oil')}
                    className="px-3 py-1.5 rounded-lg border border-[#E8DDD3] hover:bg-gray-50 text-xs flex items-center gap-1.5 text-gray-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Xuất CSV Bảo Dưỡng</span>
                  </button>
                </div>

                <div className="divide-y divide-[#E8DDD3]">
                  {vehiclesWithOilStatus.map((v) => (
                    <div key={v.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#6A1B1A]">{v.name}</span>
                          <span className="font-mono px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                            {v.plateNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              v.oilStatus === 'good'
                                ? 'bg-emerald-100 text-emerald-800'
                                : v.oilStatus === 'due_soon'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {v.oilStatus === 'good' ? 'An toàn' : v.oilStatus === 'due_soon' ? 'Sắp đến hạn' : 'Quá hạn!'}
                          </span>
                        </div>
                        <div className="text-gray-500 text-[11px] mt-0.5">
                          Km hiện tại: <strong className="font-mono">{v.currentKm} km</strong> · Lần thay gần nhất: {v.lastOilChangeKm} km · Đã chạy: <strong>{v.kmSinceLastChange} km</strong> / định mức {v.oilChangeIntervalKm} km
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedVehicleForOil(v);
                            setNewCurrentKm(v.currentKm.toString());
                          }}
                          className="px-3 py-1.5 rounded-xl bg-[#6A1B1A] text-white font-semibold text-xs hover:bg-[#521312] cursor-pointer flex items-center gap-1"
                        >
                          <Wrench className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Ghi Nhận Thay Nhớt</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: VEHICLES */}
            {activeAdminTab === 'vehicles' && (
              <div className="space-y-6">
                <LiveFleetMapPanel
                  bookings={bookings}
                  vehicles={vehicles}
                  storeLocation={systemConfig.storeLocation}
                  heightClassName="h-[340px] sm:h-[400px]"
                />

                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                        Toàn Bộ Đội Xe & Thiết Bị ({vehicles.length})
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">Quản lý định mức cọc, giá ngày, vị trí GPS và trạng thái xe</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {vehicles.map((v) => {
                      const activeBooking = bookings.find(
                        (b) => b.vehicleId === v.id && b.rentalStatus === 'active'
                      );
                      return (
                        <div key={v.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-2 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#6A1B1A] text-sm">{v.name}</span>
                            <span className="font-mono px-2 py-0.5 rounded bg-white border border-[#E8DDD3] text-[#2C2C2C]">
                              {v.plateNumber}
                            </span>
                          </div>
                          <div className="text-[#2C2C2C]/75">{v.engineSpecs}</div>
                          <div className="flex items-center justify-between pt-2 border-t border-[#E8DDD3] gap-2 flex-wrap">
                            <span>Giá thuê: <strong className="text-[#6A1B1A]">{v.pricePerDay.toLocaleString('vi-VN')}đ</strong></span>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  v.status === 'available'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : v.status === 'maintenance'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-red-100 text-red-800'
                                }`}
                              >
                                {v.status === 'available' ? 'Sẵn sàng' : v.status === 'maintenance' ? 'Đang bảo trì' : 'Đang cho thuê'}
                              </span>
                              {activeBooking && onViewLiveMap && (
                                <button
                                  type="button"
                                  onClick={() => onViewLiveMap(activeBooking)}
                                  className="px-2 py-0.5 rounded bg-[#6A1B1A] text-[#F6DD86] hover:bg-[#521312] font-bold inline-flex items-center gap-1 cursor-pointer text-[10px]"
                                >
                                  <MapPin className="w-3 h-3" />
                                  <span>View Map</span>
                                </button>
                              )}
                              {onToggleVehicleStatus && v.status !== 'rented' && (
                                <button
                                  onClick={() => onToggleVehicleStatus(v.id, v.status === 'maintenance' ? 'available' : 'maintenance')}
                                  className="px-2 py-0.5 rounded border border-[#6A1B1A]/30 text-[#6A1B1A] hover:bg-[#6A1B1A] hover:text-white font-semibold cursor-pointer text-[10px] transition-colors"
                                >
                                  {v.status === 'maintenance' ? 'Mở Sẵn Sàng' : 'Khóa Bảo Trì'}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CUSTOMERS */}
            {activeAdminTab === 'customers' && (
              <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                      Hồ Sơ Khách Hàng Hoàng Kim ({customersList.length})
                    </h3>
                    <span className="text-xs text-[#2C2C2C]/60">Tích lũy điểm thưởng và lịch sử thuê xe</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8DDD3] text-gray-500 uppercase text-[10px]">
                        <th className="py-2.5 px-3">Họ Tên</th>
                        <th className="py-2.5 px-3">Số Điện Thoại</th>
                        <th className="py-2.5 px-3">CCCD/Hộ Chiếu</th>
                        <th className="py-2.5 px-3">Số Lần Thuê</th>
                        <th className="py-2.5 px-3">Tổng Chi Tiêu</th>
                        <th className="py-2.5 px-3">Lần Thuê Cuối</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8DDD3]">
                      {customersList.map((c, i) => (
                        <tr key={i} className="hover:bg-[#FAF8F5]/80">
                          <td className="py-3 px-3 font-bold text-[#6A1B1A]">{c.name}</td>
                          <td className="py-3 px-3 font-mono">{c.phone}</td>
                          <td className="py-3 px-3 text-gray-600">{c.idCard}</td>
                          <td className="py-3 px-3 font-bold">{c.rentalCount} lượt</td>
                          <td className="py-3 px-3 font-mono font-bold text-emerald-700">
                            {c.totalSpent.toLocaleString('vi-VN')}đ
                          </td>
                          <td className="py-3 px-3 text-gray-500">{c.lastRental}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: DELIVERIES */}
            {activeAdminTab === 'deliveries' && (
              <div className="space-y-5">
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3] flex-wrap gap-2">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                        Điều Phối Giao Nhận Tận Nơi ({deliveryRequests.length})
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">
                        Theo dõi điểm giao, điểm trả đã xác nhận trên Google Maps & phân công nhân viên
                      </span>
                    </div>

                    <button
                      onClick={() => handleExportCSV('deliveries')}
                      className="px-3 py-1.5 rounded-lg border border-[#E8DDD3] hover:bg-gray-50 text-xs flex items-center gap-1.5 text-gray-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Xuất CSV Giao Nhận</span>
                    </button>
                  </div>

                  {deliveryRequests.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-400">
                      Chưa có yêu cầu giao xe nào.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {deliveryRequests.map((del) => {
                        const isInspecting = selectedDeliveryIdForMap === del.id;
                        const staffVal =
                          staffInputs[del.id] !== undefined
                            ? staffInputs[del.id]
                            : del.assignedStaff || '';
                        const pickupLoc = del.deliveryLocationData?.confirmed
                          ? del.deliveryLocationData
                          : null;
                        const returnLoc = del.returnLocationData?.confirmed
                          ? del.returnLocationData
                          : null;
                        const matchedVehicle = vehicles.find(
                          (v) => v.name === del.vehicleName
                        );
                        const plateNumberLabel =
                          matchedVehicle?.plateNumber || 'Theo điều phối kho xe';
                        const historyList = del.locationHistory || [];

                        return (
                          <div
                            key={del.id}
                            className={`p-4 rounded-xl border text-xs space-y-3 transition-colors ${
                              isInspecting
                                ? 'bg-amber-50/40 border-[#D4AF37]'
                                : 'bg-[#FAF8F5] border-[#E8DDD3]'
                            }`}
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-mono font-bold text-[#6A1B1A]">
                                    {del.requestCode}
                                  </span>
                                  {del.bookingCode && (
                                    <span className="px-2 py-0.5 rounded bg-[#6A1B1A]/10 text-[#6A1B1A] font-mono text-[10px] font-bold">
                                      Đơn: {del.bookingCode}
                                    </span>
                                  )}
                                  <span className="px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#521312] font-mono text-[10px] font-bold">
                                    Biển số: {plateNumberLabel}
                                  </span>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                                    {del.status}
                                  </span>
                                  {pickupLoc && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                      ✓ Có GPS giao xe
                                    </span>
                                  )}
                                  {returnLoc && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-100 text-teal-800">
                                      ✓ Có GPS trả xe
                                    </span>
                                  )}
                                  {historyList.length > 0 && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                                      {historyList.length} lần điều chỉnh vị trí
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <strong>Khách:</strong> {del.customerName} ({del.phone})
                                </div>
                                <div>
                                  <strong>Xe giao:</strong> {del.vehicleName} ({plateNumberLabel}) ·{' '}
                                  <strong>Giờ giao:</strong> {del.deliveryTime} ngày{' '}
                                  {del.deliveryDate}
                                </div>
                                <div>
                                  <strong>Điểm giao:</strong> {del.detailedAddress}
                                  {pickupLoc && (
                                    <span className="ml-1.5 font-mono text-[11px] text-emerald-700">
                                      ({pickupLoc.latitude.toFixed(5)}, {pickupLoc.longitude.toFixed(5)})
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <strong>Điểm trả:</strong> {del.returnLocation}
                                  {del.returnDate && ` (${del.returnTime || '18:00'} ${del.returnDate})`}
                                  {returnLoc && (
                                    <span className="ml-1.5 font-mono text-[11px] text-teal-700">
                                      ({returnLoc.latitude.toFixed(5)}, {returnLoc.longitude.toFixed(5)})
                                    </span>
                                  )}
                                </div>
                                {del.notes && (
                                  <div className="text-[11px] text-gray-600">
                                    <strong>Ghi chú:</strong> {del.notes}
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isInspecting) {
                                        setSelectedDeliveryIdForMap(null);
                                        setAdjustingTarget(null);
                                        setDraftAdjustedLocation(null);
                                        setAdjustmentReason('');
                                        setAdjustmentError('');
                                      } else {
                                        setSelectedDeliveryIdForMap(del.id);
                                        setAdjustingTarget(null);
                                        setDraftAdjustedLocation(null);
                                        setAdjustmentReason('');
                                        setAdjustmentError('');
                                      }
                                    }}
                                    className="px-3 py-1.5 rounded-lg bg-[#6A1B1A] text-[#F6DD86] font-semibold text-xs hover:bg-[#521312] cursor-pointer inline-flex items-center gap-1"
                                  >
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>{isInspecting ? 'Ẩn Bản Đồ' : 'XEM BẢN ĐỒ'}</span>
                                  </button>

                                  <a
                                    href={buildGoogleMapsDirectionsUrl({
                                      lat: pickupLoc?.latitude,
                                      lng: pickupLoc?.longitude,
                                      address: del.detailedAddress
                                    })}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-3 py-1.5 rounded-lg bg-white border border-[#D4AF37] text-[#6A1B1A] font-semibold text-xs hover:bg-amber-50 inline-flex items-center gap-1"
                                  >
                                    <Navigation className="w-3.5 h-3.5 text-[#D4AF37]" />
                                    <span>XEM CHỈ ĐƯỜNG</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </a>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                  <input
                                    type="text"
                                    placeholder="Nhân viên phụ trách..."
                                    value={staffVal}
                                    onChange={(e) =>
                                      setStaffInputs((prev) => ({
                                        ...prev,
                                        [del.id]: e.target.value
                                      }))
                                    }
                                    className="bg-white border border-[#E8DDD3] rounded-lg px-2.5 py-1 text-xs w-40 focus:outline-none focus:border-[#D4AF37]"
                                  />
                                  <select
                                    value={del.status}
                                    onChange={(e) =>
                                      onUpdateDeliveryStatus &&
                                      onUpdateDeliveryStatus(del.id, e.target.value, {
                                        assignedStaff: staffVal
                                      })
                                    }
                                    className="bg-white border border-[#E8DDD3] rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer"
                                  >
                                    <option value="pending">Chờ duyệt</option>
                                    <option value="confirmed">Đã xác nhận</option>
                                    <option value="in_delivery">Đang đi giao</option>
                                    <option value="completed">Đã giao xong</option>
                                    <option value="cancelled">Đã hủy</option>
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateDeliveryStatus &&
                                      onUpdateDeliveryStatus(del.id, del.status, {
                                        assignedStaff: staffVal
                                      })
                                    }
                                    className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white font-semibold text-xs hover:bg-emerald-800 cursor-pointer"
                                  >
                                    Lưu
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* STAGE 3: Desktop 2-column Detail & Map Inspector (Mobile/Tablet vertical) */}
                            {isInspecting && (
                              <div className="pt-4 mt-2 border-t border-[#D4AF37]/40 grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-5 items-start">
                                {/* Left: Shared Google Maps Component (View or Admin Adjustment mode) */}
                                <div>
                                  <GoogleMapsLocationPicker
                                    mode={
                                      adjustingTarget === 'DELIVERY'
                                        ? 'pickup'
                                        : adjustingTarget === 'RETURN'
                                        ? 'return'
                                        : 'view'
                                    }
                                    readonly={!adjustingTarget}
                                    canEdit={isAdminRole}
                                    permissionDeniedMessage={
                                      adjustingTarget && !isAdminRole
                                        ? 'Chỉ tài khoản ADMIN mới được quyền điều chỉnh địa điểm giao nhận.'
                                        : undefined
                                    }
                                    selectionTitle={
                                      adjustingTarget === 'DELIVERY'
                                        ? `Điều Chỉnh Điểm Giao Xe – ${del.requestCode}`
                                        : adjustingTarget === 'RETURN'
                                        ? `Điều Chỉnh Điểm Trả Xe – ${del.requestCode}`
                                        : `Bản Đồ Giao Nhận ${del.requestCode} – ${del.customerName}`
                                    }
                                    selectedLocation={
                                      adjustingTarget
                                        ? draftAdjustedLocation ||
                                          (adjustingTarget === 'DELIVERY' ? pickupLoc : returnLoc)
                                        : null
                                    }
                                    markerLocations={{
                                      store: systemConfig.storeLocation,
                                      pickup: pickupLoc,
                                      returnPoint: returnLoc
                                    }}
                                    mapHeight="h-[280px] sm:h-[340px] lg:h-[400px]"
                                    allowCurrentLocation={Boolean(adjustingTarget)}
                                    allowAddressSearch={Boolean(adjustingTarget)}
                                    showDirections
                                    confirmButtonLabel="CHỌN VỊ TRÍ MỚI NÀY"
                                    onConfirmLocation={(picked) => {
                                      setDraftAdjustedLocation(picked);
                                      setAdjustmentError('');
                                    }}
                                    onCancelSelection={() => {
                                      setAdjustingTarget(null);
                                      setDraftAdjustedLocation(null);
                                      setAdjustmentError('');
                                    }}
                                  />
                                </div>

                                {/* Right: Delivery Details, Staff Controls, Admin Location Adjustment & History */}
                                <div className="bg-white border border-[#E8DDD3] rounded-2xl p-4 space-y-4">
                                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E8DDD3]">
                                    <div>
                                      <h4 className="font-serif font-bold text-sm text-[#6A1B1A]">
                                        Chi Tiết Giao Nhận & Điều Chỉnh
                                      </h4>
                                      <p className="text-[11px] text-gray-500">
                                        {del.requestCode} · Biển số: <strong>{plateNumberLabel}</strong>
                                      </p>
                                    </div>
                                    <a
                                      href={buildGoogleMapsDirectionsUrl({
                                        lat: pickupLoc?.latitude,
                                        lng: pickupLoc?.longitude,
                                        address: del.detailedAddress
                                      })}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6A1B1A] text-[#F6DD86] font-bold text-[11px] hover:bg-[#521312]"
                                    >
                                      <Navigation className="w-3 h-3" />
                                      <span>Chỉ Đường</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </div>

                                  <div className="space-y-2 text-[11px] text-[#2C2C2C]">
                                    <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                                      <div className="font-bold text-[#6A1B1A]">
                                        Điểm Giao / Nhận Xe:
                                      </div>
                                      <div>{del.detailedAddress}</div>
                                      {pickupLoc && (
                                        <div className="font-mono text-emerald-700">
                                          Tọa độ: {pickupLoc.latitude.toFixed(5)},{' '}
                                          {pickupLoc.longitude.toFixed(5)}
                                        </div>
                                      )}
                                    </div>

                                    <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                                      <div className="font-bold text-teal-800">
                                        Điểm Trả Xe Dự Kiến:
                                      </div>
                                      <div>{del.returnLocation}</div>
                                      {returnLoc && (
                                        <div className="font-mono text-teal-700">
                                          Tọa độ: {returnLoc.latitude.toFixed(5)},{' '}
                                          {returnLoc.longitude.toFixed(5)}
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  {/* RBAC Admin Location Adjustment Controls */}
                                  <div className="pt-2 border-t border-[#E8DDD3] space-y-2.5">
                                    <div className="flex items-center justify-between gap-2 flex-wrap">
                                      <span className="font-bold text-[#6A1B1A] flex items-center gap-1.5">
                                        <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
                                        <span>Điều Chỉnh Địa Điểm</span>
                                      </span>

                                      {isAdminRole ? (
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setAdjustingTarget('DELIVERY');
                                              setDraftAdjustedLocation(pickupLoc);
                                              setAdjustmentError('');
                                            }}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                              adjustingTarget === 'DELIVERY'
                                                ? 'bg-[#6A1B1A] text-[#F6DD86] border-[#6A1B1A]'
                                                : 'bg-white text-[#6A1B1A] border-[#D4AF37] hover:bg-amber-50'
                                            }`}
                                          >
                                            Sửa Điểm Giao
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setAdjustingTarget('RETURN');
                                              setDraftAdjustedLocation(returnLoc);
                                              setAdjustmentError('');
                                            }}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                                              adjustingTarget === 'RETURN'
                                                ? 'bg-[#0F766E] text-white border-[#0F766E]'
                                                : 'bg-white text-[#0F766E] border-teal-500 hover:bg-teal-50'
                                            }`}
                                          >
                                            Sửa Điểm Trả
                                          </button>
                                        </div>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-semibold">
                                          <ShieldAlert className="w-3 h-3" />
                                          <span>Chỉ ADMIN mới được sửa địa điểm</span>
                                        </span>
                                      )}
                                    </div>

                                    {isAdminRole && adjustingTarget && (
                                      <div className="p-3 rounded-xl bg-amber-50/60 border border-[#D4AF37]/60 space-y-2.5">
                                        <div className="text-[11px] font-bold text-[#6A1B1A]">
                                          Đang điều chỉnh:{' '}
                                          {adjustingTarget === 'DELIVERY'
                                            ? 'Điểm Giao / Nhận Xe'
                                            : 'Điểm Trả Xe'}
                                        </div>

                                        {draftAdjustedLocation ? (
                                          <div className="p-2 rounded-lg bg-white border border-emerald-200 text-[11px] space-y-0.5">
                                            <div className="font-semibold text-emerald-800">
                                              Vị trí mới đã chọn: {draftAdjustedLocation.address}
                                            </div>
                                            <div className="font-mono text-gray-500">
                                              {draftAdjustedLocation.latitude.toFixed(5)},{' '}
                                              {draftAdjustedLocation.longitude.toFixed(5)}
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="text-[11px] text-amber-800">
                                            Vui lòng chọn vị trí mới trên bản đồ bên trái và bấm "CHỌN VỊ TRÍ MỚI NÀY".
                                          </div>
                                        )}

                                        <div>
                                          <label className="block text-[11px] font-bold text-[#6A1B1A] mb-1">
                                            Lý do điều chỉnh địa điểm <span className="text-red-500">*</span>
                                          </label>
                                          <textarea
                                            rows={2}
                                            value={adjustmentReason}
                                            onChange={(e) => {
                                              setAdjustmentReason(e.target.value);
                                              setAdjustmentError('');
                                            }}
                                            placeholder="VD: Khách đổi khách sạn từ Bãi Sau sang đường Hạ Long theo xác nhận hotline..."
                                            className="w-full bg-white border border-[#E8DDD3] rounded-lg p-2 text-xs focus:outline-none focus:border-[#D4AF37]"
                                          />
                                        </div>

                                        {adjustmentError && (
                                          <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-[11px] flex items-center gap-1.5">
                                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                                            <span>{adjustmentError}</span>
                                          </div>
                                        )}

                                        <div className="flex items-center justify-end gap-2">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setAdjustingTarget(null);
                                              setDraftAdjustedLocation(null);
                                              setAdjustmentReason('');
                                              setAdjustmentError('');
                                            }}
                                            className="px-3 py-1.5 rounded-lg border border-[#E8DDD3] bg-white text-[11px] font-semibold text-gray-700 cursor-pointer"
                                          >
                                            Hủy
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if (!draftAdjustedLocation) {
                                                setAdjustmentError(
                                                  'Vui lòng chọn và xác nhận vị trí mới trên bản đồ bên trái trước khi lưu.'
                                                );
                                                return;
                                              }
                                              if (adjustmentReason.trim().length < 5) {
                                                setAdjustmentError(
                                                  'Vui lòng nhập rõ lý do điều chỉnh địa điểm (ít nhất 5 ký tự).'
                                                );
                                                return;
                                              }
                                              onAdjustDeliveryLocation?.(del.id, {
                                                targetType: adjustingTarget,
                                                newLocation: draftAdjustedLocation,
                                                adjustmentReason: adjustmentReason.trim()
                                              });
                                              setAdjustingTarget(null);
                                              setDraftAdjustedLocation(null);
                                              setAdjustmentReason('');
                                              setAdjustmentError('');
                                            }}
                                            className="golden-shine px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] font-bold text-[11px] cursor-pointer shadow-xs"
                                          >
                                            Lưu Điều Chỉnh Địa Điểm
                                          </button>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                  {/* Preserved Location Change Audit History */}
                                  <div className="pt-2 border-t border-[#E8DDD3] space-y-2">
                                    <div className="font-bold text-[#6A1B1A] flex items-center gap-1.5">
                                      <History className="w-3.5 h-3.5 text-[#D4AF37]" />
                                      <span>Lịch Sử Thay Đổi Địa Điểm ({historyList.length})</span>
                                    </div>
                                    {historyList.length === 0 ? (
                                      <p className="text-[11px] text-gray-500">
                                        Chưa có điều chỉnh nào. Vị trí gốc từ khách hàng vẫn đang được giữ nguyên.
                                      </p>
                                    ) : (
                                      <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                                        {historyList.map((item) => (
                                          <div
                                            key={item.id}
                                            className="p-2.5 rounded-lg bg-[#FAF8F5] border border-[#E8DDD3] text-[10.5px] space-y-1"
                                          >
                                            <div className="flex items-center justify-between gap-2 font-bold text-[#6A1B1A]">
                                              <span>
                                                [{item.targetType === 'DELIVERY' ? 'Điểm Giao' : 'Điểm Trả'}] {item.actor}
                                              </span>
                                              <span className="font-mono text-gray-500">
                                                {item.timestamp}
                                              </span>
                                            </div>
                                            <div className="text-gray-700">
                                              <strong>Lý do:</strong> {item.adjustmentReason}
                                            </div>
                                            {item.previousLocation && (
                                              <div className="text-gray-500">
                                                <strong>Cũ:</strong> {item.previousLocation.address} (
                                                {item.previousLocation.latitude.toFixed(5)},{' '}
                                                {item.previousLocation.longitude.toFixed(5)})
                                              </div>
                                            )}
                                            <div className="text-emerald-800 font-medium">
                                              <strong>Mới:</strong> {item.newLocation.address} (
                                              {item.newLocation.latitude.toFixed(5)},{' '}
                                              {item.newLocation.longitude.toFixed(5)})
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Bookings with confirmed map coordinates */}
                {bookings.some((b) => b.deliveryLocationData?.confirmed) && (
                  <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-3">
                    <h4 className="text-sm font-serif font-bold text-[#6A1B1A]">
                      Đơn Đặt Xe Có Ghim Tọa Độ Giao Xe Từ Bước Đặt Chỗ
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      {bookings
                        .filter((b) => b.deliveryLocationData?.confirmed)
                        .map((b) => (
                          <div
                            key={b.id}
                            className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-bold text-[#6A1B1A]">
                                {b.bookingCode}
                              </span>
                              <a
                                href={buildGoogleMapsDirectionsUrl({
                                  lat: b.deliveryLocationData?.latitude,
                                  lng: b.deliveryLocationData?.longitude,
                                  address: b.deliveryLocationData?.address
                                })}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6A1B1A] hover:underline"
                              >
                                <Navigation className="w-3 h-3 text-[#D4AF37]" />
                                <span>Chỉ Đường</span>
                              </a>
                            </div>
                            <div>
                              <strong>{b.customerName}</strong> ({b.customerPhone}) · {b.vehicleName}
                            </div>
                            <div className="text-[11px] text-gray-700">
                              {b.deliveryLocationData?.address}
                            </div>
                            <div className="text-[10px] font-mono text-emerald-700">
                              {b.deliveryLocationData?.latitude.toFixed(5)},{' '}
                              {b.deliveryLocationData?.longitude.toFixed(5)}
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: WALLET TOPUPS */}
            {activeAdminTab === 'wallet_topups' && (
              <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                      Duyệt Yêu Cầu Nạp Điểm Ví
                    </h3>
                    <span className="text-xs text-[#2C2C2C]/60">Đối soát giao dịch chuyển khoản VietQR và ghi có điểm cho khách</span>
                  </div>

                  <button
                    onClick={() => handleExportCSV('topups')}
                    className="px-3 py-1.5 rounded-lg border border-[#E8DDD3] hover:bg-gray-50 text-xs flex items-center gap-1.5 text-gray-700 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Xuất CSV Giao Dịch Ví</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {transactions
                    .filter((t) => t.type === 'topup')
                    .map((tx) => (
                      <div key={tx.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold text-gray-900">{tx.description}</div>
                          <div className="text-gray-500 text-[11px] font-mono mt-0.5">
                            Mã: {tx.id} · Thời gian: {tx.date}
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 flex-wrap">
                          <span className="font-serif font-bold text-base text-[#D4AF37]">
                            +{tx.points} pts
                          </span>

                          {tx.status === 'pending' ? (
                            <>
                              <button
                                onClick={() => onApproveTopup && onApproveTopup(tx.id)}
                                className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white font-semibold text-xs hover:bg-emerald-800 cursor-pointer"
                              >
                                Duyệt Đã Nhận Tiền
                              </button>
                              {onRejectTopup && (
                                <button
                                  onClick={() => onRejectTopup(tx.id)}
                                  className="px-3 py-1.5 rounded-xl bg-white border border-red-300 text-red-700 font-semibold text-xs hover:bg-red-50 cursor-pointer inline-flex items-center gap-1"
                                >
                                  <Ban className="w-3 h-3" />
                                  <span>Từ Chối</span>
                                </button>
                              )}
                            </>
                          ) : tx.status === 'failed' ? (
                            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-red-50 text-red-700 border border-red-200">
                              Đã từ chối
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Đã duyệt
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* TAB: TICKETS */}
            {activeAdminTab === 'tickets' && (
              <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                  <div>
                    <h3 className="text-lg font-serif font-bold text-[#6A1B1A]">
                      Xử Lý Khiếu Nại & Phiếu Hỗ Trợ ({tickets.length})
                    </h3>
                    <span className="text-xs text-[#2C2C2C]/60">Phản hồi khách hàng và cập nhật tiến độ giải quyết</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="p-4 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#6A1B1A]">{t.ticketCode}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          {t.status}
                        </span>
                      </div>
                      <div className="font-bold text-gray-900">{t.title}</div>
                      <p className="text-gray-600">{t.content}</p>
                      <div className="text-[11px] text-gray-500">
                        Khách: {t.fullName} · {t.phone} · Tạo: {t.createdAt}
                      </div>

                      {t.adminReply && (
                        <div className="p-2 rounded bg-emerald-50 text-emerald-800 text-[11px] border border-emerald-200">
                          <strong>Admin đã trả lời:</strong> {t.adminReply}
                        </div>
                      )}

                      <div className="pt-2 flex justify-end">
                        <button
                          onClick={() => {
                            setSelectedTicketForReply(t);
                            setReplyText(t.adminReply || '');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{t.adminReply ? 'Sửa Phản Hồi' : 'Gửi Phản Hồi Khách'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: SETTINGS & AUDIT LOG */}
            {activeAdminTab === 'settings_audit' && (
              <div className="space-y-6">
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-[#6A1B1A] flex items-center gap-2">
                        <Settings className="w-5 h-5 text-[#D4AF37]" />
                        <span>Cấu Hình Quy Chuẩn Hệ Thống (V1.0)</span>
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">Thiết lập tỷ giá điểm, khuyến mãi dài ngày, thông báo & thời gian giữ xe</span>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (onUpdateSystemConfig) {
                        onUpdateSystemConfig({
                          ...systemConfig,
                          pointValueVnd: cfgPointVnd,
                          rewardRatePercent: cfgRewardPct,
                          overduePointsPerHour: cfgOverduePts,
                          holdMinutes: cfgHoldMins,
                          enableTabletLandscapeNav: cfgTabletLandscapeNav,
                          promoDiscount3DaysPercent: cfgPromoDiscount,
                          smtpHostLabel: cfgSmtpHost,
                          pushNotifyNewBooking: cfgPushBooking,
                          pushNotifyOverdue: cfgPushOverdue
                        });
                      }
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs"
                  >
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">Giá trị 1 điểm (VNĐ)</label>
                      <input
                        type="number"
                        min={100}
                        step={100}
                        value={cfgPointVnd}
                        onChange={(e) => setCfgPointVnd(Number(e.target.value) || 1000)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">Tỷ lệ tích điểm (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={cfgRewardPct}
                        onChange={(e) => setCfgRewardPct(Number(e.target.value) || 10)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">Phí quá hạn (điểm / giờ)</label>
                      <input
                        type="number"
                        min={0}
                        value={cfgOverduePts}
                        onChange={(e) => setCfgOverduePts(Number(e.target.value) || 30)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">Thời gian giữ xe (phút)</label>
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={cfgHoldMins}
                        onChange={(e) => setCfgHoldMins(Number(e.target.value) || 5)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">Ưu đãi thuê ≥ 3 ngày (%)</label>
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={cfgPromoDiscount}
                        onChange={(e) => setCfgPromoDiscount(Math.max(0, Number(e.target.value) || 0))}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono font-bold"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block font-bold text-[#6A1B1A] mb-1">
                        Máy chủ Email / SMTP Gửi Biên Nhận (Cấu hình lưu trình duyệt Demo)
                      </label>
                      <input
                        type="text"
                        value={cfgSmtpHost}
                        onChange={(e) => setCfgSmtpHost(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-mono text-xs"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap gap-4 pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={cfgPushBooking}
                          onChange={(e) => setCfgPushBooking(e.target.checked)}
                          className="w-4 h-4 accent-[#6A1B1A] rounded cursor-pointer"
                        />
                        <span className="font-medium text-gray-700">Thông báo chuông 3D khi có đơn mới</span>
                      </label>

                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={cfgPushOverdue}
                          onChange={(e) => setCfgPushOverdue(e.target.checked)}
                          className="w-4 h-4 accent-[#6A1B1A] rounded cursor-pointer"
                        />
                        <span className="font-medium text-gray-700">Cảnh báo đơn sắp hoặc quá hạn trả xe</span>
                      </label>
                    </div>

                    <div className="sm:col-span-2 lg:col-span-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#E8DDD3]">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={cfgTabletLandscapeNav}
                          onChange={(e) => setCfgTabletLandscapeNav(e.target.checked)}
                          className="w-4 h-4 accent-[#6A1B1A] rounded cursor-pointer"
                        />
                        <span className="font-semibold text-[#6A1B1A]">
                          Hiển thị Bottom Navigation trên Tablet ngang (1024px – 1199px)
                        </span>
                      </label>

                      <button
                        type="submit"
                        className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] font-bold uppercase tracking-wider cursor-pointer shadow"
                      >
                        Lưu Cấu Hình Hệ Thống
                      </button>
                    </div>
                  </form>
                </div>

                {/* Verified Official Store Location Config (Admin Verified Google Maps Marker) */}
                <div className="bg-[#FFFDF9] border border-[#D4AF37]/60 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E8DDD3]">
                    <div>
                      <h3 className="text-base sm:text-lg font-serif font-bold text-[#6A1B1A] flex items-center gap-2">
                        <Store className="w-5 h-5 text-[#D4AF37]" />
                        <span>Xác Minh Địa Điểm Cửa Hàng Chính Thức (Google Maps)</span>
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/65">
                        Chỉ hiển thị ghim cửa hàng Hoàng Anh cho khách hàng sau khi Admin kiểm tra & xác nhận tọa độ chính xác
                      </span>
                    </div>
                    {isVerifiedStoreCoords(systemConfig.storeLocation) ? (
                      <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã Xác Minh Tọa Độ
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        Chưa Xác Minh Ghim Cửa Hàng
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">
                        Tên Cửa Hàng Hiển Thị
                      </label>
                      <input
                        type="text"
                        value={cfgStoreName}
                        onChange={(e) => setCfgStoreName(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#6A1B1A] mb-1">
                        Địa Chỉ Cửa Hàng Chính Thức
                      </label>
                      <input
                        type="text"
                        value={cfgStoreAddress}
                        onChange={(e) => setCfgStoreAddress(e.target.value)}
                        className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3]"
                      />
                    </div>
                  </div>

                  <GoogleMapsLocationPicker
                    mode="store"
                    canEdit={isAdminRole}
                    permissionDeniedMessage={
                      !isAdminRole
                        ? 'STATE-12: Tài khoản MOD không có quyền thay đổi tọa độ cửa hàng chính thức. Vui lòng đăng nhập ADMIN.'
                        : undefined
                    }
                    selectionTitle="Chọn & Xác Minh Tọa Độ Cửa Hàng Hoàng Anh"
                    selectedLocation={cfgStoreConfirmedLoc}
                    markerLocations={{
                      store: systemConfig.storeLocation
                    }}
                    mapHeight="h-[260px] sm:h-[320px]"
                    confirmButtonLabel="XÁC MINH & LƯU VỊ TRÍ CỬA HÀNG"
                    onConfirmLocation={(confirmed) => {
                      if (!isAdminRole) return;
                      setCfgStoreConfirmedLoc(confirmed);
                      setCfgStoreAddress(confirmed.address || cfgStoreAddress);
                      if (onUpdateSystemConfig) {
                        onUpdateSystemConfig({
                          ...systemConfig,
                          storeLocation: {
                            name: cfgStoreName.trim() || DEFAULT_STORE_LOCATION_CONFIG.name,
                            address: confirmed.address || cfgStoreAddress.trim(),
                            latitude: confirmed.latitude,
                            longitude: confirmed.longitude,
                            verifiedByAdmin: true,
                            updatedAt: new Date().toLocaleString('vi-VN')
                          }
                        });
                      }
                    }}
                    onCancelSelection={() => {
                      if (!isAdminRole) return;
                      setCfgStoreConfirmedLoc(null);
                      if (onUpdateSystemConfig) {
                        onUpdateSystemConfig({
                          ...systemConfig,
                          storeLocation: {
                            name: cfgStoreName.trim() || DEFAULT_STORE_LOCATION_CONFIG.name,
                            address: cfgStoreAddress.trim() || DEFAULT_STORE_LOCATION_CONFIG.address,
                            verifiedByAdmin: false,
                            updatedAt: new Date().toLocaleString('vi-VN')
                          }
                        });
                      }
                    }}
                  />
                </div>

                {/* Staff / RBAC Matrix */}
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E8DDD3]">
                    <div>
                      <h3 className="text-base font-serif font-bold text-[#6A1B1A] flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                        <span>Ma Trận Phân Quyền Tài Khoản (RBAC - Client Guard)</span>
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">
                        Kiểm soát quyền truy cập trang Quản trị tại trình duyệt; phân quyền thực tế cần JWT/Session từ Backend API.
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#D4AF37]/40 space-y-1">
                      <div className="font-bold text-[#6A1B1A]">ADMIN Toàn Quyền</div>
                      <p className="text-[11px] text-gray-600">
                        Duyệt/từ chối nạp ví, hoàn cọc, mở khóa giữ chỗ, chỉnh cấu hình hệ thống, xuất CSV & xem Audit Log.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                      <div className="font-bold text-[#6A1B1A]">MOD Điều Phối</div>
                      <p className="text-[11px] text-gray-600">
                        Xác nhận đơn trực tiếp, giao/nhận xe, ghi nhận thay nhớt, phản hồi khiếu nại và điều phối giao tận nơi.
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1">
                      <div className="font-bold text-gray-800">CUSTOMER Thành Viên</div>
                      <p className="text-[11px] text-gray-600">
                        Đặt xe 3 bước, giữ chỗ 5 phút, theo dõi đồng hồ thuê 3D, xem lịch sử cá nhân và nạp/dùng điểm ví.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Audit Log Viewer */}
                <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD3]">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-[#6A1B1A] flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[#D4AF37]" />
                        <span>Nhật Ký Audit Hệ Thống ({auditLogs.length})</span>
                      </h3>
                      <span className="text-xs text-[#2C2C2C]/60">Ghi nhận tự động các thao tác đặt xe, duyệt đơn, hoàn cọc, tích điểm & cấu hình</span>
                    </div>

                    <button
                      onClick={() => handleExportCSV('audit')}
                      className="px-3 py-1.5 rounded-lg border border-[#E8DDD3] hover:bg-gray-50 text-xs flex items-center gap-1.5 text-gray-700 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Xuất CSV Audit</span>
                    </button>
                  </div>

                  {auditLogs.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-500">
                      Chưa có nhật ký thay đổi nào trong phiên hiện tại.
                    </div>
                  ) : (
                    <div className="overflow-x-auto max-h-96 overflow-y-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E8DDD3] text-gray-500 uppercase text-[10px]">
                            <th className="py-2 px-3">Thời Gian</th>
                            <th className="py-2 px-3">Người Thực Hiện</th>
                            <th className="py-2 px-3">Hành Động</th>
                            <th className="py-2 px-3">Đối Tượng</th>
                            <th className="py-2 px-3">Chi Tiết</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8DDD3]">
                          {auditLogs.map((log) => (
                            <tr key={log.id} className="hover:bg-[#FAF8F5]">
                              <td className="py-2.5 px-3 font-mono text-[11px] text-gray-500 whitespace-nowrap">{log.timestamp}</td>
                              <td className="py-2.5 px-3 font-semibold text-[#6A1B1A]">{log.actor}</td>
                              <td className="py-2.5 px-3 font-bold">{log.action}</td>
                              <td className="py-2.5 px-3 font-mono text-[11px]">{log.target}</td>
                              <td className="py-2.5 px-3 text-gray-600">{log.details}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal: Record Oil Change */}
        {selectedVehicleForOil && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
              <div>
                <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider block">
                  CẬP NHẬT BẢO DƯỠNG
                </span>
                <h3 className="text-xl font-serif font-bold text-[#6A1B1A]">
                  Ghi Nhận Thay Nhớt: {selectedVehicleForOil.name}
                </h3>
                <p className="text-xs text-[#2C2C2C]/70 mt-1">
                  Biển số: <strong className="font-mono">{selectedVehicleForOil.plateNumber}</strong> · Định mức: {selectedVehicleForOil.oilChangeIntervalKm} km
                </p>
              </div>

              <form onSubmit={handleSaveOilChange} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-[#6A1B1A] mb-1">
                    Số Km Hiện Tại Của Đồng Hồ Xe *
                  </label>
                  <input
                    type="number"
                    value={newCurrentKm}
                    onChange={(e) => setNewCurrentKm(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-sm font-mono font-bold text-[#2C2C2C] focus:ring-1 focus:ring-[#D4AF37]"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#6A1B1A] mb-1">
                      Thương Hiệu & Loại Nhớt
                    </label>
                    <select
                      value={oilBrand}
                      onChange={(e) => setOilBrand(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    >
                      <option value="Castrol Power1 Scooter 10W-40 0.8L">Castrol Power1 Scooter 10W-40</option>
                      <option value="Motul Scooter Expert LE 10W-40">Motul Scooter Expert LE</option>
                      <option value="Honda Genuine Scooter Oil 0.8L">Honda Genuine Oil</option>
                      <option value="Castrol Power1 4T 20W-50 (Xe Số)">Castrol Power1 4T (Xe Số)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#6A1B1A] mb-1">
                      Chi Phí Thay Nhớt (VNĐ)
                    </label>
                    <input
                      type="number"
                      value={oilCost}
                      onChange={(e) => setOilCost(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs font-mono focus:ring-1 focus:ring-[#D4AF37]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#6A1B1A] mb-1">
                    Kỹ Thuật Viên / Garage Thực Hiện
                  </label>
                  <input
                    type="text"
                    value={oilMechanic}
                    onChange={(e) => setOilMechanic(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#6A1B1A] mb-1">
                    Ghi Chú Kỹ Thuật Kèm Theo
                  </label>
                  <input
                    type="text"
                    value={oilNotes}
                    onChange={(e) => setOilNotes(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-[11px] text-[#2C2C2C]/70">
                  Lần thay nhớt tiếp theo sẽ được tự động thiết lập tại: <strong className="font-mono text-[#6A1B1A]">{(Number(newCurrentKm) || selectedVehicleForOil.currentKm) + selectedVehicleForOil.oilChangeIntervalKm} km</strong>.
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setSelectedVehicleForOil(null)}
                    className="px-4 py-2 font-semibold text-[#2C2C2C]/70 hover:text-[#2C2C2C] cursor-pointer"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-bold uppercase tracking-wider shadow cursor-pointer"
                  >
                    Lưu Hồ Sơ Bảo Dưỡng
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Reply to ticket */}
        {selectedTicketForReply && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-[#FFFDF9] border border-[#E8DDD3] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between">
                <h3 className="font-serif font-bold text-lg text-[#6A1B1A]">
                  Phản Hồi Phiếu {selectedTicketForReply.ticketCode}
                </h3>
                <button
                  onClick={() => setSelectedTicketForReply(null)}
                  className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF8F5] text-xs space-y-1">
                <div><strong>Khách:</strong> {selectedTicketForReply.fullName} ({selectedTicketForReply.phone})</div>
                <div><strong>Vấn đề:</strong> {selectedTicketForReply.title}</div>
                <p className="text-gray-600">{selectedTicketForReply.content}</p>
              </div>

              <form onSubmit={handleSendTicketReply} className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-gray-800 mb-1">
                    Nội dung phản hồi chính thức từ Hoàng Anh:
                  </label>
                  <textarea
                    rows={4}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Nhập hướng dẫn xử lý hoặc thông báo kết quả giải quyết..."
                    className="w-full p-2.5 rounded-xl bg-white border border-[#E8DDD3] text-xs focus:ring-1 focus:ring-[#D4AF37]"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTicketForReply(null)}
                    className="px-4 py-2 font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow cursor-pointer"
                  >
                    Lưu & Gửi Cho Khách
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
