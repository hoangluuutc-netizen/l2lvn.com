import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/create-order.ts';

const fetchGoc = globalThis.fetch;
const products = [{ sku: 'VN.UW.N01', ten: 'Ví thử', gia: 390_000, tonKho: 20, mau: [], size: [], khacTen: true, danhMuc: 'Ví' }];
const mockFetch = async (input: RequestInfo | URL) => {
  const url = String(input);
  return new Response(JSON.stringify(url.includes('/dvhc.json')
    ? { tinh: [[1, 'Hà Nội', [[2, 'Phường A']]]] }
    : products), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

test('create-order tự tính lại LL838; mã giả bị bỏ qua và trả maLoi', async () => {
  globalThis.fetch = mockFetch as typeof fetch;
  try {
    const gui = async (maGiamGia: string) => onRequestPost({
      request: new Request('https://ll.test/api/create-order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({
        orderId: crypto.randomUUID(), dongY: true, hoTen: 'Khách thử', sdt: '0353458838', tinh: 'Hà Nội', xa: 'Phường A', diaChi: 'Số 1 phố thử', thanhToan: 'COD', maGiamGia,
        dong: [{ sku: 'VN.UW.N01', mau: '', size: '', sl: 2 }],
      }) }),
      env: { DAT_HANG: '1' },
    });
    const valid = await (await gui('LL838')).json() as any;
    assert.equal(valid.don.tong, 694_000); assert.equal(valid.don.giamMa, 36_000); assert.equal(valid.don.maGiamGia, 'LL838');
    const invalid = await (await gui('ABC')).json() as any;
    assert.equal(invalid.don.tong, 730_000); assert.equal(invalid.don.giamMa, 0); assert.equal(invalid.don.maGiamGia, ''); assert.match(invalid.maLoi, /không hợp lệ/);
  } finally { globalThis.fetch = fetchGoc; }
});
