import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { GIAO_DIEN, maMauHopLe, taoCssBienGiaoDien } from '../src/lib/giao-dien.ts';

describe('Cấu hình giao diện trực quan (giao-dien.json)', () => {
  test('đủ 4 nhóm màu, kích thước, hiển thị và nội dung hợp lệ', () => {
    assert.match(GIAO_DIEN.mau.nenToi, /^#[0-9a-fA-F]{6}$/);
    assert.match(GIAO_DIEN.mau.vangDong, /^#[0-9a-fA-F]{6}$/);
    assert.ok(GIAO_DIEN.kichThuoc.coLogoPx >= 18 && GIAO_DIEN.kichThuoc.coLogoPx <= 40);
    assert.ok(GIAO_DIEN.kichThuoc.coHeroPx >= 40 && GIAO_DIEN.kichThuoc.coHeroPx <= 84);
    assert.equal(typeof GIAO_DIEN.hienThi.bannerNoel, 'boolean');
    assert.match(GIAO_DIEN.noiDung.sloganTruongTon, /trọn đời/i);
  });

  test('maMauHopLe lọc màu sai định dạng về mặc định an toàn', () => {
    assert.equal(maMauHopLe('#C29B49', '#000000'), '#C29B49');
    assert.equal(maMauHopLe('javascript:alert(1)', '#151412'), '#151412');
    assert.equal(maMauHopLe('#fff', '#151412'), '#151412');
  });

  test('taoCssBienGiaoDien xuất đủ biến CSS khớp cấu hình hiện tại', () => {
    const css = taoCssBienGiaoDien();
    assert.ok(css.includes(`--color-than:${GIAO_DIEN.mau.nenToi}`));
    assert.ok(css.includes(`--color-trang:${GIAO_DIEN.mau.vangDong}`));
    assert.ok(css.includes(`--ll-logo-size:${GIAO_DIEN.kichThuoc.coLogoPx}px`));
    assert.ok(css.includes(`--ll-hero-size:${GIAO_DIEN.kichThuoc.coHeroPx}px`));
  });
});
