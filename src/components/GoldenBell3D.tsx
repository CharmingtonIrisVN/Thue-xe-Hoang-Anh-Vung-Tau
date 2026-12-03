import React from 'react';

interface GoldenBell3DProps {
  unreadCount?: number;
  isOpen?: boolean;
  onClick?: () => void;
  className?: string;
}

export const GoldenBell3D: React.FC<GoldenBell3DProps> = ({
  unreadCount = 0,
  isOpen = false,
  onClick,
  className = ''
}) => {
  // Format unread badge text
  const badgeText = unreadCount > 99 ? '99+' : unreadCount.toString();

  return (
    <button
      type="button"
      onClick={onClick}
      className={`nav-bell relative flex items-center justify-center p-2 rounded-xl text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer group select-none ${
        isOpen ? 'bg-[#420C0E]/90 ring-1 ring-[#D4AF37]' : 'hover:bg-white/10'
      } ${className}`}
      aria-label="Thông báo và cập nhật mới"
      aria-expanded={isOpen}
      aria-haspopup="true"
      title="Xem thông báo hệ thống và ví điểm"
    >
      {/* Golden Ambient Halo Background */}
      <span
        className="absolute inset-0 rounded-xl bg-[#D4AF37]/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm pointer-events-none"
        aria-hidden="true"
      />

      {/* 3D Golden Bell Vector Art */}
      <div className="relative w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full gold-bell-glow gold-bell-swing transition-transform duration-300 group-hover:scale-105"
          style={{ transformOrigin: '50% 12%' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Top Loop Gradient */}
            <linearGradient id="bellLoopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF8D6" />
              <stop offset="40%" stopColor="#E5B942" />
              <stop offset="75%" stopColor="#9E7318" />
              <stop offset="100%" stopColor="#5E4007" />
            </linearGradient>

            {/* Main Dome Body Metallic Gradient */}
            <radialGradient id="bellDomeGrad" cx="38%" cy="35%" r="65%" fx="35%" fy="30%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="15%" stopColor="#FFF2B2" />
              <stop offset="40%" stopColor="#F5CE58" />
              <stop offset="70%" stopColor="#C99424" />
              <stop offset="90%" stopColor="#7E560B" />
              <stop offset="100%" stopColor="#4A3004" />
            </radialGradient>

            {/* Flared Rim Gradient */}
            <linearGradient id="bellRimGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#5E4007" />
              <stop offset="15%" stopColor="#D4A732" />
              <stop offset="35%" stopColor="#FFF4C2" />
              <stop offset="50%" stopColor="#FAF0BA" />
              <stop offset="70%" stopColor="#E2B43B" />
              <stop offset="88%" stopColor="#9E7318" />
              <stop offset="100%" stopColor="#4A3004" />
            </linearGradient>

            {/* Clapper Metallic Gradient */}
            <radialGradient id="bellClapperGrad" cx="40%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#FFF8D6" />
              <stop offset="35%" stopColor="#E2B43B" />
              <stop offset="75%" stopColor="#966B12" />
              <stop offset="100%" stopColor="#3D2802" />
            </radialGradient>

            {/* Specular Highlight Streak */}
            <linearGradient id="bellShineStreak" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.3)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>

            {/* Subtle Outer Glow Filter */}
            <filter id="bellSoftAura" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Clapper underneath */}
          <ellipse
            cx="50"
            cy="82"
            rx="8.5"
            ry="7.5"
            fill="url(#bellClapperGrad)"
            stroke="#5E4007"
            strokeWidth="0.8"
          />
          {/* Clapper highlight */}
          <circle cx="48" cy="80" r="2.5" fill="#FFFFFF" opacity="0.6" />

          {/* Top Ring / Handle Loop */}
          <path
            d="M 43 19 C 43 11 57 11 57 19 C 57 21 55 23 50 23 C 45 23 43 21 43 19 Z"
            fill="url(#bellLoopGrad)"
            stroke="#7E560B"
            strokeWidth="1.2"
          />
          <ellipse cx="50" cy="18" rx="3.5" ry="3.5" fill="#521312" opacity="0.85" />

          {/* Crown Base Collar */}
          <path
            d="M 41 23 Q 50 21 59 23 L 61 27 Q 50 25 39 27 Z"
            fill="url(#bellLoopGrad)"
            stroke="#7E560B"
            strokeWidth="0.6"
          />

          {/* Main Bell Dome Body */}
          <path
            d="M 39 27 
               C 39 37 31 52 25 66 
               C 22 72 20 76 27 77 
               C 38 78 62 78 73 77 
               C 80 76 78 72 75 66 
               C 69 52 61 37 61 27 
               Z"
            fill="url(#bellDomeGrad)"
            stroke="#664606"
            strokeWidth="1"
          />

          {/* Secondary 3D Specular Highlight on Left Contour */}
          <path
            d="M 42 29 
               C 42 38 36 51 31 63 
               C 29 68 28 71 33 72 
               C 35 72 37 68 39 63 
               C 44 50 49 37 49 29 
               Z"
            fill="url(#bellShineStreak)"
            opacity="0.75"
          />

          {/* Flared Lower Rim / Lip */}
          <ellipse
            cx="50"
            cy="77"
            rx="28"
            ry="6"
            fill="url(#bellRimGrad)"
            stroke="#6B4A09"
            strokeWidth="1"
          />

          {/* Inner Lip Shadow */}
          <ellipse
            cx="50"
            cy="78"
            rx="23"
            ry="3.8"
            fill="#3B1E04"
            opacity="0.7"
          />

          {/* Rim Specular Reflection */}
          <path
            d="M 33 76.5 Q 48 78 63 76.5"
            stroke="#FFFFFF"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
            fill="none"
          />

          {/* Center Specular Glint */}
          <circle cx="44" cy="46" r="3" fill="#FFFFFF" opacity="0.8" />
        </svg>
      </div>

      {/* Unread Notification Badge */}
      {unreadCount > 0 && (
        <span
          className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-r from-red-600 to-rose-500 border-2 border-[#521312] text-white text-[10px] font-black flex items-center justify-center shadow-lg animate-pulse"
          aria-label={`${unreadCount} thông báo chưa đọc`}
        >
          {badgeText}
        </span>
      )}
    </button>
  );
};
