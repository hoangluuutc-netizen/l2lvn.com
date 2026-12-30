import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SHOP, CHINH_SACH } from '../src/lib/shop.ts';
import { CHIEN_DICH_NOEL, dangBatChienDichNoel } from '../src/lib/chien-dich.ts';
import { tachThongSoSanPham } from '../src/lib/thong-so.ts';
import { tinhSizeTheoCongThucVN, goiYSize, danhSachBangSize } from '../src/lib/goi-y-size.ts';
import { laySanPham, maMau, DANH_MUC } from '../src/lib/san-pham.ts';

describe('Nâng cấp Luxury Editorial L&L', () => {
  test('slogan trường tồn, thông báo đầu trang, địa chỉ chủ sở hữu Hà Nội và bảo hành 12 tháng', () => {
    assert.match(SHOP.thongBaoDauTrang, /Uy tín và chất lượng của chúng tôi/);
    assert.match(SHOP.sloganTruongTon, /Bảo hành 12 tháng, và L&L luôn đồng hành cùng bạn trong suốt quá trình sử dụng sản phẩm/i);
    assert.equal(SHOP.phapLy.diaChiChuSoHuu, 'Căn hộ 1904, Tòa HH03A, Tổ dân phố Thanh Hà 1, Xã Bình Minh, Thành phố Hà Nội');
    assert.match(CHINH_SACH.baoHanh, /12 tháng/);
    assert.match(CHINH_SACH.baoHanh, /từ phía khách hàng/);
    assert.match(CHINH_SACH.thanhToan, /COD/);
    assert.match(CHINH_SACH.thanhToan, /QR/);
  });

  test('công thức tính size giày chuẩn tỷ lệ người Việt Nam', () => {
    assert.equal(tinhSizeTheoCongThucVN(240, false), 38);
    assert.equal(tinhSizeTheoCongThucVN(250, false), 40);
    assert.equal(tinhSizeTheoCongThucVN(250, true), 41);
    const kqBe = goiYSize(250, undefined, true);
    assert.equal(kqBe.size, '41');
    assert.match(kqBe.ghiChu, /người Việt/i);
    for (const dong of danhSachBangSize()) {
      assert.ok(dong.chieuRongThamKhao.includes('cm'));
    }
  });

  test('tách thông số kích thước và chuẩn hóa chất liệu sản phẩm thật', () => {
    const viNam = laySanPham().find((s) => s.sku === 'VN.UW.N01')!;
    const ts = tachThongSoSanPham(viNam);
    assert.equal(ts.kichThuoc, 'Ngang 12 x Cao 10 cm');
    assert.ok(ts.cauTao && ts.cauTao.includes('ngăn lớn'));
    assert.match(ts.chatLieuHienThi, /Da bò cao cấp/i);
  });

  test('công tắc bật/tắt chiến dịch Noel hoạt động đúng', () => {
    assert.equal(dangBatChienDichNoel('1'), true);
    assert.equal(dangBatChienDichNoel('0'), false);
    assert.equal(dangBatChienDichNoel('false'), false);
    assert.ok(CHIEN_DICH_NOEL.tieuDe.length > 10);
  });

  test('HTML build: khôi phục nhãn ưu đãi cuối năm đè ảnh + nút ưu đãi, giữ đầu trang 1 dải thông báo và 4 menu rê chuột xổ mục con', (t) => {
    const dist = path.join(process.cwd(), 'dist');
    const homePath = path.join(dist, 'index.html');
    if (!fs.existsSync(homePath)) { t.skip('Chạy npm run build trước.'); return; }
    const home = fs.readFileSync(homePath, 'utf8');
    // LL-M31: khôi phục nhãn ưu đãi cuối năm đè ảnh, "Giá niêm yết" và nút vàng "Đặt hàng với ưu đãi còn"
    assert.match(home, /data-nhan-uu-dai-cuoi-nam/);
    assert.match(home, /Ưu đãi đặc quyền/);
    assert.match(home, /Giảm Giá Cuối Năm/);
    assert.match(home, /-700\.000đ/);
    assert.match(home, /Giá niêm yết/);
    assert.match(home, /Đặt hàng với ưu đãi còn/);
    // LL-M29: giữ việc bỏ dải chữ chạy CamKet và dòng thông báo thứ nhất trên đầu trang
    assert.doesNotMatch(home, /aria-label="Cam kết của LUXURY AND LIFESTYLE"/);
    assert.doesNotMatch(home, /data-sua-chu="thongBaoVe1"/);
    assert.match(home, /data-sua-chu="thongBaoVe2"/);
    const headerHtml = home.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
    assert.equal([...headerHtml.matchAll(/data-menu-hover/g)].length, 5, 'Header cần đủ 5 nhóm menu rê chuột (Ví da, Thắt lưng, Túi & Cặp, Quà tặng, Doanh nghiệp)');
    assert.match(home, /href="\/qua-tang#qua-cho-anh"/);
    assert.match(home, /href="\/doanh-nghiep#quy-trinh-b2b"/);

    // Sản phẩm không giảm giá (TD.D01) không hiện nhãn ưu đãi cuối năm trên ảnh chính
    const tdHtml = fs.readFileSync(path.join(dist, 'san-pham', 'td.d01.html'), 'utf8');
    const tdMain = tdHtml.match(/<section[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.doesNotMatch(tdMain, /data-nhan-uu-dai-cuoi-nam/);

    // LL-M40: mã màu thắt lưng, mô tả danh mục, chất liệu riêng thắt lưng và không hứa cắt dây
    assert.equal(maMau('Khóa vàng dây xanh thẫm'), '#1B2A4A');
    assert.equal(maMau('Khóa đen dây đen'), '#1C1410');
    assert.equal(DANH_MUC.find((d) => d.slug === 'that-lung')?.moTa, 'Thắt lưng nam da bò, khóa tự động, dây không đục lỗ.');
    const tlHtml = fs.readFileSync(path.join(dist, 'san-pham', 'tl-ktd.html'), 'utf8');
    const tlTopSection = tlHtml.match(/<section[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(tlTopSection, /Chất liệu<\/span>\s*<strong[^>]*>Dây da bò, khóa thép không gỉ<\/strong>/);
    assert.match(tlTopSection, /Dùng cho vòng bụng tối đa 105 cm; kéo tới nấc vừa eo\./);
    assert.doesNotMatch(tlHtml, /cắt (vừa|ngắn|miễn phí)|đo cắt/i);
    const vdNmHtml = fs.readFileSync(path.join(dist, 'san-pham', 'vd-nm.html'), 'utf8');
    const vdNmTopSection = vdNmHtml.match(/<section[\s\S]*?<\/section>/)?.[0] ?? '';
    assert.match(vdNmTopSection, /Chất liệu<\/span>\s*<strong[^>]*>Da bò cao cấp<\/strong>/);
    const sizeHtml = fs.readFileSync(path.join(dist, 'huong-dan-size.html'), 'utf8');
    assert.match(sizeHtml, /Vòng bụng tối đa<\/dt><dd[^>]*>105 cm \(dây dài 115 cm\)<\/dd>/);
    assert.doesNotMatch(sizeHtml, /cắt (vừa|ngắn|miễn phí)|đo cắt/i);
  });
});
