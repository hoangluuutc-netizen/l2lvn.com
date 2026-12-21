// Thống kê tổng số khách đã mua từ Pancake POS cho Live Prestige Feed.
// Chỉ đếm số khách không trùng (gộp theo SĐT chuẩn hóa trong bộ nhớ), loại đơn hủy/xóa/hoàn (4–7, 15).
// Tuyệt đối không lưu, không trả và không ghi log SĐT hay thông tin khách hàng.
import type { MoiTruongPancake } from './pancake.ts';
import type { ThongKeFeed } from '../src/lib/don-thuc-te.ts';

const API = 'https://pos.pages.fm/api/v1';
const TRANG_THAI_LOAI = new Set([4, 5, 6, 7, 15]);
const FETCH_TIMEOUT_MS = 4000;

function taoSignalTimeout(ms = FETCH_TIMEOUT_MS): AbortSignal | undefined {
  return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.timeout(ms)
    : undefined;
}

function chuanHoaSdtNoiBo(raw: unknown): string {
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (digits.length < 8) return '';
  if (digits.startsWith('84') && digits.length >= 10) return `0${digits.slice(2)}`;
  return digits;
}

function layKhoaKhachNoiBo(order: any): string {
  const sdt = chuanHoaSdtNoiBo(
    order?.bill_phone_number
    ?? order?.shipping_address?.phone_number
    ?? order?.customer?.phone_number
    ?? order?.customer?.phone_numbers?.[0],
  );
  if (sdt) return `p:${sdt}`;
  if (order?.customer?.id != null && String(order.customer.id).trim()) {
    return `c:${String(order.customer.id).trim()}`;
  }
  if (order?.id != null && String(order.id).trim()) {
    return `o:${String(order.id).trim()}`;
  }
  return '';
}

/**
 * Đếm số khách duy nhất có đơn hợp lệ trên Pancake POS (phân trang có giới hạn).
 * Nếu bất kỳ trang nào lỗi hoặc chạm giới hạn trang mà vẫn còn dữ liệu -> trả `{ ok: false }` để không cache số thiếu.
 * Không trả về hay lưu SĐT; lỗi mạng/timeout/thiếu khóa trả về `{ ok: false }`.
 */
export async function demSoNguoiDaMuaPancake(
  env: MoiTruongPancake,
  gioiHanTrang = 20,
): Promise<{ ok: true; soNguoiDaMua: number } | { ok: false }> {
  if (!env.PANCAKE_API_KEY || !env.PANCAKE_SHOP_ID) return { ok: false };
  try {
    const khachDaMua = new Set<string>();
    // Giới hạn tối đa 25 trang để tổng subrequest của /api/don-thuc-te luôn <= 40.
    const maxPages = Math.max(1, Math.min(25, Math.floor(gioiHanTrang)));
    const pageSize = 100;
    let daHetTrang = false;

    for (let page = 1; page <= maxPages; page++) {
      const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/orders`);
      // Pancake POS API chỉ hỗ trợ truyền api_key qua query string; không log URL.
      url.searchParams.set('api_key', env.PANCAKE_API_KEY);
      url.searchParams.set('page_size', String(pageSize));
      url.searchParams.set('page_number', String(page));
      url.searchParams.set('updateStatus', 'updated_at');

      const r = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: taoSignalTimeout(),
      });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || !Array.isArray(kq?.data)) {
        return { ok: false };
      }

      for (const order of kq.data) {
        if (!order || typeof order !== 'object') continue;
        const status = Number(order.status);
        if (Number.isFinite(status) && TRANG_THAI_LOAI.has(status)) continue;
        const khoa = layKhoaKhachNoiBo(order);
        if (khoa) khachDaMua.add(khoa);
      }

      const tongTrang = Number(kq?.total_pages);
      const tongBanGhi = Number(kq?.total_entries);
      if (kq.data.length < pageSize) {
        daHetTrang = true;
        break;
      }
      if (Number.isFinite(tongTrang) && tongTrang > 0 && page >= tongTrang) {
        daHetTrang = true;
        break;
      }
      if (Number.isFinite(tongBanGhi) && tongBanGhi >= 0 && page * pageSize >= tongBanGhi) {
        daHetTrang = true;
        break;
      }
    }

    if (!daHetTrang) return { ok: false };
    return { ok: true, soNguoiDaMua: khachDaMua.size };
  } catch {
    return { ok: false };
  }
}

export function taoThongKeFeed(dauVao: {
  daMua?: number;
  thich?: number;
  binhLuan?: number;
  chiaSe?: number;
}): ThongKeFeed {
  const so = (v: number | undefined) => (Number.isFinite(Number(v)) ? Math.max(0, Math.floor(Number(v))) : 0);
  const daMua = so(dauVao.daMua);
  const thich = so(dauVao.thich);
  const binhLuan = so(dauVao.binhLuan);
  const chiaSe = so(dauVao.chiaSe);
  return {
    tong: daMua + thich + binhLuan + chiaSe,
    daMua,
    thich,
    binhLuan,
    chiaSe,
  };
}
