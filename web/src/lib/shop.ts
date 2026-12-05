// Thông tin shop — L&L LUXURY AND LIFESTYLE (l2lvn.com)
export const SHOP = {
  ten: 'L&L LUXURY AND LIFESTYLE',
  slogan: 'Đồ Da Cao Cấp · Tinh Tế & Bền Bỉ',
  sloganTruongTon:
    'Hãy tận hưởng chất lượng và phong cách sống trường tồn. Đừng bao giờ nghĩ tới bảo hành bởi vì bạn sẽ chẳng cần đến nó đâu. Yên tâm, trách nhiệm của chúng tôi luôn đi theo bạn và sản phẩm đến trọn đời.',
  thongBaoDauTrang:
    'Uy tín và chất lượng của chúng tôi. Sản phẩm và phong cách là của bạn. Giao hàng hỏa tốc Hà Nội, miễn phí giao hàng toàn quốc',
  moTa: 'Đồ da cao cấp chế tác tinh xảo: ví da nam nguyên khối, ví da nữ và túi đựng tài liệu. Giao hàng hỏa tốc Hà Nội, miễn phí giao hàng toàn quốc.',
  nguoiBan: 'Sự kết hợp hoàn hảo của Iron Dragon',
  diaChi: 'B1.1 Khu đô thị Thanh Hà B Cienco5',
  diaChiNgan: 'B1.1 Khu đô thị Thanh Hà B Cienco5',
  dienThoai: '035.345.8838',
  dienThoaiSo: '0353458838',
  zalo: 'https://zalo.me/0353458838',
  messenger: null as string | null,
  shopee: null as string | null,
  tiktok: null as string | null,
  gioLamViec: '8h00 – 18h00 hằng ngày',
  // Khung thông tin pháp lý riêng ở cuối Footer — điền đầy đủ khi nộp Bộ Công Thương (online.gov.vn)
  phapLy: {
    chuSoHuu: null as string | null,
    maSoThue: null as string | null,
    ngayCapNoiCap: null as string | null,
    email: null as string | null,
    diaChiDayDu: 'B1.1-BT03-03 Khu đô thị Thanh Hà B Cienco5, Phường Phú Lương, Thành phố Hà Nội',
  },
} as const;

export const CHINH_SACH = {
  giaoHang: 'Miễn phí giao hàng toàn quốc',
  hoaToc: 'Giao hỏa tốc nội thành Hà Nội — phí báo khi xác nhận đơn',
  kiemTra: 'Được kiểm tra hàng khi nhận — quý khách nên quay video lúc mở hàng',
  doiSize: 'Đổi size giày, dép, thắt lưng — khách chịu thêm phí ship',
  doiTra: 'Đổi trả trong 3 ngày nếu lỗi nhà sản xuất',
  baoHanh: 'Bảo hành đường may chỉ may trọn đời sản phẩm · Bảo hành 5 năm cho các sản phẩm đồ da',
  baoHanhNgan: 'Bảo hành 5 năm đồ da · Đường may chỉ may trọn đời',
  baoHanhDuongMay: 'Bảo hành đường may chỉ may trọn đời sản phẩm',
  baoHanhDoDa: 'Bảo hành 5 năm đồng nhất cho tất cả các sản phẩm đồ da (nhấn mạnh ví da nam nguyên khối)',
  thanhToan: 'Chuyển khoản ngân hàng, tiền mặt khi nhận hàng (COD), hoặc thanh toán cọc trả trước qua mã QR',
  hopQua: 'Hộp quà + thiệp kể câu chuyện và lời cảm ơn',
  caNhanHoa: 'Khắc chữ 4 bước theo yêu cầu — bắt buộc đặt cọc trước một phần giá trị qua mã QR',
} as const;

export const MIEN_SHIP_TU = 1;

export const GOI_Y_TIM = [
  { ten: 'Ví da nguyên khối', url: '/danh-muc/vi-da-nam' },
  { ten: 'Túi đựng tài liệu', url: '/danh-muc/tui-dung-tai-lieu' },
  { ten: 'Ví da nữ', url: '/danh-muc/vi-da-nu' },
  { ten: 'Dưới 700.000đ', url: '/tim-kiem?gia=duoi-700' },
  { ten: 'Khắc chữ theo ý', url: '/ca-nhan-hoa' },
  { ten: 'Quà tặng doanh nghiệp', url: '/doanh-nghiep' },
];
