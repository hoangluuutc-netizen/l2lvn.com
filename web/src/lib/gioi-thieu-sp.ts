// Dữ liệu khối giới thiệu sản phẩm "vòng tròn + video" (mẫu v6) theo từng SKU.
//
// HƯỚNG DẪN CHỦ SHOP THÊM SẢN PHẨM MỚI:
// 1. Đảm bảo sản phẩm trong products/products.csv có tối thiểu 4 ảnh (cột `anh`, ngăn cách bằng `|`).
// 2. Thêm một mục mới vào `GIOI_THIEU_SP` bên dưới với khóa là đúng mã SKU (ví dụ: 'TD.D01').
// 3. Điền đủ 4 phần tử trong `diem` (tương ứng vòng I, II, III, IV):
//    - `anh`: chỉ số ảnh tính từ 0 (0 = ảnh 1, 1 = ảnh 2, 2 = ảnh 3, 3 = ảnh 4 trong products.csv)
//      chọn đúng góc chụp khớp với lời diễn giải.
//    - `tieuDe`: tiêu đề hiện trên tấm lời giới thiệu.
//    - `tenVong` (tùy chọn): nhãn gọn dưới vòng tròn trên máy tính; bỏ trống sẽ dùng `tieuDe`.
//    - `moTa`: lời diễn giải chi tiết.
//    - `thongSo` (tùy chọn): 1–2 cặp nhãn/giá trị ngắn ở chân tấm lời giới thiệu.
// 4. Điền `dai`: 4 thông số ngắn cho dải nền nâu đêm dưới cùng.
// 5. SKU chưa khai báo trong `GIOI_THIEU_SP` sẽ tự ẩn khối này mà không gây lỗi build.

import { slugMau, type BienTheMau, type SanPham } from './san-pham.ts';

export interface ThongSoNho {
  nhan: string;
  giaTri: string;
}

export interface DiemGioiThieu {
  /** Chỉ số ảnh trong sp.anh (0-based: 0 = ảnh 1, 1 = ảnh 2, 2 = ảnh 3, 3 = ảnh 4). */
  anh: number;
  /** Chỉ số ảnh riêng khi bộ ảnh đang dùng là màu Nâu bò (thứ tự ảnh khác các màu còn lại). */
  anhNauBo?: number;
  /** Chỉ số ảnh riêng theo tên màu hoặc slug màu khi các biến thể có số lượng/thứ tự ảnh khác nhau. */
  anhTheoMau?: Record<string, number>;
  tieuDe: string;
  /** Nhãn gọn hiển thị dưới vòng tròn trên máy tính (mặc định dùng tieuDe). */
  tenVong?: string;
  moTa: string;
  thongSo?: ThongSoNho[];
}

/** Chọn chỉ số ảnh của một điểm giới thiệu ứng với màu đang hiển thị. */
export function chonChiSoAnhDiem(
  diem: DiemGioiThieu,
  tenMau?: string | null,
  anhDau?: string | null
): number {
  if (diem.anhTheoMau && tenMau) {
    if (tenMau in diem.anhTheoMau) return diem.anhTheoMau[tenMau]!;
    const mucTieu = slugMau(tenMau);
    if (mucTieu) {
      for (const [k, chiSo] of Object.entries(diem.anhTheoMau)) {
        if (slugMau(k) === mucTieu) return chiSo;
      }
    }
  }
  if (
    diem.anhNauBo !== undefined &&
    (slugMau(tenMau ?? '') === 'nau-bo' || Boolean(anhDau?.includes('-nau-bo-')))
  ) {
    return diem.anhNauBo;
  }
  return diem.anh;
}

export interface GioiThieuSanPham {
  /** Nhãn ngắn phía trên tiêu đề (ví dụ "Ví Da Nguyên Khối"); mặc định rút từ tên sản phẩm. */
  nhan?: string;
  diem: [DiemGioiThieu, DiemGioiThieu, DiemGioiThieu, DiemGioiThieu];
  dai: ThongSoNho[];
}

export type NguonVideo =
  | { loai: 'trong' }
  | { loai: 'youtube'; id: string; anhBia: string }
  | { loai: 'mp4'; src: string };

export const SO_LA_MA = ['I', 'II', 'III', 'IV'] as const;

export const GIOI_THIEU_SP: Record<string, GioiThieuSanPham> = {
  'VN.UW.N01': {
    nhan: 'Ví Nguyên Miếng',
    diem: [
      {
        anh: 0,
        tieuDe: 'Diện mạo vân da dập nổi & logo L&L',
        tenVong: 'Diện mạo vân da & logo L&L',
        moTa: 'Bề mặt da bò cao cấp màu nâu sẫm trầm tĩnh, dập chìm huy hiệu vương miện L&L LUXURY & LIFESTYLE sắc nét ở góc dưới.',
        thongSo: [
          { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
          { nhan: 'Màu', giaTri: 'Nâu sẫm' },
        ],
      },
      {
        anh: 3,
        tieuDe: 'Phom dáng cứng cáp, đầm tay',
        moTa: 'Kích thước 12 × 10 cm vừa vặn túi quần trước và túi áo vest; da bò thật càng dùng lâu càng mềm tay và lên màu bóng đẹp tự nhiên.',
        thongSo: [{ nhan: 'Kích thước', giaTri: '12 × 10 cm' }],
      },
      {
        anh: 1,
        tieuDe: 'Nguyên miếng, không cắt ghép, không chỉ may',
        tenVong: 'Nguyên miếng, không chỉ may',
        moTa: 'Cắt liền mạch từ một mảnh da duy nhất và gấp khóa cấu trúc vững chãi — loại bỏ hoàn toàn nỗi lo đứt chỉ, bong mép viền.',
        thongSo: [{ nhan: 'Kết cấu', giaTri: 'Không đường may' }],
      },
      {
        anh: 2,
        tieuDe: 'Bố cục bên trong tối giản',
        moTa: '01 ngăn chính rộng rãi để thẳng tiền mặt kết hợp 2 khe đựng thẻ ngân hàng, CCCD — lấy ra cất vào nhanh gọn.',
        thongSo: [{ nhan: 'Ngăn', giaTri: '01 ngăn lớn + 2 khe thẻ' }],
      },
    ],
    dai: [
      { nhan: 'Kích thước', giaTri: 'Ngang 12 × Cao 10 cm' },
      { nhan: 'Cấu trúc ngăn', giaTri: '01 ngăn lớn + 2 khe đựng thẻ' },
      { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp nguyên miếng' },
      { nhan: 'Màu sắc', giaTri: 'Nâu sẫm · Bảo hành 12 tháng' },
    ],
  },
  'VD-NM': {
    nhan: 'Ví Nguyên Miếng',
    diem: [
      {
        anh: 0,
        tieuDe: 'Diện mạo tối giản & logo L&L sắc nét',
        tenVong: 'Diện mạo & logo L&L',
        moTa: 'Chế tác từ da bò cao cấp nguyên miếng, bề mặt lì mịn sang trọng kết hợp huy hiệu vương miện L&L dập chìm tinh tế.',
        thongSo: [
          { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
          { nhan: 'Màu sắc', giaTri: 'Nâu bò · Xanh Navy · Đen' },
        ],
      },
      {
        anh: 1,
        anhNauBo: 2,
        tieuDe: 'Dáng đứng gọn gàng, cứng cáp',
        moTa: 'Kích thước Cao 10,5 × Ngang 8,5 cm vừa vặn túi quần trước và túi áo vest; càng dùng lâu da càng mềm tay và lên màu bóng đẹp tự nhiên.',
        thongSo: [{ nhan: 'Kích thước', giaTri: 'Cao 10,5 × Ngang 8,5 cm' }],
      },
      {
        anh: 4,
        tieuDe: 'Nguyên miếng, không cắt ghép, không chỉ may',
        tenVong: 'Nguyên miếng, không chỉ may',
        moTa: 'Cắt liền mạch từ một mảnh da bò duy nhất và gấp khóa cấu trúc vững chãi — loại bỏ hoàn toàn nỗi lo đứt chỉ, bong mép viền.',
        thongSo: [{ nhan: 'Kết cấu', giaTri: 'Không đường may' }],
      },
      {
        anh: 3,
        tieuDe: 'Bố cục bên trong thông minh',
        moTa: '01 ngăn lớn rộng rãi để thẳng tiền mặt kết hợp 2 khe đựng thẻ ngân hàng, CCCD — lấy ra cất vào nhanh gọn, phẳng phiu.',
        thongSo: [{ nhan: 'Ngăn', giaTri: '01 ngăn lớn + 2 khe thẻ' }],
      },
    ],
    dai: [
      { nhan: 'Kích thước', giaTri: 'Cao 10,5 × Ngang 8,5 cm' },
      { nhan: 'Cấu trúc ngăn', giaTri: '01 ngăn lớn + 2 khe đựng thẻ' },
      { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp nguyên miếng' },
      { nhan: 'Màu sắc', giaTri: 'Nâu bò · Xanh Navy · Đen' },
    ],
  },
  'VN-SB': {
    nhan: 'Ví Ngang Slim Bifold - Da Nappa',
    // Chỉ số ảnh theo bộ Xanh Navy (màu đầu): cầm tay, mặt trước, mở ngăn thẻ.
    diem: [
      {
        anh: 0,
        tieuDe: 'Phom dáng ngang thanh lịch phong cách Ý',
        tenVong: 'Phom ngang phong cách Ý',
        moTa: 'Toàn bộ ví chế tác từ da bò cao cấp đồng bộ trong ngoài, bề mặt dập nổi huy hiệu vương miện L&L tinh tế và sắc nét.',
        thongSo: [
          { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
          { nhan: 'Màu sắc', giaTri: 'Xanh Navy · Nâu sẫm · Đen' },
        ],
      },
      {
        anh: 3,
        tieuDe: 'Kích thước gọn gàng, ôm túi',
        moTa: 'Kích thước Ngang 10,5 × Cao 8,0 cm mỏng gọn vừa túi quần âu và túi áo vest, mang nhẹ tay suốt cả ngày dài.',
        thongSo: [{ nhan: 'Kích thước', giaTri: 'Ngang 10,5 × Cao 8,0 cm' }],
      },
      {
        anh: 5,
        tieuDe: 'Gia công tỉ mỉ từ tấm da tuyển chọn',
        tenVong: 'Gia công da bò tỉ mỉ',
        moTa: 'Từng mép da được lạng mỏng đều tay, đường chỉ may chắc chắn giúp phom ví đứng dáng và bền đẹp theo thời gian sử dụng.',
        thongSo: [{ nhan: 'Xuất xứ', giaTri: 'Việt Nam' }],
      },
      {
        anh: 4,
        tieuDe: '2 ngăn lớn + 6 ngăn thẻ khoa học',
        moTa: 'Thiết kế 2 ngăn tiền rộng rãi kết hợp 6 ngăn thẻ sắp xếp gọn gàng cho CCCD, thẻ ngân hàng và danh thiếp.',
        thongSo: [{ nhan: 'Ngăn chứa', giaTri: '2 ngăn rộng + 6 ngăn thẻ' }],
      },
    ],
    dai: [
      { nhan: 'Kích thước', giaTri: 'Ngang 10,5 × Cao 8,0 cm' },
      { nhan: 'Cấu trúc ngăn', giaTri: '2 ngăn rộng rãi + 6 ngăn thẻ' },
      { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
      { nhan: 'Màu sắc', giaTri: 'Xanh Navy · Nâu sẫm · Đen' },
    ],
  },
  'VD-SV': {
    nhan: 'Ví Đứng Slim Vertical - Da Nappa',
    diem: [
      {
        anh: 0,
        tieuDe: 'Dáng đứng hiện đại & huy hiệu L&L',
        tenVong: 'Dáng đứng hiện đại',
        moTa: 'Chất liệu toàn bộ ví là da bò cao cấp tuyển chọn, dập nổi biểu tượng L&L thanh lịch phù hợp cả công sở lẫn dạo phố.',
        thongSo: [
          { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
          { nhan: 'Màu sắc', giaTri: 'Xanh Navy · Nâu sẫm · Đen' },
        ],
      },
      {
        anh: 1,
        tieuDe: 'Tỷ lệ thanh thoát, cầm đầm tay',
        moTa: 'Kích thước Cao 10,5 × Ngang 9,0 cm cân đối, dễ dàng rút thẻ và tiền mặt gọn gàng bằng một tay.',
        thongSo: [{ nhan: 'Kích thước', giaTri: 'Cao 10,5 × Ngang 9,0 cm' }],
      },
      {
        anh: 2,
        tieuDe: 'Hoàn thiện tinh tế từng chi tiết',
        tenVong: 'Hoàn thiện tinh tế',
        moTa: 'Cắt từ tấm da bò chọn lọc, viền cạnh xử lý mượt mà giúp ví giữ phom vững chãi trong quá trình sử dụng hằng ngày.',
        thongSo: [{ nhan: 'Bảo hành', giaTri: '12 tháng đồ da cao cấp' }],
      },
      {
        anh: 3,
        tieuDe: '2 ngăn rộng + 6 ngăn thẻ tiện dụng',
        moTa: 'Không gian chứa thông minh gồm 2 ngăn tiền lớn cùng 6 khe thẻ gọn gàng, đáp ứng đủ nhu cầu thẻ và tiền mặt mỗi ngày.',
        thongSo: [{ nhan: 'Ngăn chứa', giaTri: '2 ngăn rộng + 6 ngăn thẻ' }],
      },
    ],
    dai: [
      { nhan: 'Kích thước', giaTri: 'Cao 10,5 × Ngang 9,0 cm' },
      { nhan: 'Cấu trúc ngăn', giaTri: '2 ngăn rộng rãi + 6 ngăn thẻ' },
      { nhan: 'Chất liệu', giaTri: 'Da bò cao cấp' },
      { nhan: 'Màu sắc', giaTri: 'Xanh Navy · Nâu sẫm · Đen' },
    ],
  },
  'TL-KTD': {
    nhan: 'Thắt Lưng Khóa Tự Động',
    diem: [
      {
        anh: 0,
        anhTheoMau: { 'Khóa vàng dây xanh thẫm': 0, 'Khóa đen dây đen': 0 },
        tieuDe: 'Bản dây 3,4 cm, dáng thanh lịch',
        moTa: 'Dây da bò bản rộng 3,4 cm, dài 115 cm, dùng cho vòng bụng tối đa 105 cm.',
        thongSo: [
          { nhan: 'Bản rộng', giaTri: '3,4 cm' },
          { nhan: 'Chiều dài', giaTri: '115 cm (vòng bụng tối đa 105 cm)' },
        ],
      },
      {
        anh: 8,
        anhTheoMau: { 'Khóa vàng dây xanh thẫm': 8, 'Khóa đen dây đen': 7 },
        tieuDe: 'Dây không đục lỗ',
        moTa: 'Thiết kế dây không đục lỗ; mặt trong có rãnh răng chia nấc nhỏ để chỉnh vừa vòng eo.',
        thongSo: [{ nhan: 'Mặt trong dây', giaTri: 'Rãnh răng chia nấc nhỏ' }],
      },
      {
        anh: 7,
        anhTheoMau: { 'Khóa vàng dây xanh thẫm': 7, 'Khóa đen dây đen': 6 },
        tieuDe: 'Khóa tự động giữ từng nấc',
        moTa: 'Luồn dây qua khóa, kéo tới nấc vừa eo; đầu khóa chế tác từ thép không gỉ.',
        thongSo: [{ nhan: 'Chất liệu khóa', giaTri: 'Thép không gỉ' }],
      },
      {
        anh: 6,
        anhTheoMau: { 'Khóa vàng dây xanh thẫm': 6, 'Khóa đen dây đen': 5 },
        tieuDe: 'Gạt lẫy là mở',
        moTa: 'Lẫy nằm bên cạnh khóa, thao tác gạt nhẹ là mở khóa thuận tiện.',
        thongSo: [{ nhan: 'Vị trí lẫy', giaTri: 'Bên cạnh khóa' }],
      },
    ],
    dai: [
      { nhan: 'Bản dây', giaTri: 'Bản rộng 3,4 cm' },
      { nhan: 'Chiều dài', giaTri: 'Dài 115 cm, vòng bụng tối đa 105 cm' },
      { nhan: 'Chất liệu', giaTri: 'Dây da bò, khóa thép không gỉ' },
      { nhan: 'Phiên bản', giaTri: '2 mẫu khóa vàng, khóa đen' },
    ],
  },
};

/**
 * Kiểm tra tính hợp lệ của dữ liệu giới thiệu sản phẩm lúc build:
 * - Sản phẩm phải có tối thiểu 4 ảnh trong products.csv.
 * - Phải có đúng 4 điểm giới thiệu.
 * - Chỉ số `anh` của từng điểm phải là số nguyên trỏ tới ảnh có thật.
 */
export function kiemTraGioiThieuSp(
  sku: string,
  duLieu: { diem: readonly DiemGioiThieu[]; dai?: readonly ThongSoNho[] },
  anhSanPham: readonly string[]
): void {
  if (!Array.isArray(anhSanPham) || anhSanPham.length < 4) {
    throw new Error(
      `gioi-thieu-sp (${sku}): sản phẩm cần tối thiểu 4 ảnh trong products.csv, hiện có ${anhSanPham?.length ?? 0} ảnh.`
    );
  }
  if (!Array.isArray(duLieu.diem) || duLieu.diem.length !== 4) {
    throw new Error(
      `gioi-thieu-sp (${sku}): cần đúng 4 điểm giới thiệu, hiện có ${duLieu.diem?.length ?? 0} điểm.`
    );
  }
  duLieu.diem.forEach((d, idx) => {
    const laSoNguyen = Number.isInteger(d.anh);
    const anhHopLe = laSoNguyen && d.anh >= 0 && d.anh < anhSanPham.length && Boolean(anhSanPham[d.anh]?.trim());
    if (!anhHopLe) {
      throw new Error(
        `gioi-thieu-sp (${sku}): điểm ${SO_LA_MA[idx] ?? idx + 1} có chỉ số ảnh không hợp lệ (anh=${String(d.anh)}), trong khi sản phẩm có ${anhSanPham.length} ảnh (0..${anhSanPham.length - 1}).`
      );
    }
    if (!d.tieuDe?.trim() || !d.moTa?.trim()) {
      throw new Error(
        `gioi-thieu-sp (${sku}): điểm ${SO_LA_MA[idx] ?? idx + 1} thiếu tiêu đề hoặc mô tả.`
      );
    }
  });
}

/** Trả về dữ liệu khối giới thiệu cho SKU (đã kiểm tra hợp lệ), hoặc null nếu SKU chưa có dữ liệu. */
export function layGioiThieuSp(
  sp: Pick<SanPham, 'sku' | 'anh'> & { bienThe?: readonly Pick<BienTheMau, 'mau' | 'anh'>[] },
  banDo: Record<string, GioiThieuSanPham> = GIOI_THIEU_SP
): GioiThieuSanPham | null {
  const duLieu = banDo[sp.sku] ?? banDo[sp.sku.toUpperCase()];
  if (!duLieu) return null;
  kiemTraGioiThieuSp(sp.sku, duLieu, sp.anh);
  if (sp.bienThe?.length) {
    for (const bt of sp.bienThe) {
      if (!bt.anh.length) continue;
      const diemTheoBt = duLieu.diem.map((d) => ({
        ...d,
        anh: chonChiSoAnhDiem(d, bt.mau, bt.anh[0]),
      }));
      kiemTraGioiThieuSp(`${sp.sku} - ${bt.mau}`, { diem: diemTheoBt, dai: duLieu.dai }, bt.anh);
    }
  }
  return duLieu;
}

const MAU_YT_ID = /^[\w-]{11}$/;
const TEN_MIEN_YT = new Set([
  'youtu.be',
  'www.youtu.be',
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

/** Tách ID video YouTube (11 ký tự) từ link watch, youtu.be, shorts, embed hoặc ID trần. */
export function tachIdYouTube(nguon: string | null | undefined): string | null {
  const raw = String(nguon ?? '').trim();
  if (!raw) return null;

  // Bỏ qua đường dẫn tệp video nội bộ (như .mp4, .webm)
  if (/\.(mp4|webm|mov|m4v)(\?|$)/i.test(raw)) return null;

  // ID 11 ký tự trực tiếp
  if (MAU_YT_ID.test(raw)) return raw;

  // Nếu cột CSV không có http(s), san-pham.ts có thể thêm tiền tố /anh-sp/
  const daGoTienTo = raw.replace(/^\/anh-sp\//i, '');
  const coGiaoThuc = /^https?:\/\//i.test(daGoTienTo)
    ? daGoTienTo
    : /^(?:(?:www|m|music)\.)?(?:youtube(?:-nocookie)?\.com|youtu\.be)\//i.test(daGoTienTo)
      ? `https://${daGoTienTo}`
      : null;

  if (!coGiaoThuc) return null;

  let url: URL;
  try {
    url = new URL(coGiaoThuc);
  } catch {
    return null;
  }

  const host = url.hostname.toLowerCase();
  if (!TEN_MIEN_YT.has(host)) return null;

  let id: string | null = null;
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' || host === 'www.youtu.be') {
    id = segments[0] ?? null;
  } else if (segments[0] === 'watch' || url.searchParams.has('v')) {
    id = url.searchParams.get('v');
  } else if (
    (segments[0] === 'embed' || segments[0] === 'shorts' || segments[0] === 'live') &&
    segments[1]
  ) {
    id = segments[1];
  }

  return id && MAU_YT_ID.test(id) ? id : null;
}

/** Phân loại cột `video` của sản phẩm thành trống, YouTube hoặc mp4 nội bộ. */
export function phanLoaiNguonVideo(video: string | null | undefined): NguonVideo {
  const raw = String(video ?? '').trim();
  if (!raw) return { loai: 'trong' };

  const ytId = tachIdYouTube(raw);
  if (ytId) {
    return {
      loai: 'youtube',
      id: ytId,
      anhBia: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    };
  }

  const src = /^https?:\/\//i.test(raw) || raw.startsWith('/') ? raw : `/anh-sp/${raw}`;
  return { loai: 'mp4', src };
}
