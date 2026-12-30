// Bộ chuẩn hóa & ẩn danh đơn hàng thật theo Kiểu 1 (ví dụ: "Anh L.H.T. (Hà Nội)").
// Bảo đảm tuyệt đối không bao giờ lưu hay trả về họ tên đầy đủ, số điện thoại, email hay địa chỉ cụ thể.
import { phanTichMaBienThePancake } from './ma-pancake.ts';

export type XungHoKhach = 'Anh' | 'Chị' | 'Quý khách';
export type TrangThaiHienThi = 'Vừa đặt hàng' | 'Đã xác nhận' | 'Đang giao' | 'Đã nhận hàng';
export type LoaiHanhDongFb = 'like' | 'comment' | 'share' | 'follow';
export type NhanHanhDongFb =
  | 'đã thích bài viết của L&L'
  | 'đã bình luận trên Fanpage'
  | 'đã chia sẻ bài viết'
  | 'đã theo dõi Fanpage';

export interface FanPageThoDauVao {
  id?: string | number;
  hoTen?: string;
  xungHo?: string;
  gioiTinh?: string;
  hanhDong?: string;
  daDuyet?: boolean;
  nguon?: 'fb-tuyen-chon' | 'pancake-pages' | 'meta-graph';
}

export interface MucFanpageThucTe {
  id: string;
  loai: 'fanpage';
  xungHo: XungHoKhach;
  tenVietTat: string;
  hienThiKhach: string;
  hanhDong: LoaiHanhDongFb;
  nhanHanhDong: NhanHanhDongFb;
  nguon: 'fb-tuyen-chon' | 'pancake-pages' | 'meta-graph';
}

export interface ThongKeFanpage {
  soThich: number;
  soTheoDoi: number;
}

export interface ThongKeFeed {
  tong: number;
  daMua: number;
  thich: number;
  binhLuan: number;
  chiaSe: number;
}

export type MucFeedHopNhat = (MucDonThucTe & { loai: 'don-hang' }) | MucFanpageThucTe;

export interface SanPhamTraCuu {
  sku: string;
  ten: string;
  url: string;
  giaBan?: number;
  anh?: string | string[] | null;
  bienThe?: { mau: string; anh?: string | string[] | null }[];
}

export interface DonThoDauVao {
  id?: string | number;
  hoTen?: string;
  xungHo?: string;
  gioiTinh?: string;
  tinhThanh?: string;
  diaChi?: string;
  sku?: string;
  tenSanPham?: string;
  mau?: string;
  trangThai?: string | number;
  thoiGianIso?: string;
  thoiGianHienThi?: string;
  nhanXetDaDuyet?: string;
  daDuyet?: boolean;
  nguon?: 'pancake' | 'tuyen-chon';
}

export interface MucDonThucTe {
  id: string;
  xungHo: XungHoKhach;
  tenVietTat: string;
  tinhThanh: string;
  hienThiKhach: string;
  sku: string;
  tenSanPham: string;
  mau: string;
  anh: string;
  urlSanPham: string;
  trangThaiNhan: TrangThaiHienThi;
  nhanXetDaDuyet: string;
  nguon: 'pancake' | 'tuyen-chon';
}

// Danh sách 34 tỉnh/thành hiện hành + các cách viết phổ biến / tên cũ để rút gọn chỉ còn tên tỉnh/thành.
const DANH_MUC_TINH: { chuan: string; tuKhoa: string[] }[] = [
  { chuan: 'Hà Nội', tuKhoa: ['ha noi', 'hanoi', 'hn'] },
  { chuan: 'TP.HCM', tuKhoa: ['ho chi minh', 'tp hcm', 'tphcm', 'tp.hcm', 'sai gon', 'saigon', 'hcm', 'binh duong', 'ba ria', 'vung tau'] },
  { chuan: 'Đà Nẵng', tuKhoa: ['da nang', 'danang', 'quang nam'] },
  { chuan: 'Hải Phòng', tuKhoa: ['hai phong', 'haiphong', 'hai duong'] },
  { chuan: 'Cần Thơ', tuKhoa: ['can tho', 'cantho', 'soc trang', 'hau giang'] },
  { chuan: 'Huế', tuKhoa: ['thua thien hue', 'tp hue', 'thanh pho hue', 'hue'] },
  { chuan: 'An Giang', tuKhoa: ['an giang', 'kien giang'] },
  { chuan: 'Bắc Ninh', tuKhoa: ['bac ninh', 'bac giang'] },
  { chuan: 'Cà Mau', tuKhoa: ['ca mau', 'bac lieu'] },
  { chuan: 'Cao Bằng', tuKhoa: ['cao bang'] },
  { chuan: 'Đắk Lắk', tuKhoa: ['dak lak', 'dac lac', 'phu yen'] },
  { chuan: 'Điện Biên', tuKhoa: ['dien bien'] },
  { chuan: 'Đồng Nai', tuKhoa: ['dong nai', 'binh phuoc'] },
  { chuan: 'Đồng Tháp', tuKhoa: ['dong thap', 'tien giang'] },
  { chuan: 'Gia Lai', tuKhoa: ['gia lai', 'binh dinh'] },
  { chuan: 'Hà Tĩnh', tuKhoa: ['ha tinh'] },
  { chuan: 'Hưng Yên', tuKhoa: ['hung yen', 'thai binh'] },
  { chuan: 'Khánh Hòa', tuKhoa: ['khanh hoa', 'ninh thuan', 'nha trang'] },
  { chuan: 'Lai Châu', tuKhoa: ['lai chau'] },
  { chuan: 'Lâm Đồng', tuKhoa: ['lam dong', 'dak nong', 'binh thuan', 'da lat'] },
  { chuan: 'Lạng Sơn', tuKhoa: ['lang son'] },
  { chuan: 'Lào Cai', tuKhoa: ['lao cai', 'yen bai'] },
  { chuan: 'Nghệ An', tuKhoa: ['nghe an', 'tp vinh'] },
  { chuan: 'Ninh Bình', tuKhoa: ['ninh binh', 'ha nam', 'nam dinh'] },
  { chuan: 'Phú Thọ', tuKhoa: ['phu tho', 'vinh phuc', 'hoa binh'] },
  { chuan: 'Quảng Ngãi', tuKhoa: ['quang ngai', 'kon tum'] },
  { chuan: 'Quảng Ninh', tuKhoa: ['quang ninh', 'ha long'] },
  { chuan: 'Quảng Trị', tuKhoa: ['quang tri', 'quang binh'] },
  { chuan: 'Sơn La', tuKhoa: ['son la'] },
  { chuan: 'Tây Ninh', tuKhoa: ['tay ninh', 'long an'] },
  { chuan: 'Thái Nguyên', tuKhoa: ['thai nguyen', 'bac kan'] },
  { chuan: 'Thanh Hóa', tuKhoa: ['thanh hoa'] },
  { chuan: 'Tuyên Quang', tuKhoa: ['tuyen quang', 'ha giang'] },
  { chuan: 'Vĩnh Long', tuKhoa: ['vinh long', 'ben tre', 'tra vinh'] },
];

const TIEN_TO_XUNG_HO = new Set([
  'anh', 'chi', 'chị', 'a', 'c', 'mr', 'mrs', 'ms', 'miss',
  'chu', 'chú', 'co', 'cô', 'bac', 'bác', 'em', 'ban', 'bạn', 'quy', 'quý', 'khach', 'khách',
]);

const TEN_DEM_NU = new Set(['thi', 'thị', 'ngoc', 'ngọc', 'thu', 'thanh', 'phuong', 'phương', 'thao', 'thảo', 'huong', 'hương', 'linh', 'trang', 'mai', 'lan', 'hoa', 'quynh', 'quỳnh']);
const TEN_DEM_NAM = new Set(['van', 'văn', 'duc', 'đức', 'quang', 'minh', 'hoang', 'hoàng', 'huy', 'tuan', 'tuấn', 'manh', 'mạnh', 'tien', 'tiến', 'xuan', 'xuân', 'trong', 'trọng', 'dinh', 'đình', 'ba', 'bá', 'huu', 'hữu', 'viet', 'việt', 'anh']);

// Mã trạng thái Pancake bị loại bỏ (hủy, xóa, hoàn hàng)
const TRANG_THAI_PANCAKE_LOAI = new Set([4, 5, 6, 7, 15]);

const TRANG_THAI_PANCAKE_NHAN: Record<number, TrangThaiHienThi> = {
  0: 'Vừa đặt hàng',
  17: 'Vừa đặt hàng',
  20: 'Vừa đặt hàng',
  1: 'Đã xác nhận',
  8: 'Đã xác nhận',
  9: 'Đã xác nhận',
  11: 'Đã xác nhận',
  12: 'Đã xác nhận',
  13: 'Đã xác nhận',
  2: 'Đang giao',
  3: 'Đã nhận hàng',
  16: 'Đã nhận hàng',
};

function boDau(s: string): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function bamNgan(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 8);
}

/**
 * Chuẩn hóa xưng hô và ẩn danh họ tên khách hàng theo Kiểu 1:
 * chỉ giữ chữ cái đầu từng từ + dấu chấm (ví dụ: "Lê Huy Thành" -> "L.H.T.").
 */
export function anDanhTenKieu1(
  hoTenTho: string | undefined,
  xungHoGoiY?: string,
  gioiTinh?: string,
): { xungHo: XungHoKhach; tenVietTat: string } {
  const goc = String(hoTenTho ?? '').trim();
  const xungGoiY = boDau(xungHoGoiY ?? '');
  const gt = boDau(gioiTinh ?? '');

  let xungHo: XungHoKhach | null = null;
  if (xungGoiY === 'anh' || gt === 'nam' || gt === 'male' || gt === 'm') xungHo = 'Anh';
  else if (xungGoiY === 'chi' || gt === 'nu' || gt === 'female' || gt === 'f') xungHo = 'Chị';
  else if (xungGoiY === 'quy khach') xungHo = 'Quý khách';

  // Nếu đã đúng dạng chữ cái đầu Kiểu 1 (ví dụ "Anh L.H.T." hoặc "L.H.T.")
  const khopSan = goc.match(/^(?:(anh|chị|chi|quý khách|quy khach)\s+)?((?:[\p{L}]\.){1,5})$/iu);
  if (khopSan) {
    const tienTo = boDau(khopSan[1] ?? '');
    if (!xungHo) {
      if (tienTo === 'anh') xungHo = 'Anh';
      else if (tienTo === 'chi') xungHo = 'Chị';
      else xungHo = 'Quý khách';
    }
    const chuDau = khopSan[2]!.toLocaleUpperCase('vi-VN');
    return { xungHo, tenVietTat: chuDau };
  }

  // Loại bỏ toàn bộ số, ký tự đặc biệt, email hoặc SĐT nếu bị dính trong chuỗi tên
  const sach = goc
    .replace(/\S+@\S+\.\S+/g, ' ')
    .replace(/(\+84|84|0)?[\d\s.\-()]{7,}/g, ' ')
    .replace(/[^\p{L}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const tu = sach ? sach.split(' ') : [];
  if (tu.length && !xungHo) {
    const dau = boDau(tu[0]!);
    if (dau === 'anh' || dau === 'a' || dau === 'mr' || dau === 'chu') xungHo = 'Anh';
    else if (dau === 'chi' || dau === 'c' || dau === 'ms' || dau === 'mrs' || dau === 'miss' || dau === 'co') xungHo = 'Chị';
  }

  // Bỏ tiền tố xưng hô ở đầu (nhưng giữ lại nếu cả chuỗi chỉ còn 1 từ)
  while (tu.length > 1 && TIEN_TO_XUNG_HO.has(boDau(tu[0]!))) {
    tu.shift();
  }
  if (tu.length === 1 && TIEN_TO_XUNG_HO.has(boDau(tu[0]!))) {
    tu.pop();
  }

  if (!xungHo && tu.length >= 2) {
    const tuGiua = boDau(tu[1]!);
    if (tuGiua === 'thi') xungHo = 'Chị';
    else if (tuGiua === 'van' || TEN_DEM_NAM.has(tuGiua)) xungHo = 'Anh';
    else if (TEN_DEM_NU.has(tuGiua)) xungHo = 'Chị';
  }

  const chuCai = tu
    .slice(0, 4)
    .map((w) => Array.from(w)[0]?.toLocaleUpperCase('vi-VN') ?? '')
    .filter((c) => /^\p{L}$/u.test(c));

  const tenVietTat = chuCai.length ? `${chuCai.join('.')}.` : 'K.H.';
  return {
    xungHo: xungHo ?? 'Quý khách',
    tenVietTat,
  };
}

/**
 * Chỉ rút trích tên Tỉnh/Thành phố từ địa chỉ hoặc trường tỉnh; loại bỏ hoàn toàn số nhà, ngõ, phường/xã.
 */
export function trichTinhThanh(diaChiHoacTinh: string | undefined): string {
  const raw = String(diaChiHoacTinh ?? '').trim();
  if (!raw) return 'Việt Nam';
  const norm = boDau(raw);
  // Ưu tiên kiểm tra từ phần cuối địa chỉ (thường là tên tỉnh/thành sau dấu phẩy)
  const phan = norm.split(/[,;\-|/]/).map((p) => p.trim()).filter(Boolean).reverse();
  const ungVien = [...phan, norm];
  for (const doan of ungVien) {
    for (const tinh of DANH_MUC_TINH) {
      for (const kw of tinh.tuKhoa) {
        const re = new RegExp(`(^|\\s)${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`, 'i');
        if (re.test(doan)) return tinh.chuan;
      }
    }
  }
  return 'Việt Nam';
}

/**
 * Lọc sạch mọi dấu vết SĐT, email, số nhà, đường/ngõ khỏi nhận xét đã duyệt của khách.
 */
export function lamSachGhiChuAnToan(ghiChu: string | undefined): string {
  const s = String(ghiChu ?? '').trim();
  if (!s) return '';
  if (/(\+84|0)[35789][\s.\-]?\d{2,4}[\s.\-]?\d{2,4}[\s.\-]?\d{2,4}/.test(s)) return '';
  if (/\d{8,}/.test(s.replace(/[\s.\-]/g, ''))) return '';
  if (/\S+@\S+\.\S+/.test(s)) return '';
  if (/\b(so nha|ngo|ngach|hem|chung cu|toa nha|thon|ap|xom|to dan pho|khu pho)\b/i.test(boDau(s))) return '';
  return s.replace(/\s+/g, ' ').slice(0, 120);
}

export function chuanHoaTrangThai(tt: string | number | undefined): TrangThaiHienThi | null {
  if (typeof tt === 'number') {
    if (TRANG_THAI_PANCAKE_LOAI.has(tt)) return null;
    return TRANG_THAI_PANCAKE_NHAN[tt] ?? 'Đã xác nhận';
  }
  const s = boDau(String(tt ?? ''));
  if (!s) return 'Đã xác nhận';
  if (/(huy|hoan|xoa)/.test(s)) return null;
  if (/(da nhan|thanh cong|thu tien|hoan tat)/.test(s)) return 'Đã nhận hàng';
  if (/(dang giao|van chuyen)/.test(s)) return 'Đang giao';
  if (/(vua dat|moi|cho xac nhan)/.test(s)) return 'Vừa đặt hàng';
  return 'Đã xác nhận';
}

export function dinhDangThoiGianGon(iso: string | undefined, hienTai = new Date()): string {
  if (!iso) return 'Gần đây';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Gần đây';
  const diffPhut = Math.floor((hienTai.getTime() - d.getTime()) / 60_000);
  if (diffPhut < 0) return 'Gần đây';
  if (diffPhut < 60) return diffPhut <= 2 ? 'Vừa xong' : `${diffPhut} phút trước`;
  const diffGio = Math.floor(diffPhut / 60);
  if (diffGio < 24) return `${diffGio} giờ trước`;
  const diffNgay = Math.floor(diffGio / 24);
  if (diffNgay === 1) return 'Hôm qua';
  if (diffNgay <= 7) return `${diffNgay} ngày trước`;
  const p = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(d);
  const map = Object.fromEntries(p.map((x) => [x.type, x.value]));
  return `${map.day}/${map.month}/${map.year}`;
}

function layAnhHopLe(nguon: string | string[] | null | undefined): string {
  const ds = Array.isArray(nguon) ? nguon : (typeof nguon === 'string' ? [nguon] : []);
  for (const raw of ds) {
    const s = String(raw ?? '').trim();
    if (s.length > 1 && s.startsWith('/') && !/^\/+$/.test(s)) return s;
  }
  return '';
}

function timSanPham(don: DonThoDauVao, danhSachSp: SanPhamTraCuu[]): SanPhamTraCuu | null {
  const skuNhap = String(don.sku ?? '').trim().toUpperCase();
  if (skuNhap) {
    const khop = danhSachSp.find((s) => s.sku.toUpperCase() === skuNhap);
    if (khop) return khop;
  }
  const tenNhap = boDau(don.tenSanPham ?? '');
  if (tenNhap) {
    const khopTen = danhSachSp.find((s) => boDau(s.ten).includes(tenNhap) || tenNhap.includes(boDau(s.ten)));
    if (khopTen) return khopTen;
  }
  return null;
}

/**
 * Chuyển 1 đơn hàng thật (từ Pancake POS hoặc file tuyển chọn) thành mục hiển thị ẩn danh Kiểu 1.
 * Trả về null nếu đơn bị hủy/hoàn hoặc không khớp sản phẩm hợp lệ.
 * Không lưu hay trả mốc thời gian ra trình duyệt.
 */
export function anDanhDonHangKieu1(
  don: DonThoDauVao,
  danhSachSp: SanPhamTraCuu[],
  _hienTai = new Date(),
): MucDonThucTe | null {
  if (don.daDuyet === false) return null;
  const trangThaiNhan = chuanHoaTrangThai(don.trangThai);
  if (!trangThaiNhan) return null;

  const sp = timSanPham(don, danhSachSp);
  const tenSanPham = sp?.ten ?? String(don.tenSanPham ?? '').trim();
  if (!tenSanPham) return null;

  const { xungHo, tenVietTat } = anDanhTenKieu1(don.hoTen, don.xungHo, don.gioiTinh);
  const tinhThanh = trichTinhThanh(don.tinhThanh || don.diaChi);
  const hienThiKhach = tinhThanh && tinhThanh !== 'Việt Nam'
    ? `${xungHo} ${tenVietTat} (${tinhThanh})`
    : `${xungHo} ${tenVietTat}`;

  const mau = String(don.mau ?? '').trim();
  const mauNorm = boDau(mau);
  const bienThe = mauNorm
    ? (sp?.bienThe?.find((b) => boDau(b.mau) === mauNorm)
      ?? sp?.bienThe?.find((b) => boDau(b.mau).includes(mauNorm) || mauNorm.includes(boDau(b.mau))))
    : undefined;
  const anh = layAnhHopLe(bienThe?.anh) || layAnhHopLe(sp?.anh) || layAnhHopLe(sp?.bienThe?.[0]?.anh);
  const urlSanPham = sp?.url ?? '/tim-kiem';
  const thoiGianIsoNoiBo = don.thoiGianIso ? String(don.thoiGianIso) : '';
  const nhanXetDaDuyet = lamSachGhiChuAnToan(don.nhanXetDaDuyet);
  const sku = sp?.sku ?? String(don.sku ?? '').trim().toUpperCase();

  const muc: MucDonThucTe = {
    id: `ll-${bamNgan(`${don.id ?? ''}|${tenVietTat}|${tinhThanh}|${sku}|${thoiGianIsoNoiBo}`)}`,
    xungHo,
    tenVietTat,
    tinhThanh,
    hienThiKhach,
    sku,
    tenSanPham,
    mau,
    anh,
    urlSanPham,
    trangThaiNhan,
    nhanXetDaDuyet,
    nguon: don.nguon ?? 'tuyen-chon',
  };

  return kiemTraKhongLoDanhTinh(muc) ? muc : null;
}

/**
 * Kiểm tra bất biến bảo mật: bảo đảm không lọt tên đầy đủ, SĐT, email, địa chỉ chi tiết hay mốc thời gian.
 */
export function kiemTraKhongLoDanhTinh(muc: MucDonThucTe): boolean {
  if (!/^([\p{L}]\.){1,5}$/u.test(muc.tenVietTat)) return false;
  if ('thoiGianIso' in (muc as unknown as Record<string, unknown>)) return false;
  if ('thoiGianHienThi' in (muc as unknown as Record<string, unknown>)) return false;
  if (muc.anh === '/') return false;
  const chuoiKiem = JSON.stringify({
    hienThiKhach: muc.hienThiKhach,
    tinhThanh: muc.tinhThanh,
    nhanXetDaDuyet: muc.nhanXetDaDuyet,
  });
  if (/\d{8,}/.test(chuoiKiem.replace(/[\s.\-]/g, ''))) return false;
  if (/\S+@\S+\.\S+/.test(chuoiKiem)) return false;
  if (/\b(so nha|ngo|ngach|hem|chung cu|toa nha|thon|ap|xom|to dan pho|khu pho)\b/i.test(boDau(chuoiKiem))) return false;
  return true;
}

/** Chuyển đơn thô từ Pancake POS API sang dạng `DonThoDauVao` trước khi ẩn danh Kiểu 1. */
export function docDonPancakeTho(order: any): DonThoDauVao | null {
  if (!order || typeof order !== 'object') return null;
  const status = Number(order.status);
  if (Number.isFinite(status) && TRANG_THAI_PANCAKE_LOAI.has(status)) return null;

  // Lấy món đầu tiên có mã bán trên web; quà tặng hoặc món mã lạ đứng trước thì bỏ qua.
  let monHopLe: any = null;
  let parsed: ReturnType<typeof phanTichMaBienThePancake> = null;
  for (const mon of Array.isArray(order.items) ? order.items : []) {
    const candidates = [
      mon?.variation_info?.display_id,
      mon?.variation_info?.custom_id,
      mon?.display_id,
      mon?.custom_id,
    ];
    for (const c of candidates) {
      parsed = phanTichMaBienThePancake(String(c ?? ''));
      if (parsed) break;
    }
    if (parsed) { monHopLe = mon; break; }
  }
  if (!parsed) return null;
  const { sku, mau } = parsed;

  const hoTen = String(
    order?.shipping_address?.full_name ??
    order?.bill_full_name ??
    order?.customer?.name ??
    '',
  ).trim();

  const diaChi = String(
    order?.shipping_address?.province_name ??
    order?.shipping_address?.full_address ??
    order?.shipping_address?.address ??
    '',
  ).trim();

  const tenSanPham = String(
    monHopLe?.variation_info?.name ??
    monHopLe?.product_name ??
    '',
  ).trim();

  const thoiGianIso = String(order?.updated_at ?? order?.inserted_at ?? '').trim();

  return {
    id: order.id ?? order.custom_id ?? '',
    hoTen,
    gioiTinh: String(order?.customer?.gender ?? ''),
    diaChi,
    sku,
    tenSanPham,
    mau,
    trangThai: Number.isFinite(status) ? status : 'Đã xác nhận',
    thoiGianIso,
    // Tuyệt đối không tự lấy ghi chú giao hàng từ Pancake để tránh lộ hướng dẫn riêng/SĐT/địa chỉ.
    nhanXetDaDuyet: '',
    nguon: 'pancake',
  };
}

const NHAN_HANH_DONG_FB: Record<LoaiHanhDongFb, NhanHanhDongFb> = {
  like: 'đã thích bài viết của L&L',
  comment: 'đã bình luận trên Fanpage',
  share: 'đã chia sẻ bài viết',
  follow: 'đã theo dõi Fanpage',
};

const THU_TU_HANH_DONG_FB: LoaiHanhDongFb[] = ['like', 'comment', 'share', 'follow'];

/** Chuẩn hóa hành động tương tác Fanpage: like, comment, share hoặc follow. */
export function chuanHoaHanhDongFb(raw: string | undefined): { hanhDong: LoaiHanhDongFb; nhanHanhDong: NhanHanhDongFb } {
  const s = boDau(String(raw ?? ''));
  if (/(comment|binh luan|cmt)/.test(s)) {
    return { hanhDong: 'comment', nhanHanhDong: NHAN_HANH_DONG_FB.comment };
  }
  if (/(share|chia se)/.test(s)) {
    return { hanhDong: 'share', nhanHanhDong: NHAN_HANH_DONG_FB.share };
  }
  if (/(thich|like|reaction|tim)/.test(s)) {
    return { hanhDong: 'like', nhanHanhDong: NHAN_HANH_DONG_FB.like };
  }
  return { hanhDong: 'follow', nhanHanhDong: NHAN_HANH_DONG_FB.follow };
}

/**
 * Ẩn danh người đã thích / bình luận / chia sẻ / theo dõi Fanpage theo đúng Kiểu 1 ("Anh N.H.A.").
 * Bảo mật nghiêm ngặt: KHÔNG trả về họ tên đầy đủ, SĐT, link Facebook, ảnh đại diện cá nhân, nội dung bình luận hay mốc thời gian.
 */
export function anDanhNguoiTheoDoiFbKieu1(tho: FanPageThoDauVao): MucFanpageThucTe | null {
  if (!tho || tho.daDuyet === false) return null;
  const hoTenGoc = String(tho.hoTen ?? '').trim();
  if (!hoTenGoc) return null;

  const { xungHo, tenVietTat } = anDanhTenKieu1(hoTenGoc, tho.xungHo, tho.gioiTinh);
  if (tenVietTat === 'K.H.' && !/\p{L}/u.test(hoTenGoc)) return null;

  const { hanhDong, nhanHanhDong } = chuanHoaHanhDongFb(tho.hanhDong);
  const muc: MucFanpageThucTe = {
    id: `fb-${bamNgan(`${tho.id ?? ''}|${tenVietTat}|${hanhDong}`)}`,
    loai: 'fanpage',
    xungHo,
    tenVietTat,
    hienThiKhach: `${xungHo} ${tenVietTat}`,
    hanhDong,
    nhanHanhDong,
    nguon: tho.nguon ?? 'fb-tuyen-chon',
  };

  return kiemTraFanpageKhongLoDanhTinh(muc) ? muc : null;
}

/** Kiểm tra bất biến bảo mật cho mục Fanpage: chuẩn Kiểu 1, không PII, không URL, không mốc thời gian. */
export function kiemTraFanpageKhongLoDanhTinh(muc: MucFanpageThucTe): boolean {
  if (!/^([\p{L}]\.){1,5}$/u.test(muc.tenVietTat)) return false;
  if (!(muc.hanhDong in NHAN_HANH_DONG_FB)) return false;
  if (muc.nhanHanhDong !== NHAN_HANH_DONG_FB[muc.hanhDong]) return false;
  if ('thoiGianIso' in (muc as unknown as Record<string, unknown>)) return false;
  if ('thoiGianHienThi' in (muc as unknown as Record<string, unknown>)) return false;
  const chuoiKiem = JSON.stringify({ hienThiKhach: muc.hienThiKhach, nhanHanhDong: muc.nhanHanhDong });
  if (/\d{4,}/.test(chuoiKiem.replace(/[\s.\-]/g, ''))) return false;
  if (/(https?:\/\/|facebook\.com|fb\.com|@)/i.test(chuoiKiem)) return false;
  return true;
}

/** Sắp xếp luân phiên các hành động Facebook (like -> comment -> share -> follow). */
function sapXepLuanPhienFanpage(fanpage: MucFanpageThucTe[]): MucFanpageThucTe[] {
  const nhom = new Map<LoaiHanhDongFb, MucFanpageThucTe[]>();
  for (const loai of THU_TU_HANH_DONG_FB) nhom.set(loai, []);
  for (const muc of fanpage) {
    if (!kiemTraFanpageKhongLoDanhTinh(muc)) continue;
    nhom.get(muc.hanhDong)?.push(muc);
  }
  const kq: MucFanpageThucTe[] = [];
  let con = true;
  while (con) {
    con = false;
    for (const loai of THU_TU_HANH_DONG_FB) {
      const ds = nhom.get(loai)!;
      if (ds.length > 0) {
        kq.push(ds.shift()!);
        con = true;
      }
    }
  }
  return kq;
}

/** Trộn xen kẽ đơn hàng thật (Pancake POS) và tương tác Fanpage theo tỷ lệ 2 đơn : 1 tương tác, luân phiên loại hành động. */
export function tronXenKeDonVaFanpage(
  donHang: MucDonThucTe[],
  fanpage: MucFanpageThucTe[],
  gioiHan = 15,
): MucFeedHopNhat[] {
  const fbLuanPhien = sapXepLuanPhienFanpage(fanpage);
  const kq: MucFeedHopNhat[] = [];
  let i = 0;
  let j = 0;
  while (kq.length < gioiHan && (i < donHang.length || j < fbLuanPhien.length)) {
    for (let k = 0; k < 2 && i < donHang.length && kq.length < gioiHan; k++) {
      kq.push({ ...donHang[i++]!, loai: 'don-hang' });
    }
    if (j < fbLuanPhien.length && kq.length < gioiHan) {
      kq.push(fbLuanPhien[j++]!);
    }
  }
  return kq;
}
