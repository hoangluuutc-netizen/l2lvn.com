// Lớp duy nhất nắm URL và cấu trúc Open API Pancake POS.
// Tham chiếu: https://api-docs.pancake.vn/ (Orders, Products & inventory, Webhooks).
import { json } from './payos.ts';
import { anDanhDonHangKieu1, docDonPancakeTho, type MucDonThucTe, type SanPhamTraCuu } from '../src/lib/don-thuc-te.ts';

export interface DongDat { sku: string; ten: string; mau: string; size: string; sl: number; gia: number }
export interface DonPancake {
  orderId: string; maDon: string; hoTen: string; sdt: string; tinh: string; xa: string; diaChi: string;
  ghiChu: string; thanhToan: 'COD' | 'CK'; hoaToc: boolean; hopQua: boolean; dong: DongDat[];
  phiKhac?: number; phiHopQua?: number; tienCoc?: number; codConLai?: number;
  giamCombo?: number; maGiamGia?: string; giamMa?: number; nguon?: string; uuDai?: string;
}
export interface MoiTruongPancake { PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string; PANCAKE_FEED_TAG?: string }
export interface DonDaChuyen {
  shop_id: number; bill_full_name: string; bill_phone_number: string;
  items: { variation_id: string; product_id?: string; quantity: number; discount_each_product: number; is_discount_percent: false; variation_info: { name: string; retail_price: number } }[];
  shipping_address: { full_name: string; phone_number: string; address: string; full_address: string };
  is_free_shipping: boolean; shipping_fee: number; total_discount: number; cod: number; cash: number; note: string; note_print: string;
  custom_id: string; status: number;
}

const API = 'https://pos.pages.fm/api/v1';
const chuanMa = (s: string) => s.trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');
export const maBienThe = (d: Pick<DongDat, 'sku' | 'mau' | 'size'>) => `${d.sku}|${d.mau || 'MAC-DINH'}|${d.size || 'MAC-DINH'}`;

export function phanTichMaBienThe(ma: string): { sku: string; mau: string; size: string; khoaTon: string } | null {
  const p = String(ma ?? '').trim().split('|');
  if (p.length !== 3 || !p.every(Boolean)) return null;
  const sku = p[0].trim();
  const mau = p[1].trim() === 'MAC-DINH' ? '' : p[1].trim();
  const size = p[2].trim() === 'MAC-DINH' ? '' : p[2].trim();
  return { sku, mau, size, khoaTon: `${sku}|${mau}|${size}` };
}

function docDanhSachBienThe(data: any[]): any[] {
  const out: any[] = [];
  for (const item of data ?? []) {
    if (!item || typeof item !== 'object') continue;
    if (Array.isArray(item.variations)) {
      for (const v of item.variations) if (v && typeof v === 'object') out.push(v);
    } else if (typeof item.id === 'string' && (typeof item.display_id === 'string' || typeof item.custom_id === 'string')) {
      out.push(item);
    }
  }
  return out;
}

function docTonBienThe(v: any): number | null {
  if (typeof v?.remain_quantity === 'number' && Number.isFinite(v.remain_quantity)) {
    return Math.max(0, Math.floor(v.remain_quantity));
  }
  if (Array.isArray(v?.variations_warehouses) && v.variations_warehouses.length) {
    let tong = 0;
    let co = false;
    for (const wh of v.variations_warehouses) {
      const q = Number(wh?.remain_quantity ?? wh?.available_quantity ?? wh?.actual_remain_quantity);
      if (Number.isFinite(q)) { tong += Math.max(0, Math.floor(q)); co = true; }
    }
    if (co) return tong;
  }
  return null;
}

/** Đọc trực tiếp tồn kho thực tế từ Pancake POS (nguồn gốc tồn kho). */
export async function layTonKhoPancake(env: MoiTruongPancake): Promise<{ ok: true; ton: Record<string, number> } | { ok: false }> {
  if (!env.PANCAKE_API_KEY || !env.PANCAKE_SHOP_ID) return { ok: false };
  try {
    const ton: Record<string, number> = {};
    for (let page = 1; page <= 10; page++) {
      const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/products/variations`);
      url.searchParams.set('api_key', env.PANCAKE_API_KEY);
      url.searchParams.set('page_size', '100');
      if (page > 1) url.searchParams.set('page_number', String(page));
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || !Array.isArray(kq?.data)) return page === 1 ? { ok: false } : { ok: true, ton };
      const ds = docDanhSachBienThe(kq.data);
      for (const v of ds) {
        const ma = String(v.display_id ?? v.custom_id ?? '').trim();
        const parsed = phanTichMaBienThe(ma);
        const qty = docTonBienThe(v);
        if (parsed && qty !== null) ton[parsed.khoaTon] = qty;
      }
      if (kq.data.length < 100) break;
    }
    return { ok: true, ton };
  } catch {
    return { ok: false };
  }
}

export function chuyenDonSangPancake(don: DonPancake, variations: Map<string, string>, productIds?: Map<string, string>): DonDaChuyen {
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
  const timProductId = (d: Pick<DongDat, 'sku' | 'mau' | 'size'>) =>
    productIds?.get(maBienThe(d)) ?? productIds?.get(chuanMa(maBienThe(d)));
  let soChiecConLai = don.dong.reduce((n, d) => n + Math.max(0, Math.trunc(d.sl)), 0);
  let giamConLai = tongGiam;
  const items: DonDaChuyen['items'] = [];
  for (const d of don.dong) {
    const sl = Math.max(0, Math.trunc(d.sl));
    const giamTheoMuc = new Map<number, number>();
    for (let i = 0; i < sl; i++) {
      const chiaDeu = soChiecConLai > 0 ? Math.floor(giamConLai / soChiecConLai) : 0;
      const giam = Math.min(Math.max(0, d.gia), chiaDeu);
      giamTheoMuc.set(giam, (giamTheoMuc.get(giam) ?? 0) + 1);
      giamConLai -= giam;
      soChiecConLai--;
    }
    for (const [discount_each_product, quantity] of giamTheoMuc) {
      const pid = timProductId(d);
      items.push({
        variation_id: timVariationId(d),
        ...(pid ? { product_id: pid } : {}),
        quantity,
        discount_each_product,
        is_discount_percent: false,
        // Luôn gửi kèm đơn giá từ web để Pancake không lấy nhầm giá cũ trên POS nếu chưa kịp đồng bộ.
        variation_info: { name: d.ten, retail_price: d.gia },
      });
    }
  }
  if (giamConLai > 0) throw new Error('Tổng giảm vượt tổng giá sản phẩm trong đơn web');
  return {
    shop_id: 0, bill_full_name: don.hoTen, bill_phone_number: don.sdt,
    items,
    shipping_address: { full_name: don.hoTen, phone_number: don.sdt, address: don.diaChi, full_address: `${don.diaChi}, ${don.xa}, ${don.tinh}` },
    is_free_shipping: true, shipping_fee: 0, total_discount: 0,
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
    const productIds = new Map<string, string>();
    for (const sku of [...new Set(don.dong.map((d) => d.sku))]) {
      const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/products/variations`);
      url.searchParams.set('api_key', env.PANCAKE_API_KEY);
      url.searchParams.set('search', sku);
      url.searchParams.set('page_size', '100');
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || !Array.isArray(kq?.data)) return { ok: false };
      for (const v of docDanhSachBienThe(kq.data)) {
        const ma = typeof v.display_id === 'string' && v.display_id ? v.display_id : v.custom_id;
        if (typeof ma === 'string' && typeof v.id === 'string') {
          variations.set(ma, v.id);
          variations.set(chuanMa(ma), v.id);
          if (typeof v.product_id === 'string' && v.product_id) {
            productIds.set(ma, v.product_id);
            productIds.set(chuanMa(ma), v.product_id);
          }
        }
      }
    }
    if (don.dong.some((d) => !variations.has(maBienThe(d)) && !variations.has(chuanMa(maBienThe(d))))) return { ok: false };
    const body = chuyenDonSangPancake(don, variations, productIds);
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

/**
 * Đọc đơn hàng thực tế gần đây từ Pancake POS và ẩn danh ngay trên máy chủ theo Kiểu 1.
 * Nếu cấu hình PANCAKE_FEED_TAG (ví dụ "TuyenChonWeb"), chỉ lấy các đơn đã được chủ shop gắn nhãn đó.
 * Không bao giờ trả về họ tên đầy đủ, SĐT, địa chỉ chi tiết hay ghi chú giao hàng thô.
 */
export async function layDonThucTePancake(
  env: MoiTruongPancake,
  danhSachSp: SanPhamTraCuu[],
  gioiHan = 12,
): Promise<{ ok: true; danhSach: MucDonThucTe[] } | { ok: false }> {
  if (!env.PANCAKE_API_KEY || !env.PANCAKE_SHOP_ID) return { ok: false };
  try {
    const url = new URL(`${API}/shops/${encodeURIComponent(env.PANCAKE_SHOP_ID)}/orders`);
    url.searchParams.set('api_key', env.PANCAKE_API_KEY);
    url.searchParams.set('page_size', '50');
    url.searchParams.set('page_number', '1');
    url.searchParams.set('updateStatus', 'updated_at');
    const r = await fetch(url, { headers: { Accept: 'application/json' } });
    const kq = await r.json().catch(() => null) as any;
    if (!r.ok || !Array.isArray(kq?.data)) return { ok: false };

    const nhanLoc = String(env.PANCAKE_FEED_TAG ?? '').trim().toLocaleLowerCase('vi');
    const ketQua: MucDonThucTe[] = [];
    const daCoId = new Set<string>();

    for (const order of kq.data) {
      if (nhanLoc) {
        const tags: string[] = Array.isArray(order?.tags)
          ? order.tags.map((t: any) => String(typeof t === 'string' ? t : (t?.name ?? t?.text ?? '')).trim().toLocaleLowerCase('vi'))
          : [];
        if (!tags.includes(nhanLoc)) continue;
      }
      const tho = docDonPancakeTho(order);
      if (!tho) continue;
      const muc = anDanhDonHangKieu1(tho, danhSachSp);
      if (!muc || daCoId.has(muc.id)) continue;
      daCoId.add(muc.id);
      ketQua.push(muc);
      if (ketQua.length >= Math.max(1, Math.min(30, gioiHan))) break;
    }

    return { ok: true, danhSach: ketQua };
  } catch {
    return { ok: false };
  }
}

export { json };

