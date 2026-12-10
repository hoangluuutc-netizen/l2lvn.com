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
  giaiPhauAnh: { tieuDe: string; moTa: string }[];
  sucChua: { nhan: string; giaTri: string }[];
  soSanh: { tieuChi: string; ll: string; thongThuong: string }[];
  faq: { hoi: string; dap: string }[];
  faqMua?: { hoi: string; dap: string }[];
  danhGia?: DanhGiaKhachLP[];
}

export const LANDING_PAGES: CauHinhLP[] = [
  {
    slug: 'vi-da-nguyen-khoi',
    sku: 'VN.UW.N01',
    tieuDeSeo: 'Ví Da Nguyên Khối Unibody Wallet — L&L LUXURY AND LIFESTYLE',
    moTaSeo:
      'Ví da bò thật nguyên khối VN.UW.N01, kích thước 12 × 10 cm, giá 390.000đ. Miễn phí giao hàng toàn quốc.',
    nhanTren: 'VÍ DA NGUYÊN KHỐI · MÃ VN.UW.N01',
    tieuDeChinh: 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI',
    tieuDeMua: 'Ví da bò nguyên khối, không đường may',
    nhanTinhNangMua: ['12 × 10 cm', '1 ngăn tiền + 2 khe thẻ', 'Nhận khắc tên'],
    cauChuyen:
      'Chế tác từ một tấm da bò thật, cắt liền mạch, gấp nếp nguyên khối vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
    diemNoiBatHero: [
      'Một tấm da bò thật nguyên khối — không chắp vá, không đường may, không lo bung chỉ',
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
        nhan: '1 Ví Nguyên Khối',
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
    giaiPhauAnh: [
      {
        tieuDe: '01 · Diện mạo vân da dập nổi & logo L&L',
        moTa: 'Bề mặt da bò thật màu nâu sẫm trầm tĩnh, dập chìm huy hiệu vương miện L&L LUXURY & LIFESTYLE sắc nét ở góc dưới.',
      },
      {
        tieuDe: '02 · Kết cấu gấp nguyên khối không đường may',
        moTa: 'Cắt liền mạch từ một mảnh da duy nhất và gấp khóa cấu trúc vững chãi — loại bỏ hoàn toàn nỗi lo đứt chỉ, bong mép viền.',
      },
      {
        tieuDe: '03 · Bố cục bên trong tối giản, khoa học',
        moTa: '01 ngăn chính rộng rãi để thẳng tiền mặt kết hợp 2 khe đựng thẻ ngân hàng, CCCD — lấy ra cất vào nhanh gọn.',
      },
      {
        tieuDe: '04 · Phom dáng cứng cáp, đầm tay',
        moTa: 'Kích thước 12 × 10 cm vừa vặn túi quần trước và túi áo vest; da bò thật càng dùng lâu càng mềm tay và lên màu bóng đẹp tự nhiên.',
      },
    ],
    sucChua: [
      { nhan: 'Kích thước', giaTri: 'Ngang 12 × Cao 10 cm' },
      { nhan: 'Cấu trúc ngăn', giaTri: '01 ngăn lớn + 2 khe đựng thẻ' },
      { nhan: 'Chất liệu', giaTri: 'Da bò thật nguyên tấm, nguyên khối' },
      { nhan: 'Màu sắc', giaTri: 'Nâu sẫm · Có nhận khắc tên' },
    ],
    soSanh: [
      {
        tieuChi: 'Kết cấu thân ví',
        ll: 'Cắt từ 1 tấm da bò thật nguyên khối, không đường may',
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
        ll: 'Miễn phí ship · Kiểm hàng COD · Bảo hành 5 năm đồ da',
        thongThuong: 'Thường tính phí ship, ít cam kết bảo hành dài hạn',
      },
    ],
    faq: [
      {
        hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Da Nguyên Khối VN.UW.N01, đúng màu nâu sẫm và chất da bò thật rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi tặng túi lì xì da và giảm 50.000đ áp dụng thế nào?',
        dap: 'Đơn trên trang này được tặng kèm 01 túi đựng phong bao lì xì cho bé bằng da và miễn phí giao hàng toàn quốc. Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ một lần cho cả đơn; khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò thật nguyên tấm và khóa nếp gấp theo kết cấu nguyên khối (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi muốn khắc tên lên ví hoặc đặt hộp quà tặng thì làm thế nào?',
        dap: 'Anh/chị nhập tên muốn khắc (tối đa 20 ký tự) và chọn hộp quà trong form. Phí khắc là 50.000đ/sản phẩm, hộp quà là 30.000đ/hộp. Đơn COD có khắc tên cần cọc 200.000đ/sản phẩm khắc qua QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Chuyển khoản toàn bộ thì không thu cọc riêng.',
      },
      {
        hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
        dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất, bảo hành 5 năm đồng nhất cho dòng ví da nguyên khối và bảo hành đường may chỉ may trọn đời cho các sản phẩm đồ da cao cấp. Quý khách có thể ghé cửa hàng tại B1.1 Khu đô thị Thanh Hà B Cienco5 (8h00 – 18h00 hằng ngày).',
      },
    ],
    faqMua: [
      {
        hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Da Nguyên Khối VN.UW.N01, đúng màu nâu sẫm và chất da bò thật rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi tặng túi lì xì da và giảm 50.000đ áp dụng thế nào?',
        dap: 'Đơn trên trang này được tặng kèm 01 túi đựng phong bao lì xì cho bé bằng da và miễn phí giao hàng toàn quốc. Mua từ 2 sản phẩm bất kỳ của L&L giảm 50.000đ một lần cho cả đơn; khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
      },
      {
        hoi: 'Ví không có đường may thì có bị bung khi đựng nhiều tiền và thẻ không?',
        dap: 'Không. Ví được cắt liền mạch từ một tấm da bò thật nguyên tấm và khóa nếp gấp theo kết cấu nguyên khối (Unibody), giữ phom chắc chắn khi sử dụng hằng ngày.',
      },
      {
        hoi: 'Tôi muốn khắc tên lên ví hoặc đặt hộp quà tặng thì làm thế nào?',
        dap: 'Anh/chị nhập tên muốn khắc (tối đa 20 ký tự) và chọn hộp quà ở phần chọn gói hoặc trong form. Phí khắc là 50.000đ/sản phẩm, hộp quà là 30.000đ/hộp. Đơn COD có khắc tên cần cọc 200.000đ/sản phẩm khắc qua QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Chuyển khoản toàn bộ thì không thu cọc riêng.',
      },
      {
        hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
        dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất hoặc giao nhầm mẫu, hoàn tiền chuyển khoản trong 3 ngày làm việc và bảo hành 5 năm đồ da cho dòng ví da nguyên khối. Quý khách có thể ghé showroom tại B1.1-BT03-03 Khu đô thị Thanh Hà B Cienco5, Phường Phú Lương, Thành phố Hà Nội (8h00 – 18h00 hằng ngày).',
      },
    ],
    danhGia: [],
  },
];

export const timLandingPage = (slug: string) => LANDING_PAGES.find((lp) => lp.slug === slug);
