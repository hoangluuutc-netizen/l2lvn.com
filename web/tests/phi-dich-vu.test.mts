import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { PHI_DICH_VU, tinhPhiDichVu, tinhGiamTheoSoLuong } from '../src/lib/phi-dich-vu.ts';

describe('tinhPhiDichVu', () => {
  test('1 ví không khắc: không cọc, tổng bằng tạm tính', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, thanhToan: 'COD' }), {
      soSpKhac: 0, phiKhac: 0, phiHopQua: 0, tienCoc: 0, codConLai: 390_000, tong: 390_000, giamMa: 0, maApDung: '',
    });
  });
  test('1 ví khắc: phí 50.000đ, cọc 200.000đ, COD còn 240.000đ', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen: 'An', thanhToan: 'COD' }), {
      soSpKhac: 1, phiKhac: 50_000, phiHopQua: 0, tienCoc: 200_000, codConLai: 240_000, tong: 440_000, giamMa: 0, maApDung: '',
    });
  });
  test('2 ví khắc + hộp quà: tính từng sản phẩm và từng hộp, áp dụng giảm đơn một lần', () => {
    assert.deepEqual(tinhPhiDichVu({ tamTinh: 780_000, soSp: 2, khacTen: 'An', hopQua: true, thanhToan: 'COD' }), {
      soSpKhac: 2, phiKhac: 100_000, phiHopQua: 60_000, tienCoc: 400_000, codConLai: 490_000, tong: 890_000, giamMa: 0, maApDung: '',
    });
  });
  test('chuyển khoản có khắc không thu cọc riêng và COD bằng 0', () => {
    const kq = tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen: 'An', thanhToan: 'CK' });
    assert.equal(kq.tong, 440_000); assert.equal(kq.tienCoc, 0); assert.equal(kq.codConLai, 0);
  });
  test('từ 2 sản phẩm giảm 50.000đ một lần; 3 sản phẩm không nhân giảm giá', () => {
    assert.equal(tinhGiamTheoSoLuong(1), 0);
    assert.equal(tinhGiamTheoSoLuong(2), 50_000);
    assert.equal(tinhGiamTheoSoLuong(3), 50_000);
    assert.deepEqual([PHI_DICH_VU.giamTuSoLuong, PHI_DICH_VU.soTienGiamDon], [2, 50_000]);
  });
  test('tiền cọc không vượt tổng đơn sau khi trừ mức giảm theo số lượng', () => {
    const kq = tinhPhiDichVu({ tamTinh: 0, soSp: 2, khacTen: true, thanhToan: 'COD' });
    assert.equal(kq.tong, 50_000); assert.equal(kq.tienCoc, 50_000); assert.equal(kq.codConLai, 0);
  });
  test('nội dung khắc rỗng hoặc chỉ có khoảng trắng được tính là không khắc', () => {
    for (const khacTen of ['', '   ']) assert.equal(tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, khacTen, thanhToan: 'COD' }).tienCoc, 0);
  });
});
