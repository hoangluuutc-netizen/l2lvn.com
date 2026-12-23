import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { laySanPham, giaVN, DANH_MUC, layDanhMucCoSanPham, khoangGiaCua, coDuLieuMau, coKhacTen, docXuatXu } from '../src/lib/san-pham.ts';
import { SHOP, CHINH_SACH, GOI_Y_TIM } from '../src/lib/shop.ts';
import { CHINH_SACH_TRANG } from '../src/lib/chinh-sach.ts';
import { DANH_SACH_MA_GIAM_GIA } from '../src/lib/ma-giam-gia.ts';
import { PHI_DICH_VU } from '../src/lib/phi-dich-vu.ts';

const ds = laySanPham();

describe('products.csv', () => {
  test('có sản phẩm thật, SKU không trùng, danh mục hợp lệ và không còn dữ liệu mẫu', () => {
    assert.ok(ds.length >= 1);
    assert.equal(new Set(ds.map((s) => s.sku)).size, ds.length);
    assert.equal(DANH_MUC.length, 7);
    assert.ok(layDanhMucCoSanPham().length >= 1 && layDanhMucCoSanPham().length <= DANH_MUC.length);
    assert.equal(coDuLieuMau(), false);
    const slugs = new Set(DANH_MUC.map((d) => d.slug));
    for (const s of ds) assert.ok(slugs.has(s.danhMuc.slug));
  });

  test('giá và thông tin hợp lệ', () => {
    for (const s of ds) {
      assert.ok(Number.isInteger(s.giaBan) && s.giaBan > 0);
      assert.ok(s.ten && s.chatLieu);
      assert.ok(s.mau.length);
      assert.ok(Number.isInteger(s.tonKho) && s.tonKho >= 0);
      assert.ok(khoangGiaCua(s));
      if (s.giaGoc !== null) assert.ok(s.giaGoc > s.giaBan);
      if (s.danhMuc.coSize) assert.ok(s.size.length);
    }
  });

  test('đọc cột xuat_xu tùy chọn; cột thiếu hoặc trống không sinh giá trị', () => {
    assert.equal(docXuatXu({ xuat_xu: ' Việt Nam ' }), 'Việt Nam');
    assert.equal(docXuatXu({ xuat_xu: '' }), '');
    assert.equal(docXuatXu({ sku: 'TEST' }), '');
    assert.ok(ds.every((p) => typeof p.xuatXu === 'string'));
  });

  test('nội dung chính sách không có từ cấm', () => {
    assert.doesNotMatch(JSON.stringify({ SHOP, CHINH_SACH, CHINH_SACH_TRANG }), /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
  });

  test('chính sách BCT: đủ 9 trang, 3 slug mới, khớp giá/mã/VNPost/5 thời hạn, không còn Đức Thọ và 48 giờ làm việc', () => {
    assert.equal(CHINH_SACH_TRANG.length, 9);
    const slugs = new Set(CHINH_SACH_TRANG.map((t) => t.slug));
    for (const s of ['gia', 'dieu-kien-cung-cap', 'quyen-nghia-vu']) {
      assert.ok(slugs.has(s), `thiếu trang chính sách ${s}`);
    }
    for (const t of CHINH_SACH_TRANG) {
      const tieuDeTrang = t.tieuDe ?? `Chính sách ${t.ten.toLowerCase()}`;
      assert.doesNotMatch(tieuDeTrang, /chính sách\s+chính sách/i, `tiêu đề lặp ở ${t.slug}`);
    }
    const toanBoChinhSach = JSON.stringify(CHINH_SACH_TRANG);
    assert.doesNotMatch(toanBoChinhSach, /48 giờ làm việc/i);
    assert.doesNotMatch(JSON.stringify(SHOP), /Đức Thọ/);
    const giaoDienRaw = fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'giao-dien.json'), 'utf8');
    assert.doesNotMatch(giaoDienRaw, /Đức Thọ/);

    const trangGia = JSON.stringify(CHINH_SACH_TRANG.find((t) => t.slug === 'gia'));
    assert.match(trangGia, /thuế/i);
    const ma = DANH_SACH_MA_GIAM_GIA.find((m) => m.ma === 'LL838')!;
    assert.ok(ma);
    assert.ok(trangGia.includes(ma.ma));
    assert.ok(trangGia.includes(`${ma.phanTram}%`));
    const [nam, thang, ngay] = ma.denNgay.split('-');
    assert.ok(trangGia.includes(`${ngay}/${thang}/${nam}`), `thiếu ngày hết hạn ${ngay}/${thang}/${nam}`);
    assert.ok(trangGia.includes(giaVN(PHI_DICH_VU.phiKhacTen)));
    assert.ok(trangGia.includes(giaVN(PHI_DICH_VU.soTienGiamDon)));
    assert.ok(trangGia.includes(giaVN(PHI_DICH_VU.phiHopQua)));

    const vanChuyen = JSON.stringify(CHINH_SACH_TRANG.find((t) => t.slug === 'van-chuyen'));
    assert.match(vanChuyen, /VNPost/);

    const khieuNai = JSON.stringify(CHINH_SACH_TRANG.find((t) => t.slug === 'khieu-nai'));
    assert.match(khieuNai, /Hỏi thông tin, tình trạng đơn: 2 ngày làm việc/);
    assert.match(khieuNai, /Giao chậm, thất lạc, giao nhầm: 5 ngày làm việc/);
    assert.match(khieuNai, /Sản phẩm lỗi cần đổi hoặc bảo hành: 7 ngày làm việc/);
    assert.match(khieuNai, /Hoàn tiền: 3 ngày làm việc/);
    assert.match(khieuNai, /Yêu cầu về thông tin cá nhân: 7 ngày làm việc/);
  });

  test('cờ khắc tên theo dữ liệu sản phẩm và nội dung bảo mật nêu đúng các bên xử lý', () => {
    assert.equal(coKhacTen(ds), false);
    assert.equal(coKhacTen([{ ...ds[0], khacTen: true }]), true);
    assert.equal(GOI_Y_TIM.some((g) => g.url === '/ca-nhan-hoa'), false);
    const baoMat = JSON.stringify(CHINH_SACH_TRANG.find((m) => m.slug === 'bao-mat'));
    assert.match(baoMat, /Meta Pixel/i);
    assert.match(baoMat, /Pancake POS/i);
    assert.match(baoMat, /Google Sheets/i);
  });
});

describe('Định dạng & thương hiệu L&L', () => {
  test('giá kiểu 1.290.000đ', () => {
    assert.equal(giaVN(1290000), '1.290.000đ');
    assert.equal(giaVN(90000), '90.000đ');
  });

  test('SĐT chuẩn 035.345.8838 và thông tin cửa hàng mới', () => {
    assert.equal(SHOP.dienThoai, '035.345.8838');
    assert.equal(SHOP.dienThoai.replace(/[.\s]/g, ''), SHOP.dienThoaiSo);
    assert.equal(SHOP.nguoiBan, 'Nguyễn Hoàng Lưu');
    assert.equal(SHOP.diaChi, 'B1.1 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội');
  });
});
