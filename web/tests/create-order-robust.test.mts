import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, taoMaDon, thoiGianVN } from '../functions/api/create-order.ts';

const fetchGoc = globalThis.fetch;
const products = [{ sku: 'TD.D01', ten: 'Túi thử', gia: 100_000, tonKho: 10, mau: ['Đen'], size: [], khacTen: false, danhMuc: 'Túi' }];
let sheetCalls = 0;
const stubFetch = (async (input: RequestInfo | URL) => {
  const url = String(input);
  if (url.includes('/dvhc.json')) return Response.json({ tinh: [[1, 'Hà Nội', [[2, 'Phường A']]]] });
  if (url.includes('/du-lieu-sp.json')) return Response.json(products);
  sheetCalls++;
  return Response.json({ ok: true });
}) as typeof fetch;

class MemKV {
  values = new Map<string, unknown>();
  async get<T>(key: string): Promise<T | null> { return (this.values.get(key) as T) ?? null; }
  async put(key: string, value: string): Promise<void> { this.values.set(key, JSON.parse(value)); }
  async list({ prefix = '' } = {}) { return { keys: [...this.values.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; }
}
const body = (overrides: Record<string, unknown> = {}) => ({ orderId: crypto.randomUUID(), dongY: true, hoTen: 'Khách thử', sdt: '0353458838', tinh: 'Hà Nội', xa: 'Phường A', diaChi: 'Số 1 phố thử', thanhToan: 'COD', dong: [{ sku: 'TD.D01', mau: 'Đen', size: '', sl: 1 }], ...overrides });
const request = (data: unknown) => new Request('https://ll.test/api/create-order', { method: 'POST', headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '192.0.2.10' }, body: JSON.stringify(data) });

test('mã đơn và thời gian máy chủ dùng giờ Việt Nam', () => {
  const at = new Date('2026-12-14T18:30:00.000Z');
  assert.equal(taoMaDon(at, 7), 'LL151226-007');
  assert.equal(thoiGianVN(at), '15/12/2026 01:30');
});

test('bỏ qua mã đã được giữ chỗ trong KV và thử mã khác', async () => {
  globalThis.fetch = stubFetch;
  const descriptor = Object.getOwnPropertyDescriptor(crypto, 'getRandomValues');
  const draws = [1, 2];
  Object.defineProperty(crypto, 'getRandomValues', { configurable: true, value: (array: Uint16Array) => { array[0] = draws.shift() ?? 3; return array; } });
  const heldCode = taoMaDon(new Date(), 1);
  const nextCode = taoMaDon(new Date(), 2);
  const kv = new MemKV(); kv.values.set(`ma:${heldCode}`, true);
  try {
    const response = await onRequestPost({ request: request(body()), env: { DON_KV: kv } });
    const result = await response.json() as any;
    assert.equal(result.don.maDon, nextCode);
    assert.equal(kv.values.get(`ma:${nextCode}`), true);
  } finally {
    if (descriptor) Object.defineProperty(crypto, 'getRandomValues', descriptor);
    globalThis.fetch = fetchGoc;
  }
});

test('DON_KV ném lỗi vẫn ghi đơn vào Sheet', async () => {
  globalThis.fetch = stubFetch;
  sheetCalls = 0;
  const broken = { get: async () => { throw new Error('limit exceeded'); }, put: async () => { throw new Error('limit exceeded'); }, list: async () => { throw new Error('limit exceeded'); } };
  try {
    const response = await onRequestPost({ request: request(body()), env: { DON_KV: broken, PUBLIC_ORDER_ENDPOINT: 'https://sheet.test' } });
    assert.equal(response.status, 200);
    assert.equal((await response.json() as any).ok, true);
    assert.equal(sheetCalls, 1);
  } finally { globalThis.fetch = fetchGoc; }
});

test('cộng tổng số lượng các dòng cùng biến thể trước khi so tồn', async () => {
  globalThis.fetch = stubFetch;
  const kv = new MemKV(); kv.values.set('ton:_tat_ca', { ton: { 'TD.D01|Đen|': 1 }, luc: Date.now() });
  const response = await onRequestPost({ request: request(body({ dong: [
    { sku: 'TD.D01', mau: 'đen', size: '', sl: 1 }, { sku: 'TD.D01', mau: 'Đen', size: '', sl: 1 }, { sku: 'TD.D01', mau: 'Đen', size: '', sl: 1 },
  ] })), env: { DON_KV: kv } });
  assert.equal(response.status, 400);
});

test('bẫy bot trả thành công giả trước mọi fetch ngoài', async () => {
  let calls = 0; globalThis.fetch = (async () => { calls++; throw new Error('không được gọi'); }) as typeof fetch;
  try {
    const response = await onRequestPost({ request: request(body({ website: 'spam.test' })), env: { PUBLIC_ORDER_ENDPOINT: 'https://sheet.test' } });
    assert.equal(response.status, 200); assert.deepEqual(await response.json(), { ok: true }); assert.equal(calls, 0);
  } finally { globalThis.fetch = fetchGoc; }
});

test('IP bị giới hạn ở yêu cầu thứ sáu trong 10 phút', async () => {
  globalThis.fetch = stubFetch;
  const kv = new MemKV();
  try {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await onRequestPost({ request: request(body()), env: { DON_KV: kv } })).status);
    assert.deepEqual(statuses, [200, 200, 200, 200, 200, 429]);
  } finally { globalThis.fetch = fetchGoc; }
});

test('trả tồn đã lưu không gọi list và tồn không đổi không phát sinh ghi', async () => {
  const values = new Map<string, unknown>([['ton:_tat_ca', { ton: { 'TD.D01|Đen|': 4 }, luc: Date.now() }]]);
  let lists = 0; let puts = 0;
  const kv = { get: async <T>(key: string) => (values.get(key) as T) ?? null, list: async () => { lists++; return { keys: [], list_complete: true }; }, put: async () => { puts++; } };
  const { onRequestGet } = await import('../functions/api/ton-kho.ts');
  const before = globalThis.fetch;
  globalThis.fetch = (async () => Response.json({ data: [{ id: 'variation-1', display_id: 'TD.D01|Đen|MAC-DINH', remain_quantity: 4 }] })) as typeof fetch;
  try {
    await onRequestGet({ request: new Request('https://ll.test/api/ton-kho?lamMoi=1', { headers: { 'X-API-KEY': 'secret' } }), env: { DON_KV: kv, PANCAKE_API_KEY: 'key', PANCAKE_SHOP_ID: 'shop', PANCAKE_WEBHOOK_SECRET: 'secret' } });
  } finally { globalThis.fetch = before; }
  assert.equal(lists, 0); assert.equal(puts, 0);
});
