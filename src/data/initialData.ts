import {
  Vehicle,
  RentalBooking,
  WalletTransaction,
  AppNotification,
  OilChangeLog,
  TopupPackage,
  SupportTicket,
  DeliveryRequest,
  ExtraService,
  NewsArticle
} from '../types/rental';


export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'veh-sh-mode',
    name: 'Honda SH Mode 125cc Đỏ Burgundy',
    category: 'motorbike',
    type: 'tay_ga',
    brand: 'Honda',
    plateNumber: '72C1-888.99',
    pricePerDay: 200000,
    pricePerWeek: 1200000,
    pricePerMonth: 3800000,
    holidayPrice: 250000,
    deposit: 500000,
    currentKm: 7850,
    lastOilChangeKm: 6500,
    oilChangeIntervalKm: 1500, // Tay ga 1500km
    lastOilChangeDate: '2026-09-20',
    odoUpdatedAt: '2026-10-14 07:30',
    oilDataSource: 'Nhân viên kỹ thuật cập nhật tại cửa hàng 119/7 Hoàng Hoa Thám (kiểm tra thủ công trước giao xe)',
    status: 'available',
    engineSpecs: '125cc eSP+ 4 van, Phun xăng Fi điện tử, Khóa Smartkey',
    fuelType: 'Xăng RON 95 (Tiêu hao ~2.16L/100km)',
    features: ['Khóa thông minh Smartkey', 'Cổng sạc điện thoại USB', 'Phanh ABS chống bó cứng', 'Cốp 18.5 lít rộng rãi'],
    description: 'Dòng xe tay ga cao cấp thời thượng, màu đỏ Burgundy sang trọng bậc nhất, êm ái khi lượn cung đường biển Bãi Trước - Bãi Sau Vũng Tàu.',
    badge: 'Được Yêu Thích Nhất',
    colorHex: '#6A1B1A'
  },
  {
    id: 'veh-airblade-160',
    name: 'Honda Air Blade 160cc Đen Nhám Gold',
    category: 'motorbike',
    type: 'tay_ga',
    brand: 'Honda',
    plateNumber: '72C1-678.90',
    pricePerDay: 180000,
    pricePerWeek: 1100000,
    pricePerMonth: 3400000,
    holidayPrice: 230000,
    deposit: 500000,
    currentKm: 9420,
    lastOilChangeKm: 8100,
    oilChangeIntervalKm: 1500,
    lastOilChangeDate: '2026-09-28',
    odoUpdatedAt: '2026-10-14 08:00',
    oilDataSource: 'Nhân viên giao nhận ghi nhận đồng hồ ODO khi bàn giao đơn HA-2026-0891',
    status: 'rented',
    engineSpecs: '160cc eSP+ 4 van thế hệ mới cực bốc, leo dốc Hải Đăng nhẹ tênh',
    fuelType: 'Xăng RON 95 (Tiêu hao ~2.3L/100km)',
    features: ['Động cơ 160cc thể thao', 'Phanh đĩa ABS an toàn', 'Cốp chứa 2 mũ nửa đầu', 'Đèn pha LED đôi sắc sảo'],
    description: 'Dành cho những chuyến khám phá đồi con heo, ngọn Hải Đăng và Mũi Nghinh Phong. Vận hành đầm chắc, tăng tốc mạnh mẽ.',
    badge: 'Động Cơ 160cc',
    colorHex: '#222222'
  },
  {
    id: 'veh-vision-2024',
    name: 'Honda Vision 2024 Trắng Ngọc Trai',
    category: 'motorbike',
    type: 'tay_ga',
    brand: 'Honda',
    plateNumber: '72C1-456.78',
    pricePerDay: 150000,
    pricePerWeek: 900000,
    pricePerMonth: 2800000,
    holidayPrice: 190000,
    deposit: 500000,
    currentKm: 4200,
    lastOilChangeKm: 4050,
    oilChangeIntervalKm: 1500,
    lastOilChangeDate: '2026-10-11',
    odoUpdatedAt: '2026-10-14 09:00',
    oilDataSource: 'Kỹ thuật viên Hoàng Anh kiểm tra định kỳ tại xưởng',
    status: 'available',
    engineSpecs: '110cc eSP thông minh thế hệ mới, tiết kiệm xăng vượt trội',
    fuelType: 'Xăng RON 95 (Tiêu hao chỉ ~1.85L/100km)',
    features: ['Trọng lượng nhẹ dễ điều khiển', 'Khóa Smartkey tiện lợi', 'Hộc để đồ phía trước', 'Tiết kiệm nhiên liệu hàng đầu'],
    description: 'Mẫu xe tay ga quốc dân nhẹ nhàng, thanh lịch, phù hợp cho cặp đôi và bạn nữ dạo phố ngắm hoàng hôn Vũng Tàu.',
    badge: 'Tiết Kiệm Nhiên Liệu',
    colorHex: '#FAF8F5'
  },
  {
    id: 'veh-lead-cop-lon',
    name: 'Honda Lead 125cc Cốp Vàng 37 Lít',
    category: 'motorbike',
    type: 'tay_ga',
    brand: 'Honda',
    plateNumber: '72C1-333.22',
    pricePerDay: 160000,
    pricePerWeek: 950000,
    pricePerMonth: 2900000,
    holidayPrice: 200000,
    deposit: 500000,
    currentKm: 11980,
    lastOilChangeKm: 10600,
    oilChangeIntervalKm: 1500,
    lastOilChangeDate: '2026-09-12',
    odoUpdatedAt: '2026-10-13 17:15',
    oilDataSource: 'Nhân viên cửa hàng kiểm tra ODO và phanh sau khi thu hồi xe',
    status: 'available',
    engineSpecs: '125cc eSP+ 4 van êm ái, đầm máy',
    fuelType: 'Xăng RON 95 (Tiêu hao ~2.16L/100km)',
    features: ['Cốp siêu khủng 37 Lít chứa balo, quà lưu niệm', 'Nắp bình xăng phía trước tiện lợi', 'Khóa Smartkey', 'Đèn LED cao cấp'],
    description: 'Thoải mái mua sắm hải sản chợ Xóm Lưới, chứa trọn đồ đạc cá nhân trong cốp xe rộng bậc nhất phân khúc.',
    badge: 'Cốp Khủng 37L',
    colorHex: '#C5A059'
  },
  {
    id: 'veh-wave-alpha',
    name: 'Honda Wave Alpha 110cc Bền Bỉ',
    category: 'motorbike',
    type: 'xe_so',
    brand: 'Honda',
    plateNumber: '72C1-123.45',
    pricePerDay: 100000,
    pricePerWeek: 600000,
    pricePerMonth: 1800000,
    holidayPrice: 130000,
    deposit: 300000,
    currentKm: 14850,
    lastOilChangeKm: 13000,
    oilChangeIntervalKm: 2000, // Xe số 2000km
    lastOilChangeDate: '2026-08-30',
    odoUpdatedAt: '2026-10-14 07:05',
    oilDataSource: 'Kỹ thuật viên Hoàng Anh cập nhật sau kiểm tra nhông sên dĩa',
    status: 'available',
    engineSpecs: '110cc 4 kỳ, 1 xi-lanh, làm mát bằng không khí, siêu bền',
    fuelType: 'Xăng RON 92/95 (~1.72L/100km)',
    features: ['Độ bền bỉ huyền thoại', 'Tiết kiệm xăng tối đa', 'Dễ vận hành mọi địa hình', 'Chi phí thuê cực rẻ'],
    description: 'Lựa chọn kinh tế tối ưu cho phượt thủ và sinh viên khám phá trọn vẹn từng ngóc ngách hẻm phố biển Vũng Tàu.',
    badge: 'Giá Rẻ Nhất',
    colorHex: '#6A1B1A'
  },
  {
    id: 'veh-future-125',
    name: 'Honda Future 125 Fi Đỏ Burgundy',
    category: 'motorbike',
    type: 'xe_so',
    brand: 'Honda',
    plateNumber: '72C1-543.21',
    pricePerDay: 130000,
    pricePerWeek: 780000,
    pricePerMonth: 2300000,
    holidayPrice: 160000,
    deposit: 300000,
    currentKm: 6150,
    lastOilChangeKm: 4200, // 1950/2000km -> sắp cần thay nhớt!
    oilChangeIntervalKm: 2000,
    lastOilChangeDate: '2026-08-22',
    odoUpdatedAt: '2026-10-14 07:15',
    oilDataSource: 'Kỹ thuật viên Hoàng Anh kiểm tra trước ca sáng (sắp tới kỳ thay nhớt)',
    status: 'available',
    engineSpecs: '125cc phun xăng điện tử PGM-Fi, máy đầm và lướt êm',
    fuelType: 'Xăng RON 95 (Tiêu hao ~1.54L/100km)',
    features: ['Cốp xe U-Box rộng đựng vừa mũ bảo hiểm', 'Phun xăng điện tử siêu tiết kiệm', 'Đèn pha LED sáng rõ', 'Kiểu dáng sang trọng'],
    description: 'Xe số cao cấp đẳng cấp quý ông, máy chạy êm ru như xe tay ga, leo dốc Núi Lớn - Núi Nhỏ khỏe khoắn.',
    badge: 'Xe Số Cao Cấp',
    colorHex: '#6A1B1A'
  },
  {
    id: 'veh-vinfast-klara',
    name: 'Xe Điện VinFast Klara S Pin LFP Xanh Gold',
    category: 'electric_bike',
    type: 'dien',
    brand: 'VinFast',
    plateNumber: '72MD1-002.34',
    pricePerDay: 170000,
    pricePerWeek: 1000000,
    pricePerMonth: 3000000,
    holidayPrice: 220000,
    deposit: 500000,
    currentKm: 3100,
    lastOilChangeKm: 0, // Không dùng nhớt động cơ xăng
    oilChangeIntervalKm: 5000,
    odoUpdatedAt: '2026-10-14 08:15',
    oilDataSource: 'Kỹ thuật viên kiểm tra pin LFP, phanh đĩa, lốp và hệ thống điện (xe điện không dùng dầu nhớt động cơ)',
    evCheckData: {
      batteryHealthPercent: 96,
      brakeStatus: 'Phanh đĩa trước/sau đạt chuẩn, má phanh còn 90%',
      tireStatus: 'Lốp không săm 2.2 bar, gai lốp sâu tốt',
      electricalStatus: 'Đèn LED, xi-nhan, còi & chuẩn chống nước IP67 ổn định',
      lastInspectedAt: '2026-10-14 08:15',
      notes: 'Pin LFP sạc đầy đạt tầm hoạt động ~190km thực tế nội thành Vũng Tàu.'
    },
    status: 'available',
    engineSpecs: 'Động cơ điện Bosch 3000W êm ái, chống nước chuẩn IP67',
    fuelType: 'Pin LFP đi được 194km/lần sạc đầy',
    features: ['Không tiếng ồn, thân thiện môi trường', 'Chống nước ngập 0.5m trong 30 phút', 'Kết nối thông minh qua App', 'Kèm củ sạc nhanh tiện lợi'],
    description: 'Trải nghiệm du lịch xanh thanh bình dọc con đường Trần Phú ven biển, không khói bụi, lướt êm ru trong gió biển.',
    badge: 'Du Lịch Xanh Eco',
    colorHex: '#1B4D3E'
  },
  {
    id: 'veh-yadea-g5',
    name: 'Xe Điện Thể Thao Yadea G5 Siêu Cấp',
    category: 'electric_bike',
    type: 'dien',
    brand: 'Yadea',
    plateNumber: '72MD1-004.56',
    pricePerDay: 150000,
    pricePerWeek: 900000,
    pricePerMonth: 2700000,
    holidayPrice: 190000,
    deposit: 500000,
    currentKm: 2800,
    lastOilChangeKm: 0,
    oilChangeIntervalKm: 5000,
    odoUpdatedAt: '2026-10-14 06:00',
    oilDataSource: 'Kỹ thuật viên kiểm tra pin Lithium & hệ thống phanh trước khi giao đơn HA-2026-0892',
    evCheckData: {
      batteryHealthPercent: 94,
      brakeStatus: 'Phanh đĩa thủy lực nhạy, vừa cân chỉnh dầu phanh',
      tireStatus: 'Lốp đạt áp suất chuẩn, không mòn lệch',
      electricalStatus: 'Màn hình LCD 7 inch, đèn & GPS hoạt động bình thường',
      lastInspectedAt: '2026-10-14 06:00',
      notes: 'Xe điện không thay nhớt máy; bảo dưỡng định kỳ bộ truyền động và giắc điện.'
    },
    status: 'rented',
    engineSpecs: 'Động cơ GTR 4.0 công suất 1200W, màn hình LCD 7 inch',
    fuelType: 'Pin Lithium Panasonic quãng đường 80km',
    features: ['Màn hình hiển thị điện tử 7 inch', 'Hệ thống định vị GPS chống trộm', 'Phanh đĩa trước sau nhạy bén', 'Cốp xe chứa 26 lít'],
    description: 'Thiết kế phong cách tương lai đậm chất công nghệ, lướt dạo phố đêm Vũng Tàu cực kỳ phong cách và nổi bật.',
    badge: 'Công Nghệ Tương Lai',
    colorHex: '#333333'
  },
  {
    id: 'veh-loa-nanomax-850',
    name: 'Loa Kéo Nanomax Pro 850W + 2 Mic Vàng Kim',
    category: 'speaker',
    type: 'loa',
    brand: 'Nanomax',
    plateNumber: 'LK-PRO-01',
    pricePerDay: 300000,
    pricePerWeek: 1600000,
    pricePerMonth: 4500000,
    holidayPrice: 400000,
    deposit: 500000,
    currentKm: 0,
    lastOilChangeKm: 0,
    oilChangeIntervalKm: 99999,
    status: 'available',
    engineSpecs: 'Công suất khủng 850W RMS, Bass 40cm, Treble họng còi titan',
    fuelType: 'Bình ắc quy 12V dung lượng cao hát liên tục 6-8 tiếng',
    features: ['Kèm 2 micro không dây UHF chống hú mạ vàng kim', 'Kết nối Bluetooth 5.0 xa 25 mét', 'Echo & Reverb số vang mượt mà', 'Tay kéo & 4 bánh xe xoay 360 độ'],
    description: 'Bùng nổ tiệc BBQ bãi biển hoặc tiệc Villa tại Bãi Sau Vũng Tàu. Âm thanh uy lực, tiếng ca trong trẻo, micro bắt giọng cực nhạy.',
    badge: 'Chuyên Tiệc Villa & Bãi Biển',
    colorHex: '#D4AF37'
  },
  {
    id: 'veh-loa-dalton-bass50',
    name: 'Loa Kéo Dalton Siêu Bass 50cm 1000W Khủng',
    category: 'speaker',
    type: 'loa',
    brand: 'Dalton',
    plateNumber: 'LK-PRO-02',
    pricePerDay: 400000,
    pricePerWeek: 2200000,
    pricePerMonth: 6000000,
    holidayPrice: 500000,
    deposit: 1000000,
    currentKm: 0,
    lastOilChangeKm: 0,
    oilChangeIntervalKm: 99999,
    status: 'available',
    engineSpecs: 'Công suất đỉnh 1000W PMPO, Bass 50 dập tức ngực, vỏ gỗ cao cấp',
    fuelType: 'Pin điện tích hợp hoặc cắm điện trực tiếp 220V',
    features: ['Cặp micro kim loại UHF set tần số', 'Cân chỉnh Equalizer chuyên nghiệp', 'Cổng cắm đàn Guitar & Organ', 'Bánh xe có khóa an toàn'],
    description: 'Đỉnh cao âm thanh ngoài trời cho đoàn du lịch đông người, teambuilding bãi biển Long Hải - Vũng Tàu.',
    badge: 'Công Suất 1000W Cực Đại',
    colorHex: '#6A1B1A'
  },
  {
    id: 'veh-loa-mini-beach',
    name: 'Loa Kéo Xách Tay Mini Đi Biển 450W Gọn Nhẹ',
    category: 'speaker',
    type: 'loa',
    brand: 'Best Sound',
    plateNumber: 'LK-MINI-03',
    pricePerDay: 200000,
    pricePerWeek: 1100000,
    pricePerMonth: 3000000,
    holidayPrice: 280000,
    deposit: 300000,
    currentKm: 0,
    lastOilChangeKm: 0,
    oilChangeIntervalKm: 99999,
    status: 'available',
    engineSpecs: 'Công suất 450W, 2 đường tiếng, DSP lọc tạp âm tiếng gió biển',
    fuelType: 'Pin sạc lithium hát liên tục 5-6 giờ',
    features: ['Trọng lượng chỉ 8kg xách tay nhẹ nhàng', 'Kèm 2 micro không dây kim loại', 'Quai đeo da thời trang', 'Hỗ trợ sạc xe máy & sạc dự phòng'],
    description: 'Thiết kế nhỏ gọn xinh xắn, để vừa gác chân xe tay ga, mang ra bãi đá ngắm biển vừa chill vừa hát ca cùng bè bạn.',
    badge: 'Xách Tay Gọn Nhẹ',
    colorHex: '#C5A059'
  }
];

const getInitialDateStr = (offsetDays: number = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_BOOKINGS: RentalBooking[] = [
  {
    id: 'book-001',
    bookingCode: 'HA-2026-0891',
    ownerUserId: 'user-demo-vip',
    customerName: 'Nguyễn Văn Hùng',
    customerPhone: '0934 355 577',
    customerEmail: 'vip.hoanganh@gmail.com',
    customerIdCard: '077092009999',
    vehicleId: 'veh-airblade-160',
    vehicleName: 'Honda Air Blade 160cc Đen Nhám Gold',
    plateNumber: '72C1-678.90',
    category: 'motorbike',
    startDate: getInitialDateStr(-1),
    endDate: getInitialDateStr(1),
    startTime: '08:00',
    endTime: '22:00',
    totalDays: 2,
    dailyRate: 180000,
    subtotal: 360000,
    discountAmount: 0,
    surchargeAmount: 0,
    totalAmount: 360000,
    depositAmount: 500000,
    paidAmount: 360000,
    remainingAmount: 0,
    pointsEarned: 36,
    pointsUsed: 0,
    reminderEnabled: true,
    paymentMethod: 'gpay',
    paymentStatus: 'paid',
    gpayTransaction: {
      txId: 'GPAY-SBX-891001',
      orderCode: 'HA-2026-0891',
      amount: 360000,
      rentalCost: 360000,
      depositAmount: 500000,
      surchargeAmount: 0,
      status: 'paid',
      method: 'GPAY VietQR (Sandbox)',
      mode: 'sandbox',
      updatedAt: new Date(Date.now() - 80000000).toISOString()
    },
    rentalStatus: 'active',
    helmetCount: 2,
    hasPhoneHolder: true,
    hasRaincoat: true,
    latitude: 10.3342,
    longitude: 107.0908,
    locationLabel: 'Đường Thùy Vân - Bãi Sau (Gần KS Mường Thanh)',
    lastLocationUpdatedAt: 'Vừa cập nhật',
    notes: 'Giao xe tận nơi tại Khách sạn Mường Thanh Vũng Tàu, đường Thùy Vân',
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: 'book-002',
    bookingCode: 'HA-2026-0892',
    ownerUserId: 'user-other-01',
    customerName: 'Trần Thị Mai Anh',
    customerPhone: '0987 654 321',
    customerEmail: 'maianh@example.com',
    customerIdCard: '079198056789',
    vehicleId: 'veh-yadea-g5',
    vehicleName: 'Xe Điện Thể Thao Yadea G5 Siêu Cấp',
    plateNumber: '72MD1-004.56',
    category: 'electric_bike',
    startDate: getInitialDateStr(0),
    endDate: getInitialDateStr(0),
    startTime: '06:00',
    endTime: '23:30',
    totalDays: 1,
    dailyRate: 150000,
    subtotal: 150000,
    discountAmount: 15000,
    surchargeAmount: 0,
    totalAmount: 135000,
    depositAmount: 500000,
    paidAmount: 135000,
    remainingAmount: 0,
    pointsEarned: 15,
    pointsUsed: 150,
    paymentMethod: 'momo',
    paymentStatus: 'paid',
    rentalStatus: 'active',
    helmetCount: 2,
    hasPhoneHolder: true,
    hasRaincoat: false,
    latitude: 10.3405,
    longitude: 107.0802,
    locationLabel: 'Đường Hoàng Hoa Thám - Bãi Sau Vũng Tàu',
    lastLocationUpdatedAt: 'Vừa cập nhật',
    notes: 'Khách nhận xe tại cửa hàng 119/7 Hoàng Hoa Thám',
    createdAt: new Date(Date.now() - 36000000).toISOString()
  },
  {
    id: 'book-003',
    bookingCode: 'HA-2026-0880',
    ownerUserId: 'user-demo-vip',
    customerName: 'Nguyễn Văn Hùng',
    customerPhone: '0934 355 577',
    customerEmail: 'vip.hoanganh@gmail.com',
    customerIdCard: '077092009999',
    vehicleId: 'veh-sh-mode',
    vehicleName: 'Honda SH Mode 125cc Đỏ Burgundy',
    plateNumber: '72C1-888.99',
    category: 'motorbike',
    startDate: '2026-10-10',
    endDate: '2026-10-12',
    startTime: '09:00',
    endTime: '17:00',
    totalDays: 2,
    dailyRate: 200000,
    subtotal: 400000,
    discountAmount: 0,
    surchargeAmount: 0,
    totalAmount: 400000,
    depositAmount: 500000,
    paidAmount: 400000,
    remainingAmount: 0,
    pointsEarned: 40,
    pointsUsed: 0,
    pointsCredited: true,
    paymentMethod: 'bank_transfer',
    paymentStatus: 'paid',
    rentalStatus: 'completed',
    helmetCount: 2,
    hasPhoneHolder: true,
    hasRaincoat: true,
    latitude: 10.3396,
    longitude: 107.0837,
    locationLabel: 'Trụ sở Hoàng Anh 119/7 Hoàng Hoa Thám',
    notes: 'Đã hoàn trả xe và nhận lại tiền cọc 500.000đ đầy đủ',
    createdAt: '2026-10-10T08:30:00Z'
  },
  {
    id: 'book-vip-001',
    bookingCode: 'HA-2026-0895',
    ownerUserId: 'user-demo-google',
    customerName: 'Nguyễn Minh Tuấn',
    customerPhone: '0908 776 554',
    customerEmail: 'minhtuannasani@gmail.com',
    customerIdCard: '077090005678',
    vehicleId: 'veh-vision-2024',
    vehicleName: 'Honda Vision 2024 Trắng Ngọc Trai',
    plateNumber: '72C1-456.78',
    category: 'motorbike',
    startDate: getInitialDateStr(-5),
    endDate: getInitialDateStr(-3),
    startTime: '08:30',
    endTime: '17:30',
    totalDays: 2,
    dailyRate: 150000,
    subtotal: 300000,
    discountAmount: 0,
    surchargeAmount: 0,
    totalAmount: 300000,
    depositAmount: 500000,
    paidAmount: 300000,
    remainingAmount: 0,
    pointsEarned: 30,
    pointsUsed: 0,
    pointsCredited: true,
    bookingMode: 'wallet_online',
    paymentMethod: 'gpay',
    paymentStatus: 'paid',
    gpayTransaction: {
      txId: 'GPAY-SBX-895002',
      orderCode: 'HA-2026-0895',
      amount: 300000,
      rentalCost: 300000,
      depositAmount: 500000,
      surchargeAmount: 0,
      status: 'paid',
      method: 'GPAY E-Wallet (Sandbox)',
      mode: 'sandbox',
      updatedAt: new Date(Date.now() - 400000000).toISOString()
    },
    rentalStatus: 'completed',
    helmetCount: 2,
    hasPhoneHolder: true,
    hasRaincoat: true,
    latitude: 10.3396,
    longitude: 107.0837,
    locationLabel: 'Trụ sở Hoàng Anh 119/7 Hoàng Hoa Thám',
    notes: 'Đã hoàn trả xe tại 119/7 Hoàng Hoa Thám và nhận đủ 500.000đ tiền cọc',
    createdAt: new Date(Date.now() - 432000000).toISOString()
  }
];

export const INITIAL_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-01',
    date: '2026-10-14 08:30',
    type: 'redeem',
    points: -150,
    description: 'Giảm 15.000đ cho đơn thuê HA-2026-0892',
    bookingCode: 'HA-2026-0892',
    status: 'completed'
  },
  {
    id: 'tx-02',
    date: '2026-10-13 08:00',
    type: 'earn',
    points: 36,
    description: 'Tích điểm đơn thuê HA-2026-0891 (Honda Air Blade)',
    bookingCode: 'HA-2026-0891',
    status: 'completed'
  },
  {
    id: 'tx-03',
    date: '2026-10-10 18:30',
    type: 'earn',
    points: 40,
    description: 'Tích điểm đơn thuê HA-2026-0880 (Honda SH Mode)',
    bookingCode: 'HA-2026-0880',
    status: 'completed'
  },
  {
    id: 'tx-04',
    date: '2026-09-28 10:15',
    type: 'earn',
    points: 80,
    description: 'Tích điểm thuê Loa Kéo Nanomax 2 ngày sự kiện Villa',
    status: 'completed'
  },
  {
    id: 'tx-04b',
    date: '2026-09-20 17:30',
    type: 'earn',
    points: 54,
    description: 'Tích điểm đơn thuê Honda Vision 2024 tại Bãi Sau',
    status: 'completed'
  },
  {
    id: 'tx-05',
    date: '2026-09-15 14:00',
    type: 'bonus',
    points: 500,
    description: 'Thưởng thăng hạng Khách Hàng Thân Thiết Gold Vàng Kim',
    status: 'completed'
  },
  {
    id: 'tx-06',
    date: '2026-09-10 09:45',
    type: 'topup',
    points: 500,
    pointsBase: 500,
    pointsBonus: 0,
    amountMoney: 500000,
    description: 'Nạp gói 500.000đ qua VietQR MB Bank (Đã đối soát)',
    status: 'completed'
  },
  {
    id: 'tx-07',
    date: '2026-09-10 09:45',
    type: 'bonus',
    points: 60,
    description: 'Ưu đãi tặng thêm gói nạp 500.000đ (+60 điểm)',
    status: 'completed'
  },
  {
    id: 'tx-08',
    date: '2026-08-22 11:10',
    type: 'topup',
    points: 300,
    pointsBase: 300,
    pointsBonus: 0,
    amountMoney: 300000,
    description: 'Nạp gói 300.000đ qua Ví MoMo (Đã đối soát)',
    status: 'completed'
  },
  {
    id: 'tx-09',
    date: '2026-08-22 11:10',
    type: 'bonus',
    points: 30,
    description: 'Ưu đãi tặng thêm gói nạp 300.000đ (+10%)',
    status: 'completed'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-01',
    title: 'Đơn thuê xe HA-2026-0891 đang hoạt động',
    message: 'Xe Honda Air Blade 160cc đang trong hành trình. Hotline hỗ trợ 24/7: 0934 355 577.',
    date: 'Hôm nay, 08:00',
    isRead: false,
    type: 'booking'
  },
  {
    id: 'notif-02',
    title: 'Cảnh báo bảo dưỡng xe: 72C1-543.21',
    message: 'Honda Future 125 Fi đã chạy 1.950 km / định mức 2.000 km. Hãy lên lịch thay nhớt trong 50 km nữa.',
    date: 'Hôm nay, 07:15',
    isRead: false,
    type: 'oil_change'
  },
  {
    id: 'notif-03',
    title: 'Tích lũy thành công 36 điểm thưởng',
    message: 'Bạn vừa tích được 36 điểm từ chuyến thuê xe máy. Số dư ví hiện tại là 1.450 điểm.',
    date: 'Hôm qua, 08:00',
    isRead: true,
    type: 'points'
  },
  {
    id: 'notif-04',
    title: 'Ưu đãi cuối tuần Vũng Tàu',
    message: 'Giảm 10% khi thuê từ 3 ngày trở lên hoặc combo Xe máy + Loa kéo cho kỳ nghỉ trọn vẹn.',
    date: '3 ngày trước',
    isRead: true,
    type: 'promo'
  }
];

export const INITIAL_OIL_LOGS: OilChangeLog[] = [
  {
    id: 'oil-01',
    vehicleId: 'veh-sh-mode',
    vehicleName: 'Honda SH Mode 125cc Đỏ Burgundy',
    plateNumber: '72C1-888.99',
    date: '2026-09-20',
    kmAtChange: 6500,
    nextChangeKm: 8000,
    cost: 165000,
    oilBrand: 'Castrol Power1 Scooter 10W-40 0.8L',
    mechanic: 'Hoàng Anh Garage Vũng Tàu',
    notes: 'Đã vệ sinh lọc gió và xịt dầu sên'
  },
  {
    id: 'oil-02',
    vehicleId: 'veh-airblade-160',
    vehicleName: 'Honda Air Blade 160cc Đen Nhám Gold',
    plateNumber: '72C1-678.90',
    date: '2026-09-28',
    kmAtChange: 8100,
    nextChangeKm: 9600,
    cost: 180000,
    oilBrand: 'Motul Scooter Expert LE 10W-40',
    mechanic: 'Hoàng Anh Garage Vũng Tàu',
    notes: 'Kiểm tra má phanh ABS trước sau tốt'
  },
  {
    id: 'oil-03',
    vehicleId: 'veh-lead-cop-lon',
    vehicleName: 'Honda Lead 125cc Cốp Vàng 37 Lít',
    plateNumber: '72C1-333.22',
    date: '2026-09-12',
    kmAtChange: 10600,
    nextChangeKm: 12100,
    cost: 160000,
    oilBrand: 'Honda Genuine Scooter Oil 0.8L',
    mechanic: 'Hoàng Anh Garage Vũng Tàu',
    notes: 'Bơm lốp đủ áp suất 2.2 bar'
  },
  {
    id: 'oil-04',
    vehicleId: 'veh-wave-alpha',
    vehicleName: 'Honda Wave Alpha 110cc Bền Bỉ',
    plateNumber: '72C1-123.45',
    date: '2026-08-30',
    kmAtChange: 13000,
    nextChangeKm: 15000,
    cost: 110000,
    oilBrand: 'Castrol Power1 4T 20W-50',
    mechanic: 'Hoàng Anh Garage Vũng Tàu',
    notes: 'Tăng sên và thay bugi NGK mới'
  }
];

export const INITIAL_TOPUP_PACKAGES: TopupPackage[] = [
  {
    id: 'pkg-150k',
    amount: 150000,
    pointsBase: 150,
    pointsBonus: 0,
    totalPoints: 150,
    badge: 'Khởi Đầu'
  },
  {
    id: 'pkg-200k',
    amount: 200000,
    pointsBase: 200,
    pointsBonus: 10,
    totalPoints: 210,
    badge: '+5% Điểm Thưởng'
  },
  {
    id: 'pkg-300k',
    amount: 300000,
    pointsBase: 300,
    pointsBonus: 30,
    totalPoints: 330,
    badge: '+10% Điểm Thưởng'
  },
  {
    id: 'pkg-450k',
    amount: 450000,
    pointsBase: 450,
    pointsBonus: 45,
    totalPoints: 495,
    badge: '+10% Điểm Thưởng'
  },
  {
    id: 'pkg-500k',
    amount: 500000,
    pointsBase: 500,
    pointsBonus: 60,
    totalPoints: 560,
    badge: 'Được Chọn Nhiều Nhất',
    isPopular: true
  },
  {
    id: 'pkg-1m',
    amount: 1000000,
    pointsBase: 1000,
    pointsBonus: 150,
    totalPoints: 1150,
    badge: '+15% Thưởng Siêu Hời',
    isPopular: true
  },
  {
    id: 'pkg-2m',
    amount: 2000000,
    pointsBase: 2000,
    pointsBonus: 400,
    totalPoints: 2400,
    badge: '+20% Thưởng Khách Thân Thiết'
  },
  {
    id: 'pkg-5m',
    amount: 5000000,
    pointsBase: 5000,
    pointsBonus: 1250,
    totalPoints: 6250,
    badge: '+25% Thưởng Gói VIP Gold'
  },
  {
    id: 'pkg-10m',
    amount: 10000000,
    pointsBase: 10000,
    pointsBonus: 4000,
    totalPoints: 14000,
    badge: '+40% Siêu Ưu Đãi Doanh Nghiệp'
  }
];

export const INITIAL_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'ticket-01',
    ticketCode: 'TK-2026-9021',
    fullName: 'Lê Văn Hòa',
    phone: '0908 776 543',
    email: 'vanhoa.vungtau@gmail.com',
    bookingCode: 'HA-2026-0891',
    category: 'delivery',
    title: 'Hỗ trợ thay đổi thời gian nhận xe sớm hơn 30 phút',
    content: 'Tôi vừa đáp bến tàu Cầu Đá sớm hơn dự kiến 30 phút, xin phép hỗ trợ chuyển giờ giao xe từ 08:30 thành 08:00.',
    status: 'resolved',
    createdAt: '2026-10-14 07:15',
    updatedAt: '2026-10-14 07:30',
    adminReply: 'Bộ phận giao xe Hoàng Anh đã tiếp nhận và đang điều xe đến bến tàu đúng 08:00 theo yêu cầu của quý khách!'
  },
  {
    id: 'ticket-02',
    ticketCode: 'TK-2026-9034',
    fullName: 'Nguyễn Thị Bích Trâm',
    phone: '0938 123 456',
    email: 'bichtram.tour@gmail.com',
    bookingCode: 'HA-2026-0892',
    category: 'points',
    title: 'Xác nhận tích điểm sau khi hoàn thành đơn thuê loa kéo',
    content: 'Tôi muốn kiểm tra xem đơn thuê loa kéo mini vừa rồi đã được cộng 80 điểm thưởng vào ví thành viên chưa ạ?',
    status: 'processing',
    createdAt: '2026-10-14 11:20',
    updatedAt: '2026-10-14 11:45',
    adminReply: 'Hoàng Anh đã kiểm tra hệ thống đối soát, điểm thưởng đang trong hàng đợi phê duyệt và sẽ cộng vào ví trong 15 phút tới.'
  }
];

export const INITIAL_DELIVERY_REQUESTS: DeliveryRequest[] = [
  {
    id: 'del-01',
    requestCode: 'DL-2026-7011',
    customerName: 'Nguyễn Văn Tuấn',
    phone: '0912 345 678',
    bookingCode: 'HA-2026-0891',
    vehicleName: 'Honda Air Blade 160cc Đen Nhám Gold',
    pickupLocation: 'Khách sạn Mường Thanh Vũng Tàu',
    detailedAddress: 'Số 09 Thùy Vân, Phường 2, TP. Vũng Tàu',
    deliveryDate: '2026-10-14',
    deliveryTime: '08:00',
    returnLocation: 'Tại cùng khách sạn Mường Thanh',
    notes: 'Kèm 2 mũ bảo hiểm 3/4 sạch sẽ và áo mưa',
    estimatedFee: 0,
    status: 'in_delivery',
    createdAt: '2026-10-14 07:00'
  },
  {
    id: 'del-02',
    requestCode: 'DL-2026-7012',
    customerName: 'Đặng Minh Khang',
    phone: '0977 888 999',
    bookingCode: 'HA-2026-0895',
    vehicleName: 'Honda SH Mode 125cc Đỏ Burgundy',
    pickupLocation: 'Bến Tàu Cao Tốc Greenlines DP (Cầu Đá)',
    detailedAddress: 'Khu du lịch Cáp Treo Hồ Mây - Cầu Đá, Bãi Trước',
    deliveryDate: '2026-10-15',
    deliveryTime: '09:30',
    returnLocation: 'Bến xe khách Vũng Tàu (Nam Kỳ Khởi Nghĩa)',
    notes: 'Khách xuống tàu lúc 09:20 sáng',
    estimatedFee: 20000,
    status: 'confirmed',
    createdAt: '2026-10-14 10:00'
  }
];

export const INITIAL_EXTRA_SERVICES: ExtraService[] = [
  {
    id: 'srv-ebike-klara',
    name: 'Cho Thuê Xe Máy Điện VinFast Klara S (Pin LFP)',
    category: 'electric',
    price: 170000,
    unit: 'ngày',
    deposit: 500000,
    imageUrl: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80',
    features: ['Quãng đường 194km/lần sạc', 'Chuẩn chống nước IP67', 'Kèm củ sạc gia đình 220V', 'Tặng 2 mũ bảo hiểm'],
    description: 'Phương tiện du lịch xanh, êm ái lướt phố biển không tiếng ồn động cơ và khí thải.',
    condition: 'Chỉ cần xuất trình CCCD hoặc hộ chiếu, không giữ bản gốc.',
    availableStock: 5
  },
  {
    id: 'srv-speaker-dalton',
    name: 'Cho Thuê Loa Kéo Tiệc Biển Dalton Siêu Bass 50cm (1000W)',
    category: 'speaker',
    price: 400000,
    unit: 'ngày',
    deposit: 1000000,
    imageUrl: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80',
    features: ['Công suất 1000W PMPO', 'Bass 50cm cực mạnh', '2 Micro UHF kim loại chống hú', 'Pin dùng 6-8 tiếng'],
    description: 'Chuyên tiệc BBQ bãi biển, Villa nghỉ dưỡng Bãi Sau, teambuilding âm thanh sắc nét.',
    condition: 'Giao tận nơi miễn phí trong bán kính 3km tại Vũng Tàu.',
    availableStock: 3
  },
  {
    id: 'srv-camping-kit',
    name: 'Combo Lều Cắm Trại & Bếp Nướng BBQ Dã Ngoại Đồi Con Heo',
    category: 'outdoor',
    price: 180000,
    unit: 'ngày',
    deposit: 300000,
    imageUrl: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80',
    features: ['Lều 4 người chống mưa tự bung', 'Bếp nướng than hoa inox', '4 Ghế xếp dã ngoại', 'Đèn LED cắm trại'],
    description: 'Trọn bộ cắm trại ngắm hoàng hôn và bình minh tuyệt đẹp trên Đồi Con Heo hoặc Mũi Nghinh Phong.',
    condition: 'Đầy đủ phụ kiện sạch sẽ, kiểm tra kỹ trước khi giao.',
    availableStock: 6
  },
  {
    id: 'srv-helmet-camera-kit',
    name: 'Gói Phụ Kiện Du Lịch: Mũ Bảo Hiểm 3/4 + Giá Đỡ Gắn Gương Quay Clip',
    category: 'accessories',
    price: 40000,
    unit: 'ngày',
    deposit: 100000,
    imageUrl: 'https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?auto=format&fit=crop&w=800&q=80',
    features: ['Mũ 3/4 kính chống lóa', 'Giá đỡ điện thoại hợp kim nhôm chống rung', '2 Áo mưa cánh dơi cao cấp', 'Bản đồ du lịch Vũng Tàu bỏ túi'],
    description: 'Trang bị an toàn và tiện lợi tối đa cho các bạn trẻ thích quay video thước phim du lịch biển.',
    condition: 'Miễn phí khi khách thuê xe từ 3 ngày trở lên.',
    availableStock: 20
  }
];

export const INITIAL_NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'art-01',
    slug: 'kinh-nghiem-thue-xe-may-vung-tau-uy-tin-gia-re',
    title: 'Kinh Nghiệm Thuê Xe Máy Vũng Tàu Uy Tín, Giá Tốt & Tránh Bẫy Giữ Giấy Tờ Gốc',
    category: 'tips',
    categoryLabel: 'Kinh Nghiệm Thuê Xe',
    publishDate: '12/10/2026',
    readTime: '5 phút đọc',
    author: 'Hoàng Anh Rental Editorial',
    summary: 'Tổng hợp bí quyết chọn địa chỉ thuê xe máy Vũng Tàu uy tín, kiểm tra phanh lốp, quy định không giữ CCCD gốc và chính sách hoàn cọc minh bạch.',
    coverImage: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80',
    tableOfContents: [
      { id: 'sec-1', title: '1. Tại sao nên thuê xe máy khi du lịch Vũng Tàu?' },
      { id: 'sec-2', title: '2. Các thủ tục cần thiết: Không để giữ CCCD gốc' },
      { id: 'sec-3', title: '3. Kiểm tra xe trước khi nhận bàn giao' },
      { id: 'sec-4', title: '4. Bảng giá niêm yết và chính sách tại Hoàng Anh' }
    ],
    tags: ['Thuê xe máy Vũng Tàu', 'Bãi Trước', 'Bãi Sau', 'Kinh nghiệm du lịch'],
    contentHtml: `
      <h2 id="sec-1" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">1. Tại sao nên thuê xe máy khi du lịch Vũng Tàu?</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Vũng Tàu nổi tiếng với cung đường biển Trần Phú - Hạ Long - Thùy Vân uốn lượn tuyệt đẹp. Di chuyển bằng xe máy giúp bạn hoàn toàn chủ động thời gian, dễ dàng dừng chân chụp ảnh tại Mũi Nghinh Phong, Hẻm 107 Trần Phú, leo dốc Ngọn Hải Đăng thưởng thức yaourt cô Tiên hay lùng sục hải sản tươi ngon chợ Xóm Lưới mà không lo tắc đường hay tốn kém taxi.</p>
      
      <h2 id="sec-2" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">2. Các thủ tục cần thiết: Không để giữ CCCD gốc</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Nhiều du khách lo ngại việc bị giữ thẻ Căn cước công dân (CCCD) bản gốc khi thuê xe vì còn cần dùng để check-in khách sạn, làm thủ tục máy bay hoặc tàu cao tốc. Tại <strong>Hoàng Anh Vũng Tàu</strong>, chúng tôi áp dụng chính sách văn minh: <em>Chỉ cần đối chiếu hình ảnh CCCD và giấy phép lái xe, cam kết tuyệt đối KHÔNG GIỮ GIẤY TỜ TÙY THÂN GỐC của khách hàng</em>.</p>

      <h2 id="sec-3" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">3. Kiểm tra xe trước khi nhận bàn giao</h2>
      <ul class="list-disc pl-5 mb-4 text-sm space-y-1.5 text-[#2C2C2C]">
        <li><strong>Hệ thống phanh:</strong> Kiểm tra cả phanh trước và sau để đảm bảo độ nhạy, đặc biệt khi đổ dốc Hải Đăng.</li>
        <li><strong>Lốp xe & Đèn còi:</strong> Đảm bảo rãnh lốp còn sâu, đèn pha và xi-nhan sáng rõ khi đi dạo Bãi Trước buổi tối.</li>
        <li><strong>Mức xăng ban đầu:</strong> Nhân viên Hoàng Anh luôn hỗ trợ sẵn xăng ban đầu và tặng kèm bản đồ các trạm xăng gần nhất.</li>
      </ul>

      <h2 id="sec-4" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">4. Bảng giá niêm yết và chính sách tại Hoàng Anh</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Mọi dòng xe từ Honda Wave Alpha (100.000đ/ngày), Honda Vision, Air Blade 160cc cho đến Honda SH Mode đều có giá niêm yết rõ ràng, không phát sinh chi phí ẩn. Hợp đồng bàn giao minh bạch và hoàn cọc 100% ngay khi nhận lại xe.</p>
    `
  },
  {
    id: 'art-02',
    slug: 'top-cung-duong-phuot-xe-may-dep-nhat-vung-tau',
    title: 'Top 5 Cung Đường Biển Đi Xe Máy Đẹp Nhất Vũng Tàu Check-in Sống Ảo Triệu View',
    category: 'travel',
    categoryLabel: 'Du Lịch Vũng Tàu',
    publishDate: '10/10/2026',
    readTime: '6 phút đọc',
    author: 'Nguyễn Minh Quân',
    summary: 'Khám phá cung đường đèo ven biển Trần Phú, dốc Hải Đăng cổ kính, Mũi Nghinh Phong gió lộng và con đường đá hoa tiêu độc đáo.',
    coverImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
    tableOfContents: [
      { id: 'sec-1', title: '1. Cung đường ven biển Trần Phú - Bãi Trước' },
      { id: 'sec-2', title: '2. Cung đường đèo dốc lên Hải Đăng Vũng Tàu' },
      { id: 'sec-3', title: '3. Cung đường Thùy Vân - Bãi Sau sôi động' },
      { id: 'sec-4', title: '4. Mũi Nghinh Phong - Cổng Trời đón gió' }
    ],
    tags: ['Cung đường biển', 'Check-in Vũng Tàu', 'Hải Đăng', 'Mũi Nghinh Phong'],
    contentHtml: `
      <h2 id="sec-1" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">1. Cung đường ven biển Trần Phú - Bãi Trước</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Đoạn đường bắt đầu từ Bạch Dinh uốn quanh chân Núi Lớn, một bên là vách núi đá sừng sững, một bên là biển cả bao la. Buổi chiều ngắm hoàng hôn nhuộm đỏ mặt biển ở đây là trải nghiệm tuyệt vời nhất mà bạn không thể bỏ lỡ.</p>
      
      <h2 id="sec-2" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">2. Cung đường đèo dốc lên Hải Đăng Vũng Tàu</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Con đường dốc quanh co dẫn lên đỉnh ngọn Hải Đăng cổ nhất Việt Nam. Mùa hoa bông gòn hay hoa phượng nở, cả đoạn đèo biến thành khung cảnh lãng mạn như phim Hàn Quốc. Lựa chọn xe số khỏe như Future 125cc hoặc Air Blade 160cc giúp bạn lên dốc êm ái.</p>

      <h2 id="sec-3" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">3. Cung đường Thùy Vân - Bãi Sau sôi động</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Dài hơn 8km với bãi cát vàng thoai thoải, tập trung nhiều khách sạn, resort và quán xá ven biển. Chạy xe dọc Thùy Vân đón gió lộng mát rượi, ghé quảng trường Cột Cờ check-in là hoạt động yêu thích của mọi du khách.</p>

      <h2 id="sec-4" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">4. Mũi Nghinh Phong - Cổng Trời đón gió</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Nơi đón trọn những luồng gió biển Vũng Tàu suốt bốn mùa. Dựng chiếc xe máy chụp cùng "Cổng Trời" hướng thẳng ra Hòn Bà giữa đại dương tạo nên những bức ảnh kỷ niệm khó quên.</p>
    `
  },
  {
    id: 'art-03',
    slug: 'huong-dan-thue-loa-keo-bai-bien-tiec-villa-vung-tau',
    title: 'Bí Quyết Thuê Loa Kéo Tiệc Biển & Villa Vũng Tàu Hát Cực Hay, Không Bị Hú',
    category: 'guide',
    categoryLabel: 'Hướng Dẫn Sử Dụng',
    publishDate: '08/10/2026',
    readTime: '4 phút đọc',
    author: 'Kỹ thuật âm thanh Hoàng Anh',
    summary: 'Cách chọn loa kéo công suất từ 450W đến 1000W phù hợp với không gian tiệc, mẹo chỉnh âm Echo & Reverb và quy định hát karaoke văn minh.',
    coverImage: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1000&q=80',
    tableOfContents: [
      { id: 'sec-1', title: '1. Chọn công suất loa theo quy mô tiệc' },
      { id: 'sec-2', title: '2. Cách kết nối Bluetooth và chỉnh mic chống hú' },
      { id: 'sec-3', title: '3. Quy định giờ giấc hát karaoke văn minh tại Vũng Tàu' }
    ],
    tags: ['Thuê loa kéo Vũng Tàu', 'Karaoke bãi biển', 'Nanomax', 'Dalton'],
    contentHtml: `
      <h2 id="sec-1" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">1. Chọn công suất loa theo quy mô tiệc</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Nếu tiệc gia đình từ 5-10 người tại phòng nghỉ hoặc picnic bãi đá, loa mini 450W là vừa vặn. Nếu tiệc BBQ ngoài trời tại Villa Bãi Sau từ 15-30 người, quý khách nên chọn dòng Nanomax 850W hoặc Dalton Bass 50cm (1000W) để đảm bảo dải âm bass dày và vang xa.</p>
      
      <h2 id="sec-2" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">2. Cách kết nối Bluetooth và chỉnh mic chống hú</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Bật Bluetooth trên điện thoại, dò tìm mã thiết bị loa. Để tránh hú rít, luôn hướng micro ra xa mặt loa tối thiểu 2 mét. Nhân viên Hoàng Anh sẽ hỗ trợ căn chỉnh sẵn Echo, Delay, Bass, Treble chuẩn phòng thu trước khi bàn giao.</p>

      <h2 id="sec-3" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">3. Quy định giờ giấc hát karaoke văn minh tại Vũng Tàu</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Để giữ gìn không gian văn minh cho thành phố du lịch, các đoàn vui chơi nên điều chỉnh âm lượng vừa phải sau 22:00 đêm tại các khu dân cư và villa nghỉ dưỡng.</p>
    `
  },
  {
    id: 'art-04',
    slug: 'chinh-sach-giao-xe-tan-noi-10-phut-hoang-anh',
    title: 'Dịch Vụ Giao Xe Máy Tận Nơi Bến Tàu, Bến Xe & Khách Sạn Chỉ Sau 10 Phút',
    category: 'hoang_anh',
    categoryLabel: 'Tin Tức Hoàng Anh',
    publishDate: '05/10/2026',
    readTime: '3 phút đọc',
    author: 'Ban Quản Trị Hoàng Anh',
    summary: 'Quy trình giao xe máy hỏa tốc tận bến tàu cánh ngầm Greenlines DP, bến xe khách Vũng Tàu và tất cả khách sạn Bãi Trước - Bãi Sau.',
    coverImage: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1000&q=80',
    tableOfContents: [
      { id: 'sec-1', title: '1. Đặt xe trước khi tàu cập bến' },
      { id: 'sec-2', title: '2. Điểm đón linh hoạt không tốn tiền taxi' },
      { id: 'sec-3', title: '3. Cam kết thời gian và chất lượng xe' }
    ],
    tags: ['Giao xe tận nơi', 'Bến tàu Greenlines DP', 'Bến xe Vũng Tàu', 'Khách sạn Thùy Vân'],
    contentHtml: `
      <h2 id="sec-1" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">1. Đặt xe trước khi tàu cập bến</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Quý khách chỉ cần thông báo giờ tàu chạy từ TP.HCM hoặc Cần Giờ, nhân viên giao nhận Hoàng Anh sẽ chủ động có mặt chờ sẵn tại cổng bến tàu Cầu Đá 10 phút trước giờ tàu cập cảng.</p>
      
      <h2 id="sec-2" class="text-xl font-bold text-[#6A1B1A] mt-6 mb-3">2. Điểm đón linh hoạt không tốn tiền taxi</h2>
      <p class="mb-4 text-sm leading-relaxed text-[#2C2C2C]">Nhận xe ngay tại bến giúp bạn tiết kiệm ngay 80.000đ - 120.000đ tiền taxi di chuyển về khách sạn, vừa có ngay phương tiện vi vu biển mà không cần mang vác hành lý cồng kềnh.</p>
    `
  }
];

