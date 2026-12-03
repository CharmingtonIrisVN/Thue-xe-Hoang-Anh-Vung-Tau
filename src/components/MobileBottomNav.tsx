import React, { useEffect, useRef, useState } from 'react';
import { House, Bike, Clock, Wallet, CircleUserRound } from 'lucide-react';
import { ActiveTab } from '../types/rental';
import { UserProfile } from './LoginModal';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  currentUser: UserProfile | null;
  activeRentalCount: number;
  isAccountModalOpen: boolean;
  isOverlayBlocking: boolean;
  enableTabletLandscapeNav?: boolean;
  onNavigateTab: (tab: ActiveTab) => void;
  onRequireAuthAndNavigate: (targetTab: ActiveTab) => void;
  onOpenAccount: () => void;
}

type BottomNavKey = 'home' | 'booking' | 'active' | 'wallet' | 'account';

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  currentUser,
  activeRentalCount,
  isAccountModalOpen,
  isOverlayBlocking,
  enableTabletLandscapeNav = true,
  onNavigateTab,
  onRequireAuthAndNavigate,
  onOpenAccount
}) => {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [tappedKey, setTappedKey] = useState<BottomNavKey | null>(null);
  const navLockRef = useRef(false);

  // Detect virtual keyboard on touch devices so bottom bar never obstructs inputs
  useEffect(() => {
    const checkViewportKeyboard = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const heightRatio = vv.height / window.innerHeight;
      const activeEl = document.activeElement?.tagName;
      const isFormFocused =
        activeEl === 'INPUT' || activeEl === 'TEXTAREA' || activeEl === 'SELECT';
      setIsKeyboardOpen(heightRatio < 0.75 && isFormFocused);
    };

    const handleFocusChange = () => {
      setTimeout(checkViewportKeyboard, 120);
    };

    window.visualViewport?.addEventListener('resize', checkViewportKeyboard);
    window.addEventListener('focusin', handleFocusChange);
    window.addEventListener('focusout', handleFocusChange);

    return () => {
      window.visualViewport?.removeEventListener('resize', checkViewportKeyboard);
      window.removeEventListener('focusin', handleFocusChange);
      window.removeEventListener('focusout', handleFocusChange);
    };
  }, []);

  // Derive active item strictly from current route & account modal state
  const currentActiveKey: BottomNavKey =
    isAccountModalOpen || activeTab === 'tai-khoan'
      ? 'account'
      : activeTab === 'dat-thue-xe' || activeTab === 'vehicles'
      ? 'booking'
      : activeTab === 'active-rentals' || activeTab === 'lich-su-thue-xe'
      ? 'active'
      : activeTab === 'nap-diem' || activeTab === 'wallet'
      ? 'wallet'
      : 'home';

  const triggerSafeAction = (key: BottomNavKey, action: () => void) => {
    if (navLockRef.current) return;
    navLockRef.current = true;
    setTappedKey(key);

    action();

    window.setTimeout(() => {
      setTappedKey(null);
      navLockRef.current = false;
    }, 200);
  };

  const navItems: {
    key: BottomNavKey;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badgeCount?: number;
    hasAuthDot?: boolean;
    onClick: () => void;
    ariaLabel: string;
  }[] = [
    {
      key: 'home',
      label: 'Trang chủ',
      icon: House,
      ariaLabel: 'Trang chủ Hoàng Anh Vũng Tàu',
      onClick: () => {
        if (activeTab === 'home' && !isAccountModalOpen) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          onNavigateTab('home');
        }
      }
    },
    {
      key: 'booking',
      label: 'Đặt xe',
      icon: Bike,
      ariaLabel: 'Đặt thuê xe máy, xe điện và loa kéo',
      onClick: () => {
        onNavigateTab('dat-thue-xe');
      }
    },
    {
      key: 'active',
      label: 'Đang thuê',
      icon: Clock,
      badgeCount: currentUser && activeRentalCount > 0 ? activeRentalCount : undefined,
      ariaLabel: 'Theo dõi xe đang thuê và lịch sử hành trình',
      onClick: () => {
        if (currentUser) {
          onNavigateTab('active-rentals');
        } else {
          onRequireAuthAndNavigate('active-rentals');
        }
      }
    },
    {
      key: 'wallet',
      label: 'Ví điểm',
      icon: Wallet,
      ariaLabel: 'Nạp tiền và quản lý ví điểm thưởng',
      onClick: () => {
        if (currentUser) {
          onNavigateTab('nap-diem');
        } else {
          onRequireAuthAndNavigate('nap-diem');
        }
      }
    },
    {
      key: 'account',
      label: 'Tài khoản',
      icon: CircleUserRound,
      hasAuthDot: Boolean(currentUser),
      ariaLabel: currentUser
        ? `Trung tâm quản lý tài khoản ${currentUser.name}`
        : 'Đăng nhập để mở Tài khoản của tôi',
      onClick: () => {
        if (currentUser) {
          onNavigateTab('tai-khoan');
        } else {
          onOpenAccount();
        }
      }
    }
  ];

  // Hide cleanly when full-screen booking modal is open or touch keyboard is raised
  if (isOverlayBlocking || isKeyboardOpen) {
    return null;
  }

  // Show on Mobile (<=767px), Tablet Portrait (768-1023px), and optionally Tablet Landscape (1024-1199px); always hide on Desktop (>=1200px)
  const responsiveVisibilityClass = enableTabletLandscapeNav
    ? 'min-[1200px]:hidden'
    : 'min-[1024px]:hidden';

  return (
    <nav
      aria-label="Thanh điều hướng nhanh Mobile và Tablet"
      className={`${responsiveVisibilityClass} fixed bottom-0 left-0 right-0 z-40 w-full max-w-full bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#D4AF37]/80 shadow-[0_-6px_24px_rgba(106,27,26,0.12)]`}
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)'
      }}
    >
      {/* Top hairline subtle gold highlight */}
      <div
        aria-hidden="true"
        className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#D4AF37]/65 to-transparent"
      />

      {/* Centered balanced row for Tablet Portrait/Landscape & full-width 5-col grid for Mobile */}
      <div className="w-full max-w-full md:max-w-[680px] lg:max-w-[740px] mx-auto grid grid-cols-5 items-center gap-1 md:gap-3 lg:gap-4 px-1.5 md:px-5 lg:px-6 py-1.5 md:py-2 min-h-[68px] md:min-h-[76px]">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = currentActiveKey === item.key;
          const isTapped = tappedKey === item.key;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => triggerSafeAction(item.key, item.onClick)}
              aria-label={item.ariaLabel}
              aria-current={isActive ? 'page' : undefined}
              className={`group relative flex flex-col items-center justify-center min-h-[52px] md:min-h-[58px] min-w-[44px] px-1 md:px-2.5 py-1.5 rounded-[16px] select-none cursor-pointer transition-all duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] focus-visible:ring-offset-1 focus-visible:ring-offset-[#FAF8F5] ${
                isTapped ? 'scale-[0.96]' : 'scale-100'
              } ${
                isActive
                  ? 'bg-gradient-to-br from-[#8B0000] via-[#6A1B1A] to-[#521312] text-[#F6DD86] shadow-[0_4px_14px_rgba(212,175,55,0.22),0_4px_12px_rgba(106,27,26,0.28)] border border-[#D4AF37]/70'
                  : 'bg-transparent text-[#6A1B1A] hover:bg-[#6A1B1A]/6 active:bg-[#6A1B1A]/12 border border-transparent'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <IconComponent
                  strokeWidth={isActive ? 2.2 : 1.9}
                  className={`w-[22px] h-[22px] md:w-6 md:h-6 transition-transform duration-200 motion-reduce:transition-none motion-reduce:transform-none ${
                    isActive
                      ? 'text-[#F6DD86]'
                      : 'text-[#6A1B1A] group-hover:-translate-y-0.5'
                  }`}
                />

                {/* Active rental count indicator for History (strictly active rentals, never unread notifications) */}
                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-bold flex items-center justify-center shadow-xs ${
                      isActive
                        ? 'bg-[#D4AF37] text-[#521312]'
                        : 'bg-[#8B0000] text-[#FAF8F5] border border-[#FAF8F5]'
                    }`}
                  >
                    {item.badgeCount > 9 ? '9+' : item.badgeCount}
                  </span>
                )}

                {/* Logged-in indicator dot for Account */}
                {item.hasAuthDot && (
                  <span
                    aria-hidden="true"
                    className={`absolute -top-0.5 -right-1 w-2 h-2 rounded-full border ${
                      isActive
                        ? 'bg-[#F6DD86] border-[#6A1B1A]'
                        : 'bg-[#D4AF37] border-[#FAF8F5]'
                    }`}
                  />
                )}
              </div>

              <span
                className={`mt-1 md:mt-1.5 text-[10.5px] md:text-[11.5px] leading-none whitespace-nowrap tracking-tight font-sans ${
                  isActive
                    ? 'font-bold text-[#F6DD86]'
                    : 'font-semibold text-[#8B0000]'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
