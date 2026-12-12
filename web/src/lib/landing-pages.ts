// Cấu hình Landing Page bán 1 sản phẩm (Hướng C · Hybrid Flagship LP) — L&L LUXURY AND LIFESTYLE.
// Giá gốc / giá bán luôn đọc từ products/products.csv; ưu đãi combo ghi rõ theo xác nhận của chủ shop.
import { PHI_DICH_VU, tinhGiamTheoSoLuong } from './phi-dich-vu.ts';

export interface QuyTacComboLP {
  quaTang: string;
  giamTuSoLuong: number;
  soTienGiam: number;
}

export interface KetQuaGiaLP {
  soLuong: number;
  tamTinhGoc: number;
  giamCombo: number;
  tongThanhToan: number;
  quaTang: string;
  moTaUuDai: string;
}

export function tinhGiaComboLP(giaDonVi: number, soLuongRaw: number, quyTac: QuyTacComboLP): KetQuaGiaLP {
  const soLuong = Math.max(1, Math.min(99, Math.floor(Number(soLuongRaw) || 1)));
  const tamTinhGoc = giaDonVi * soLuong;
  const giamCombo = tinhGiamTheoSoLuong(soLuong);
  const tongThanhToan = Math.max(0, tamTinhGoc - giamCombo);
  const phan: string[] = [/^nhập mã/i.test(quyTac.quaTang) ? quyTac.quaTang : `Tặng ${quyTac.quaTang}`];
  if (giamCombo > 0) {
    phan.push(`Giảm ${giamCombo.toLocaleString('vi-VN')}đ (mua từ ${quyTac.giamTuSoLuong} sản phẩm)`);
  }
  return {
    soLuong,
    tamTinhGoc,
    giamCombo,
    tongThanhToan,
    quaTang: quyTac.quaTang,
    moTaUuDai: phan.join(' · '),
  };
}

export interface DanhGiaKhachLP {
  ten: string;
  noiDung: string;
  ngay?: string;
  diaDiem?: string;
}

export interface CauHinhLP {
  slug: string;
  sku: string;
  mauMacDinh?: string;
  anhBia?: string;
  tieuDeSeo: string;
  moTaSeo: string;
  nhanTren: string;
  tieuDeChinh: string;
  tieuDeMua?: string;
  nhanTinhNangMua?: string[];
  cauChuyen: string;
  diemNoiBatHero: string[];
  combo: QuyTacComboLP;
  goiChonNhanh: { sl: number; nhan: string; phuDe: string; noiBat?: boolean }[];
  soSanh: { tieuChi: string; ll: string; thongThuong: string }[];
  faq: { hoi: string; dap: string }[];
  faqMua?: { hoi: string; dap: string }[];
  danhGia?: DanhGiaKhachLP[];
}

export const LANDING_PAGES: CauHinhLP[] = [
  {
    slug: 'vi-da-nguyen-mieng',
    sku: 'VD-NM',
    mauMacDinh: 'Nâu bò',
    anhBia: '/lp-vd-nm-bia.webp',
    tieuDeSeo: 'Ví Đứng Nguyên Miếng VD-NM — LUXURY AND LIFESTYLE',
    moTaSeo:
      'Ví Đứng Nguyên Miếng VD-NM màu Nâu bò, kích thước Cao 10cm × Ngang 8,5cm, giá 490.000đ. Nhập mã LL838 giảm ngay 5% tổng đơn, miễn phí giao hàng toàn quốc.',
    nhanTren: 'VÍ ĐỨNG NGUYÊN MIẾNG · MÃ VD-NM · MÀU NÂU BÒ',
    tieuDeChinh: 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI',
    tieuDeMua: 'Ví da bò nguyên miếng, không đường may',
    nhanTinhNangMua: ['Cao 10 × Ngang 8,5 cm', '1 ngăn lớn + 2 khe thẻ', '3 màu: Nâu bò · Xanh Navy · Đen'],
    cauChuyen:
      'Chế tác từ một tấm da bò cao cấp, cắt liền mạch, gấp nếp nguyên miếng vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
    diemNoiBatHero: [
      'Một tấm da bò cao cấp nguyên miếng — không chắp vá, không đường may, không lo bung chỉ',
      'Dáng đứng gọn gàng Cao 10cm × Ngang 8,5cm — 01 ngăn lớn rộng rãi + 2 khe thẻ tiện lợi',
      'Nhập mã quà tặng chào đón sản phẩm mới "LL838" giảm ngay 5% tổng đơn · Kiểm hàng COD',
    ],
    combo: {
      quaTang: 'Nhập mã quà tặng chào đón sản phẩm mới "LL838" để được khuyến mãi giảm 5% tổng đơn hàng thanh toán',
      giamTuSoLuong: PHI_DICH_VU.giamTuSoLuong,
      soTienGiam: PHI_DICH_VU.soTienGiamDon,
    },
    goiChonNhanh: [
      {
        sl: 1,
        nhan: '1 Ví Đứng Nguyên Miếng',
        phuDe: 'Nhập mã LL838 giảm 5% tổng đơn · Miễn phí ship toàn quốc',
      },
      {
        sl: 2,
        nhan: 'Combo 2 Ví (Tiết kiệm 50.000đ)',
        phuDe: 'Giảm 50.000đ từ 2 sản phẩm + nhập mã LL838 giảm thêm 5% · Miễn phí ship',
        noiBat: true,
      },
      {
        sl: 3,
        nhan: 'Combo 3 Ví (Tiết kiệm 50.000đ)',
        phuDe: 'Giảm 50.000đ từ 2 sản phẩm + nhập mã LL838 giảm thêm 5% · Miễn phí ship',
      },
    ],
    soSanh: [
      {
        tieuChi: 'Kết cấu thân ví',
        ll: 'Cắt từ 1 tấm da bò cao cấp nguyên miếng, không đường may',
        thongThuong: 'Ghép nhiều mảnh nhỏ, dán keo & khâu nhiều đường chỉ',
      },
      {
        tieuChi: 'Độ bền đường mép',
        ll: 'Không đứt chỉ, không bung đường may theo thời gian',
        thongThuong: 'Dễ sờn chỉ, bong keo viền sau vài tháng bỏ túi',
      },
      {
        tieuChi: 'Độ gọn khi bỏ túi',
        ll: 'Dáng đứng tối giản Cao 10 × Ngang 8,5 cm, phẳng gọn túi quần trước/sau',
        thongThuong: 'Dày cộm nhiều lớp lót vải, nhanh mất phom',
      },
      {
        tieuChi: 'Màu sắc & Quà tặng',
        ll: '3 màu thời thượng (Nâu bò · Xanh Navy · Đen) · Có hộp quà + thiệp',
        thongThuong: 'Ít lựa chọn màu sắc, đóng gói sơ sài',
      },
      {
        tieuChi: 'Chính sách mua hàng',
        ll: 'Miễn phí ship · Kiểm hàng COD · Bảo hành 12 tháng đồ da',
        thongThuong: 'Thường tính phí ship, ít cam kết bảo hành rõ ràng',
      },
    ],
    faq: [
      {
        hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Đứng Nguyên Miếng VD-NM, đúng màu đã chọn (Nâu bò, Xanh Navy hoặc Đen) và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
        dap: 'Mọi đơn đặt sản phẩm mới đều được nhập mã "LL838" tại ô mã giảm giá để giảm ngay 5% tổng đơn hàng thanh toán và miễn phí giao hàng toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó áp dụng thêm mã LL838 giảm 5% trên phần tiền hàng còn lại.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò cao cấp nguyên tấm và khóa nếp gấp theo kết cấu nguyên miếng (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi có thể chọn màu khác hoặc đặt thêm hộp quà tặng không?',
        dap: 'Có. Trang đang chọn sẵn màu Nâu bò, anh/chị có thể đổi nhanh sang Xanh Navy hoặc Đen ngay trong form đặt hàng, đồng thời tích chọn thêm hộp quà + thiệp L&L (30.000đ/hộp) nếu mua làm quà tặng.',
      },
      {
        hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
        dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất và bảo hành 12 tháng đồng nhất cho các sản phẩm đồ da cao cấp (không áp dụng hư hỏng do tác động từ phía khách hàng). Quý khách có thể ghé địa chỉ kho hàng và trưng bày: B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội (8h00 – 18h00 hằng ngày).',
      },
    ],
    faqMua: [
      {
        hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Đứng Nguyên Miếng VD-NM, đúng màu đã chọn (Nâu bò, Xanh Navy hoặc Đen) và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
        dap: 'Mọi đơn đặt sản phẩm mới đều được nhập mã "LL838" tại ô mã giảm giá để giảm ngay 5% tổng đơn hàng thanh toán và miễn phí giao hàng toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó áp dụng thêm mã LL838 giảm 5% trên phần tiền hàng còn lại.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò cao cấp nguyên tấm và khóa nếp gấp theo kết cấu nguyên miếng (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi có thể chọn màu khác hoặc đặt thêm hộp quà tặng không?',
        dap: 'Có. Trang đang chọn sẵn màu Nâu bò, anh/chị có thể đổi nhanh sang Xanh Navy hoặc Đen ngay trong form đặt hàng, đồng thời tích chọn thêm hộp quà + thiệp L&L (30.000đ/hộp) nếu mua làm quà tặng.',
      },
      {
        hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
        dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất hoặc giao nhầm mẫu, hoàn tiền chuyển khoản trong 3 ngày làm việc và bảo hành 12 tháng đồ da cho dòng ví da nguyên miếng (không áp dụng hư hỏng do tác động từ phía khách hàng). Quý khách có thể ghé địa chỉ kho hàng và trưng bày: B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội (8h00 – 18h00 hằng ngày).',
      },
    ],
    danhGia: [],
  },
];

export const timLandingPage = (slug: string) => LANDING_PAGES.find((lp) => lp.slug === slug);
