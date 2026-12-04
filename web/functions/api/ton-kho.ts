import { json } from '../../lib-server/payos.ts';
interface KV { list(options?: { prefix?: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }>; get<T = unknown>(key: string, type?: 'json'): Promise<T | null> }
interface Env { DON_KV?: KV }
export const onRequestGet = async ({ env }: { env: Env }) => {
  const ton: Record<string, number> = {};
  if (env.DON_KV) {
    let cursor: string | undefined;
    do {
      const page = await env.DON_KV.list({ prefix: 'ton:', cursor });
      const vals = await Promise.all(page.keys.map(async ({ name }) => [name.slice(4), await env.DON_KV!.get<number>(name, 'json')] as const));
      for (const [key, qty] of vals) if (typeof qty === 'number' && Number.isInteger(qty)) ton[key] = Math.max(0, qty);
      cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
  }
  return new Response(JSON.stringify({ ok: true, ton }), { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=60' } });
};
