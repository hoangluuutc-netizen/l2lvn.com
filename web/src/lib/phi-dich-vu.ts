/** Phí tùy chọn dùng chung ở trình duyệt và máy chủ. */
export const PHI_DICH_VU = {
  phiKhacTen: 50_000,
  phiHopQua: 30_000,
  cocKhacTen: 200_000,
} as const;

export interface TinhPhiDichVuInput {
  tamTinh: number;
  soSp: number;
  khacTen?: string | boolean;
  hopQua?: boolean;
  thanhToan: 'COD' | 'CK';
  giamCombo?: number;
}

export function tinhPhiDichVu(input: TinhPhiDichVuInput) {
  const soSp = Math.max(0, Math.floor(Number(input.soSp) || 0));
  const coKhacTen = typeof input.khacTen === 'string' ? input.khacTen.trim().length > 0 : input.khacTen === true;
  const soSpKhac = coKhacTen ? soSp : 0;
  const phiKhac = soSpKhac * PHI_DICH_VU.phiKhacTen;
  const phiHopQua = input.hopQua ? soSp * PHI_DICH_VU.phiHopQua : 0;
  const giamCombo = Math.max(0, Number(input.giamCombo) || 0);
  const tong = Math.max(0, Number(input.tamTinh) - giamCombo + phiKhac + phiHopQua);
  const tienCoc = input.thanhToan === 'COD' ? Math.min(PHI_DICH_VU.cocKhacTen * soSpKhac, tong) : 0;
  return { soSpKhac, phiKhac, phiHopQua, tienCoc, codConLai: input.thanhToan === 'COD' ? tong - tienCoc : 0, tong };
}
