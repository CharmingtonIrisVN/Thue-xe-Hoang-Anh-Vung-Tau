import React, { useState, useMemo } from 'react';
import { PageHeaderBanner } from '../components/PageHeaderBanner';
import {
  WalletTransaction,
  TopupPackage,
  ActiveTab,
  UserWalletBalance,
  RentalBooking
} from '../types/rental';
import { INITIAL_TOPUP_PACKAGES } from '../data/initialData';
import {
  Coins,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldCheck,
  QrCode,
  CreditCard,
  Building,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Copy,
  Check,
  ChevronRight,
  Filter,
  X
} from 'lucide-react';


interface TopupWalletPageProps {
  userPoints: number;
  transactions: WalletTransaction[];
  bookings?: RentalBooking[];
  pointValueVnd?: number;
  onNavigate: (tab: ActiveTab) => void;
  onOpenBookingModal: () => void;
  onAddTransaction: (tx: WalletTransaction) => void;
}

export const TopupWalletPage: React.FC<TopupWalletPageProps> = ({
  userPoints,
  transactions,
  bookings = [],
  pointValueVnd = 1000,
  onNavigate,
  onOpenBookingModal,
  onAddTransaction
}) => {
  const [selectedPackage, setSelectedPackage] = useState<TopupPackage>(
    INITIAL_TOPUP_PACKAGES[4] // 500k popular package
  );
  const [paymentMethod, setPaymentMethod] = useState<'vietqr' | 'momo' | 'vnpay'>('vietqr');
  const [selectedTab, setSelectedTab] = useState<string>('all');
  const [isTopupModalOpen, setIsTopupModalOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [topupPendingSuccess, setTopupPendingSuccess] = useState(false);

  // Real ledger-backed breakdown of wallet points (no fabricated ratios)
  const walletStats: UserWalletBalance = useMemo(() => {
    let rawTopup = 0;
    let rawBonus = 0;
    let rawReward = 0;
    let rawRedeem = 0;
    let pendingFromTx = 0;
    let verifiedMoney = 0;

    transactions.forEach((tx) => {
      if (tx.status === 'pending') {
        if (tx.points > 0) pendingFromTx += tx.points;
        return;
      }
      if (tx.status !== 'completed') return;

      if (tx.type === 'topup') {
        const base = tx.pointsBase ?? tx.points;
        const bonusPart = tx.pointsBonus ?? 0;
        rawTopup += Math.max(base, 0);
        rawBonus += Math.max(bonusPart, 0);
        verifiedMoney += tx.amountMoney ?? base * pointValueVnd;
      } else if (tx.type === 'bonus') {
        rawBonus += Math.max(tx.points, 0);
      } else if (tx.type === 'earn' || tx.type === 'refund' || tx.type === 'adjustment') {
        if (tx.points >= 0) {
          rawReward += tx.points;
        } else {
          rawRedeem += Math.abs(tx.points);
        }
      } else if (tx.type === 'redeem' || tx.type === 'expired') {
        rawRedeem += Math.abs(tx.points);
      }
    });

    // Deduct redeemed points cleanly (Reward -> Bonus -> Topup)
    let remRedeem = rawRedeem;
    const rewardAfterRedeem = Math.max(rawReward - remRedeem, 0);
    remRedeem = Math.max(remRedeem - rawReward, 0);

    const bonusAfterRedeem = Math.max(rawBonus - remRedeem, 0);
    remRedeem = Math.max(remRedeem - rawBonus, 0);

    const topupAfterRedeem = Math.max(rawTopup - remRedeem, 0);

    // Account cleanly for any un-ledgered opening balance if pre-existing localStorage lacks matching records
    const ledgerNet = topupAfterRedeem + bonusAfterRedeem + rewardAfterRedeem;
    const deltaOpening = Math.max(userPoints - ledgerNet, 0);

    const pendingFromBookings = bookings
      .filter(
        (b) =>
          !b.pointsCredited &&
          b.pointsEarned > 0 &&
          b.rentalStatus !== 'completed' &&
          b.rentalStatus !== 'cancelled'
      )
      .reduce((sum, b) => sum + b.pointsEarned, 0);

    const now = new Date();
    const curYear = now.getFullYear().toString();
    const curMonth = `${curYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const validBookings = bookings.filter((b) => b.rentalStatus !== 'cancelled');
    const rentalsThisMonth = validBookings.filter((b) => (b.startDate || '').startsWith(curMonth)).length;
    const rentalsThisYear = validBookings.filter((b) => (b.startDate || '').startsWith(curYear)).length;

    return {
      totalPoints: userPoints,
      topupPoints: topupAfterRedeem,
      bonusPoints: bonusAfterRedeem,
      rewardPoints: rewardAfterRedeem + deltaOpening,
      pendingPoints: pendingFromTx + pendingFromBookings,
      verifiedTopupMoney: verifiedMoney,
      rentalsThisMonth,
      rentalsThisYear
    };
  }, [userPoints, transactions, bookings, pointValueVnd]);

  // Filter transactions strictly by selected category tab
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedTab === 'all') return true;
      if (selectedTab === 'topup') return tx.type === 'topup';
      if (selectedTab === 'bonus') return tx.type === 'bonus';
      if (selectedTab === 'reward') return tx.type === 'earn';
      if (selectedTab === 'used') return tx.type === 'redeem' || tx.type === 'expired';
      if (selectedTab === 'refund') return tx.type === 'refund';
      if (selectedTab === 'adjust') return tx.type === 'adjustment';
      return false;
    });
  }, [transactions, selectedTab]);

  const transferSyntax = useMemo(() => {
    return `HA NAP KH9021 ${selectedPackage.id.toUpperCase()}`;
  }, [selectedPackage]);

  const handleCopySyntax = () => {
    navigator.clipboard.writeText(transferSyntax);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleInitiateTopup = () => {
    setTopupPendingSuccess(false);
    setIsTopupModalOpen(true);
  };

  const handleConfirmSentPayment = () => {
    // Do NOT instantly credit points before admin verification.
    // Create a pending transaction preserving base vs bonus breakdown.
    const newTx: WalletTransaction = {
      id: `tx-topup-${Date.now()}`,
      date: new Date().toLocaleString('vi-VN'),
      type: 'topup',
      points: selectedPackage.totalPoints,
      pointsBase: selectedPackage.pointsBase,
      pointsBonus: selectedPackage.pointsBonus,
      description: `Yêu cầu nạp ${selectedPackage.amount.toLocaleString('vi-VN')}đ (${selectedPackage.pointsBase} gốc + ${selectedPackage.pointsBonus} thưởng) qua ${paymentMethod.toUpperCase()}`,
      status: 'pending',
      amountMoney: selectedPackage.amount
    };

    onAddTransaction(newTx);
    setTopupPendingSuccess(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2C2C2C]">
      {/* 7.1. Banner */}
      <PageHeaderBanner
        badge="Hệ Thống Tích Điểm Thành Viên Hoàng Kim"
        title="VÍ ĐIỂM HOÀNG ANH"
        highlightText="– TÍCH ĐIỂM THÔNG MINH"
        description="Nạp điểm nhận ưu đãi, tích lũy sau mỗi hành trình và sử dụng điểm thưởng để tiết kiệm cho chuyến thuê tiếp theo. Tỷ lệ quy đổi: 1 điểm = 1.000 VNĐ giá trị dịch vụ."
        breadcrumbItems={[{ label: 'Nạp tiền & Ví điểm' }]}
        onNavigate={onNavigate}
        primaryAction={{
          label: 'ĐẶT XE DÙNG ĐIỂM NGAY',
          onClick: onOpenBookingModal,
          icon: <Coins className="w-4 h-4" />
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 -mt-8 relative z-20">
        {/* 7.2. Bảng số dư chi tiết */}
        <div className="bg-[#521312] border-2 border-[#D4AF37] rounded-3xl p-6 sm:p-8 text-white shadow-2xl mb-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F4E8C1] via-[#D4AF37] to-[#8C6D1F] p-0.5 shadow-xl shrink-0">
                <div className="w-full h-full rounded-2xl bg-[#521312] border border-[#D4AF37]/50 flex items-center justify-center text-[#F6DD86]">
                  <Coins className="w-8 h-8" />
                </div>
              </div>

              <div>
                <span className="text-xs font-semibold text-[#D4AF37] uppercase tracking-wider block">
                  TỔNG SỐ DƯ ĐIỂM KHẢ DỤNG
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#FFF4C2] via-[#D4AF37] to-[#C5A059]">
                    {walletStats.totalPoints.toLocaleString('vi-VN')}
                  </span>
                  <span className="text-sm text-white/80 font-medium">điểm</span>
                </div>
                <p className="text-xs text-white/70 mt-1">
                  Tương đương giá trị thanh toán: <strong>{(walletStats.totalPoints * pointValueVnd).toLocaleString('vi-VN')} VNĐ</strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <button
                onClick={handleInitiateTopup}
                className="golden-shine flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer text-center"
              >
                NẠP ĐIỂM NGAY (+ƯU ĐÃI)
              </button>

              <button
                onClick={onOpenBookingModal}
                className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-white/10 border border-[#D4AF37] text-white hover:bg-white/20 font-semibold text-xs transition-colors cursor-pointer text-center"
              >
                DÙNG ĐIỂM ĐẶT XE
              </button>
            </div>
          </div>

          {/* 7.4. Phân rã 3 loại điểm & chỉ số */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-6 text-xs relative z-10">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Điểm nạp gốc</span>
              <span className="font-serif font-bold text-lg text-white block">
                {walletStats.topupPoints} pts
              </span>
              <span className="text-[10px] text-[#D4AF37]">TOPUP_POINTS</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Điểm khuyến mãi</span>
              <span className="font-serif font-bold text-lg text-[#F6DD86] block">
                {walletStats.bonusPoints} pts
              </span>
              <span className="text-[10px] text-[#D4AF37]">BONUS_POINTS</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Điểm tích lũy</span>
              <span className="font-serif font-bold text-lg text-emerald-300 block">
                {walletStats.rewardPoints} pts
              </span>
              <span className="text-[10px] text-emerald-400">REWARD (10% sau đơn)</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Điểm chờ duyệt</span>
              <span className="font-serif font-bold text-lg text-amber-300 block">
                {walletStats.pendingPoints} pts
              </span>
              <span className="text-[10px] text-amber-400">Đang đối soát</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Tiền nạp đã duyệt</span>
              <span className="font-serif font-bold text-lg text-white block">
                {walletStats.verifiedTopupMoney.toLocaleString('vi-VN')}đ
              </span>
              <span className="text-[10px] text-white/60">Tài khoản chuẩn</span>
            </div>

            <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1">
              <span className="text-white/70 text-[10px] uppercase block">Lượt thuê tháng/năm</span>
              <span className="font-serif font-bold text-lg text-[#F6DD86] block">
                {walletStats.rentalsThisMonth} / {walletStats.rentalsThisYear}
              </span>
              <span className="text-[10px] text-white/60">Hạng Gold VIP</span>
            </div>
          </div>
        </div>

        {/* 7.3. Các gói nạp (9 gói chuẩn) */}
        <div className="mb-14">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E8DDD3]">
            <div>
              <h3 className="font-serif font-bold text-2xl text-[#6A1B1A]">
                DANH SÁCH 9 GÓI NẠP ĐIỂM HOÀNG KIM
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Nạp càng nhiều – Thưởng càng lớn. Điểm không bao giờ hết hạn và có thể sử dụng bất cứ lúc nào.
              </p>
            </div>
            <div className="text-xs text-[#6A1B1A] font-semibold hidden md:block">
              ✦ Tỷ lệ: 1 điểm = {pointValueVnd.toLocaleString('vi-VN')} VNĐ ✦
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {INITIAL_TOPUP_PACKAGES.map((pkg) => {
              const isSelected = selectedPackage.id === pkg.id;

              return (
                <div
                  key={pkg.id}
                  onClick={() => setSelectedPackage(pkg)}
                  className={`p-5 rounded-2xl cursor-pointer transition-all relative overflow-hidden flex flex-col justify-between ${
                    isSelected
                      ? 'bg-[#521312] text-white border-2 border-[#D4AF37] shadow-xl scale-[1.02]'
                      : 'bg-white text-[#2C2C2C] border border-[#E8DDD3] hover:border-[#D4AF37] hover:shadow-md'
                  }`}
                >
                  {pkg.badge && (
                    <div className="absolute top-0 right-0">
                      <span
                        className={`text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider block ${
                          pkg.isPopular
                            ? 'bg-[#D4AF37] text-[#521312]'
                            : isSelected
                            ? 'bg-[#D4AF37]/30 text-[#F6DD86]'
                            : 'bg-[#6A1B1A]/10 text-[#6A1B1A]'
                        }`}
                      >
                        {pkg.badge}
                      </span>
                    </div>
                  )}

                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-gray-500 font-semibold block">
                      Số tiền nạp
                    </span>
                    <div className="font-serif font-bold text-2xl mt-1 text-[#6A1B1A] group-hover:text-[#D4AF37]">
                      <span className={isSelected ? 'text-white' : 'text-[#6A1B1A]'}>
                        {pkg.amount.toLocaleString('vi-VN')} VNĐ
                      </span>
                    </div>

                    <div className="my-4 py-3 px-3.5 rounded-xl border border-dashed border-[#D4AF37]/50 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className={isSelected ? 'text-white/80' : 'text-gray-600'}>
                          Điểm nạp gốc:
                        </span>
                        <span className="font-bold">{pkg.pointsBase} điểm</span>
                      </div>
                      <div className="flex justify-between text-emerald-400">
                        <span>Ưu đãi tặng thêm:</span>
                        <span className="font-bold">+{pkg.pointsBonus} điểm</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-white/10 font-bold text-sm">
                        <span className={isSelected ? 'text-[#F6DD86]' : 'text-[#6A1B1A]'}>
                          Tổng điểm nhận:
                        </span>
                        <span className={isSelected ? 'text-[#F6DD86]' : 'text-[#D4AF37]'}>
                          {pkg.totalPoints} điểm
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedPackage(pkg);
                      handleInitiateTopup();
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-serif font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      isSelected
                        ? 'golden-shine bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] shadow-md'
                        : 'bg-[#FAF8F5] text-[#6A1B1A] border border-[#D4AF37] hover:bg-[#D4AF37] hover:text-[#521312]'
                    }`}
                  >
                    CHỌN GÓI & NẠP NGAY
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7.5. Lịch sử giao dịch ví điểm */}
        <div className="bg-white border border-[#E8DDD3] rounded-3xl p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-[#E8DDD3]">
            <div>
              <h3 className="font-serif font-bold text-xl sm:text-2xl text-[#6A1B1A]">
                LỊCH SỬ GIAO DỊCH VÍ ĐIỂM
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                Theo dõi minh bạch toàn bộ các lượt nạp, hoàn tiền, tích lũy điểm và khấu trừ đơn thuê.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'topup', label: 'Nạp điểm' },
                { id: 'bonus', label: 'Ưu đãi' },
                { id: 'reward', label: 'Tích lũy' },
                { id: 'used', label: 'Đã dùng' },
                { id: 'refund', label: 'Hoàn điểm' },
                { id: 'adjust', label: 'Điều chỉnh' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedTab === tab.id
                      ? 'bg-[#6A1B1A] text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400">
              Chưa có giao dịch nào trong danh mục này.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredTransactions.map((tx) => {
                const isPositive = tx.points > 0;

                return (
                  <div
                    key={tx.id}
                    className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-[#FAF8F5]/60 transition-colors px-2 rounded-xl"
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                          isPositive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-[#6A1B1A]'
                        }`}
                      >
                        {isPositive ? (
                          <ArrowDownLeft className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold text-xs text-gray-900">
                            {tx.description}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tx.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : tx.status === 'pending'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-red-50 text-red-700 border border-red-200'
                            }`}
                          >
                            {tx.status === 'completed' ? 'Thành công' : tx.status === 'pending' ? 'Chờ đối soát' : 'Thất bại'}
                          </span>
                        </div>

                        <div className="text-[11px] text-gray-500 font-mono mt-1 flex items-center gap-3">
                          <span>Mã GD: {tx.id}</span>
                          <span>·</span>
                          <span>{tx.date}</span>
                          {tx.bookingCode && (
                            <>
                              <span>·</span>
                              <span className="text-[#6A1B1A] font-semibold">Đơn {tx.bookingCode}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right w-full sm:w-auto">
                      <span
                        className={`font-serif font-bold text-base block ${
                          isPositive ? 'text-emerald-600' : 'text-[#6A1B1A]'
                        }`}
                      >
                        {isPositive ? `+${tx.points}` : tx.points} điểm
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {(Math.abs(tx.points) * pointValueVnd).toLocaleString('vi-VN')} VNĐ
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Topup Modal with VietQR Payment & Verification */}
      {isTopupModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-2 border-[#D4AF37] rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl p-6 sm:p-8 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setIsTopupModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 p-1 rounded-full cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {!topupPendingSuccess ? (
              <div className="space-y-5">
                <div className="text-center space-y-1">
                  <div className="inline-block p-2 rounded-2xl bg-[#521312] text-[#D4AF37] mb-1">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <h3 className="font-serif font-bold text-2xl text-[#6A1B1A]">
                    XÁC NHẬN NẠP ĐIỂM HOÀNG KIM
                  </h3>
                  <p className="text-xs text-gray-600">
                    Gói nạp: <strong>{selectedPackage.amount.toLocaleString('vi-VN')} VNĐ</strong> → Nhận{' '}
                    <strong className="text-[#D4AF37] font-bold">{selectedPackage.totalPoints} điểm</strong>
                  </p>
                </div>

                {/* QR Code Demo Box with VietQR style */}
                <div className="bg-white border-2 border-[#D4AF37] rounded-2xl p-4 text-center shadow-inner space-y-3">
                  <div className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider">
                    NGÂN HÀNG QUÂN ĐỘI (MB BANK) - HOÀNG ANH VŨNG TÀU
                  </div>

                  {/* QR Image Mockup */}
                  <div className="w-48 h-48 mx-auto bg-gray-50 border border-gray-200 rounded-xl flex flex-col items-center justify-center p-2">
                    <div className="grid grid-cols-6 gap-1 w-36 h-36 opacity-80">
                      {Array.from({ length: 36 }).map((_, i) => (
                        <div
                          key={i}
                          className={`rounded-sm ${
                            (i % 2 === 0 && i % 3 === 0) || i < 8 || i > 28
                              ? 'bg-[#521312]'
                              : 'bg-amber-300/60'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono font-bold text-[#6A1B1A] mt-1">
                      VIETQR THAM CHIẾU (DEMO)
                    </span>
                  </div>

                  <div className="text-xs text-gray-700 space-y-1 text-left bg-[#FAF8F5] p-3 rounded-xl border border-[#E8DDD3]">
                    <div><strong>Chủ tài khoản:</strong> CTY DỊCH VỤ THUÊ XE HOÀNG ANH VŨNG TÀU</div>
                    <div><strong>Số tài khoản:</strong> <span className="font-mono font-bold text-[#6A1B1A]">0934355577</span> (MB Bank)</div>
                    <div><strong>Số tiền:</strong> <span className="font-mono font-bold text-emerald-700">{selectedPackage.amount.toLocaleString('vi-VN')} VNĐ</span></div>
                    <div className="flex items-center justify-between pt-1">
                      <span><strong>Nội dung:</strong> <span className="font-mono text-[#6A1B1A] font-bold">{transferSyntax}</span></span>
                      <button
                        onClick={handleCopySyntax}
                        className="text-[11px] text-[#D4AF37] font-bold flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copiedCode ? 'Đã sao chép' : 'Sao chép'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50 text-[11px] text-amber-900 border border-amber-200 leading-relaxed">
                  * <strong>Lưu ý đối soát:</strong> Trên bản web frontend hiện tại, giao dịch được ghi nhận ở trạng thái <strong>Chờ đối soát</strong> và sẽ cộng điểm vào ví ngay sau khi Quản trị viên phê duyệt (hoặc qua Webhook ngân hàng khi kết nối Backend).
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setIsTopupModalOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 cursor-pointer"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    onClick={handleConfirmSentPayment}
                    className="flex-1 golden-shine py-3 rounded-xl bg-gradient-to-r from-[#F4E8C1] via-[#D4AF37] to-[#C5A059] text-[#521312] font-serif font-bold text-xs uppercase tracking-wider shadow-lg hover:shadow-xl cursor-pointer"
                  >
                    TÔI ĐÃ CHUYỂN TIỀN XONG
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <h3 className="font-serif font-bold text-2xl text-[#6A1B1A]">
                  ĐÃ TIẾP NHẬN YÊU CẦU NẠP ĐIỂM
                </h3>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed max-w-sm mx-auto">
                  Hệ thống đã ghi nhận lệnh nạp <strong>{selectedPackage.amount.toLocaleString('vi-VN')}đ</strong>. Kế toán Hoàng Anh đang đối soát ngân hàng và sẽ duyệt <strong>+{selectedPackage.totalPoints} điểm</strong> vào ví ngay khi nhận được thanh toán.
                </p>

                <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8DDD3] text-xs font-mono text-gray-700 max-w-xs mx-auto">
                  Mã giao dịch: HA-NAP-{Date.now().toString().slice(-6)}
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    onClick={() => setIsTopupModalOpen(false)}
                    className="flex-1 py-3 rounded-xl bg-[#6A1B1A] text-white text-xs font-semibold hover:bg-[#521312] cursor-pointer"
                  >
                    Đóng cửa sổ
                  </button>
                  <button
                    onClick={() => {
                      setIsTopupModalOpen(false);
                      onNavigate('tai-khoan');
                    }}
                    className="flex-1 py-3 rounded-xl border border-[#D4AF37] text-[#6A1B1A] text-xs font-semibold hover:bg-amber-50 cursor-pointer"
                  >
                    Xem tại Tài Khoản Của Tôi
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
