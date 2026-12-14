import { layTonKhoPancake } from '../../lib-server/pancake.ts';

interface KV { get<T = unknown>(key: string, type?: 'json'): Promise<T | null>; put(key: string, value: string): Promise<void>; list(options?: { prefix?: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }> }
interface Env { DON_KV?: KV; PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string; PANCAKE_WEBHOOK_SECRET?: string }
const TTL_DONG_BO_MS = 60_000;
const TTL_CACHE_MS = 60_000;
const docJSON = async <T>(kv: KV, key: string): Promise<T | null> => { try { return await kv.get<T>(key, 'json'); } catch { console.warn('DON_KV get thất bại'); return null; } };
const ghiJSON = async (kv: KV, key: string, value: unknown) => { try { await kv.put(key, JSON.stringify(value)); return true; } catch { console.warn('DON_KV put thất bại'); return false; } };

export const onRequestGet = async ({ request, env }: { request?: Request; env: Env }) => {
  const url = request ? new URL(request.url) : new URL('https://ll.test/api/ton-kho');
  const lamMoi = url.searchParams.get('lamMoi') === '1';
  let forceRefresh = false;
  if (lamMoi && env.PANCAKE_WEBHOOK_SECRET) {
    const given = request?.headers.get('X-API-KEY') ?? url.searchParams.get('khoa') ?? '';
    if (given !== env.PANCAKE_WEBHOOK_SECRET) return new Response(JSON.stringify({ ok: false }), { status: 401, headers: { 'Content-Type': 'application/json' } });
    forceRefresh = true;
  }
  const cacheKey = new Request(new URL('/api/ton-kho?cache=1', url.origin));
  if (!lamMoi && typeof caches !== 'undefined') {
    try { const cached = await caches.default.match(cacheKey); if (cached) return cached; } catch { /* Cache API không khả dụng trong môi trường kiểm thử */ }
  }
  let ton: Record<string, number> = {};
  let dongBoLuc = 0;
  let grouped: { ton?: Record<string, number>; luc?: number } | null = null;
  if (env.DON_KV) {
    grouped = await docJSON<{ ton?: Record<string, number>; luc?: number }>(env.DON_KV, 'ton:_tat_ca');
    if (grouped?.ton && typeof grouped.ton === 'object') ton = { ...grouped.ton };
    else {
      try {
        let cursor: string | undefined;
        do {
          const page = await env.DON_KV.list({ prefix: 'ton:', cursor });
          for (const { name } of page.keys) {
            if (name === 'ton:_tat_ca') continue;
            const qty = await docJSON<number>(env.DON_KV, name);
            if (typeof qty === 'number' && Number.isInteger(qty)) ton[name.slice(4)] = Math.max(0, qty);
          }
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);
      } catch { console.warn('DON_KV list thất bại'); }
    }
    dongBoLuc = Number(await docJSON<number>(env.DON_KV, '_ton_dong_bo_luc') ?? grouped?.luc ?? 0);
  }
  const coPancake = Boolean(env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID);
  const canLayMoi = coPancake && (forceRefresh || Object.keys(ton).length === 0 || Date.now() - dongBoLuc > TTL_DONG_BO_MS);
  let nguon: 'pancake' | 'kv' = 'kv';
  if (canLayMoi) {
    const kq = await layTonKhoPancake(env);
    if (kq.ok) {
      nguon = 'pancake';
      const changed = JSON.stringify(Object.fromEntries(Object.entries(ton).sort())) !== JSON.stringify(Object.fromEntries(Object.entries(kq.ton).sort()));
      ton = kq.ton;
      if (env.DON_KV) {
        const last = Number(await docJSON<number>(env.DON_KV, '_ton_dong_bo_luc') ?? grouped?.luc ?? 0);
        if (changed || Date.now() - last > 600_000) await ghiJSON(env.DON_KV, 'ton:_tat_ca', { ton, luc: Date.now() });
        if (changed || Date.now() - last > TTL_DONG_BO_MS) await ghiJSON(env.DON_KV, '_ton_dong_bo_luc', Date.now());
      }
    }
  }
  const response = new Response(JSON.stringify({ ok: true, nguon, ton }), {
    status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': lamMoi ? 'no-store' : 'public, max-age=60', 'Cloudflare-CDN-Cache-Control': lamMoi ? 'no-store' : 'public, max-age=60' },
  });
  if (!lamMoi && typeof caches !== 'undefined') { try { await caches.default.put(cacheKey, response.clone()); } catch { /* Cache API không khả dụng trong môi trường kiểm thử */ } }
  return response;
};
