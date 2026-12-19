import { layDonThucTePancake, type MoiTruongPancake } from '../../lib-server/pancake.ts';
import {
  anDanhDonHangKieu1,
  kiemTraKhongLoDanhTinh,
  type DonThoDauVao,
  type MucDonThucTe,
  type SanPhamTraCuu,
} from '../../src/lib/don-thuc-te.ts';
import duLieuTuyenChon from '../../src/data/don-hang-tuyen-chon.json' with { type: 'json' };

interface KV {
  get<T = unknown>(key: string, type?: 'json'): Promise<T | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface Env extends MoiTruongPancake {
  DON_KV?: KV;
  PANCAKE_WEBHOOK_SECRET?: string;
}

const TTL_DONG_BO_MS = 300_000; // 5 phút
const KEY_CACHE_KV = 'feed:don_thuc_te_kieu1';
const KEY_TUYEN_CHON_KV = 'feed:don_tuyen_chon';

const docJSON = async <T>(kv: KV | undefined, key: string): Promise<T | null> => {
  if (!kv) return null;
  try { return await kv.get<T>(key, 'json'); } catch { return null; }
};

const ghiJSON = async (kv: KV | undefined, key: string, value: unknown, ttlSeconds?: number) => {
  if (!kv) return;
  try { await kv.put(key, JSON.stringify(value), ttlSeconds ? { expirationTtl: ttlSeconds } : undefined); } catch {}
};

function chuanHoaDanhSachTuyenChon(raw: unknown, danhSachSp: SanPhamTraCuu[]): MucDonThucTe[] {
  if (!Array.isArray(raw)) return [];
  const kq: MucDonThucTe[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const muc = anDanhDonHangKieu1({ ...(item as DonThoDauVao), nguon: 'tuyen-chon' }, danhSachSp);
    if (muc && kiemTraKhongLoDanhTinh(muc)) kq.push(muc);
  }
  return kq;
}

function gopKhongTrung(uuTien: MucDonThucTe[], boSung: MucDonThucTe[], gioiHan = 12): MucDonThucTe[] {
  const kq: MucDonThucTe[] = [];
  const daCo = new Set<string>();
  for (const item of [...uuTien, ...boSung]) {
    if (!kiemTraKhongLoDanhTinh(item)) continue;
    const khoa = `${item.id}|${item.hienThiKhach}|${item.sku}`;
    if (daCo.has(khoa)) continue;
    daCo.add(khoa);
    kq.push(item);
    if (kq.length >= gioiHan) break;
  }
  return kq;
}

export const onRequestGet = async ({ request, env }: { request?: Request; env: Env }) => {
  const url = request ? new URL(request.url) : new URL('https://l2lvn.com/api/don-thuc-te');
  const lamMoi = url.searchParams.get('lamMoi') === '1';
  let forceRefresh = false;

  if (lamMoi && env.PANCAKE_WEBHOOK_SECRET) {
    const given = request?.headers.get('X-API-KEY') ?? url.searchParams.get('khoa') ?? '';
    if (given !== env.PANCAKE_WEBHOOK_SECRET) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 401,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    forceRefresh = true;
  }

  const cacheKey = new Request(new URL('/api/don-thuc-te?cache=k1', url.origin));
  if (!lamMoi && typeof caches !== 'undefined') {
    try {
      const cached = await caches.default.match(cacheKey);
      if (cached) return cached;
    } catch {}
  }

  let danhSachSp: SanPhamTraCuu[] = [];
  try {
    const spRes = await fetch(new URL('/du-lieu-sp.json', url.origin));
    if (spRes.ok) {
      const arr = await spRes.json() as any[];
      if (Array.isArray(arr)) {
        danhSachSp = arr.map((p) => ({
          sku: String(p?.sku ?? ''),
          ten: String(p?.ten ?? ''),
          url: String(p?.url ?? '/tim-kiem'),
          giaBan: Number(p?.gia ?? 0),
          anh: Array.isArray(p?.anh) ? p.anh : (p?.anh ? [String(p.anh)] : []),
          bienThe: Array.isArray(p?.bienThe) ? p.bienThe : [],
        }));
      }
    }
  } catch {}

  // 1) Đơn tuyển chọn do chủ shop duyệt trong KV hoặc file JSON tĩnh (luôn lọc lại qua ẩn danh Kiểu 1)
  const kvTuyenChon = await docJSON<DonThoDauVao[]>(env.DON_KV, KEY_TUYEN_CHON_KV);
  const tuyenChonJson = chuanHoaDanhSachTuyenChon((duLieuTuyenChon as any)?.danhSach, danhSachSp);
  const tuyenChonKv = chuanHoaDanhSachTuyenChon(kvTuyenChon, danhSachSp);
  const uuTien = gopKhongTrung(tuyenChonKv, tuyenChonJson, 12);

  // 2) Đơn thật gần đây từ Pancake POS (chỉ đọc từ cache KV 5 phút hoặc làm mới từ Pancake)
  let pancakeList: MucDonThucTe[] = [];
  let nguon: 'tuyen-chon' | 'pancake' | 'ket-hop' = 'tuyen-chon';
  let capNhatLuc = Date.now();

  const cachedKv = !forceRefresh
    ? await docJSON<{ luc?: number; danhSach?: MucDonThucTe[] }>(env.DON_KV, KEY_CACHE_KV)
    : null;

  if (cachedKv?.danhSach && Array.isArray(cachedKv.danhSach) && Date.now() - Number(cachedKv.luc ?? 0) < TTL_DONG_BO_MS) {
    pancakeList = cachedKv.danhSach.filter(kiemTraKhongLoDanhTinh);
    capNhatLuc = Number(cachedKv.luc ?? Date.now());
  } else if (env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID) {
    const kq = await layDonThucTePancake(env, danhSachSp, 12);
    if (kq.ok) {
      pancakeList = kq.danhSach;
      capNhatLuc = Date.now();
      await ghiJSON(env.DON_KV, KEY_CACHE_KV, { luc: capNhatLuc, danhSach: pancakeList }, 600);
    }
  }

  const danhSach = gopKhongTrung(uuTien, pancakeList, 12);
  if (uuTien.length && pancakeList.length) nguon = 'ket-hop';
  else if (pancakeList.length) nguon = 'pancake';

  const body = JSON.stringify({
    ok: true,
    quyTacAnDanh: 'kieu-1',
    nguon,
    capNhatLuc,
    danhSach,
  });

  const response = new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': lamMoi ? 'no-store' : 'public, max-age=300',
      'Cloudflare-CDN-Cache-Control': lamMoi ? 'no-store' : 'public, max-age=300',
    },
  });

  if (!lamMoi && typeof caches !== 'undefined') {
    try { await caches.default.put(cacheKey, response.clone()); } catch {}
  }

  return response;
};
