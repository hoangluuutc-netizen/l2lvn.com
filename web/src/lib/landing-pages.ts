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
  const phan: string[] = [`Tặng ${quyTac.quaTang}`];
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
    slug: 'vi-da-nguyen-khoi',
    sku: 'VN.UW.N01',
    tieuDeSeo: 'Ví Da Nguyên Miếng Unibody Wallet — LUXURY AND LIFESTYLE',
    moTaSeo:
      'Ví da bò cao cấp nguyên miếng VN.UW.N01, kích thước 12 × 10 cm, giá 390.000đ. Miễn phí giao hàng toàn quốc.',
    nhanTren: 'VÍ DA NGUYÊN MIẾNG · MÃ VN.UW.N01',
    tieuDeChinh: 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI',
    tieuDeMua: 'Ví da bò nguyên miếng, không đường may',
    nhanTinhNangMua: ['12 × 10 cm', '1 ngăn tiền + 2 khe thẻ', 'Nhận khắc tên'],
    cauChuyen:
      'Chế tác từ một tấm da bò cao cấp, cắt liền mạch, gấp nếp nguyên miếng vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
    diemNoiBatHero: [
      'Một tấm da bò cao cấp nguyên miếng — không chắp vá, không đường may, không lo bung chỉ',
      'Kích thước gọn 12 × 10 cm — 01 ngăn tiền lớn + 2 khe đựng thẻ tiện lợi bỏ túi quần',
      'Hỗ trợ khắc tên cá nhân hóa — kiểm hàng trước khi thanh toán (COD)',
    ],
    combo: {
      quaTang: '01 túi đựng phong bao lì xì cho bé bằng da chất lượng cao',
      giamTuSoLuong: PHI_DICH_VU.giamTuSoLuong,
      soTienGiam: PHI_DICH_VU.soTienGiamDon,
    },
    goiChonNhanh: [
      {
        sl: 1,
        nhan: '1 Ví Nguyên Miếng',
        phuDe: 'Tặng 01 túi lì xì da · Miễn phí ship',
      },
      {
        sl: 2,
        nhan: 'Combo 2 Ví (Tiết kiệm 50.000đ)',
        phuDe: 'Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ/đơn · Tặng túi lì xì da',
        noiBat: true,
      },
      {
        sl: 3,
        nhan: 'Combo 3 Ví (Tiết kiệm 50.000đ)',
        phuDe: 'Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ/đơn · Tặng túi lì xì da',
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
        ll: 'Tối giản 12 × 10 cm, phẳng gọn túi quần trước/sau',
        thongThuong: 'Dày cộm nhiều lớp lót vải, nhanh mất phom',
      },
      {
        tieuChi: 'Cá nhân hóa & Quà tặng',
        ll: 'Nhận khắc tên theo yêu cầu · Có hộp quà + thiệp',
        thongThuong: 'Hàng đại trà, ít hỗ trợ khắc tên riêng',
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
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Da Nguyên Miếng VN.UW.N01, đúng màu nâu sẫm và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi tặng túi lì xì da và giảm 50.000đ áp dụng thế nào?',
        dap: 'Đơn trên trang này được tặng kèm 01 túi đựng phong bao lì xì cho bé bằng da và miễn phí giao hàng toàn quốc. Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ một lần cho cả đơn; khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò cao cấp nguyên tấm và khóa nếp gấp theo kết cấu nguyên miếng (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi muốn khắc tên lên ví hoặc đặt hộp quà tặng thì làm thế nào?',
        dap: 'Anh/chị nhập tên muốn khắc (tối đa 20 ký tự) và chọn hộp quà trong form. Phí khắc là 50.000đ/sản phẩm, hộp quà là 30.000đ/hộp. Đơn COD có khắc tên cần cọc 200.000đ/sản phẩm khắc qua QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Chuyển khoản toàn bộ thì không thu cọc riêng.',
      },
      {
        hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
        dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất và bảo hành 12 tháng đồng nhất cho các sản phẩm đồ da cao cấp (không áp dụng hư hỏng do tác động từ phía khách hàng). Quý khách có thể ghé địa chỉ kho hàng và trưng bày: B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội (8h00 – 18h00 hằng ngày).',
      },
    ],
    faqMua: [
      {
        hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Da Nguyên Miếng VN.UW.N01, đúng màu nâu sẫm và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi tặng túi lì xì da và giảm 50.000đ áp dụng thế nào?',
        dap: 'Đơn trên trang này được tặng kèm 01 túi đựng phong bao lì xì cho bé bằng da và miễn phí giao hàng toàn quốc. Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ một lần cho cả đơn; khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò cao cấp nguyên tấm và khóa nếp gấp theo kết cấu nguyên miếng (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi muốn khắc tên lên ví hoặc đặt hộp quà tặng thì làm thế nào?',
        dap: 'Anh/chị nhập tên muốn khắc (tối đa 20 ký tự) và chọn hộp quà ở phần chọn gói hoặc trong form. Phí khắc là 50.000đ/sản phẩm, hộp quà là 30.000đ/hộp. Đơn COD có khắc tên cần cọc 200.000đ/sản phẩm khắc qua QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Chuyển khoản toàn bộ thì không thu cọc riêng.',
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
