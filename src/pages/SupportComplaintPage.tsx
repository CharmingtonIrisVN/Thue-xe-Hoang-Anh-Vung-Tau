import React, { useState } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import { SupportTicket, ActiveTab } from '../types/rental';
import {
  LifeBuoy,
  Send,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  Phone,
  MessageSquare,
  Upload,
  Image as ImageIcon,
  X,
  Search,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';

interface SupportComplaintPageProps {
  tickets: SupportTicket[];
  onAddTicket: (ticket: SupportTicket) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: () => void;
}

export const SupportComplaintPage: React.FC<SupportComplaintPageProps> = ({
  tickets,
  onAddTicket,
  onNavigate,
  onOpenBookingModal
}) => {
  // Form fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('vehicle_issue');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [attachmentName, setAttachmentName] = useState<string>('');
  const [attachmentPreview, setAttachmentPreview] = useState<string>('');

  const [formError, setFormError] = useState('');
  const [successTicket, setSuccessTicket] = useState<SupportTicket | null>(null);
  const [selectedTicketForChat, setSelectedTicketForChat] = useState<SupportTicket | null>(null);
  const [extraMessage, setExtraMessage] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachmentName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachmentPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (!phone.trim() || phone.trim().length < 9) {
      setFormError('Vui lòng cung cấp số điện thoại liên hệ chính xác để bộ phận hỗ trợ gọi lại.');
      return;
    }
    if (!title.trim()) {
      setFormError('Vui lòng nhập tiêu đề phản ánh.');
      return;
    }
    if (!content.trim() || content.trim().length < 10) {
      setFormError('Vui lòng mô tả chi tiết sự việc (tối thiểu 10 ký tự).');
      return;
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newTicketCode = `TK-2026-${randomSuffix}`;

    const newTicket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      ticketCode: newTicketCode,
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      bookingCode: bookingCode.trim() || undefined,
      category,
      title: title.trim(),
      content: content.trim(),
      attachments: attachmentPreview ? [attachmentPreview] : undefined,
      status: 'new',
      createdAt: new Date().toLocaleString('vi-VN'),
      updatedAt: new Date().toLocaleString('vi-VN')
    };

    onAddTicket(newTicket);
    setSuccessTicket(newTicket);

    // Reset form
    setTitle('');
    setContent('');
    setAttachmentName('');
    setAttachmentPreview('');
  };

  const getCategoryLabel = (cat: SupportTicket['category']) => {
    switch (cat) {
      case 'vehicle_issue':
        return 'Sự cố phương tiện';
      case 'payment':
        return 'Vấn đề thanh toán';
      case 'points':
        return 'Vấn đề điểm thưởng';
      case 'delivery':
        return 'Giao nhận xe';
      case 'deposit_refund':
        return 'Hoàn tiền cọc';
      case 'service_attitude':
        return 'Thái độ phục vụ';
      default:
        return 'Khác';
    }
  };

  const getStatusBadge = (status: SupportTicket['status']) => {
    switch (status) {
      case 'new':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
            Mới tiếp nhận
          </span>
        );
      case 'processing':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            Đang xử lý
          </span>
        );
      case 'need_info':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200">
            Cần bổ sung
          </span>
        );
      case 'resolved':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Đã giải quyết
          </span>
        );
      case 'closed':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-700 border border-gray-200">
            Đã đóng
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 10.1. Banner */}
      <PageHeaderBanner
        badge="Lắng Nghe & Đồng Hành 24/7"
        title="TRUNG TÂM HỖ TRỢ KHÁCH HÀNG"
        highlightText="HOÀNG ANH VŨNG TÀU"
        description="Gửi yêu cầu hỗ trợ, phản ánh và theo dõi quá trình xử lý minh bạch. Chúng tôi cam kết phản hồi trong vòng 15 phút và bảo vệ 100% quyền lợi của quý khách."
        breadcrumbItems={[{ label: 'Khiếu nại & Hỗ trợ' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'HOTLINE CỨU HỘ 24/7',
          onClick: () => (window.location.href = 'tel:0934355577'),
          icon: <Phone className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-6 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Cột trái: Form gửi khiếu nại (7 cols) */}
          <div className="lg:col-span-7 bg-white border-2 border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 shadow-md">
            <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-[#E8DDD3]">
              <div className="w-10 h-10 rounded-xl bg-[#6A1B1A] text-[#F6DD86] flex items-center justify-center">
                <LifeBuoy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-xl text-[#6A1B1A]">
                  GỬI YÊU CẦU HỖ TRỢ / PHẢN HỒI
                </h3>
                <p className="text-xs text-gray-500">
                  Phiếu hỗ trợ sẽ được chuyển trực tiếp đến Ban Quản Lý Hoàng Anh
                </p>
              </div>
            </div>

            {successTicket ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-300 text-center space-y-3 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-serif font-bold text-xl text-emerald-900">
                  Gửi Yêu Cầu Thành Công!
                </h4>
                <p className="text-xs text-emerald-800 leading-relaxed max-w-md mx-auto">
                  Mã số phiếu của bạn là: <strong className="font-mono text-sm text-[#6A1B1A]">{successTicket.ticketCode}</strong>.
                  Bộ phận CSKH Hoàng Anh đã tiếp nhận và đang tiến hành xử lý ngay lập tức.
                </p>
                <div className="pt-2 flex justify-center gap-3">
                  <button
                    onClick={() => setSuccessTicket(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
                  >
                    Gửi phản hồi khác
                  </button>
                  <button
                    onClick={() => setSelectedTicketForChat(successTicket)}
                    className="px-5 py-2.5 rounded-xl border border-[#D4AF37] text-[#6A1B1A] text-xs font-semibold hover:bg-white cursor-pointer"
                  >
                    Xem tiến độ phiếu
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Họ tên */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Họ và tên <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Nguyễn Văn A"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  {/* SĐT */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Số điện thoại liên hệ <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="09xx xxx xxx"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Email (Nhận thông báo giải quyết)
                    </label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  {/* Mã đơn thuê */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-700">
                      Mã đơn thuê (Nếu có)
                    </label>
                    <input
                      type="text"
                      placeholder="Ví dụ: HA-2026-0891"
                      value={bookingCode}
                      onChange={(e) => setBookingCode(e.target.value)}
                      className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>

                {/* Loại phản ánh */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Phân loại vấn đề <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                  >
                    <option value="vehicle_issue">Sự cố phương tiện (Thủng lốp, hỏng xe, chết máy)</option>
                    <option value="delivery">Giao nhận xe (Đổi địa điểm, trễ giờ hẹn)</option>
                    <option value="deposit_refund">Hoàn tiền cọc (Kiểm tra đối soát cọc)</option>
                    <option value="payment">Vấn đề thanh toán (Chuyển khoản, hóa đơn)</option>
                    <option value="points">Vấn đề điểm thưởng ví thành viên</option>
                    <option value="service_attitude">Thái độ phục vụ của nhân viên</option>
                    <option value="other">Góp ý khác</option>
                  </select>
                </div>

                {/* Tiêu đề */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Tiêu đề yêu cầu <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Tóm tắt ngắn gọn vấn đề cần hỗ trợ..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                {/* Nội dung chi tiết */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700">
                    Mô tả chi tiết <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Mô tả cụ thể thời gian, địa điểm, sự cố gặp phải..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full bg-[#FAF8F5] border border-[#E8DDD3] rounded-xl p-3.5 text-xs focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                {/* Đính kèm hình ảnh */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-700 flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Hình ảnh đính kèm (Biên nhận, hiện trường xe...)</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="w-full text-xs text-gray-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#6A1B1A] file:text-white hover:file:bg-[#521312] cursor-pointer"
                  />
                  {attachmentName && (
                    <div className="text-[11px] text-emerald-700 flex items-center gap-1 pt-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Đã chọn tệp: {attachmentName}</span>
                    </div>
                  )}
                </div>

                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>{formError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>GỬI PHIẾU YÊU CẦU NGAY</span>
                </button>
              </form>
            )}
          </div>

          {/* Cột phải: Tra cứu lịch sử khiếu nại (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-[#E8DDD3] rounded-3xl p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8DDD3]">
                <h4 className="font-serif font-bold text-base text-[#6A1B1A]">
                  PHIẾU HỖ TRỢ CỦA BẠN ({tickets.length})
                </h4>
                <span className="text-[11px] text-gray-500">Bảo mật riêng tư</span>
              </div>

              {tickets.length === 0 ? (
                <div className="text-center py-8 text-xs text-gray-400 space-y-2">
                  <FileText className="w-10 h-10 mx-auto text-gray-300" />
                  <p>Bạn chưa gửi yêu cầu khiếu nại hoặc phản hồi nào.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTicketForChat(t)}
                      className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#E8DDD3] hover:border-[#D4AF37] transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-xs text-[#6A1B1A]">
                          {t.ticketCode}
                        </span>
                        {getStatusBadge(t.status)}
                      </div>

                      <h5 className="font-serif font-bold text-xs sm:text-sm text-gray-900 group-hover:text-[#6A1B1A] transition-colors line-clamp-1">
                        {t.title}
                      </h5>

                      <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                        <span>{getCategoryLabel(t.category)}</span>
                        <span>{t.createdAt.split(' ')[0]}</span>
                      </div>

                      {t.adminReply && (
                        <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200 line-clamp-2">
                          <strong>Admin:</strong> {t.adminReply}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Emergency Assistance Box */}
            <div className="bg-[#521312] rounded-3xl p-6 text-white space-y-3 border border-[#D4AF37]/50 shadow-lg">
              <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest block">
                TRƯỜNG HỢP KHẨN CẤP TRÊN ĐƯỜNG
              </span>
              <h4 className="font-serif font-bold text-lg text-white">
                Cần Cứu Hộ & Đổi Xe Gấp?
              </h4>
              <p className="text-xs text-white/80 leading-relaxed">
                Nếu xe bị thủng lốp hoặc gặp sự cố bất ngờ khi đang di chuyển trên đèo Hải Đăng hoặc đường Trần Phú, quý khách vui lòng <strong>gọi trực tiếp Hotline</strong> để kỹ thuật viên xuất phát ngay.
              </p>

              <a
                href="tel:0934355577"
                className="golden-shine w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider text-center flex items-center justify-center gap-2 shadow"
              >
                <Phone className="w-4 h-4" />
                <span>GỌI 0934 355 577 (24/7)</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Detail & Status Tracking Modal */}
      {selectedTicketForChat && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedTicketForChat(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E8DDD3]">
              <div>
                <span className="font-mono font-bold text-xs text-[#6A1B1A]">
                  {selectedTicketForChat.ticketCode}
                </span>
                <span className="text-xs text-gray-500 block">
                  {selectedTicketForChat.createdAt}
                </span>
              </div>
              {getStatusBadge(selectedTicketForChat.status)}
            </div>

            <h3 className="font-serif font-bold text-lg text-[#6A1B1A] mb-2">
              {selectedTicketForChat.title}
            </h3>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] space-y-1.5">
                <div className="text-gray-700">
                  <strong>Khách hàng:</strong> {selectedTicketForChat.fullName} ({selectedTicketForChat.phone})
                </div>
                {selectedTicketForChat.bookingCode && (
                  <div className="text-gray-700">
                    <strong>Mã đơn liên quan:</strong> {selectedTicketForChat.bookingCode}
                  </div>
                )}
                <div className="text-gray-700">
                  <strong>Danh mục:</strong> {getCategoryLabel(selectedTicketForChat.category)}
                </div>
              </div>

              {/* Customer description */}
              <div className="p-3.5 rounded-xl bg-white border border-[#E8DDD3] space-y-1">
                <span className="font-bold text-gray-800 block text-[11px] uppercase">
                  Nội dung yêu cầu từ bạn:
                </span>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedTicketForChat.content}
                </p>
              </div>

              {/* Admin official response */}
              {selectedTicketForChat.adminReply ? (
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 space-y-1.5 text-emerald-900">
                  <div className="flex items-center gap-1.5 font-bold text-xs text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>PHẢN HỒI CHÍNH THỨC TỪ HOÀNG ANH:</span>
                  </div>
                  <p className="leading-relaxed">
                    {selectedTicketForChat.adminReply}
                  </p>
                  <span className="text-[10px] text-emerald-700 block text-right pt-1 font-mono">
                    Cập nhật lúc: {selectedTicketForChat.updatedAt}
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Phiếu đang trong hàng đợi xử lý của Ban Quản Lý (thường dưới 15 phút).</span>
                </div>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#E8DDD3]">
              <button
                onClick={() => setSelectedTicketForChat(null)}
                className="w-full py-2.5 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
              >
                Đóng chi tiết
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
