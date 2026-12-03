import React, { useState, useEffect } from 'react';
import { Phone, ChevronDown, Sparkles, Bike, Zap, Volume2, ShieldCheck, Clock, Award, X, MapPin, User, LogIn } from 'lucide-react';

import { ActiveTab, AppNotification } from '../types/rental';
import { GoldenBell3D } from './GoldenBell3D';
import { NotificationModal } from './NotificationModal';
import { LoginModal, UserProfile } from './LoginModal';
import { GoogleTranslateControl } from './GoogleTranslateControl';

export type { ActiveTab };

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeRentalCount: number;
  unreadNotifCount: number;
  notifications: AppNotification[];
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile, token?: string) => void;
  onLogout: () => void;
  userPoints: number;
  onOpenBookingModal: (vehicleId?: string) => void;
  isLoginModalOpen?: boolean;
  onOpenLoginModal?: () => void;
  onCloseLoginModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeRentalCount,
  unreadNotifCount,
  notifications,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  currentUser,
  onLogin,
  onLogout,
  userPoints,
  onOpenBookingModal,
  isLoginModalOpen: controlledLoginOpen,
  onOpenLoginModal,
  onCloseLoginModal
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [internalLoginOpen, setInternalLoginOpen] = useState(false);

  const loginModalOpen = controlledLoginOpen !== undefined ? controlledLoginOpen : internalLoginOpen;
  const openLoginModal = () => {
    if (onOpenLoginModal) onOpenLoginModal();
    else setInternalLoginOpen(true);
  };
  const closeLoginModal = () => {
    if (onCloseLoginModal) onCloseLoginModal();
    else setInternalLoginOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: { id: ActiveTab; label: string; hasDropdown?: boolean; badge?: number }[] = [
    { id: 'home', label: 'Trang Chủ' },
    { id: 'dat-thue-xe', label: 'Đặt Thuê Xe', hasDropdown: true },
    { id: 'bang-gia', label: 'Bảng Giá' },
    { id: 'active-rentals', label: 'Xe Đang Thuê', badge: activeRentalCount },
    { id: 'nap-diem', label: 'Ví Điểm' },
    { id: 'tin-tuc', label: 'Cẩm Nang' },
    { id: 'tai-khoan', label: 'Tài Khoản Của Tôi' }
  ];


  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 bg-[#541214] text-white border-b border-[#D4AF37]/35 transition-all duration-300 shadow-md ${
        isScrolled ? 'py-2.5 bg-[#420C0E]/95 backdrop-blur-md shadow-2xl' : 'py-3.5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo Brand Zone - Matching Screen Shot exactly */}
          <button
            onClick={() => {
              setActiveTab('home');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-3 text-left focus:outline-none group cursor-pointer shrink-0"
          >
            {/* Gold Circular Emblem "HA" */}
            <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-br from-[#F6DD86] via-[#D4AF37] to-[#8C6D1F] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 shrink-0">
              <div className="w-full h-full rounded-full bg-[#521312] border border-[#D4AF37]/60 flex items-center justify-center">
                <span className="font-serif font-bold text-[#F6DD86] text-sm tracking-wide">
                  HA
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-serif font-bold text-base sm:text-lg tracking-wider text-white uppercase group-hover:text-[#F4E8C1] transition-colors">
                  HOÀNG ANH
                </span>
                <span className="font-serif font-bold text-base sm:text-lg tracking-wider text-[#D4AF37] uppercase underline decoration-[#D4AF37] decoration-1.5 underline-offset-4">
                  VŨNG TÀU
                </span>
              </div>
              <p className="text-[11px] text-[#FAF8F5]/80 font-light mt-1 hidden sm:block tracking-wide">
                Thuê Xe Máy · Xe Điện · Loa Kéo Cao Cấp
              </p>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-6">
            {navItems.map((item) => (
              <div
                key={item.id}
                className="relative"
                onMouseEnter={() => item.hasDropdown && setMegaMenuOpen(true)}
                onMouseLeave={() => item.hasDropdown && setMegaMenuOpen(false)}
              >
                <button
                  onClick={() => {
                    setActiveTab(item.id);
                    setMegaMenuOpen(false);
                  }}
                  className={`relative py-2 text-xs font-semibold tracking-wide transition-colors cursor-pointer flex items-center gap-1 ${
                    activeTab === item.id
                      ? 'text-[#F6DD86]'
                      : 'text-white/85 hover:text-[#F6DD86]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && (
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 text-[#D4AF37] ${
                        megaMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  )}
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#521312]">
                      {item.badge}
                    </span>
                  )}

                  {/* Active Gold Underline */}
                  {activeTab === item.id && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#D4AF37] rounded-full" />
                  )}
                </button>

                {/* Dropdown for Vehicles & All Pages */}
                {item.hasDropdown && megaMenuOpen && (
                  <div className="absolute top-full left-0 pt-2 w-80 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="bg-[#420C0E] border border-[#D4AF37]/50 rounded-2xl shadow-2xl p-2.5 text-white backdrop-blur-md">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] px-3 py-1 border-b border-white/10 flex justify-between">
                        <span>Danh Mục Dịch Vụ</span>
                        <span>Hoàng Anh Vũng Tàu</span>
                      </div>
                      <div className="mt-1 space-y-1">
                        <button
                          onClick={() => {
                            setActiveTab('dat-thue-xe');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <Bike className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Đặt Thuê Xe Máy Trực Tuyến
                            </div>
                            <div className="text-[10px] text-white/70">SH Mode, Air Blade 160cc, Vision, Wave...</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('dich-vu-khac');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <Zap className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Xe Đạp Điện & Xe Máy Điện
                            </div>
                            <div className="text-[10px] text-white/70">VinFast Klara S pin LFP du lịch xanh</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('dich-vu-khac');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <Volume2 className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Loa Kéo Tiệc Biển & Villa
                            </div>
                            <div className="text-[10px] text-white/70">Nanomax, Dalton Bass 50 + 2 mic chống hú</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('giao-xe-tan-noi');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <MapPin className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Giao Xe Tận Nơi 10-15 Phút
                            </div>
                            <div className="text-[10px] text-white/70">Bến tàu Greenlines DP, bến xe, khách sạn</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('huong-dan');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <Clock className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Hướng Dẫn Thuê Xe & FAQ 10 Bước
                            </div>
                            <div className="text-[10px] text-white/70">Thủ tục không giữ CCCD gốc, giải đáp thắc mắc</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('lich-su-thue-xe');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Lịch Sử Thuê & In Biên Nhận
                            </div>
                            <div className="text-[10px] text-white/70">Tra cứu đơn, tải biên nhận điện tử</div>
                          </div>
                        </button>

                        <button
                          onClick={() => {
                            setActiveTab('khieu-nai');
                            setMegaMenuOpen(false);
                          }}
                          className="w-full text-left flex items-start gap-2.5 p-2 rounded-xl hover:bg-[#541214] transition-colors cursor-pointer group"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center shrink-0 group-hover:bg-[#D4AF37] group-hover:text-[#420C0E]">
                            <Phone className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white group-hover:text-[#D4AF37]">
                              Trung Tâm Khiếu Nại & Hỗ Trợ
                            </div>
                            <div className="text-[10px] text-white/70">Tiếp nhận sự cố & cứu hộ 24/7</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Right Action: [CHUÔNG VÀNG 3D] -> [ĐĂNG NHẬP] -> [Hotline 0934 355 577] -> [ĐẶT XE NGAY] -> [Hamburger] */}
          <div className="relative flex items-center gap-2 sm:gap-2.5">
            {/* 1. CHUÔNG VÀNG 3D CÓ HIỆU ỨNG LẮC (.nav-bell) */}
            <GoldenBell3D
              unreadCount={unreadNotifCount}
              isOpen={notifModalOpen}
              onClick={() => setNotifModalOpen((prev) => !prev)}
            />

            {/* 2. NÚT ĐĂNG NHẬP / HỒ SƠ KHÁCH HÀNG */}
            <button
              type="button"
              onClick={openLoginModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D4AF37]/50 bg-white/5 hover:bg-[#D4AF37]/20 text-white hover:text-[#F6DD86] transition-all text-xs font-semibold cursor-pointer whitespace-nowrap shadow-xs"
              aria-label={currentUser ? `Hồ sơ ${currentUser.name}` : 'Đăng nhập tài khoản khách hàng'}
            >
              <User className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="font-medium">
                {currentUser ? currentUser.name.split(' ').slice(-1)[0] : 'Đăng nhập'}
              </span>
            </button>

            {/* Google Translate Selector */}
            <div className="hidden sm:block">
              <GoogleTranslateControl compact />
            </div>

            {/* 3. NÚT HOTLINE PILL */}
            <a
              href="tel:0934355577"
              className="notranslate hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D4AF37] text-white hover:bg-[#D4AF37]/15 transition-all text-xs font-semibold shadow-sm shrink-0"
              aria-label="Gọi hotline 0934 355 577"
            >
              <Phone className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="font-mono text-xs font-bold text-[#D4AF37] tracking-wider">
                0934 355 577
              </span>
            </a>

            {/* 4. SOLID GOLD BOOKING BUTTON */}
            <button
              onClick={() => onOpenBookingModal()}
              className="golden-shine hidden sm:block px-3.5 sm:px-4 py-2 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-xl transition-all cursor-pointer whitespace-nowrap"
            >
              ĐẶT XE NGAY
            </button>

            {/* 5. HAMBURGER BUTTON (3 Thanh Vàng) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-9 h-9 sm:w-10 sm:h-10 flex flex-col items-center justify-center gap-1.5 focus:outline-none p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer border border-[#D4AF37]/40"
              aria-label="Mở menu điều hướng"
            >
              <span
                className={`block h-[2.5px] w-5 sm:w-6 bg-[#D4AF37] rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? 'rotate-45 translate-y-2' : ''
                }`}
              />
              <span
                className={`block h-[2.5px] w-5 sm:w-6 bg-[#D4AF37] rounded-full transition-all duration-200 ${
                  mobileMenuOpen ? 'opacity-0' : 'opacity-100'
                }`}
              />
              <span
                className={`block h-[2.5px] w-5 sm:w-6 bg-[#D4AF37] rounded-full transition-all duration-300 ${
                  mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''
                }`}
              />
            </button>

            {/* NOTIFICATION MODAL / DROPDOWN */}
            <NotificationModal
              isOpen={notifModalOpen}
              onClose={() => setNotifModalOpen(false)}
              notifications={notifications}
              onMarkAsRead={onMarkNotificationRead}
              onMarkAllAsRead={onMarkAllNotificationsRead}
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                setNotifModalOpen(false);
              }}
            />
          </div>
        </div>
      </div>

      {/* Full Navigation Drawer when Hamburger is clicked */}
      {mobileMenuOpen && (
        <div className="bg-[#420C0E] border-t border-[#D4AF37]/35 px-4 sm:px-8 pt-4 pb-7 animate-in slide-in-from-top duration-300 shadow-2xl max-h-[85vh] overflow-y-auto">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Quick Navigation Links */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37] block pb-1 border-b border-white/10">
                9 TRANG DỊCH VỤ HOÀNG ANH V3
              </span>
              <div className="space-y-1">
                {[
                  { id: 'home', label: '1. Trang Chủ Hoàng Anh' },
                  { id: 'dat-thue-xe', label: '2. Đặt Thuê Xe Máy Trực Tuyến' },
                  { id: 'lich-su-thue-xe', label: '3. Tra Cứu Lịch Sử & Biên Nhận' },
                  { id: 'nap-diem', label: '4. Nạp Tiền & Ví Điểm Thưởng' },
                  { id: 'bang-gia', label: '5. Bảng Giá Thuê Niêm Yết' },
                  { id: 'huong-dan', label: '6. Hướng Dẫn & FAQ 10 Bước' },
                  { id: 'khieu-nai', label: '7. Trung Tâm Khiếu Nại & Hỗ Trợ' },
                  { id: 'dich-vu-khac', label: '8. Thuê Loa Kéo, Xe Điện, Dã Ngoại' },
                  { id: 'giao-xe-tan-noi', label: '9. Giao Xe Tận Nơi 10 Phút' },
                  { id: 'tin-tuc', label: '10. Cẩm Nang Du Lịch Vũng Tàu' },
                  { id: 'active-rentals', label: '11. Theo Dõi & Quản Lý Hành Trình', badge: activeRentalCount },
                  { id: 'tai-khoan', label: '12. Tài Khoản Của Tôi & Trung Tâm Hỗ Trợ' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as ActiveTab);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors text-left cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[#541214] text-[#D4AF37] font-bold border-l-3 border-[#D4AF37]'
                        : 'text-white/85 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#521312]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Contacts & Hours */}
            <div className="space-y-3">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37] block pb-1 border-b border-white/10">
                THÔNG TIN LIÊN HỆ & CỨU HỘ
              </span>
              <div className="space-y-2.5 text-xs text-white/80">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                  <span>119/7 Hoàng Hoa Thám, Phường Vũng Tàu, TP. Hồ Chí Minh</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>
                    Hotline 24/7:{' '}
                    <a href="tel:0934355577" className="font-mono text-[#D4AF37] font-bold hover:underline">
                      0934 355 577
                    </a>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                  <span>Giờ mở cửa: 06:00 – 22:30 hàng ngày</span>
                </div>
              </div>
            </div>

            {/* Action Box & User Status */}
            <div className="space-y-3 flex flex-col justify-center">
              {/* Customer Account Status in Mobile Drawer */}
              <div className="p-3.5 rounded-2xl bg-[#521312] border border-[#D4AF37]/40 text-xs">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#D4AF37] text-[#521312] font-bold flex items-center justify-center text-xs">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-white">
                        {currentUser ? currentUser.name : 'Khách vãng lai'}
                      </div>
                      <div className="text-[10px] text-[#F6DD86]">
                        {currentUser
                          ? `Hạng ${currentUser.tier} · ${userPoints.toLocaleString('vi-VN')} điểm`
                          : 'Đăng nhập để tích điểm thưởng'}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openLoginModal();
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-center text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    {currentUser ? 'Xem Hồ Sơ' : 'Đăng Nhập Ngay'}
                  </button>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setNotifModalOpen(true);
                    }}
                    className="py-1.5 px-3 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-center text-xs font-semibold text-[#F6DD86] transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <GoldenBell3D unreadCount={unreadNotifCount} className="p-0!" />
                    <span>Thông báo</span>
                  </button>
                </div>
              </div>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBookingModal();
                }}
                className="golden-shine w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider text-center shadow-lg hover:shadow-xl cursor-pointer"
              >
                ĐẶT THUÊ XE TRỰC TUYẾN NGAY
              </button>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-center text-xs text-white/70">
                ✦ Không giữ CCCD gốc · Hoàn 100% cọc ngay khi trả xe ✦
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LOGIN MODAL */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={closeLoginModal}
        currentUser={currentUser}
        onLogin={onLogin}
        onLogout={onLogout}
        userPoints={userPoints}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          closeLoginModal();
        }}
      />
    </header>
  );
};

