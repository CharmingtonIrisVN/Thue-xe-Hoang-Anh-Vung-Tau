import React, { useState } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { ActiveTab } from '../types/rental';
import {
  UserCheck,
  Calendar,
  Clock,
  Search,
  Bike,
  ShieldCheck,
  CreditCard,
  Gift,
  Timer,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  X,
  Phone,
  Sparkles
} from 'lucide-react';

interface GuidePageProps {
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: () => void;
}

interface StepItem {
  step: number;
  icon: React.ReactNode;
  title: string;
  summary: string;
  detailedGuide: string;
  tips: string;
}

export const GuidePage: React.FC<GuidePageProps> = ({
  onNavigate,
  onOpenBookingModal
}) => {
  const [selectedStepDetail, setSelectedStepDetail] = useState<StepItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const steps: StepItem[] = [
    {
      step: 1,
      icon: <UserCheck className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Đăng Ký & Đăng Nhập',
      summary: 'Khởi tạo tài khoản thành viên chỉ bằng số điện thoại để tích lũy điểm thưởng sau mỗi chuyến đi.',
      detailedGuide: 'Quý khách chỉ cần nhập số điện thoại đang dùng. Hệ thống sẽ ghi nhận và kích hoạt Ví Điểm Thành Viên Hoàng Kim ngay lập tức mà không cần thủ tục rườm rà.',
      tips: 'Mẹo: Nhớ nhập chính xác số điện thoại để nhân viên giao nhận liên hệ khi bàn giao xe.'
    },
    {
      step: 2,
      icon: <Calendar className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Chọn Ngày Nhận & Ngày Trả',
      summary: 'Lựa chọn khoảng thời gian du lịch phù hợp tại Vũng Tàu trên lịch trực tuyến.',
      detailedGuide: 'Chọn ngày bắt đầu chuyến đi và ngày kết thúc. Nếu thuê từ 3 ngày trở lên, hệ thống sẽ tự động áp dụng chính sách giảm giá 10% cho quý khách.',
      tips: 'Mẹo: Bạn có thể chọn thuê theo ngày, theo tuần hoặc theo tháng với mức giá tiết kiệm hơn.'
    },
    {
      step: 3,
      icon: <Clock className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Cài Đặt Giờ Nhận & Trả',
      summary: 'Khung giờ linh hoạt từ 06:00 sáng đến 22:30 tối mỗi ngày.',
      detailedGuide: 'Xác định mốc giờ đón xe tại bến tàu, bến xe hoặc khách sạn. Hoàng Anh tính chu kỳ 24 tiếng trọn vẹn từ lúc nhận xe.',
      tips: 'Mẹo: Nếu tàu cập bến sớm, hãy ghi chú để nhân viên chuẩn bị xe đón sẵn sàng.'
    },
    {
      step: 4,
      icon: <Search className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Tìm Xe Còn Trống Thực Tế',
      summary: 'Hệ thống rà soát kho xe thời gian thực, loại bỏ các xe đang có khách thuê.',
      detailedGuide: 'Dữ liệu được cập nhật từ máy chủ kho bãi Hoàng Anh. Danh sách hiển thị chỉ bao gồm những xe sẵn sàng lăn bánh, đảm bảo không bị tình trạng đặt trùng xe.',
      tips: 'Mẹo: Sử dụng bộ lọc theo phân khối hoặc dòng xe để tìm chiếc xe ưng ý nhất.'
    },
    {
      step: 5,
      icon: <Bike className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Chọn Xe Phù Hợp',
      summary: 'Đa dạng từ Honda Vision, Air Blade 160cc, SH Mode đến Xe máy điện và Loa kéo.',
      detailedGuide: 'Xem thông số kỹ thuật, biển số, hình ảnh thực tế và mức tiêu hao xăng. Bạn có thể chọn phụ kiện miễn phí như nón bảo hiểm hoặc áo mưa.',
      tips: 'Mẹo: Cặp đôi thích êm ái nên chọn Vision/SH Mode; leo dốc Hải Đăng nên chọn Air Blade 160cc hoặc Future 125cc.'
    },
    {
      step: 6,
      icon: <Timer className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Giữ Xe Trong 5 Phút',
      summary: 'Hệ thống khóa xe tạm thời cho bạn trong 05:00 để hoàn tất thông tin.',
      detailedGuide: 'Khi nhấn "Đặt Thuê", chiếc xe bạn chọn sẽ được tạm khóa độc quyền trong 5 phút. Trong thời gian này, không khách hàng nào khác có thể đặt chiếc xe đó.',
      tips: 'Mẹo: Đồng hồ 05:00 đếm ngược trên góc màn hình để bạn yên tâm điền thông tin người nhận xe.'
    },
    {
      step: 7,
      icon: <CreditCard className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Thanh Toán & Áp Dụng Điểm Ví',
      summary: 'Hỗ trợ chuyển khoản VietQR tự động, VNPay, MoMo hoặc tiền mặt khi nhận xe.',
      detailedGuide: 'Nếu bạn có điểm ví Hoàng Anh, tick chọn "Sử dụng điểm tích lũy" để giảm giá trực tiếp vào tổng tiền thuê (1 điểm = 1.000 VNĐ). Tiền cọc xe sẽ được thanh toán khi nhận xe.',
      tips: 'Mẹo: Đơn thuê mới sẽ tiếp tục tích thêm 10% điểm thưởng vào ví sau khi bạn trả xe.'
    },
    {
      step: 8,
      icon: <Gift className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Nhận Xe & Phụ Kiện',
      summary: 'Giao xe tận nơi sau 10 phút. Bàn giao 2 nón bảo hiểm, áo mưa, giá đỡ điện thoại.',
      detailedGuide: 'Nhân viên Hoàng Anh mang xe đến điểm hẹn. Quý khách kiểm tra lốp, phanh, đèn và mức xăng cùng nhân viên trước khi ký biên nhận điện tử.',
      tips: 'Mẹo: Hoàng Anh cam kết tuyệt đối KHÔNG GIỮ CCCD BẢN GỐC của khách hàng.'
    },
    {
      step: 9,
      icon: <ShieldCheck className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Theo Dõi Thời Gian Thuê (Đồng Hồ 3D)',
      summary: 'Đồng hồ đếm ngược Luxury 3D cập nhật liên tục từng giây trên thiết bị của bạn.',
      detailedGuide: 'Truy cập mục "Xe Đang Thuê" để xem chính xác số giờ, phút, giây còn lại. Bạn có thể chủ động nhấn nút "Gia Hạn" thêm ngày bất cứ lúc nào.',
      tips: 'Mẹo: Đồng hồ định dạng HH:MM:SS chạy xuyên suốt và không bị mất khi tải lại trang.'
    },
    {
      step: 10,
      icon: <CheckCircle2 className="w-6 h-6 text-[#D4AF37]" />,
      title: 'Trả Xe, Hoàn 100% Cọc & Tích Điểm',
      summary: 'Kiểm tra xe nhanh gọn 2 phút, hoàn cọc ngay lập tức và ghi có điểm thưởng ví.',
      detailedGuide: 'Nhân viên đến nhận lại xe tại điểm hẹn. Sau khi kiểm tra cơ bản, tiền cọc sẽ được hoàn trả 100% bằng tiền mặt hoặc chuyển khoản tức thì.',
      tips: 'Mẹo: Đừng quên kiểm tra cốp xe xem có để quên đồ đạc cá nhân hay không nhé!'
    }
  ];

  const faqs = [
    {
      q: '1. Thuê xe tại Hoàng Anh cần chuẩn bị những giấy tờ gì?',
      a: 'Quý khách chỉ cần có Căn cước công dân (CCCD) hoặc Hộ chiếu (Passport) còn hiệu lực và Giấy phép lái xe (bằng lái A1 hoặc A2). Nhân viên Hoàng Anh chỉ đối chiếu thông tin và chụp ảnh lưu hồ sơ, tuyệt đối KHÔNG GIỮ LẠI BẢN GỐC của quý khách.'
    },
    {
      q: '2. Cửa hàng có giữ lại CCCD bản gốc của tôi không?',
      a: 'Hoàn toàn KHÔNG. Chúng tôi hiểu rằng du khách cần CCCD gốc để làm thủ tục nhận phòng khách sạn, resort hoặc đi lại bến tàu, sân bay. Hoàng Anh áp dụng chính sách ký biên nhận điện tử và không giữ bất kỳ giấy tờ gốc nào.'
    },
    {
      q: '3. Tiền đặt cọc xe được hoàn trả khi nào và bằng hình thức nào?',
      a: 'Tiền cọc (từ 300.000đ - 500.000đ tùy loại xe) sẽ được HOÀN TRẢ 100% NGAY LẬP TỨC khi quý khách bàn giao lại xe và chìa khóa. Quý khách có thể chọn nhận tiền mặt hoặc chuyển khoản ngân hàng trong 1 phút.'
    },
    {
      q: '4. Tôi có thể yêu cầu giao xe tận nơi tại Khách sạn hoặc Bến tàu không?',
      a: 'Có! Hoàng Anh hỗ trợ giao xe hỏa tốc trong 10-15 phút tại tất cả các khách sạn khu vực Bãi Trước, Bãi Sau, Bến tàu cao tốc Greenlines DP Cầu Đá và Bến xe khách Vũng Tàu. Phí giao xe hoàn toàn miễn phí hoặc chỉ từ 20k phụ thuộc khoảng cách.'
    },
    {
      q: '5. Nếu tôi trả xe trễ giờ thì phụ thu tính phí ra sao?',
      a: 'Hoàng Anh tính chu kỳ 24 giờ trọn vẹn từ lúc nhận xe. Nếu trả trễ trong vòng 1-3 tiếng, phụ thu linh hoạt chỉ 30.000đ/giờ. Nếu trễ trên 6 tiếng sẽ tính thành 1 ngày thuê tiếp theo để đảm bảo quyền lợi xe được giữ trọn vẹn.'
    },
    {
      q: '6. Cách sử dụng điểm tích lũy trong ví điểm như thế nào?',
      a: '1 điểm ví tương đương 1.000 VNĐ. Khi đặt thuê xe tại Bước 3 (Thanh toán), bạn chỉ cần đánh dấu vào ô "Sử dụng điểm thưởng". Hệ thống sẽ tự động trừ trực tiếp số tiền tương ứng vào hóa đơn thuê xe của bạn.'
    },
    {
      q: '7. Nếu tôi giữ xe quá 5 phút mà chưa thanh toán thì sao?',
      a: 'Đồng hồ đếm ngược 05:00 được thiết kế để giữ quyền ưu tiên cho bạn. Nếu hết 5 phút mà bạn chưa bấm xác nhận, hệ thống sẽ tự động giải phóng xe trở lại kho khả dụng để các khách hàng khác có cơ hội thuê. Bạn có thể bấm tìm kiếm và giữ lại xe nếu xe vẫn còn trống.'
    },
    {
      q: '8. Tôi có thể đặt nhiều xe cùng lúc cho đoàn du lịch không?',
      a: 'Hoàn toàn được. Khi tìm kiếm tại trang Đặt thuê xe, bạn có thể chọn số lượng xe cần thuê hoặc đặt lần lượt từng mẫu xe (tay ga, xe số, loa kéo). Đội ngũ Hoàng Anh sẽ điều phối giao trọn bộ cho cả đoàn tại cùng một địa điểm.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 9.1. Banner */}
      <PageHeaderBanner
        badge="Cẩm Nang Khách Hàng Hoàng Kim"
        title="HƯỚNG DẪN ĐẶT THUÊ XE"
        highlightText="HOÀNG ANH VŨNG TÀU"
        description="Quy trình 10 bước chuẩn hóa từ khâu chọn xe, giữ xe 5 phút, theo dõi đồng hồ đếm ngược 3D đến khi trả xe và hoàn 100% tiền cọc."
        breadcrumbItems={[{ label: 'Hướng dẫn thuê xe' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'BẮT ĐẦU ĐẶT XE NGAY',
          onClick: onOpenBookingModal,
          icon: <Bike className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-6 relative z-20">
        {/* 9.2. Quy trình minh họa 10 bước */}
        <div className="mb-14">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-widest block">
              QUY TRÌNH THUÊ XE MINH BẠCH
            </span>
            <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#6A1B1A]">
              10 Bước Đơn Giản – Trải Nghiệm Hoàn Hảo
            </h3>
            <p className="text-xs sm:text-sm text-gray-600">
              Mọi thao tác đều được số hóa, minh bạch và có thông báo thời gian thực trên hệ thống.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {steps.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-[#E8DDD3] rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-[#D4AF37] transition-all flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Step badge top right */}
                <div className="absolute top-2 right-3 font-serif font-bold text-3xl text-gray-100 group-hover:text-[#D4AF37]/20 transition-colors pointer-events-none">
                  {item.step < 10 ? `0${item.step}` : item.step}
                </div>

                <div className="space-y-3 relative z-10">
                  <div className="w-12 h-12 rounded-xl bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center shadow-md">
                    {item.icon}
                  </div>

                  <h4 className="font-serif font-bold text-base text-[#6A1B1A] group-hover:text-[#D4AF37] transition-colors leading-snug">
                    {item.step}. {item.title}
                  </h4>

                  <p className="text-xs text-gray-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="pt-4 mt-3 border-t border-gray-100 relative z-10">
                  <button
                    onClick={() => setSelectedStepDetail(item)}
                    className="text-xs font-semibold text-[#6A1B1A] hover:text-[#D4AF37] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Xem chi tiết bước</span>
                    <span className="text-[10px]">→</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 9.3. FAQ Accordion 8 câu hỏi */}
        <div className="bg-white border-2 border-[#D4AF37]/40 rounded-3xl p-6 sm:p-10 shadow-lg">
          <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#6A1B1A] text-xs font-bold border border-[#D4AF37]/40">
              <HelpCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>CÂU HỎI THƯỜNG GẶP (FAQ)</span>
            </div>
            <h3 className="font-serif font-bold text-2xl sm:text-3xl text-[#6A1B1A]">
              Giải Đáp Thắc Mắc Khi Thuê Xe Vũng Tàu
            </h3>
            <p className="text-xs text-gray-500">
              Tất cả các chính sách cam kết bằng văn bản để quý khách an tâm tận hưởng kỳ nghỉ.
            </p>
          </div>

          <div className="divide-y divide-gray-100 max-w-4xl mx-auto">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;

              return (
                <div key={idx} className="py-4">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-serif font-bold text-sm sm:text-base text-[#2C2C2C] group-hover:text-[#6A1B1A] transition-colors">
                      {faq.q}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E8DDD3] flex items-center justify-center shrink-0 text-[#6A1B1A] group-hover:bg-[#6A1B1A] group-hover:text-white transition-colors">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="pt-3 pb-1 text-xs sm:text-sm text-gray-600 leading-relaxed animate-in fade-in duration-200">
                      <div className="p-4 rounded-2xl bg-[#FAF8F5] border-l-4 border-[#D4AF37] text-gray-700">
                        {faq.a}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Hotline Contact Banner inside Guide */}
          <div className="mt-10 p-5 rounded-2xl bg-[#521312] text-white flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <h5 className="font-serif font-bold text-base text-[#F6DD86]">
                Bạn có câu hỏi riêng hoặc cần tư vấn trực tiếp?
              </h5>
              <p className="text-xs text-white/80 mt-0.5">
                Đội ngũ chăm sóc khách hàng Hoàng Anh hỗ trợ 24/7 không ngày nghỉ.
              </p>
            </div>

            <a
              href="tel:0934355577"
              className="golden-shine px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shrink-0 flex items-center gap-2 shadow-lg"
            >
              <Phone className="w-4 h-4" />
              <span>GỌI 0934 355 577</span>
            </a>
          </div>
        </div>
      </div>

      {/* Modal Step Detail */}
      {selectedStepDetail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-md w-full shadow-2xl p-6 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedStepDetail(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center mb-4">
              {selectedStepDetail.icon}
            </div>

            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider block">
              BƯỚC {selectedStepDetail.step} / 10
            </span>

            <h3 className="font-serif font-bold text-xl text-[#6A1B1A] mt-1 mb-3">
              {selectedStepDetail.title}
            </h3>

            <div className="space-y-3 text-xs leading-relaxed text-gray-700">
              <p className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3]">
                {selectedStepDetail.detailedGuide}
              </p>

              <div className="p-3 rounded-xl bg-amber-50 border border-[#D4AF37]/40 text-amber-900 font-medium">
                {selectedStepDetail.tips}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex gap-3">
              <button
                onClick={() => setSelectedStepDetail(null)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
              >
                Đã hiểu
              </button>
              <button
                onClick={() => {
                  setSelectedStepDetail(null);
                  onOpenBookingModal();
                }}
                className="flex-1 golden-shine py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg cursor-pointer"
              >
                Bắt đầu thuê
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
