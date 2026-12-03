import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Bike,
  Clock,
  History,
  FileSpreadsheet,
  Coins,
  CreditCard,
  Tag,
  Wrench,
  User,
  Bell,
  LifeBuoy,
  Lock,
  LogOut,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import type {
  RentalBooking,
  WalletTransaction,
  AppNotification,
  SupportTicket,
  Vehicle,
  CustomerDashboardPage
} from '../types/rental';
import type { UserProfile } from './LoginModal';
import {
  apiGetCustomerOverview,
  apiGetVehicleMaintenance,
  VehicleMaintenanceItem
} from '../utils/customerApi';
import { CustomerDashboardOverview } from './customer-dashboard/CustomerDashboardOverview';
import {
  CustomerBookTripView,
  CustomerActiveTimerView,
  CustomerHistoryExcelView
} from './customer-dashboard/CustomerDashboardPagesPart1';
import {
  CustomerGpayWalletView,
  CustomerPricingTableView,
  CustomerMaintenanceCheckView,
  CustomerSettingsProfileView
} from './customer-dashboard/CustomerDashboardPagesPart2';

interface CustomerDashboardProps {
  token: string;
  currentUser: UserProfile;
  fallbackVehicles: Vehicle[];
  gpayMode: 'sandbox' | 'live';
  pointValueVnd: number;
  promoDiscountPercent: number;
  initialPage?: CustomerDashboardPage;
  onUserUpdated: (user: UserProfile, freshToken?: string) => void;
  onLogout: () => void;
  onBookingCreatedGlobal?: (booking: RentalBooking) => void;
  onToast: (title: string, desc: string, type?: 'success' | 'info' | 'warning') => void;
}

type SidebarItemId =
  | 'overview'
  | 'book'
  | 'active'
  | 'history'
  | 'excel'
  | 'wallet'
  | 'gpay'
  | 'pricing'
  | 'maintenance'
  | 'profile'
  | 'notifications'
  | 'support'
  | 'security'
  | 'logout';

const PAGE_METADATA: Record<
  CustomerDashboardPage,
  { title: string; breadcrumb: string; description: string }
> = {
  1: {
    title: 'Tổng Quan Tài Khoản',
    breadcrumb: 'Tổng quan tài khoản',
    description: 'Theo dõi nhanh đơn thuê đang hoạt động, điểm ví khả dụng và chi tiêu cá nhân.'
  },
  2: {
    title: 'Đặt Thuê Xe & Thông Tin Chuyến Đi',
    breadcrumb: 'Đặt thuê xe ngay',
    description: 'Chọn phương tiện, kiểm tra lịch xe trống theo giờ và minh bạch mọi khoản thuê/cọc.'
  },
  3: {
    title: 'Xe Đang Thuê & Bộ Đếm Thời Gian',
    breadcrumb: 'Xe đang thuê & Đồng hồ',
    description: 'Thời gian nhận/trả đồng bộ theo hợp đồng và máy chủ. Không tự gia hạn hay tự trừ điểm.'
  },
  4: {
    title: 'Tra Cứu Lịch Sử & Xuất Excel (.xlsx)',
    breadcrumb: 'Lịch sử & Xuất Excel',
    description: 'Tìm kiếm đơn thuê theo mã, biển số, ngày thuê và xuất báo cáo Excel thực tế.'
  },
  5: {
    title: 'Ví Điểm & Thanh Toán GPAY',
    breadcrumb: 'Ví điểm & Thanh toán GPAY',
    description: 'Quản lý điểm thưởng thành viên và thanh toán đơn thuê minh bạch qua cổng GPAY.'
  },
  6: {
    title: 'Bảng Giá Thuê Phương Tiện Niêm Yết',
    breadcrumb: 'Bảng giá niêm yết',
    description: 'Tham khảo đơn giá theo ngày, tuần, tháng và đặt nhanh chỉ trong một chạm.'
  },
  7: {
    title: 'Kiểm Tra Tình Trạng Xe & Dữ Liệu Thay Nhớt',
    breadcrumb: 'Kiểm tra xe & Thay nhớt',
    description: 'Thông số ODO, kỳ thay nhớt xe máy và tình trạng pin/phanh xe điện (chỉ xem).'
  },
  8: {
    title: 'Thông Tin Cá Nhân & Cài Đặt Tài Khoản',
    breadcrumb: 'Tài khoản & Bảo mật',
    description: 'Cập nhật hồ sơ, đổi mật khẩu, xem thông báo và gửi yêu cầu hỗ trợ 24/7.'
  }
};

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({
  token,
  currentUser,
  fallbackVehicles,
  gpayMode,
  pointValueVnd,
  promoDiscountPercent,
  initialPage = 1,
  onUserUpdated,
  onLogout,
  onBookingCreatedGlobal,
  onToast
}) => {
  const [activePage, setActivePage] = useState<CustomerDashboardPage>(initialPage);
  const [activeSidebarId, setActiveSidebarId] = useState<SidebarItemId>('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [prefillVehicleId, setPrefillVehicleId] = useState<string | undefined>(undefined);
  const [focusedGpayBookingId, setFocusedGpayBookingId] = useState<string | undefined>(undefined);
  const [settingsSubTab, setSettingsSubTab] = useState<
    'profile' | 'notifications' | 'support' | 'security'
  >('profile');

  const [bookings, setBookings] = useState<RentalBooking[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>(fallbackVehicles);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [maintenanceItems, setMaintenanceItems] = useState<VehicleMaintenanceItem[]>([]);
  const [kpis, setKpis] = useState({
    activeCount: 0,
    completedCount: 0,
    pointsBalance: currentUser.points,
    totalPaidVnd: 0
  });
  const [monthlySpending, setMonthlySpending] = useState<{ month: string; amount: number }[]>([]);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [loading, setLoading] = useState(true);

  const onUserUpdatedRef = React.useRef(onUserUpdated);
  const onToastRef = React.useRef(onToast);
  useEffect(() => {
    onUserUpdatedRef.current = onUserUpdated;
    onToastRef.current = onToast;
  }, [onUserUpdated, onToast]);

  const loadOverview = useCallback(async () => {
    try {
      const [overviewRes, maintRes] = await Promise.all([
        apiGetCustomerOverview(token),
        apiGetVehicleMaintenance(token)
      ]);
      setServerOffsetMs(overviewRes.serverNowMs - Date.now());
      setBookings(overviewRes.bookings);
      setVehicles(overviewRes.vehicles);
      setTransactions(overviewRes.transactions);
      setNotifications(overviewRes.notifications);
      setTickets(overviewRes.tickets);
      setKpis(overviewRes.kpis);
      setMonthlySpending(overviewRes.monthlySpending);
      setMaintenanceItems(maintRes.vehicles);
      onUserUpdatedRef.current(overviewRes.user);
    } catch (err) {
      onToastRef.current(
        'Không thể tải dữ liệu tài khoản',
        err instanceof Error ? err.message : 'Vui lòng thử lại.',
        'warning'
      );
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  // 14 Sidebar Menu Items mapped cleanly to the 8 Inner Pages
  const sidebarItems: {
    id: SidebarItemId;
    label: string;
    page?: CustomerDashboardPage;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'overview', label: '1. Tổng quan tài khoản', page: 1, icon: LayoutDashboard },
    { id: 'book', label: '2. Đặt thuê xe ngay', page: 2, icon: Bike },
    { id: 'active', label: '3. Xe đang thuê & Đồng hồ', page: 3, icon: Clock },
    { id: 'history', label: '4. Lịch sử thuê xe', page: 4, icon: History },
    { id: 'excel', label: '5. Xuất báo cáo Excel', page: 4, icon: FileSpreadsheet },
    { id: 'wallet', label: '6. Ví điểm & Giao dịch', page: 5, icon: Coins },
    { id: 'gpay', label: '7. Thanh toán GPAY', page: 5, icon: CreditCard },
    { id: 'pricing', label: '8. Bảng giá niêm yết', page: 6, icon: Tag },
    { id: 'maintenance', label: '9. Kiểm tra xe & Thay nhớt', page: 7, icon: Wrench },
    { id: 'profile', label: '10. Thông tin cá nhân', page: 8, icon: User },
    { id: 'notifications', label: '11. Thông báo của tôi', page: 8, icon: Bell },
    { id: 'support', label: '12. Hỗ trợ & Khiếu nại', page: 8, icon: LifeBuoy },
    { id: 'security', label: '13. Bảo mật & Đổi mật khẩu', page: 8, icon: Lock },
    { id: 'logout', label: '14. Đăng xuất tài khoản', icon: LogOut }
  ];

  const handleSelectSidebar = (item: (typeof sidebarItems)[number]) => {
    setMobileDrawerOpen(false);
    if (item.id === 'logout') {
      onLogout();
      return;
    }
    setActiveSidebarId(item.id);
    if (item.page) setActivePage(item.page);
    if (item.id === 'profile') setSettingsSubTab('profile');
    if (item.id === 'notifications') setSettingsSubTab('notifications');
    if (item.id === 'support') setSettingsSubTab('support');
    if (item.id === 'security') setSettingsSubTab('security');
  };

  const handleSelectPageFromChild = (
    page: CustomerDashboardPage,
    subFocus?: string
  ) => {
    setActivePage(page);
    if (page === 1) setActiveSidebarId('overview');
    if (page === 2) setActiveSidebarId('book');
    if (page === 3) setActiveSidebarId('active');
    if (page === 4) {
      setActiveSidebarId(subFocus === 'excel' ? 'excel' : 'history');
    }
    if (page === 5) {
      if (subFocus) setFocusedGpayBookingId(subFocus);
      setActiveSidebarId('gpay');
    }
    if (page === 6) setActiveSidebarId('pricing');
    if (page === 7) setActiveSidebarId('maintenance');
    if (page === 8) setActiveSidebarId('profile');
  };

  const pageMeta = PAGE_METADATA[activePage];

  const SidebarList = () => (
    <div className="space-y-1">
      {sidebarItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeSidebarId === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectSidebar(item)}
            className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all text-left cursor-pointer min-h-[42px] ${
              isActive
                ? 'bg-[#D4AF37] text-[#6A1B1A] shadow-sm font-bold'
                : item.id === 'logout'
                ? 'text-red-700 hover:bg-red-50'
                : 'text-[#2C2C2C] hover:bg-[#FAF8F5] hover:text-[#6A1B1A]'
            }`}
          >
            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#6A1B1A]' : ''}`} />
            <span className="truncate">{item.label}</span>
          </button>
        );
      })}
    </div>
  );

  return (
    <section className="pt-20 pb-28 min-[1200px]:pb-12 bg-[#FAF8F5] min-h-screen text-[#2C2C2C]">
      {/* Top Customer Portal Header Band */}
      <div className="bg-[#521312] text-white border-b border-[#D4AF37]/40 py-5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]">
              Cổng Khách Hàng Thành Viên · Hoàng Anh Vũng Tàu
            </div>
            <h1 className="font-serif font-bold text-xl sm:text-2xl tracking-wide uppercase mt-0.5">
              TRUNG TÂM QUẢN LÝ TÀI KHOẢN & HÀNH TRÌNH
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#521312] font-bold text-xs cursor-pointer self-start min-h-[42px]"
          >
            <Menu className="w-4 h-4" />
            <span>Tiện ích tài khoản (14 mục)</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bg-white rounded-2xl border border-[#E8DDD3] p-4 shadow-xs sticky top-24">
            <div className="pb-3 mb-3 border-b border-[#E8DDD3] flex items-center justify-between">
              <span className="font-serif font-bold text-sm uppercase tracking-wider text-[#6A1B1A]">
                Tiện ích tài khoản
              </span>
              <span className="text-[11px] font-mono text-[#6A1B1A] bg-[#FAF8F5] px-2 py-0.5 rounded border border-[#E8DDD3]">
                {currentUser.tier}
              </span>
            </div>
            <SidebarList />
          </aside>

          {/* Mobile Sidebar Slide-Over */}
          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <div
                className="fixed inset-0 bg-black/55 backdrop-blur-xs"
                onClick={() => setMobileDrawerOpen(false)}
              />
              <div className="relative z-10 w-80 max-w-[85vw] bg-white h-full overflow-y-auto p-5 shadow-2xl border-r border-[#D4AF37]/50">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#E8DDD3]">
                  <span className="font-serif font-bold text-sm uppercase text-[#6A1B1A]">
                    Tiện ích tài khoản
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-[#6A1B1A] cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <SidebarList />
              </div>
            </div>
          )}

          {/* Right Workspace: Breadcrumb + Title + Active Inner Page */}
          <div className="lg:col-span-9 space-y-5 min-w-0">
            {/* Breadcrumb & Page Header */}
            <div className="bg-white rounded-2xl border border-[#E8DDD3] p-4 sm:p-5 shadow-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                <button
                  type="button"
                  onClick={() => handleSelectPageFromChild(1)}
                  className="hover:text-[#6A1B1A] cursor-pointer font-medium"
                >
                  Tài khoản của tôi
                </button>
                <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span className="font-semibold text-[#6A1B1A]">{pageMeta.breadcrumb}</span>
              </div>
              <h2 className="font-serif font-bold text-xl text-[#6A1B1A]">{pageMeta.title}</h2>
              <p className="text-xs text-gray-600">{pageMeta.description}</p>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl border border-[#E8DDD3] p-12 text-center text-xs text-gray-500">
                Đang đồng bộ dữ liệu tài khoản từ máy chủ...
              </div>
            ) : (
              <>
                {activePage === 1 && (
                  <CustomerDashboardOverview
                    user={currentUser}
                    bookings={bookings}
                    vehicles={vehicles}
                    maintenanceItems={maintenanceItems}
                    kpis={kpis}
                    monthlySpending={monthlySpending}
                    serverOffsetMs={serverOffsetMs}
                    onSelectPage={handleSelectPageFromChild}
                  />
                )}

                {activePage === 2 && (
                  <CustomerBookTripView
                    token={token}
                    user={currentUser}
                    vehicles={vehicles}
                    bookings={bookings}
                    prefillVehicleId={prefillVehicleId}
                    pointValueVnd={pointValueVnd}
                    promoDiscountPercent={promoDiscountPercent}
                    onBookingCreated={(booking, updatedUser) => {
                      onUserUpdated(updatedUser);
                      onBookingCreatedGlobal?.(booking);
                      loadOverview();
                    }}
                    onGoToGpay={(bId) => {
                      setFocusedGpayBookingId(bId);
                      setActivePage(5);
                      setActiveSidebarId('gpay');
                    }}
                    onToast={onToast}
                  />
                )}

                {activePage === 3 && (
                  <CustomerActiveTimerView
                    token={token}
                    bookings={bookings}
                    vehicles={vehicles}
                    serverOffsetMs={serverOffsetMs}
                    onUpdateBooking={(updated) => {
                      setBookings((prev) =>
                        prev.map((b) => (b.id === updated.id ? updated : b))
                      );
                    }}
                    onStartNewBooking={() => handleSelectPageFromChild(2)}
                    onToast={onToast}
                  />
                )}

                {activePage === 4 && (
                  <CustomerHistoryExcelView
                    token={token}
                    bookings={bookings}
                    focusExcel={activeSidebarId === 'excel'}
                    onRebookVehicle={(vid) => {
                      setPrefillVehicleId(vid);
                      handleSelectPageFromChild(2);
                    }}
                    onToast={onToast}
                  />
                )}

                {activePage === 5 && (
                  <CustomerGpayWalletView
                    token={token}
                    user={currentUser}
                    bookings={bookings}
                    transactions={transactions}
                    gpayMode={gpayMode}
                    focusedBookingId={focusedGpayBookingId}
                    pointValueVnd={pointValueVnd}
                    onSyncAfterPayment={({ booking, user }) => {
                      if (user) onUserUpdated(user);
                      if (booking) {
                        setBookings((prev) =>
                          prev.map((b) => (b.id === booking.id ? booking : b))
                        );
                      }
                    }}
                    onRefreshOverview={loadOverview}
                    onToast={onToast}
                  />
                )}

                {activePage === 6 && (
                  <CustomerPricingTableView
                    vehicles={vehicles}
                    onChooseVehicle={(vid) => {
                      setPrefillVehicleId(vid);
                      handleSelectPageFromChild(2);
                    }}
                  />
                )}

                {activePage === 7 && (
                  <CustomerMaintenanceCheckView
                    items={maintenanceItems}
                    onRefresh={loadOverview}
                  />
                )}

                {activePage === 8 && (
                  <CustomerSettingsProfileView
                    token={token}
                    user={currentUser}
                    notifications={notifications}
                    tickets={tickets}
                    initialSubTab={settingsSubTab}
                    onUserUpdated={onUserUpdated}
                    onRefreshOverview={loadOverview}
                    onLogout={onLogout}
                    onToast={onToast}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
