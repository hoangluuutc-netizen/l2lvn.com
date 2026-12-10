// Tính ngày giao hàng dự kiến theo chính sách vận chuyển L&L (chinh-sach.ts · van-chuyen):
// Nội thành Hà Nội: 1–2 ngày · Các tỉnh, thành khác: 2–5 ngày.

export interface KhoangNgayGiao {
  tu: Date;
  den: Date;
  tuChuoi: string;
  denChuoi: string;
  nhan: string;
}

export interface NgayGiaoDuKien {
  haNoi: KhoangNgayGiao;
  tinhKhac: KhoangNgayGiao;
  tomTat: string;
}

const haiChuSo = (n: number) => String(n).padStart(2, '0');

/** Định dạng ngày theo chuẩn Việt Nam dd/mm/yyyy. */
export function dinhDangNgayVN(ngay: Date): string {
  if (Number.isNaN(ngay.getTime())) {
    throw new RangeError('Ngày không hợp lệ');
  }
  return `${haiChuSo(ngay.getDate())}/${haiChuSo(ngay.getMonth() + 1)}/${ngay.getFullYear()}`;
}

/** Cộng thêm số ngày dương/âm, trả về Date mới và không làm thay đổi ngày gốc. */
export function congNgay(ngay: Date, soNgay: number): Date {
  if (Number.isNaN(ngay.getTime())) {
    throw new RangeError('Ngày không hợp lệ');
  }
  return new Date(ngay.getFullYear(), ngay.getMonth(), ngay.getDate() + soNgay);
}

function taoKhoang(homNay: Date, tuNgay: number, denNgay: number): KhoangNgayGiao {
  const tu = congNgay(homNay, tuNgay);
  const den = congNgay(homNay, denNgay);
  const tuChuoi = dinhDangNgayVN(tu);
  const denChuoi = dinhDangNgayVN(den);
  return {
    tu,
    den,
    tuChuoi,
    denChuoi,
    nhan: `${tuChuoi} – ${denChuoi}`,
  };
}

/** Tính khoảng ngày nhận dự kiến từ ngày đặt hàng (mặc định là hôm nay). */
export function tinhNgayGiaoDuKien(homNay: Date = new Date()): NgayGiaoDuKien {
  const haNoi = taoKhoang(homNay, 1, 2);
  const tinhKhac = taoKhoang(homNay, 2, 5);
  return {
    haNoi,
    tinhKhac,
    tomTat: `Hà Nội ${haNoi.nhan} · Tỉnh khác ${tinhKhac.nhan}`,
  };
}
