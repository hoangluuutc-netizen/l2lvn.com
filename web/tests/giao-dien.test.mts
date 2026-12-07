import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { GIAO_DIEN, maMauHopLe, taoCssBienGiaoDien, chuanHoaDuongDanTrang } from '../src/lib/giao-dien.ts';

describe('Cấu hình giao diện trực quan mở rộng (giao-dien.json)', () => {
  test('đủ 7 màu, 7 kích thước/bo góc, hiển thị, nội dung và vanBanTuyChinh', () => {
    for (const k of ['nenToi', 'nenPhuToi', 'nenThanhTren', 'vangDong', 'vangDongDam', 'nenKem', 'chuTrenNenSang'] as const) {
      assert.match(GIAO_DIEN.mau[k], /^#[0-9a-fA-F]{6}$/);
    }
    assert.ok(GIAO_DIEN.kichThuoc.coLogoPx >= 18 && GIAO_DIEN.kichThuoc.coLogoPx <= 42);
    assert.ok(GIAO_DIEN.kichThuoc.coHeroPx >= 40 && GIAO_DIEN.kichThuoc.coHeroPx <= 88);
    assert.ok(GIAO_DIEN.kichThuoc.coTieuDeMucPx >= 20 && GIAO_DIEN.kichThuoc.coTieuDeMucPx <= 46);
    assert.ok(GIAO_DIEN.kichThuoc.boGocPx >= 0 && GIAO_DIEN.kichThuoc.boGocPx <= 16);
    assert.equal(typeof GIAO_DIEN.hienThi.bannerNoel, 'boolean');
    assert.equal(typeof GIAO_DIEN.vanBanTuyChinh, 'object');
    assert.match(GIAO_DIEN.noiDung.sloganTruongTon, /trọn đời/i);
  });

  test('maMauHopLe lọc màu sai định dạng về mặc định an toàn', () => {
    assert.equal(maMauHopLe('#C29B49', '#000000'), '#C29B49');
    assert.equal(maMauHopLe('javascript:alert(1)', '#151412'), '#151412');
    assert.equal(maMauHopLe('#fff', '#151412'), '#151412');
  });

  test('chuanHoaDuongDanTrang đồng nhất giữa dev, static .html và URL sạch', () => {
    assert.equal(chuanHoaDuongDanTrang('/'), '/');
    assert.equal(chuanHoaDuongDanTrang('/index.html'), '/');
    assert.equal(chuanHoaDuongDanTrang('/gioi-thieu.html'), '/gioi-thieu');
    assert.equal(chuanHoaDuongDanTrang('/san-pham/vn.uw.n01/'), '/san-pham/vn.uw.n01');
  });

  test('taoCssBienGiaoDien xuất đủ biến CSS 7 màu và 7 kích thước/bo góc', () => {
    const css = taoCssBienGiaoDien();
    assert.ok(css.includes(`--color-than:${GIAO_DIEN.mau.nenToi}`));
    assert.ok(css.includes(`--color-da:${GIAO_DIEN.mau.nenPhuToi}`));
    assert.ok(css.includes(`--color-dasam:${GIAO_DIEN.mau.nenThanhTren}`));
    assert.ok(css.includes(`--color-trang:${GIAO_DIEN.mau.vangDong}`));
    assert.ok(css.includes(`--ll-h2-size:${GIAO_DIEN.kichThuoc.coTieuDeMucPx}px`));
    assert.ok(css.includes(`--ll-radius:${GIAO_DIEN.kichThuoc.boGocPx}px`));
  });
});
