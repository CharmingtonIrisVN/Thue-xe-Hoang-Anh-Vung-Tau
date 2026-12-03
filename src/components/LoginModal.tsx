import React, { useState, useEffect } from 'react';
import {
  X,
  Phone,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  User,
  Award,
  Sparkles,
  LogOut,
  ArrowRight,
  Clock,
  Mail,
  Lock,
  LayoutDashboard,
  RotateCcw
} from 'lucide-react';
import { ActiveTab } from '../types/rental';
import {
  apiForgotPassword,
  apiGetGoogleOAuthUrl,
  apiLogin,
  apiRegister,
  apiResetPassword,
  apiSandboxLogin
} from '../utils/customerApi';

export interface UserProfile {
  id?: string;
  name: string;
  phone: string;
  email?: string;
  idCard?: string;
  points: number;
  tier: 'Bạc' | 'Vàng' | 'Kim Cương';
  totalRentals: number;
  joinDate: string;
  authProvider?: 'otp' | 'password' | 'google';
  role?: 'customer' | 'mod' | 'admin';
  reminderEnabled?: boolean;
  isDemoAccount?: boolean;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile | null;
  onLogin: (user: UserProfile, token?: string) => void;
  onLogout: () => void;
  userPoints: number;
  onNavigateTab: (tab: ActiveTab) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLogin,
  onLogout,
  userPoints,
  onNavigateTab
}) => {
  const [authMode, setAuthMode] = useState<'standard' | 'register' | 'otp' | 'forgot'>('standard');
  const [fullName, setFullName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [email, setEmail] = useState('');
  const [idCard, setIdCard] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [countdown, setCountdown] = useState(0);

  // Forgot / Reset password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newResetPassword, setNewResetPassword] = useState('');
  const [resetStep, setResetStep] = useState<'request' | 'confirm'>('request');
  const [sandboxResetHint, setSandboxResetHint] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Countdown timer for OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  if (!isOpen) return null;

  const handleSendOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMessage('Vui lòng nhập số điện thoại hợp lệ (từ 9–12 số).');
      return;
    }
    setErrorMessage('');
    setInfoMessage('Chế độ SMS OTP Sandbox: Vui lòng nhập mã kiểm thử 888888.');
    setStep('otp');
    setCountdown(60);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    if (otp.trim() !== '888888') {
      setErrorMessage('Vui lòng nhập mã OTP kiểm thử 888888.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiSandboxLogin({
        mode: 'otp_sandbox',
        phone: phone.trim(),
        otp: otp.trim()
      });
      onLogin(res.user, res.token);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Xác thực OTP thất bại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStandardAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (authMode === 'register') {
      if (!fullName.trim() || fullName.trim().length < 2) {
        setErrorMessage('Vui lòng nhập họ và tên đầy đủ.');
        return;
      }
      if (!phone.trim() || phone.trim().replace(/\D/g, '').length < 9) {
        setErrorMessage('Vui lòng nhập số điện thoại hợp lệ.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage('Mật khẩu cần tối thiểu 6 ký tự.');
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await apiRegister({
          name: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password,
          idCard: idCard.trim() || undefined
        });
        onLogin(res.user, res.token);
        onClose();
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Không thể đăng ký tài khoản.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Standard login (Email or Phone + Password)
    if (!identifier.trim()) {
      setErrorMessage('Vui lòng nhập Email hoặc Số điện thoại.');
      return;
    }
    if (!password) {
      setErrorMessage('Vui lòng nhập mật khẩu.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiLogin({
        identifier: identifier.trim(),
        password
      });
      onLogin(res.user, res.token);
      onClose();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Thông tin đăng nhập hoặc mật khẩu chưa đúng.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (resetStep === 'request') {
      if (!resetEmail.trim() || !resetEmail.includes('@')) {
        setErrorMessage('Vui lòng nhập địa chỉ email đã đăng ký.');
        return;
      }
      setIsSubmitting(true);
      try {
        const res = await apiForgotPassword(resetEmail.trim());
        setInfoMessage(res.message);
        setSandboxResetHint(res.sandboxOtpHint);
        if (res.sandboxOtpHint) {
          setResetCode(res.sandboxOtpHint);
        }
        setResetStep('confirm');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Không thể tạo mã khôi phục.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!resetCode.trim() || newResetPassword.length < 6) {
      setErrorMessage('Vui lòng nhập mã xác nhận và mật khẩu mới từ 6 ký tự.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiResetPassword({
        email: resetEmail.trim(),
        code: resetCode.trim(),
        newPassword: newResetPassword
      });
      setAuthMode('standard');
      setIdentifier(resetEmail.trim());
      setPassword('');
      setResetStep('request');
      setSandboxResetHint(null);
      setInfoMessage(res.message);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể đặt lại mật khẩu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const oauthRes = await apiGetGoogleOAuthUrl();
      if (oauthRes.configured && oauthRes.url) {
        const popup = window.open(
          oauthRes.url,
          'ha_google_oauth',
          'width=520,height=640,scrollbars=yes,resizable=yes'
        );
        if (!popup) {
          setErrorMessage(
            'Trình duyệt đang chặn cửa sổ bật lên Google. Vui lòng cho phép popup và thử lại.'
          );
          setIsSubmitting(false);
          return;
        }

        const handleMessage = (event: MessageEvent) => {
          if (event.origin !== window.location.origin) return;
          if (event.data?.type === 'OAUTH_AUTH_SUCCESS' && event.data?.token && event.data?.user) {
            window.removeEventListener('message', handleMessage);
            onLogin(event.data.user as UserProfile, String(event.data.token));
            setIsSubmitting(false);
            onClose();
          } else if (event.data?.type === 'OAUTH_AUTH_ERROR') {
            window.removeEventListener('message', handleMessage);
            setErrorMessage('Đăng nhập Google không thành công. Vui lòng thử lại.');
            setIsSubmitting(false);
          }
        };
        window.addEventListener('message', handleMessage);

        const pollTimer = window.setInterval(() => {
          if (popup.closed) {
            window.clearInterval(pollTimer);
            window.removeEventListener('message', handleMessage);
            setIsSubmitting(false);
          }
        }, 600);
        return;
      }

      // Sandbox Google preview fallback when GOOGLE_OAUTH_CLIENT_ID is not configured
      const sandboxRes = await apiSandboxLogin({ mode: 'google_demo' });
      onLogin(sandboxRes.user, sandboxRes.token);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Không thể kết nối Google Login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async () => {
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await apiSandboxLogin({ mode: 'vip_customer' });
      onLogin(res.user, res.token);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi đăng nhập tài khoản Demo VIP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickAdminLogin = async () => {
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const res = await apiSandboxLogin({ mode: 'admin_demo' });
      onLogin(res.user, res.token);
      onClose();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi đăng nhập Quản trị viên.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-[#FAF8F5] rounded-3xl shadow-2xl border-2 border-[#D4AF37]/50 overflow-hidden text-[#2C2C2C] max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Luxury Burgundy Header */}
        <div className="bg-gradient-to-r from-[#521312] via-[#6A1B1A] to-[#420C0E] text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-br from-[#F6DD86] via-[#D4AF37] to-[#8C6D1F] flex items-center justify-center shadow-lg shrink-0">
              <div className="w-full h-full rounded-full bg-[#521312] flex items-center justify-center">
                <span className="font-serif font-bold text-[#F6DD86] text-sm notranslate">HA</span>
              </div>
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg sm:text-xl tracking-wider text-white uppercase">
                {currentUser
                  ? 'HỒ SƠ KHÁCH HÀNG'
                  : authMode === 'register'
                  ? 'ĐĂNG KÝ THÀNH VIÊN'
                  : authMode === 'forgot'
                  ? 'KHÔI PHỤC MẬT KHẨU'
                  : 'ĐĂNG NHẬP TÀI KHOẢN'}
              </h3>
              <p className="text-xs text-[#F4E8C1] font-light mt-0.5">
                Hoàng Anh Vũng Tàu · Tự động điền đơn &amp; Tích điểm
              </p>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6">
          {currentUser ? (
            /* Logged In View */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#FFFDF9] to-[#F5ECE1] border border-[#D4AF37]/40 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-full bg-[#521312] text-[#F6DD86] font-bold flex items-center justify-center text-sm shadow">
                      {currentUser.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-[#521312]">{currentUser.name}</div>
                      {currentUser.phone && (
                        <div className="text-xs font-mono text-neutral-600 notranslate">
                          {currentUser.phone}
                        </div>
                      )}
                      {currentUser.email && (
                        <div className="text-[11px] text-neutral-500">{currentUser.email}</div>
                      )}
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#D4AF37] text-[#521312] flex items-center gap-1 shadow-sm">
                    <Award className="w-3.5 h-3.5" />
                    Hạng {currentUser.tier}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#D4AF37]/20 text-xs">
                  <div className="bg-white/80 p-2.5 rounded-xl border border-neutral-200">
                    <div className="text-[11px] text-neutral-500">Ví điểm khả dụng</div>
                    <div className="font-serif font-bold text-base text-[#6A1B1A] mt-0.5 notranslate">
                      {(currentUser.points ?? userPoints).toLocaleString('vi-VN')} điểm
                    </div>
                  </div>
                  <div className="bg-white/80 p-2.5 rounded-xl border border-neutral-200">
                    <div className="text-[11px] text-neutral-500">Tổng chuyến thuê</div>
                    <div className="font-serif font-bold text-base text-[#6A1B1A] mt-0.5">
                      {currentUser.totalRentals} chuyến
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Navigation Links */}
              <div className="space-y-2">
                <button
                  onClick={() => {
                    onNavigateTab('tai-khoan');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-[#FFF8E6] to-[#FFFDF9] hover:bg-[#FAF0D4] border border-[#D4AF37] text-xs font-bold text-[#6A1B1A] transition-colors cursor-pointer group shadow-xs"
                >
                  <span className="flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-[#6A1B1A]" />
                    <span>Mở Tài Khoản Của Tôi (8 Trang Quản Lý)</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6A1B1A] group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    onNavigateTab('nap-diem');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-semibold text-neutral-800 transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                    <span>Nạp Tiền &amp; Quản Lý Ví Điểm Thưởng</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-1 transition-transform" />
                </button>

                <button
                  onClick={() => {
                    onNavigateTab('active-rentals');
                    onClose();
                  }}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-200 text-xs font-semibold text-neutral-800 transition-colors cursor-pointer group"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#D4AF37]" />
                    <span>Theo Dõi Xe Đang Thuê</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-1 transition-transform" />
                </button>

                {(currentUser.role === 'admin' || currentUser.role === 'mod') && (
                  <button
                    onClick={() => {
                      onNavigateTab('admin');
                      onClose();
                    }}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[#521312] hover:bg-[#6A1B1A] border border-[#D4AF37] text-xs font-semibold text-[#F6DD86] transition-colors cursor-pointer group"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                      <span>Mở Bảng Quản Trị Admin ({currentUser.role.toUpperCase()})</span>
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37] group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>

              {/* Logout Button */}
              <button
                onClick={() => {
                  onLogout();
                  onClose();
                }}
                className="w-full py-2.5 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer mt-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng Xuất Tài Khoản</span>
              </button>
            </div>
          ) : (
            /* Login / Register / OTP / Forgot Form View */
            <div className="space-y-4">
              {/* Auth Mode Switcher Tabs */}
              <div className="grid grid-cols-3 gap-1 p-1 bg-neutral-200/70 rounded-xl text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('standard');
                    setErrorMessage('');
                    setInfoMessage('');
                  }}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    authMode === 'standard' || authMode === 'forgot'
                      ? 'bg-[#521312] text-[#F6DD86] shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Mật Khẩu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMessage('');
                    setInfoMessage('');
                  }}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-[#521312] text-[#F6DD86] shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  Đăng Ký Mới
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('otp');
                    setErrorMessage('');
                    setInfoMessage('');
                  }}
                  className={`py-2 rounded-lg transition-all cursor-pointer ${
                    authMode === 'otp'
                      ? 'bg-[#521312] text-[#F6DD86] shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  SMS OTP
                </button>
              </div>

              {infoMessage && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  {infoMessage}
                </div>
              )}

              {authMode === 'forgot' ? (
                <form onSubmit={handleForgotSubmit} className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#6A1B1A] uppercase tracking-wider">
                      Khôi phục mật khẩu qua Email
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode('standard');
                        setErrorMessage('');
                      }}
                      className="text-[11px] font-semibold text-[#6A1B1A] hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" /> Quay lại
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                      Email đã đăng ký *
                    </label>
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                      disabled={resetStep === 'confirm'}
                    />
                  </div>

                  {resetStep === 'confirm' && (
                    <>
                      {sandboxResetHint && (
                        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                          Mã xác nhận Sandbox: <strong className="font-mono">{sandboxResetHint}</strong>
                        </div>
                      )}
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          Mã xác nhận 6 số *
                        </label>
                        <input
                          type="text"
                          value={resetCode}
                          onChange={(e) => setResetCode(e.target.value)}
                          placeholder="Nhập mã 6 số"
                          className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm font-mono bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          Mật khẩu mới *
                        </label>
                        <input
                          type="password"
                          value={newResetPassword}
                          onChange={(e) => setNewResetPassword(e.target.value)}
                          placeholder="Tối thiểu 6 ký tự"
                          className="w-full px-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                        />
                      </div>
                    </>
                  )}

                  {errorMessage && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md cursor-pointer"
                  >
                    {isSubmitting
                      ? 'ĐANG XỬ LÝ...'
                      : resetStep === 'request'
                      ? 'TẠO MÃ KHÔI PHỤC'
                      : 'XÁC NHẬN ĐẶT LẠI MẬT KHẨU'}
                  </button>
                </form>
              ) : authMode === 'otp' ? (
                step === 'phone' ? (
                  <form onSubmit={handleSendOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                        Số Điện Thoại Nhận OTP (Sandbox)
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                          <Phone className="w-4 h-4" />
                        </div>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Ví dụ: 0934 355 577"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] text-sm font-medium bg-white"
                          autoFocus
                        />
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-1">
                        Chế độ OTP Sandbox cho phép dùng mã kiểm thử <strong>888888</strong>.
                      </p>
                    </div>

                    {errorMessage && (
                      <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                        {errorMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      {isSubmitting ? 'ĐANG GỬI MÃ...' : 'TIẾP TỤC NHẬN MÃ OTP'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider">
                          Nhập Mã OTP 6 Chữ Số
                        </label>
                        <button
                          type="button"
                          onClick={() => setStep('phone')}
                          className="text-[11px] text-[#6A1B1A] font-semibold hover:underline cursor-pointer"
                        >
                          Đổi số điện thoại
                        </button>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400">
                          <KeyRound className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          maxLength={6}
                          value={otp}
                          onChange={(e) => setOtp(e.target.value)}
                          placeholder="Nhập 888888"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-[#D4AF37] text-sm font-mono tracking-widest text-center bg-white font-bold"
                          autoFocus
                        />
                      </div>

                      <div className="flex items-center justify-between mt-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setOtp('888888')}
                          className="text-[11px] font-bold text-[#6A1B1A] hover:underline cursor-pointer flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Điền mã Sandbox: 888888</span>
                        </button>

                        {countdown > 0 ? (
                          <span className="text-[11px] text-neutral-400">
                            Gửi lại sau {countdown}s
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSendOtp()}
                            className="text-[11px] font-semibold text-[#6A1B1A] hover:underline cursor-pointer"
                          >
                            Gửi lại OTP
                          </button>
                        )}
                      </div>
                    </div>

                    {errorMessage && (
                      <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                        {errorMessage}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
                    >
                      {isSubmitting ? 'ĐANG XÁC THỰC...' : 'XÁC NHẬN & ĐĂNG NHẬP'}
                    </button>
                  </form>
                )
              ) : (
                /* Standard Login or Registration Form */
                <form onSubmit={handleStandardAuthSubmit} className="space-y-3">
                  {authMode === 'register' ? (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          Họ và Tên *
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Nguyễn Văn A"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          Số Điện Thoại *
                        </label>
                        <div className="relative">
                          <Phone className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0901234567"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          Email *
                        </label>
                        <div className="relative">
                          <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="email@example.com"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                          CCCD / Hộ chiếu (Tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={idCard}
                          onChange={(e) => setIdCard(e.target.value)}
                          placeholder="0770..."
                          className="w-full px-3 py-2 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                        />
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1">
                        Email hoặc Số Điện Thoại *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="email@example.com hoặc 0934 355 577"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
                        Mật Khẩu *
                      </label>
                      {authMode === 'standard' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('forgot');
                            setResetStep('request');
                            setErrorMessage('');
                            setInfoMessage('');
                          }}
                          className="text-[11px] font-semibold text-[#6A1B1A] hover:underline cursor-pointer"
                        >
                          Quên mật khẩu?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Tối thiểu 6 ký tự"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-neutral-300 focus:ring-2 focus:ring-[#D4AF37] text-sm bg-white"
                      />
                    </div>
                  </div>

                  {errorMessage && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="golden-shine w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#F6DD86] to-[#C5A059] text-[#521312] text-xs font-serif font-bold uppercase tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    {isSubmitting
                      ? 'ĐANG XỬ LÝ...'
                      : authMode === 'register'
                      ? 'HOÀN TẤT ĐĂNG KÝ TÀI KHOẢN'
                      : 'ĐĂNG NHẬP TÀI KHOẢN'}
                  </button>
                </form>
              )}

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-neutral-200" />
                <span className="flex-shrink mx-3 text-[11px] uppercase text-neutral-400 font-semibold">
                  Hoặc đăng nhập nhanh
                </span>
                <div className="flex-grow border-t border-neutral-200" />
              </div>

              <div className="space-y-2">
                {/* Google Sign-In Button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isSubmitting}
                  className="w-full py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-xs"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  <span>Tiếp Tục Với Google</span>
                </button>

                {/* One-touch Demo Logins */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleQuickDemoLogin}
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-3 rounded-xl border border-[#D4AF37] text-[#521312] bg-[#FDF9F0] hover:bg-[#F6DD86]/30 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <User className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>Demo Khách VIP</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleQuickAdminLogin}
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-3 rounded-xl border border-[#6A1B1A] text-[#FAF8F5] bg-[#6A1B1A] hover:bg-[#521312] text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span>Demo Admin / MOD</span>
                  </button>
                </div>
              </div>

              {/* Security Assurance */}
              <div className="pt-2 text-center text-[11px] text-neutral-500 border-t border-neutral-200">
                ✦ Tài khoản mới đăng ký luôn bắt đầu với 0 đơn &amp; 0 điểm · Không giữ CCCD gốc ✦
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
