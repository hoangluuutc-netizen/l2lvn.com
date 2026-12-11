/** Phí tùy chọn dùng chung ở trình duyệt và máy chủ. */
import { tinhGiamMa } from './ma-giam-gia.ts';

export const PHI_DICH_VU = {
  phiKhacTen: 50_000,
  phiHopQua: 30_000,
  cocKhacTen: 200_000,
  giamTuSoLuong: 2,
  soTienGiamDon: 50_000,
} as const;

export function tinhGiamTheoSoLuong(soSpRaw: number) {
  const soSp = Math.max(0, Math.floor(Number(soSpRaw) || 0));
  return soSp >= PHI_DICH_VU.giamTuSoLuong ? PHI_DICH_VU.soTienGiamDon : 0;
}

export interface TinhPhiDichVuInput {
  tamTinh: number;
  soSp: number;
  khacTen?: string | boolean;
  hopQua?: boolean;
  thanhToan: 'COD' | 'CK';
  maGiamGia?: string;
  thoiDiem?: Date | number;
}

export function tinhPhiDichVu(input: TinhPhiDichVuInput) {
  const soSp = Math.max(0, Math.floor(Number(input.soSp) || 0));
  const coKhacTen = typeof input.khacTen === 'string' ? input.khacTen.trim().length > 0 : input.khacTen === true;
  const soSpKhac = coKhacTen ? soSp : 0;
  const phiKhac = soSpKhac * PHI_DICH_VU.phiKhacTen;
  const phiHopQua = input.hopQua ? soSp * PHI_DICH_VU.phiHopQua : 0;
  const giamCombo = tinhGiamTheoSoLuong(soSp);
  const maKq = tinhGiamMa(input.maGiamGia ?? '', Math.max(0, Number(input.tamTinh) - giamCombo), input.thoiDiem);
  const tong = Math.max(0, Number(input.tamTinh) - giamCombo - maKq.giamMa + phiKhac + phiHopQua);
  const tienCoc = input.thanhToan === 'COD' ? Math.min(PHI_DICH_VU.cocKhacTen * soSpKhac, tong) : 0;
  return { soSpKhac, phiKhac, phiHopQua, tienCoc, codConLai: input.thanhToan === 'COD' ? tong - tienCoc : 0, tong, giamMa: maKq.giamMa, maApDung: maKq.maApDung };
}
