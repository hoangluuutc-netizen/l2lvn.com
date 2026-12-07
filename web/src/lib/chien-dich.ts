// Cấu hình tập trung cho chiến dịch Quà tặng Noel — đồng bộ với src/data/giao-dien.json.
// Bật/tắt nhanh toàn bộ Banner & Thiệp Noel bằng PUBLIC_NOEL_BANNER=1 (hoặc trong Bảng Chỉnh Trực Quan).
import { GIAO_DIEN } from './giao-dien.ts';

export interface CauHinhNoel {
  nhan: string;
  tieuDe: string;
  moTaNgan: string;
  noiDungQuaTang: string;
  diemNoiBat: string[];
  nhanNutChinh: string;
  urlNutChinh: string;
  nhanNutPhu: string;
  urlNutPhu: string;
  nhanNutThuGon: string;
}

export const CHIEN_DICH_NOEL: CauHinhNoel = {
  nhan: 'CHIẾN DỊCH GIÁNG SINH · L&L NOEL EDITION',
  tieuDe: GIAO_DIEN.noiDung.noelTieuDe,
  moTaNgan: GIAO_DIEN.noiDung.noelMoTa,
  noiDungQuaTang: GIAO_DIEN.noiDung.noelQuaTang,
  diemNoiBat: [
    'Hộp quà Giáng Sinh sang trọng kèm thiệp viết lời chúc',
    'Khắc chữ cá nhân hóa 4 bước mang dấu ấn người nhận',
    'Giao hỏa tốc nội thành Hà Nội · Miễn phí giao hàng toàn quốc',
  ],
  nhanNutChinh: 'Khám phá bộ quà Noel',
  urlNutChinh: '/qua-tang',
  nhanNutPhu: 'Nhắn Zalo nhận ưu đãi',
  urlNutPhu: 'https://zalo.me/0353458838',
  nhanNutThuGon: 'Quà Noel L&L',
};

export function dangBatChienDichNoel(envVal?: string): boolean {
  const raw = (envVal ?? import.meta.env?.PUBLIC_NOEL_BANNER ?? '1').trim().toLowerCase();
  return raw !== '0' && raw !== 'false' && raw !== 'off';
}
