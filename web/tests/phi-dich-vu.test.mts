import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { tinhPhiDichVu } from '../src/lib/phi-dich-vu.ts';

describe('tinhPhiDichVu', () => {
  test('1 ví không khắc: không cọc, tổng bằng tạm tính', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, thanhToan: 'COD' }), {
      soSpKhac: 0, phiKhac: 0, phiHopQua: 0, tienCoc: 0, codConLai: 390_000, tong: 390_000,
    });
  });
  test('1 ví khắc: phí 50.000đ, cọc 200.000đ, COD còn 240.000đ', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen: 'An', thanhToan: 'COD' }), {
      soSpKhac: 1, phiKhac: 50_000, phiHopQua: 0, tienCoc: 200_000, codConLai: 240_000, tong: 440_000,
    });
  });
  test('2 ví khắc + hộp quà: tính từng sản phẩm và từng hộp, áp dụng giảm combo', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 780_000, soSp: 2, khacTen: 'An', hopQua: true, thanhToan: 'COD', giamCombo: 50_000 }), {
      soSpKhac: 2, phiKhac: 100_000, phiHopQua: 60_000, tienCoc: 400_000, codConLai: 490_000, tong: 890_000,
    });
  });
  test('chuyển khoản có khắc không thu cọc riêng và COD bằng 0', () => {
    const kq = tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen: 'An', thanhToan: 'CK' });
    assert.equal(kq.tong, 440_000); assert.equal(kq.tienCoc, 0); assert.equal(kq.codConLai, 0);
  });
  test('tiền cọc không vượt tổng đơn', () => {
    const kq = tinhPhiDichVu({ tamTinh: 100, giamCombo: 1_000, soSp: 1, khacTen: true, thanhToan: 'COD' });
    assert.equal(kq.tong, 49_100); assert.equal(kq.tienCoc, 49_100); assert.equal(kq.codConLai, 0);
  });
  test('nội dung khắc rỗng hoặc chỉ có khoảng trắng được tính là không khắc', () => {
    for (const khacTen of ['', '   ']) assert.equal(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen, thanhToan: 'COD' }).tienCoc, 0);
  });
});
