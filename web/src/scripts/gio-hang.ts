// Giỏ hàng lưu trong trình duyệt; dữ liệu giá chuẩn lấy từ products.csv qua JSON.
export interface DongGio { sku: string; mau: string; size: string; sl: number }
export interface SpRutGon {
  sku: string; ten: string; gia: number; giaGoc: number | null; mau: string[]; size: string[];
  khacTen: boolean; tonKho: number; url: string; anh: string | null;
  hinh: 'vi' | 'vinu' | 'thatlung' | 'giay' | 'dep' | 'tui' | 'cap'; danhMuc: string;
}

const KHOA = '2dragon-gio-v1';
const KHOA_XEM = '2dragon-vua-xem-v1';
export const MIEN_SHIP_TU = 1;

export function khoaDong(d: Pick<DongGio, 'sku' | 'mau' | 'size'>) { return `${d.sku}\u0000${d.mau}\u0000${d.size}`; }
export function gopDong(gio: DongGio[], dong: DongGio): DongGio[] {
  const out = gio.map((d) => ({ ...d }));
  const co = out.find((d) => khoaDong(d) === khoaDong(dong));
  if (co) co.sl = Math.min(co.sl + dong.sl, 99); else out.push({ ...dong, sl: Math.min(dong.sl, 99) });
  return out;
}
const doc = <T>(k: string, macDinh: T): T => { try { return JSON.parse(localStorage.getItem(k) ?? '') as T; } catch { return macDinh; } };
export const docGio = (): DongGio[] => doc<DongGio[]>(KHOA, []).filter((d) => d && d.sku && d.sl > 0).map((d) => ({ ...d, size: d.size ?? '' }));
export function luuGio(gio: DongGio[]) { localStorage.setItem(KHOA, JSON.stringify(gio)); capNhatSoGio(); }
export const tongSoLuong = (gio = docGio()) => gio.reduce((t, d) => t + d.sl, 0);
export function themVaoGio(sku: string, mau: string, size: string, sl = 1) {
  luuGio(gopDong(docGio(), { sku, mau, size, sl }));
  layDuLieuSp().then((bang) => { const p = bang.get(sku); if (p) window.twoDragonPixel?.('AddToCart', { content_ids: [sku], content_type: 'product', content_name: p.ten, value: p.gia * sl, currency: 'VND' }); }).catch(() => {});
}
export function capNhatSoGio() { const n = tongSoLuong(); document.querySelectorAll<HTMLElement>('[data-so-gio]').forEach((el) => { el.textContent = String(n); el.classList.toggle('hidden', n === 0); el.classList.toggle('grid', n > 0); }); }
let boNhoSp: Promise<Map<string, SpRutGon>> | null = null;
export function layDuLieuSp() { boNhoSp ??= fetch('/du-lieu-sp.json').then((r) => r.json()).then((ds: SpRutGon[]) => new Map(ds.map((s) => [s.sku, s]))); return boNhoSp; }
export const giaVN = (n: number) => `${n.toLocaleString('vi-VN')}đ`;
export function ghiVuaXem(sku: string) { const ds = doc<string[]>(KHOA_XEM, []).filter((s) => s !== sku); ds.unshift(sku); localStorage.setItem(KHOA_XEM, JSON.stringify(ds.slice(0, 8))); }
export const docVuaXem = () => doc<string[]>(KHOA_XEM, []);
export function thongBao(noiDung: string, link?: { ten: string; url: string }) {
  let hop = document.getElementById('thong-bao');
  if (!hop) { hop = document.createElement('div'); hop.id = 'thong-bao'; hop.setAttribute('role', 'status'); hop.className = 'fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 transition'; document.body.append(hop); }
  hop.innerHTML = ''; const the = document.createElement('div'); the.className = 'flex items-center justify-between gap-3 rounded-2xl bg-xanh-800 px-4 py-3 text-sm text-white shadow-xl';
  const chu = document.createElement('span'); chu.textContent = noiDung; the.append(chu);
  if (link) { const a = document.createElement('a'); a.href = link.url; a.textContent = link.ten; a.className = 'shrink-0 rounded-full bg-white px-3 py-1.5 font-semibold text-xanh-800'; the.append(a); }
  hop.append(the); clearTimeout((hop as any)._t); (hop as any)._t = setTimeout(() => hop!.innerHTML = '', 3500);
}
/** Nút thêm nhanh chỉ chuyển trang để chọn màu/size rõ ràng. */
export function ganNutThemNhanh() { document.addEventListener('click', (e) => { const nut = (e.target as HTMLElement).closest<HTMLElement>('[data-them-gio]'); if (!nut) return; e.preventDefault(); const d = JSON.parse(nut.dataset.themGio!) as { url: string }; location.href = d.url; }); }
