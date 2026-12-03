import React from 'react';
import { Bike, Zap, Volume2, ShieldCheck, Clock, MapPin, Sparkles, Check, ArrowRight } from 'lucide-react';

interface ServicesSectionProps {
  onSelectCategory: (category: 'motorbike' | 'electric_bike' | 'speaker') => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onSelectCategory }) => {
  const services = [
    {
      category: 'motorbike' as const,
      icon: Bike,
      title: 'Cho Thuê Xe Máy',
      subtitle: 'Đời Mới 2024 - 2026',
      badge: 'Phổ Biến Nhất',
      description: 'Đầy đủ các dòng xe tay ga sang trọng (SH Mode, Air Blade 160cc, Vision, Lead) và xe số bền bỉ (Future, Wave Alpha). Xe máy được kiểm tra phanh, lốp và thay nhớt nghiêm ngặt trước khi giao.',
      features: [
        'Kèm 2 mũ bảo hiểm đạt chuẩn an toàn & 2 áo mưa',
        'Hỗ trợ giá đỡ gắn điện thoại để xem bản đồ',
        'Giao xe tận nơi khách sạn Bãi Trước, Bãi Sau chỉ 10 phút',
        'Cứu hộ tận nơi 24/7 khi gặp sự cố thủng lốp'
      ],
      priceLead: 'Chỉ từ 100.000đ/ngày'
    },
    {
      category: 'electric_bike' as const,
      icon: Zap,
      title: 'Cho Thuê Xe Đạp Điện',
      subtitle: 'Du Lịch Xanh Thông Minh',
      badge: 'Thân Thiện Môi Trường',
      description: 'Lựa chọn hoàn hảo cho hành trình khám phá phố biển Vũng Tàu nhẹ nhàng, không khói bụi và không tiếng ồn. Pin LFP công nghệ cao cho quãng đường di chuyển dài, sạc nhanh tiện lợi.',
      features: [
        'Động cơ điện vận hành êm ái, lướt êm ven biển',
        'Quãng đường di chuyển 80km - 190km sau mỗi lần sạc đầy',
        'Không cần bằng lái xe máy, phù hợp học sinh & sinh viên',
        'Cung cấp sạc nhanh cắm tại phòng khách sạn'
      ],
      priceLead: 'Chỉ từ 150.000đ/ngày'
    },
    {
      category: 'speaker' as const,
      icon: Volume2,
      title: 'Cho Thuê Loa Kéo Bãi Biển',
      subtitle: 'Công Suất 450W - 1000W Khủng',
      badge: 'Tiệc BBQ & Villa',
      description: 'Dàn loa kéo di động công nghệ DSP chống hú, tích hợp 2 micro kim loại mạ vàng không dây cực nhạy. Âm thanh bùng nổ cho các buổi tiệc nướng BBQ, liên hoan gia đình hoặc sự kiện ngoài trời.',
      features: [
        'Tặng kèm 2 micro không dây UHF pin sạc hát nhẹ hơi',
        'Kết nối Bluetooth 5.0 xa 25 mét, phát nhạc từ điện thoại',
        'Ắc quy dung lượng cao, hát liên tục 6 - 8 tiếng',
        'Giao loa tận Villa hoặc bãi biển, hỗ trợ test âm thanh'
      ],
      priceLead: 'Chỉ từ 200.000đ/ngày'
    }
  ];

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F5] border-t border-[#E8DDD3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#6A1B1A] text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>3 DỊCH VỤ TRỌNG TÂM TẠI VŨNG TÀU</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#6A1B1A]">
            Dịch Vụ Chuyên Nghiệp · Tận Tâm Hết Lòng
          </h2>
          <p className="text-sm md:text-base text-[#2C2C2C]/80 leading-relaxed">
            HOÀNG ANH VŨNG TÀU mang đến trải nghiệm di chuyển và giải trí trọn vẹn nhất cho chuyến du lịch của bạn cùng gia đình và người thân.
          </p>
        </div>

        {/* 3 Large Service Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {services.map((svc) => {
            const Icon = svc.icon;
            return (
              <div
                key={svc.category}
                className="card-luxury p-7 flex flex-col justify-between border border-[#E8DDD3] relative overflow-hidden group"
              >
                {/* Top service header */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#6A1B1A] text-[#D4AF37] flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#FAF8F5] border border-[#D4AF37] text-[#6A1B1A]">
                      {svc.badge}
                    </span>
                  </div>

                  <span className="text-xs font-semibold text-[#D4AF37] tracking-widest uppercase">
                    {svc.subtitle}
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-[#6A1B1A] mt-1 mb-3">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-[#2C2C2C]/80 leading-relaxed">
                    {svc.description}
                  </p>

                  {/* Bullet features */}
                  <div className="mt-6 pt-5 border-t border-[#E8DDD3] space-y-2.5">
                    {svc.features.map((feat, idx) => (
                      <div key={idx} className="flex items-start gap-2.5 text-xs text-[#2C2C2C]/85">
                        <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="pt-6 mt-6 border-t border-[#E8DDD3] flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#2C2C2C]/60 block">Báo giá thuê:</span>
                    <span className="font-serif font-bold text-[#6A1B1A] text-base">
                      {svc.priceLead}
                    </span>
                  </div>

                  <button
                    onClick={() => onSelectCategory(svc.category)}
                    className="golden-shine px-4 py-2 rounded-xl bg-[#6A1B1A] text-[#FAF8F5] text-xs font-bold uppercase tracking-wider group-hover:bg-[#832423] transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Xem Danh Sách</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
