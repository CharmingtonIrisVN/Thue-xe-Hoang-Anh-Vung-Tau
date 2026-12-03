import type {
  RentalLocation,
  LocationAuditHistoryItem,
  LocationPointType,
  LocationSourceType,
  MapUIStateId
} from './location.types';

export type {
  RentalLocation,
  LocationAuditHistoryItem,
  LocationPointType,
  LocationSourceType,
  MapUIStateId
};

export type VehicleCategory = 'motorbike' | 'electric_bike' | 'speaker';
export type MotorbikeType = 'tay_ga' | 'xe_so' | 'xe_con' | 'dien' | 'loa';
export type VehicleStatus = 'available' | 'rented' | 'maintenance';
export type PaymentMethod = 'momo' | 'vnpay_qr' | 'bank_transfer' | 'cash';
export type RentalStatus =
  | 'pending_confirmation'
  | 'waiting_handover'
  | 'active'
  | 'upcoming'
  | 'overdue'
  | 'return_requested'
  | 'completed'
  | 'cancelled';

export interface VehicleEvCheckData {
  batteryHealthPercent: number;
  brakeStatus: string;
  tireStatus: string;
  electricalStatus: string;
  lastInspectedAt: string;
  notes: string;
}

export interface Vehicle {
  id: string;
  name: string;
  category: VehicleCategory;
  type: MotorbikeType;
  brand: string;
  plateNumber: string;
  pricePerDay: number;
  pricePerWeek: number;
  pricePerMonth: number;
  holidayPrice: number;
  deposit: number;
  currentKm: number;
  lastOilChangeKm: number;
  oilChangeIntervalKm: number;
  lastOilChangeDate?: string;
  odoUpdatedAt?: string;
  oilDataSource?: string;
  evCheckData?: VehicleEvCheckData;
  status: VehicleStatus;
  engineSpecs: string;
  fuelType: string;
  features: string[];
  description: string;
  badge?: string;
  discountPercentage?: number;
  colorHex?: string;
}

export type DeliveryLocation = RentalLocation;

export interface StoreLocationConfig {
  name: string;
  address: string;
  latitude?: number;
  longitude?: number;
  verifiedByAdmin: boolean;
  updatedAt?: string;
}

export type GpayPaymentStatus = 'paid' | 'processing' | 'failed' | 'unpaid';

export interface GpayTransaction {
  txId: string;
  orderCode: string;
  amount: number;
  rentalCost: number;
  depositAmount: number;
  surchargeAmount: number;
  status: GpayPaymentStatus;
  method: string;
  mode: 'sandbox' | 'live';
  idempotencyKey?: string;
  updatedAt: string;
}

export interface RentalBooking {
  id: string;
  bookingCode: string;
  ownerUserId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  customerIdCard: string;
  vehicleId: string;
  vehicleName: string;
  plateNumber?: string;
  category: VehicleCategory;
  quantity?: number;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  endTimestamp?: number;
  totalDays: number;
  dailyRate: number;
  subtotal: number;
  discountAmount: number;
  surchargeAmount?: number;
  totalAmount: number;
  depositAmount: number;
  paidAmount?: number;
  remainingAmount?: number;
  pointsEarned: number;
  pointsUsed: number;
  pointsCredited?: boolean;
  bookingMode?: 'wallet_online' | 'direct_no_topup';
  paymentMethod: PaymentMethod | 'gpay';
  paymentStatus: 'paid' | 'deposit_paid' | 'pending';
  gpayTransaction?: GpayTransaction;
  rentalStatus: RentalStatus;
  extensionRequestedDays?: number;
  extensionStatus?: 'none' | 'pending' | 'approved' | 'rejected';
  reminderEnabled?: boolean;
  returnLocation?: string;
  returnNotes?: string;
  handoverPhotoName?: string;
  overdueFeePoints?: number;
  actualReturnTime?: string;
  notes?: string;
  helmetCount: number;
  hasPhoneHolder: boolean;
  hasRaincoat: boolean;
  latitude?: number;
  longitude?: number;
  locationLabel?: string;
  lastLocationUpdatedAt?: string;
  deliveryLocationData?: DeliveryLocation;
  returnLocationData?: DeliveryLocation;
  locationHistory?: LocationAuditHistoryItem[];
  assignedStaff?: string;
  createdAt: string;
}

export interface SystemConfig {
  pointValueVnd: number;
  rewardRatePercent: number;
  overduePointsPerHour: number;
  holdMinutes: number;
  enableTabletLandscapeNav?: boolean;
  promoDiscount3DaysPercent?: number;
  smtpHostLabel?: string;
  pushNotifyNewBooking?: boolean;
  pushNotifyOverdue?: boolean;
  storeLocation?: StoreLocationConfig;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  details: string;
}

export type ActiveTab =
  | 'home'
  | 'dat-thue-xe'
  | 'lich-su-thue-xe'
  | 'nap-diem'
  | 'bang-gia'
  | 'huong-dan'
  | 'khieu-nai'
  | 'dich-vu-khac'
  | 'giao-xe-tan-noi'
  | 'tin-tuc'
  | 'vehicles'
  | 'pricing'
  | 'active-rentals'
  | 'wallet'
  | 'tai-khoan'
  | 'admin';

export type CustomerDashboardPage = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface WalletTransaction {
  id: string;
  ownerUserId?: string;
  date: string;
  type: 'earn' | 'redeem' | 'topup' | 'bonus' | 'refund' | 'adjustment' | 'expired';
  points: number;
  pointsBase?: number;
  pointsBonus?: number;
  description: string;
  bookingCode?: string;
  status: 'completed' | 'pending' | 'failed';
  amountMoney?: number;
  paymentChannel?: 'GPAY' | 'VIETQR' | 'MOMO' | 'VNPAY' | 'WALLET';
  mode?: 'sandbox' | 'live';
}

export interface UserWalletBalance {
  totalPoints: number;
  topupPoints: number; // TOPUP_POINTS
  bonusPoints: number; // BONUS_POINTS
  rewardPoints: number; // REWARD_POINTS
  pendingPoints: number;
  verifiedTopupMoney: number;
  rentalsThisMonth: number;
  rentalsThisYear: number;
}

export interface TopupPackage {
  id: string;
  amount: number;
  pointsBase: number;
  pointsBonus: number;
  totalPoints: number;
  badge?: string;
  isPopular?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: 'booking' | 'oil_change' | 'points' | 'promo' | 'ticket' | 'delivery' | 'system' | 'warning';
}

export interface OilChangeLog {
  id: string;
  vehicleId: string;
  vehicleName: string;
  plateNumber: string;
  date: string;
  kmAtChange: number;
  nextChangeKm: number;
  cost: number;
  oilBrand: string;
  mechanic: string;
  notes: string;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  fullName: string;
  phone: string;
  email: string;
  bookingCode?: string;
  category: 'vehicle_issue' | 'payment' | 'points' | 'delivery' | 'deposit_refund' | 'service_attitude' | 'other';
  title: string;
  content: string;
  attachments?: string[];
  status: 'new' | 'processing' | 'need_info' | 'resolved' | 'closed';
  createdAt: string;
  updatedAt: string;
  adminReply?: string;
}

export interface DeliveryRequest {
  id: string;
  requestCode: string;
  customerName: string;
  phone: string;
  bookingCode?: string;
  vehicleName: string;
  pickupLocation: string;
  detailedAddress: string;
  deliveryDate: string;
  deliveryTime: string;
  returnLocation: string;
  returnDate?: string;
  returnTime?: string;
  notes?: string;
  estimatedFee: number;
  status: 'pending' | 'confirmed' | 'in_delivery' | 'completed' | 'cancelled';
  deliveryLocationData?: DeliveryLocation;
  returnLocationData?: DeliveryLocation;
  locationHistory?: LocationAuditHistoryItem[];
  adjustmentReason?: string;
  assignedStaff?: string;
  createdAt: string;
}

export interface ExtraService {
  id: string;
  name: string;
  category: 'electric' | 'speaker' | 'outdoor' | 'accessories';
  price: number;
  unit: string;
  deposit: number;
  imageUrl: string;
  features: string[];
  description: string;
  condition: string;
  availableStock: number;
}

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  category: 'hoang_anh' | 'tips' | 'travel' | 'guide' | 'traffic' | 'promo';
  categoryLabel: string;
  publishDate: string;
  readTime: string;
  author: string;
  summary: string;
  coverImage: string;
  contentHtml: string;
  tableOfContents: { id: string; title: string }[];
  tags: string[];
}

