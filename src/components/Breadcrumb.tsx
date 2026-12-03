import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { ActiveTab } from '../types/rental';

interface BreadcrumbItem {
  label: string;
  tab?: ActiveTab;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (tab: ActiveTab) => void;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, onNavigate }) => {
  return (
    <nav className="flex items-center space-x-2 text-xs text-white/80 py-2 overflow-x-auto whitespace-nowrap" aria-label="Breadcrumb">
      <button
        onClick={() => onNavigate('home')}
        className="flex items-center gap-1 hover:text-[#D4AF37] transition-colors cursor-pointer text-white/70"
      >
        <Home className="w-3.5 h-3.5 text-[#D4AF37]" />
        <span>Trang chủ</span>
      </button>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={idx}>
            <ChevronRight className="w-3.5 h-3.5 text-[#D4AF37]/60 shrink-0" />
            {isLast || !item.tab ? (
              <span className="font-semibold text-[#F4E8C1] truncate max-w-xs">{item.label}</span>
            ) : (
              <button
                onClick={() => item.tab && onNavigate(item.tab)}
                className="hover:text-[#D4AF37] transition-colors cursor-pointer text-white/80"
              >
                {item.label}
              </button>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
