import { layDonThucTePancake, type MoiTruongPancake } from '../../lib-server/pancake.ts';
import {
  layThongKeFanpageMeta,
  layTuongTacBaiVietMeta,
  layTuongTacPancakePages,
  type MoiTruongFanpage,
  type ThongKeBaiVietMeta,
} from '../../lib-server/facebook-feed.ts';
import { demSoNguoiDaMuaPancake, taoThongKeFeed } from '../../lib-server/thong-ke-feed.ts';
import {
  anDanhDonHangKieu1,
  anDanhNguoiTheoDoiFbKieu1,
  kiemTraFanpageKhongLoDanhTinh,
  kiemTraKhongLoDanhTinh,
  tronXenKeDonVaFanpage,
  type DonThoDauVao,
  type FanPageThoDauVao,
  type MucDonThucTe,
  type MucFanpageThucTe,
  type SanPhamTraCuu,
  type ThongKeFanpage,
} from '../../src/lib/don-thuc-te.ts';
import duLieuTuyenChon from '../../src/data/don-hang-tuyen-chon.json';
import duLieuFbTuyenChon from '../../src/data/nguoi-theo-doi-fb.json';

interface KV {
  get<T = unknown>(key: string, type?: 'json'): Promise<T | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

interface Env extends MoiTruongPancake, MoiTruongFanpage {
  DON_KV?: KV;
  PANCAKE_WEBHOOK_SECRET?: string;
}

const TTL_DONG_BO_MS = 300_000; // 5 phút cho đơn Pancake POS
const TTL_FB_MS = 900_000; // 15 phút cho thống kê & tương tác Fanpage
const TTL_TONG_MUA_MS = 1_800_000; // 30 phút cho bộ đếm tổng người đã mua
const KEY_CACHE_KV = 'feed:don_thuc_te_k1_v2';
const KEY_TUYEN_CHON_KV = 'feed:don_tuyen_chon';
const KEY_FB_CACHE_KV = 'feed:fb_tuong_tac_k1_v2';
const KEY_FB_TUYEN_CHON_KV = 'feed:fb_tuyen_chon';
const KEY_FB_THONG_KE_KV = 'feed:fb_thong_ke_v2';
const KEY_TONG_MUA_KV = 'feed:tong_nguoi_mua_v1';

interface CacheFbThongKe {
  luc?: number;
  thongKe?: ThongKeFanpage | null;
  thongKeBaiViet?: ThongKeBaiVietMeta | null;
}

const docJSON = async <T>(kv: KV | undefined, key: string): Promise<T | null> => {
  if (!kv) return null;
  try { return await kv.get<T>(key, 'json'); } catch { return null; }
};

const ghiJSON = async (kv: KV | undefined, key: string, value: unknown, ttlSeconds?: number) => {
  if (!kv) return;
  try { await kv.put(key, JSON.stringify(value), ttlSeconds ? { expirationTtl: ttlSeconds } : undefined); } catch {}
};

function chuanHoaMangAnh(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => String(x ?? '').trim()).filter((s) => s.length > 1 && s.startsWith('/'));
  }
  if (typeof raw === 'string') {
    const s = raw.trim();
    return s.length > 1 && s.startsWith('/') ? [s] : [];
  }
  return [];
}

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

function chuanHoaDanhSachFb(raw: unknown): MucFanpageThucTe[] {
  if (!Array.isArray(raw)) return [];
  const kq: MucFanpageThucTe[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const muc = anDanhNguoiTheoDoiFbKieu1({ ...(item as FanPageThoDauVao), nguon: 'fb-tuyen-chon' });
    if (muc && kiemTraFanpageKhongLoDanhTinh(muc)) kq.push(muc);
  }
  return kq;
}

function gopDonKhongTrung(uuTien: MucDonThucTe[], boSung: MucDonThucTe[], gioiHan = 12): MucDonThucTe[] {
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

function gopFbKhongTrung(danhSachs: MucFanpageThucTe[][], gioiHan = 12): MucFanpageThucTe[] {
  const kq: MucFanpageThucTe[] = [];
  const daCo = new Set<string>();
  for (const ds of danhSachs) {
    for (const item of ds) {
      if (!kiemTraFanpageKhongLoDanhTinh(item)) continue;
      const khoa = `${item.hienThiKhach}|${item.hanhDong}`;
      if (daCo.has(khoa)) continue;
      daCo.add(khoa);
      kq.push(item);
      if (kq.length >= gioiHan) return kq;
    }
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

  const cacheKey = new Request(new URL('/api/don-thuc-te?cache=k1-v3', url.origin));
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
          anh: chuanHoaMangAnh(p?.anh),
          bienThe: Array.isArray(p?.bienThe)
            ? p.bienThe.map((b: any) => ({
                mau: String(b?.mau ?? ''),
                anh: chuanHoaMangAnh(b?.anh),
              }))
            : [],
        }));
      }
    }
  } catch {}

  // 1) Đơn hàng thật: tuyển chọn (KV/JSON) + Pancake POS live (ẩn danh Kiểu 1, không trả thời gian)
  const kvTuyenChon = await docJSON<DonThoDauVao[]>(env.DON_KV, KEY_TUYEN_CHON_KV);
  const tuyenChonJson = chuanHoaDanhSachTuyenChon((duLieuTuyenChon as any)?.danhSach, danhSachSp);
  const tuyenChonKv = chuanHoaDanhSachTuyenChon(kvTuyenChon, danhSachSp);
  const uuTienDon = gopDonKhongTrung(tuyenChonKv, tuyenChonJson, 12);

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

  const danhSach = gopDonKhongTrung(uuTienDon, pancakeList, 12);
  if (uuTienDon.length && pancakeList.length) nguon = 'ket-hop';
  else if (pancakeList.length) nguon = 'pancake';

  // 2) Tương tác Fanpage thật: tuyển chọn (KV/JSON) + Meta Graph (like/comment) + Pancake Pages (comment/share/like/follow)
  const kvFbTuyenChon = await docJSON<FanPageThoDauVao[]>(env.DON_KV, KEY_FB_TUYEN_CHON_KV);
  const fbJson = chuanHoaDanhSachFb((duLieuFbTuyenChon as any)?.danhSach);
  const fbKv = chuanHoaDanhSachFb(kvFbTuyenChon);

  let fbLiveList: MucFanpageThucTe[] = [];
  let thongKeFanpage: ThongKeFanpage | null = null;
  let thongKeBaiViet: ThongKeBaiVietMeta | null = null;

  const cachedFbKv = !forceRefresh
    ? await docJSON<{ luc?: number; danhSach?: MucFanpageThucTe[] }>(env.DON_KV, KEY_FB_CACHE_KV)
    : null;
  const cachedThongKe = !forceRefresh
    ? await docJSON<CacheFbThongKe>(env.DON_KV, KEY_FB_THONG_KE_KV)
    : null;

  const fbCacheConHan = Boolean(cachedFbKv && Date.now() - Number(cachedFbKv.luc ?? 0) < TTL_FB_MS);
  const tkCacheConHan = Boolean(cachedThongKe && Date.now() - Number(cachedThongKe.luc ?? 0) < TTL_FB_MS);

  if (fbCacheConHan && tkCacheConHan) {
    fbLiveList = Array.isArray(cachedFbKv?.danhSach)
      ? cachedFbKv.danhSach.filter(kiemTraFanpageKhongLoDanhTinh)
      : [];
    thongKeFanpage = cachedThongKe?.thongKe ?? null;
    thongKeBaiViet = cachedThongKe?.thongKeBaiViet ?? null;
  } else {
    const metaList: MucFanpageThucTe[] = [];
    const pancakePagesList: MucFanpageThucTe[] = [];
    const coMeta = Boolean(env.FB_PAGE_ID && env.FB_PAGE_ACCESS_TOKEN);
    const coPages = Boolean(env.PANCAKE_PAGE_ID && env.PANCAKE_PAGE_ACCESS_TOKEN);
    let metaTkOk = false;
    let metaBaiVietOk = false;
    let pagesOk = false;
    let tenTrang: string | undefined;

    if (coMeta) {
      const kqTk = await layThongKeFanpageMeta(env);
      if (kqTk.ok) {
        metaTkOk = true;
        thongKeFanpage = kqTk.thongKe;
        tenTrang = kqTk.tenTrang;
      } else if (cachedThongKe?.thongKe) {
        thongKeFanpage = cachedThongKe.thongKe;
      }

      const kqBaiViet = await layTuongTacBaiVietMeta(env, 12, tenTrang);
      if (kqBaiViet.ok) {
        metaBaiVietOk = true;
        metaList.push(...kqBaiViet.danhSach);
        thongKeBaiViet = kqBaiViet.thongKeBaiViet;
      } else if (cachedThongKe?.thongKeBaiViet) {
        thongKeBaiViet = cachedThongKe.thongKeBaiViet;
      }
    }

    if (coPages) {
      const kqPages = await layTuongTacPancakePages(env, 8);
      if (kqPages.ok) {
        pagesOk = true;
        pancakePagesList.push(...kqPages.danhSach);
      }
    }

    const listUpstreamsCoCauHinh = (coMeta ? 1 : 0) + (coPages ? 1 : 0);
    const listUpstreamsThanhCong = (metaBaiVietOk ? 1 : 0) + (pagesOk ? 1 : 0);
    const listUpstreamOk = listUpstreamsThanhCong > 0;
    const listTatCaOk = listUpstreamsCoCauHinh > 0 && listUpstreamsThanhCong === listUpstreamsCoCauHinh;

    fbLiveList = gopFbKhongTrung([metaList, pancakePagesList], 12);
    if ((!listUpstreamOk || (!fbLiveList.length && !listTatCaOk)) && Array.isArray(cachedFbKv?.danhSach)) {
      fbLiveList = cachedFbKv.danhSach.filter(kiemTraFanpageKhongLoDanhTinh);
    }

    const lucNow = Date.now();
    // Chỉ ghi KV khi upstream thành công; fallback giữ nguyên luc cũ để không kéo dài TTL dữ liệu cũ/lỗi.
    if (listUpstreamOk) {
      await ghiJSON(env.DON_KV, KEY_FB_CACHE_KV, {
        luc: listTatCaOk ? lucNow : Number(cachedFbKv?.luc ?? 0),
        danhSach: fbLiveList,
      }, 3600);
    }
    if (coMeta && (metaTkOk || metaBaiVietOk)) {
      await ghiJSON(env.DON_KV, KEY_FB_THONG_KE_KV, {
        luc: (metaTkOk && metaBaiVietOk) ? lucNow : Number(cachedThongKe?.luc ?? 0),
        thongKe: thongKeFanpage,
        thongKeBaiViet,
      }, 3600);
    }
  }

  const danhSachFanpage = gopFbKhongTrung([fbKv, fbJson, fbLiveList], 12);

  // 3) Bộ đếm tổng: soNguoiDaMua (Pancake POS, cache 30 phút) + soLuotThich + soBinhLuan + soChiaSe
  let soNguoiDaMua = danhSach.length;
  const cachedTongMua = await docJSON<{ luc?: number; soNguoiDaMua?: number }>(env.DON_KV, KEY_TONG_MUA_KV);
  const tongMuaConHan = !forceRefresh
    && cachedTongMua != null
    && Number.isFinite(Number(cachedTongMua.soNguoiDaMua))
    && Date.now() - Number(cachedTongMua.luc ?? 0) < TTL_TONG_MUA_MS;

  if (tongMuaConHan) {
    soNguoiDaMua = Math.max(0, Math.floor(Number(cachedTongMua!.soNguoiDaMua)));
  } else if (env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID) {
    const kqDem = await demSoNguoiDaMuaPancake(env, 20);
    if (kqDem.ok) {
      soNguoiDaMua = kqDem.soNguoiDaMua;
      await ghiJSON(env.DON_KV, KEY_TONG_MUA_KV, { luc: Date.now(), soNguoiDaMua }, 86_400);
    } else if (cachedTongMua != null && Number.isFinite(Number(cachedTongMua.soNguoiDaMua))) {
      soNguoiDaMua = Math.max(0, Math.floor(Number(cachedTongMua.soNguoiDaMua)));
    }
  }

  const soLuotThich = (thongKeFanpage?.soThich ?? 0) + (thongKeBaiViet?.soReactionBaiViet ?? 0);
  const soBinhLuan = thongKeBaiViet?.soBinhLuan ?? 0;
  const soChiaSe = thongKeBaiViet?.soChiaSe ?? 0;
  const thongKe = taoThongKeFeed({
    daMua: soNguoiDaMua,
    thich: soLuotThich,
    binhLuan: soBinhLuan,
    chiaSe: soChiaSe,
  });

  const feedHopNhat = tronXenKeDonVaFanpage(danhSach, danhSachFanpage, 15);

  const body = JSON.stringify({
    ok: true,
    quyTacAnDanh: 'kieu-1',
    nguon,
    capNhatLuc,
    thongKe,
    thongKeFanpage,
    danhSach,
    danhSachFanpage,
    feedHopNhat,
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
