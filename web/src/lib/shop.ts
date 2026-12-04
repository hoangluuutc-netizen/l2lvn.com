// Thông tin shop — L&L LUXURY AND LIFESTYLE (l2lvn.com)
export const SHOP = {
  ten: 'L&L LUXURY AND LIFESTYLE',
  slogan: 'Đồ Da Bò Thật · Tinh Tế & Bền Bỉ',
  moTa: 'Đồ da bò thật có chứng nhận: ví da nguyên khối, ví da nữ, túi đựng tài liệu, thắt lưng, giày dép và cặp da. Cửa hàng tại Hà Nội, giao miễn phí toàn quốc.',
  nguoiBan: null as string | null,
  diaChi: 'B1.1-BT03-03 Khu đô thị Thanh Hà B Cienco5, Phường Phú Lương, Thành phố Hà Nội',
  diaChiNgan: 'B1.1-BT03-03 KĐT Thanh Hà B Cienco5, P. Phú Lương, Hà Nội',
  dienThoai: '0353 458 838',
  dienThoaiSo: '0353458838',
  zalo: 'https://zalo.me/0353458838',
  messenger: null as string | null,
  shopee: null as string | null,
  tiktok: null as string | null,
  gioLamViec: '8h00 – 18h00 hằng ngày',
} as const;

export const CHINH_SACH = {
  giaoHang: 'Miễn phí giao hàng toàn quốc',
  hoaToc: 'Giao hỏa tốc nội thành Hà Nội — phí báo khi xác nhận đơn',
  kiemTra: 'Được kiểm tra hàng khi nhận — quý khách nên quay video lúc mở hàng',
  doiSize: 'Đổi size giày, dép, thắt lưng — khách chịu thêm phí ship',
  doiTra: 'Đổi trả trong 3 ngày nếu lỗi nhà sản xuất',
  baoHanh: 'Bảo hành 3 tháng: đường chỉ, khóa kéo, độ bền da',
  thanhToan: 'Thanh toán khi nhận hàng (COD) hoặc chuyển khoản QR',
  hopQua: 'Hộp quà + thiệp kể câu chuyện và lời cảm ơn',
  caNhanHoa: 'Khắc tên, miếng da tạo hình, in tag theo ý — đặt cọc trước, tính thêm phí',
} as const;

export const MIEN_SHIP_TU = 1;

export const GOI_Y_TIM = [
  { ten: 'Ví da nguyên khối', url: '/danh-muc/vi-da-nam' },
  { ten: 'Túi đựng tài liệu', url: '/danh-muc/tui-dung-tai-lieu' },
  { ten: 'Ví da nữ', url: '/danh-muc/vi-da-nu' },
  { ten: 'Dưới 700.000đ', url: '/tim-kiem?gia=duoi-700' },
  { ten: 'Khắc tên theo ý', url: '/ca-nhan-hoa' },
  { ten: 'Quà tặng doanh nghiệp', url: '/doanh-nghiep' },
];
