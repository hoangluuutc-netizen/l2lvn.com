import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { kiemTraMa } from '../src/lib/ma-giam-gia.ts';
import { tinhPhiDichVu } from '../src/lib/phi-dich-vu.ts';

describe('mã giảm giá LL838', () => {
  test('không phân biệt hoa thường và bỏ khoảng trắng', () => {
    assert.deepEqual(kiemTraMa(' ll 838 ', new Date('2026-12-11T00:00:00-07:00')), { hopLe: true, ma: 'LL838', phanTram: 5 });
  });
  test('chưa đến ngày và hết hạn theo giờ Việt Nam', () => {
    assert.deepEqual(kiemTraMa('LL838', new Date('2026-12-10T16:59:59Z')), { hopLe: false, loi: 'chua-den-ngay' });
    assert.deepEqual(kiemTraMa('LL838', new Date('2027-03-10T17:00:00Z')), { hopLe: false, loi: 'het-han' });
  });
  test('mã sai bị từ chối', () => assert.deepEqual(kiemTraMa('ABC', new Date('2027-01-01T00:00:00Z')), { hopLe: false, loi: 'ma-sai' }));
  test('giảm trên tiền hàng sau combo, làm tròn xuống 1.000đ', () => {
    const kq = tinhPhiDichVu({ tamTinh: 780_000, soSp: 2, maGiamGia: 'LL838', thanhToan: 'CK', thoiDiem: new Date('2026-12-11T00:00:00Z') });
    assert.equal(kq.giamMa, 36_000); assert.equal(kq.tong, 694_000); assert.equal(kq.maApDung, 'LL838');
  });
  test('không giảm phí khắc/hộp; tính lại cọc và COD', () => {
    const kq = tinhPhiDichVu({ tamTinh: 780_000, soSp: 2, maGiamGia: 'LL838', khacTen: 'An', hopQua: true, thanhToan: 'COD', thoiDiem: new Date('2026-12-11T00:00:00Z') });
    assert.equal(kq.tong, 854_000); assert.equal(kq.tienCoc, 400_000); assert.equal(kq.codConLai, 454_000);
  });
  test('không mã giữ nguyên tổng tiền', () => {
    const kq = tinhPhiDichVu({ tamTinh: 390_000, soSp: 1, thanhToan: 'COD' });
    assert.equal(kq.tong, 390_000); assert.equal(kq.giamMa, 0); assert.equal(kq.maApDung, '');
  });
});
