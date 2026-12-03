import React, { useState } from 'react';
import { Calendar, Clock, Sparkles, Search } from 'lucide-react';
import { VehicleCategory } from '../types/rental';

interface SearchBookingBarProps {
  onSearchAndBook: (params: {
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    quantity: number;
    category?: VehicleCategory;
  }) => void;
}

export const SearchBookingBar: React.FC<SearchBookingBarProps> = ({ onSearchAndBook }) => {
  const today = new Date().toISOString().split('T')[0];
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = tomorrowDate.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('18:00');
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState<string>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchAndBook({
      startDate,
      endDate: endDate < startDate ? startDate : endDate,
      startTime,
      endTime,
      quantity,
      category: category === 'all' ? undefined : (category as VehicleCategory)
    });
  };

  return (
    <div className="relative -mt-8 sm:-mt-10 z-20 max-w-6xl mx-auto px-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#521312] via-[#6A1B1A] to-[#450C0B] border-2 border-[#D4AF37] shadow-[0_20px_45px_rgba(74,16,18,0.35)] p-4 sm:p-6 text-white"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-3.5 items-end">
          
          {/* Start Date */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="search-start-date"
              className="text-[11px] font-bold text-[#F4E8C1] uppercase tracking-wider flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Ngày Nhận</span>
            </label>
            <input
              id="search-start-date"
              type="date"
              min={today}
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                if (endDate < e.target.value) {
                  setEndDate(e.target.value);
                }
              }}
              className="w-full h-11 px-2.5 rounded-xl bg-white text-[#2C2C2C] text-xs font-medium border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all cursor-pointer shadow-inner"
              required
            />
          </div>

          {/* Start Time */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="search-start-time"
              className="text-[11px] font-bold text-[#F4E8C1] uppercase tracking-wider flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Giờ Nhận</span>
            </label>
            <input
              id="search-start-time"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full h-11 px-2.5 rounded-xl bg-white text-[#2C2C2C] text-xs font-medium border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all cursor-pointer shadow-inner"
              required
            />
          </div>

          {/* End Date */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="search-end-date"
              className="text-[11px] font-bold text-[#F4E8C1] uppercase tracking-wider flex items-center gap-1"
            >
              <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Ngày Trả</span>
            </label>
            <input
              id="search-end-date"
              type="date"
              min={startDate}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full h-11 px-2.5 rounded-xl bg-white text-[#2C2C2C] text-xs font-medium border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all cursor-pointer shadow-inner"
              required
            />
          </div>

          {/* End Time */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="search-end-time"
              className="text-[11px] font-bold text-[#F4E8C1] uppercase tracking-wider flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Giờ Trả</span>
            </label>
            <input
              id="search-end-time"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full h-11 px-2.5 rounded-xl bg-white text-[#2C2C2C] text-xs font-medium border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all cursor-pointer shadow-inner"
              required
            />
          </div>

          {/* Service Category & Qty */}
          <div className="lg:col-span-2 space-y-1.5">
            <label
              htmlFor="search-service-type"
              className="text-[11px] font-bold text-[#F4E8C1] uppercase tracking-wider flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Loại & SL ({quantity})</span>
            </label>
            <div className="flex gap-1.5">
              <select
                id="search-service-type"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-2 rounded-xl bg-white text-[#2C2C2C] text-xs font-medium border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] transition-all cursor-pointer shadow-inner"
              >
                <option value="all">Tất Cả</option>
                <option value="motorbike">Xe Máy</option>
                <option value="electric_bike">Xe Điện</option>
                <option value="speaker">Loa Kéo</option>
              </select>
              <input
                type="number"
                min={1}
                max={5}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(5, Number(e.target.value) || 1)))}
                className="w-12 h-11 px-1 rounded-xl bg-white text-[#2C2C2C] text-xs font-mono font-bold text-center border border-[#D4AF37]/50 focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
                aria-label="Số lượng"
              />
            </div>
          </div>

          {/* Submit Search Button */}
          <div className="lg:col-span-2">
            <button
              type="submit"
              className="golden-shine w-full h-11 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#450C0B] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl hover:brightness-105 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#450C0B]" />
              <span>TÌM XE TRỐNG</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
