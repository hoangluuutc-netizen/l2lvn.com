// Nguồn cấu hình giao diện trực quan (đồng bộ hai chiều với L&L Visual Studio trên web).
import duLieu from '../data/giao-dien.json' with { type: 'json' };

export interface KieuPhanTu {
  color?: string;
  backgroundColor?: string;
  fontFamily?: 'mac-dinh' | 'sans' | 'serif';
  fontSize?: number;
  fontWeight?: 'mac-dinh' | '400' | '600' | '700';
  fontStyle?: 'mac-dinh' | 'normal' | 'italic';
  textTransform?: 'mac-dinh' | 'none' | 'uppercase';
  textAlign?: 'mac-dinh' | 'left' | 'center' | 'right';
  letterSpacing?: number;
  paddingX?: number;
  paddingY?: number;
  borderRadius?: number;
}

export interface CauHinhGiaoDien {
  mau: {
    nenToi: string;
    nenPhuToi: string;
    nenThanhTren: string;
    vangDong: string;
    vangDongDam: string;
    nenKem: string;
    chuTrenNenSang: string;
  };
  kichThuoc: {
    coLogoPx: number;
    coPhuLogoPx: number;
    gianPhuLogoEm: number;
    coHeroPx: number;
    coTieuDeMucPx: number;
    coChuThanPx: number;
    boGocPx: number;
  };
  hienThi: {
    bannerNoel: boolean;
    thiepNoel: boolean;
    khoiBaoHanh: boolean;
    khoiKhacChu: boolean;
    khoiQuaTangDoanhNghiep: boolean;
  };
  noiDung: {
    thongBaoVe1: string;
    thongBaoVe2: string;
    tieuDeHero1: string;
    tieuDeHero2: string;
    moTaHero: string;
    sloganTruongTon: string;
    noelTieuDe: string;
    noelMoTa: string;
    noelQuaTang: string;
  };
  /** Bản đồ ghi đè mọi đoạn chữ chỉnh trực tiếp trên bất kỳ trang nào (key -> text). */
  vanBanTuyChinh: Record<string, string>;
  /** Bản đồ ghi đè kiểu hiển thị riêng của từng phần tử (màu chữ, nền, cỡ chữ, phông, đệm, bo góc). */
  kieuTuyChinh: Record<string, KieuPhanTu>;
}

const MAC_DINH_MAU = {
  nenToi: '#351717',
  nenPhuToi: '#211E1A',
  nenThanhTren: '#0D0C0B',
  vangDong: '#B8935A',
  vangDongDam: '#7A5C22',
  nenKem: '#EEEAE2',
  chuTrenNenSang: '#151412',
};

const MAC_DINH_KICH_THUOC = {
  coLogoPx: 34,
  coPhuLogoPx: 8.5,
  gianPhuLogoEm: 0.24,
  coHeroPx: 74,
  coTieuDeMucPx: 46,
  coChuThanPx: 16,
  boGocPx: 0,
};

const duLieuAny = duLieu as Partial<CauHinhGiaoDien>;

export const GIAO_DIEN: CauHinhGiaoDien = {
  mau: { ...MAC_DINH_MAU, ...(duLieuAny.mau ?? {}) },
  kichThuoc: { ...MAC_DINH_KICH_THUOC, ...(duLieuAny.kichThuoc ?? {}) },
  hienThi: duLieu.hienThi,
  noiDung: duLieu.noiDung,
  vanBanTuyChinh: { ...(duLieuAny.vanBanTuyChinh ?? {}) },
  kieuTuyChinh: { ...(duLieuAny.kieuTuyChinh ?? {}) },
};

/** Kiểm tra mã màu hex an toàn (#RRGGBB) trước khi gắn vào CSS variable. */
export function maMauHopLe(hex: string, macDinh: string): string {
  return /^#[0-9a-fA-F]{6}$/.test((hex ?? '').trim()) ? hex.trim() : macDinh;
}

/** Chuẩn hóa pathname thành khóa trang nhất quán giữa dev, static file và URL sạch. */
export function chuanHoaDuongDanTrang(pathname: string): string {
  const s = (pathname || '/').replace(/\.html$/i, '').replace(/\/index$/i, '') || '/';
  return s.length > 1 && s.endsWith('/') ? s.slice(0, -1) : s;
}

/** Tạo chuỗi CSS variables gắn lên thẻ <html> để áp dụng màu sắc, cỡ chữ & bo góc tức thì. */
export function taoCssBienGiaoDien(gd: CauHinhGiaoDien = GIAO_DIEN): string {
  const nenToi = maMauHopLe(gd.mau.nenToi, MAC_DINH_MAU.nenToi);
  const nenPhuToi = maMauHopLe(gd.mau.nenPhuToi, MAC_DINH_MAU.nenPhuToi);
  const nenThanhTren = maMauHopLe(gd.mau.nenThanhTren, MAC_DINH_MAU.nenThanhTren);
  const vangDong = maMauHopLe(gd.mau.vangDong, MAC_DINH_MAU.vangDong);
  const vangDongDam = maMauHopLe(gd.mau.vangDongDam, MAC_DINH_MAU.vangDongDam);
  const nenKem = maMauHopLe(gd.mau.nenKem, MAC_DINH_MAU.nenKem);
  const chuTrenNenSang = maMauHopLe(gd.mau.chuTrenNenSang, MAC_DINH_MAU.chuTrenNenSang);

  const coLogo = Math.max(18, Math.min(42, Number(gd.kichThuoc.coLogoPx) || 34));
  const coPhuLogo = Math.max(7.5, Math.min(14, Number(gd.kichThuoc.coPhuLogoPx) || 8.5));
  const gianPhu = Math.max(0.08, Math.min(0.4, Number(gd.kichThuoc.gianPhuLogoEm) || 0.24));
  const coHero = Math.max(40, Math.min(88, Number(gd.kichThuoc.coHeroPx) || 74));
  const coTieuDeMuc = Math.max(20, Math.min(46, Number(gd.kichThuoc.coTieuDeMucPx) || 46));
  const coChuThan = Math.max(13, Math.min(19, Number(gd.kichThuoc.coChuThanPx) || 16));
  const boGoc = Math.max(0, Math.min(16, Number(gd.kichThuoc.boGocPx) || 0));

  return [
    `--color-than:${nenToi}`,
    `--color-da:${nenPhuToi}`,
    `--color-dasam:${nenThanhTren}`,
    `--color-trang:${vangDong}`,
    `--color-dasang:${vangDongDam}`,
    `--color-kem:${nenKem}`,
    `--ll-chu-sang:${chuTrenNenSang}`,
    `--ll-logo-size:${coLogo}px`,
    `--ll-logo-sub-size:${coPhuLogo}px`,
    `--ll-logo-sub-track:${gianPhu}em`,
    `--ll-hero-size:${coHero}px`,
    `--ll-h2-size:${coTieuDeMuc}px`,
    `--ll-body-size:${coChuThan}px`,
    `--ll-radius:${boGoc}px`,
  ].join(';');
}
