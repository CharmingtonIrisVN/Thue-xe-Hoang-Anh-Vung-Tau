import React from 'react';
import { Breadcrumb } from './Breadcrumb';
import { ActiveTab } from '../types/rental';
import { Sparkles } from 'lucide-react';

interface PageHeaderBannerProps {
  badge?: string;
  title: string;
  highlightText?: string;
  description: string;
  breadcrumbItems: { label: string; tab?: ActiveTab }[];
  onNavigate: (tab: ActiveTab) => void;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
  };
}

export const PageHeaderBanner: React.FC<PageHeaderBannerProps> = ({
  badge,
  title,
  highlightText,
  description,
  breadcrumbItems,
  onNavigate,
  primaryAction
}) => {
  return (
    <section className="relative pt-28 pb-14 md:pt-32 md:pb-16 bg-gradient-to-b from-[#420C0E] via-[#521312] to-[#36090A] text-white border-b border-[#D4AF37]/30 overflow-hidden">
      {/* Golden ambient radial lights */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-72 h-72 bg-[#D4AF37]/5 rounded-full blur-2xl pointer-events-none" />

      {/* Decorative hairline grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#D4AF37 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="mb-4">
          <Breadcrumb items={breadcrumbItems} onNavigate={onNavigate} />
        </div>

        <div className="max-w-3xl space-y-4">
          {badge && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FAF8F5]/10 border border-[#D4AF37]/40 text-[#F6DD86] text-xs font-semibold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{badge}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-white tracking-tight leading-tight">
            {title}{' '}
            {highlightText && (
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059]">
                {highlightText}
              </span>
            )}
          </h1>

          <p className="text-sm sm:text-base text-white/85 leading-relaxed font-light">
            {description}
          </p>

          {primaryAction && (
            <div className="pt-2">
              <button
                onClick={primaryAction.onClick}
                className="golden-shine inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] text-xs sm:text-sm font-serif font-bold uppercase tracking-wider shadow-lg hover:shadow-2xl transition-all cursor-pointer"
              >
                {primaryAction.icon}
                <span>{primaryAction.label}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
