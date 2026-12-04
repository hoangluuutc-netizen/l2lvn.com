// Thông tin shop — nguồn: brand/ho-so-thuong-hieu.md. Sửa ở đây khi thông tin thay đổi.
export const SHOP = {
  ten: '2Dragon Leather',
  slogan: 'Đồ Da Chất Thật',
  moTa: 'Đồ da bò thật có chứng nhận: ví, thắt lưng, giày dép, túi tài liệu, cặp da. Cửa hàng tại Hà Nội, giao miễn phí toàn quốc.',
  // Chủ shop chưa gửi họ tên người bán → để null, web hiện "đang cập nhật".
  nguoiBan: null as string | null,
  diaChi: 'B1.1-BT03-03 Khu đô thị Thanh Hà B Cienco5, Phường Phú Lương, Thành phố Hà Nội',
  diaChiNgan: 'B1.1-BT03-03 KĐT Thanh Hà B Cienco5, P. Phú Lương, Hà Nội',
  dienThoai: '0353 458 838',
  dienThoaiSo: '0353458838',
  zalo: 'https://zalo.me/0353458838',
  // Chưa có link m.me của Fanpage → để null thì nút Messenger tự ẩn.
  messenger: null as string | null,
  shopee: null as string | null,
  tiktok: null as string | null,
  gioLamViec: '8h00 – 18h00 hằng ngày',
} as const;

/** Chính sách tóm tắt — theo câu trả lời của chủ shop (docs/cau-hoi-website.md, 02/12/2026). */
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

/** Miễn phí giao hàng cho mọi đơn (chủ shop chọn) → ngưỡng = 1 sản phẩm. */
export const MIEN_SHIP_TU = 1;

/** Gợi ý tìm kiếm — chỉ trỏ tới bộ lọc có sẵn. */
export const GOI_Y_TIM = [
  { ten: 'Quà tặng cho anh', url: '/qua-tang' },
  { ten: 'Ví nam mini', url: '/danh-muc/vi-da-nam' },
  { ten: 'Thắt lưng khóa kim', url: '/danh-muc/that-lung' },
  { ten: 'Giày lười da bò', url: '/danh-muc/giay' },
  { ten: 'Cặp da công sở', url: '/danh-muc/cap-da' },
  { ten: 'Dưới 700.000đ', url: '/tim-kiem?gia=duoi-700' },
];
