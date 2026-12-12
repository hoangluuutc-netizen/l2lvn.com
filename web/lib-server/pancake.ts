// Lớp duy nhất nắm URL và cấu trúc Open API Pancake POS.
// Tham chiếu: https://api-docs.pancake.vn/ (Orders, Products & inventory, Webhooks).
import { json } from './payos.ts';

export interface DongDat { sku: string; ten: string; mau: string; size: string; sl: number; gia: number }
export interface DonPancake {
  orderId: string; maDon: string; hoTen: string; sdt: string; tinh: string; xa: string; diaChi: string;
  ghiChu: string; thanhToan: 'COD' | 'CK'; hoaToc: boolean; hopQua: boolean; dong: DongDat[];
  phiKhac?: number; phiHopQua?: number; tienCoc?: number; codConLai?: number;
  giamCombo?: number; maGiamGia?: string; giamMa?: number; nguon?: string; uuDai?: string;
}
export interface MoiTruongPancake { PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string }
export interface DonDaChuyen {
  shop_id: number; bill_full_name: string; bill_phone_number: string; items: { variation_id: string; quantity: number }[];
  shipping_address: { full_name: string; phone_number: string; address: string; full_address: string };
  is_free_shipping: boolean; shipping_fee: number; total_discount: number; cod: number; cash: number; note: string; note_print: string;
  custom_id: string; status: number;
}

const API = 'https://pos.pages.fm/api/v1';
const chuanMa = (s: string) => s.trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');
export const maBienThe = (d: Pick<DongDat, 'sku' | 'mau' | 'size'>) => `${d.sku}|${d.mau || 'MAC-DINH'}|${d.size || 'MAC-DINH'}`;

export function chuyenDonSangPancake(don: DonPancake, variations: Map<string, string>): DonDaChuyen {
  const tongGiam = Math.max(0, (don.giamCombo ?? 0) + (don.giamMa ?? 0));
  const ghiChu = [
    `Mã đơn web: ${don.maDon} · ID gửi: ${don.orderId}`,
    ...don.dong.map((d) => `${d.sku}${d.mau ? ` · màu ${d.mau}` : ''}${d.size ? ` · size ${d.size}` : ''} × ${d.sl} · ${d.gia.toLocaleString('vi-VN')}đ`),
    (don.giamCombo ?? 0) > 0 && `Giảm combo từ 2 SP: -${don.giamCombo!.toLocaleString('vi-VN')}đ`,
    don.maGiamGia && (don.giamMa ?? 0) > 0 && `Mã giảm giá ${don.maGiamGia}: -${don.giamMa!.toLocaleString('vi-VN')}đ`,
    don.uuDai && `Ưu đãi: ${don.uuDai}`,
    don.nguon && `Nguồn: ${don.nguon}`,
    don.ghiChu && `Ghi chú khách: ${don.ghiChu}`,
    don.hoaToc && 'Khách yêu cầu giao hỏa tốc',
    don.hopQua && 'Khách yêu cầu hộp quà',
    (don.phiKhac ?? 0) > 0 && `Phí khắc tên ${don.phiKhac!.toLocaleString('vi-VN')}đ`,
    (don.phiHopQua ?? 0) > 0 && `Hộp quà ${don.phiHopQua!.toLocaleString('vi-VN')}đ`,
    (don.tienCoc ?? 0) > 0 && `Cọc ${don.tienCoc!.toLocaleString('vi-VN')}đ — COD đã trừ cọc, chỉ giao khi đã nhận cọc`,
    `Thanh toán: ${don.thanhToan === 'CK' ? 'Chuyển khoản' : 'COD'}`,
  ].filter(Boolean).join('\n');
  const timVariationId = (d: Pick<DongDat, 'sku' | 'mau' | 'size'>) =>
    variations.get(maBienThe(d)) ?? variations.get(chuanMa(maBienThe(d)))!;
  return {
    shop_id: 0, bill_full_name: don.hoTen, bill_phone_number: don.sdt,
    items: don.dong.map((d) => ({ variation_id: timVariationId(d), quantity: d.sl })),
    shipping_address: { full_name: don.hoTen, phone_number: don.sdt, address: don.diaChi, full_address: `${don.diaChi}, ${don.xa}, ${don.tinh}` },
    is_free_shipping: true, shipping_fee: 0, total_discount: tongGiam,
    cod: don.thanhToan === 'COD' ? don.codConLai ?? Math.max(0, don.dong.reduce((n, d) => n + d.gia * d.sl, 0) - tongGiam) : 0,
    // Không đánh dấu chuyển khoản đã nhận trước khi webhook payOS xác nhận giao dịch.
    cash: 0,
    note: ghiChu, note_print: ghiChu, custom_id: don.maDon, status: 0,
  };
}

export async function taoDonPancake(don: DonPancake, env: MoiTruongPancake): Promise<{ ok: true; maPancake: string } | { ok: false }> {
  if (!env.PANCAKE_API_KEY || !env.PANCAKE_SHOP_ID) return { ok: false };
  try {
    const variations = new Map<string, string>();
    for (const sku of [...new Set(don.dong.map((d) => d.sku))]) {
      const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/products/variations`);
      url.searchParams.set('api_key', env.PANCAKE_API_KEY);
      url.searchParams.set('search', sku);
      url.searchParams.set('page_size', '100');
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || !Array.isArray(kq?.data)) return { ok: false };
      for (const p of kq.data) for (const v of p.variations ?? []) {
        if (typeof v.custom_id === 'string' && typeof v.id === 'string') {
          variations.set(v.custom_id, v.id);
          variations.set(chuanMa(v.custom_id), v.id);
        }
      }
    }
    if (don.dong.some((d) => !variations.has(maBienThe(d)) && !variations.has(chuanMa(maBienThe(d))))) return { ok: false };
    const body = chuyenDonSangPancake(don, variations);
    body.shop_id = Number(env.PANCAKE_SHOP_ID);
    const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/orders`);
    url.searchParams.set('api_key', env.PANCAKE_API_KEY);
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
    const kq = await r.json().catch(() => null) as any;
    if (!r.ok || kq?.success === false || !kq?.id) return { ok: false };
    return { ok: true, maPancake: String(kq.id) };
  } catch {
    // Không ghi log response/request vì có thể chứa dữ liệu khách hoặc khóa.
    return { ok: false };
  }
}

export { json };

