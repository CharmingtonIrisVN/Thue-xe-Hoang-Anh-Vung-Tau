import React from 'react';
import { VehicleCategory } from '../types/rental';

interface VehicleVisualProps {
  category: VehicleCategory;
  name: string;
  badge?: string;
  plateNumber?: string;
  className?: string;
}

export const VehicleVisual: React.FC<VehicleVisualProps> = ({
  category,
  name,
  badge,
  plateNumber,
  className = ''
}) => {
  const isSpeaker = category === 'speaker';
  const isElectric = category === 'electric_bike';

  return (
    <div
      className={`relative w-full aspect-[4/3] rounded-t-[17px] overflow-hidden flex items-center justify-center select-none ${className}`}
      style={{
        background: isSpeaker
          ? 'linear-gradient(145deg, #1f1010 0%, #3a0d0d 60%, #170707 100%)'
          : isElectric
          ? 'linear-gradient(145deg, #0e1e19 0%, #1b382d 60%, #0a1411 100%)'
          : 'linear-gradient(145deg, #420f0e 0%, #6A1B1A 50%, #290807 100%)'
      }}
    >
      {/* Background ambient luxury rays */}
      <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_40%,#D4AF37_0%,transparent_70%)]" />

      {/* Decorative luxury hairline pattern */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D4AF37 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      {/* Plate Badge if available */}
      {plateNumber && (
        <div className="absolute top-3 left-3 z-10 px-2.5 py-0.5 rounded bg-black/60 backdrop-blur-md border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-mono tracking-wider">
          {plateNumber}
        </div>
      )}

      {/* Luxury Promo Tag */}
      {badge && (
        <div className="absolute top-3 right-3 z-10 px-3 py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-[#420f0e] text-[11px] font-bold tracking-tight shadow-md">
          {badge}
        </div>
      )}

      {/* Main Illustration Render */}
      <div className="relative z-10 w-4/5 h-4/5 flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105">
        {isSpeaker ? (
          // Loa kéo karaoke cao cấp
          <svg viewBox="0 0 200 200" className="w-full h-full max-h-44 drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]">
            <defs>
              <linearGradient id="speakerCabinet" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4A1E1E" />
                <stop offset="50%" stopColor="#2A1010" />
                <stop offset="100%" stopColor="#150606" />
              </linearGradient>
              <linearGradient id="goldGrille" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F4E8C1" />
                <stop offset="40%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#8C6D1F" />
              </linearGradient>
            </defs>
            {/* Speaker body cabinet */}
            <rect x="50" y="30" width="100" height="145" rx="10" fill="url(#speakerCabinet)" stroke="#D4AF37" strokeWidth="2.5" />
            {/* Top handle bar */}
            <rect x="75" y="18" width="50" height="12" rx="4" fill="#D4AF37" opacity="0.9" />
            <rect x="80" y="22" width="40" height="4" rx="2" fill="#150606" />
            {/* Wheels */}
            <circle cx="62" cy="177" r="7" fill="#111" stroke="#D4AF37" strokeWidth="1.5" />
            <circle cx="138" cy="177" r="7" fill="#111" stroke="#D4AF37" strokeWidth="1.5" />
            {/* Subwoofer Bass Grille */}
            <circle cx="100" cy="120" r="38" fill="#180b0b" stroke="url(#goldGrille)" strokeWidth="3" />
            <circle cx="100" cy="120" r="26" fill="#0d0404" stroke="#D4AF37" strokeWidth="1.5" />
            <circle cx="100" cy="120" r="10" fill="#D4AF37" />
            {/* Horn Tweeter Treble */}
            <rect x="68" y="44" width="64" height="26" rx="6" fill="#180b0b" stroke="url(#goldGrille)" strokeWidth="1.5" />
            <circle cx="85" cy="57" r="7" fill="#D4AF37" />
            <circle cx="115" cy="57" r="7" fill="#D4AF37" />
            {/* Gold Wireless Microphones on side */}
            <g transform="translate(155, 35) rotate(15)">
              <rect x="0" y="15" width="8" height="50" rx="3" fill="#D4AF37" />
              <circle cx="4" cy="10" r="7" fill="url(#goldGrille)" stroke="#8C6D1F" strokeWidth="1" />
              <rect x="2" y="35" width="4" height="6" fill="#111" />
            </g>
            <g transform="translate(35, 45) rotate(-15)">
              <rect x="0" y="15" width="8" height="50" rx="3" fill="#D4AF37" />
              <circle cx="4" cy="10" r="7" fill="url(#goldGrille)" stroke="#8C6D1F" strokeWidth="1" />
              <rect x="2" y="35" width="4" height="6" fill="#111" />
            </g>
          </svg>
        ) : isElectric ? (
          // Xe đạp điện / Xe máy điện Eco Smart
          <svg viewBox="0 0 240 160" className="w-full h-full max-h-44 drop-shadow-[0_12px_24px_rgba(0,0,0,0.4)]">
            <defs>
              <linearGradient id="electricBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1B4D3E" />
                <stop offset="50%" stopColor="#2E7D63" />
                <stop offset="100%" stopColor="#143B2F" />
              </linearGradient>
            </defs>
            {/* Front and rear wheels */}
            <circle cx="55" cy="115" r="28" fill="#1c1c1c" stroke="#D4AF37" strokeWidth="2.5" />
            <circle cx="55" cy="115" r="16" fill="#333" stroke="#bbb" strokeWidth="1.5" />
            <circle cx="185" cy="115" r="28" fill="#1c1c1c" stroke="#D4AF37" strokeWidth="2.5" />
            <circle cx="185" cy="115" r="16" fill="#333" stroke="#bbb" strokeWidth="1.5" />
            {/* Electric Chassis & Battery Hub */}
            <path d="M 60 115 L 100 115 L 130 90 L 165 90 L 180 115" fill="none" stroke="#222" strokeWidth="6" strokeLinecap="round" />
            {/* Body Fairing */}
            <path d="M 90 115 L 140 115 L 165 75 L 140 65 L 105 70 Z" fill="url(#electricBody)" stroke="#D4AF37" strokeWidth="1.5" />
            {/* Seat */}
            <path d="M 100 68 Q 130 63 155 68 Q 145 74 100 72 Z" fill="#111" stroke="#D4AF37" strokeWidth="1" />
            {/* Front Fork & Headlight LED */}
            <path d="M 55 115 L 80 50 L 95 48" fill="none" stroke="#D4AF37" strokeWidth="4" strokeLinecap="round" />
            <circle cx="82" cy="46" r="6" fill="#FFF" stroke="#D4AF37" strokeWidth="1.5" />
            {/* Handlebar */}
            <path d="M 85 45 L 95 40" fill="none" stroke="#111" strokeWidth="3" strokeLinecap="round" />
            {/* Battery Electric Lightning Badge */}
            <path d="M 125 82 L 120 92 L 126 92 L 122 102 L 132 90 L 126 90 Z" fill="#D4AF37" />
          </svg>
        ) : (
          // Xe máy tay ga / Xe số cao cấp Vũng Tàu
          <svg viewBox="0 0 240 160" className="w-full h-full max-h-44 drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]">
            <defs>
              <linearGradient id="motoBody" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7E1F1E" />
                <stop offset="40%" stopColor="#A52A28" />
                <stop offset="80%" stopColor="#6A1B1A" />
                <stop offset="100%" stopColor="#4A100F" />
              </linearGradient>
              <linearGradient id="goldAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F4E8C1" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#99771B" />
              </linearGradient>
            </defs>
            {/* Wheels & Gold Rims */}
            <circle cx="50" cy="115" r="28" fill="#181818" stroke="#333" strokeWidth="3" />
            <circle cx="50" cy="115" r="18" fill="#242424" stroke="url(#goldAccent)" strokeWidth="2.5" />
            <circle cx="50" cy="115" r="6" fill="#D4AF37" />

            <circle cx="190" cy="115" r="28" fill="#181818" stroke="#333" strokeWidth="3" />
            <circle cx="190" cy="115" r="18" fill="#242424" stroke="url(#goldAccent)" strokeWidth="2.5" />
            <circle cx="190" cy="115" r="6" fill="#D4AF37" />

            {/* Exhaust Pipe with Chrome Heat Shield */}
            <path d="M 125 125 L 165 122 L 185 118" fill="none" stroke="#222" strokeWidth="7" strokeLinecap="round" />
            <path d="M 140 123 L 175 120" fill="none" stroke="url(#goldAccent)" strokeWidth="3" strokeLinecap="round" />

            {/* Rear Frame & Elegant Bodywork */}
            <path
              d="M 60 115 Q 85 85 110 85 L 155 78 Q 185 75 190 100 L 150 115 Z"
              fill="url(#motoBody)"
              stroke="#D4AF37"
              strokeWidth="1.2"
            />

            {/* Luxurious Leather Seat */}
            <path
              d="M 95 72 Q 135 62 165 72 Q 155 80 95 78 Z"
              fill="#221B1B"
              stroke="#D4AF37"
              strokeWidth="1"
            />
            {/* Contrast Stitching Line */}
            <path d="M 105 74 Q 135 67 155 74" fill="none" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="2,2" />

            {/* Front Shield & Aerodynamic Cowl */}
            <path
              d="M 50 115 L 75 52 Q 85 45 95 48 L 85 75 Q 75 90 70 115 Z"
              fill="url(#motoBody)"
              stroke="#D4AF37"
              strokeWidth="1.5"
            />

            {/* Front LED Headlamp Diamond Beam */}
            <polygon points="76,46 88,48 83,56 73,53" fill="#FFFEE0" stroke="url(#goldAccent)" strokeWidth="1.2" />

            {/* Chrome Handlebar & Mirrors */}
            <path d="M 85 46 L 95 38" fill="none" stroke="#D4AF37" strokeWidth="3" strokeLinecap="round" />
            <circle cx="95" cy="34" r="3.5" fill="#333" stroke="#D4AF37" strokeWidth="1" />

            {/* Gold Royal Crest Emblem */}
            <circle cx="83" cy="65" r="5" fill="url(#goldAccent)" />
            <path d="M 81 65 L 83 62 L 85 65 L 84 67 L 82 67 Z" fill="#6A1B1A" />
          </svg>
        )}
      </div>

      {/* Bottom ambient reflection */}
      <div className="absolute bottom-0 inset-x-0 h-10 bg-gradient-to-t from-[#6A1B1A]/80 to-transparent pointer-events-none flex items-end justify-center pb-2">
        <span className="text-[12px] font-medium text-[#FAF8F5]/80 tracking-wider uppercase font-serif drop-shadow">
          HOÀNG ANH VŨNG TÀU
        </span>
      </div>
    </div>
  );
};
