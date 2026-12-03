import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import ExcelJS from 'exceljs';
import { createServer as createViteServer } from 'vite';
import {
  createStore,
  hashPassword,
  verifyPassword,
  normalizePhone,
  toPublicUser,
  StoredUser
} from './server/store';
import type { RentalBooking, GpayPaymentStatus } from './src/types/rental';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key fallback prevents hardcoded signing secrets in source code
const TOKEN_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const GPAY_CONFIGURED = Boolean(
  process.env.GPAY_MERCHANT_ID?.trim() && process.env.GPAY_API_KEY?.trim()
);
const GOOGLE_OAUTH_CONFIGURED = Boolean(
  process.env.GOOGLE_OAUTH_CLIENT_ID?.trim() &&
    process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim()
);

const store = createStore();

interface TokenPayload {
  sub: string;
  role: 'customer' | 'mod' | 'admin';
  ver: number;
  jti: string;
  exp: number;
}

interface AuthedRequest extends Request {
  authUser?: StoredUser;
  authTokenJti?: string;
}

function signAuthToken(user: StoredUser): string {
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    ver: user.tokenVersion,
    jti: crypto.randomUUID(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyAuthToken(token: string): TokenPayload | null {
  try {
    const [encoded, sig] = token.split('.');
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac('sha256', TOKEN_SECRET)
      .update(encoded)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!payload.sub || !payload.exp || payload.exp < Date.now()) return null;
    if (store.revokedTokens.has(payload.jti)) return null;
    return payload;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
    return;
  }
  const token = authHeader.slice(7).trim();
  const payload = verifyAuthToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
    return;
  }
  const user = store.users.find((u) => u.id === payload.sub);
  if (!user || user.tokenVersion !== payload.ver) {
    res.status(401).json({ error: 'Phiên đăng nhập đã hết hiệu lực.' });
    return;
  }
  req.authUser = user;
  req.authTokenJti = payload.jti;
  next();
}

function requireRole(roles: Array<'customer' | 'mod' | 'admin'>) {
  return (req: AuthedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser) {
      res.status(401).json({ error: 'Chưa xác thực người dùng.' });
      return;
    }
    if (!roles.includes(req.authUser.role)) {
      res.status(403).json({
        error: 'Tài khoản không có quyền truy cập khu vực quản trị nội bộ.'
      });
      return;
    }
    next();
  };
}

function getAppBaseUrl(req: Request): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl !== 'MY_APP_URL') {
    return envUrl.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function getOwnedBookings(user: StoredUser): RentalBooking[] {
  return store.bookings.filter((b) => b.ownerUserId === user.id);
}

function calculateBookingPricing(
  vehiclePricePerDay: number,
  vehicleDeposit: number,
  startMs: number,
  endMs: number,
  surchargeAmount: number,
  pointsUsedRequested: number,
  availableUserPoints: number
) {
  const diffHours = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60)));
  const totalDays = Math.max(1, Math.ceil(diffHours / 24));
  const subtotal = vehiclePricePerDay * totalDays;
  const promoDiscount =
    totalDays >= 3
      ? Math.round(
          (subtotal * (store.systemConfig.promoDiscount3DaysPercent ?? 10)) / 100
        )
      : 0;
  const maxUsablePoints = Math.min(
    Math.max(0, Math.floor(pointsUsedRequested)),
    availableUserPoints,
    Math.floor((subtotal - promoDiscount) / store.systemConfig.pointValueVnd)
  );
  const pointDiscountVnd = maxUsablePoints * store.systemConfig.pointValueVnd;
  const rentalCostAfterDiscount = Math.max(0, subtotal - promoDiscount - pointDiscountVnd);
  const safeSurcharge = Math.max(0, Math.round(surchargeAmount || 0));
  const totalAmount = rentalCostAfterDiscount + safeSurcharge;
  const pointsEarned = Math.max(
    1,
    Math.round(
      (rentalCostAfterDiscount / store.systemConfig.pointValueVnd) *
        (store.systemConfig.rewardRatePercent / 100)
    )
  );

  return {
    totalDays,
    subtotal,
    discountAmount: promoDiscount + pointDiscountVnd,
    surchargeAmount: safeSurcharge,
    totalAmount,
    depositAmount: vehicleDeposit,
    pointsUsed: maxUsablePoints,
    pointsEarned
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Baseline security headers (no X-Frame-Options so AI Studio preview iframe works seamlessly)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (
      req.path.startsWith('/api/admin') ||
      req.path.startsWith('/api/customer') ||
      req.path === '/tai-khoan' ||
      req.path === '/admin'
    ) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    }
    next();
  });

  // ---------------------------------------------------------------------------
  // 1. HEALTH & CAPABILITIES
  // ---------------------------------------------------------------------------
  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      serverNowMs: Date.now(),
      gpayMode: GPAY_CONFIGURED ? 'live' : 'sandbox',
      gpayConfigured: GPAY_CONFIGURED,
      googleOAuthConfigured: GOOGLE_OAUTH_CONFIGURED
    });
  });

  // ---------------------------------------------------------------------------
  // 2. AUTHENTICATION & PASSWORD LIFECYCLE
  // ---------------------------------------------------------------------------
  app.post('/api/auth/register', (req, res) => {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const idCard = String(req.body?.idCard || '').trim();

    if (!name || name.length < 2) {
      res.status(400).json({ error: 'Vui lòng nhập họ và tên hợp lệ.' });
      return;
    }
    const cleanPhone = normalizePhone(phone);
    if (cleanPhone.length < 9 || cleanPhone.length > 12) {
      res.status(400).json({ error: 'Số điện thoại không hợp lệ (9–12 chữ số).' });
      return;
    }
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Mật khẩu cần tối thiểu 6 ký tự.' });
      return;
    }

    const exists = store.users.find(
      (u) =>
        u.email.toLowerCase() === email ||
        normalizePhone(u.phone) === cleanPhone
    );
    if (exists) {
      res.status(409).json({
        error: 'Email hoặc số điện thoại này đã được đăng ký tài khoản.'
      });
      return;
    }

    // Real customer accounts strictly start with 0 bookings, 0 points, role='customer'
    const newUser: StoredUser = {
      id: `user-${crypto.randomUUID()}`,
      name,
      phone,
      email,
      idCard,
      passwordHash: hashPassword(password),
      points: 0,
      tier: 'Bạc',
      totalRentals: 0,
      joinDate: new Date().toLocaleDateString('vi-VN'),
      authProvider: 'password',
      role: 'customer',
      tokenVersion: 1,
      reminderEnabled: true,
      isDemoAccount: false
    };

    store.users.push(newUser);
    store.notifications.unshift({
      id: `notif-${Date.now()}`,
      ownerUserId: newUser.id,
      title: 'Chào mừng thành viên mới Hoàng Anh Vũng Tàu',
      message:
        'Tài khoản của bạn đã sẵn sàng. Đặt chuyến xe đầu tiên để bắt đầu tích điểm Hoàng Kim.',
      date: 'Vừa xong',
      isRead: false,
      type: 'system'
    });

    const token = signAuthToken(newUser);
    res.status(201).json({
      token,
      user: toPublicUser(newUser),
      serverNowMs: Date.now()
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const identifier = String(req.body?.identifier || req.body?.phone || req.body?.email || '')
      .trim()
      .toLowerCase();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      res.status(400).json({ error: 'Vui lòng nhập email/số điện thoại và mật khẩu.' });
      return;
    }

    const cleanPhone = normalizePhone(identifier);
    const user = store.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        (cleanPhone.length >= 9 && normalizePhone(u.phone) === cleanPhone)
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Thông tin đăng nhập hoặc mật khẩu không chính xác.' });
      return;
    }

    const token = signAuthToken(user);
    res.json({
      token,
      user: toPublicUser(user),
      serverNowMs: Date.now()
    });
  });

  // Sandbox OTP login or Demo quick accounts (explicitly flagged as Sandbox/Demo)
  app.post('/api/auth/sandbox-login', (req, res) => {
    const mode = String(req.body?.mode || '');

    if (mode === 'vip_customer') {
      const vip = store.users.find((u) => u.id === 'user-demo-vip');
      if (!vip) {
        res.status(404).json({ error: 'Không tìm thấy tài khoản demo.' });
        return;
      }
      res.json({
        token: signAuthToken(vip),
        user: toPublicUser(vip),
        sandboxNotice: 'Đang sử dụng tài khoản Khách VIP Demo để trải nghiệm dữ liệu mẫu.'
      });
      return;
    }

    if (mode === 'google_demo') {
      const gUser = store.users.find((u) => u.id === 'user-demo-google');
      if (!gUser) {
        res.status(404).json({ error: 'Không tìm thấy tài khoản Google demo.' });
        return;
      }
      res.json({
        token: signAuthToken(gUser),
        user: toPublicUser(gUser),
        sandboxNotice:
          'Đăng nhập Google đang chạy ở chế độ Sandbox Preview do chưa cấu hình GOOGLE_OAUTH_CLIENT_ID.'
      });
      return;
    }

    if (mode === 'admin_demo') {
      const adminPassInput = String(req.body?.adminPasscode || '').trim();
      const configuredPass = process.env.ADMIN_PASSCODE?.trim();
      if (configuredPass && adminPassInput !== configuredPass) {
        res.status(403).json({ error: 'Mã xác thực Quản trị viên nội bộ không hợp lệ.' });
        return;
      }
      const adminUser = store.users.find((u) => u.id === 'user-demo-admin');
      if (!adminUser) {
        res.status(404).json({ error: 'Không tìm thấy tài khoản quản trị.' });
        return;
      }
      res.json({
        token: signAuthToken(adminUser),
        user: toPublicUser(adminUser)
      });
      return;
    }

    // OTP Sandbox: phone + code === '888888'
    if (mode === 'otp_sandbox') {
      const phone = String(req.body?.phone || '').trim();
      const otp = String(req.body?.otp || '').trim();
      const cleanPhone = normalizePhone(phone);
      if (cleanPhone.length < 9 || otp !== '888888') {
        res.status(400).json({ error: 'Số điện thoại hoặc mã OTP test (888888) chưa hợp lệ.' });
        return;
      }
      let user = store.users.find((u) => normalizePhone(u.phone) === cleanPhone);
      if (!user) {
        user = {
          id: `user-${crypto.randomUUID()}`,
          name: `Khách ${phone}`,
          phone,
          email: '',
          idCard: '',
          passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
          points: 0,
          tier: 'Bạc',
          totalRentals: 0,
          joinDate: new Date().toLocaleDateString('vi-VN'),
          authProvider: 'otp',
          role: 'customer',
          tokenVersion: 1,
          reminderEnabled: true,
          isDemoAccount: false
        };
        store.users.push(user);
      }
      res.json({
        token: signAuthToken(user),
        user: toPublicUser(user),
        sandboxNotice: 'Xác thực SMS OTP chạy ở chế độ Sandbox (mã kiểm thử 888888).'
      });
      return;
    }

    res.status(400).json({ error: 'Chế độ đăng nhập sandbox không hợp lệ.' });
  });

  app.post('/api/auth/forgot-password', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Vui lòng nhập email đã đăng ký.' });
      return;
    }
    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.json({
        ok: true,
        message: 'Nếu email tồn tại trong hệ thống, mã khôi phục đã được tạo.',
        sandboxOtpHint: null
      });
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    store.resetOtps.set(email, { code, expiresAt: Date.now() + 10 * 60 * 1000 });
    res.json({
      ok: true,
      message: 'Đã tạo mã xác nhận khôi phục mật khẩu (hiệu lực 10 phút).',
      sandboxOtpHint: code
    });
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 6) {
      res.status(400).json({ error: 'Mật khẩu mới cần tối thiểu 6 ký tự.' });
      return;
    }

    const entry = store.resetOtps.get(email);
    if (!entry || entry.code !== code || entry.expiresAt < Date.now()) {
      res.status(400).json({ error: 'Mã khôi phục không đúng hoặc đã hết hạn.' });
      return;
    }

    const user = store.users.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      res.status(404).json({ error: 'Không tìm thấy tài khoản.' });
      return;
    }

    user.passwordHash = hashPassword(newPassword);
    user.tokenVersion += 1;
    store.resetOtps.delete(email);
    res.json({ ok: true, message: 'Đã đặt lại mật khẩu thành công. Vui lòng đăng nhập lại.' });
  });

  app.post('/api/auth/change-password', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');

    if (newPassword.length < 6) {
      res.status(400).json({ error: 'Mật khẩu mới cần tối thiểu 6 ký tự.' });
      return;
    }
    if (user.authProvider === 'password' && !verifyPassword(currentPassword, user.passwordHash)) {
      res.status(400).json({ error: 'Mật khẩu hiện tại không chính xác.' });
      return;
    }

    user.passwordHash = hashPassword(newPassword);
    user.authProvider = 'password';
    user.tokenVersion += 1;
    const freshToken = signAuthToken(user);
    res.json({
      ok: true,
      token: freshToken,
      user: toPublicUser(user),
      message: 'Đổi mật khẩu thành công. Phiên cũ đã được thu hồi.'
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      user: toPublicUser(req.authUser!),
      serverNowMs: Date.now()
    });
  });

  app.post('/api/auth/logout', requireAuth, (req: AuthedRequest, res) => {
    if (req.authTokenJti) {
      store.revokedTokens.add(req.authTokenJti);
    }
    res.json({ ok: true });
  });

  // Google OAuth 2.0 Popup Flow (following OAuth iframe constraints)
  app.get('/api/auth/google/url', (req, res) => {
    if (!GOOGLE_OAUTH_CONFIGURED) {
      res.json({
        configured: false,
        url: null,
        callbackUrl: `${getAppBaseUrl(req)}/auth/callback`
      });
      return;
    }

    const redirectUri = `${getAppBaseUrl(req)}/auth/callback`;
    const state = crypto.randomBytes(16).toString('hex');
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_OAUTH_CLIENT_ID!,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      prompt: 'select_account'
    });

    res.json({
      configured: true,
      url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
      callbackUrl: redirectUri
    });
  });

  app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
    const code = String(req.query.code || '');
    if (!GOOGLE_OAUTH_CONFIGURED || !code) {
      res.status(400).send(`
        <html><body style="font-family:sans-serif;padding:24px;">
          <p>Google OAuth chưa được cấu hình hoàn chỉnh hoặc thiếu mã xác thực.</p>
          <script>if(window.opener){window.opener.postMessage({type:'OAUTH_AUTH_ERROR'},'*');window.close();}</script>
        </body></html>
      `);
      return;
    }

    try {
      const redirectUri = `${getAppBaseUrl(req)}/auth/callback`;
      const tokenResp = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_OAUTH_CLIENT_ID!,
          client_secret: process.env.GOOGLE_OAUTH_CLIENT_SECRET!,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });
      const tokenData = (await tokenResp.json()) as { access_token?: string };
      if (!tokenResp.ok || !tokenData.access_token) {
        throw new Error('Token exchange failed');
      }

      const profileResp = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` }
      });
      const profile = (await profileResp.json()) as {
        sub?: string;
        email?: string;
        email_verified?: boolean;
        name?: string;
      };

      if (!profile.email || !profile.email_verified) {
        throw new Error('Unverified Google email');
      }

      let user = store.users.find(
        (u) =>
          (u.googleSub && u.googleSub === profile.sub) ||
          u.email.toLowerCase() === profile.email!.toLowerCase()
      );
      if (!user) {
        user = {
          id: `user-${crypto.randomUUID()}`,
          name: profile.name || profile.email.split('@')[0],
          phone: '',
          email: profile.email.toLowerCase(),
          idCard: '',
          passwordHash: hashPassword(crypto.randomBytes(16).toString('hex')),
          points: 0,
          tier: 'Bạc',
          totalRentals: 0,
          joinDate: new Date().toLocaleDateString('vi-VN'),
          authProvider: 'google',
          googleSub: profile.sub,
          role: 'customer',
          tokenVersion: 1,
          reminderEnabled: true,
          isDemoAccount: false
        };
        store.users.push(user);
      }

      const sessionToken = signAuthToken(user);
      const safePayload = JSON.stringify({
        type: 'OAUTH_AUTH_SUCCESS',
        token: sessionToken,
        user: toPublicUser(user)
      });

      res.send(`
        <html>
          <body>
            <script>
              if (window.opener) {
                window.opener.postMessage(${safePayload}, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
            <p>Đăng nhập Google thành công. Cửa sổ đang tự động đóng...</p>
          </body>
        </html>
      `);
    } catch {
      res.status(500).send(`
        <html><body>
          <script>if(window.opener){window.opener.postMessage({type:'OAUTH_AUTH_ERROR'},'*');window.close();}</script>
          <p>Không thể hoàn tất đăng nhập Google.</p>
        </body></html>
      `);
    }
  });

  // ---------------------------------------------------------------------------
  // 3. CUSTOMER PORTAL APIs (STRICT OWNERSHIP & NO RENTAL EXTENSION ENDPOINT)
  // ---------------------------------------------------------------------------
  app.get('/api/customer/overview', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const myBookings = getOwnedBookings(user);
    const myTransactions = store.transactions.filter((t) => t.ownerUserId === user.id);
    const myNotifications = store.notifications.filter((n) => n.ownerUserId === user.id);
    const myTickets = store.tickets.filter((t) => t.ownerUserId === user.id);

    const activeStatuses = new Set([
      'active',
      'overdue',
      'waiting_handover',
      'return_requested',
      'pending_confirmation'
    ]);

    const activeOrders = myBookings.filter((b) => activeStatuses.has(b.rentalStatus));
    const completedOrders = myBookings.filter((b) => b.rentalStatus === 'completed');
    const totalPaidVnd = myBookings.reduce(
      (sum, b) =>
        sum +
        (b.paidAmount !== undefined
          ? b.paidAmount
          : b.paymentStatus === 'paid'
          ? b.totalAmount
          : 0),
      0
    );

    // Monthly spending chart built strictly from real customer bookings
    const monthBuckets = new Map<string, number>();
    for (const b of myBookings) {
      if (b.rentalStatus === 'cancelled') continue;
      const ym = (b.startDate || '').slice(0, 7) || new Date().toISOString().slice(0, 7);
      monthBuckets.set(ym, (monthBuckets.get(ym) || 0) + b.totalAmount);
    }
    const monthlySpending = Array.from(monthBuckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, amount]) => ({ month, amount }));

    res.json({
      serverNowMs: Date.now(),
      user: toPublicUser(user),
      kpis: {
        activeCount: activeOrders.length,
        completedCount: completedOrders.length,
        pointsBalance: user.points,
        totalPaidVnd
      },
      monthlySpending,
      bookings: myBookings,
      transactions: myTransactions,
      notifications: myNotifications,
      tickets: myTickets,
      vehicles: store.vehicles
    });
  });

  app.get('/api/customer/bookings', requireAuth, (req: AuthedRequest, res) => {
    res.json({
      serverNowMs: Date.now(),
      bookings: getOwnedBookings(req.authUser!)
    });
  });

  app.get('/api/customer/bookings/:id', requireAuth, (req: AuthedRequest, res) => {
    const booking = store.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Không tìm thấy đơn thuê xe.' });
      return;
    }
    if (
      booking.ownerUserId !== req.authUser!.id &&
      req.authUser!.role !== 'admin' &&
      req.authUser!.role !== 'mod'
    ) {
      res.status(403).json({ error: 'Bạn không có quyền truy cập đơn thuê của người khác.' });
      return;
    }
    res.json({ booking, serverNowMs: Date.now() });
  });

  app.post('/api/customer/bookings', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const vehicleId = String(req.body?.vehicleId || '');
    const startDate = String(req.body?.startDate || '');
    const endDate = String(req.body?.endDate || '');
    const startTime = String(req.body?.startTime || '08:00');
    const endTime = String(req.body?.endTime || '18:00');
    const bookingMode =
      req.body?.bookingMode === 'direct_no_topup' ? 'direct_no_topup' : 'wallet_online';
    const paymentMethod = String(
      req.body?.paymentMethod || (bookingMode === 'direct_no_topup' ? 'cash' : 'gpay')
    );
    const pointsUsedRequested = Number(req.body?.pointsUsed || 0);
    const surchargeAmount = Number(req.body?.surchargeAmount || 0);
    const deliveryNotes = String(req.body?.notes || '').trim();
    const customerName = String(req.body?.customerName || user.name).trim();
    const customerPhone = String(req.body?.customerPhone || user.phone).trim();
    const customerEmail = String(req.body?.customerEmail || user.email).trim();
    const customerIdCard = String(req.body?.customerIdCard || user.idCard || '').trim();

    const vehicle = store.vehicles.find((v) => v.id === vehicleId);
    if (!vehicle) {
      res.status(404).json({ error: 'Không tìm thấy phương tiện đã chọn.' });
      return;
    }
    if (vehicle.status === 'maintenance') {
      res.status(409).json({ error: 'Phương tiện đang bảo trì kỹ thuật, vui lòng chọn xe khác.' });
      return;
    }

    const startMs = new Date(`${startDate}T${startTime}:00`).getTime();
    const endMs = new Date(`${endDate}T${endTime}:00`).getTime();
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      res.status(400).json({ error: 'Thời gian trả xe phải sau thời gian nhận xe.' });
      return;
    }

    // Server-side availability & duplicate-slot overlap check
    const conflict = store.bookings.find((b) => {
      if (b.vehicleId !== vehicle.id) return false;
      if (b.rentalStatus === 'completed' || b.rentalStatus === 'cancelled') return false;
      const bStart = new Date(`${b.startDate}T${b.startTime || '08:00'}:00`).getTime();
      const bEnd = b.endTimestamp || new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
      return startMs < bEnd && endMs > bStart;
    });

    if (conflict) {
      res.status(409).json({
        error: `Xe ${vehicle.name} (${vehicle.plateNumber}) đã có lịch đặt trùng trong khung giờ này (${conflict.bookingCode}).`
      });
      return;
    }

    const pricing = calculateBookingPricing(
      vehicle.pricePerDay,
      vehicle.deposit,
      startMs,
      endMs,
      surchargeAmount,
      pointsUsedRequested,
      user.points
    );

    const bookingCode = `HA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const isDirect = bookingMode === 'direct_no_topup';
    const isGpayOnline = !isDirect && paymentMethod === 'gpay';

    const gpayTxId = isGpayOnline
      ? `GPAY-${GPAY_CONFIGURED ? 'LIVE' : 'SBX'}-${Date.now().toString().slice(-6)}`
      : undefined;

    const paidAmount = isDirect || isGpayOnline ? 0 : pricing.totalAmount;
    const gpayTx = gpayTxId
      ? {
          txId: gpayTxId,
          orderCode: bookingCode,
          amount: pricing.totalAmount,
          rentalCost: pricing.subtotal - pricing.discountAmount,
          depositAmount: pricing.depositAmount,
          surchargeAmount: pricing.surchargeAmount,
          status: 'unpaid' as GpayPaymentStatus,
          method: GPAY_CONFIGURED ? 'GPAY Gateway' : 'GPAY Gateway (Sandbox)',
          mode: (GPAY_CONFIGURED ? 'live' : 'sandbox') as 'live' | 'sandbox',
          updatedAt: new Date().toISOString()
        }
      : undefined;

    const newBooking: RentalBooking = {
      id: `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      bookingCode,
      ownerUserId: user.id,
      customerName,
      customerPhone,
      customerEmail,
      customerIdCard: customerIdCard || 'Đối chiếu khi nhận xe',
      vehicleId: vehicle.id,
      vehicleName: vehicle.name,
      plateNumber: vehicle.plateNumber,
      category: vehicle.category,
      startDate,
      endDate,
      startTime,
      endTime,
      endTimestamp: endMs,
      totalDays: pricing.totalDays,
      dailyRate: vehicle.pricePerDay,
      subtotal: pricing.subtotal,
      discountAmount: pricing.discountAmount,
      surchargeAmount: pricing.surchargeAmount,
      totalAmount: pricing.totalAmount,
      depositAmount: pricing.depositAmount,
      paidAmount,
      remainingAmount: Math.max(0, pricing.totalAmount - paidAmount),
      pointsEarned: pricing.pointsEarned,
      pointsUsed: pricing.pointsUsed,
      pointsCredited: false,
      bookingMode,
      paymentMethod: paymentMethod as RentalBooking['paymentMethod'],
      paymentStatus: isDirect || isGpayOnline ? 'pending' : 'paid',
      gpayTransaction: gpayTx,
      rentalStatus: isDirect ? 'pending_confirmation' : 'active',
      reminderEnabled: true,
      helmetCount: Number(req.body?.helmetCount ?? 2),
      hasPhoneHolder: Boolean(req.body?.hasPhoneHolder ?? true),
      hasRaincoat: Boolean(req.body?.hasRaincoat ?? true),
      latitude: 10.3396,
      longitude: 107.0837,
      locationLabel: deliveryNotes || '119/7 Hoàng Hoa Thám, Vũng Tàu',
      lastLocationUpdatedAt: 'Vừa tạo đơn',
      notes: deliveryNotes || 'Nhận xe tại cửa hàng Hoàng Anh 119/7 Hoàng Hoa Thám',
      createdAt: new Date().toISOString()
    };

    if (pricing.pointsUsed > 0) {
      user.points = Math.max(0, user.points - pricing.pointsUsed);
      store.transactions.unshift({
        id: `tx-${Date.now()}-redeem`,
        ownerUserId: user.id,
        date: new Date().toLocaleString('vi-VN'),
        type: 'redeem',
        points: -pricing.pointsUsed,
        description: `Sử dụng điểm cho đơn thuê ${bookingCode}`,
        bookingCode,
        status: 'completed',
        paymentChannel: 'WALLET'
      });
    }

    if (gpayTx) {
      store.gpayTransactions.set(gpayTx.txId, {
        ...gpayTx,
        ownerUserId: user.id,
        bookingId: newBooking.id
      });
    }

    user.totalRentals += 1;
    store.bookings.unshift(newBooking);

    if (newBooking.rentalStatus === 'active') {
      vehicle.status = 'rented';
    }

    store.notifications.unshift({
      id: `notif-${Date.now()}`,
      ownerUserId: user.id,
      title: `Đã tạo đơn thuê ${bookingCode}`,
      message: isGpayOnline
        ? `Đơn ${bookingCode} (${vehicle.name}) đã tạo. Vui lòng hoàn tất thanh toán GPAY tại mục Ví điểm & Thanh toán.`
        : isDirect
        ? `Yêu cầu đặt xe trực tiếp ${bookingCode} đang chờ cửa hàng xác nhận.`
        : `Đơn ${bookingCode} đang hoạt động. Hạn trả xe: ${endTime} ngày ${endDate}.`,
      date: 'Vừa xong',
      isRead: false,
      type: 'booking'
    });

    res.status(201).json({
      booking: newBooking,
      user: toPublicUser(user),
      serverNowMs: Date.now()
    });
  });

  // Reminder preference ONLY — strictly NO rental extension endpoint per policy
  app.patch('/api/customer/bookings/:id/reminder', requireAuth, (req: AuthedRequest, res) => {
    const booking = store.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Không tìm thấy đơn thuê.' });
      return;
    }
    if (booking.ownerUserId !== req.authUser!.id) {
      res.status(403).json({ error: 'Không có quyền thay đổi đơn thuê của người khác.' });
      return;
    }
    booking.reminderEnabled = Boolean(req.body?.reminderEnabled);
    res.json({ ok: true, booking });
  });

  app.post('/api/customer/bookings/:id/return-request', requireAuth, (req: AuthedRequest, res) => {
    const booking = store.bookings.find((b) => b.id === req.params.id);
    if (!booking) {
      res.status(404).json({ error: 'Không tìm thấy đơn thuê.' });
      return;
    }
    if (booking.ownerUserId !== req.authUser!.id) {
      res.status(403).json({ error: 'Không có quyền thao tác trên đơn của người khác.' });
      return;
    }
    booking.rentalStatus = 'return_requested';
    booking.returnLocation = String(req.body?.returnLocation || '119/7 Hoàng Hoa Thám, Vũng Tàu');
    booking.returnNotes = String(req.body?.returnNotes || '');
    res.json({ ok: true, booking });
  });

  // Read-only Vehicle Maintenance & Oil Check for Customer
  app.get('/api/customer/vehicles/maintenance', requireAuth, (req: AuthedRequest, res) => {
    const myBookings = getOwnedBookings(req.authUser!);
    const rentedVehicleIds = new Set(myBookings.map((b) => b.vehicleId));

    const items = store.vehicles
      .filter((v) => v.category !== 'speaker')
      .map((v) => {
        const isEv = v.category === 'electric_bike';
        const usedKm = isEv ? 0 : Math.max(0, v.currentKm - v.lastOilChangeKm);
        const remainingKm = isEv ? v.oilChangeIntervalKm : v.oilChangeIntervalKm - usedKm;
        let alertLevel: 'safe' | 'due_soon' | 'overdue' = 'safe';
        if (!isEv) {
          if (remainingKm <= 0) alertLevel = 'overdue';
          else if (remainingKm <= 250) alertLevel = 'due_soon';
        }
        return {
          id: v.id,
          name: v.name,
          plateNumber: v.plateNumber,
          category: v.category,
          type: v.type,
          status: v.status,
          isCustomerRentedVehicle: rentedVehicleIds.has(v.id),
          currentKm: v.currentKm,
          lastOilChangeKm: v.lastOilChangeKm,
          oilChangeIntervalKm: v.oilChangeIntervalKm,
          nextOilChangeKm: isEv ? null : v.lastOilChangeKm + v.oilChangeIntervalKm,
          usedKm,
          remainingKm,
          alertLevel,
          lastOilChangeDate: v.lastOilChangeDate || null,
          odoUpdatedAt: v.odoUpdatedAt || 'Cập nhật tại cửa hàng',
          dataSource:
            v.oilDataSource ||
            'Nhân viên kỹ thuật Hoàng Anh cập nhật thủ công tại cửa hàng (không phải cảm biến thời gian thực).',
          evCheckData: v.evCheckData || null
        };
      });

    res.json({
      readOnlyForCustomer: true,
      serverNowMs: Date.now(),
      vehicles: items
    });
  });

  // ---------------------------------------------------------------------------
  // 4. GPAY PAYMENT ARCHITECTURE (IDEMPOTENT SANDBOX & VERIFIED WEBHOOK)
  // ---------------------------------------------------------------------------
  app.post('/api/customer/payments/gpay/create', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const bookingId = req.body?.bookingId ? String(req.body.bookingId) : undefined;
    const topupPackageAmount = req.body?.topupAmount ? Number(req.body.topupAmount) : 0;
    const method = String(req.body?.method || 'GPAY VietQR');
    const idempotencyKey = String(
      req.headers['idempotency-key'] || req.body?.idempotencyKey || ''
    ).trim();

    if (idempotencyKey && store.idempotencyLocks.has(idempotencyKey)) {
      const existingTxId = store.idempotencyLocks.get(idempotencyKey)!;
      const existingTx = store.gpayTransactions.get(existingTxId);
      if (existingTx && existingTx.ownerUserId === user.id) {
        res.json({
          transaction: existingTx,
          idempotentReplay: true,
          gpayMode: GPAY_CONFIGURED ? 'live' : 'sandbox'
        });
        return;
      }
    }

    let amount = 0;
    let orderCode = '';
    let rentalCost = 0;
    let depositAmount = 0;
    let surchargeAmount = 0;
    let topupPoints = 0;

    if (bookingId) {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        res.status(404).json({ error: 'Không tìm thấy đơn thuê xe để thanh toán.' });
        return;
      }
      if (booking.ownerUserId !== user.id) {
        res.status(403).json({ error: 'Không có quyền thanh toán đơn của tài khoản khác.' });
        return;
      }
      if (booking.paymentStatus === 'paid' && booking.gpayTransaction?.status === 'paid') {
        res.json({
          transaction: booking.gpayTransaction,
          booking,
          alreadyPaid: true,
          gpayMode: GPAY_CONFIGURED ? 'live' : 'sandbox'
        });
        return;
      }
      rentalCost = Math.max(0, booking.subtotal - booking.discountAmount);
      depositAmount = booking.depositAmount;
      surchargeAmount = booking.surchargeAmount || 0;
      amount = booking.remainingAmount ?? booking.totalAmount;
      orderCode = booking.bookingCode;
    } else if (topupPackageAmount >= 50000) {
      amount = Math.round(topupPackageAmount);
      topupPoints = Math.round(amount / store.systemConfig.pointValueVnd);
      orderCode = `NAP-${Date.now().toString().slice(-6)}`;
      rentalCost = amount;
    } else {
      res.status(400).json({ error: 'Thiếu thông tin đơn thuê hoặc số tiền nạp hợp lệ.' });
      return;
    }

    const txId = `GPAY-${GPAY_CONFIGURED ? 'LIVE' : 'SBX'}-${Date.now().toString().slice(-7)}`;
    const txRecord = {
      txId,
      orderCode,
      amount,
      rentalCost,
      depositAmount,
      surchargeAmount,
      status: 'processing' as GpayPaymentStatus,
      method: GPAY_CONFIGURED ? method : `${method} (Sandbox)`,
      mode: (GPAY_CONFIGURED ? 'live' : 'sandbox') as 'live' | 'sandbox',
      idempotencyKey: idempotencyKey || undefined,
      updatedAt: new Date().toISOString(),
      ownerUserId: user.id,
      bookingId,
      topupPoints: topupPoints || undefined
    };

    store.gpayTransactions.set(txId, txRecord);
    if (idempotencyKey) {
      store.idempotencyLocks.set(idempotencyKey, txId);
    }

    if (bookingId) {
      const booking = store.bookings.find((b) => b.id === bookingId);
      if (booking) {
        booking.paymentMethod = 'gpay';
        booking.gpayTransaction = txRecord;
      }
    }

    res.status(201).json({
      transaction: txRecord,
      gpayMode: GPAY_CONFIGURED ? 'live' : 'sandbox',
      sandboxNotice: GPAY_CONFIGURED
        ? undefined
        : 'Đang chạy ở chế độ GPAY Sandbox/Demo. Trạng thái giao dịch được xác thực qua endpoint đối soát mô phỏng trên server.'
    });
  });

  function applyGpayOutcome(txId: string, nextStatus: GpayPaymentStatus) {
    const tx = store.gpayTransactions.get(txId);
    if (!tx) return { error: 'Không tìm thấy giao dịch GPAY.', statusCode: 404 as const };

    // Prevent double-crediting or rolling back an already finalized paid transaction
    if (tx.status === 'paid') {
      const booking = tx.bookingId
        ? store.bookings.find((b) => b.id === tx.bookingId)
        : undefined;
      const user = store.users.find((u) => u.id === tx.ownerUserId);
      return {
        transaction: tx,
        booking,
        user: user ? toPublicUser(user) : undefined,
        idempotentAlreadyPaid: true
      };
    }

    tx.status = nextStatus;
    tx.updatedAt = new Date().toISOString();

    const user = store.users.find((u) => u.id === tx.ownerUserId);
    let booking: RentalBooking | undefined;

    if (tx.bookingId) {
      booking = store.bookings.find((b) => b.id === tx.bookingId);
      if (booking) {
        booking.gpayTransaction = {
          txId: tx.txId,
          orderCode: tx.orderCode,
          amount: tx.amount,
          rentalCost: tx.rentalCost,
          depositAmount: tx.depositAmount,
          surchargeAmount: tx.surchargeAmount,
          status: nextStatus,
          method: tx.method,
          mode: tx.mode,
          updatedAt: tx.updatedAt
        };
        if (nextStatus === 'paid') {
          booking.paymentStatus = 'paid';
          booking.paidAmount = booking.totalAmount;
          booking.remainingAmount = 0;
          if (booking.rentalStatus === 'pending_confirmation') {
            booking.rentalStatus = 'waiting_handover';
          }
          store.transactions.unshift({
            id: `tx-pay-${Date.now()}`,
            ownerUserId: tx.ownerUserId,
            date: new Date().toLocaleString('vi-VN'),
            type: 'topup',
            points: 0,
            description: `Thanh toán GPAY đơn thuê ${booking.bookingCode} (${tx.amount.toLocaleString('vi-VN')}đ)`,
            bookingCode: booking.bookingCode,
            status: 'completed',
            amountMoney: tx.amount,
            paymentChannel: 'GPAY',
            mode: tx.mode
          });
        }
      }
    } else if (nextStatus === 'paid' && tx.topupPoints && user) {
      user.points += tx.topupPoints;
      store.transactions.unshift({
        id: `tx-gpay-topup-${Date.now()}`,
        ownerUserId: user.id,
        date: new Date().toLocaleString('vi-VN'),
        type: 'topup',
        points: tx.topupPoints,
        pointsBase: tx.topupPoints,
        pointsBonus: 0,
        description: `Nạp điểm qua GPAY (${tx.amount.toLocaleString('vi-VN')}đ)`,
        status: 'completed',
        amountMoney: tx.amount,
        paymentChannel: 'GPAY',
        mode: tx.mode
      });
    }

    return {
      transaction: tx,
      booking,
      user: user ? toPublicUser(user) : undefined,
      idempotentAlreadyPaid: false
    };
  }

  // Sandbox verification callback (customer-owned only, strictly disabled when live keys configured)
  app.post('/api/customer/payments/gpay/sandbox-simulate', requireAuth, (req: AuthedRequest, res) => {
    if (GPAY_CONFIGURED) {
      res.status(403).json({
        error: 'Chế độ mô phỏng Sandbox bị khóa khi đã cấu hình GPAY Live Merchant.'
      });
      return;
    }
    const txId = String(req.body?.txId || '');
    const nextStatus = req.body?.status as GpayPaymentStatus;
    if (!['paid', 'processing', 'failed'].includes(nextStatus)) {
      res.status(400).json({ error: 'Trạng thái GPAY không hợp lệ.' });
      return;
    }
    const tx = store.gpayTransactions.get(txId);
    if (!tx) {
      res.status(404).json({ error: 'Không tìm thấy giao dịch.' });
      return;
    }
    if (tx.ownerUserId !== req.authUser!.id) {
      res.status(403).json({ error: 'Không có quyền đối soát giao dịch của người khác.' });
      return;
    }

    const result = applyGpayOutcome(txId, nextStatus);
    if ('error' in result) {
      res.status(result.statusCode ?? 400).json({ error: result.error });
      return;
    }
    res.json(result);
  });

  // Live GPAY Webhook with HMAC signature verification
  app.post('/api/customer/payments/gpay/webhook', (req, res) => {
    const webhookSecret = process.env.GPAY_WEBHOOK_SECRET?.trim();
    if (!webhookSecret) {
      res.status(503).json({ error: 'GPAY webhook chưa được cấu hình secret.' });
      return;
    }
    const signature = String(req.headers['x-gpay-signature'] || '');
    const rawPayload = JSON.stringify(req.body || {});
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawPayload)
      .digest('hex');

    const sigBuf = Buffer.from(signature);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(401).json({ error: 'Chữ ký GPAY Webhook không hợp lệ.' });
      return;
    }

    const txId = String(req.body?.txId || '');
    const status = req.body?.status as GpayPaymentStatus;
    if (!['paid', 'processing', 'failed'].includes(status)) {
      res.status(400).json({ error: 'Trạng thái webhook không hợp lệ.' });
      return;
    }
    const result = applyGpayOutcome(txId, status);
    if ('error' in result) {
      res.status(result.statusCode ?? 400).json({ error: result.error });
      return;
    }
    res.json({ ok: true, ...result });
  });

  // ---------------------------------------------------------------------------
  // 5. REAL SERVER-SIDE EXCEL (.XLSX) EXPORT WITH OWNERSHIP & FILTER ENFORCEMENT
  // ---------------------------------------------------------------------------
  app.post('/api/customer/export/excel', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = req.authUser!;
      const scope = String(req.body?.scope || 'history'); // 'history' | 'payments' | 'single'
      const statusFilter = String(req.body?.status || 'all');
      const search = String(req.body?.search || '').trim().toLowerCase();
      const startDate = String(req.body?.startDate || '');
      const endDate = String(req.body?.endDate || '');
      const bookingId = req.body?.bookingId ? String(req.body.bookingId) : undefined;

      const myBookings = getOwnedBookings(user);

      if (scope === 'single' && bookingId) {
        const target = store.bookings.find((b) => b.id === bookingId);
        if (!target) {
          res.status(404).json({ error: 'Không tìm thấy đơn thuê cần xuất Excel.' });
          return;
        }
        if (target.ownerUserId !== user.id) {
          res.status(403).json({ error: 'Không có quyền xuất dữ liệu đơn của khách hàng khác.' });
          return;
        }
      }

      const filteredBookings = myBookings.filter((b) => {
        if (scope === 'single' && bookingId) return b.id === bookingId;
        if (statusFilter !== 'all' && b.rentalStatus !== statusFilter) return false;
        if (startDate && b.startDate < startDate) return false;
        if (endDate && b.endDate > endDate) return false;
        if (search) {
          const hay = `${b.bookingCode} ${b.vehicleName} ${b.plateNumber || ''}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      const workbook = new ExcelJS.Workbook();
      workbook.creator = 'Hoàng Anh Vũng Tàu';
      workbook.created = new Date();

      const sheet = workbook.addWorksheet(
        scope === 'payments' ? 'Lịch sử thanh toán GPAY' : 'Lịch sử thuê xe'
      );

      // Brand Header Banner
      sheet.mergeCells('A1:I1');
      const titleCell = sheet.getCell('A1');
      titleCell.value = 'THUÊ XE MÁY & XE ĐIỆN HOÀNG ANH VŨNG TÀU — BÁO CÁO KHÁCH HÀNG';
      titleCell.font = { bold: true, size: 13, color: { argb: 'FFFFFFFF' } };
      titleCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF6A1B1A' }
      };
      titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
      sheet.getRow(1).height = 28;

      sheet.mergeCells('A2:I2');
      sheet.getCell('A2').value = `Khách hàng: ${user.name} (${user.phone}) | Xuất lúc: ${new Date().toLocaleString('vi-VN')}`;
      sheet.getCell('A2').font = { italic: true, size: 10, color: { argb: 'FF521312' } };
      sheet.getRow(2).height = 20;

      if (scope === 'payments') {
        const headers = [
          'STT',
          'Mã Giao Dịch',
          'Mã Đơn',
          'Ngày Tạo',
          'Nội Dung',
          'Kênh Thanh Toán',
          'Chế Độ',
          'Số Tiền (VNĐ)',
          'Trạng Thái'
        ];
        const hdrRow = sheet.addRow(headers);
        hdrRow.font = { bold: true, color: { argb: 'FF521312' } };
        hdrRow.eachCell((cell) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4E8C1' } };
          cell.border = { bottom: { style: 'thin', color: { argb: 'FFD4AF37' } } };
        });

        const myTxs = store.transactions.filter((t) => t.ownerUserId === user.id);
        myTxs.forEach((tx, idx) => {
          const row = sheet.addRow([
            idx + 1,
            tx.id,
            tx.bookingCode || '—',
            tx.date,
            tx.description,
            tx.paymentChannel || 'WALLET',
            tx.mode === 'live' ? 'Live' : 'Sandbox',
            tx.amountMoney ?? Math.abs(tx.points) * store.systemConfig.pointValueVnd,
            tx.status === 'completed'
              ? 'Thành công'
              : tx.status === 'pending'
              ? 'Đang xử lý'
              : 'Thất bại'
          ]);
          row.getCell(8).numFmt = '#,##0 "đ"';
        });
      } else {
        const headers = [
          'STT',
          'Mã Đơn',
          'Phương Tiện',
          'Biển Số',
          'Thời Gian Nhận',
          'Thời Gian Trả',
          'Tiền Thuê (VNĐ)',
          'Tiền Cọc (VNĐ)',
          'Trạng Thái'
        ];
        const hdrRow = sheet.addRow(headers);
        hdrRow.font = { bold: true, color: { argb: 'FF521312' } };
        hdrRow.eachCell((cell) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF4E8C1' } };
          cell.border = { bottom: { style: 'thin', color: { argb: 'FFD4AF37' } } };
        });

        filteredBookings.forEach((b, idx) => {
          const row = sheet.addRow([
            idx + 1,
            b.bookingCode,
            b.vehicleName,
            b.plateNumber || '—',
            `${b.startTime} ${b.startDate}`,
            `${b.endTime} ${b.endDate}`,
            b.totalAmount,
            b.depositAmount,
            b.rentalStatus
          ]);
          row.getCell(7).numFmt = '#,##0 "đ"';
          row.getCell(8).numFmt = '#,##0 "đ"';
        });
      }

      sheet.columns.forEach((col) => {
        col.width = 22;
      });
      sheet.getColumn(1).width = 8;

      const buffer = await workbook.xlsx.writeBuffer();
      const fileSlug = `HoangAnh_${scope}_${new Date().toISOString().slice(0, 10)}.xlsx`;
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader('Content-Disposition', `attachment; filename="${fileSlug}"`);
      res.send(Buffer.from(buffer));
    } catch (err) {
      console.error('Excel export failed:', err);
      res.status(500).json({ error: 'Không thể tạo tệp Excel vào lúc này.' });
    }
  });

  // ---------------------------------------------------------------------------
  // 6. CUSTOMER PROFILE, NOTIFICATIONS & SUPPORT TICKETS
  // ---------------------------------------------------------------------------
  app.put('/api/customer/profile', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const idCard = String(req.body?.idCard || '').trim();
    const reminderEnabled =
      req.body?.reminderEnabled !== undefined
        ? Boolean(req.body.reminderEnabled)
        : user.reminderEnabled;

    if (name.length >= 2) user.name = name;
    if (normalizePhone(phone).length >= 9) user.phone = phone;
    if (idCard) user.idCard = idCard;
    user.reminderEnabled = reminderEnabled;

    res.json({ ok: true, user: toPublicUser(user) });
  });

  app.post('/api/customer/tickets', requireAuth, (req: AuthedRequest, res) => {
    const user = req.authUser!;
    const title = String(req.body?.title || '').trim();
    const content = String(req.body?.content || '').trim();
    const category = String(req.body?.category || 'other') as
      | 'vehicle_issue'
      | 'payment'
      | 'points'
      | 'delivery'
      | 'deposit_refund'
      | 'service_attitude'
      | 'other';
    const bookingCode = req.body?.bookingCode ? String(req.body.bookingCode).trim() : undefined;

    if (!title || !content) {
      res.status(400).json({ error: 'Vui lòng nhập tiêu đề và nội dung yêu cầu hỗ trợ.' });
      return;
    }

    const ticket = {
      id: `ticket-${Date.now()}`,
      ownerUserId: user.id,
      ticketCode: `TK-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: user.name,
      phone: user.phone,
      email: user.email,
      bookingCode,
      category,
      title,
      content,
      status: 'new' as const,
      createdAt: new Date().toLocaleString('vi-VN'),
      updatedAt: new Date().toLocaleString('vi-VN')
    };

    store.tickets.unshift(ticket);
    res.status(201).json({ ticket });
  });

  app.patch('/api/customer/notifications/:id/read', requireAuth, (req: AuthedRequest, res) => {
    const notif = store.notifications.find(
      (n) => n.id === req.params.id && n.ownerUserId === req.authUser!.id
    );
    if (!notif) {
      res.status(404).json({ error: 'Không tìm thấy thông báo.' });
      return;
    }
    notif.isRead = true;
    res.json({ ok: true });
  });

  // ---------------------------------------------------------------------------
  // 7. INTERNAL ADMIN / STAFF ROUTES (RBAC PROTECTED — 403 FOR CUSTOMERS)
  // ---------------------------------------------------------------------------
  app.get(
    '/api/admin/overview',
    requireAuth,
    requireRole(['admin', 'mod']),
    (_req, res) => {
      res.json({
        totalVehicles: store.vehicles.length,
        totalBookings: store.bookings.length,
        totalCustomers: store.users.filter((u) => u.role === 'customer').length,
        bookings: store.bookings
      });
    }
  );

  app.get(
    '/api/admin/bookings',
    requireAuth,
    requireRole(['admin', 'mod']),
    (_req, res) => {
      res.json({ bookings: store.bookings });
    }
  );

  // ---------------------------------------------------------------------------
  // 8. VITE DEV MIDDLEWARE OR PRODUCTION STATIC SERVING + AMP ROUTE
  // ---------------------------------------------------------------------------
  const publicDir = path.resolve(process.cwd(), 'public');
  const distDir = path.resolve(process.cwd(), 'dist');

  app.get(['/amp', '/amp.html'], (_req, res) => {
    const ampPath = isProduction
      ? path.join(distDir, 'amp.html')
      : path.join(publicDir, 'amp.html');
    if (fs.existsSync(ampPath)) {
      res.sendFile(ampPath);
      return;
    }
    res.status(404).send('AMP page not found');
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hoàng Anh Vũng Tàu server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
