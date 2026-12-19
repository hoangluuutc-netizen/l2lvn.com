#!/usr/bin/env node
// Công cụ dòng lệnh giúp chủ shop nhập danh sách đơn hàng thật đã chọn (CSV hoặc JSON),
// tự động ẩn danh Kiểu 1 (Anh L.H.T. (Hà Nội)), loại bỏ sạch SĐT/địa chỉ/tên đầy đủ rồi ghi vào
// web/src/data/don-hang-tuyen-chon.json để hiển thị an toàn trên cột phải l2lvn.com.
//
// Cách dùng (chạy trong thư mục web/):
//   npm run don-thuc-te:an-danh -- path/to/don-da-chon.csv
//   npm run don-thuc-te:an-danh -- path/to/don-da-chon.json --thu

import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { laySanPham } from '../../src/lib/san-pham.ts';
import { anDanhDonHangKieu1, kiemTraKhongLoDanhTinh } from '../../src/lib/don-thuc-te.ts';

const args = process.argv.slice(2);
const cheDoThu = args.includes('--thu');
const tepNguon = args.find((a) => !a.startsWith('--'));

if (!tepNguon) {
  console.error('Thiếu đường dẫn tệp CSV/JSON đơn hàng đã chọn.');
  console.error('Ví dụ: npm run don-thuc-te:an-danh -- ./don-tuyen-chon.csv --thu');
  process.exit(1);
}

const duongDan = path.resolve(tepNguon);
if (!fs.existsSync(duongDan)) {
  console.error(`Không tìm thấy tệp: ${duongDan}`);
  process.exit(1);
}

const noiDung = fs.readFileSync(duongDan, 'utf8');
let banGhi = [];
if (duongDan.toLowerCase().endsWith('.json')) {
  const parsed = JSON.parse(noiDung);
  banGhi = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.danhSach) ? parsed.danhSach : []);
} else {
  banGhi = parse(noiDung, { columns: true, skip_empty_lines: true, trim: true, bom: true });
}

const sanPham = laySanPham();
const danhSach = [];
for (let i = 0; i < banGhi.length; i++) {
  const r = banGhi[i] ?? {};
  const muc = anDanhDonHangKieu1({
    id: r.id ?? r.ma_don ?? r['Mã Pancake'] ?? i + 1,
    hoTen: r.hoTen ?? r.ho_ten ?? r['Họ tên'] ?? r.ten_khach ?? '',
    xungHo: r.xungHo ?? r.xung_ho ?? '',
    gioiTinh: r.gioiTinh ?? r.gioi_tinh ?? '',
    tinhThanh: r.tinhThanh ?? r.tinh_thanh ?? r.tinh ?? r['Tỉnh/Thành'] ?? '',
    diaChi: r.diaChi ?? r.dia_chi ?? r['Địa chỉ'] ?? '',
    sku: r.sku ?? r.SKU ?? '',
    tenSanPham: r.tenSanPham ?? r.ten_san_pham ?? r['Sản phẩm'] ?? '',
    mau: r.mau ?? r['Màu'] ?? '',
    trangThai: r.trangThai ?? r.trang_thai ?? r['Trạng thái'] ?? 'Đã nhận hàng',
    thoiGianIso: r.thoiGianIso ?? r.thoi_gian ?? r['Ngày tạo'] ?? '',
    thoiGianHienThi: r.thoiGianHienThi ?? r.thoi_gian_hien_thi ?? '',
    nhanXetDaDuyet: r.nhanXetDaDuyet ?? r.nhan_xet ?? r['Nhận xét đã duyệt'] ?? '',
    daDuyet: r.daDuyet !== false && String(r.da_duyet ?? '').toLowerCase() !== 'khong',
    nguon: 'tuyen-chon',
  }, sanPham);

  if (muc && kiemTraKhongLoDanhTinh(muc)) {
    danhSach.push({
      id: muc.id,
      xungHo: muc.xungHo,
      hoTen: muc.tenVietTat,
      tinhThanh: muc.tinhThanh,
      sku: muc.sku,
      tenSanPham: muc.tenSanPham,
      mau: muc.mau,
      trangThai: muc.trangThaiNhan,
      thoiGianIso: muc.thoiGianIso,
      thoiGianHienThi: muc.thoiGianHienThi,
      nhanXetDaDuyet: muc.nhanXetDaDuyet,
      daDuyet: true,
    });
  }
}

const ketQua = {
  moTa: 'Danh sách đơn hàng thật đã được chủ shop tuyển chọn và ẩn danh Kiểu 1 (ví dụ: Anh L.H.T. (Hà Nội)). Không lưu họ tên đầy đủ, số điện thoại hay địa chỉ chi tiết tại đây.',
  quyTacAnDanh: 'kieu-1',
  capNhatLanCuoi: new Date().toISOString(),
  danhSach,
};

console.log(`Đã lọc và ẩn danh an toàn Kiểu 1: ${danhSach.length}/${banGhi.length} đơn hợp lệ.`);
for (const m of danhSach.slice(0, 5)) {
  console.log(`  • ${m.xungHo} ${m.hoTen} (${m.tinhThanh}) — ${m.tenSanPham} [${m.trangThai}]`);
}

if (cheDoThu) {
  console.log('(Chế độ --thu: chưa ghi tệp.)');
} else {
  const dich = path.resolve(process.cwd(), 'src/data/don-hang-tuyen-chon.json');
  fs.writeFileSync(dich, `${JSON.stringify(ketQua, null, 2)}\n`, 'utf8');
  console.log(`Đã lưu vào: ${dich}`);
}
