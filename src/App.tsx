import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header, ActiveTab } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { UserProfile } from './components/LoginModal';
import { CustomerDashboard } from './components/CustomerDashboard';
import { Hero } from './components/Hero';
import { SearchBookingBar } from './components/SearchBookingBar';
import { TenServicesSection } from './components/TenServicesSection';
import { TenStepsProcess } from './components/TenStepsProcess';
import { ServicesSection } from './components/ServicesSection';
import { VehicleList } from './components/VehicleList';
import { PricingTable } from './components/PricingTable';
import { ActiveRentals } from './components/ActiveRentals';
import { LoyaltyWallet } from './components/LoyaltyWallet';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { CustomerJourneySection } from './components/CustomerJourneySection';
import { TravelHeroBanner } from './components/TravelHeroBanner';
import { RentalTimeSliderSection } from './components/RentalTimeSliderSection';
import { CustomerSupportSection } from './components/CustomerSupportSection';
import { LiveRentalMapModal } from './components/LiveRentalMap';
import {
  apiLogout,
  apiSandboxLogin,
  fetchServerCapabilities
} from './utils/customerApi';
import {
  GoogleMapsProvider,
  DEFAULT_STORE_LOCATION_CONFIG
} from './components/GoogleMapsProvider';
import {
  backfillBookingCoordinates,
  getInitialCoordinatesForBooking,
  stepActiveBookingCoordinates,
  stepSingleBookingCoordinates
} from './utils/liveLocation';

// 9 Pages for V3 Master Prompt
import { BookingPage } from './pages/BookingPage';
import { RentalHistoryPage } from './pages/RentalHistoryPage';
import { TopupWalletPage } from './pages/TopupWalletPage';
import { PricingPage } from './pages/PricingPage';
import { GuidePage } from './pages/GuidePage';
import { SupportComplaintPage } from './pages/SupportComplaintPage';
import { OtherServicesPage } from './pages/OtherServicesPage';
import { DeliveryPage } from './pages/DeliveryPage';
import { NewsPage } from './pages/NewsPage';

import {
  INITIAL_VEHICLES,
  INITIAL_BOOKINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OIL_LOGS,
  INITIAL_SUPPORT_TICKETS,
  INITIAL_DELIVERY_REQUESTS
} from './data/initialData';
import {
  Vehicle,
  VehicleStatus,
  RentalBooking,
  WalletTransaction,
  AppNotification,
  OilChangeLog,
  SupportTicket,
  DeliveryRequest,
  VehicleCategory,
  SystemConfig,
  AuditLogEntry,
  RentalLocation
} from './types/rental';
import { createLocationAdjustmentRecord } from './utils/locationService';
import { CheckCircle2, AlertCircle, Sparkles, X, ShieldCheck, Lock } from 'lucide-react';

interface Toast {
  id: string;
  title: string;
  desc: string;
  type?: 'success' | 'info' | 'warning';
}

const getTabFromUrl = (): ActiveTab => {
  const path = window.location.pathname.replace(/^\//, '');
  const validTabs: ActiveTab[] = [
    'home',
    'dat-thue-xe',
    'lich-su-thue-xe',
    'nap-diem',
    'bang-gia',
    'huong-dan',
    'khieu-nai',
    'dich-vu-khac',
    'giao-xe-tan-noi',
    'tin-tuc',
    'vehicles',
    'pricing',
    'active-rentals',
    'wallet',
    'tai-khoan',
    'admin'
  ];
  if (validTabs.includes(path as ActiveTab)) {
    return path as ActiveTab;
  }
  return 'home';
};

export default function App() {
  const [activeTab, setActiveTabState] = useState<ActiveTab>(() => getTabFromUrl());
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLiveMapModalOpen, setIsLiveMapModalOpen] = useState(false);
  const [isDeliveryMapModalOpen, setIsDeliveryMapModalOpen] = useState(false);
  const [focusedMapBookingId, setFocusedMapBookingId] = useState<string | null>(null);
  const [pendingAuthRedirectTab, setPendingAuthRedirectTab] = useState<ActiveTab | null>(null);
  const [selectedVehicleIdForBooking, setSelectedVehicleIdForBooking] = useState<string | undefined>(undefined);
  const [bookingPageCategory, setBookingPageCategory] = useState<string>('all');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persistent State
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('ha_vehicles_v1');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [bookings, setBookings] = useState<RentalBooking[]>(() => {
    const saved = localStorage.getItem('ha_bookings_v1');
    const parsed: RentalBooking[] = saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
    return backfillBookingCoordinates(parsed);
  });

  const [transactions, setTransactions] = useState<WalletTransaction[]>(() => {
    const saved = localStorage.getItem('ha_transactions_v1');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('ha_notifications_v1');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [oilLogs, setOilLogs] = useState<OilChangeLog[]>(() => {
    const saved = localStorage.getItem('ha_oil_logs_v1');
    return saved ? JSON.parse(saved) : INITIAL_OIL_LOGS;
  });

  const [userPoints, setUserPoints] = useState<number>(() => {
    const saved = localStorage.getItem('ha_user_points_v1');
    return saved ? JSON.parse(saved) : 1450;
  });

  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('ha_support_tickets_v3');
    return saved ? JSON.parse(saved) : INITIAL_SUPPORT_TICKETS;
  });

  const [deliveryRequests, setDeliveryRequests] = useState<DeliveryRequest[]>(() => {
    const saved = localStorage.getItem('ha_delivery_requests_v3');
    return saved ? JSON.parse(saved) : INITIAL_DELIVERY_REQUESTS;
  });

  // Auth kept strictly in React memory (never persisted to localStorage)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [gpayMode, setGpayMode] = useState<'sandbox' | 'live'>('sandbox');

  const [systemConfig, setSystemConfig] = useState<SystemConfig>(() => {
    const saved = localStorage.getItem('ha_system_config_v1');
    return saved
      ? JSON.parse(saved)
      : {
          pointValueVnd: 1000,
          rewardRatePercent: 10,
          overduePointsPerHour: 30,
          holdMinutes: 5,
          enableTabletLandscapeNav: true,
          storeLocation: DEFAULT_STORE_LOCATION_CONFIG
        };
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('ha_audit_logs_v1');
    return saved ? JSON.parse(saved) : [];
  });

  const [searchBookingInit, setSearchBookingInit] = useState<{
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    quantity?: number;
  } | undefined>(undefined);

  useEffect(() => {
    // Scrub legacy persisted user object if present from earlier version
    localStorage.removeItem('ha_current_user_v7');
    fetchServerCapabilities()
      .then((cap) => setGpayMode(cap.gpayMode))
      .catch(() => undefined);
  }, []);

  // Keep URL in sync with tab
  const setActiveTab = (tab: ActiveTab, preserveCategoryFilter = false) => {
    if (!preserveCategoryFilter) {
      setBookingPageCategory('all');
    }
    if (tab === 'tai-khoan' && (!currentUser || !authToken)) {
      setPendingAuthRedirectTab('tai-khoan');
      setIsLoginModalOpen(true);
    }
    setActiveTabState(tab);
    try {
      window.history.pushState(null, '', tab === 'home' ? '/' : `/${tab}`);
    } catch {
      // Ignore if pushState blocked
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveTabState(getTabFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('ha_vehicles_v1', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('ha_bookings_v1', JSON.stringify(bookings));
  }, [bookings]);

  const gpsTickRef = useRef(1);
  const manualStepOffsetsRef = useRef<Record<string, number>>({});

  // Real-time simulated GPS movement along Vũng Tàu coastal routes for active rentals
  useEffect(() => {
    const interval = setInterval(() => {
      gpsTickRef.current += 1;
      setBookings((prev) => {
        if (!prev.some((b) => b.rentalStatus === 'active')) return prev;
        return stepActiveBookingCoordinates(prev, gpsTickRef.current, manualStepOffsetsRef.current);
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    localStorage.setItem('ha_transactions_v1', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('ha_notifications_v1', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ha_oil_logs_v1', JSON.stringify(oilLogs));
  }, [oilLogs]);

  useEffect(() => {
    localStorage.setItem('ha_user_points_v1', JSON.stringify(userPoints));
  }, [userPoints]);

  useEffect(() => {
    localStorage.setItem('ha_support_tickets_v3', JSON.stringify(supportTickets));
  }, [supportTickets]);

  useEffect(() => {
    localStorage.setItem('ha_delivery_requests_v3', JSON.stringify(deliveryRequests));
  }, [deliveryRequests]);

  useEffect(() => {
    localStorage.setItem('ha_system_config_v1', JSON.stringify(systemConfig));
  }, [systemConfig]);

  useEffect(() => {
    localStorage.setItem('ha_audit_logs_v1', JSON.stringify(auditLogs));
  }, [auditLogs]);

  const appendAuditLog = (actor: string, action: string, target: string, details: string) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleString('vi-VN'),
      actor,
      action,
      target,
      details
    };
    setAuditLogs((prev) => [entry, ...prev].slice(0, 100));
  };

  const addToast = useCallback(
    (title: string, desc: string, type: 'success' | 'info' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, desc, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const handleUserUpdated = useCallback((updatedUser: UserProfile) => {
    setCurrentUser(updatedUser);
    setUserPoints(updatedUser.points);
  }, []);

  const handleLogout = useCallback(() => {
    void apiLogout(authToken);
    setAuthToken(null);
    setCurrentUser(null);
    setPendingAuthRedirectTab(null);
    addToast('Đã Đăng Xuất', 'Bạn đã đăng xuất tài khoản thành công.', 'info');
  }, [authToken, addToast]);

  const handleBookingCreatedGlobal = useCallback((newBooking: RentalBooking) => {
    setBookings((prev) => {
      if (prev.some((b) => b.id === newBooking.id)) return prev;
      return [newBooking, ...prev];
    });
    if (
      newBooking.rentalStatus === 'active' ||
      newBooking.rentalStatus === 'waiting_handover'
    ) {
      setVehicles((prev) =>
        prev.map((v) => (v.id === newBooking.vehicleId ? { ...v, status: 'rented' } : v))
      );
    }
  }, []);

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleViewLiveMap = (booking: RentalBooking) => {
    setFocusedMapBookingId(booking.id);
    setIsLiveMapModalOpen(true);
  };

  const handleRefreshBookingLocation = (bookingId: string) => {
    const nextOffset = (manualStepOffsetsRef.current[bookingId] || 0) + 2;
    manualStepOffsetsRef.current[bookingId] = nextOffset;
    const effectiveStep = gpsTickRef.current + nextOffset;
    setBookings((prev) => stepSingleBookingCoordinates(prev, bookingId, effectiveStep));
  };

  const handleOpenBookingModal = (vehicleId?: string) => {
    setSelectedVehicleIdForBooking(vehicleId);
    setIsBookingModalOpen(true);
  };

  const handleConfirmBooking = (newBooking: RentalBooking) => {
    // 1. Add to bookings with initial GPS coordinates
    const hasCoords =
      typeof newBooking.latitude === 'number' && typeof newBooking.longitude === 'number';
    const initialCoords = hasCoords ? {} : getInitialCoordinatesForBooking(newBooking);
    const bookingWithCreditFlag: RentalBooking = {
      ...newBooking,
      ...initialCoords,
      pointsCredited: false
    };
    setBookings((prev) => [bookingWithCreditFlag, ...prev]);

    // 2. Mark vehicle as rented when booking is confirmed/active immediately (online)
    if (newBooking.rentalStatus === 'active' || newBooking.rentalStatus === 'waiting_handover') {
      setVehicles((prev) =>
        prev.map((v) => (v.id === newBooking.vehicleId ? { ...v, status: 'rented' } : v))
      );
    }

    // 3. Only deduct pointsUsed immediately; pointsEarned is held until return & reconciliation!
    if (newBooking.pointsUsed > 0) {
      setUserPoints((prev) => Math.max(prev - newBooking.pointsUsed, 0));
      const redeemTx: WalletTransaction = {
        id: `tx-${Date.now()}-redeem`,
        date: new Date().toLocaleString('vi-VN'),
        type: 'redeem',
        points: -newBooking.pointsUsed,
        description: `Dùng điểm thanh toán đơn ${newBooking.bookingCode}`,
        bookingCode: newBooking.bookingCode,
        status: 'completed'
      };
      setTransactions((prev) => [redeemTx, ...prev]);
    }

    // 4. Add notification
    const isDirect = newBooking.bookingMode === 'direct_no_topup';
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: isDirect
        ? `Tiếp nhận đơn đặt trực tiếp: ${newBooking.bookingCode}`
        : `Đặt thuê thành công: ${newBooking.bookingCode}`,
      message: isDirect
        ? `Yêu cầu thuê ${newBooking.vehicleName} đang chờ Admin xác nhận giao xe. Không cần nạp ví trước.`
        : `Phương tiện ${newBooking.vehicleName} đã được giữ lịch. Điểm thưởng dự kiến (+${newBooking.pointsEarned} điểm) sẽ được cộng sau khi hoàn tất trả xe.`,
      date: 'Vừa xong',
      isRead: false,
      type: 'booking'
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // 5. Audit log
    appendAuditLog(
      newBooking.customerName,
      isDirect ? 'Đặt Xe Trực Tiếp (Không Ví)' : 'Đặt Xe Online & Thanh Toán',
      newBooking.bookingCode,
      `${newBooking.vehicleName} (${newBooking.startDate} → ${newBooking.endDate}) · Dùng ${newBooking.pointsUsed}đ · Thưởng dự kiến +${newBooking.pointsEarned}đ`
    );

    // 6. Toast
    addToast(
      isDirect ? 'Đã Gửi Yêu Cầu Đặt Trực Tiếp!' : 'Đặt Thuê Thành Công!',
      isDirect
        ? `Mã đơn ${newBooking.bookingCode} đang chờ cửa hàng xác nhận. Bạn thanh toán trực tiếp khi nhận xe.`
        : `Mã đơn ${newBooking.bookingCode} đã lưu. +${newBooking.pointsEarned} điểm thưởng dự kiến sẽ cộng khi trả xe.`,
      'success'
    );

    // 7. Navigate to active rentals to view status & countdown
    setActiveTab('active-rentals');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteRental = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking || booking.rentalStatus === 'completed' || booking.rentalStatus === 'cancelled') return;

    const shouldCreditPoints = booking.pointsEarned > 0 && !booking.pointsCredited;

    // Compute late return fee safely if past scheduled return time
    const expectedEndMs = new Date(`${booking.endDate}T${booking.endTime || '18:00'}:00`).getTime();
    const rawOverdueHours =
      (booking.rentalStatus === 'active' || booking.rentalStatus === 'overdue' || booking.rentalStatus === 'return_requested') &&
      Number.isFinite(expectedEndMs) &&
      Date.now() > expectedEndMs
        ? Math.ceil((Date.now() - expectedEndMs) / (1000 * 60 * 60))
        : 0;
    const rawOverduePoints =
      rawOverdueHours > 0 ? Math.min(rawOverdueHours, 24) * systemConfig.overduePointsPerHour : 0;
    const deductedOverduePoints = rawOverduePoints > 0 ? Math.min(userPoints, rawOverduePoints) : 0;

    // 1. Update booking status to completed and mark points credited
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rentalStatus: 'completed',
              paymentStatus: 'paid',
              pointsCredited: true,
              overdueFeePoints: rawOverduePoints > 0 ? rawOverduePoints : b.overdueFeePoints,
              actualReturnTime: new Date().toLocaleString('vi-VN')
            }
          : b
      )
    );

    // 2. Mark vehicle back to available only if not in maintenance and not occupied by another active/waiting order
    const hasOtherOccupiedBooking = bookings.some(
      (b) =>
        b.id !== bookingId &&
        b.vehicleId === booking.vehicleId &&
        (b.rentalStatus === 'active' ||
          b.rentalStatus === 'overdue' ||
          b.rentalStatus === 'waiting_handover' ||
          b.rentalStatus === 'return_requested')
    );
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === booking.vehicleId && v.status !== 'maintenance' && !hasOtherOccupiedBooking
          ? { ...v, status: 'available' }
          : v
      )
    );

    // 3. Apply wallet point updates safely (never push balance < 0)
    const pointsDelta = (shouldCreditPoints ? booking.pointsEarned : 0) - deductedOverduePoints;
    if (pointsDelta !== 0) {
      setUserPoints((prev) => Math.max(0, prev + pointsDelta));
    }

    const newTxs: WalletTransaction[] = [];
    const newNotifs: AppNotification[] = [];

    if (shouldCreditPoints) {
      newTxs.push({
        id: `tx-${Date.now()}-earn`,
        date: new Date().toLocaleString('vi-VN'),
        type: 'earn',
        points: booking.pointsEarned,
        description: `Tích điểm ${systemConfig.rewardRatePercent}% hoàn tất trả xe ${booking.bookingCode}`,
        bookingCode: booking.bookingCode,
        status: 'completed'
      });
      newNotifs.push({
        id: `notif-${Date.now()}-pts`,
        title: `+${booking.pointsEarned} điểm thưởng đã vào ví`,
        message: `Đơn ${booking.bookingCode} đã đối soát trả xe & hoàn cọc thành công.`,
        date: 'Vừa xong',
        isRead: false,
        type: 'points'
      });
    }

    if (deductedOverduePoints > 0) {
      newTxs.push({
        id: `tx-${Date.now()}-overdue`,
        date: new Date().toLocaleString('vi-VN'),
        type: 'adjustment',
        points: -deductedOverduePoints,
        description: `Phí quá hạn trả xe đơn ${booking.bookingCode} (${Math.min(rawOverdueHours, 24)} giờ)`,
        bookingCode: booking.bookingCode,
        status: 'completed'
      });
    }

    if (newTxs.length > 0) {
      setTransactions((prev) => [...newTxs, ...prev]);
    }
    if (newNotifs.length > 0) {
      setNotifications((prev) => [...newNotifs, ...prev]);
    }

    appendAuditLog(
      currentUser?.name || 'Admin Hoàng Anh',
      'Xác Nhận Trả Xe & Hoàn Cọc',
      booking.bookingCode,
      `Hoàn cọc ${booking.depositAmount.toLocaleString('vi-VN')}đ${shouldCreditPoints ? ` · Cộng +${booking.pointsEarned}đ` : ''}${deductedOverduePoints > 0 ? ` · Khấu trừ quá hạn -${deductedOverduePoints}đ` : ''}`
    );

    addToast(
      'Hoàn Tất Trả Xe & Đối Soát Cọc',
      `Đã hoàn cọc ${booking.depositAmount.toLocaleString('vi-VN')}đ${shouldCreditPoints ? ` và cộng +${booking.pointsEarned} điểm thưởng vào ví` : ''}.`,
      'success'
    );
  };

  const handleRequestReturn = (
    bookingId: string,
    details: { returnLocation: string; returnNotes: string; handoverPhotoName?: string }
  ) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rentalStatus: 'return_requested',
              returnLocation: details.returnLocation,
              returnNotes: details.returnNotes,
              handoverPhotoName: details.handoverPhotoName
            }
          : b
      )
    );

    appendAuditLog(
      booking.customerName,
      'Yêu Cầu Trả Xe',
      booking.bookingCode,
      `Điểm trả: ${details.returnLocation}${details.handoverPhotoName ? ` · Ảnh: ${details.handoverPhotoName}` : ''}`
    );

    addToast(
      'Đã Gửi Yêu Cầu Trả Xe',
      `Nhân viên Hoàng Anh sẽ kiểm tra xe tại "${details.returnLocation}" để xác nhận hoàn cọc & cộng điểm thưởng.`,
      'info'
    );
  };

  const handleApproveDirectBooking = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, rentalStatus: 'waiting_handover' } : b))
    );
    setVehicles((prev) =>
      prev.map((v) => (v.id === booking.vehicleId ? { ...v, status: 'rented' } : v))
    );

    appendAuditLog('Admin Hoàng Anh', 'Xác Nhận Đơn Trực Tiếp', booking.bookingCode, 'Chuyển sang Chờ giao xe');
    addToast('Đã Xác Nhận Đơn Trực Tiếp', `Đơn ${booking.bookingCode} đã chuyển sang trạng thái Chờ giao xe.`, 'success');
  };

  const handleConfirmHandover = (bookingId: string) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const coords = getInitialCoordinatesForBooking({
      ...booking,
      rentalStatus: 'active'
    });

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              rentalStatus: 'active',
              ...coords
            }
          : b
      )
    );
    setVehicles((prev) =>
      prev.map((v) => (v.id === booking.vehicleId ? { ...v, status: 'rented' } : v))
    );

    appendAuditLog('Admin Hoàng Anh', 'Xác Nhận Giao Xe', booking.bookingCode, `Bắt đầu đếm giờ thuê ${booking.vehicleName}`);
    addToast('Đã Giao Xe Thành Công', `Đơn ${booking.bookingCode} đã chuyển sang Đang thuê.`, 'success');
  };

  const handleApproveExtension = (bookingId: string, approve: boolean) => {
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking || !booking.extensionRequestedDays) return;

    const addDays = booking.extensionRequestedDays;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        if (!approve) {
          return { ...b, extensionStatus: 'rejected' };
        }
        const currentEnd = new Date(b.endDate);
        currentEnd.setDate(currentEnd.getDate() + addDays);
        const newEndDate = currentEnd.toISOString().split('T')[0];
        const addedCost = b.dailyRate * addDays;
        return {
          ...b,
          endDate: newEndDate,
          totalDays: b.totalDays + addDays,
          totalAmount: b.totalAmount + addedCost,
          extensionStatus: 'approved',
          rentalStatus: 'active'
        };
      })
    );

    appendAuditLog(
      'Admin Hoàng Anh',
      approve ? 'Duyệt Gia Hạn Thuê' : 'Từ Chối Gia Hạn',
      booking.bookingCode,
      approve ? `Cộng thêm +${addDays} ngày` : `Từ chối xin gia hạn +${addDays} ngày`
    );

    addToast(
      approve ? 'Đã Duyệt Gia Hạn' : 'Đã Từ Chối Gia Hạn',
      approve
        ? `Đơn ${booking.bookingCode} đã được cộng thêm ${addDays} ngày thuê.`
        : `Đã từ chối yêu cầu gia hạn cho đơn ${booking.bookingCode}.`,
      approve ? 'success' : 'warning'
    );
  };

  const handleUpdateBookingStatus = (bookingId: string, newStatus: any) => {
    if (newStatus === 'completed') {
      handleCompleteRental(bookingId);
      return;
    }
    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    if (newStatus === 'cancelled') {
      if (booking.rentalStatus === 'completed' || booking.rentalStatus === 'cancelled') return;

      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, rentalStatus: 'cancelled' } : b))
      );

      const hasOtherOccupiedBooking = bookings.some(
        (b) =>
          b.id !== bookingId &&
          b.vehicleId === booking.vehicleId &&
          (b.rentalStatus === 'active' ||
            b.rentalStatus === 'overdue' ||
            b.rentalStatus === 'waiting_handover' ||
            b.rentalStatus === 'return_requested')
      );
      setVehicles((prev) =>
        prev.map((v) =>
          v.id === booking.vehicleId && v.status === 'rented' && !hasOtherOccupiedBooking
            ? { ...v, status: 'available' }
            : v
        )
      );

      if (booking.pointsUsed > 0) {
        setUserPoints((prev) => prev + booking.pointsUsed);
        const refundTx: WalletTransaction = {
          id: `tx-${Date.now()}-refund`,
          date: new Date().toLocaleString('vi-VN'),
          type: 'refund',
          points: booking.pointsUsed,
          description: `Hoàn điểm ví do hủy đơn ${booking.bookingCode}`,
          bookingCode: booking.bookingCode,
          status: 'completed'
        };
        setTransactions((prev) => [refundTx, ...prev]);
      }

      appendAuditLog(
        currentUser?.name || 'Admin Hoàng Anh',
        'Hủy Đơn Thuê Xe',
        booking.bookingCode,
        `Giải phóng xe ${booking.vehicleName}${booking.pointsUsed > 0 ? ` · Hoàn +${booking.pointsUsed} điểm` : ''}`
      );
      addToast(
        'Đã Hủy Đơn Thuê',
        `Đơn ${booking.bookingCode} đã được hủy và trả xe về trạng thái sẵn sàng.`,
        'warning'
      );
      return;
    }

    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, rentalStatus: newStatus } : b))
    );
    appendAuditLog(currentUser?.name || 'Admin Hoàng Anh', 'Cập Nhật Trạng Thái Đơn', booking.bookingCode, `Trạng thái mới: ${newStatus}`);
    addToast('Cập Nhật Trạng Thái', `Đơn ${booking.bookingCode} đã cập nhật sang ${newStatus}.`, 'info');
  };

  const handleToggleVehicleStatus = (vehicleId: string, status: VehicleStatus) => {
    const target = vehicles.find((v) => v.id === vehicleId);
    setVehicles((prev) => prev.map((v) => (v.id === vehicleId ? { ...v, status } : v)));
    if (target) {
      appendAuditLog(
        'Admin Hoàng Anh',
        'Cập Nhật Trạng Thái Xe',
        target.plateNumber,
        `${target.name} -> ${status === 'maintenance' ? 'Bảo trì' : 'Sẵn sàng'}`
      );
      addToast(
        'Cập Nhật Trạng Thái Xe',
        `Xe ${target.name} (${target.plateNumber}) đã chuyển sang ${status === 'maintenance' ? 'Đang bảo trì' : 'Sẵn sàng'}.`,
        'info'
      );
    }
  };

  const handleUpdateSystemConfig = (cfg: SystemConfig) => {
    setSystemConfig(cfg);
    appendAuditLog(
      'Admin Hoàng Anh',
      'Cập Nhật Cấu Hình Hệ Thống',
      'SYSTEM_CONFIG',
      `1đ=${cfg.pointValueVnd}đ · Tích=${cfg.rewardRatePercent}% · Quá hạn=${cfg.overduePointsPerHour}đ/h · Giữ=${cfg.holdMinutes}p`
    );
    addToast('Lưu Cấu Hình Thành Công', 'Quy chuẩn tỷ giá điểm & phí quá hạn mới đã được áp dụng.', 'success');
  };

  const handleRecordOilChange = (logData: Omit<OilChangeLog, 'id'>) => {
    const newLog: OilChangeLog = {
      ...logData,
      id: `oil-${Date.now()}`
    };

    setOilLogs((prev) => [newLog, ...prev]);

    // Update vehicle km and lastOilChangeKm
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id === logData.vehicleId) {
          return {
            ...v,
            currentKm: logData.kmAtChange,
            lastOilChangeKm: logData.kmAtChange
          };
        }
        return v;
      })
    );

    addToast(
      'Bảo Dưỡng Thành Công',
      `Đã ghi nhận thay nhớt cho xe ${logData.plateNumber}. Đồng hồ định mức đã được đặt lại mốc an toàn.`,
      'success'
    );
  };

  const handleUpdateVehicleKm = (vehicleId: string, newKm: number) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === vehicleId ? { ...v, currentKm: newKm } : v))
    );
  };

  const handleApproveTopup = (txId: string) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target || target.status !== 'pending') return;

    setTransactions((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: 'completed' } : t))
    );

    setUserPoints((prev) => prev + target.points);

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-topup`,
        title: `Nạp thành công +${target.points} điểm ví`,
        message: `${target.description} đã được Admin xác nhận và cộng điểm vào ví.`,
        date: 'Vừa xong',
        isRead: false,
        type: 'points'
      },
      ...prev
    ]);

    appendAuditLog(
      currentUser?.name || 'Admin Hoàng Anh',
      'Duyệt Nạp Điểm Ví',
      target.id,
      `Cộng +${target.points} điểm (${target.description})`
    );

    addToast(
      'Duyệt Nạp Điểm Thành Công',
      `Đã xác minh thanh toán và cộng +${target.points} điểm vào ví thành viên.`,
      'success'
    );
  };

  const handleRejectTopup = (txId: string) => {
    const target = transactions.find((t) => t.id === txId);
    if (!target || target.status !== 'pending') return;

    setTransactions((prev) =>
      prev.map((t) => (t.id === txId ? { ...t, status: 'failed' } : t))
    );

    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}-topup-rej`,
        title: `Yêu cầu nạp điểm bị từ chối`,
        message: `Giao dịch ${target.id} chưa khớp chuyển khoản thực tế. Vui lòng liên hệ 0934 355 577 để đối soát.`,
        date: 'Vừa xong',
        isRead: false,
        type: 'system'
      },
      ...prev
    ]);

    appendAuditLog(
      currentUser?.name || 'Admin Hoàng Anh',
      'Từ Chối Nạp Điểm Ví',
      target.id,
      `Từ chối lệnh nạp +${target.points} điểm (${target.description})`
    );

    addToast(
      'Đã Từ Chối Lệnh Nạp Điểm',
      `Lệnh nạp ${target.id} đã chuyển sang trạng thái Từ chối.`,
      'warning'
    );
  };

  const handleReplyTicket = (ticketId: string, reply: string) => {
    setSupportTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              adminReply: reply,
              status: 'resolved',
              updatedAt: new Date().toLocaleString('vi-VN')
            }
          : t
      )
    );

    addToast(
      'Đã Phản Hồi Khiếu Nại',
      'Nội dung giải quyết đã được gửi đến khách hàng.',
      'success'
    );
  };

  const handleAddTicket = (ticket: SupportTicket) => {
    setSupportTickets((prev) => [ticket, ...prev]);
    addToast(
      'Đã Gửi Khiếu Nại / Hỗ Trợ',
      `Mã số phiếu ${ticket.ticketCode} đã được lưu vào hệ thống tiếp nhận.`,
      'info'
    );
  };

  const handleAddDeliveryRequest = (req: DeliveryRequest) => {
    setDeliveryRequests((prev) => [req, ...prev]);
    addToast(
      'Đã Đăng Ký Giao Xe',
      `Mã yêu cầu ${req.requestCode} đã được gửi đến bộ phận điều phối xe.`,
      'info'
    );
  };

  const handleUpdateDeliveryStatus = (
    delId: string,
    status: any,
    extras?: { assignedStaff?: string; notes?: string }
  ) => {
    setDeliveryRequests((prev) =>
      prev.map((d) =>
        d.id === delId
          ? {
              ...d,
              status,
              assignedStaff:
                extras?.assignedStaff !== undefined ? extras.assignedStaff : d.assignedStaff,
              notes: extras?.notes !== undefined ? extras.notes : d.notes
            }
          : d
      )
    );
    addToast('Giao Nhận', 'Đã cập nhật thông tin điều phối giao nhận xe.', 'info');
  };

  const handleAdjustDeliveryLocation = (
    delId: string,
    params: {
      targetType: 'DELIVERY' | 'RETURN';
      newLocation: RentalLocation;
      adjustmentReason: string;
    }
  ) => {
    if (currentUser?.role !== 'admin') {
      addToast(
        'Không Đủ Quyền Thực Hiện',
        'Chỉ tài khoản ADMIN mới được quyền điều chỉnh địa điểm giao nhận xe.',
        'warning'
      );
      return;
    }

    const reason = params.adjustmentReason.trim();
    if (!reason) {
      addToast(
        'Thiếu Lý Do Điều Chỉnh',
        'Vui lòng nhập lý do điều chỉnh địa điểm trước khi lưu.',
        'warning'
      );
      return;
    }

    const actorName = currentUser.name || 'Admin Hoàng Anh';
    const targetReq = deliveryRequests.find((d) => d.id === delId);
    if (!targetReq) return;

    const prevLoc =
      params.targetType === 'DELIVERY'
        ? targetReq.deliveryLocationData || null
        : targetReq.returnLocationData || null;

    const normalizedNew: RentalLocation = {
      ...params.newLocation,
      confirmed: true,
      locationType: params.targetType === 'DELIVERY' ? 'DELIVERY' : 'RETURN',
      source: 'admin_adjusted',
      updatedAt: new Date().toLocaleString('vi-VN'),
      updatedBy: actorName
    };

    const historyRecord = createLocationAdjustmentRecord({
      actor: actorName,
      actorRole: 'admin',
      targetType: params.targetType,
      previousLocation: prevLoc,
      newLocation: normalizedNew,
      adjustmentReason: reason
    });

    const formattedAddress = normalizedNew.detail
      ? `${normalizedNew.address} (${normalizedNew.detail})`
      : normalizedNew.address;

    setDeliveryRequests((prev) =>
      prev.map((d) => {
        if (d.id !== delId) return d;
        const existingHistory = Array.isArray(d.locationHistory)
          ? d.locationHistory
          : [];
        return {
          ...d,
          detailedAddress:
            params.targetType === 'DELIVERY' ? formattedAddress : d.detailedAddress,
          deliveryLocationData:
            params.targetType === 'DELIVERY' ? normalizedNew : d.deliveryLocationData,
          returnLocation:
            params.targetType === 'RETURN' ? formattedAddress : d.returnLocation,
          returnLocationData:
            params.targetType === 'RETURN' ? normalizedNew : d.returnLocationData,
          adjustmentReason: reason,
          locationHistory: [historyRecord, ...existingHistory]
        };
      })
    );

    appendAuditLog(
      actorName,
      'Điều Chỉnh Địa Điểm Giao Nhận',
      targetReq.requestCode,
      `[${params.targetType === 'DELIVERY' ? 'Điểm Giao' : 'Điểm Trả'}] Lý do: ${reason} · Mới: ${formattedAddress}`
    );

    addToast(
      'Đã Điều Chỉnh Địa Điểm',
      `Đã lưu tọa độ mới cho đơn ${targetReq.requestCode} và ghi nhận lịch sử thay đổi.`,
      'success'
    );
  };

  const handleAddTransaction = (tx: WalletTransaction) => {
    setTransactions((prev) => [tx, ...prev]);
    addToast(
      'Lệnh Nạp Điểm Đang Chờ Duyệt',
      `Giao dịch nạp ${tx.points} điểm đã được ghi nhận và đang chờ đối soát.`,
      'info'
    );
  };

  const handleMarkNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    addToast('Thông Báo', 'Đã đánh dấu tất cả thông báo là đã đọc.', 'info');
  };

  const handleSearchAndBook = (params: {
    startDate: string;
    endDate: string;
    startTime: string;
    endTime?: string;
    quantity?: number;
    category?: VehicleCategory;
  }) => {
    setSearchBookingInit({
      startDate: params.startDate,
      endDate: params.endDate,
      startTime: params.startTime,
      endTime: params.endTime || '18:00',
      quantity: params.quantity || 1
    });

    let targetVehicleId: string | undefined = undefined;
    if (params.category) {
      const match = vehicles.find((v) => v.category === params.category && v.status === 'available');
      if (match) targetVehicleId = match.id;
    }
    handleOpenBookingModal(targetVehicleId);
  };

  const activeRentalsCount = bookings.filter(
    (b) =>
      b.rentalStatus === 'active' ||
      b.rentalStatus === 'overdue' ||
      b.rentalStatus === 'waiting_handover' ||
      b.rentalStatus === 'return_requested' ||
      b.rentalStatus === 'pending_confirmation'
  ).length;

  const unreadNotifCount = notifications.filter((n) => !n.isRead).length;

  return (
    <GoogleMapsProvider>
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#2C2C2C]">
      {/* Luxury Burgundy & Gold Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        activeRentalCount={activeRentalsCount}
        unreadNotifCount={unreadNotifCount}
        notifications={notifications}
        onMarkNotificationRead={handleMarkNotificationRead}
        onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
        currentUser={currentUser}
        isLoginModalOpen={isLoginModalOpen}
        onOpenLoginModal={() => {
          setPendingAuthRedirectTab(null);
          setIsLoginModalOpen(true);
        }}
        onCloseLoginModal={() => {
          setIsLoginModalOpen(false);
          setPendingAuthRedirectTab(null);
        }}
        onLogin={(user, token) => {
          setCurrentUser(user);
          if (token) {
            setAuthToken(token);
          }
          setUserPoints(user.points);
          addToast('Đăng Nhập Thành Công', `Chào mừng ${user.name} trở lại Hoàng Anh Vũng Tàu!`, 'success');
          if (pendingAuthRedirectTab) {
            const target = pendingAuthRedirectTab;
            setPendingAuthRedirectTab(null);
            setIsLoginModalOpen(false);
            setActiveTab(target);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onLogout={handleLogout}
        userPoints={currentUser ? currentUser.points : userPoints}
        onOpenBookingModal={() => handleOpenBookingModal()}
      />

      {/* Main Content Sections & 9 Pages Router */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <>
            {/* Hero Section with Featured Vehicle Slider */}
            <Hero
              vehicles={vehicles}
              onOpenBooking={(id) => handleOpenBookingModal(id)}
              onViewPricing={() => {
                setActiveTab('bang-gia');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onExploreVehicles={() => {
                setActiveTab('dat-thue-xe');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Fast Search & Booking Strip */}
            <SearchBookingBar onSearchAndBook={handleSearchAndBook} />

            {/* 10 Services & Utilities Section */}
            <TenServicesSection
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenBooking={() => handleOpenBookingModal()}
            />

            {/* 10-Step Rental Process */}
            <TenStepsProcess
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenBooking={() => handleOpenBookingModal()}
            />

            {/* KHỐI 01: Hành trình của bạn cùng Hoàng Anh (5 Bước) */}
            <CustomerJourneySection
              onOpenBooking={() => handleOpenBookingModal()}
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* KHỐI 02: Banner Du Lịch Vũng Tàu Full Width */}
            <TravelHeroBanner
              onOpenBooking={() => handleOpenBookingModal()}
              onViewPricing={() => {
                setActiveTab('bang-gia');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* KHỐI 03: Banner Thời Gian Thuê & Slider */}
            <RentalTimeSliderSection
              bookings={bookings}
              vehicles={vehicles}
              onOpenBooking={() => handleOpenBookingModal()}
              onNavigate={(tab) => {
                setActiveTab(tab);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* 3 Core Services Spotlight */}
            <ServicesSection
              onSelectCategory={(category) => {
                const mapped =
                  category === 'electric_bike'
                    ? 'dien'
                    : category === 'speaker'
                    ? 'loa'
                    : 'motorbike';
                setBookingPageCategory(mapped);
                setActiveTab('dat-thue-xe', true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Vehicle List Grid */}
            <VehicleList
              vehicles={vehicles}
              bookings={bookings}
              onSelectVehicleForBooking={(v) => handleOpenBookingModal(v.id)}
              onViewLiveMap={handleViewLiveMap}
            />

            {/* Pricing Table */}
            <PricingTable
              vehicles={vehicles}
              onSelectVehicle={(v) => handleOpenBookingModal(v.id)}
            />

            {/* KHỐI 04 & 05: Chúng Tôi Ở Đây Để Hỗ Trợ Bạn & Hotline + 6 Kênh Liên Hệ */}
            <CustomerSupportSection />
          </>
        )}

        {/* TRANG 01: ĐẶT THUÊ XE (/dat-thue-xe hoặc vehicles) */}
        {(activeTab === 'dat-thue-xe' || activeTab === 'vehicles') && (
          <BookingPage
            vehicles={vehicles}
            bookings={bookings}
            storeLocation={systemConfig.storeLocation}
            userPoints={userPoints}
            currentUser={currentUser}
            pointValueVnd={systemConfig.pointValueVnd}
            rewardRatePercent={systemConfig.rewardRatePercent}
            holdMinutes={systemConfig.holdMinutes}
            promoDiscountPercent={systemConfig.promoDiscount3DaysPercent ?? 10}
            initialCategoryFilter={bookingPageCategory}
            onConfirmBooking={handleConfirmBooking}
            onNavigate={setActiveTab}
            onViewLiveMap={handleViewLiveMap}
          />
        )}

        {/* TRANG 02: LỊCH SỬ THUÊ XE (/lich-su-thue-xe) */}
        {activeTab === 'lich-su-thue-xe' && (
          <RentalHistoryPage
            bookings={bookings}
            vehicles={vehicles}
            userPoints={userPoints}
            pointValueVnd={systemConfig.pointValueVnd}
            currentUser={currentUser}
            onOpenLoginModal={() => {
              setPendingAuthRedirectTab('lich-su-thue-xe');
              setIsLoginModalOpen(true);
            }}
            onNavigate={setActiveTab}
            onOpenBookingModal={() => handleOpenBookingModal()}
          />
        )}

        {/* TRANG 03: NẠP TIỀN & VÍ ĐIỂM (/nap-diem hoặc wallet) */}
        {(activeTab === 'nap-diem' || activeTab === 'wallet') && (
          <TopupWalletPage
            userPoints={userPoints}
            transactions={transactions}
            bookings={bookings}
            pointValueVnd={systemConfig.pointValueVnd}
            onNavigate={setActiveTab}
            onOpenBookingModal={() => handleOpenBookingModal()}
            onAddTransaction={handleAddTransaction}
          />
        )}

        {/* TRANG 04: BẢNG GIÁ THUÊ XE (/bang-gia hoặc pricing) */}
        {(activeTab === 'bang-gia' || activeTab === 'pricing') && (
          <PricingPage
            vehicles={vehicles}
            overduePointsPerHour={systemConfig.overduePointsPerHour}
            pointValueVnd={systemConfig.pointValueVnd}
            onNavigate={setActiveTab}
            onOpenBookingModal={(id) => handleOpenBookingModal(id)}
          />
        )}

        {/* TRANG 05: HƯỚNG DẪN ĐẶT THUÊ XE (/huong-dan) */}
        {activeTab === 'huong-dan' && (
          <GuidePage
            onNavigate={setActiveTab}
            onOpenBookingModal={() => handleOpenBookingModal()}
          />
        )}

        {/* TRANG 06: KHIẾU NẠI & HỖ TRỢ (/khieu-nai) */}
        {activeTab === 'khieu-nai' && (
          <SupportComplaintPage
            tickets={supportTickets}
            onAddTicket={handleAddTicket}
            onNavigate={setActiveTab}
            onOpenBookingModal={() => handleOpenBookingModal()}
          />
        )}

        {/* TRANG 07: ĐẶT THUÊ DỊCH VỤ KHÁC (/dich-vu-khac) */}
        {activeTab === 'dich-vu-khac' && (
          <OtherServicesPage
            onNavigate={setActiveTab}
            onOpenBookingModal={(id) => handleOpenBookingModal(id)}
          />
        )}

        {/* TRANG 08: ĐỊA CHỈ NHẬN XE & GIAO XE TẬN NƠI (/giao-xe-tan-noi) */}
        {activeTab === 'giao-xe-tan-noi' && (
          <DeliveryPage
            vehicles={vehicles}
            deliveryRequests={deliveryRequests}
            storeLocation={systemConfig.storeLocation}
            onAddDeliveryRequest={handleAddDeliveryRequest}
            onNavigate={setActiveTab}
            onOpenBookingModal={(id) => handleOpenBookingModal(id)}
            onMapModalOpenChange={setIsDeliveryMapModalOpen}
          />
        )}

        {/* TRANG 09: TIN TỨC & CẨM NANG DU LỊCH (/tin-tuc) */}
        {activeTab === 'tin-tuc' && (
          <NewsPage
            onNavigate={setActiveTab}
            onOpenBookingModal={() => handleOpenBookingModal()}
          />
        )}

        {/* XE ĐANG THUÊ & ĐỒNG HỒ ĐẾM NGƯỢC 3D (active-rentals) */}
        {activeTab === 'active-rentals' && (
          <div className="pt-20">
            <ActiveRentals
              bookings={bookings}
              vehicles={vehicles}
              storeLocation={systemConfig.storeLocation}
              userPoints={currentUser ? currentUser.points : userPoints}
              overduePointsPerHour={systemConfig.overduePointsPerHour}
              pointValueVnd={systemConfig.pointValueVnd}
              onRequestReturn={handleRequestReturn}
              onOpenBookingModal={() => handleOpenBookingModal()}
              onViewLiveMap={handleViewLiveMap}
            />
          </div>
        )}

        {/* CUSTOMER DASHBOARD (tai-khoan): Trung Tâm Quản Lý Tài Khoản & Hành Trình (8 Trang) */}
        {activeTab === 'tai-khoan' && (
          <div className="pt-16">
            {currentUser && authToken ? (
              <CustomerDashboard
                token={authToken}
                currentUser={currentUser}
                fallbackVehicles={vehicles}
                gpayMode={gpayMode}
                pointValueVnd={systemConfig.pointValueVnd}
                promoDiscountPercent={systemConfig.promoDiscount3DaysPercent ?? 10}
                onUserUpdated={handleUserUpdated}
                onLogout={() => {
                  handleLogout();
                  setActiveTab('home');
                }}
                onBookingCreatedGlobal={handleBookingCreatedGlobal}
                onToast={addToast}
              />
            ) : (
              <section className="py-16 px-4 bg-[#FAF8F5] min-h-[75vh] flex items-center justify-center">
                <div className="max-w-lg w-full bg-[#FFFDF9] border-2 border-[#D4AF37]/60 rounded-3xl p-8 text-center shadow-xl space-y-5">
                  <div className="w-16 h-16 rounded-full bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center mx-auto shadow-lg">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#6A1B1A]/10 text-[#6A1B1A] text-[11px] font-bold uppercase tracking-wider">
                      Trung Tâm Quản Lý Khách Hàng · 8 Trang Tiện Ích
                    </span>
                    <h2 className="text-2xl font-serif font-bold text-[#6A1B1A]">
                      Đăng Nhập Tài Khoản Của Tôi
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      Vui lòng đăng nhập hoặc đăng ký tài khoản Hoàng Anh Vũng Tàu để quản lý chuyến đi, theo dõi đồng hồ thuê xe, thanh toán GPAY, xuất Excel và xem lịch sử bảo dưỡng xe.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingAuthRedirectTab('tai-khoan');
                        setIsLoginModalOpen(true);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl bg-[#6A1B1A] text-white hover:bg-[#521312] text-xs font-bold uppercase tracking-wider cursor-pointer shadow"
                    >
                      Đăng Nhập / Đăng Ký
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void apiSandboxLogin({ mode: 'vip_customer' })
                          .then((res) => {
                            setCurrentUser(res.user);
                            setAuthToken(res.token);
                            setUserPoints(res.user.points);
                            addToast(
                              'Đã Mở Tài Khoản Khách VIP (Demo)',
                              res.sandboxNotice || 'Đang trải nghiệm tài khoản Khách VIP Demo.',
                              'success'
                            );
                          })
                          .catch((err) => {
                            addToast(
                              'Không thể đăng nhập Demo',
                              err instanceof Error ? err.message : 'Vui lòng thử lại.',
                              'warning'
                            );
                          });
                      }}
                      className="flex-1 golden-shine py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>Thử Demo Khách VIP</span>
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ADMIN DASHBOARD (admin) với RBAC Access Gate */}
        {activeTab === 'admin' && (
          <div className="pt-20">
            {currentUser?.role === 'admin' || currentUser?.role === 'mod' ? (
              <AdminDashboard
                vehicles={vehicles}
                bookings={bookings}
                oilLogs={oilLogs}
                transactions={transactions}
                tickets={supportTickets}
                deliveryRequests={deliveryRequests}
                systemConfig={systemConfig}
                auditLogs={auditLogs}
                currentUserRole={currentUser?.role || 'customer'}
                currentUserName={currentUser?.name}
                onUpdateBookingStatus={handleUpdateBookingStatus}
                onApproveDirectBooking={handleApproveDirectBooking}
                onConfirmHandover={handleConfirmHandover}
                onApproveExtension={handleApproveExtension}
                onUpdateSystemConfig={handleUpdateSystemConfig}
                onRecordOilChange={handleRecordOilChange}
                onUpdateVehicleKm={handleUpdateVehicleKm}
                onApproveTopup={handleApproveTopup}
                onRejectTopup={handleRejectTopup}
                onReplyTicket={handleReplyTicket}
                onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
                onAdjustDeliveryLocation={handleAdjustDeliveryLocation}
                onToggleVehicleStatus={handleToggleVehicleStatus}
                onViewLiveMap={handleViewLiveMap}
              />
            ) : (
              <section className="py-16 px-4 bg-[#FAF8F5] min-h-[75vh] flex items-center justify-center">
                <div className="max-w-lg w-full bg-[#FFFDF9] border-2 border-[#D4AF37]/60 rounded-3xl p-8 text-center shadow-xl space-y-5">
                  <div className="w-16 h-16 rounded-full bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center mx-auto shadow-lg">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#6A1B1A]/10 text-[#6A1B1A] text-[11px] font-bold uppercase tracking-wider">
                      Khu Vực Điều Hành Nội Bộ · RBAC Guard
                    </span>
                    <h2 className="text-2xl font-serif font-bold text-[#6A1B1A]">
                      Cần Quyền Quản Trị (Admin / MOD)
                    </h2>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {currentUser
                        ? `Tài khoản hiện tại (${currentUser.name}) đang thuộc nhóm Khách Hàng. Vui lòng đăng nhập bằng tài khoản Quản Trị hoặc sử dụng chế độ Demo Admin để truy cập Bảng Điều Phối.`
                        : 'Vui lòng đăng nhập tài khoản Quản Trị (Admin / MOD) để duyệt đơn, hoàn cọc, duyệt nạp điểm ví và cấu hình hệ thống.'}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPendingAuthRedirectTab('admin');
                        setIsLoginModalOpen(true);
                      }}
                      className="flex-1 py-3 px-4 rounded-xl border border-[#6A1B1A] text-[#6A1B1A] hover:bg-[#6A1B1A]/5 text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Mở Cổng Đăng Nhập
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void apiSandboxLogin({ mode: 'admin_demo' })
                          .then((res) => {
                            setCurrentUser(res.user);
                            setAuthToken(res.token);
                            setUserPoints(res.user.points);
                            addToast(
                              'Đã Kích Hoạt Quyền Admin (Demo)',
                              'Chào mừng Quản Trị Viên Hoàng Anh truy cập Bảng Điều Phối.',
                              'success'
                            );
                          })
                          .catch((err) => {
                            addToast(
                              'Không thể kích hoạt Admin Demo',
                              err instanceof Error ? err.message : 'Vui lòng thử lại.',
                              'warning'
                            );
                          });
                      }}
                      className="flex-1 golden-shine py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Vào Nhanh Admin (Demo)</span>
                    </button>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Luxury Footer */}
      <Footer
        onNavigate={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenBooking={() => handleOpenBookingModal()}
      />

      {/* Booking Modal with 5-min Hold Timer & Live Preview */}
      <BookingModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        vehicles={vehicles}
        bookings={bookings}
        storeLocation={systemConfig.storeLocation}
        initialVehicleId={selectedVehicleIdForBooking}
        initialSearchParams={searchBookingInit}
        userPoints={userPoints}
        currentUser={currentUser}
        pointValueVnd={systemConfig.pointValueVnd}
        rewardRatePercent={systemConfig.rewardRatePercent}
        holdMinutes={systemConfig.holdMinutes}
        promoDiscountPercent={systemConfig.promoDiscount3DaysPercent ?? 10}
        onNavigateToWallet={() => {
          setIsBookingModalOpen(false);
          setActiveTab('nap-diem');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onConfirmBooking={handleConfirmBooking}
      />

      {/* Live Location Map Modal */}
      <LiveRentalMapModal
        isOpen={isLiveMapModalOpen}
        onClose={() => setIsLiveMapModalOpen(false)}
        bookings={bookings}
        vehicles={vehicles}
        storeLocation={systemConfig.storeLocation}
        focusedBookingId={focusedMapBookingId}
        onRefreshBookingLocation={handleRefreshBookingLocation}
      />

      {/* Mobile & Tablet Bottom Navigation Bar (<= 1199px; hidden on Desktop >= 1200px) */}
      <MobileBottomNav
        activeTab={activeTab}
        currentUser={currentUser}
        activeRentalCount={activeRentalsCount}
        isAccountModalOpen={isLoginModalOpen}
        isOverlayBlocking={isBookingModalOpen || isLiveMapModalOpen || isDeliveryMapModalOpen}
        enableTabletLandscapeNav={systemConfig.enableTabletLandscapeNav !== false}
        onNavigateTab={(tab) => {
          setIsLoginModalOpen(false);
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onRequireAuthAndNavigate={(targetTab) => {
          setPendingAuthRedirectTab(targetTab);
          setIsLoginModalOpen(true);
          addToast(
            'Yêu Cầu Đăng Nhập',
            targetTab === 'active-rentals'
              ? 'Vui lòng đăng nhập để theo dõi xe đang thuê và lịch sử hành trình.'
              : targetTab === 'tai-khoan'
              ? 'Vui lòng đăng nhập để mở Tài Khoản Của Tôi.'
              : 'Vui lòng đăng nhập để truy cập trang Nạp tiền & Ví điểm.',
            'info'
          );
        }}
        onOpenAccount={() => {
          if (currentUser && authToken) {
            setActiveTab('tai-khoan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            setPendingAuthRedirectTab('tai-khoan');
            setIsLoginModalOpen(true);
          }
        }}
      />

      {/* Floating Toast Notification Container */}
      <div className="fixed bottom-[calc(var(--mobile-nav-height)+14px+env(safe-area-inset-bottom,0px))] min-[1200px]:bottom-5 right-3 sm:right-5 left-3 sm:left-auto z-50 flex flex-col gap-2 sm:max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto p-4 rounded-xl bg-[#521312] text-[#FAF8F5] border border-[#D4AF37] shadow-2xl flex items-start gap-3 animate-in slide-in-from-right-5 fade-in duration-300"
          >
            <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 mt-0.5">
              {toast.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-[#D4AF37]" />
              ) : toast.type === 'warning' ? (
                <AlertCircle className="w-5 h-5 text-amber-400" />
              ) : (
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              )}
            </div>

            <div className="flex-1">
              <h4 className="text-xs font-serif font-bold text-[#D4AF37]">
                {toast.title}
              </h4>
              <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
                {toast.desc}
              </p>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-white/60 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
    </GoogleMapsProvider>
  );
}
