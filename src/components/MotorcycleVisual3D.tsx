import React from 'react';
import { VehicleCategory } from '../types/rental';

interface MotorcycleVisual3DProps {
  vehicleName: string;
  category?: VehicleCategory;
  plateNumber?: string;
  colorHex?: string;
  isFloating?: boolean;
  className?: string;
}

export const MotorcycleVisual3D: React.FC<MotorcycleVisual3DProps> = ({
  vehicleName,
  category = 'motorbike',
  plateNumber,
  colorHex = '#6A1B1A',
  isFloating = true,
  className = ''
}) => {
  const nameLower = vehicleName.toLowerCase();
  const isSpeaker = category === 'speaker' || nameLower.includes('loa');
  const isElectric = category === 'electric_bike' || nameLower.includes('điện') || nameLower.includes('klara') || nameLower.includes('yadea');
  const isAirBlade = nameLower.includes('air blade') || nameLower.includes('airblade');
  const isShMode = nameLower.includes('sh mode') || nameLower.includes('sh');
  const isVision = nameLower.includes('vision');
  const isLead = nameLower.includes('lead');
  const isWave = nameLower.includes('wave');
  const isFuture = nameLower.includes('future');

  return (
    <div className={`relative flex flex-col items-center justify-center select-none pointer-events-none ${className}`}>
      {/* 3D Floating Vehicle Body */}
      <div
        className={`relative z-10 w-full flex items-center justify-center transition-transform duration-500 ${
          isFloating ? 'floating-moto' : ''
        }`}
      >
        {isSpeaker ? (
          /* High-end Karaoke Party Trolley Speaker */
          <svg
            viewBox="0 0 260 210"
            className="w-full max-h-[175px] drop-shadow-[0_16px_28px_rgba(0,0,0,0.65)]"
            aria-label="Loa kéo Nanomax Pro 850W"
          >
            <defs>
              <linearGradient id="speakerWoodGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#4A1818" />
                <stop offset="50%" stopColor="#280C0D" />
                <stop offset="100%" stopColor="#120505" />
              </linearGradient>
              <linearGradient id="goldGrilleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2B8" />
                <stop offset="30%" stopColor="#D4AF37" />
                <stop offset="80%" stopColor="#8C6818" />
                <stop offset="100%" stopColor="#4F3809" />
              </linearGradient>
              <radialGradient id="speakerGoldShine" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor="#FFECA8" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Telescopic Gold Handle */}
            <path d="M 105 15 L 105 38 M 155 15 L 155 38" stroke="url(#goldGrilleGrad)" strokeWidth="4" strokeLinecap="round" />
            <rect x="98" y="10" width="64" height="10" rx="4" fill="url(#goldGrilleGrad)" />

            {/* Main Cabinet Box */}
            <rect x="70" y="35" width="120" height="150" rx="14" fill="url(#speakerWoodGrad)" stroke="url(#goldGrilleGrad)" strokeWidth="2.5" />
            <rect x="75" y="40" width="110" height="140" rx="10" fill="none" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.5" />

            {/* Corner Metal Protectors */}
            <path d="M 70 50 L 70 35 L 85 35" fill="none" stroke="url(#goldGrilleGrad)" strokeWidth="3.5" />
            <path d="M 175 35 L 190 35 L 190 50" fill="none" stroke="url(#goldGrilleGrad)" strokeWidth="3.5" />
            <path d="M 70 170 L 70 185 L 85 185" fill="none" stroke="url(#goldGrilleGrad)" strokeWidth="3.5" />
            <path d="M 175 185 L 190 185 L 190 170" fill="none" stroke="url(#goldGrilleGrad)" strokeWidth="3.5" />

            {/* Wheels */}
            <circle cx="85" cy="190" r="7.5" fill="#1A1A1A" stroke="url(#goldGrilleGrad)" strokeWidth="2" />
            <circle cx="175" cy="190" r="7.5" fill="#1A1A1A" stroke="url(#goldGrilleGrad)" strokeWidth="2" />

            {/* Treble Horn Tweeter */}
            <rect x="88" y="50" width="84" height="28" rx="8" fill="#150707" stroke="url(#goldGrilleGrad)" strokeWidth="1.5" />
            <circle cx="110" cy="64" r="9" fill="#250909" stroke="#D4AF37" strokeWidth="1.2" />
            <circle cx="150" cy="64" r="9" fill="#250909" stroke="#D4AF37" strokeWidth="1.2" />
            <circle cx="110" cy="64" r="4" fill="#FFECA8" />
            <circle cx="150" cy="64" r="4" fill="#FFECA8" />

            {/* Bass Subwoofer Grille */}
            <circle cx="130" cy="128" r="42" fill="#180708" stroke="url(#goldGrilleGrad)" strokeWidth="3.5" />
            <circle cx="130" cy="128" r="42" fill="url(#speakerGoldShine)" />
            <circle cx="130" cy="128" r="30" fill="#290B0C" stroke="#D4AF37" strokeWidth="1.5" />
            <circle cx="130" cy="128" r="16" fill="url(#goldGrilleGrad)" />
            <circle cx="130" cy="128" r="8" fill="#521312" />

            {/* Gold Wireless Microphones */}
            <g transform="translate(198, 48) rotate(16)">
              <rect x="0" y="16" width="9" height="52" rx="4" fill="url(#goldGrilleGrad)" />
              <circle cx="4.5" cy="10" r="8" fill="#FFECA8" stroke="#8C6818" strokeWidth="1.5" />
              <rect x="2" y="38" width="5" height="7" rx="1.5" fill="#1A1A1A" />
            </g>
            <g transform="translate(52, 60) rotate(-16)">
              <rect x="0" y="16" width="9" height="52" rx="4" fill="url(#goldGrilleGrad)" />
              <circle cx="4.5" cy="10" r="8" fill="#FFECA8" stroke="#8C6818" strokeWidth="1.5" />
              <rect x="2" y="38" width="5" height="7" rx="1.5" fill="#1A1A1A" />
            </g>

            {/* Brand Logo plate */}
            <rect x="105" y="86" width="50" height="9" rx="2" fill="#200606" stroke="#D4AF37" strokeWidth="1" />
            <text x="130" y="93" fill="#FFECA8" fontSize="6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              HOÀNG ANH PRO
            </text>
          </svg>
        ) : isElectric ? (
          /* High-Tech Electric Scooter (VinFast Klara S / Yadea G5) */
          <svg
            viewBox="0 0 320 200"
            className="w-full max-h-[175px] drop-shadow-[0_18px_32px_rgba(0,0,0,0.6)]"
            aria-label="Xe điện VinFast Klara S / Yadea G5"
          >
            <defs>
              <linearGradient id="electricBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1B4D3E" />
                <stop offset="35%" stopColor="#2E7D63" />
                <stop offset="70%" stopColor="#1B4D3E" />
                <stop offset="100%" stopColor="#0F2D24" />
              </linearGradient>
              <linearGradient id="goldRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF2B8" />
                <stop offset="50%" stopColor="#D4AF37" />
                <stop offset="100%" stopColor="#8C6818" />
              </linearGradient>
              <linearGradient id="seatLeather" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2D2118" />
                <stop offset="60%" stopColor="#1C140E" />
                <stop offset="100%" stopColor="#0F0A07" />
              </linearGradient>
            </defs>

            {/* Rear Wheel & Electric Hub Motor */}
            <g transform="translate(68, 142)">
              <circle cx="0" cy="0" r="34" fill="#161616" stroke="#2D2D2D" strokeWidth="4" />
              <circle cx="0" cy="0" r="23" fill="#1F1F1F" stroke="url(#goldRimGrad)" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="14" fill="#0E231C" stroke="#2E7D63" strokeWidth="2" />
              <circle cx="0" cy="0" r="6" fill="#D4AF37" />
              {/* Spoke pattern */}
              <line x1="-20" y1="0" x2="20" y2="0" stroke="url(#goldRimGrad)" strokeWidth="1.5" />
              <line x1="0" y1="-20" x2="0" y2="20" stroke="url(#goldRimGrad)" strokeWidth="1.5" />
            </g>

            {/* Front Wheel */}
            <g transform="translate(248, 142)">
              <circle cx="0" cy="0" r="34" fill="#161616" stroke="#2D2D2D" strokeWidth="4" />
              <circle cx="0" cy="0" r="23" fill="#1F1F1F" stroke="url(#goldRimGrad)" strokeWidth="2.5" />
              <circle cx="0" cy="0" r="12" fill="#2A2A2A" stroke="url(#goldRimGrad)" strokeWidth="2" />
              <circle cx="0" cy="0" r="6" fill="#D4AF37" />
              <line x1="-20" y1="0" x2="20" y2="0" stroke="url(#goldRimGrad)" strokeWidth="1.5" />
              <line x1="0" y1="-20" x2="0" y2="20" stroke="url(#goldRimGrad)" strokeWidth="1.5" />
            </g>

            {/* Front Telescopic Fork */}
            <line x1="248" y1="142" x2="218" y2="65" stroke="url(#goldRimGrad)" strokeWidth="5.5" strokeLinecap="round" />
            <line x1="245" y1="142" x2="228" y2="92" stroke="#1F1F1F" strokeWidth="8" strokeLinecap="round" />

            {/* Lower Chassis & Battery Bay */}
            <path d="M 75 142 L 140 142 L 195 125 L 220 95 L 205 95 L 145 132 L 85 132 Z" fill="#131B18" stroke="#D4AF37" strokeWidth="1" />

            {/* Modern Electric Scooter Bodywork */}
            <path
              d="M 60 138 C 65 110 85 92 115 90 L 175 88 C 185 88 195 105 190 125 L 155 132 L 80 135 Z"
              fill="url(#electricBodyGrad)"
              stroke="url(#goldRimGrad)"
              strokeWidth="1.5"
            />

            {/* Aerodynamic Front Cowl */}
            <path
              d="M 220 62 C 228 55 240 58 245 70 C 248 85 240 115 220 128 L 205 125 C 218 105 222 85 215 72 Z"
              fill="url(#electricBodyGrad)"
              stroke="url(#goldRimGrad)"
              strokeWidth="1.5"
            />

            {/* Diamond Cut LED Headlight */}
            <polygon points="238,68 248,78 242,88 232,82" fill="#E8F9FF" stroke="url(#goldRimGrad)" strokeWidth="1.5" />

            {/* Premium Stitching Seat */}
            <path
              d="M 100 88 C 130 82 165 82 195 86 C 185 96 110 98 100 88 Z"
              fill="url(#seatLeather)"
              stroke="url(#goldRimGrad)"
              strokeWidth="1.2"
            />

            {/* Handlebar & Digital Display Cockpit */}
            <path d="M 218 65 L 210 52 L 200 50" fill="none" stroke="url(#goldRimGrad)" strokeWidth="3.5" strokeLinecap="round" />
            <rect x="202" y="46" width="12" height="7" rx="1.5" fill="#101010" stroke="#00FFCC" strokeWidth="1" />
            <circle cx="198" cy="48" r="4.5" fill="#1A1A1A" stroke="url(#goldRimGrad)" strokeWidth="1" />

            {/* Battery ECO Badge */}
            <g transform="translate(142, 106)">
              <circle cx="8" cy="8" r="9" fill="#102E24" stroke="url(#goldRimGrad)" strokeWidth="1.2" />
              <path d="M 7 3 L 5 9 L 9 9 L 7 14 L 12 7 L 8 7 Z" fill="#FFECA8" />
            </g>
          </svg>
        ) : (
          /* Honda Air Blade 160cc / Honda SH Mode / Lead / Vision / Wave / Future */
          <svg
            viewBox="0 0 340 210"
            className="w-full max-h-[180px] drop-shadow-[0_20px_35px_rgba(0,0,0,0.7)]"
            aria-label={vehicleName}
          >
            <defs>
              {/* Premium Metallic Burgundy Gradient */}
              <linearGradient id="motoBurgundy" x1="0%" y1="0%" x2="100%" y2="20%">
                <stop offset="0%" stopColor={isAirBlade ? '#202020' : isVision ? '#F4EDE2' : isLead ? '#4A1213' : '#721919'} />
                <stop offset="35%" stopColor={isAirBlade ? '#3D3D3D' : isVision ? '#FFFFFF' : isLead ? '#8B2323' : '#9B2625'} />
                <stop offset="70%" stopColor={isAirBlade ? '#1C1C1C' : isVision ? '#E5D8C5' : isLead ? '#571314' : '#6A1B1A'} />
                <stop offset="100%" stopColor={isAirBlade ? '#111111' : isVision ? '#BDB1A0' : isLead ? '#330B0C' : '#3D0D0E'} />
              </linearGradient>

              {/* Metallic Champagne Gold Gradient */}
              <linearGradient id="motoGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF4C2" />
                <stop offset="30%" stopColor="#D4AF37" />
                <stop offset="70%" stopColor="#C5A059" />
                <stop offset="100%" stopColor="#7E5F12" />
              </linearGradient>

              {/* Chrome Engine / Metal */}
              <linearGradient id="chromeMetal" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E0E0E0" />
                <stop offset="50%" stopColor="#A0A0A0" />
                <stop offset="100%" stopColor="#555555" />
              </linearGradient>

              {/* Seat Leather Luxury */}
              <linearGradient id="luxurySeat" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#2D1A16" />
                <stop offset="60%" stopColor="#1E100D" />
                <stop offset="100%" stopColor="#110705" />
              </linearGradient>

              {/* Headlight Beam */}
              <radialGradient id="ledGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFEE8" stopOpacity="0.95" />
                <stop offset="80%" stopColor="#FFEAA7" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#FFEAA7" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Rear Wheel (Gold Cast Rim + Disc Brake) */}
            <g transform="translate(70, 148)">
              {/* Tire rubber */}
              <circle cx="0" cy="0" r="36" fill="#141414" stroke="#252525" strokeWidth="4.5" />
              {/* Gold alloy rim */}
              <circle cx="0" cy="0" r="25" fill="#1E1E1E" stroke="url(#motoGoldRim)" strokeWidth="3" />
              {/* Brake disc perforated */}
              <circle cx="0" cy="0" r="16" fill="url(#chromeMetal)" stroke="#333" strokeWidth="1" />
              <circle cx="0" cy="0" r="8" fill="#111" stroke="url(#motoGoldRim)" strokeWidth="2" />
              {/* 5-spoke sporty star */}
              <path d="M 0 -24 L 0 24 M -24 0 L 24 0 M -17 -17 L 17 17 M -17 17 L 17 -17" stroke="url(#motoGoldRim)" strokeWidth="2.5" />
            </g>

            {/* Front Wheel */}
            <g transform="translate(262, 148)">
              {/* Tire */}
              <circle cx="0" cy="0" r="36" fill="#141414" stroke="#252525" strokeWidth="4.5" />
              {/* Gold rim */}
              <circle cx="0" cy="0" r="25" fill="#1E1E1E" stroke="url(#motoGoldRim)" strokeWidth="3" />
              {/* Large ABS disc brake */}
              <circle cx="0" cy="0" r="17" fill="url(#chromeMetal)" stroke="#333" strokeWidth="1" />
              <circle cx="0" cy="0" r="8" fill="#111" stroke="url(#motoGoldRim)" strokeWidth="2" />
              <path d="M 0 -24 L 0 24 M -24 0 L 24 0 M -17 -17 L 17 17 M -17 17 L 17 -17" stroke="url(#motoGoldRim)" strokeWidth="2.5" />
            </g>

            {/* Exhaust Muffler with Gold Heat Shield */}
            <path d="M 125 162 L 185 156 L 210 148 L 195 142 L 135 148 Z" fill="#1C1C1C" stroke="#333" strokeWidth="1.5" />
            <path d="M 145 158 L 198 152" fill="none" stroke="url(#motoGoldRim)" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="208" cy="148" r="4.5" fill="#0D0D0D" stroke="url(#motoGoldRim)" strokeWidth="1" />

            {/* Rear Suspension Shock Absorbers with Gold Spring */}
            <line x1="88" y1="145" x2="108" y2="108" stroke="#111" strokeWidth="6" strokeLinecap="round" />
            <line x1="88" y1="145" x2="108" y2="108" stroke="url(#motoGoldRim)" strokeWidth="3.5" strokeDasharray="4,3" strokeLinecap="round" />

            {/* Front Hydraulic Telescopic Fork */}
            <line x1="262" y1="148" x2="232" y2="68" stroke="url(#motoGoldRim)" strokeWidth="5" strokeLinecap="round" />
            <line x1="258" y1="148" x2="242" y2="102" stroke="#1F1F1F" strokeWidth="7" strokeLinecap="round" />
            {/* Front Fender mudguard */}
            <path d="M 238 128 C 248 116 270 116 282 128" fill="none" stroke="url(#motoBurgundy)" strokeWidth="6" strokeLinecap="round" />

            {/* Engine Transmission Case & Air Filter */}
            <rect x="95" y="140" width="48" height="20" rx="6" fill="#181818" stroke="url(#motoGoldRim)" strokeWidth="1.2" />
            <text x="119" y="153" fill="url(#motoGoldRim)" fontSize="6" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
              eSP+ 4V
            </text>

            {/* Main Scooter Fairing & Bodywork */}
            <path
              d="M 62 144 C 70 112 95 90 135 88 L 195 86 C 205 86 215 95 210 115 L 180 138 L 140 148 L 82 148 Z"
              fill="url(#motoBurgundy)"
              stroke="url(#motoGoldRim)"
              strokeWidth="1.5"
            />

            {/* Floorboard & Footrest Channel */}
            <path d="M 140 148 L 210 145 L 225 115 L 175 118 Z" fill="#181818" stroke="#333" strokeWidth="1" />
            {/* Chrome footpeg */}
            <rect x="155" y="142" width="14" height="4" rx="2" fill="url(#motoGoldRim)" />

            {/* Front Cowl / Shield (Sporty Sharp Honda Style) */}
            <path
              d="M 235 65 C 245 58 260 62 266 75 C 270 95 258 125 235 138 L 215 132 C 232 110 236 88 228 72 Z"
              fill="url(#motoBurgundy)"
              stroke="url(#motoGoldRim)"
              strokeWidth="1.6"
            />

            {/* High-intensity Dual LED Headlight Assembly */}
            <polygon points="252,72 264,82 256,94 244,88" fill="#FFFBE6" stroke="url(#motoGoldRim)" strokeWidth="1.5" />
            <polygon points="253,74 262,82 255,92 246,87" fill="url(#ledGlow)" />
            {/* Daytime Running Light V-shape LED Strip */}
            <path d="M 248 70 L 260 80 L 246 95" fill="none" stroke="#FFF7CC" strokeWidth="2.5" strokeLinecap="round" />

            {/* Luxury Two-Tone Stitched Seat */}
            <path
              d="M 112 86 C 145 78 185 78 215 84 C 205 96 122 96 112 86 Z"
              fill="url(#luxurySeat)"
              stroke="url(#motoGoldRim)"
              strokeWidth="1.3"
            />
            {/* Saddle contrast stitching */}
            <path d="M 125 86 C 152 82 185 82 205 85" fill="none" stroke="url(#motoGoldRim)" strokeWidth="0.9" strokeDasharray="2,2" />

            {/* Passenger Rear Grab Rail (Mạ Gold) */}
            <path d="M 85 92 Q 105 84 125 86" fill="none" stroke="url(#motoGoldRim)" strokeWidth="3" strokeLinecap="round" />

            {/* Handlebar Cockpit, Throttle & Rearview Mirrors */}
            <path d="M 232 68 L 222 52 L 210 50" fill="none" stroke="url(#motoGoldRim)" strokeWidth="4" strokeLinecap="round" />
            {/* Mirror right */}
            <path d="M 220 50 L 215 36" stroke="url(#motoGoldRim)" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="214" cy="34" r="5" fill="#1C1C1C" stroke="url(#motoGoldRim)" strokeWidth="1.5" />
            {/* Meter visor */}
            <rect x="214" y="46" width="14" height="8" rx="2" fill="#0D0D0D" stroke="url(#motoGoldRim)" strokeWidth="1" />

            {/* Emblem Crest (Hoàng Anh Gold Wing) */}
            <g transform="translate(230, 88)">
              <circle cx="7" cy="7" r="8" fill="url(#motoGoldRim)" />
              <path d="M 4 8 Q 7 3 10 8 Q 7 6 4 8 Z" fill="#521312" />
            </g>

            {/* Air Blade 160 / SH Gold Badge */}
            {isAirBlade ? (
              <text x="155" y="104" fill="url(#motoGoldRim)" fontSize="8" fontWeight="bold" fontFamily="sans-serif" fontStyle="italic">
                AB 160
              </text>
            ) : isShMode ? (
              <text x="155" y="104" fill="url(#motoGoldRim)" fontSize="8" fontWeight="bold" fontFamily="sans-serif" fontStyle="italic">
                SH MODE
              </text>
            ) : isVision ? (
              <text x="155" y="104" fill="url(#motoGoldRim)" fontSize="8" fontWeight="bold" fontFamily="sans-serif" fontStyle="italic">
                VISION
              </text>
            ) : null}
          </svg>
        )}
      </div>

      {/* Synchronized Soft Contact Shadow underneath wheels */}
      <div
        className={`w-[78%] h-3.5 bg-black/60 rounded-[100%] mx-auto filter blur-[3.5px] transition-all duration-500 mt-[-10px] ${
          isFloating ? 'floating-shadow' : ''
        }`}
        style={{
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, rgba(20,5,5,0.45) 55%, transparent 80%)'
        }}
      />

      {/* License Plate Mini Pill Badge */}
      {plateNumber && (
        <div className="mt-1 px-3 py-0.5 rounded-full bg-[#3D0A0B]/90 border border-[#D4AF37]/50 shadow-md backdrop-blur-sm flex items-center gap-1.5 z-20">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-mono text-[10px] font-bold text-[#F4E8C1] tracking-wider uppercase">
            {plateNumber}
          </span>
        </div>
      )}
    </div>
  );
};
