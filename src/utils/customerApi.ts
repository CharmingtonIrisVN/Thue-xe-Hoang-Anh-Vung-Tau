import type {
  RentalBooking,
  WalletTransaction,
  AppNotification,
  SupportTicket,
  GpayTransaction,
  GpayPaymentStatus,
  Vehicle
} from '../types/rental';
import type { UserProfile } from '../components/LoginModal';

export interface ServerCapabilities {
  ok: boolean;
  serverNowMs: number;
  gpayMode: 'sandbox' | 'live';
  gpayConfigured: boolean;
  googleOAuthConfigured: boolean;
}

export interface CustomerOverviewResponse {
  serverNowMs: number;
  user: UserProfile;
  kpis: {
    activeCount: number;
    completedCount: number;
    pointsBalance: number;
    totalPaidVnd: number;
  };
  monthlySpending: { month: string; amount: number }[];
  bookings: RentalBooking[];
  transactions: WalletTransaction[];
  notifications: AppNotification[];
  tickets: SupportTicket[];
  vehicles: Vehicle[];
}

export interface VehicleMaintenanceItem {
  id: string;
  name: string;
  plateNumber: string;
  category: 'motorbike' | 'electric_bike' | 'speaker';
  type: string;
  status: string;
  isCustomerRentedVehicle: boolean;
  currentKm: number;
  lastOilChangeKm: number;
  oilChangeIntervalKm: number;
  nextOilChangeKm: number | null;
  usedKm: number;
  remainingKm: number;
  alertLevel: 'safe' | 'due_soon' | 'overdue';
  lastOilChangeDate: string | null;
  odoUpdatedAt: string;
  dataSource: string;
  evCheckData: Vehicle['evCheckData'] | null;
}

async function parseJsonOrThrow<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      (data as { error?: string }).error || `Lỗi máy chủ (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

function authHeaders(token: string | null): HeadersInit {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function fetchServerCapabilities(): Promise<ServerCapabilities> {
  const res = await fetch('/api/health');
  return parseJsonOrThrow<ServerCapabilities>(res);
}

export async function apiRegister(params: {
  name: string;
  phone: string;
  email: string;
  password: string;
  idCard?: string;
}): Promise<{ token: string; user: UserProfile; serverNowMs: number }> {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return parseJsonOrThrow(res);
}

export async function apiLogin(params: {
  identifier: string;
  password: string;
}): Promise<{ token: string; user: UserProfile; serverNowMs: number }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return parseJsonOrThrow(res);
}

export async function apiSandboxLogin(params: {
  mode: 'vip_customer' | 'google_demo' | 'admin_demo' | 'otp_sandbox';
  phone?: string;
  otp?: string;
  adminPasscode?: string;
}): Promise<{ token: string; user: UserProfile; sandboxNotice?: string }> {
  const res = await fetch('/api/auth/sandbox-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return parseJsonOrThrow(res);
}

export async function apiForgotPassword(email: string): Promise<{
  ok: boolean;
  message: string;
  sandboxOtpHint: string | null;
}> {
  const res = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  return parseJsonOrThrow(res);
}

export async function apiResetPassword(params: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params)
  });
  return parseJsonOrThrow(res);
}

export async function apiChangePassword(
  token: string,
  params: { currentPassword: string; newPassword: string }
): Promise<{ ok: boolean; token: string; user: UserProfile; message: string }> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(params)
  });
  return parseJsonOrThrow(res);
}

export async function apiLogout(token: string | null): Promise<void> {
  if (!token) return;
  await fetch('/api/auth/logout', {
    method: 'POST',
    headers: authHeaders(token)
  }).catch(() => undefined);
}

export async function apiGetGoogleOAuthUrl(): Promise<{
  configured: boolean;
  url: string | null;
  callbackUrl: string;
}> {
  const res = await fetch('/api/auth/google/url');
  return parseJsonOrThrow(res);
}

export async function apiGetCustomerOverview(
  token: string
): Promise<CustomerOverviewResponse> {
  const res = await fetch('/api/customer/overview', {
    headers: authHeaders(token)
  });
  return parseJsonOrThrow(res);
}

export async function apiCreateCustomerBooking(
  token: string,
  payload: {
    vehicleId: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    bookingMode: 'wallet_online' | 'direct_no_topup';
    paymentMethod: string;
    pointsUsed?: number;
    surchargeAmount?: number;
    notes?: string;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    customerIdCard?: string;
    helmetCount?: number;
    hasPhoneHolder?: boolean;
    hasRaincoat?: boolean;
  }
): Promise<{ booking: RentalBooking; user: UserProfile; serverNowMs: number }> {
  const res = await fetch('/api/customer/bookings', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function apiToggleBookingReminder(
  token: string,
  bookingId: string,
  reminderEnabled: boolean
): Promise<{ ok: boolean; booking: RentalBooking }> {
  const res = await fetch(`/api/customer/bookings/${encodeURIComponent(bookingId)}/reminder`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ reminderEnabled })
  });
  return parseJsonOrThrow(res);
}

export async function apiRequestCustomerReturn(
  token: string,
  bookingId: string,
  payload: { returnLocation: string; returnNotes: string }
): Promise<{ ok: boolean; booking: RentalBooking }> {
  const res = await fetch(
    `/api/customer/bookings/${encodeURIComponent(bookingId)}/return-request`,
    {
      method: 'POST',
      headers: authHeaders(token),
      body: JSON.stringify(payload)
    }
  );
  return parseJsonOrThrow(res);
}

export async function apiGetVehicleMaintenance(token: string): Promise<{
  readOnlyForCustomer: boolean;
  serverNowMs: number;
  vehicles: VehicleMaintenanceItem[];
}> {
  const res = await fetch('/api/customer/vehicles/maintenance', {
    headers: authHeaders(token)
  });
  return parseJsonOrThrow(res);
}

export async function apiCreateGpayTransaction(
  token: string,
  payload: {
    bookingId?: string;
    topupAmount?: number;
    method?: string;
    idempotencyKey: string;
  }
): Promise<{
  transaction: GpayTransaction;
  gpayMode: 'sandbox' | 'live';
  sandboxNotice?: string;
  idempotentReplay?: boolean;
}> {
  const res = await fetch('/api/customer/payments/gpay/create', {
    method: 'POST',
    headers: {
      ...authHeaders(token),
      'Idempotency-Key': payload.idempotencyKey
    },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function apiSimulateGpayOutcome(
  token: string,
  txId: string,
  status: GpayPaymentStatus
): Promise<{
  transaction: GpayTransaction;
  booking?: RentalBooking;
  user?: UserProfile;
  idempotentAlreadyPaid?: boolean;
}> {
  const res = await fetch('/api/customer/payments/gpay/sandbox-simulate', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ txId, status })
  });
  return parseJsonOrThrow(res);
}

export async function apiExportCustomerExcel(
  token: string,
  params: {
    scope: 'history' | 'payments' | 'single';
    status?: string;
    search?: string;
    startDate?: string;
    endDate?: string;
    bookingId?: string;
  }
): Promise<void> {
  const res = await fetch('/api/customer/export/excel', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(params)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || 'Không thể xuất file Excel.');
  }
  const blob = await res.blob();
  const disposition = res.headers.get('Content-Disposition') || '';
  const match = /filename="([^"]+)"/.exec(disposition);
  const filename = match ? match[1] : `HoangAnh_${params.scope}.xlsx`;

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function apiUpdateCustomerProfile(
  token: string,
  payload: { name: string; phone: string; idCard?: string; reminderEnabled?: boolean }
): Promise<{ ok: boolean; user: UserProfile }> {
  const res = await fetch('/api/customer/profile', {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function apiCreateCustomerTicket(
  token: string,
  payload: {
    title: string;
    content: string;
    category: SupportTicket['category'];
    bookingCode?: string;
  }
): Promise<{ ticket: SupportTicket }> {
  const res = await fetch('/api/customer/tickets', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function apiMarkNotificationRead(
  token: string,
  notifId: string
): Promise<void> {
  const res = await fetch(`/api/customer/notifications/${encodeURIComponent(notifId)}/read`, {
    method: 'PATCH',
    headers: authHeaders(token)
  });
  await parseJsonOrThrow(res);
}
