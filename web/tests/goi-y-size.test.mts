import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  BANG_SIZE_CHAN,
  chuyenSangMm,
  dinhDangCm,
  goiYSize,
} from '../src/lib/goi-y-size.ts';

describe('goi-y-size: chuyển đổi cm/mm và kiểm tra hợp lệ', () => {
  test('255 mm tương đương 25,5 cm', () => {
    const a = chuyenSangMm('255');
    const b = chuyenSangMm('25,5');
    const c = chuyenSangMm('25.5');
    assert.equal(a.ok, true);
    assert.equal(b.ok, true);
    assert.equal(c.ok, true);
    if (a.ok && b.ok && c.ok) {
      assert.equal(a.mm, 255);
      assert.equal(b.mm, 255);
      assert.equal(c.mm, 255);
    }
  });

  test('nhận số nguyên cm (< 100) và đơn vị rõ ràng', () => {
    const kq24 = chuyenSangMm('24');
    assert.deepEqual(kq24, { ok: true, mm: 240 });
    const kq25cm = chuyenSangMm('25 cm');
    assert.deepEqual(kq25cm, { ok: true, mm: 250 });
    const kq256mm = chuyenSangMm('256 mm');
    assert.deepEqual(kq256mm, { ok: true, mm: 256 });
  });

  test('báo lỗi khi nhập số sai hoặc ngoài 200–320 mm', () => {
    for (const sai of ['', 'abc', '-25', '25a', '19,5', '33', '199', '321']) {
      const kq = chuyenSangMm(sai);
      assert.equal(kq.ok, false, `kỳ vọng báo lỗi cho "${sai}"`);
    }
  });

  test('định dạng cm chuẩn tiếng Việt', () => {
    assert.equal(dinhDangCm(240, true), '24,0 cm');
    assert.equal(dinhDangCm(255, true), '25,5 cm');
    assert.equal(dinhDangCm(240), '24 cm');
    assert.equal(dinhDangCm(255), '25,5 cm');
  });
});

describe('goi-y-size: thuật toán gợi ý size theo BANG_SIZE_CHAN', () => {
  test('bảng tham khảo đủ size 38–44', () => {
    assert.deepEqual(BANG_SIZE_CHAN, {
      '38': 240,
      '39': 245,
      '40': 250,
      '41': 255,
      '42': 260,
      '43': 265,
      '44': 270,
    });
  });

  test('24 cm → size 38 và 25,5 cm → size 41', () => {
    const kq24 = goiYSize(240);
    assert.equal(kq24.size, '38');
    assert.equal(kq24.ghiChu, '');

    const kq255 = goiYSize(255);
    assert.equal(kq255.size, '41');
    assert.equal(kq255.ghiChu, '');
  });

  test('25,6 cm (chênh 1 mm ≤ 2 mm so với size 41) → gợi ý size 42 kèm lưu ý chân bè/mu dày', () => {
    const kq256 = goiYSize(256);
    assert.equal(kq256.size, '42');
    assert.match(kq256.ghiChu, /chân bè\/mu dày.*Zalo/i);

    // Chênh đúng 2 mm vẫn có lưu ý
    const kq257 = goiYSize(257);
    assert.equal(kq257.size, '42');
    assert.match(kq257.ghiChu, /chân bè\/mu dày/i);

    // Chênh 3 mm (> 2 mm) → chọn size 42, không cần cảnh báo sát cỡ dưới
    const kq258 = goiYSize(258);
    assert.equal(kq258.size, '42');
    assert.equal(kq258.ghiChu, '');
  });

  test('255 mm và 25,5 cm cho cùng kết quả size 41', () => {
    const a = chuyenSangMm('255');
    const b = chuyenSangMm('25,5');
    assert.equal(a.ok && b.ok, true);
    if (a.ok && b.ok) {
      assert.deepEqual(goiYSize(a.mm), goiYSize(b.mm));
      assert.equal(goiYSize(a.mm).size, '41');
    }
  });

  test('ngoài khoảng bảng size (nhỏ hơn 38 hoặc lớn hơn 44) → không gợi ý, mời nhắn Zalo', () => {
    const nho = goiYSize(235);
    assert.equal(nho.size, null);
    assert.match(nho.ghiChu, /ngoài khoảng size của mẫu này/i);
    assert.match(nho.ghiChu, /035\.345\.8838/);

    const lon = goiYSize(275);
    assert.equal(lon.size, null);
    assert.match(lon.ghiChu, /ngoài khoảng size của mẫu này/i);
    assert.match(lon.ghiChu, /035\.345\.8838/);
  });

  test('số đo sai truyền thẳng vào goiYSize → không gợi ý và báo lỗi', () => {
    for (const sai of [NaN, 150, 350]) {
      const kq = goiYSize(sai);
      assert.equal(kq.size, null);
      assert.ok(kq.ghiChu.length > 0);
    }
  });

  test('chỉ gợi ý size mẫu có (mẫu giới hạn 39–43 hoặc khuyết cỡ giữa)', () => {
    const sizeMau = ['39', '40', '41', '42', '43'];
    // 240 mm = size 38 nhưng mẫu chỉ có từ 39
    const kqNho = goiYSize(240, sizeMau);
    assert.equal(kqNho.size, null);
    assert.match(kqNho.ghiChu, /ngoài khoảng size của mẫu này/i);

    // 270 mm = size 44 nhưng mẫu chỉ có đến 43
    const kqLon = goiYSize(270, sizeMau);
    assert.equal(kqLon.size, null);
    assert.match(kqLon.ghiChu, /ngoài khoảng size của mẫu này/i);

    // Mẫu khuyết size 41 ở giữa → không gợi ý 41, chuyển sang size 42 có sẵn kèm ghi chú
    const kqKhuyet = goiYSize(255, ['38', '39', '40', '42', '43']);
    assert.equal(kqKhuyet.size, '42');
    assert.match(kqKhuyet.ghiChu, /41/);

    // Không có size nào khớp
    const kqRong = goiYSize(255, []);
    assert.equal(kqRong.size, null);
  });

  test('ghi chú không chứa từ cấm và không hứa vừa chân chắc chắn', () => {
    const mau = [
      goiYSize(235).ghiChu,
      goiYSize(256).ghiChu,
      goiYSize(255, ['38', '40', '42']).ghiChu,
      goiYSize(190).ghiChu,
    ].join(' ');
    assert.doesNotMatch(mau, /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|vừa chân chắc chắn/i);
  });
});
