// Thông tin shop — L&L LUXURY AND LIFESTYLE (l2lvn.com)
import { GIAO_DIEN } from './giao-dien.ts';

export const SHOP = {
  ten: 'L&L LUXURY AND LIFESTYLE',
  slogan: 'Đồ Da Cao Cấp · Tinh Tế & Bền Bỉ',
  sloganTruongTon: GIAO_DIEN.noiDung.sloganTruongTon,
  thongBaoDauTrang: `${GIAO_DIEN.noiDung.thongBaoVe1} ${GIAO_DIEN.noiDung.thongBaoVe2}`,
  moTa: 'Đồ da cao cấp chế tác tinh xảo: ví da nam nguyên khối, ví da nữ và túi đựng tài liệu. Giao hàng hỏa tốc Hà Nội, miễn phí giao hàng toàn quốc.',
  nguoiBan: 'Nguyễn Hoàng Lưu',
  khauHieuPhu: 'Sự kết hợp hoàn hảo của Iron Dragon',
  diaChi: 'B1.1 Khu đô thị Thanh Hà B Cienco5',
  diaChiNgan: 'B1.1 Khu đô thị Thanh Hà B Cienco5',
  dienThoai: '035.345.8838',
  dienThoaiSo: '0353458838',
  zalo: 'https://zalo.me/0353458838',
  messenger: null as string | null,
  khieuNai: {
    phanHoiTrong: '48 giờ làm việc',
  },
  shopee: null as string | null,
  tiktok: null as string | null,
  gioLamViec: '8h00 – 18h00 hằng ngày',
  // Khung thông tin pháp lý riêng ở cuối Footer — điền đầy đủ khi nộp Bộ Công Thương (online.gov.vn)
  phapLy: {
    chuSoHuu: 'Nguyễn Hoàng Lưu' as string | null,
    // Cá nhân kinh doanh (chưa đăng ký hộ kinh doanh): MST cá nhân = số định danh cá nhân
    loaiChuThe: 'Cá nhân kinh doanh' as string,
    maSoThue: '042088011745' as string | null,
    ngayCapNoiCap: null as string | null,
    email: 'contact@l2lvn.com' as string | null,
    // Địa chỉ cửa hàng: bản đồ, ghé xem hàng, nhận khiếu nại tại chỗ
    diaChiDayDu: 'B1.1-BT03-03 Khu đô thị Thanh Hà B Cienco5, Phường Phú Lương, Thành phố Hà Nội',
    // Địa chỉ chủ sở hữu (thường trú) — trùng hồ sơ thông báo Bộ Công Thương, chủ shop chốt 10/12/2026
    diaChiChuSoHuu: 'Căn hộ 1904, Tòa HH03A, Tổ dân phố Thanh Hà 1, Xã Bình Minh, Thành phố Hà Nội',
    linkThongBaoBCT: null as string | null,
  },
} as const;

export const CHINH_SACH = {
  giaoHang: 'Miễn phí giao hàng toàn quốc',
  hoaToc: 'Giao hỏa tốc nội thành Hà Nội — phí hỏa tốc do khách hàng tự thanh toán',
  kiemTra: 'Được kiểm tra hàng khi nhận — quý khách nên quay video lúc mở hàng',
  doiSize: 'Đổi size giày, dép, thắt lưng — khách chịu thêm phí ship',
  doiTra: 'Đổi trả trong 3 ngày nếu lỗi nhà sản xuất',
  baoHanh: 'Bảo hành đường may chỉ may trọn đời sản phẩm · Bảo hành 5 năm cho các sản phẩm đồ da',
  baoHanhNgan: 'Bảo hành 5 năm đồ da · Đường may chỉ may trọn đời',
  baoHanhDuongMay: 'Bảo hành đường may chỉ may trọn đời sản phẩm',
  baoHanhDoDa: 'Bảo hành 5 năm đồng nhất cho tất cả các sản phẩm đồ da (nhấn mạnh ví da nam nguyên khối)',
  thanhToan: 'Chuyển khoản ngân hàng, tiền mặt khi nhận hàng (COD), hoặc thanh toán cọc trả trước qua mã QR',
  hopQua: 'Hộp quà + thiệp kể câu chuyện và lời cảm ơn',
  caNhanHoa: 'Khắc chữ 4 bước theo yêu cầu — bắt buộc đặt cọc trước 200.000đ/sản phẩm qua mã QR',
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
