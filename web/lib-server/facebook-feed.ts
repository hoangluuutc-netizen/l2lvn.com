// Lớp đọc dữ liệu cộng đồng Fanpage chính thống (chỉ chạy phía máy chủ Cloudflare Functions):
// 1) Meta Graph API: lấy tổng lượt thích (fan_count) và tổng người theo dõi (followers_count) thực tế.
// 2) Pancake Pages Public API: lấy khách thật đã tương tác trên Fanpage (có thể lọc theo thẻ PANCAKE_PAGE_TAG),
//    ẩn danh ngay lập tức theo Kiểu 1 và KHÔNG giữ bất kỳ mốc thời gian, SĐT, nội dung tin nhắn hay link cá nhân nào.
import {
  anDanhNguoiTheoDoiFbKieu1,
  kiemTraFanpageKhongLoDanhTinh,
  type MucFanpageThucTe,
  type ThongKeFanpage,
} from '../src/lib/don-thuc-te.ts';

export interface MoiTruongFanpage {
  FB_PAGE_ID?: string;
  FB_PAGE_ACCESS_TOKEN?: string;
  PANCAKE_PAGE_ID?: string;
  PANCAKE_PAGE_ACCESS_TOKEN?: string;
  PANCAKE_PAGE_TAG?: string;
  PANCAKE_PAGE_ACTION?: string; // 'like' hoặc 'follow' (mặc định 'follow' = Đã theo dõi trang L&L)
}

const META_GRAPH_API = 'https://graph.facebook.com/v22.0';
const PANCAKE_PAGES_API = 'https://pages.fm/api/public_api/v1';

/** Lấy tổng số lượt thích và người theo dõi thực tế từ Meta Graph API. */
export async function layThongKeFanpageMeta(
  env: MoiTruongFanpage,
): Promise<{ ok: true; thongKe: ThongKeFanpage } | { ok: false }> {
  if (!env.FB_PAGE_ID || !env.FB_PAGE_ACCESS_TOKEN) return { ok: false };
  try {
    const url = new URL(`${META_GRAPH_API}/${encodeURIComponent(env.FB_PAGE_ID)}`);
    url.searchParams.set('fields', 'fan_count,followers_count');
    url.searchParams.set('access_token', env.FB_PAGE_ACCESS_TOKEN);
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    const kq = await r.json().catch(() => null) as any;
    if (!r.ok || !kq || typeof kq !== 'object' || kq.error) return { ok: false };
    const soThich = Number.isFinite(Number(kq.fan_count)) ? Math.max(0, Math.floor(Number(kq.fan_count))) : 0;
    const soTheoDoi = Number.isFinite(Number(kq.followers_count)) ? Math.max(0, Math.floor(Number(kq.followers_count))) : soThich;
    if (soThich === 0 && soTheoDoi === 0) return { ok: false };
    return { ok: true, thongKe: { soThich, soTheoDoi } };
  } catch {
    return { ok: false };
  }
}

/**
 * Đọc khách thật tương tác trên Fanpage từ Pancake Pages API và ẩn danh ngay Kiểu 1 (không kèm thời gian).
 * Hỗ trợ lọc theo nhãn PANCAKE_PAGE_TAG (ví dụ "DaTheoDoi" hoặc "DaThichTrang") để chỉ lấy danh sách đã duyệt.
 */
export async function layTuongTacPancakePages(
  env: MoiTruongFanpage,
  gioiHan = 8,
): Promise<{ ok: true; danhSach: MucFanpageThucTe[] } | { ok: false }> {
  if (!env.PANCAKE_PAGE_ID || !env.PANCAKE_PAGE_ACCESS_TOKEN) return { ok: false };
  try {
    const url = new URL(`${PANCAKE_PAGES_API}/pages/${encodeURIComponent(env.PANCAKE_PAGE_ID)}/conversations`);
    url.searchParams.set('page_access_token', env.PANCAKE_PAGE_ACCESS_TOKEN);
    url.searchParams.set('page_size', '30');
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    const kq = await r.json().catch(() => null) as any;
    const dsTho = Array.isArray(kq?.conversations)
      ? kq.conversations
      : Array.isArray(kq?.data)
        ? kq.data
        : null;
    if (!r.ok || !dsTho) return { ok: false };

    const nhanLoc = String(env.PANCAKE_PAGE_TAG ?? '').trim().toLocaleLowerCase('vi');
    const hanhDongMacDinh = String(env.PANCAKE_PAGE_ACTION ?? 'follow').trim();
    const ketQua: MucFanpageThucTe[] = [];
    const daCoTen = new Set<string>();

    for (const conv of dsTho) {
      if (!conv || typeof conv !== 'object') continue;
      const tags: string[] = Array.isArray(conv.tags)
        ? conv.tags.map((t: any) => String(typeof t === 'string' ? t : (t?.text ?? t?.name ?? '')).trim().toLocaleLowerCase('vi'))
        : [];
      if (nhanLoc && !tags.includes(nhanLoc)) continue;

      const tenKhach = String(
        conv?.from?.name ??
        conv?.customers?.[0]?.name ??
        conv?.customer?.name ??
        '',
      ).trim();
      if (!tenKhach) continue;

      const hanhDong = tags.some((t) => /(thich|like)/.test(t))
        ? 'like'
        : tags.some((t) => /(theo doi|follow)/.test(t))
          ? 'follow'
          : hanhDongMacDinh;

      const muc = anDanhNguoiTheoDoiFbKieu1({
        id: conv.id ?? conv.customer_id ?? tenKhach,
        hoTen: tenKhach,
        gioiTinh: String(conv?.customers?.[0]?.gender ?? conv?.customer?.gender ?? ''),
        hanhDong,
        nguon: 'pancake-pages',
      });

      if (!muc || !kiemTraFanpageKhongLoDanhTinh(muc)) continue;
      if (daCoTen.has(muc.hienThiKhach)) continue;
      daCoTen.add(muc.hienThiKhach);
      ketQua.push(muc);
      if (ketQua.length >= Math.max(1, Math.min(20, gioiHan))) break;
    }

    return { ok: true, danhSach: ketQua };
  } catch {
    return { ok: false };
  }
}
