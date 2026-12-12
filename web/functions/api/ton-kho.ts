import { layTonKhoPancake } from '../../lib-server/pancake.ts';

interface KV {
  list(options?: { prefix?: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>;
  get<T = unknown>(key: string, type?: 'json'): Promise<T | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}
interface Env { DON_KV?: KV; PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string }

const TTL_DONG_BO_MS = 60_000; // Đồng bộ tự động tối đa mỗi 60 giây từ Pancake POS (nguồn gốc tồn kho)

export const onRequestGet = async ({ request, env }: { request?: Request; env: Env }) => {
  const lamMoi = request ? new URL(request.url).searchParams.get('lamMoi') === '1' : false;
  const ton: Record<string, number> = {};
  let dongBoLuc = 0;

  if (env.DON_KV) {
    dongBoLuc = Number(await env.DON_KV.get<number>('_ton_dong_bo_luc', 'json') ?? 0);
    let cursor: string | undefined;
    do {
      const page = await env.DON_KV.list({ prefix: 'ton:', cursor });
      const vals = await Promise.all(page.keys.map(async ({ name }) => [name.slice(4), await env.DON_KV!.get<number>(name, 'json')] as const));
      for (const [key, qty] of vals) if (typeof qty === 'number' && Number.isInteger(qty)) ton[key] = Math.max(0, qty);
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
  }

  const coPancake = Boolean(env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID);
  const canLayMoi = coPancake && (lamMoi || Object.keys(ton).length === 0 || Date.now() - dongBoLuc > TTL_DONG_BO_MS);
  let nguon: 'pancake' | 'kv' = 'kv';

  if (canLayMoi) {
    const kq = await layTonKhoPancake(env);
    if (kq.ok) {
      nguon = 'pancake';
      Object.assign(ton, kq.ton);
      if (env.DON_KV) {
        await Promise.all([
          ...Object.entries(kq.ton).map(([k, q]) => env.DON_KV!.put(`ton:${k}`, JSON.stringify(q))),
          env.DON_KV.put('_ton_dong_bo_luc', JSON.stringify(Date.now())),
        ]);
      }
    }
  }

  return new Response(JSON.stringify({ ok: true, nguon, ton }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': lamMoi ? 'no-store' : 'public, max-age=60' },
  });
};
