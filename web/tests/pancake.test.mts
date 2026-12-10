import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { laySanPham } from '../src/lib/san-pham.ts';
import { onRequestPost as createOrder } from '../functions/api/create-order.ts';
import { onRequestPost as webhook } from '../functions/api/pancake-webhook.ts';
import { onRequestGet as tonKho } from '../functions/api/ton-kho.ts';
import { onRequestPost as traCuu } from '../functions/api/tra-cuu-don.ts';

class FakeKV {
  values = new Map<string, string>();
  async get<T = unknown>(key: string, type?: 'json'): Promise<T | null> {
    const value = this.values.get(key);
    return value === undefined ? null : (type === 'json' ? JSON.parse(value) : value) as T;
  }
  async put(key: string, value: string) { this.values.set(key, value); }
  async list({ prefix = '' }: { prefix?: string } = {}) { return { keys: [...this.values.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; }
}
const products = laySanPham().filter((p) => p.tonKho > 0);
const spJson = products.map((p) => ({ sku: p.sku, ten: p.ten, gia: p.giaBan, mau: p.mau, size: p.size, tonKho: p.tonKho, danhMuc: p.danhMuc.ten }));
const itemSp = products.find((p) => p.mau.length && !p.danhMuc.coSize) ?? products[0];
const mau = itemSp.mau[0] ?? '';
const size = itemSp.size[0] ?? '';
const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const body = (overrides: any = {}) => ({ orderId: id, dongY: true, hoTen: 'Nguyễn An', sdt: '0353458838', tinh: 'Thành phố Hà Nội', xa: 'Phường Ba Đình', diaChi: 'Số 1 phố mẫu', ghiChu: 'Khắc tên An', thanhToan: 'COD', hoaToc: false, hopQua: true, dong: [{ sku: itemSp.sku, mau, size, sl: 1 }], ...overrides });
let calls: { url: string; body: any }[] = [];
let kv: FakeKV;
const fetchCu = globalThis.fetch;
beforeEach(() => {
  calls = []; kv = new FakeKV();
  globalThis.fetch = (async (input: any, init?: any) => {
    const url = String(input);
    const sent = init?.body ? JSON.parse(init.body) : null;
    calls.push({ url, body: sent });
    if (url.endsWith('/dvhc.json')) return new Response(JSON.stringify({ tinh: [[1, 'Thành phố Hà Nội', [[1, 'Phường Ba Đình']]]] }));
    if (url.endsWith('/du-lieu-sp.json')) return new Response(JSON.stringify(spJson));
    if (url.includes('/products/variations')) return new Response(JSON.stringify({ success: true, data: [{ variations: [{ id: 'var-1', custom_id: `${itemSp.sku}|${mau || 'MAC-DINH'}|${size || 'MAC-DINH'}` }] }] }));
    if (url.endsWith('/orders?api_key=api-test')) return new Response(JSON.stringify({ id: 987, success: true }));
    if (url.includes('script.google')) return new Response(JSON.stringify({ ok: true, maDon: '2D031226-001' }));
    throw new Error(`Unexpected test fetch: ${url}`);
  }) as typeof fetch;
});
process.on('exit', () => { globalThis.fetch = fetchCu; });
const req = (path: string, value: unknown, headers: Record<string, string> = {}) => new Request(`https://2dragon.pages.dev${path}`, { method: 'POST', headers, body: JSON.stringify(value) });
const env = (extra: any = {}) => ({ DON_KV: kv, PUBLIC_ORDER_ENDPOINT: 'https://script.google.test/exec', PANCAKE_API_KEY: 'api-test', PANCAKE_SHOP_ID: '42', ...extra });
const read = async (r: Response) => ({ status: r.status, data: await r.json() as any });

describe('POST /api/create-order', () => {
  test('yêu cầu đồng ý rõ ràng và từ chối khi chế độ đặt hàng tắt', async () => {
    const absent = body(); delete absent.dongY;
    const missing = await read(await createOrder({ request: req('/api/create-order', absent), env: env() }));
    assert.equal(missing.status, 400); assert.equal(missing.data.truong, 'dongY');
    const invalid = await read(await createOrder({ request: req('/api/create-order', body({ dongY: false })), env: env() }));
    assert.equal(invalid.status, 400); assert.equal(invalid.data.truong, 'dongY');
    const off = await read(await createOrder({ request: req('/api/create-order', body()), env: env({ DAT_HANG: '0' }) }));
    assert.equal(off.status, 403); assert.match(off.data.loi, /Zalo\/điện thoại/);
  });
  test('kiểm SĐT, địa chỉ, SKU/màu/size, size giày dép và tồn kho', async () => {
    for (const [payload, field] of [
      [body({ sdt: '123' }), 'sdt'], [body({ tinh: 'Tỉnh lạ' }), 'tinh'], [body({ xa: 'Xã lạ' }), 'xa'],
      [body({ dong: [{ sku: 'SKU-LA', mau: '', size: '', sl: 1 }] }), 'dong.0.sku'],
      [body({ dong: [{ sku: itemSp.sku, mau: 'Màu lạ', size, sl: 1 }] }), 'dong.0.mau'],
      [body({ dong: [{ sku: itemSp.sku, mau, size: 'size lạ', sl: 1 }] }), 'dong.0.size'],
      [body({ dong: [{ sku: itemSp.sku, mau, size, sl: itemSp.tonKho + 1 }] }), 'dong.0.sl'],
    ] as const) {
      const r = await read(await createOrder({ request: req('/api/create-order', payload), env: env() }));
      assert.equal(r.status, 400); assert.equal(r.data.truong, field);
    }
    const shoe = products.find((p) => p.danhMuc.coSize);
    if (shoe) {
      const r = await read(await createOrder({ request: req('/api/create-order', body({ dong: [{ sku: shoe.sku, mau: shoe.mau[0] ?? '', size: '', sl: 1 }] })), env: env() }));
      assert.equal(r.status, 400); assert.equal(r.data.truong, 'dong.0.size');
    }
  });
  test('tính lại giá, chuyển Pancake + Sheet; không trả khóa về trình duyệt', async () => {
    const r = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(r.status, 200); assert.equal(r.data.don.tamTinh, itemSp.giaBan);
    assert.match(r.data.maDon, /^2D\d{6}-\d{3}$/);
    assert.equal(r.data.maPancake, '987');
    assert.ok(calls.some((x) => x.url.includes('/orders?api_key=api-test')));
    const sheet = calls.find((x) => x.url.includes('script.google'))!;
    assert.equal(sheet.body.maPancake, '987');
    assert.match(r.data.don.dongYLuc, /^\d{4}-\d\d-/);
    assert.equal(sheet.body.dongYLuc, r.data.don.dongYLuc);
    assert.ok(!JSON.stringify(r.data).includes('api-test'));
  });
  test('chống trùng: lần hai cùng orderId trả kết quả cũ, Pancake chỉ nhận một đơn', async () => {
    const first = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    const postCount = calls.filter((x) => x.url.includes('/orders?api_key=api-test')).length;
    const second = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(second.data.trung, true); assert.equal(second.data.maDon, first.data.maDon);
    assert.equal(calls.filter((x) => x.url.includes('/orders?api_key=api-test')).length, postCount);
  });
  test('đang xử lý trả 409; không có POS chỉ ghi Sheet; Pancake lỗi vẫn giữ đơn Sheet', async () => {
    kv.values.set(`don:${id}`, JSON.stringify({ trangThai: 'dang-xu-ly' }));
    assert.equal((await createOrder({ request: req('/api/create-order', body()), env: env() })).status, 409);
    kv.values.clear();
    const noPos = await read(await createOrder({ request: req('/api/create-order', body()), env: env({ PANCAKE_API_KEY: '', PANCAKE_SHOP_ID: '' }) }));
    assert.equal(noPos.data.ok, true); assert.equal(noPos.data.dayPos, 'Chưa cấu hình POS');
    globalThis.fetch = (async (input: any, init?: any) => {
      const url = String(input); calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });
      if (url.endsWith('/dvhc.json')) return new Response(JSON.stringify({ tinh: [[1, 'Thành phố Hà Nội', [[1, 'Phường Ba Đình']]]] }));
      if (url.endsWith('/du-lieu-sp.json')) return new Response(JSON.stringify(spJson));
      if (url.includes('/products/variations')) return new Response('{}', { status: 503 });
      if (url.includes('script.google')) return new Response('{"ok":true}');
      throw new Error(url);
    }) as typeof fetch;
    kv.values.clear();
    const fallback = await read(await createOrder({ request: req('/api/create-order', body({ orderId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb' })), env: env() }));
    assert.equal(fallback.data.ok, true); assert.equal(fallback.data.dayPos, 'Chưa đẩy POS');
    assert.ok(calls.some((x) => x.url.includes('script.google')));
  });
  test('Sheet lỗi sau khi đã tạo POS: lần gửi lại cùng orderId không tạo đơn POS thứ hai', async () => {
    const fetchMock = globalThis.fetch;
    let sheetFails = true;
    globalThis.fetch = (async (input: any, init?: any) => {
      if (String(input).includes('script.google') && sheetFails) { sheetFails = false; return new Response('{"ok":false}', { status: 503 }); }
      return fetchMock(input, init);
    }) as typeof fetch;
    const first = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(first.status, 502);
    const retry = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(retry.status, 200);
    assert.equal(calls.filter((x) => x.url.includes('/orders?api_key=api-test')).length, 1);
  });
});

describe('Webhook Pancake, tồn kho và tra cứu', () => {
  test('bí mật webhook sai bị 401; đơn và tồn kho đúng được lưu KV', async () => {
    assert.equal((await webhook({ request: req('/api/pancake-webhook?khoa=sai', {}), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } })).status, 401);
    const order = { type: 'orders', data: { custom_id: '2D031226-123', status: 2, bill_phone_number: '0353458838', updated_at: '2026-12-03T01:00:00Z' } };
    assert.equal((await webhook({ request: req('/api/pancake-webhook?khoa=dung', order), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } })).status, 200);
    assert.equal((await kv.get<any>('trangthai:2D031226-123', 'json'))?.trangThai, 'Đang giao hàng');
    const custom = `${itemSp.sku}|${mau || 'MAC-DINH'}|${size || 'MAC-DINH'}`;
    const stock = { type: 'variations_warehouses', data: { variation: { custom_id: custom }, variations_warehouses: [{ remain_quantity: 4 }] } };
    await webhook({ request: req('/api/pancake-webhook?khoa=dung', stock), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } });
    assert.equal(await kv.get<number>(`ton:${itemSp.sku}|${mau}|${size}`, 'json'), 4);
    const map = await (await tonKho({ env: { DON_KV: kv } })).json() as any;
    assert.equal(map.ton[`${itemSp.sku}|${mau}|${size}`], 4);
  });
  test('tra cứu khớp 4 số cuối, không khớp thì Apps Script; chặn quá 10 lần/IP', async () => {
    await kv.put('trangthai:2D031226-123', JSON.stringify({ maDon: '2D031226-123', sdtCuoi: '8838', trangThai: 'Đã xác nhận', thoiGian: '03/12/2026' }));
    const found = await read(await traCuu({ request: req('/api/tra-cuu-don', { maDon: '2D031226-123', sdt: '0353458838' }, { 'CF-Connecting-IP': '1.2.3.4' }), env: env() }));
    assert.equal(found.data.don.trangThai, 'Đã xác nhận');
    const fallback = await read(await traCuu({ request: req('/api/tra-cuu-don', { maDon: '2D031226-999', sdt: '0353458838' }, { 'CF-Connecting-IP': '2.2.2.2' }), env: env() }));
    assert.equal(fallback.data.ok, true); assert.ok(calls.some((x) => x.url.includes('script.google')));
    await kv.put('tra-cuu:9.9.9.9', JSON.stringify(10));
    const limited = await read(await traCuu({ request: req('/api/tra-cuu-don', { maDon: '2D031226-123', sdt: '0353458838' }, { 'CF-Connecting-IP': '9.9.9.9' }), env: env() }));
    assert.equal(limited.status, 429);
  });
});
