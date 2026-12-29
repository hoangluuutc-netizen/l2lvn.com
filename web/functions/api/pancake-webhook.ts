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

/** Chỉ nhận số thật (hoặc chuỗi số); null, chuỗi rỗng, kiểu khác là "không rõ", không phải 0. */
const docSo = (x: unknown): number | null => {
  const n = typeof x === 'number' ? x : typeof x === 'string' && x.trim() ? Number(x) : NaN;
  return Number.isFinite(n) ? n : null;
};
interface SoTon { so: number; sau: number }
/** Số đọc được của một biến thể tại một cấp: tổng, số dự phòng, danh sách kho đầy đủ, dòng kho rời. */
interface CumTon { tong?: SoTon; duPhong?: SoTon; dsKho: Map<number, Map<string, number>>; khoRoi: Map<string, number> }
interface Goc { khoa: string; cap: number }

const congKho = (kho: Map<string, number>) => [...kho.values()].reduce((n, so) => n + so, 0);
const tonCuaCum = ({ tong, duPhong, dsKho, khoRoi }: CumTon): number | undefined => {
  if (tong) return tong.so;
  if (dsKho.size) return congKho(dsKho.get(Math.min(...dsKho.keys()))!);
  return khoRoi.size ? congKho(khoRoi) : duPhong?.so;
};
// Duyệt khóa theo thứ tự cố định để kết quả không phụ thuộc thứ tự khóa trong JSON.
const hangKhoa = (ten: string) => (ten === 'variations_warehouses' ? 2 : ten === 'variation' ? 1 : 0);
const khoaCoDinh = (node: object) => Object.keys(node).sort((x, y) => hangKhoa(x) - hangKhoa(y) || (x < y ? -1 : 1));

/**
 * Đọc tồn từng biến thể từ payload webhook, cùng thứ tự ưu tiên với `docTonBienThe` (lib-server/pancake.ts):
 * remain_quantity cấp biến thể → cộng các kho → available/actual_remain_quantity cấp biến thể.
 * Biến thể lặp lại ở nhiều cấp: chỉ dùng cấp gần gốc nhất có số thật, không trộn các cấp.
 * Biến thể không có số thật nào thì không có trong kết quả, để giữ tồn cũ.
 */
function docTonTuWebhook(data: unknown): Record<string, number> {
  const gom = new Map<string, Map<number, CumTon>>();
  const chon = (cu: SoTon | undefined, moi: SoTon) => (cu && cu.sau < moi.sau ? cu : moi);
  const ghiSo = (node: any, goc: Goc, laDongKho: boolean, sau: number, viTri: number) => {
    const remain = docSo(node.remain_quantity);
    const doc = remain ?? docSo(node.available_quantity) ?? docSo(node.actual_remain_quantity);
    if (doc === null || !Number.isInteger(doc)) return;
    const so = Math.max(0, doc);
    const theoCap = gom.get(goc.khoa) ?? new Map<number, CumTon>();
    gom.set(goc.khoa, theoCap);
    const cum: CumTon = theoCap.get(goc.cap) ?? { dsKho: new Map(), khoRoi: new Map() };
    theoCap.set(goc.cap, cum);
    const maKho = String(node.warehouse_id ?? '').trim();
    if (laDongKho) {
      const ds = cum.dsKho.get(sau) ?? new Map<string, number>();
      cum.dsKho.set(sau, ds.set(maKho || `#${viTri}`, so));
    } else if (maKho && !node.variations_warehouses?.length) cum.khoRoi.set(maKho, so);
    else if (remain !== null) cum.tong = chon(cum.tong, { so, sau });
    else cum.duPhong = chon(cum.duPhong, { so, sau });
  };
  const duyet = (node: any, cha: Goc | null, laDongKho: boolean, sau: number, viTri = 0): void => {
    if (Array.isArray(node)) { node.forEach((con, i) => duyet(con, cha, laDongKho, sau, i)); return; }
    if (!node || typeof node !== 'object') return;
    const cacMa = [node.display_id, node.custom_id, node.variation?.display_id, node.variation?.custom_id]
      .map((c) => String(c ?? '').trim()).filter(Boolean);
    const v = cacMa.map((c) => skuTuMaBienThe(c)).find(Boolean);
    const khoa = v && `${v.sku}|${v.mau}|${v.size}`;
    // Nút có mã lạ không được ghi tồn vào sản phẩm cha; riêng dòng kho có mã của kho vẫn thuộc biến thể cha.
    const goc = khoa ? (cha?.khoa === khoa ? cha : { khoa, cap: sau }) : !cacMa.length || laDongKho ? cha : null;
    if (goc) ghiSo(node, goc, laDongKho, sau, viTri);
    for (const ten of khoaCoDinh(node)) {
      // Chỉ dòng kho và `variation` thuộc về biến thể của nút này; nút khác (ví dụ `product`) phải có mã riêng.
      duyet(node[ten], hangKhoa(ten) ? goc : null, ten === 'variations_warehouses', sau + 1);
    }
  };
  duyet(data, null, false, 0);
  const updates: Record<string, number> = {};
  for (const [khoa, theoCap] of gom) updates[khoa] = tonCuaCum(theoCap.get(Math.min(...theoCap.keys()))!)!;
  return updates;
}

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
    const updates = docTonTuWebhook(data);
    if (Object.keys(updates).length) {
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
