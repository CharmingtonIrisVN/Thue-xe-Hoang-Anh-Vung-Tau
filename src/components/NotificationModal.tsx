import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  CheckCheck,
  Bell,
  Clock,
  Sparkles,
  Bike,
  Coins,
  ShieldCheck,
  AlertTriangle,
  ChevronRight,
  Trash2
} from 'lucide-react';
import { AppNotification, ActiveTab } from '../types/rental';

interface NotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

type TabType = 'all' | 'unread' | 'booking' | 'wallet' | 'system';

export const NotificationModal: React.FC<NotificationModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  onNavigateTab
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Click outside to close (desktop dropdown)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        // Only trigger if click wasn't on the bell itself
        const target = e.target as HTMLElement;
        if (!target.closest('.nav-bell')) {
          onClose();
        }
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filteredNotifications = notifications.filter((item) => {
    if (activeTab === 'unread') return !item.isRead;
    if (activeTab === 'booking') return item.type === 'booking' || item.type === 'delivery';
    if (activeTab === 'wallet') return item.type === 'points';
    if (activeTab === 'system') return item.type === 'system' || item.type === 'warning' || item.type === 'promo' || item.type === 'oil_change' || item.type === 'ticket';
    return true;
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'booking':
        return <Bike className="w-4 h-4 text-[#F6DD86]" />;
      case 'points':
        return <Coins className="w-4 h-4 text-[#D4AF37]" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'system':
      default:
        return <Sparkles className="w-4 h-4 text-[#D4AF37]" />;
    }
  };

  const handleItemClick = (item: AppNotification) => {
    if (!item.isRead) {
      onMarkAsRead(item.id);
    }

    // Contextual routing based on notification type
    if (item.type === 'booking') {
      onNavigateTab('active-rentals');
      onClose();
    } else if (item.type === 'points') {
      onNavigateTab('nap-diem');
      onClose();
    }
  };

  return (
    <>
      {/* Backdrop overlay for mobile */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 md:hidden animate-in fade-in duration-200"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Notification Panel Container */}
      <div
        ref={panelRef}
        className="fixed md:absolute right-0 left-0 md:left-auto md:right-4 top-auto bottom-0 md:bottom-auto md:top-full mt-2 w-full md:w-[440px] max-w-full md:max-w-md max-h-[85vh] md:max-h-[580px] bg-[#420C0E]/98 border-t md:border border-[#D4AF37]/50 rounded-t-3xl md:rounded-2xl shadow-2xl z-50 flex flex-col text-white backdrop-blur-xl animate-in slide-in-from-bottom md:slide-in-from-top-2 duration-300 overflow-hidden"
      >
        {/* Panel Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 bg-gradient-to-r from-[#521312] to-[#3B0A0C]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#8C6D1F] p-[1.5px] flex items-center justify-center shadow-md">
                <div className="w-full h-full rounded-[10px] bg-[#521312] flex items-center justify-center">
                  <Bell className="w-4 h-4 text-[#F6DD86]" />
                </div>
              </div>
              <div>
                <h3 className="font-serif font-bold text-sm sm:text-base tracking-wide text-white uppercase flex items-center gap-2">
                  <span>THÔNG BÁO CỦA BẠN</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tracking-normal">
                      {unreadCount} mới
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-white/70">
                  Cập nhật đơn thuê xe, điểm thưởng & ưu đãi Vũng Tàu
                </p>
              </div>
            </div>

            {/* Close button */}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
              aria-label="Đóng bảng thông báo"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Action Row: Mark All Read & Clear */}
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-white/10 text-xs">
            <span className="text-white/60 text-[11px]">
              {unreadCount > 0
                ? `Bạn có ${unreadCount} thông báo chưa đọc`
                : 'Tất cả thông báo đã đọc'}
            </span>
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllAsRead}
                className="flex items-center gap-1.5 text-xs font-semibold text-[#F6DD86] hover:text-white transition-colors cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Đánh dấu tất cả đã đọc</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 px-3 py-2 bg-[#33080A] border-b border-white/10 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: 'Tất cả' },
              { id: 'unread', label: `Chưa đọc (${unreadCount})` },
              { id: 'booking', label: 'Đơn thuê' },
              { id: 'wallet', label: 'Ví điểm' },
              { id: 'system', label: 'Hệ thống' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#521312] font-bold shadow-sm'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto max-h-[360px] p-2.5 space-y-2">
          {filteredNotifications.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <div className="w-12 h-12 rounded-full bg-white/5 mx-auto flex items-center justify-center text-white/30 mb-3">
                <Bell className="w-6 h-6" />
              </div>
              <p className="text-xs font-semibold text-white/80">Không có thông báo nào</p>
              <p className="text-[11px] text-white/50 mt-1">
                Các sự kiện về đơn thuê, giữ xe và nạp điểm sẽ hiển thị tại đây.
              </p>
            </div>
          ) : (
            filteredNotifications.map((item) => (
              <div
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`group p-3 rounded-xl border transition-all duration-200 cursor-pointer relative ${
                  item.isRead
                    ? 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07] hover:border-[#D4AF37]/40'
                    : 'bg-gradient-to-r from-[#541214] to-[#420C0E] border-[#D4AF37]/50 shadow-md hover:border-[#D4AF37]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                      item.isRead
                        ? 'bg-white/10 text-white/60'
                        : 'bg-[#D4AF37]/20 border border-[#D4AF37]/40'
                    }`}
                  >
                    {getNotificationIcon(item.type)}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4
                        className={`text-xs font-bold leading-tight line-clamp-1 ${
                          item.isRead ? 'text-white/90' : 'text-[#F6DD86]'
                        }`}
                      >
                        {item.title}
                      </h4>
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-white/75 leading-relaxed line-clamp-2">
                      {item.message}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-white/5 text-[10px] text-white/50">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#D4AF37]/80" />
                        {item.date}
                      </span>
                      <span className="text-[#D4AF37] group-hover:underline flex items-center gap-0.5 font-medium">
                        Xem chi tiết
                        <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Panel Footer: Quick Actions */}
        <div className="p-3 bg-[#33080A] border-t border-white/10 flex items-center justify-between text-xs">
          <button
            onClick={() => {
              onNavigateTab('nap-diem');
              onClose();
            }}
            className="flex items-center gap-1.5 text-white/80 hover:text-[#F6DD86] transition-colors cursor-pointer"
          >
            <Coins className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Ví điểm & Thưởng VIP</span>
          </button>

          <button
            onClick={() => {
              onNavigateTab('lich-su-thue-xe');
              onClose();
            }}
            className="flex items-center gap-1.5 text-white/80 hover:text-[#F6DD86] transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Tra cứu đơn & Biên nhận</span>
          </button>
        </div>
      </div>
    </>
  );
};
