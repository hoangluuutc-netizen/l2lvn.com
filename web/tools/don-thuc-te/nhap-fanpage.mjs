#!/usr/bin/env node
// Công cụ dòng lệnh ẩn danh 1 chạm danh sách người đã Thích / Theo dõi Fanpage L&L theo chuẩn Kiểu 1.
// Hỗ trợ tệp .txt (mỗi dòng 1 tên copy từ mục Người theo dõi trên Fanpage), .csv (ho_ten,hanh_dong), hoặc .json.
// Bảo mật tuyệt đối: chỉ lưu chữ cái đầu (Anh N.H.A.) + trạng thái ("thich-trang" / "theo-doi-trang"),
// KHÔNG lưu họ tên đầy đủ, đường dẫn Facebook, ảnh đại diện hay mốc thời gian.
//
// Cách dùng (chạy trong thư mục web/):
//   npm run fanpage:an-danh -- ./ds-theo-doi.txt --loai=follow --thu
//   npm run fanpage:an-danh -- ./ds-thich-trang.csv --gop

import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import {
  anDanhNguoiTheoDoiFbKieu1,
  kiemTraFanpageKhongLoDanhTinh,
} from '../../src/lib/don-thuc-te.ts';

const args = process.argv.slice(2);
const cheDoThu = args.includes('--thu');
const cheDoGop = args.includes('--gop');
const loaiArg = args.find((a) => a.startsWith('--loai='))?.split('=')[1] ?? 'follow';
const tepNguon = args.find((a) => !a.startsWith('--'));

if (!tepNguon) {
  console.error('Thiếu đường dẫn tệp .txt / .csv / .json danh sách người đã thích hoặc theo dõi Fanpage.');
  console.error('Ví dụ: npm run fanpage:an-danh -- ./nguoi-theo-doi.txt --loai=follow --thu');
  process.exit(1);
}

const duongDan = path.resolve(tepNguon);
if (!fs.existsSync(duongDan)) {
  console.error(`Không tìm thấy tệp: ${duongDan}`);
  process.exit(1);
}

const noiDung = fs.readFileSync(duongDan, 'utf8');
const duoi = path.extname(duongDan).toLowerCase();
let banGhi = [];

if (duoi === '.json') {
  const parsed = JSON.parse(noiDung);
  banGhi = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.danhSach) ? parsed.danhSach : []);
} else if (duoi === '.csv') {
  banGhi = parse(noiDung, { columns: true, skip_empty_lines: true, trim: true, bom: true });
} else {
  // Tệp .txt: mỗi dòng 1 tên hoặc "Họ tên | like" / "Họ tên | follow"
  banGhi = noiDung
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'))
    .map((line) => {
      const [ten, hanhDong] = line.split(/[|,;\t]/).map((x) => x.trim());
      return { hoTen: ten, hanhDong: hanhDong || loaiArg };
    });
}

const dich = path.resolve(process.cwd(), 'src/data/nguoi-theo-doi-fb.json');
const danhSach = [];
const daCo = new Set();

const themMuc = (item, idx) => {
  const muc = anDanhNguoiTheoDoiFbKieu1({
    id: item.id ?? `fb-${idx}`,
    hoTen: item.hoTen ?? item.ho_ten ?? item['Họ tên'] ?? item.ten ?? '',
    xungHo: item.xungHo ?? item.xung_ho ?? '',
    gioiTinh: item.gioiTinh ?? item.gioi_tinh ?? '',
    hanhDong: item.hanhDong ?? item.hanh_dong ?? item['Hành động'] ?? loaiArg,
    daDuyet: item.daDuyet !== false,
    nguon: 'fb-tuyen-chon',
  });
  if (!muc || !kiemTraFanpageKhongLoDanhTinh(muc)) return;
  const khoa = `${muc.hienThiKhach}|${muc.hanhDong}`;
  if (daCo.has(khoa)) return;
  daCo.add(khoa);
  danhSach.push({
    id: muc.id,
    xungHo: muc.xungHo,
    hoTen: muc.tenVietTat,
    hanhDong: muc.hanhDong,
    daDuyet: true,
  });
};

if (cheDoGop && fs.existsSync(dich)) {
  try {
    const cu = JSON.parse(fs.readFileSync(dich, 'utf8'));
    if (Array.isArray(cu?.danhSach)) {
      cu.danhSach.forEach((x, i) => themMuc(x, `cu-${i}`));
    }
  } catch {}
}

banGhi.forEach((r, i) => themMuc(r, `moi-${i}`));

const ketQua = {
  moTa: 'Danh sách người đã thích hoặc theo dõi Fanpage L&L đã tuyển chọn và ẩn danh Kiểu 1 (ví dụ: Anh N.H.A.). Không lưu họ tên đầy đủ, đường dẫn Facebook, ảnh đại diện hay thời gian.',
  quyTacAnDanh: 'kieu-1-khong-thoi-gian',
  danhSach,
};

console.log(`Đã ẩn danh an toàn Kiểu 1 (không thời gian): ${danhSach.length} người đã thích/theo dõi Fanpage.`);
for (const m of danhSach.slice(0, 6)) {
  const nhan = m.hanhDong === 'thich-trang' ? 'Đã thích trang L&L' : 'Đã theo dõi trang L&L';
  console.log(`  • ${m.xungHo} ${m.hoTen} — ${nhan}`);
}

if (cheDoThu) {
  console.log('(Chế độ --thu: chưa ghi tệp.)');
} else {
  fs.writeFileSync(dich, `${JSON.stringify(ketQua, null, 2)}\n`, 'utf8');
  console.log(`Đã lưu vào: ${dich}`);
}
