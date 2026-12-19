// Đọc danh sách đơn hàng tuyển chọn tĩnh tại thời điểm build và luôn áp dụng lớp lọc ẩn danh Kiểu 1.
import duLieu from '../data/don-hang-tuyen-chon.json' with { type: 'json' };
import { laySanPham, type SanPham } from './san-pham.ts';
import {
  anDanhDonHangKieu1,
  type DonThoDauVao,
  type MucDonThucTe,
} from './don-thuc-te.ts';

export function layDonTuyenChonAnDanh(sanPham: SanPham[] = laySanPham()): MucDonThucTe[] {
  const dsTho = Array.isArray((duLieu as { danhSach?: unknown }).danhSach)
    ? ((duLieu as { danhSach: DonThoDauVao[] }).danhSach)
    : [];
  const kq: MucDonThucTe[] = [];
  for (const item of dsTho) {
    const muc = anDanhDonHangKieu1({ ...item, nguon: 'tuyen-chon' }, sanPham);
    if (muc) kq.push(muc);
  }
  return kq;
}
