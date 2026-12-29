import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { laySanPham } from '../src/lib/san-pham.ts';
import { LANDING_PAGES } from '../src/lib/landing-pages.ts';
import { onRequestPost as createOrder } from '../functions/api/create-order.ts';
import { onRequestPost as webhook, skuTuMaBienThe } from '../functions/api/pancake-webhook.ts';
import { onRequestGet as tonKho } from '../functions/api/ton-kho.ts';
import { onRequestPost as traCuu } from '../functions/api/tra-cuu-don.ts';
import { phanTichMaBienThe } from '../lib-server/pancake.ts';
import { docDonPancakeTho } from '../src/lib/don-thuc-te.ts';
import { apDungTonKhoTuPos } from '../src/scripts/gio-hang.ts';
import { docDuLieuGianHang, taoPayloadSanPhamPancake, taoPayloadCapNhatGiaPancake, dongBoGiaLenPancake } from '../tools/pancake/tao-gian-hang-pancake.mjs';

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
const tonKhoTest = (p: (typeof products)[number]) => Math.max(p.tonKho, 5);
const spJson = products.map((p) => ({ sku: p.sku, ten: p.ten, gia: p.giaBan, mau: p.mau, size: p.size, tonKho: tonKhoTest(p), khacTen: true, danhMuc: p.danhMuc.ten }));
const itemSp = products.find((p) => p.mau.length && !p.danhMuc.coSize) ?? products[0];
const mau = itemSp.mau[0] ?? '';
const size = itemSp.size[0] ?? '';
const id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const body = (overrides: any = {}) => ({ orderId: id, dongY: true, hoTen: 'Nguyễn An', sdt: '0353458838', tinh: 'Thành phố Hà Nội', xa: 'Phường Ba Đình', diaChi: 'Số 1 phố mẫu', ghiChu: 'Ghi chú', khacTen: 'An', thanhToan: 'COD', hoaToc: false, hopQua: true, dong: [{ sku: itemSp.sku, mau, size, sl: 1 }], ...overrides });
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
    if (url.includes('/products/variations')) {
      const sku = new URL(url).searchParams.get('search') ?? itemSp.sku;
      const sp = products.find((p) => p.sku === sku) ?? itemSp;
      const customId = `${sku}|${sp.mau[0] || 'MAC-DINH'}|${sp.size[0] || 'MAC-DINH'}`;
      return new Response(JSON.stringify({ success: true, data: [{ variations: [{ id: `var-${sku}`, custom_id: customId }] }] }));
    }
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
      [body({ dong: [{ sku: itemSp.sku, mau, size, sl: tonKhoTest(itemSp) + 1 }] }), 'dong.0.sl'],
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
  test('không nhận nội dung khắc quá 20 ký tự; CK khắc không có cọc', async () => {
    const dai = await read(await createOrder({ request: req('/api/create-order', body({ khacTen: 'x'.repeat(21) })), env: env() }));
    assert.equal(dai.data.truong, 'khacTen');
    const ck = await read(await createOrder({ request: req('/api/create-order', body({ thanhToan: 'CK' })), env: env() }));
    assert.equal(ck.data.don.tienCoc, 0); assert.equal(ck.data.don.codConLai, 0);
  });
  test('tính lại giá, chuyển Pancake + Sheet; không trả khóa về trình duyệt', async () => {
    const r = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(r.status, 200); assert.equal(r.data.don.tamTinh, itemSp.giaBan);
    assert.equal(r.data.don.phiKhac, 50_000); assert.equal(r.data.don.phiHopQua, 30_000);
    assert.equal(r.data.don.tienCoc, 200_000); assert.equal(r.data.don.codConLai, itemSp.giaBan - 120_000);
    assert.match(r.data.maDon, /^LL\d{6}-\d{3}$/);
    assert.equal(r.data.maPancake, '987');
    assert.ok(calls.some((x) => x.url.includes('/orders?api_key=api-test')));
    const sheet = calls.find((x) => x.url.includes('script.google'))!;
    assert.equal(sheet.body.maPancake, '987');
    assert.match(r.data.don.dongYLuc, /^\d{4}-\d\d-/);
    assert.equal(sheet.body.dongYLuc, r.data.don.dongYLuc);
    assert.equal(sheet.body.phiKhac, 50_000); assert.equal(sheet.body.phiHopQua, 30_000); assert.equal(sheet.body.tienCoc, 200_000);
    const pancake = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
    assert.equal(pancake.cod, itemSp.giaBan - 120_000);
    assert.equal(pancake.items[0].variation_info.retail_price, itemSp.giaBan);
    assert.equal(pancake.items[0].variation_info.name, itemSp.ten);
    assert.match(pancake.note_print, /Cọc 200\.000đ — COD đã trừ cọc, chỉ giao khi đã nhận cọc/);
    assert.ok(!JSON.stringify(r.data).includes('api-test'));
  });
  test('áp giảm combo khi landing đúng slug và SKU; Pancake nhận COD sau cọc', async () => {
    const lp = LANDING_PAGES[0];
    const sp = products.find((p) => p.sku === lp.sku)!;
    assert.ok(tonKhoTest(sp) >= 2);
    const dong = [{ sku: sp.sku, mau: sp.mau[0] ?? '', size: sp.size[0] ?? '', sl: 2 }];
    const r = await read(await createOrder({ request: req('/api/create-order', body({ lp: lp.slug, dong })), env: env() }));
    const tamTinh = sp.giaBan * 2;
    const tong = tamTinh - lp.combo.soTienGiam + 100_000 + 60_000;
    const cod = tong - 400_000;
    assert.equal(r.status, 200);
    assert.equal(r.data.don.tamTinh, tamTinh);
    assert.equal(r.data.don.giamCombo, lp.combo.soTienGiam);
    assert.equal(r.data.don.tong, tong);
    assert.equal(r.data.don.tienCoc, 400_000);
    assert.equal(r.data.don.codConLai, cod);
    const pancake = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
    assert.equal(pancake.cod, cod);
    assert.equal(pancake.total_discount, 0);
    assert.equal(pancake.items.reduce((sum: number, item: any) => sum + item.discount_each_product * item.quantity, 0), lp.combo.soTienGiam);
    assert.equal(pancake.items[0].discount_each_product, 25_000);
    assert.equal(pancake.items[0].is_discount_percent, false);
  });
  test('đơn LP kèm mã LL838 chia đủ giảm theo từng chiếc và giữ ghi chú lên Pancake', async () => {
    const lp = LANDING_PAGES[0];
    const sp = products.find((p) => p.sku === lp.sku)!;
    const dong = [{ sku: sp.sku, mau: sp.mau[0] ?? '', size: '', sl: 3 }];
    const r = await read(await createOrder({
      request: req('/api/create-order', body({
        lp: lp.slug, khacTen: '', hopQua: false, maGiamGia: 'LL838',
        nguon: 'utm_source=facebook&utm_campaign=vd-nm', uuDai: 'Giảm 5% mã LL838', dong,
      })),
      env: env(),
    }));
    assert.equal(r.status, 200);
    assert.equal(r.data.don.maGiamGia, 'LL838');
    const pancake = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
    assert.equal(pancake.total_discount, 0);
    const tongGiam = r.data.don.giamCombo + r.data.don.giamMa;
    assert.equal(tongGiam % 3, 1);
    assert.deepEqual(pancake.items.map((item: any) => [item.quantity, item.discount_each_product]), [[2, Math.floor(tongGiam / 3)], [1, Math.ceil(tongGiam / 3)]]);
    assert.equal(pancake.items.reduce((sum: number, item: any) => sum + item.discount_each_product * item.quantity, 0), tongGiam);
    assert.match(pancake.note, /Mã giảm giá LL838/);
    assert.match(pancake.note, /utm_source=facebook/);
  });
  test('2 ví khác mã và không gửi slug landing vẫn được giảm một lần; 1 sản phẩm không giảm', async () => {
    const vi1 = products.find((p) => p.sku === 'VN.UW.N01')!;
    const vi2 = products.find((p) => p.sku === 'VNU.D01')!;
    const mixed = await read(await createOrder({ request: req('/api/create-order', body({ lp: undefined, khacTen: '', hopQua: false, dong: [
      { sku: vi1.sku, mau: vi1.mau[0] ?? '', size: '', sl: 1 },
      { sku: vi2.sku, mau: vi2.mau[0] ?? '', size: '', sl: 1 },
    ] })), env: env() }));
    const tamTinh = vi1.giaBan + vi2.giaBan;
    const tong = tamTinh - 50_000;
    assert.equal(mixed.data.don.tamTinh, tamTinh);
    assert.equal(mixed.data.don.giamCombo, 50_000);
    assert.equal(mixed.data.don.tong, tong);
    assert.equal(calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body.cod, tong);
    kv.values.clear(); calls = [];
    const single = await read(await createOrder({ request: req('/api/create-order', body({ lp: 'landing-la', khacTen: '', hopQua: false })), env: env() }));
    assert.equal(single.data.don.giamCombo, 0);
    const singlePancake = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
    assert.equal(singlePancake.total_discount, 0);
    assert.equal(singlePancake.items[0].discount_each_product, 0);
  });
  test('túi + ví giảm 50.000đ; 3 sản phẩm vẫn chỉ giảm một lần', async () => {
    const tui = products.find((p) => p.sku === 'TD.D01')!;
    const vi = products.find((p) => p.sku === 'VN.UW.N01')!;
    const hai = await read(await createOrder({ request: req('/api/create-order', body({ khacTen: '', hopQua: false, dong: [
      { sku: tui.sku, mau: tui.mau[0] ?? '', size: '', sl: 1 },
      { sku: vi.sku, mau: vi.mau[0] ?? '', size: '', sl: 1 },
    ] })), env: env() }));
    const tamHai = tui.giaBan + vi.giaBan;
    assert.equal(hai.data.don.tamTinh, tamHai);
    assert.equal(hai.data.don.giamCombo, 50_000);
    assert.equal(hai.data.don.tong, tamHai - 50_000);
    kv.values.clear(); calls = [];
    const ba = await read(await createOrder({ request: req('/api/create-order', body({ khacTen: '', hopQua: false, dong: [
      { sku: tui.sku, mau: tui.mau[0] ?? '', size: '', sl: 1 },
      { sku: vi.sku, mau: vi.mau[0] ?? '', size: '', sl: 2 },
    ] })), env: env() }));
    assert.equal(ba.data.don.soSp, 3);
    assert.equal(ba.data.don.giamCombo, 50_000);
    assert.equal(ba.data.don.tong, tui.giaBan + vi.giaBan * 2 - 50_000);
    kv.values.clear(); calls = [];
    const baMotMau = await read(await createOrder({ request: req('/api/create-order', body({ lp: undefined, khacTen: '', hopQua: false, dong: [
      { sku: vi.sku, mau: vi.mau[0] ?? '', size: '', sl: 3 },
    ] })), env: env() }));
    assert.equal(baMotMau.data.don.giamCombo, 50_000);
    const pancake = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
    assert.equal(pancake.total_discount, 0);
    assert.deepEqual(pancake.items.map((item: any) => [item.quantity, item.discount_each_product]), [[1, 16_666], [2, 16_667]]);
    assert.equal(pancake.items.reduce((sum: number, item: any) => sum + item.discount_each_product * item.quantity, 0), 50_000);
    assert.ok(pancake.items.every((item: any) => item.discount_each_product <= item.variation_info.retail_price));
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
  test('Sheet chỉ theo dõi: Sheet lỗi sau khi đã tạo POS vẫn thành công 200, không làm hỏng hay nhân đôi đơn POS', async () => {
    const fetchMock = globalThis.fetch;
    globalThis.fetch = (async (input: any, init?: any) => {
      if (String(input).includes('script.google')) return new Response('{"ok":false}', { status: 503 });
      return fetchMock(input, init);
    }) as typeof fetch;
    const first = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(first.status, 200);
    assert.equal(first.data.ok, true);
    assert.equal(first.data.maPancake, '987');
    assert.equal(first.data.daGuiSheet, false);
    const retry = await read(await createOrder({ request: req('/api/create-order', body()), env: env() }));
    assert.equal(retry.status, 200);
    assert.equal(retry.data.trung, true);
    assert.equal(calls.filter((x) => x.url.includes('/orders?api_key=api-test')).length, 1);
  });
});

describe('Webhook Pancake, tồn kho và tra cứu', () => {
  test('bí mật webhook sai bị 401; đơn LL/2D và tồn kho đúng được lưu KV', async () => {
    assert.equal((await webhook({ request: req('/api/pancake-webhook?khoa=sai', {}), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } })).status, 401);
    const order = { type: 'orders', data: { custom_id: 'LL121226-123', status: 2, bill_phone_number: '0353458838', updated_at: '2026-12-12T01:00:00Z' } };
    assert.equal((await webhook({ request: req('/api/pancake-webhook?khoa=dung', order), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } })).status, 200);
    assert.equal((await kv.get<any>('trangthai:LL121226-123', 'json'))?.trangThai, 'Đang giao hàng');
    const orderCu = { type: 'orders', data: { custom_id: '2D031226-123', status: 3, bill_phone_number: '0353458838', updated_at: '2026-12-03T01:00:00Z' } };
    assert.equal((await webhook({ request: req('/api/pancake-webhook?khoa=dung', orderCu), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } })).status, 200);
    assert.equal((await kv.get<any>('trangthai:2D031226-123', 'json'))?.trangThai, 'Đã nhận hàng');
    const custom = `${itemSp.sku}|${mau || 'MAC-DINH'}|${size || 'MAC-DINH'}`;
    const stock = { type: 'variations_warehouses', data: { variation: { display_id: custom }, variations_warehouses: [{ remain_quantity: 4 }] } };
    await webhook({ request: req('/api/pancake-webhook?khoa=dung', stock), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } });
    assert.equal((await kv.get<any>('ton:_tat_ca', 'json'))?.ton[`${itemSp.sku}|${mau}|${size}`], 4);
    const map = await (await tonKho({ env: { DON_KV: kv } })).json() as any;
    assert.equal(map.ton[`${itemSp.sku}|${mau}|${size}`], 4);
  });
  test('chuyển tiếp trạng thái đơn tới Apps Script sau khi ghi KV; Apps Script lỗi vẫn trả 200', async () => {
    const order = { type: 'orders', data: { id: 987, custom_id: 'LL211226-123', status: 6, updated_at: '2026-12-21T03:04:05Z' } };
    const delivered = await read(await webhook({
      request: req('/api/pancake-webhook?khoa=dung', order),
      env: env({ PANCAKE_WEBHOOK_SECRET: 'dung', APPS_SCRIPT_SECRET: 'bimat-test' }),
    }));
    assert.equal(delivered.status, 200); assert.equal(delivered.data.ok, true);
    const forwarded = calls.find((x) => x.url.includes('script.google'))!;
    assert.deepEqual(forwarded.body, {
      thaoTac: 'capNhatTrangThaiPancake', biMat: 'bimat-test', maDon: 'LL211226-123', maPancake: '987',
      maTrangThai: 6, trangThai: 'Đã hủy', capNhatLuc: '2026-12-21T03:04:05Z',
    });
    assert.equal((await kv.get<any>('trangthai:LL211226-123', 'json'))?.trangThai, 'Đã hủy');

    const fetchCuTest = globalThis.fetch;
    globalThis.fetch = (async (input: any, init?: any) => {
      if (String(input).includes('script.google')) throw new Error('apps script unavailable');
      return fetchCuTest(input, init);
    }) as typeof fetch;
    try {
      const failed = await read(await webhook({
        request: req('/api/pancake-webhook?khoa=dung', { ...order, data: { ...order.data, status: 2 } }),
        env: env({ PANCAKE_WEBHOOK_SECRET: 'dung', APPS_SCRIPT_SECRET: 'bimat-test' }),
      }));
      assert.equal(failed.status, 200); assert.equal(failed.data.ok, true);
      assert.equal((await kv.get<any>('trangthai:LL211226-123', 'json'))?.trangThai, 'Đang giao hàng');
    } finally {
      globalThis.fetch = fetchCuTest;
    }
  });
  test('lấy Pancake làm gốc tồn kho: /api/ton-kho đọc trực tiếp display_id và create-order ưu tiên tồn Pancake hơn CSV', async () => {
    const fetchCuTest = globalThis.fetch;
    const spIt = products.find((p) => p.sku === 'TD.D01')!;
    const customTd = `${spIt.sku}|${spIt.mau[0] || 'MAC-DINH'}|MAC-DINH`;
    globalThis.fetch = (async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('/products/variations')) {
        return new Response(JSON.stringify({
          success: true,
          data: [{ id: 'var-td-live', display_id: customTd, remain_quantity: 12 }],
        }));
      }
      return fetchCuTest(input, init);
    }) as typeof fetch;
    try {
      // 1. /api/ton-kho khi KV rỗng tự gọi trực tiếp Pancake (dạng mảng phẳng display_id thực tế) và lưu vào DON_KV
      const rTon = await (await tonKho({ request: new Request('https://l2lvn.com/api/ton-kho'), env: env() })).json() as any;
      assert.equal(rTon.ok, true);
      assert.equal(rTon.nguon, 'pancake');
      assert.equal(rTon.ton[`${spIt.sku}|${spIt.mau[0]}|`], 12);

      // 2. Khách đặt sl = 8 (lớn hơn CSV tonKhoTest=5 nhưng <= tồn Pancake 12) → ĐƯỢC PHÉP vì Pancake là gốc!
      const rDat = await read(await createOrder({
        request: req('/api/create-order', body({
          orderId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
          khacTen: '', hopQua: false,
          dong: [{ sku: spIt.sku, mau: spIt.mau[0], size: '', sl: 8 }],
        })),
        env: env(),
      }));
      assert.equal(rDat.status, 200);
      assert.equal(rDat.data.ok, true);
      assert.equal(rDat.data.maPancake, '987');
      // Sau khi đặt 8 sản phẩm, tồn kho đệm trong DON_KV tự giảm còn 4
      assert.equal((await kv.get<any>('ton:_tat_ca', 'json'))?.ton[`${spIt.sku}|${spIt.mau[0]}|`], 4);

      // 3. Đặt tiếp 5 sản phẩm (> tồn còn 4 trên Pancake) → BỊ CHẶN
      const rVuot = await read(await createOrder({
        request: req('/api/create-order', body({
          orderId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
          khacTen: '', hopQua: false,
          dong: [{ sku: spIt.sku, mau: spIt.mau[0], size: '', sl: 5 }],
        })),
        env: env(),
      }));
      assert.equal(rVuot.status, 400);
      assert.equal(rVuot.data.truong, 'dong.0.sl');
    } finally {
      globalThis.fetch = fetchCuTest;
    }
  });
  test('đồng bộ tồn kho POS vào giỏ hàng và xuất bảng thống kê gian hàng chuẩn 9 SP / 16 mẫu mã', () => {
    const bang = new Map([
      ['VD-NM', {
        sku: 'VD-NM', ten: 'Ví Đứng', gia: 490_000, giaGoc: null, mau: ['Xanh Navy', 'Nâu bò'], size: [],
        khacTen: false, tonKho: 120, url: '/san-pham/vd-nm', anh: null, hinh: 'vi' as const, danhMuc: 'Ví da nam',
        bienThe: [{ mau: 'Xanh Navy', maMau: '#1B2A4A', tonKho: 70, anh: null }, { mau: 'Nâu bò', maMau: '#8A5A2B', tonKho: 50, anh: null }],
      }],
    ]);
    apDungTonKhoTuPos(bang, { 'VD-NM|Nâu bò|': 3 });
    assert.equal(bang.get('VD-NM')!.bienThe![1].tonKho, 3);
    assert.equal(bang.get('VD-NM')!.tonKho, 73);

    const gianHang = docDuLieuGianHang();
    assert.equal(gianHang.tongHop.soSanPham, 9);
    assert.equal(gianHang.tongHop.soMauMa, 16);
    assert.equal(gianHang.tongHop.tongCoTheBan, 1515);
    const payloadDau = taoPayloadSanPhamPancake(gianHang.sanPham[0]);
    assert.equal(payloadDau.product.custom_id, 'VD-NM');
    assert.equal(payloadDau.product.variations[0].custom_id, 'VD-NM|Xanh Navy|MAC-DINH');
  });
  test('đồng bộ đơn giá Web → Pancake giữ nguyên ảnh/danh mục/mẫu mã và chỉ PUT sản phẩm lệch giá', async () => {
    const duLieu = {
      sanPham: [
        { sku: 'VN-SB', giaBan: 290_000 },
        { sku: 'TD.D01', giaBan: 1_499_000 },
      ],
    };
    const posState = [
      {
        id: 'prod-vnsb', custom_id: 'VN-SB', name: 'Ví Ngang Slim Bifold', type: 'product',
        categories: [{ id: 1843, name: 'Ví da nam' }], is_published: true,
        product_attributes: [{ id: 'a1', name: 'Màu sắc', values: ['Xanh Navy', 'Đen'], keyword: [{ value: 'Đen' }] }],
        variations: [
          { id: 'v1', display_id: 'VN-SB|Xanh Navy|MAC-DINH', retail_price: 490_000, remain_quantity: 50, images: ['https://cdn/1.webp'], fields: [{ id: 'f1', name: 'Màu sắc', value: 'Xanh Navy' }] },
          { id: 'v2', display_id: 'VN-SB|Đen|MAC-DINH', retail_price: 490_000, remain_quantity: 50, images: ['https://cdn/2.webp'], fields: [{ id: 'f2', name: 'Màu sắc', value: 'Đen' }] },
        ],
      },
      {
        id: 'prod-td', custom_id: 'TD.D01', name: 'Túi Da Nam', type: 'product',
        categories: [{ id: 1844, name: 'Túi' }], is_published: true,
        variations: [
          { id: 'v3', display_id: 'TD.D01|Đen|MAC-DINH', retail_price: 1_499_000, remain_quantity: 1, images: ['https://cdn/3.webp'], fields: [{ name: 'Màu sắc', value: 'Đen' }] },
        ],
      },
    ];
    const payload = taoPayloadCapNhatGiaPancake(posState[0], 290_000);
    assert.deepEqual(payload.product.category_ids, [1843]);
    assert.equal(payload.product.variations[0].custom_id, 'VN-SB|Xanh Navy|MAC-DINH');
    assert.equal('display_id' in payload.product.variations[0], false);
    assert.equal(payload.product.variations[0].retail_price, 290_000);
    assert.deepEqual(payload.product.variations[0].images, ['https://cdn/1.webp']);

    const putCalls: any[] = [];
    const fakeFetch = (async (input: any, init?: any) => {
      const url = String(input);
      if (init?.method === 'PUT') {
        const parsed = JSON.parse(init.body);
        putCalls.push({ url, body: parsed });
        const sp = posState.find((p) => url.includes(p.id))!;
        for (const v of parsed.product.variations) {
          const target = sp.variations.find((x) => x.id === v.id)!;
          target.retail_price = v.retail_price;
        }
        return new Response(JSON.stringify({ success: true }));
      }
      return new Response(JSON.stringify({ success: true, data: posState }));
    }) as typeof fetch;

    const dry = await dongBoGiaLenPancake(duLieu, { shopId: '101133660', apiKey: 'k-test', dryRun: true, fetchImpl: fakeFetch });
    assert.equal(dry.capNhatSp, 1);
    assert.equal(dry.capNhatMau, 2);
    assert.equal(putCalls.length, 0);

    const live = await dongBoGiaLenPancake(duLieu, { shopId: '101133660', apiKey: 'k-test', dryRun: false, fetchImpl: fakeFetch });
    assert.equal(live.capNhatSp, 1);
    assert.equal(live.capNhatMau, 2);
    assert.equal(putCalls.length, 1);
    assert.equal(posState[0].variations[0].retail_price, 290_000);
    assert.equal(posState[0].variations[0].remain_quantity, 50);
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

  test('LL-M40: nối mã Pancake TL-KV-XT / TL-KD-DE cho phân tích tồn, webhook, giỏ 2 mẫu thắt lưng + 1 ví và chặn đặt khi hết tồn POS', async () => {
    // 1. phanTichMaBienThe & skuTuMaBienThe: không phân biệt hoa thường, bỏ khoảng trắng đầu cuối, bỏ qua mã lạ XD-CN-KC-NA
    assert.deepEqual(phanTichMaBienThe('  tl-kv-xt '), {
      sku: 'TL-KTD',
      mau: 'Khóa vàng dây xanh thẫm',
      size: '',
      khoaTon: 'TL-KTD|Khóa vàng dây xanh thẫm|',
    });
    assert.deepEqual(phanTichMaBienThe('TL-KD-DE'), {
      sku: 'TL-KTD',
      mau: 'Khóa đen dây đen',
      size: '',
      khoaTon: 'TL-KTD|Khóa đen dây đen|',
    });
    assert.deepEqual(phanTichMaBienThe('VD-NM|Xanh Navy|MAC-DINH'), {
      sku: 'VD-NM',
      mau: 'Xanh Navy',
      size: '',
      khoaTon: 'VD-NM|Xanh Navy|',
    });
    assert.equal(phanTichMaBienThe('XD-CN-KC-NA'), null);
    assert.deepEqual(skuTuMaBienThe('  tl-kd-de  '), { sku: 'TL-KTD', mau: 'Khóa đen dây đen', size: '' });
    assert.equal(skuTuMaBienThe('XD-CN-KC-NA'), null);

    // 2. Webhook variations_warehouses cập nhật tồn kho thắt lưng (hoa/thường) và bỏ qua mã lạ XD-CN-KC-NA
    const payloadKho = {
      type: 'variations_warehouses',
      data: [
        { variation: { display_id: '  tl-kv-xt ' }, variations_warehouses: [{ remain_quantity: 6 }] },
        { display_id: 'TL-KD-DE', remain_quantity: 9, kem: [{ display_id: 'XD-CN-KC-NA', remain_quantity: 99 }] },
        { display_id: 'XD-CN-KC-NA', remain_quantity: 99 },
      ],
    };
    const rWh = await webhook({
      request: req('/api/pancake-webhook?khoa=dung', payloadKho),
      env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' },
    });
    assert.equal(rWh.status, 200);
    const tonKv = (await kv.get<any>('ton:_tat_ca', 'json'))?.ton;
    assert.equal(tonKv['TL-KTD|Khóa vàng dây xanh thẫm|'], 6);
    assert.equal(tonKv['TL-KTD|Khóa đen dây đen|'], 9);
    assert.equal('XD-CN-KC-NA||' in tonKv, false);
    assert.equal(Object.keys(tonKv).some((k) => k.includes('XD-CN-KC-NA')), false);

    // 3. Giỏ hàng có cả hai mẫu thắt lưng + một ví: search dùng mã Pancake (TL-KV-XT, TL-KD-DE), không search TL-KTD
    kv.values.clear();
    calls = [];
    const fetchCuTest = globalThis.fetch;
    const searchQueries: string[] = [];
    let khoKvXt = 4;
    globalThis.fetch = (async (input: any, init?: any) => {
      const url = String(input);
      if (url.includes('/products/variations')) {
        const u = new URL(url);
        const q = u.searchParams.get('search');
        if (q !== null) {
          searchQueries.push(q);
          // Tìm 'TL-KTD' trên Pancake thực tế không ra vì mã sản phẩm trên Pancake là "009"
          if (q.toUpperCase() === 'TL-KTD') {
            return new Response(JSON.stringify({ success: true, data: [] }));
          }
          if (q === 'TL-KV-XT') {
            return new Response(JSON.stringify({
              success: true,
              data: [{ id: 'var-tl-kv', product_id: 'prod-009', display_id: 'tl-kv-xt', remain_quantity: khoKvXt }],
            }));
          }
          if (q === 'TL-KD-DE') {
            return new Response(JSON.stringify({
              success: true,
              data: [{ id: 'var-tl-kd', product_id: 'prod-009', display_id: 'TL-KD-DE', remain_quantity: 5 }],
            }));
          }
          if (q === 'VD-NM') {
            return new Response(JSON.stringify({
              success: true,
              data: [{ id: 'var-vd-nm-navy', product_id: 'prod-vdnm', display_id: 'VD-NM|Xanh Navy|MAC-DINH', remain_quantity: 20 }],
            }));
          }
        }
        // Khi layTonKhoPancake gọi danh sách tổng (không có tham số search)
        return new Response(JSON.stringify({
          success: true,
          data: [
            { id: 'var-tl-kv', product_id: 'prod-009', display_id: 'tl-kv-xt', remain_quantity: khoKvXt },
            { id: 'var-tl-kd', product_id: 'prod-009', display_id: 'TL-KD-DE', remain_quantity: 5 },
            { id: 'var-vd-nm-navy', product_id: 'prod-vdnm', display_id: 'VD-NM|Xanh Navy|MAC-DINH', remain_quantity: 20 },
            { id: 'var-xd', product_id: 'prod-xd', display_id: 'XD-CN-KC-NA', remain_quantity: 50 },
          ],
        }));
      }
      return fetchCuTest(input, init);
    }) as typeof fetch;

    try {
      const rTonLive = await (await tonKho({ request: new Request('https://l2lvn.com/api/ton-kho?lamMoi=1&khoa=dung'), env: env({ PANCAKE_WEBHOOK_SECRET: 'dung' }) })).json() as any;
      assert.equal(rTonLive.ton['TL-KTD|Khóa vàng dây xanh thẫm|'], 4);
      assert.equal(rTonLive.ton['TL-KTD|Khóa đen dây đen|'], 5);
      assert.equal(Object.keys(rTonLive.ton).some((k) => k.includes('XD-CN-KC-NA')), false);

      const rDon = await read(await createOrder({
        request: req('/api/create-order', body({
          orderId: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
          khacTen: '',
          hopQua: false,
          dong: [
            { sku: 'TL-KTD', mau: 'Khóa vàng dây xanh thẫm', size: '', sl: 1 },
            { sku: 'TL-KTD', mau: 'Khóa đen dây đen', size: '', sl: 2 },
            { sku: 'VD-NM', mau: 'Xanh Navy', size: '', sl: 1 },
          ],
        })),
        env: env(),
      }));
      assert.equal(rDon.status, 200);
      assert.equal(rDon.data.ok, true);
      assert.equal(rDon.data.maPancake, '987');
      assert.deepEqual(searchQueries, ['TL-KV-XT', 'TL-KD-DE', 'VD-NM']);

      const pancakeOrder = calls.find((x) => x.url.includes('/orders?api_key=api-test'))!.body;
      assert.equal(pancakeOrder.items.length, 3);
      assert.deepEqual(
        pancakeOrder.items.map((it: any) => ({ vid: it.variation_id, pid: it.product_id, qty: it.quantity, price: it.variation_info.retail_price })),
        [
          { vid: 'var-tl-kv', pid: 'prod-009', qty: 1, price: 390_000 },
          { vid: 'var-tl-kd', pid: 'prod-009', qty: 2, price: 390_000 },
          { vid: 'var-vd-nm-navy', pid: 'prod-vdnm', qty: 1, price: 290_000 },
        ],
      );
      assert.equal(pancakeOrder.items.reduce((s: number, it: any) => s + it.discount_each_product * it.quantity, 0), 50_000);

      // 4. Thắt lưng hết tồn trên Pancake (remain_quantity = 0, dù CSV có tồn 500) -> bị chặn đặt
      kv.values.clear();
      khoKvXt = 0;
      const rHetTon = await read(await createOrder({
        request: req('/api/create-order', body({
          orderId: 'ffffffff-ffff-4fff-8fff-ffffffffffff',
          khacTen: '',
          hopQua: false,
          dong: [{ sku: 'TL-KTD', mau: 'Khóa vàng dây xanh thẫm', size: '', sl: 1 }],
        })),
        env: env(),
      }));
      assert.equal(rHetTon.status, 400);
      assert.equal(rHetTon.data.truong, 'dong.0.sl');
      assert.match(rHetTon.data.loi, /tồn kho/);
    } finally {
      globalThis.fetch = fetchCuTest;
    }
  });
});

describe('LL-M41: webhook tồn kho chỉ nhận số thật, cộng đủ các kho', () => {
  const MA = 'TL-KV-XT';
  const KHOA = 'TL-KTD|Khóa vàng dây xanh thẫm|';
  const KHOA_DEN = 'TL-KTD|Khóa đen dây đen|';
  const gui = async (data: unknown) => {
    const r = await webhook({ request: req('/api/pancake-webhook?khoa=dung', { type: 'variations_warehouses', data }), env: { DON_KV: kv, PANCAKE_WEBHOOK_SECRET: 'dung' } });
    assert.equal(r.status, 200);
    return (await kv.get<any>('ton:_tat_ca', 'json'))?.ton;
  };
  const haiKho = [{ remain_quantity: 10 }, { remain_quantity: 5 }];
  const ca: [string, unknown, Record<string, number> | undefined][] = [
    ['a. nút con có tồn null không ghi đè tồn đúng', { display_id: MA, remain_quantity: 12, variation: { display_id: MA, remain_quantity: null, actual_remain_quantity: null } }, { [KHOA]: 12 }],
    ['b. nút con có tồn là chuỗi rỗng không ghi đè', { display_id: MA, remain_quantity: 12, variation: { display_id: MA, remain_quantity: '', actual_remain_quantity: '  ' } }, { [KHOA]: 12 }],
    ['c. có tồn cấp biến thể thì không lấy tồn từng kho', { display_id: MA, remain_quantity: 15, variations_warehouses: haiKho }, { [KHOA]: 15 }],
    ['c2. như c, đảo thứ tự khóa', { variations_warehouses: haiKho, remain_quantity: 15, display_id: MA }, { [KHOA]: 15 }],
    ['c3. tồn cấp biến thể thắng cả khi khác tổng kho', { display_id: MA, remain_quantity: 20, variations_warehouses: haiKho }, { [KHOA]: 20 }],
    ['c4. tồn cấp biến thể nằm trong node.variation', { variation: { display_id: MA, remain_quantity: 15 }, variations_warehouses: haiKho }, { [KHOA]: 15 }],
    ['c5. tồn cấp biến thể null thì cộng các kho', { display_id: MA, remain_quantity: null, available_quantity: 99, variations_warehouses: haiKho }, { [KHOA]: 15 }],
    ['d. chỉ có tồn từng kho thì cộng lại', { variation: { display_id: MA }, variations_warehouses: haiKho }, { [KHOA]: 15 }],
    ['d2. kho null không tính vào tổng', { variation: { display_id: MA }, variations_warehouses: [{ remain_quantity: 10 }, { remain_quantity: null }, { remain_quantity: '', available_quantity: 5 }] }, { [KHOA]: 15 }],
    ['e. product kèm remain_quantity không ghi đè biến thể', { display_id: MA, remain_quantity: 7, product: { id: 'p', remain_quantity: 999 } }, { [KHOA]: 7 }],
    ['e2. như e, đảo thứ tự khóa', { product: { remain_quantity: 999, id: 'p' }, remain_quantity: 7, display_id: MA }, { [KHOA]: 7 }],
    ['e3. chỉ product có tồn thì không ghi gì', { display_id: MA, product: { id: 'p', remain_quantity: 999 } }, undefined],
    ['f. dòng kho có mã riêng của kho vẫn thuộc biến thể cha', { display_id: MA, variations_warehouses: [{ display_id: 'KHO-HN', remain_quantity: 10 }, { remain_quantity: 5 }] }, { [KHOA]: 15 }],
    ['f2. dòng kho mang mã biến thể khác thì tính cho biến thể đó', { display_id: MA, variations_warehouses: [{ remain_quantity: 10 }, { display_id: 'TL-KD-DE', remain_quantity: 5 }] }, { [KHOA]: 10, [KHOA_DEN]: 5 }],
    ['f3. dòng kho của món mã lạ không ghi vào đâu', { display_id: 'XD-CN-KC-NA', variations_warehouses: haiKho }, undefined],
    ['g. mảng phẳng cùng mã, khác kho thì cộng', [{ warehouse_id: 'a', variation: { display_id: MA }, remain_quantity: 10 }, { warehouse_id: 'b', variation: { display_id: MA }, remain_quantity: 5 }], { [KHOA]: 15 }],
    ['g2. lặp lại cùng kho không cộng hai lần', [{ warehouse_id: 'a', display_id: MA, remain_quantity: 10 }, { warehouse_id: 'a', display_id: MA, remain_quantity: 10 }], { [KHOA]: 10 }],
    ['g3. dòng cấp biến thể thắng tổng các dòng kho', [{ warehouse_id: 'a', display_id: MA, remain_quantity: 10 }, { display_id: MA, remain_quantity: 15 }, { warehouse_id: 'b', display_id: MA, remain_quantity: 4 }], { [KHOA]: 15 }],
    ['h. 0 thật vẫn ghi 0', { display_id: MA, remain_quantity: 0, variations_warehouses: haiKho }, { [KHOA]: 0 }],
    ['h2. số âm ghi 0', { display_id: MA, remain_quantity: -3 }, { [KHOA]: 0 }],
    ['i. remain rỗng thì dùng available_quantity', { display_id: MA, remain_quantity: '', available_quantity: 5 }, { [KHOA]: 5 }],
    ['i2. chuỗi số vẫn nhận', { display_id: MA, remain_quantity: '12' }, { [KHOA]: 12 }],
    ['i3. false, mảng, đối tượng không phải là số', [false, true, [], [5], {}].map((x) => ({ display_id: MA, remain_quantity: x })), undefined],
    ['k. nhiều biến thể trong data.variations', { id: 'p', remain_quantity: 99, variations: [{ display_id: MA, variations_warehouses: haiKho }, { display_id: 'TL-KD-DE', remain_quantity: 3 }] }, { [KHOA]: 15, [KHOA_DEN]: 3 }],
    ['l. biến thể lặp lại sâu hơn không thắng cấp ngoài', { product: { variations: [{ display_id: MA, remain_quantity: 2 }] }, variation: { display_id: MA, remain_quantity: 8 } }, { [KHOA]: 8 }],
    ['l2. bản lặp sâu hơn không thắng tổng kho cấp ngoài', { variation: { display_id: MA }, variations_warehouses: [{ warehouse_id: 'a', remain_quantity: 10 }, { warehouse_id: 'b', remain_quantity: 5 }], product: { variations: [{ display_id: MA, remain_quantity: 2 }] } }, { [KHOA]: 15 }],
    ['l3. như l2 với mảng phẳng', [{ warehouse_id: 'a', variation: { display_id: MA }, remain_quantity: 10, product: { variations: [{ display_id: MA, remain_quantity: 2 }] } }, { warehouse_id: 'b', variation: { display_id: MA }, remain_quantity: 5 }], { [KHOA]: 15 }],
    ['l4. dòng kho phẳng kèm danh sách kho đầy đủ thì không cộng đúp', { warehouse_id: 'a', remain_quantity: 10, variation: { display_id: MA, variations_warehouses: haiKho } }, { [KHOA]: 15 }],
    ['l5. không cộng thêm kho từ bản lặp sâu hơn', { display_id: MA, variations_warehouses: [{ warehouse_id: 'a', remain_quantity: 10 }], product: { variations: [{ display_id: MA, variations_warehouses: [{ warehouse_id: 'a', remain_quantity: 2 }, { warehouse_id: 'b', remain_quantity: 5 }] }] } }, { [KHOA]: 10 }],
    ['l6. cấp ngoài không có số thật thì dùng bản lặp sâu hơn', { display_id: MA, remain_quantity: null, product: { variations: [{ display_id: MA, remain_quantity: 2 }] } }, { [KHOA]: 2 }],
    ['m. mã kho rỗng coi như không có mã kho', { display_id: MA, variations_warehouses: [{ warehouse_id: '', remain_quantity: 10 }, { warehouse_id: ' ', remain_quantity: 5 }] }, { [KHOA]: 15 }],
    ['m2. dòng phẳng có mã kho rỗng là tồn cấp biến thể', [{ warehouse_id: 'a', display_id: MA, remain_quantity: 10 }, { warehouse_id: '', display_id: MA, remain_quantity: 15 }, { warehouse_id: 'b', display_id: MA, remain_quantity: 5 }], { [KHOA]: 15 }],
    ['m3. dòng phẳng kèm danh sách kho rỗng vẫn được cộng', [{ warehouse_id: 'a', variation: { display_id: MA }, remain_quantity: 10, variations_warehouses: [] }, { warehouse_id: 'b', variation: { display_id: MA }, remain_quantity: 5, variations_warehouses: [] }], { [KHOA]: 15 }],
    ['n. số lẻ thì không ghi, không lấy số dự phòng', { display_id: MA, remain_quantity: 1.5, available_quantity: 5 }, undefined],
  ];
  // Đảo thứ tự khóa ở mọi cấp của payload, giữ nguyên thứ tự mảng.
  const daoKhoa = (x: any): any => Array.isArray(x) ? x.map(daoKhoa) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).reverse().map(([k, v]) => [k, daoKhoa(v)])) : x;
  test('đảo thứ tự khóa JSON không làm đổi kết quả', async () => {
    const themCa = [
      { variation: { display_id: MA, remain_quantity: 8 }, variations: [{ display_id: MA, remain_quantity: 2 }] },
      { display_id: MA, variations_warehouses: [{ warehouse_id: 'a', remain_quantity: 10 }], variation: { display_id: MA, warehouse_id: 'a', remain_quantity: 5 } },
      { variation: { display_id: MA, remain_quantity: 8 }, product: { display_id: MA, remain_quantity: 999 } },
      { x: { display_id: MA, remain_quantity: 1 }, y: { display_id: MA, remain_quantity: 2 } },
    ];
    for (const data of [...ca.map((c) => c[1]), ...themCa]) {
      kv.values.clear(); const xuoi = await gui(data);
      kv.values.clear(); const nguoc = await gui(daoKhoa(data));
      assert.deepEqual(nguoc, xuoi, JSON.stringify(data));
    }
    kv.values.clear(); assert.deepEqual(await gui(themCa[0]), { [KHOA]: 8 });
    kv.values.clear(); assert.deepEqual(await gui(themCa[1]), { [KHOA]: 10 });
    kv.values.clear(); assert.deepEqual(await gui(themCa[2]), { [KHOA]: 8 });
  });
  for (const [ten, data, mong] of ca) test(ten, async () => { assert.deepEqual(await gui(data), mong); });

  test('mọi số đều null thì giữ nguyên tồn đang có trong KV', async () => {
    await kv.put('ton:_tat_ca', JSON.stringify({ ton: { [KHOA]: 12 }, luc: 1 }));
    assert.deepEqual(await gui({ display_id: MA, remain_quantity: null, actual_remain_quantity: null, variations_warehouses: [{ remain_quantity: null, actual_remain_quantity: null }] }), { [KHOA]: 12 });
  });
});

describe('LL-M41: docDonPancakeTho lấy món đầu tiên có mã hợp lệ', () => {
  const don = (items: unknown) => docDonPancakeTho({ id: 1, status: 3, bill_full_name: 'Nguyễn An', items });
  test('bỏ qua món mã lạ và phần tử null, lấy tên, màu của đúng món hợp lệ', () => {
    const tho = don([null, { display_id: 'XD-CN-KC-NA', product_name: 'Túi xe đạp' }, { variation_info: { display_id: 'TL-KD-DE', name: 'Thắt lưng khóa đen' } }, { display_id: 'TL-KV-XT', product_name: 'Khóa vàng' }]);
    assert.equal(tho?.sku, 'TL-KTD');
    assert.equal(tho?.mau, 'Khóa đen dây đen');
    assert.equal(tho?.tenSanPham, 'Thắt lưng khóa đen');
  });
  test('không món nào hợp lệ, items rỗng hoặc thiếu thì trả null', () => {
    assert.equal(don([{ display_id: 'XD-CN-KC-NA' }, { display_id: '' }, null]), null);
    assert.equal(don([]), null);
    assert.equal(don(undefined), null);
  });
});
