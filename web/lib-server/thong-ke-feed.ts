// Thống kê tổng số khách đã mua từ Pancake POS cho Live Prestige Feed.
// Chỉ đếm số khách không trùng (gộp theo SĐT chuẩn hóa trong bộ nhớ), loại đơn hủy/xóa/hoàn (4–7, 15).
// Tuyệt đối không lưu, không trả và không ghi log SĐT hay thông tin khách hàng.
import type { MoiTruongPancake } from './pancake.ts';
import type { ThongKeFeed } from '../src/lib/don-thuc-te.ts';

const API = 'https://pos.pages.fm/api/v1';
const TRANG_THAI_LOAI = new Set([4, 5, 6, 7, 15]);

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
 * Không trả về hay lưu SĐT; lỗi mạng/thiếu khóa trả về `{ ok: false }`.
 */
export async function demSoNguoiDaMuaPancake(
  env: MoiTruongPancake,
  gioiHanTrang = 10,
): Promise<{ ok: true; soNguoiDaMua: number } | { ok: false }> {
  if (!env.PANCAKE_API_KEY || !env.PANCAKE_SHOP_ID) return { ok: false };
  try {
    const khachDaMua = new Set<string>();
    const maxPages = Math.max(1, Math.min(20, Math.floor(gioiHanTrang)));
    const pageSize = 100;

    for (let page = 1; page <= maxPages; page++) {
      const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/orders`);
      url.searchParams.set('api_key', env.PANCAKE_API_KEY);
      url.searchParams.set('page_size', String(pageSize));
      url.searchParams.set('page_number', String(page));
      url.searchParams.set('updateStatus', 'updated_at');

      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || !Array.isArray(kq?.data)) {
        return page === 1 ? { ok: false } : { ok: true, soNguoiDaMua: khachDaMua.size };
      }

      for (const order of kq.data) {
        if (!order || typeof order !== 'object') continue;
        const status = Number(order.status);
        if (Number.isFinite(status) && TRANG_THAI_LOAI.has(status)) continue;
        const khoa = layKhoaKhachNoiBo(order);
        if (khoa) khachDaMua.add(khoa);
      }

      if (kq.data.length < pageSize) break;
    }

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
