import React, { useState, useEffect, useMemo, useRef } from 'react';
import { RentalBooking, Vehicle } from '../types/rental';
import { MotorcycleVisual3D } from './MotorcycleVisual3D';
import { AlertTriangle, Clock, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

interface LuxuryRentalCountdown3DProps {
  booking: RentalBooking;
  vehicle?: Vehicle;
  onExtend?: () => void;
  onReturn?: () => void;
  className?: string;
}

export const LuxuryRentalCountdown3D: React.FC<LuxuryRentalCountdown3DProps> = ({
  booking,
  vehicle,
  onExtend,
  onReturn,
  className = ''
}) => {
  // Real-time server/local synced timestamp
  const [currentMs, setCurrentMs] = useState<number>(() => Date.now());
  const [tickSweepIndex, setTickSweepIndex] = useState<number>(0);
  const isDocumentVisible = useRef<boolean>(true);

  // Sync clock every 1 second
  useEffect(() => {
    const handleVisibilityChange = () => {
      isDocumentVisible.current = !document.hidden;
      if (!document.hidden) {
        // Immediately resync time when switching back to tab
        setCurrentMs(Date.now());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    const interval = setInterval(() => {
      setCurrentMs(Date.now());
      // Advance tick sweep illumination (0 to 59 ticks)
      if (isDocumentVisible.current) {
        setTickSweepIndex((prev) => (prev + 1) % 60);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Compute start and scheduled end timestamps from booking
  const { startMs, scheduledEndMs } = useMemo(() => {
    const startStr = `${booking.startDate}T${booking.startTime || '08:00'}:00`;
    const endStr = `${booking.endDate}T${booking.endTime || '18:00'}:00`;

    const start = new Date(startStr).getTime();
    const end = new Date(endStr).getTime();

    return {
      startMs: isNaN(start) ? Date.now() - 3600000 : start,
      scheduledEndMs: isNaN(end) ? Date.now() + 86400000 : end
    };
  }, [booking.startDate, booking.startTime, booking.endDate, booking.endTime]);

  // Real-time calculation logic
  const isCompleted = booking.rentalStatus === 'completed';
  const diffMs = scheduledEndMs - currentMs;
  const isOverdue = !isCompleted && diffMs < 0;

  const totalRentalDurationMs = Math.max(1000, scheduledEndMs - startMs);
  const elapsedMs = Math.max(0, currentMs - startMs);

  // Progress clamp 0 to 1
  const progressRatio = Math.min(1, Math.max(0, elapsedMs / totalRentalDurationMs));
  // Remaining percentage for circle stroke (100% at start, 0% when expired)
  const percentRemaining = isCompleted ? 0 : isOverdue ? 0 : (1 - progressRatio) * 100;

  // Exact remaining or overdue breakdown
  const targetDiff = isOverdue ? Math.abs(diffMs) : Math.max(0, diffMs);
  const totalRemainingSeconds = Math.floor(targetDiff / 1000);
  const hours = Math.floor(totalRemainingSeconds / 3600);
  const minutes = Math.floor((totalRemainingSeconds % 3600) / 60);
  const seconds = totalRemainingSeconds % 60;

  // Status transitions
  const isEndingSoon = !isOverdue && !isCompleted && hours < 2;

  // Formatted digital strings
  const pad = (n: number) => n.toString().padStart(2, '0');
  const formattedDigital = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  // SVG Dial Dimensions
  const dialSize = 440;
  const center = dialSize / 2;
  const progressRadius = 188;
  const progressCircumference = 2 * Math.PI * progressRadius;
  const strokeDashoffset = progressCircumference - (percentRemaining / 100) * progressCircumference;

  // Calculate coordinates for glowing tip of progress arc
  // Starts at top (-90 deg) and travels clockwise
  const tipAngleDeg = -90 + (1 - percentRemaining / 100) * 360;
  const tipAngleRad = (tipAngleDeg * Math.PI) / 180;
  const tipX = center + progressRadius * Math.cos(tipAngleRad);
  const tipY = center + progressRadius * Math.sin(tipAngleRad);

  // Generate 60 ticks for tachometer/speedometer ring
  const ticks = useMemo(() => {
    const list = [];
    const tickRadiusOuter = 212;
    for (let i = 0; i < 60; i++) {
      const angleDeg = i * 6 - 90;
      const angleRad = (angleDeg * Math.PI) / 180;
      const isMajor = i % 5 === 0;
      const tickLength = isMajor ? 12 : 6;
      const tickRadiusInner = tickRadiusOuter - tickLength;

      const x1 = center + tickRadiusOuter * Math.cos(angleRad);
      const y1 = center + tickRadiusOuter * Math.sin(angleRad);
      const x2 = center + tickRadiusInner * Math.cos(angleRad);
      const y2 = center + tickRadiusInner * Math.sin(angleRad);

      // Speedometer tick illumination distance from sweeping pulse
      const distFromSweep = (i - tickSweepIndex + 60) % 60;
      const isIlluminated = distFromSweep <= 4;
      const illuminationIntensity = isIlluminated ? (4 - distFromSweep) / 4 : 0;

      list.push({
        id: i,
        x1,
        y1,
        x2,
        y2,
        isMajor,
        illuminationIntensity
      });
    }
    return list;
  }, [center, tickSweepIndex]);

  // Determine theme colors based on state
  const statusColorConfig = useMemo(() => {
    if (isCompleted) {
      return {
        badgeBg: 'bg-emerald-950/80',
        badgeBorder: 'border-emerald-500/50',
        badgeText: 'text-emerald-300',
        headerLabel: 'HOÀN TẤT HÀNH TRÌNH',
        strokeGradientId: 'goldGrad',
        glowColor: 'rgba(52, 211, 153, 0.3)'
      };
    }
    if (isOverdue) {
      return {
        badgeBg: 'bg-red-950/90',
        badgeBorder: 'border-red-500/70',
        badgeText: 'text-red-300',
        headerLabel: 'THỜI GIAN ĐÃ QUÁ HẠN',
        strokeGradientId: 'overdueGrad',
        glowColor: 'rgba(239, 68, 68, 0.45)'
      };
    }
    if (isEndingSoon) {
      return {
        badgeBg: 'bg-amber-950/90',
        badgeBorder: 'border-amber-400/70',
        badgeText: 'text-amber-300',
        headerLabel: 'SẮP HẾT HẠN TRẢ XE',
        strokeGradientId: 'warningGrad',
        glowColor: 'rgba(245, 158, 11, 0.4)'
      };
    }
    return {
      badgeBg: 'bg-[#521312]/90',
      badgeBorder: 'border-[#D4AF37]/50',
      badgeText: 'text-[#F4E8C1]',
      headerLabel: 'THỜI GIAN CÒN LẠI',
      strokeGradientId: 'goldGrad',
      glowColor: 'rgba(212, 175, 55, 0.35)'
    };
  }, [isCompleted, isOverdue, isEndingSoon]);

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      
      {/* =========================================================================
          LỚP 1: OUTER AMBIENT GLOW & HOVER CONTAINER (BURGUNDY & GOLD)
          ========================================================================= */}
      <div
        className="dial-3d-hover relative rounded-full p-2.5 sm:p-3.5 transition-all duration-500 select-none cursor-default"
        style={{
          background: 'radial-gradient(circle at 50% 45%, #521312 0%, #3D0D0E 45%, #240607 85%, #150304 100%)',
          boxShadow: `0 24px 60px -12px rgba(0, 0, 0, 0.85), 0 0 45px ${statusColorConfig.glowColor}, inset 0 0 35px rgba(212, 175, 55, 0.15)`
        }}
      >
        {/* Ambient Gold Rotating Sweep Ring (Hiệu ứng A) */}
        <div className="absolute inset-0 rounded-full pointer-events-none overflow-hidden">
          <div
            className="w-full h-full rounded-full opacity-25 gold-sweep-anim"
            style={{
              background: 'conic-gradient(from 0deg, transparent 0%, rgba(212, 175, 55, 0.35) 45%, rgba(244, 232, 193, 0.8) 50%, transparent 60%)'
            }}
          />
        </div>

        {/* Outer Metallic Bezel Ring */}
        <div className="relative rounded-full p-[3px] bg-gradient-to-b from-[#F4E8C1] via-[#D4AF37] to-[#6A1B1A] shadow-inner">
          
          {/* Main Dial Canvas */}
          <div
            className="relative w-[320px] sm:w-[380px] md:w-[440px] aspect-square rounded-full overflow-hidden flex flex-col items-center justify-between"
            style={{
              background: 'radial-gradient(circle at 50% 40%, #380C0D 0%, #290708 60%, #170404 100%)',
              boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.85), inset 0 0 20px rgba(212,175,55,0.12)'
            }}
          >
            {/* SVG Layer: Ticks + Progress + Head Glowing Dot */}
            <svg
              viewBox={`0 0 ${dialSize} ${dialSize}`}
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
            >
              <defs>
                {/* Metallic Gold Gradient for Progress Ring */}
                <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF4C2" />
                  <stop offset="25%" stopColor="#D4AF37" />
                  <stop offset="65%" stopColor="#C5A059" />
                  <stop offset="100%" stopColor="#8C6818" />
                </linearGradient>

                {/* Warning Amber Gradient */}
                <linearGradient id="warningGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FEF08A" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#B45309" />
                </linearGradient>

                {/* Overdue Crimson Gradient */}
                <linearGradient id="overdueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FCA5A5" />
                  <stop offset="50%" stopColor="#EF4444" />
                  <stop offset="100%" stopColor="#991B1B" />
                </linearGradient>

                {/* Soft Gold Glow Filter */}
                <filter id="goldGlowFilter" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* =========================================================================
                  LỚP 2: CIRCULAR TICK RING (60 TICKS WITH SPEEDOMETER ILLUMINATION)
                  ========================================================================= */}
              <g className="dial-ticks">
                {ticks.map((t) => {
                  const strokeColor = t.isMajor
                    ? t.illuminationIntensity > 0
                      ? '#FFFFFF'
                      : '#F4E8C1'
                    : t.illuminationIntensity > 0
                    ? '#F4E8C1'
                    : '#C5A059';
                  
                  const strokeWidth = t.isMajor
                    ? t.illuminationIntensity > 0 ? 3 : 2.4
                    : t.illuminationIntensity > 0 ? 1.8 : 1.2;

                  const opacity = t.isMajor
                    ? 0.75 + t.illuminationIntensity * 0.25
                    : 0.25 + t.illuminationIntensity * 0.55;

                  return (
                    <line
                      key={t.id}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      opacity={opacity}
                      className="transition-opacity duration-300"
                    />
                  );
                })}
              </g>

              {/* Decorative inner hairline golden ring */}
              <circle
                cx={center}
                cy={center}
                r={progressRadius + 14}
                fill="none"
                stroke="#D4AF37"
                strokeWidth="0.8"
                strokeDasharray="3 4"
                opacity="0.3"
              />

              {/* =========================================================================
                  LỚP 3: PROGRESS RING (DEEP BURGUNDY TRACK & METALLIC GOLD STROKE)
                  ========================================================================= */}
              {/* Background Track */}
              <circle
                cx={center}
                cy={center}
                r={progressRadius}
                fill="none"
                stroke="#2A0708"
                strokeWidth="10"
              />
              <circle
                cx={center}
                cy={center}
                r={progressRadius}
                fill="none"
                stroke="#521312"
                strokeWidth="6"
                opacity="0.5"
              />

              {/* Active Real-Time Progress Arc */}
              <circle
                cx={center}
                cy={center}
                r={progressRadius}
                fill="none"
                stroke={`url(#${statusColorConfig.strokeGradientId})`}
                strokeWidth="9"
                strokeDasharray={progressCircumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform={`rotate(-90 ${center} ${center})`}
                filter="url(#goldGlowFilter)"
                className="transition-all duration-1000 ease-linear"
              />

              {/* Leading Tip Gold Glowing Cap Dot */}
              {!isCompleted && percentRemaining > 0 && percentRemaining < 100 && (
                <g filter="url(#goldGlowFilter)">
                  <circle
                    cx={tipX}
                    cy={tipY}
                    r="6.5"
                    fill="#FFFEE8"
                    stroke="#D4AF37"
                    strokeWidth="2"
                  />
                  <circle
                    cx={tipX}
                    cy={tipY}
                    r="2.5"
                    fill="#521312"
                  />
                </g>
              )}
            </svg>

            {/* =========================================================================
                LỚP 4: INNER GLASS CIRCLE & SUBTLE RADIAL GLOW
                ========================================================================= */}
            <div className="absolute inset-[36px] rounded-full pointer-events-none bg-gradient-to-b from-white/[0.03] to-transparent backdrop-blur-[1px] border border-[#D4AF37]/20 shadow-inner" />

            {/* =========================================================================
                LỚP 5: TIME DISPLAY SYSTEM (TOP-CENTER)
                ========================================================================= */}
            <div className="relative z-20 pt-7 sm:pt-8 flex flex-col items-center text-center px-4">
              
              {/* Status Header Pill */}
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-bold tracking-wider uppercase mb-1.5 shadow-sm ${statusColorConfig.badgeBg} ${statusColorConfig.badgeBorder} ${statusColorConfig.badgeText}`}
              >
                {isOverdue ? (
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0 animate-bounce" />
                ) : isEndingSoon ? (
                  <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                )}
                <span>{statusColorConfig.headerLabel}</span>
              </div>

              {/* Large Digital Clock (Tabular Numbers) */}
              <div className="text-3xl sm:text-4xl md:text-5xl font-mono font-extrabold tracking-wider text-[#FFFDF9] tabular-nums drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] flex items-center justify-center">
                {isOverdue && <span className="text-red-400 mr-1 text-2xl sm:text-3xl">+</span>}
                <span>{formattedDigital}</span>
              </div>

              {/* Three Time Element Boxes: GIỜ | PHÚT | GIÂY */}
              <div className="flex items-center justify-center gap-2 sm:gap-3 mt-2 sm:mt-2.5">
                {/* GIỜ */}
                <div className="w-14 sm:w-16 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl bg-[#521312]/90 border border-[#D4AF37]/40 flex flex-col items-center justify-center shadow-md">
                  <span className="font-mono text-xs sm:text-sm font-bold text-white tabular-nums">
                    {pad(hours)}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold text-[#F4E8C1] tracking-wider uppercase">
                    GIỜ
                  </span>
                </div>

                {/* Separator Colon */}
                <span className="text-[#D4AF37] font-bold text-sm">:</span>

                {/* PHÚT */}
                <div className="w-14 sm:w-16 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl bg-[#521312]/90 border border-[#D4AF37]/40 flex flex-col items-center justify-center shadow-md">
                  <span className="font-mono text-xs sm:text-sm font-bold text-white tabular-nums">
                    {pad(minutes)}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold text-[#F4E8C1] tracking-wider uppercase">
                    PHÚT
                  </span>
                </div>

                {/* Separator Colon */}
                <span className="text-[#D4AF37] font-bold text-sm">:</span>

                {/* GIÂY */}
                <div className="w-14 sm:w-16 py-1 sm:py-1.5 rounded-xl sm:rounded-2xl bg-[#521312]/90 border border-[#D4AF37]/40 flex flex-col items-center justify-center shadow-md">
                  <span className="font-mono text-xs sm:text-sm font-bold text-white tabular-nums">
                    {pad(seconds)}
                  </span>
                  <span className="text-[9px] sm:text-[10px] font-semibold text-[#F4E8C1] tracking-wider uppercase">
                    GIÂY
                  </span>
                </div>
              </div>
            </div>

            {/* =========================================================================
                LỚP 6: 3D MOTORCYCLE IN CENTER (FLOATING MOTORCYCLE ANIMATION)
                ========================================================================= */}
            <div className="relative z-20 w-full px-5 pb-5 sm:pb-6 flex flex-col items-center justify-center">
              <MotorcycleVisual3D
                vehicleName={booking.vehicleName}
                category={booking.category}
                plateNumber={vehicle?.plateNumber}
                colorHex={vehicle?.colorHex}
                isFloating={!isCompleted}
                className="w-full max-w-[280px] sm:max-w-[320px] md:max-w-[350px]"
              />

              {/* Bottom Subtle Brand Arc */}
              <div className="mt-1 flex items-center justify-center gap-1.5 text-[10px] font-serif text-[#D4AF37]/80 uppercase tracking-widest">
                <span>✦ HOÀNG ANH VŨNG TÀU ✦</span>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>
  );
};
