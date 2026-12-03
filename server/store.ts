import crypto from 'node:crypto';
import {
  INITIAL_VEHICLES,
  INITIAL_BOOKINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SUPPORT_TICKETS
} from '../src/data/initialData';
import type {
  Vehicle,
  RentalBooking,
  WalletTransaction,
  AppNotification,
  SupportTicket,
  SystemConfig,
  GpayTransaction,
  GpayPaymentStatus
} from '../src/types/rental';

export interface StoredUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  idCard: string;
  passwordHash: string;
  points: number;
  tier: 'Bạc' | 'Vàng' | 'Kim Cương';
  totalRentals: number;
  joinDate: string;
  authProvider: 'otp' | 'password' | 'google';
  googleSub?: string;
  role: 'customer' | 'mod' | 'admin';
  tokenVersion: number;
  reminderEnabled: boolean;
  isDemoAccount?: boolean;
}

export interface ResetOtpEntry {
  code: string;
  expiresAt: number;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const originalBuf = Buffer.from(originalHex, 'hex');
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
}

export function normalizePhone(phone: string): string {
  return (phone || '').replace(/\D+/g, '');
}

export function toPublicUser(user: StoredUser) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    idCard: user.idCard,
    points: user.points,
    tier: user.tier,
    totalRentals: user.totalRentals,
    joinDate: user.joinDate,
    authProvider: user.authProvider,
    role: user.role,
    reminderEnabled: user.reminderEnabled,
    isDemoAccount: Boolean(user.isDemoAccount)
  };
}

const seedUsers = (): StoredUser[] => {
  const defaultDemoPass = hashPassword(crypto.randomBytes(16).toString('hex'));
  const adminPassSeed = process.env.ADMIN_PASSCODE?.trim();
  const adminPasswordHash = adminPassSeed
    ? hashPassword(adminPassSeed)
    : hashPassword(crypto.randomBytes(16).toString('hex'));

  return [
    {
      id: 'user-demo-vip',
      name: 'Nguyễn Văn Hùng (VIP Vàng)',
      phone: '0934 355 577',
      email: 'vip.hoanganh@gmail.com',
      idCard: '077092009999',
      passwordHash: defaultDemoPass,
      points: 1450,
      tier: 'Vàng',
      totalRentals: 6,
      joinDate: '12/11/2024',
      authProvider: 'otp',
      role: 'customer',
      tokenVersion: 1,
      reminderEnabled: true,
      isDemoAccount: true
    },
    {
      id: 'user-demo-google',
      name: 'Nguyễn Minh Tuấn',
      phone: '0908 776 554',
      email: 'minhtuannasani@gmail.com',
      idCard: '077090005678',
      passwordHash: defaultDemoPass,
      points: 2100,
      tier: 'Kim Cương',
      totalRentals: 8,
      joinDate: '08/08/2024',
      authProvider: 'google',
      googleSub: 'sandbox-google-sub-tuan',
      role: 'customer',
      tokenVersion: 1,
      reminderEnabled: true,
      isDemoAccount: true
    },
    {
      id: 'user-demo-admin',
      name: 'Quản Trị Viên Hoàng Anh',
      phone: '0931 733 555',
      email: 'admin@thuexemayvungtauhoanganh.com',
      idCard: 'ADMIN-HAVT-01',
      passwordHash: adminPasswordHash,
      points: 0,
      tier: 'Kim Cương',
      totalRentals: 0,
      joinDate: '01/01/2024',
      authProvider: 'password',
      role: 'admin',
      tokenVersion: 1,
      reminderEnabled: true,
      isDemoAccount: true
    }
  ];
};

const withEndTimestamp = (b: RentalBooking): RentalBooking => {
  if (b.endTimestamp && Number.isFinite(b.endTimestamp)) return b;
  const parsed = new Date(`${b.endDate}T${b.endTime || '18:00'}:00`).getTime();
  return {
    ...b,
    endTimestamp: Number.isFinite(parsed) ? parsed : Date.now() + 86400000
  };
};

export interface AppDataStore {
  users: StoredUser[];
  vehicles: Vehicle[];
  bookings: RentalBooking[];
  transactions: WalletTransaction[];
  notifications: (AppNotification & { ownerUserId?: string })[];
  tickets: (SupportTicket & { ownerUserId?: string })[];
  gpayTransactions: Map<string, GpayTransaction & { ownerUserId: string; bookingId?: string; topupPoints?: number }>;
  idempotencyLocks: Map<string, string>;
  resetOtps: Map<string, ResetOtpEntry>;
  revokedTokens: Set<string>;
  systemConfig: SystemConfig;
}

export function createStore(): AppDataStore {
  const bookings = INITIAL_BOOKINGS.map(withEndTimestamp);
  const gpayMap = new Map<string, GpayTransaction & { ownerUserId: string; bookingId?: string; topupPoints?: number }>();

  for (const b of bookings) {
    if (b.gpayTransaction && b.ownerUserId) {
      gpayMap.set(b.gpayTransaction.txId, {
        ...b.gpayTransaction,
        ownerUserId: b.ownerUserId,
        bookingId: b.id
      });
    }
  }

  return {
    users: seedUsers(),
    vehicles: structuredClone(INITIAL_VEHICLES),
    bookings,
    transactions: INITIAL_TRANSACTIONS.map((tx) => ({
      ...tx,
      ownerUserId: 'user-demo-vip',
      mode: 'sandbox'
    })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({
      ...n,
      ownerUserId: 'user-demo-vip'
    })),
    tickets: INITIAL_SUPPORT_TICKETS.map((t) => ({
      ...t,
      ownerUserId: 'user-demo-vip'
    })),
    gpayTransactions: gpayMap,
    idempotencyLocks: new Map(),
    resetOtps: new Map(),
    revokedTokens: new Set(),
    systemConfig: {
      pointValueVnd: 1000,
      rewardRatePercent: 10,
      overduePointsPerHour: 30,
      holdMinutes: 5,
      enableTabletLandscapeNav: true,
      promoDiscount3DaysPercent: 10
    }
  };
}

export function computeGpayStatusLabel(status: GpayPaymentStatus): string {
  switch (status) {
    case 'paid':
      return 'Đã thanh toán';
    case 'processing':
      return 'Đang xử lý';
    case 'failed':
      return 'Thất bại';
    default:
      return 'Chưa thanh toán';
  }
}
