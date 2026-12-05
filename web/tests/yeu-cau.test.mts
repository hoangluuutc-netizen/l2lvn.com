import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kiemTraCaNhanHoa, kiemTraDoanhNghiep } from '../src/scripts/yeu-cau.ts';

test('kiểm tra yêu cầu khắc chữ 4 bước và quy định đặt cọc bắt buộc', () => {
  assert.equal(
    kiemTraCaNhanHoa({ hoTen: 'An', sdt: '035.345.8838', kieu: 'khac-ten', noiDung: 'Long', daXacNhanCoc: true }),
    ''
  );
  assert.match(
    kiemTraCaNhanHoa({ hoTen: 'Anh An', sdt: '035.345.8838', kieu: 'khac-ten', noiDung: 'Long', daXacNhanCoc: false }),
    /đặt cọc/i
  );
  assert.match(
    kiemTraCaNhanHoa({ hoTen: 'A', sdt: '123', kieu: 'khac-ten', noiDung: 'x'.repeat(41) }),
    /họ tên/
  );
  assert.match(
    kiemTraCaNhanHoa({ hoTen: 'Anh A', sdt: '0353458838', kieu: 'khac-ten', noiDung: 'x'.repeat(41) }),
    /40 ký tự/
  );
});

test('kiểm tra báo giá doanh nghiệp rút gọn (chỉ cần thông tin liên lạc)', () => {
  assert.equal(kiemTraDoanhNghiep({ nguoiLienHe: 'Anh Hoàng', sdt: '035.345.8838' }), '');
  assert.equal(kiemTraDoanhNghiep({ congTy: 'Công ty A', nguoiLienHe: 'An', sdt: '0353458838' }), '');
  assert.match(kiemTraDoanhNghiep({ nguoiLienHe: 'An', sdt: '123' }), /điện thoại/i);
});
