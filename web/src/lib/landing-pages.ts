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
  /** Meta Pixel ID riêng cho chiến dịch Facebook Ads của Landing Page này (nếu khác Pixel mặc định toàn web). */
  metaPixelId?: string;
  /** Link Messenger có mã ref để Botcake gửi đúng mẫu ví; không khai báo thì trang không hiện nút. */
  messengerUrl?: string;
  tieuDeSeo: string;
  moTaSeo: string;
  nhanTren: string;
  tieuDeChinh: string;
  tieuDeMua?: string;
  nhanTinhNangMua?: string[];
  cauChuyen: string;
  diemNoiBatHero: string[];
  /** Tên dùng ở bảng so sánh và khối cam kết: ví L&L / loại ví đem so / dòng sản phẩm bảo hành. */
  tenSoSanh: { tieuDe: string; ll: string; doiChung: string; doiChungNgan: string; dongBaoHanh: string };
  combo: QuyTacComboLP;
  goiChonNhanh: { sl: number; nhan: string; phuDe: string; noiBat?: boolean }[];
  soSanh: { tieuChi: string; ll: string; thongThuong: string }[];
  faq: { hoi: string; dap: string }[];
  faqMua?: { hoi: string; dap: string }[];
  danhGia?: DanhGiaKhachLP[];
}

const FAQ_VN_SB: CauHinhLP['faq'] = [
  {
    hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
    dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Ngang Slim Bifold VN-SB, đúng màu đã chọn (Xanh Navy, Nâu sẫm hoặc Đen) rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
  },
  {
    hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
    dap: 'Anh/chị nhập mã "LL838" tại ô mã giảm giá để giảm 5% tiền hàng và được miễn phí giao toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó mã LL838 giảm thêm 5% trên phần tiền hàng còn lại.',
  },
  {
    hoi: 'Ví đựng được những gì?',
    dap: 'Ví có 2 ngăn rộng để tiền mặt, giấy tờ và 6 ngăn để thẻ cho CCCD, thẻ ngân hàng, danh thiếp. Kích thước Ngang 10,5 × Cao 8,0 cm, vừa túi quần và túi áo vest.',
  },
  {
    hoi: 'Ba màu của ví có khác nhau về bề mặt da không?',
    dap: 'Có. Màu Xanh Navy có vân đan chìm, màu Nâu sẫm và Đen có bề mặt trơn. Cả ba cùng kích thước, cùng số ngăn và cùng giá. Trang đang chọn sẵn màu Xanh Navy, anh/chị đổi màu ngay trong form đặt hàng.',
  },
  {
    hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
    dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất hoặc giao nhầm mẫu, hoàn tiền chuyển khoản trong 3 ngày làm việc và bảo hành 12 tháng đồ da (không áp dụng hư hỏng do tác động từ phía khách hàng). Quý khách có thể ghé địa chỉ kho hàng và trưng bày: B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội (8h00 – 18h00 hằng ngày).',
  },
];

const FAQ_VD_SV: CauHinhLP['faq'] = [
  {
    hoi: 'Tôi có được kiểm tra ví trước khi thanh toán không?',
    dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Đứng Slim Vertical VD-SV, đúng màu đã chọn (Xanh Navy, Nâu sẫm hoặc Đen) rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
  },
  {
    hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
    dap: 'Anh/chị nhập mã "LL838" tại ô mã giảm giá để giảm 5% tiền hàng và được miễn phí giao toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó mã LL838 giảm thêm 5% trên phần tiền hàng còn lại.',
  },
  {
    hoi: 'Ví có kích thước và ngăn chứa thế nào?',
    dap: 'Ví có kích thước Cao 10,5 × Ngang 9,0 cm, gồm 2 ngăn rộng và 6 ngăn để thẻ theo thông tin sản phẩm L&L.',
  },
  {
    hoi: 'Ví Đứng Slim Vertical có những màu nào?',
    dap: 'Mẫu VD-SV có ba màu Xanh Navy, Nâu sẫm và Đen. Trang đang chọn sẵn màu Xanh Navy; anh/chị có thể đổi màu ngay trong form đặt hàng.',
  },
  {
    hoi: 'Chính sách bảo hành và đổi trả của L&L ra sao?',
    dap: 'Sản phẩm được đổi trả trong 3 ngày nếu có lỗi từ nhà sản xuất hoặc giao nhầm mẫu, hoàn tiền chuyển khoản trong 3 ngày làm việc và bảo hành 12 tháng đồ da (không áp dụng hư hỏng do tác động từ phía khách hàng). Quý khách có thể ghé địa chỉ kho hàng và trưng bày: B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội (8h00 – 18h00 hằng ngày).',
  },
];

export const LANDING_PAGES: CauHinhLP[] = [
  {
    slug: 'vi-da-nguyen-mieng',
    sku: 'VD-NM',
    mauMacDinh: 'Nâu bò',
    anhBia: '/lp-vd-nm-bia.webp',
    tieuDeSeo: 'Ví Nguyên Miếng VD-NM — LUXURY AND LIFESTYLE',
    moTaSeo: 'Ví Nguyên Miếng VD-NM màu Nâu bò, kích thước Cao 10,5cm × Ngang 8,5cm, {gia}. Nhập mã LL838 giảm thêm 5%, miễn phí ship toàn quốc.',
    nhanTren: 'VÍ NGUYÊN MIẾNG · MÃ VD-NM · MÀU NÂU BÒ',
    tieuDeChinh: 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI',
    tieuDeMua: 'Ví da bò nguyên miếng, không đường may',
    nhanTinhNangMua: ['Cao 10,5 × Ngang 8,5 cm', '1 ngăn lớn + 2 khe thẻ', '3 màu: Nâu bò · Xanh Navy · Đen'],
    cauChuyen:
      'Chế tác từ một tấm da bò cao cấp, cắt liền mạch, gấp nếp nguyên miếng vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
    diemNoiBatHero: [
      'Một tấm da bò cao cấp nguyên miếng — không chắp vá, không đường may, không lo bung chỉ',
      'Dáng đứng gọn gàng Cao 10,5cm × Ngang 8,5cm — 01 ngăn lớn rộng rãi + 2 khe thẻ tiện lợi',
      'Nhập mã quà tặng chào đón sản phẩm mới "LL838" giảm ngay 5% tiền hàng · Kiểm hàng COD',
    ],
    tenSoSanh: {
      tieuDe: 'Ví nguyên miếng L&L và ví khâu thường',
      ll: 'Ví Nguyên Miếng L&L',
      doiChung: 'Ví khâu thông thường',
      doiChungNgan: 'Ví khâu thường',
      dongBaoHanh: 'ví da bò nguyên miếng',
    },
    combo: {
      quaTang: 'Nhập mã quà tặng chào đón sản phẩm mới "LL838" để được khuyến mãi giảm 5% tiền hàng',
      giamTuSoLuong: PHI_DICH_VU.giamTuSoLuong,
      soTienGiam: PHI_DICH_VU.soTienGiamDon,
    },
    goiChonNhanh: [
      {
        sl: 1,
        nhan: '1 Ví Nguyên Miếng',
        phuDe: 'Nhập mã LL838 giảm 5% tiền hàng · Miễn phí ship toàn quốc',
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
        ll: 'Dáng đứng tối giản Cao 10,5 × Ngang 8,5 cm, phẳng gọn túi quần trước/sau',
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
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Nguyên Miếng VD-NM, đúng màu đã chọn (Nâu bò, Xanh Navy hoặc Đen) và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
        dap: 'Mọi đơn đặt sản phẩm mới đều được nhập mã "LL838" tại ô mã giảm giá để giảm ngay 5% tiền hàng và miễn phí giao hàng toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó áp dụng thêm mã LL838 giảm 5% trên phần tiền hàng còn lại.',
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
        dap: 'Có. Anh/chị được mở hộp kiểm tra đúng mẫu Ví Nguyên Miếng VD-NM, đúng màu đã chọn (Nâu bò, Xanh Navy hoặc Đen) và chất da bò cao cấp rồi mới thanh toán COD cho bưu tá. Anh/chị nên quay lại video lúc mở hộp để L&L hỗ trợ nhanh khi cần.',
      },
      {
        hoi: 'Ưu đãi nhập mã LL838 giảm 5% và giảm 50.000đ từ 2 sản phẩm áp dụng thế nào?',
        dap: 'Mọi đơn đặt sản phẩm mới đều được nhập mã "LL838" tại ô mã giảm giá để giảm ngay 5% tiền hàng và miễn phí giao hàng toàn quốc. Khi mua từ 2 sản phẩm bất kỳ của L&L, hệ thống giảm trước 50.000đ cho cả đơn, sau đó áp dụng thêm mã LL838 giảm 5% trên phần tiền hàng còn lại.',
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
  {
    slug: 'vi-ngang-slim-bifold',
    sku: 'VN-SB',
    messengerUrl: 'https://m.me/1548545988334126?ref=2600934',
    mauMacDinh: 'Xanh Navy',
    metaPixelId: '1190719283450945',
    tieuDeSeo: 'Ví Ngang Slim Bifold Da Nappa VN-SB — LUXURY AND LIFESTYLE',
    moTaSeo: 'Ví Ngang Slim Bifold da Nappa VN-SB màu Xanh Navy, Ngang 10,5 × Cao 8,0 cm, 2 ngăn rộng và 6 ngăn thẻ, {gia}. Nhập mã LL838 giảm thêm 5%.',
    nhanTren: 'VÍ NGANG SLIM BIFOLD · MÃ VN-SB · XANH NAVY',
    tieuDeChinh: 'MỎNG GỌN TRONG TÚI, CHỈN CHU KHI MỞ RA',
    tieuDeMua: 'Ví ngang da Nappa, mỏng gọn mà đủ 6 ngăn thẻ',
    nhanTinhNangMua: ['Ngang 10,5 × Cao 8,0 cm', '2 ngăn rộng + 6 ngăn thẻ', '3 màu: Xanh Navy · Nâu sẫm · Đen'],
    cauChuyen:
      'Dáng ví ngang quen thuộc, làm mỏng và gọn theo phong cách Ý. Toàn bộ ví bằng da bò cao cấp, huy hiệu L&L dập chìm ở góc, đủ chỗ cho tiền mặt, giấy tờ và những tấm thẻ dùng hằng ngày.',
    diemNoiBatHero: [
      'Toàn bộ ví bằng da bò cao cấp, cả mặt ngoài lẫn bên trong',
      'Ngang 10,5 × Cao 8,0 cm, 2 ngăn rộng rãi và 6 ngăn để thẻ',
      'Nhập mã "LL838" giảm 5% tiền hàng · Kiểm hàng COD',
    ],
    tenSoSanh: {
      tieuDe: 'Ví ngang Slim Bifold L&L và ví ngang thông thường',
      ll: 'Ví Slim Bifold L&L',
      doiChung: 'Ví ngang thông thường',
      doiChungNgan: 'Ví ngang thường',
      dongBaoHanh: 'ví ngang da Nappa',
    },
    combo: {
      quaTang: 'Nhập mã quà tặng chào đón sản phẩm mới "LL838" để được khuyến mãi giảm 5% tiền hàng',
      giamTuSoLuong: PHI_DICH_VU.giamTuSoLuong,
      soTienGiam: PHI_DICH_VU.soTienGiamDon,
    },
    goiChonNhanh: [
      {
        sl: 1,
        nhan: '1 Ví Slim Bifold',
        phuDe: 'Nhập mã LL838 giảm 5% tiền hàng · Miễn phí ship toàn quốc',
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
        tieuChi: 'Chất liệu',
        ll: 'Toàn bộ ví bằng da bò cao cấp, cả ngoài lẫn trong',
        thongThuong: 'Nhiều mẫu chỉ dùng da mặt ngoài, bên trong lót vải hoặc giả da',
      },
      {
        tieuChi: 'Độ gọn khi bỏ túi',
        ll: 'Dáng mỏng Ngang 10,5 × Cao 8,0 cm, vừa túi quần và túi áo vest',
        thongThuong: 'Nhiều mẫu dày, cộm túi khi đựng thẻ',
      },
      {
        tieuChi: 'Sắp xếp bên trong',
        ll: '2 ngăn rộng rãi và 6 ngăn để thẻ, mở ra là thấy ngay',
        thongThuong: 'Số ngăn tùy mẫu, thẻ dễ phải xếp chồng',
      },
      {
        tieuChi: 'Màu sắc & Quà tặng',
        ll: '3 màu Xanh Navy · Nâu sẫm · Đen, có hộp quà + thiệp (+30.000đ)',
        thongThuong: 'Tùy nơi bán, thường không kèm hộp quà',
      },
      {
        tieuChi: 'Chính sách mua hàng',
        ll: 'Miễn phí ship · Kiểm hàng COD · Bảo hành 12 tháng đồ da',
        thongThuong: 'Thường tính phí ship, ít cam kết bảo hành rõ ràng',
      },
    ],
    faq: FAQ_VN_SB,
    danhGia: [],
  },
  {
    slug: 'vi-dung-slim-vertical',
    sku: 'VD-SV',
    messengerUrl: 'https://m.me/1548545988334126?ref=2600935',
    mauMacDinh: 'Xanh Navy',
    metaPixelId: '1190719283450945',
    tieuDeSeo: 'Ví Đứng Slim Vertical Da Nappa VD-SV — LUXURY AND LIFESTYLE',
    moTaSeo: 'Ví Đứng Slim Vertical da Nappa VD-SV màu Xanh Navy, Cao 10,5 × Ngang 9,0 cm, 2 ngăn rộng và 6 ngăn thẻ, {gia}. Nhập mã LL838 giảm thêm 5%.',
    nhanTren: 'VÍ ĐỨNG SLIM VERTICAL · MÃ VD-SV · XANH NAVY',
    tieuDeChinh: 'DÁNG ĐỨNG GỌN GÀNG, CHỈN CHU MỌI NGÀY',
    tieuDeMua: 'Ví đứng da Nappa, dáng dọc thanh lịch',
    nhanTinhNangMua: ['Cao 10,5 × Ngang 9,0 cm', '2 ngăn rộng + 6 ngăn thẻ', '3 màu: Xanh Navy · Nâu sẫm · Đen'],
    cauChuyen: 'Ví Đứng Slim Vertical có dáng dọc thanh lịch, chế tác từ da bò cao cấp kiểu dáng phong cách Ý. Thiết kế gọn gàng với 2 ngăn rộng và 6 ngăn để thẻ, phù hợp cho những vật dụng thường dùng mỗi ngày.',
    diemNoiBatHero: [
      'Da bò cao cấp kiểu dáng thanh lịch, phong cách Ý',
      'Dáng đứng Cao 10,5 × Ngang 9,0 cm, gồm 2 ngăn rộng và 6 ngăn để thẻ',
      'Nhập mã "LL838" giảm 5% tiền hàng · Kiểm hàng COD',
    ],
    tenSoSanh: {
      tieuDe: 'Ví Đứng Slim Vertical L&L và ví đứng thông thường',
      ll: 'Ví Đứng Slim Vertical L&L',
      doiChung: 'Ví đứng thông thường',
      doiChungNgan: 'Ví đứng thường',
      dongBaoHanh: 'ví đứng da Nappa',
    },
    combo: {
      quaTang: 'Nhập mã quà tặng chào đón sản phẩm mới "LL838" để được khuyến mãi giảm 5% tiền hàng',
      giamTuSoLuong: PHI_DICH_VU.giamTuSoLuong,
      soTienGiam: PHI_DICH_VU.soTienGiamDon,
    },
    goiChonNhanh: [
      { sl: 1, nhan: '1 Ví Đứng Slim Vertical', phuDe: 'Nhập mã LL838 giảm 5% tiền hàng · Miễn phí ship toàn quốc' },
      { sl: 2, nhan: 'Combo 2 Ví (Tiết kiệm 50.000đ)', phuDe: 'Giảm 50.000đ từ 2 sản phẩm + nhập mã LL838 giảm thêm 5% · Miễn phí ship', noiBat: true },
      { sl: 3, nhan: 'Combo 3 Ví (Tiết kiệm 50.000đ)', phuDe: 'Giảm 50.000đ từ 2 sản phẩm + nhập mã LL838 giảm thêm 5% · Miễn phí ship' },
    ],
    soSanh: [
      { tieuChi: 'Chất liệu', ll: 'Da bò cao cấp kiểu dáng thanh lịch', thongThuong: 'Chất liệu tùy mẫu sản phẩm' },
      { tieuChi: 'Kiểu dáng', ll: 'Ví đứng Slim Vertical, Cao 10,5 × Ngang 9,0 cm', thongThuong: 'Kiểu dáng và kích thước tùy mẫu' },
      { tieuChi: 'Ngăn chứa', ll: '2 ngăn rộng và 6 ngăn để thẻ', thongThuong: 'Số ngăn tùy mẫu' },
      { tieuChi: 'Màu sắc', ll: 'Xanh Navy · Nâu sẫm · Đen', thongThuong: 'Tùy nơi bán' },
      { tieuChi: 'Chính sách mua hàng', ll: 'Kiểm hàng COD · Bảo hành 12 tháng đồ da', thongThuong: 'Chính sách tùy nơi bán' },
    ],
    faq: FAQ_VD_SV,
    danhGia: [],
  },
];

export const timLandingPage = (slug: string) => LANDING_PAGES.find((lp) => lp.slug === slug);
