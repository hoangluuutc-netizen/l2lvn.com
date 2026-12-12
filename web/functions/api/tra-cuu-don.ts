import { json } from '../../lib-server/payos.ts';
interface KV { get<T = unknown>(key: string, type?: 'json'): Promise<T | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> }
interface Env { DON_KV?: KV; PUBLIC_ORDER_ENDPOINT?: string }
const SDT = /^0(3|5|7|8|9)\d{8}$/;
const sdtNorm = (s: string) => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  let body: any;
  try { const s = await request.text(); if (s.length > 8_000) return json({ ok: false, loi: 'Dữ liệu quá lớn.' }, 413); body = JSON.parse(s); }
  catch { return json({ ok: false, loi: 'Dữ liệu tra cứu không hợp lệ.' }, 400); }
  const maDon = String(body?.maDon ?? '').trim().toUpperCase(), sdt = sdtNorm(String(body?.sdt ?? ''));
  if (!/^(LL|2D)\d{6}-\d{3}$/.test(maDon) || !SDT.test(sdt)) return json({ ok: false, loi: 'Mã đơn hoặc số điện thoại chưa đúng định dạng.' }, 400);
  if (env.DON_KV) {
    const ip = request.headers.get('CF-Connecting-IP') || 'khong-ro';
    const key = `tra-cuu:${ip}`;
    const current = Number(await env.DON_KV.get<number>(key, 'json') ?? 0);
    if (current >= 10) return json({ ok: false, loi: 'Anh/chị đã tra cứu nhiều lần. Vui lòng thử lại sau 10 phút.' }, 429);
    await env.DON_KV.put(key, JSON.stringify(current + 1), { expirationTtl: 600 });
    const cached = await env.DON_KV.get<any>(`trangthai:${maDon}`, 'json');
    if (cached && cached.sdtCuoi === sdt.slice(-4)) return json({ ok: true, don: { maDon, trangThai: cached.trangThai, thoiGian: cached.thoiGian, thanhToan: 'Đang cập nhật', tamTinh: '—', phiShip: '—', sanPham: '—' } });
  }
  if (!env.PUBLIC_ORDER_ENDPOINT) return json({ ok: false, loi: 'Chưa tìm thấy thông tin. Anh/chị nhắn Zalo hoặc gọi 035.345.8838 để LUXURY AND LIFESTYLE hỗ trợ.' });
  try {
    const r = await fetch(env.PUBLIC_ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ thaoTac: 'traCuuDon', maDon, sdt }) });
    const result = await r.json().catch(() => null) as any;
    if (!r.ok || !result) return json({ ok: false, loi: 'Chưa tra cứu được lúc này. Anh/chị thử lại sau.' }, 502);
    return json(result);
  } catch { return json({ ok: false, loi: 'Không kết nối được lúc này. Anh/chị thử lại sau.' }, 502); }
};
