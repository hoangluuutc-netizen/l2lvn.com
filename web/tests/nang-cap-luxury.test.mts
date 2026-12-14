import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { SHOP, CHINH_SACH } from '../src/lib/shop.ts';
import { CHIEN_DICH_NOEL, dangBatChienDichNoel } from '../src/lib/chien-dich.ts';
import { tachThongSoSanPham } from '../src/lib/thong-so.ts';
import { tinhSizeTheoCongThucVN, goiYSize, danhSachBangSize } from '../src/lib/goi-y-size.ts';
import { laySanPham } from '../src/lib/san-pham.ts';

describe('Nâng cấp Luxury Editorial L&L', () => {
  test('slogan trường tồn, thông báo đầu trang, địa chỉ chủ sở hữu Hà Tĩnh và bảo hành 12 tháng', () => {
    assert.match(SHOP.thongBaoDauTrang, /Uy tín và chất lượng của chúng tôi/);
    assert.match(SHOP.sloganTruongTon, /Bảo hành 12 tháng, và L&L luôn đồng hành cùng bạn trong suốt quá trình sử dụng sản phẩm/i);
    assert.equal(SHOP.phapLy.diaChiChuSoHuu, 'Thôn Bình Hà, Thanh Bình Thịnh, Đức Thọ, Hà Tĩnh');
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
});
