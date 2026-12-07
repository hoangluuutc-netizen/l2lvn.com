// Nguồn cấu hình giao diện trực quan (được đồng bộ với Bảng Chỉnh Trực Quan trên web).
import duLieu from '../data/giao-dien.json' with { type: 'json' };

export interface CauHinhGiaoDien {
  mau: {
    nenToi: string;
    vangDong: string;
    vangDongDam: string;
    nenKem: string;
  };
  kichThuoc: {
    coLogoPx: number;
    coPhuLogoPx: number;
    gianPhuLogoEm: number;
    coHeroPx: number;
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
}

export const GIAO_DIEN: CauHinhGiaoDien = duLieu;

/** Kiểm tra mã màu hex an toàn (#RRGGBB) trước khi gắn vào CSS variable. */
export function maMauHopLe(hex: string, macDinh: string): string {
  return /^#[0-9a-fA-F]{6}$/.test((hex ?? '').trim()) ? hex.trim() : macDinh;
}

/** Tạo chuỗi CSS variables gắn lên thẻ <html> để áp dụng màu sắc & cỡ chữ tức thì. */
export function taoCssBienGiaoDien(gd: CauHinhGiaoDien = GIAO_DIEN): string {
  const nenToi = maMauHopLe(gd.mau.nenToi, '#151412');
  const vangDong = maMauHopLe(gd.mau.vangDong, '#C29B49');
  const vangDongDam = maMauHopLe(gd.mau.vangDongDam, '#8E6D28');
  const nenKem = maMauHopLe(gd.mau.nenKem, '#EEEAE2');
  const coLogo = Math.max(18, Math.min(40, Number(gd.kichThuoc.coLogoPx) || 26));
  const coPhuLogo = Math.max(7.5, Math.min(14, Number(gd.kichThuoc.coPhuLogoPx) || 9.5));
  const gianPhu = Math.max(0.08, Math.min(0.4, Number(gd.kichThuoc.gianPhuLogoEm) || 0.24));
  const coHero = Math.max(40, Math.min(84, Number(gd.kichThuoc.coHeroPx) || 66));

  return [
    `--color-than:${nenToi}`,
    `--color-trang:${vangDong}`,
    `--color-dasang:${vangDongDam}`,
    `--color-kem:${nenKem}`,
    `--ll-logo-size:${coLogo}px`,
    `--ll-logo-sub-size:${coPhuLogo}px`,
    `--ll-logo-sub-track:${gianPhu}em`,
    `--ll-hero-size:${coHero}px`,
  ].join(';');
}
