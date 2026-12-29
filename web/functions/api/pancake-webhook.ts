import { json } from '../../lib-server/payos.ts';
import { phanTichMaBienThePancake } from '../../src/lib/ma-pancake.ts';
interface KV { get<T = unknown>(key: string, type?: 'json'): Promise<T | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>; list(options?: { prefix?: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }> }
interface Env {
  DON_KV?: KV;
  PANCAKE_WEBHOOK_SECRET?: string;
  PUBLIC_ORDER_ENDPOINT?: string;
  APPS_SCRIPT_SECRET?: string;
}
const trangThai = new Map<number, string>([
  [0, 'Mới'], [17, 'Chờ xác nhận'], [11, 'Đang bổ sung hàng'], [12, 'Chờ in'], [13, 'Đã in'], [20, 'Đã mua hàng'],
  [1, 'Đã xác nhận'], [8, 'Đang đóng gói'], [9, 'Chờ lấy hàng'], [2, 'Đang giao hàng'], [3, 'Đã nhận hàng'],
  [16, 'Đã thu tiền'], [4, 'Đang hoàn hàng'], [15, 'Hoàn hàng một phần'], [5, 'Đã hoàn hàng'], [6, 'Đã hủy'], [7, 'Đã xóa gần đây'],
]);
const bangNhau = (a: string, b: string) => {
  const aa = new TextEncoder().encode(a), bb = new TextEncoder().encode(b);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < Math.max(aa.length, bb.length); i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
};
const objects = (x: any): any[] => Array.isArray(x) ? x.flatMap(objects) : x && typeof x === 'object' ? [x, ...Object.values(x).flatMap(objects)] : [];
export const skuTuMaBienThe = (custom: string) => {
  const parsed = phanTichMaBienThePancake(custom);
  return parsed ? { sku: parsed.sku, mau: parsed.mau, size: parsed.size } : null;
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const secret = env.PANCAKE_WEBHOOK_SECRET;
  const given = new URL(request.url).searchParams.get('khoa') ?? request.headers.get('X-API-KEY') ?? '';
  if (!secret || !bangNhau(secret, given)) return json({ ok: false }, 401);
  const size = Number(request.headers.get('content-length') || 0);
  if (size > 128_000) return json({ ok: false, loi: 'Payload quá lớn' }, 413);
  let payload: any;
  try { const raw = await request.text(); if (raw.length > 128_000) return json({ ok: false, loi: 'Payload quá lớn' }, 413); payload = JSON.parse(raw); }
  catch { return json({ ok: false, loi: 'JSON không hợp lệ' }, 400); }
  if (!env.DON_KV) return json({ ok: true, boQua: 'Chưa gắn DON_KV' });
  const type = String(payload?.type ?? payload?.event ?? '');
  const data = payload?.data ?? payload;
  if (type === 'orders' || (!type && objects(data).some((o) => o?.custom_id && o?.status !== undefined))) {
    const order = objects(data).find((o) => o?.custom_id && o?.status !== undefined) ?? data;
    const maDon = String(order?.custom_id ?? '').trim().toUpperCase();
    const ma = Number(order?.status);
    if (/^(LL|2D)\d{6}-\d{3}$/.test(maDon) && trangThai.has(ma)) {
      const phone = String(order?.bill_phone_number ?? order?.shipping_address?.phone_number ?? '').replace(/\D/g, '');
      const tenTrangThai = trangThai.get(ma)!;
      const capNhatLuc = String(order?.updated_at ?? new Date().toISOString());
      await env.DON_KV.put(`trangthai:${maDon}`, JSON.stringify({ maDon, sdtCuoi: phone.slice(-4), trangThai: tenTrangThai, thoiGian: capNhatLuc }));
      if (env.PUBLIC_ORDER_ENDPOINT && env.APPS_SCRIPT_SECRET) {
        try {
          const response = await fetch(env.PUBLIC_ORDER_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({
              thaoTac: 'capNhatTrangThaiPancake',
              biMat: env.APPS_SCRIPT_SECRET,
              maDon,
              maPancake: order?.id == null ? undefined : String(order.id),
              maTrangThai: ma,
              trangThai: tenTrangThai,
              capNhatLuc,
            }),
          });
          if (!response.ok) console.warn('Pancake webhook: Apps Script trả lỗi');
        } catch {
          console.warn('Pancake webhook: không gọi được Apps Script');
        }
      }
      return json({ ok: true });
    }
  }
  if (type === 'variations_warehouses' || (!type && data)) {
    let coCapNhat = false;
    const updates: Record<string, number> = {};
    const scan = async (node: any, inheritedCustom = ''): Promise<void> => {
      if (Array.isArray(node)) { for (const child of node) await scan(child, inheritedCustom); return; }
      if (!node || typeof node !== 'object') return;
      const candidates = [node.display_id, node.custom_id, node.variation?.display_id, node.variation?.custom_id];
      let custom = '';
      let v: ReturnType<typeof skuTuMaBienThe> = null;
      for (const c of candidates) {
        const s = String(c ?? '').trim();
        if (!s) continue;
        if (!custom) custom = s;
        const hit = skuTuMaBienThe(s);
        if (hit) { custom = s; v = hit; break; }
      }
      // Chỉ mượn mã của cấp cha khi nút không có mã riêng; nút có mã lạ không được ghi tồn vào sản phẩm cha.
      if (!custom) { custom = inheritedCustom; v = skuTuMaBienThe(custom); }
      const qty = Number(node.remain_quantity ?? node.available_quantity ?? node.actual_remain_quantity);
      if (v && Number.isInteger(qty)) {
        updates[`${v.sku}|${v.mau}|${v.size}`] = Math.max(0, qty);
        coCapNhat = true;
      }
      for (const child of Object.values(node)) await scan(child, custom);
    };
    await scan(data);
    if (coCapNhat) {
      let stock: Record<string, number> = {};
      try {
        const grouped = await env.DON_KV.get<{ ton?: Record<string, number> }>('ton:_tat_ca', 'json');
        if (grouped?.ton) stock = { ...grouped.ton };
        else {
          let cursor: string | undefined;
          do {
            const page = await env.DON_KV.list({ prefix: 'ton:', cursor });
            for (const { name } of page.keys) {
              if (name === 'ton:_tat_ca') continue;
              const old = await env.DON_KV.get<number>(name, 'json');
              if (typeof old === 'number' && Number.isInteger(old)) stock[name.slice(4)] = old;
            }
            cursor = page.list_complete ? undefined : page.cursor;
          } while (cursor);
        }
      } catch { console.warn('Pancake webhook: không đọc được tồn kho trong DON_KV'); }
      let changed = false;
      for (const [key, qty] of Object.entries(updates)) if (stock[key] !== qty) { stock[key] = qty; changed = true; }
      if (changed) {
        try {
          await env.DON_KV.put('ton:_tat_ca', JSON.stringify({ ton: stock, luc: Date.now() }));
          await env.DON_KV.put('_ton_dong_bo_luc', JSON.stringify(Date.now()));
        } catch { console.warn('Pancake webhook: không ghi được tồn kho trong DON_KV'); }
      }
    }
    return json({ ok: true });
  }
  console.info('Pancake webhook: bỏ qua loại sự kiện không hỗ trợ');
  return json({ ok: true, boQua: true });
};
