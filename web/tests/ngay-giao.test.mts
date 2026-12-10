import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { congNgay, dinhDangNgayVN, tinhNgayGiaoDuKien } from '../src/lib/ngay-giao.ts';

describe('tính ngày giao hàng dự kiến (ngay-giao.ts)', () => {
  test('tính đúng ngày thường: Hà Nội 1–2 ngày, tỉnh khác 2–5 ngày', () => {
    const goc = new Date(2026, 11, 10); // 10/12/2026
    const kq = tinhNgayGiaoDuKien(goc);
    assert.equal(kq.haNoi.tuChuoi, '11/12/2026');
    assert.equal(kq.haNoi.denChuoi, '12/12/2026');
    assert.equal(kq.haNoi.nhan, '11/12/2026 – 12/12/2026');
    assert.equal(kq.tinhKhac.tuChuoi, '12/12/2026');
    assert.equal(kq.tinhKhac.denChuoi, '15/12/2026');
    assert.equal(kq.tinhKhac.nhan, '12/12/2026 – 15/12/2026');
    assert.equal(kq.tomTat, 'Hà Nội 11/12/2026 – 12/12/2026 · Tỉnh khác 12/12/2026 – 15/12/2026');
    // Không làm thay đổi đối tượng Date đầu vào
    assert.equal(dinhDangNgayVN(goc), '10/12/2026');
  });

  test('chuyển tháng cuối tháng 4 và năm nhuận / không nhuận chính xác', () => {
    const cuoiThang4 = tinhNgayGiaoDuKien(new Date(2026, 3, 30)); // 30/04/2026
    assert.equal(cuoiThang4.haNoi.nhan, '01/05/2026 – 02/05/2026');
    assert.equal(cuoiThang4.tinhKhac.nhan, '02/05/2026 – 05/05/2026');

    const khongNhuan = tinhNgayGiaoDuKien(new Date(2026, 1, 27)); // 27/02/2026
    assert.equal(khongNhuan.haNoi.nhan, '28/02/2026 – 01/03/2026');
    assert.equal(khongNhuan.tinhKhac.nhan, '01/03/2026 – 04/03/2026');

    const namNhuan = tinhNgayGiaoDuKien(new Date(2028, 1, 27)); // 27/02/2028
    assert.equal(namNhuan.haNoi.nhan, '28/02/2028 – 29/02/2028');
    assert.equal(namNhuan.tinhKhac.nhan, '29/02/2028 – 03/03/2028');
  });

  test('chuyển năm mới chính xác', () => {
    const cuoiNam = tinhNgayGiaoDuKien(new Date(2026, 11, 30)); // 30/12/2026
    assert.equal(cuoiNam.haNoi.nhan, '31/12/2026 – 01/01/2027');
    assert.equal(cuoiNam.tinhKhac.nhan, '01/01/2027 – 04/01/2027');
  });

  test('congNgay và dinhDangNgayVN báo lỗi với ngày không hợp lệ', () => {
    assert.throws(() => dinhDangNgayVN(new Date('khong-hop-le')), RangeError);
    assert.throws(() => congNgay(new Date(NaN), 1), RangeError);
  });
});
