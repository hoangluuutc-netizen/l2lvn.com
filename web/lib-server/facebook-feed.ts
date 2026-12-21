// Lớp đọc dữ liệu cộng đồng Fanpage chính thống (chỉ chạy phía máy chủ Cloudflare Functions):
// 1) Meta Graph API: lấy tổng lượt thích (fan_count), người theo dõi (followers_count) và
//    tương tác bài viết gần đây (reactions, comments, shares) — chỉ ẩn danh Kiểu 1, không lưu nội dung bình luận/link/ảnh/thời gian.
// 2) Pancake Pages Public API: lấy khách thật đã tương tác trên Fanpage (bình luận/chia sẻ/thích/theo dõi),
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
}

export interface ThongKeBaiVietMeta {
  soReactionBaiViet: number;
  soBinhLuan: number;
  soChiaSe: number;
}

const META_GRAPH_API = 'https://graph.facebook.com/v22.0';
const PANCAKE_PAGES_API = 'https://pages.fm/api/public_api/v1';
const FETCH_TIMEOUT_MS = 4000;

function taoSignalTimeout(ms = FETCH_TIMEOUT_MS): AbortSignal | undefined {
  return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.timeout(ms)
    : undefined;
}

function boDauDonGian(s: string): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function laChinhFanpage(
  idNguoi: unknown,
  tenNguoi: string,
  pageId?: string,
  tenTrang?: string,
): boolean {
  const idStr = String(idNguoi ?? '').trim();
  if (pageId && idStr && idStr === String(pageId).trim()) return true;
  const tenNorm = boDauDonGian(tenNguoi);
  if (!tenNorm) return true;
  if (tenTrang && tenNorm === boDauDonGian(tenTrang)) return true;
  if (tenNorm === 'l&l' || tenNorm === 'luxury and lifestyle' || tenNorm === 'l&l luxury and lifestyle') return true;
  return false;
}

/** Lấy tổng số lượt thích và người theo dõi thực tế từ Meta Graph API. */
export async function layThongKeFanpageMeta(
  env: MoiTruongFanpage,
): Promise<{ ok: true; thongKe: ThongKeFanpage; tenTrang?: string } | { ok: false }> {
  if (!env.FB_PAGE_ID || !env.FB_PAGE_ACCESS_TOKEN) return { ok: false };
  try {
    const url = new URL(`${META_GRAPH_API}/${encodeURIComponent(env.FB_PAGE_ID)}`);
    url.searchParams.set('fields', 'id,name,fan_count,followers_count');
    const r = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${env.FB_PAGE_ACCESS_TOKEN}`,
      },
      signal: taoSignalTimeout(),
    });
    const kq = await r.json().catch(() => null) as any;
    if (!r.ok || !kq || typeof kq !== 'object' || kq.error) return { ok: false };
    const soThich = Number.isFinite(Number(kq.fan_count)) ? Math.max(0, Math.floor(Number(kq.fan_count))) : 0;
    const soTheoDoi = Number.isFinite(Number(kq.followers_count)) ? Math.max(0, Math.floor(Number(kq.followers_count))) : soThich;
    const tenTrang = typeof kq.name === 'string' && kq.name.trim() ? kq.name.trim() : undefined;
    if (soThich === 0 && soTheoDoi === 0 && !tenTrang) return { ok: false };
    return { ok: true, thongKe: { soThich, soTheoDoi }, tenTrang };
  } catch {
    return { ok: false };
  }
}

/**
 * Đọc tương tác bài viết gần đây từ Meta Graph API (reactions, comments, shares):
 * - Danh sách người đã thích bài viết (like) và đã bình luận (comment), ẩn danh ngay theo Kiểu 1.
 * - `shares.count` chỉ cộng vào tổng số chia sẻ (Graph không trả danh sách người chia sẻ tin cậy).
 * - Bỏ qua tương tác từ chính Fanpage, không giữ nội dung bình luận, ảnh đại diện, link hay thời gian.
 */
export async function layTuongTacBaiVietMeta(
  env: MoiTruongFanpage,
  gioiHan = 12,
  tenTrang?: string,
): Promise<{ ok: true; danhSach: MucFanpageThucTe[]; thongKeBaiViet: ThongKeBaiVietMeta } | { ok: false }> {
  if (!env.FB_PAGE_ID || !env.FB_PAGE_ACCESS_TOKEN) return { ok: false };
  try {
    const url = new URL(`${META_GRAPH_API}/${encodeURIComponent(env.FB_PAGE_ID)}/posts`);
    url.searchParams.set(
      'fields',
      'reactions.summary(total_count).limit(25){name},comments.summary(total_count).filter(stream).limit(25){from},shares',
    );
    url.searchParams.set('limit', '10');

    const r = await fetch(url, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${env.FB_PAGE_ACCESS_TOKEN}`,
      },
      signal: taoSignalTimeout(),
    });
    const kq = await r.json().catch(() => null) as any;
    if (!r.ok || !kq || typeof kq !== 'object' || kq.error || !Array.isArray(kq.data)) {
      return { ok: false };
    }

    let soReactionBaiViet = 0;
    let soBinhLuan = 0;
    let soChiaSe = 0;
    const danhSach: MucFanpageThucTe[] = [];
    const daCo = new Set<string>();
    const maxItems = Math.max(1, Math.min(30, Math.floor(gioiHan)));

    const themMuc = (id: unknown, hoTen: string, hanhDong: 'like' | 'comment') => {
      if (danhSach.length >= maxItems) return;
      if (laChinhFanpage(id, hoTen, env.FB_PAGE_ID, tenTrang)) return;
      const muc = anDanhNguoiTheoDoiFbKieu1({
        id: String(id ?? hoTen),
        hoTen,
        hanhDong,
        nguon: 'meta-graph',
      });
      if (!muc || !kiemTraFanpageKhongLoDanhTinh(muc)) return;
      const khoa = `${muc.hienThiKhach}|${muc.hanhDong}`;
      if (daCo.has(khoa)) return;
      daCo.add(khoa);
      danhSach.push(muc);
    };

    for (const post of kq.data) {
      if (!post || typeof post !== 'object') continue;

      const reactData = Array.isArray(post?.reactions?.data) ? post.reactions.data : [];
      const reactSummary = Number(post?.reactions?.summary?.total_count);
      soReactionBaiViet += Number.isFinite(reactSummary) ? Math.max(0, Math.floor(reactSummary)) : reactData.length;

      const cmtData = Array.isArray(post?.comments?.data) ? post.comments.data : [];
      const cmtSummary = Number(post?.comments?.summary?.total_count);
      soBinhLuan += Number.isFinite(cmtSummary) ? Math.max(0, Math.floor(cmtSummary)) : cmtData.length;

      const shareCount = Number(post?.shares?.count);
      if (Number.isFinite(shareCount)) soChiaSe += Math.max(0, Math.floor(shareCount));

      for (const rx of reactData) {
        if (!rx || typeof rx !== 'object') continue;
        const ten = String(rx.name ?? '').trim();
        if (ten) themMuc(rx.id ?? `${post.id}-r-${ten}`, ten, 'like');
      }

      for (const cm of cmtData) {
        if (!cm || typeof cm !== 'object') continue;
        const nguoi = cm.from;
        const ten = String(nguoi?.name ?? '').trim();
        if (ten) themMuc(nguoi?.id ?? cm.id ?? `${post.id}-c-${ten}`, ten, 'comment');
      }
    }

    return {
      ok: true,
      danhSach,
      thongKeBaiViet: { soReactionBaiViet, soBinhLuan, soChiaSe },
    };
  } catch {
    return { ok: false };
  }
}

/**
 * Đọc khách thật tương tác trên Fanpage từ Pancake Pages API và ẩn danh ngay Kiểu 1 (không kèm thời gian).
 * Chỉ tạo mục khi có bằng chứng rõ ràng: hội thoại loại COMMENT -> comment; thẻ chứa like/thich -> like;
 * share/chia se -> share; follow/theo doi -> follow. Hội thoại INBOX hoặc không xác định -> bỏ qua.
 */
export async function layTuongTacPancakePages(
  env: MoiTruongFanpage,
  gioiHan = 8,
): Promise<{ ok: true; danhSach: MucFanpageThucTe[] } | { ok: false }> {
  if (!env.PANCAKE_PAGE_ID || !env.PANCAKE_PAGE_ACCESS_TOKEN) return { ok: false };
  try {
    const url = new URL(`${PANCAKE_PAGES_API}/pages/${encodeURIComponent(env.PANCAKE_PAGE_ID)}/conversations`);
    // Pancake Pages API chỉ hỗ trợ truyền page_access_token qua query string; không log URL.
    url.searchParams.set('page_access_token', env.PANCAKE_PAGE_ACCESS_TOKEN);
    url.searchParams.set('page_size', '30');
    const r = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: taoSignalTimeout(),
    });
    const kq = await r.json().catch(() => null) as any;
    const dsTho = Array.isArray(kq?.conversations)
      ? kq.conversations
      : Array.isArray(kq?.data)
        ? kq.data
        : null;
    if (!r.ok || !dsTho) return { ok: false };

    const nhanLoc = String(env.PANCAKE_PAGE_TAG ?? '').trim().toLocaleLowerCase('vi');
    const ketQua: MucFanpageThucTe[] = [];
    const daCo = new Set<string>();

    for (const conv of dsTho) {
      if (!conv || typeof conv !== 'object') continue;
      const tags: string[] = Array.isArray(conv.tags)
        ? conv.tags.map((t: any) => String(typeof t === 'string' ? t : (t?.text ?? t?.name ?? '')).trim().toLocaleLowerCase('vi'))
        : [];
      if (nhanLoc && !tags.includes(nhanLoc)) continue;
      const tagsKhongDau = tags.map((t) => boDauDonGian(t));

      const idKhach = conv?.from?.id ?? conv?.customers?.[0]?.fb_id ?? conv?.customer?.fb_id;
      const tenKhach = String(
        conv?.from?.name ??
        conv?.customers?.[0]?.name ??
        conv?.customer?.name ??
        '',
      ).trim();
      if (!tenKhach) continue;
      if (laChinhFanpage(idKhach, tenKhach, env.FB_PAGE_ID ?? env.PANCAKE_PAGE_ID)) continue;

      const loaiHoiThoai = String(conv?.type ?? '').trim().toUpperCase();
      const hanhDong: 'like' | 'comment' | 'share' | 'follow' | null =
        loaiHoiThoai === 'COMMENT' || tagsKhongDau.some((t) => /(comment|binh luan|cmt)/.test(t))
          ? 'comment'
          : loaiHoiThoai === 'SHARE' || tagsKhongDau.some((t) => /(share|chia se)/.test(t))
            ? 'share'
            : tagsKhongDau.some((t) => /(thich|like)/.test(t))
              ? 'like'
              : tagsKhongDau.some((t) => /(theo doi|follow)/.test(t))
                ? 'follow'
                : null;
      if (!hanhDong) continue;

      const muc = anDanhNguoiTheoDoiFbKieu1({
        id: conv.id ?? conv.customer_id ?? tenKhach,
        hoTen: tenKhach,
        gioiTinh: String(conv?.customers?.[0]?.gender ?? conv?.customer?.gender ?? ''),
        hanhDong,
        nguon: 'pancake-pages',
      });

      if (!muc || !kiemTraFanpageKhongLoDanhTinh(muc)) continue;
      const khoa = `${muc.hienThiKhach}|${muc.hanhDong}`;
      if (daCo.has(khoa)) continue;
      daCo.add(khoa);
      ketQua.push(muc);
      if (ketQua.length >= Math.max(1, Math.min(20, gioiHan))) break;
    }

    return { ok: true, danhSach: ketQua };
  } catch {
    return { ok: false };
  }
}
