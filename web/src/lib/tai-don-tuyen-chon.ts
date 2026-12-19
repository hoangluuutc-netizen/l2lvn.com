// Đọc danh sách đơn hàng & người theo dõi Fanpage tuyển chọn tĩnh tại thời điểm build,
// luôn áp dụng lớp lọc ẩn danh Kiểu 1 (không lưu/trả PII và không có thời gian cho mục Fanpage).
import duLieuDon from '../data/don-hang-tuyen-chon.json' with { type: 'json' };
import duLieuFb from '../data/nguoi-theo-doi-fb.json' with { type: 'json' };
import { laySanPham, type SanPham } from './san-pham.ts';
import {
  anDanhDonHangKieu1,
  anDanhNguoiTheoDoiFbKieu1,
  tronXenKeDonVaFanpage,
  type DonThoDauVao,
  type FanPageThoDauVao,
  type MucDonThucTe,
  type MucFanpageThucTe,
  type MucFeedHopNhat,
} from './don-thuc-te.ts';

export function layDonTuyenChonAnDanh(sanPham: SanPham[] = laySanPham()): MucDonThucTe[] {
  const dsTho = Array.isArray((duLieuDon as { danhSach?: unknown }).danhSach)
    ? ((duLieuDon as { danhSach: DonThoDauVao[] }).danhSach)
    : [];
  const kq: MucDonThucTe[] = [];
  for (const item of dsTho) {
    const muc = anDanhDonHangKieu1({ ...item, nguon: 'tuyen-chon' }, sanPham);
    if (muc) kq.push(muc);
  }
  return kq;
}

export function layNguoiTheoDoiFbAnDanh(): MucFanpageThucTe[] {
  const dsTho = Array.isArray((duLieuFb as { danhSach?: unknown }).danhSach)
    ? ((duLieuFb as { danhSach: FanPageThoDauVao[] }).danhSach)
    : [];
  const kq: MucFanpageThucTe[] = [];
  const daCo = new Set<string>();
  for (const item of dsTho) {
    const muc = anDanhNguoiTheoDoiFbKieu1({ ...item, nguon: 'fb-tuyen-chon' });
    if (muc && !daCo.has(`${muc.hienThiKhach}|${muc.hanhDong}`)) {
      daCo.add(`${muc.hienThiKhach}|${muc.hanhDong}`);
      kq.push(muc);
    }
  }
  return kq;
}

export function layFeedHopNhatTinh(sanPham: SanPham[] = laySanPham()): {
  danhSachDon: MucDonThucTe[];
  danhSachFanpage: MucFanpageThucTe[];
  feedHopNhat: MucFeedHopNhat[];
} {
  const danhSachDon = layDonTuyenChonAnDanh(sanPham);
  const danhSachFanpage = layNguoiTheoDoiFbAnDanh();
  return {
    danhSachDon,
    danhSachFanpage,
    feedHopNhat: tronXenKeDonVaFanpage(danhSachDon, danhSachFanpage, 15),
  };
}
