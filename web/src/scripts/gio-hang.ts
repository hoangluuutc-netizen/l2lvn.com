// Giỏ hàng lưu trong trình duyệt; dữ liệu giá chuẩn lấy từ products.csv qua JSON.
import { anhDaiDienTheoMau, taoUrlTheoMau, tonKhoTheoMau } from './bien-the-mau.ts';

export interface DongGio { sku: string; mau: string; size: string; sl: number }
export interface BienTheRutGon { mau: string; maMau: string; tonKho: number; anh: string | null }
export interface SpRutGon {
  sku: string; ten: string; gia: number; giaGoc: number | null; mau: string[]; size: string[];
  khacTen: boolean; tonKho: number; url: string; anh: string | null;
  hinh: 'vi' | 'vinu' | 'thatlung' | 'giay' | 'dep' | 'tui' | 'cap'; danhMuc: string;
  bienThe?: BienTheRutGon[];
}

export function anhCuaBienThe(sp: SpRutGon, mau?: string): string | null {
  return anhDaiDienTheoMau(sp.bienThe, mau, sp.anh);
}

export function tonKhoCuaBienThe(sp: SpRutGon, mau?: string): number {
  return tonKhoTheoMau(sp.bienThe, mau, sp.tonKho);
}

export function urlCuaBienThe(sp: SpRutGon, mau?: string): string {
  const coNhieuMau = (sp.bienThe?.length ?? sp.mau.length) > 1;
  return taoUrlTheoMau(sp.url, mau, coNhieuMau);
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
const DUNG_API_DON = (import.meta as { env?: Record<string, string | undefined> }).env?.PUBLIC_DUNG_API_DON === '1';

export function apDungTonKhoTuPos(bang: Map<string, SpRutGon>, tonPos: Record<string, number>) {
  if (!tonPos || typeof tonPos !== 'object') return bang;
  for (const sp of bang.values()) {
    if (sp.bienThe?.length) {
      let coCapNhat = false;
      for (const bt of sp.bienThe) {
        const khoa = `${sp.sku}|${bt.mau}|`;
        if (typeof tonPos[khoa] === 'number' && Number.isInteger(tonPos[khoa])) {
          bt.tonKho = Math.max(0, tonPos[khoa]);
          coCapNhat = true;
        }
      }
      if (coCapNhat) sp.tonKho = sp.bienThe.reduce((s, b) => s + Math.max(0, b.tonKho), 0);
    } else {
      const khoa = `${sp.sku}|${sp.mau[0] ?? ''}|`;
      if (typeof tonPos[khoa] === 'number' && Number.isInteger(tonPos[khoa])) {
        sp.tonKho = Math.max(0, tonPos[khoa]);
      }
    }
  }
  return bang;
}

let boNhoSp: Promise<Map<string, SpRutGon>> | null = null;
export function layDuLieuSp() {
  boNhoSp ??= Promise.all([
    fetch('/du-lieu-sp.json').then((r) => r.json() as Promise<SpRutGon[]>),
    DUNG_API_DON ? fetch('/api/ton-kho').then((r) => (r.ok ? r.json() : null)).catch(() => null) : Promise.resolve(null),
  ]).then(([ds, tonResp]) => {
    const bang = new Map(ds.map((s) => [s.sku, s]));
    if (tonResp?.ok && tonResp.ton) apDungTonKhoTuPos(bang, tonResp.ton);
    return bang;
  });
  return boNhoSp;
}
export const giaVN = (n: number) => `${n.toLocaleString('vi-VN')}đ`;
export function ghiVuaXem(sku: string) { const ds = doc<string[]>(KHOA_XEM, []).filter((s) => s !== sku); ds.unshift(sku); localStorage.setItem(KHOA_XEM, JSON.stringify(ds.slice(0, 8))); }
export const docVuaXem = () => doc<string[]>(KHOA_XEM, []);
export function thongBao(noiDung: string, link?: { ten: string; url: string }) {
  let hop = document.getElementById('thong-bao');
  if (!hop) {
    hop = document.createElement('div');
    hop.id = 'thong-bao';
    hop.setAttribute('role', 'status');
    hop.className = 'fixed left-1/2 top-20 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 transition';
    document.body.append(hop);
  }
  hop.replaceChildren();
  const the = document.createElement('div');
  the.className = 'flex items-center justify-between gap-3 border border-trang/45 bg-than px-4 py-3 text-sm text-[#F5F0E6] shadow-xl';
  const chu = document.createElement('span');
  chu.textContent = noiDung;
  the.append(chu);
  if (link) {
    const a = document.createElement('a');
    a.href = link.url;
    a.textContent = link.ten;
    a.className = 'inline-flex min-h-9 shrink-0 items-center bg-trang px-3 text-xs font-semibold uppercase tracking-[0.08em] text-than transition hover:brightness-105';
    the.append(a);
  }
  hop.append(the);
  clearTimeout((hop as { _t?: ReturnType<typeof setTimeout> })._t);
  (hop as { _t?: ReturnType<typeof setTimeout> })._t = setTimeout(() => hop?.replaceChildren(), 3500);
}
export function taiLaiDuLieuSp() {
  boNhoSp = null;
  return layDuLieuSp();
}
export function capNhatSoLuongDong(gio: DongGio[], chiSo: number, chenhLech: number, tonKho: number): DongGio[] {
  return gio.map((d, i) => (i === chiSo ? { ...d, sl: Math.max(1, Math.min(tonKho, d.sl + chenhLech, 99)) } : { ...d }));
}
export function xoaDong(gio: DongGio[], chiSo: number): DongGio[] {
  return gio.filter((_, i) => i !== chiSo).map((d) => ({ ...d }));
}
export interface DongGioDayDu { dong: DongGio; sp: SpRutGon; thanhTien: number }
export function tinhTomTatGio(gio: DongGio[], bang: Map<string, SpRutGon>): { dongHopLe: DongGio[]; danhSach: DongGioDayDu[]; soSp: number; tamTinh: number } {
  const dongHopLe: DongGio[] = [];
  const danhSach: DongGioDayDu[] = [];
  let soSp = 0;
  let tamTinh = 0;
  for (const d of gio) {
    const sp = bang.get(d.sku);
    const tonKho = sp ? tonKhoCuaBienThe(sp, d.mau) : 0;
    if (!sp || tonKho <= 0) continue;
    const sl = Math.max(1, Math.min(d.sl, tonKho, 99));
    const dong = { ...d, sl };
    const thanhTien = sp.gia * sl;
    dongHopLe.push(dong);
    danhSach.push({ dong, sp, thanhTien });
    soSp += sl;
    tamTinh += thanhTien;
  }
  return { dongHopLe, danhSach, soSp, tamTinh };
}
export function moTuiTruot(nutKichHoat?: HTMLElement | null) {
  window.dispatchEvent(new CustomEvent('ll:mo-tui-truot', { detail: { nutKichHoat: nutKichHoat ?? null } }));
}
/** Nút thêm nhanh chỉ chuyển trang để chọn màu/size rõ ràng. */
export function ganNutThemNhanh() {
  document.addEventListener('click', (e) => {
    const nut = (e.target as HTMLElement).closest<HTMLElement>('[data-them-gio]');
    if (!nut) return;
    e.preventDefault();
    const d = JSON.parse(nut.dataset.themGio!) as { url: string; mau?: string };
    location.href = d.mau ? taoUrlTheoMau(d.url, d.mau, true) : d.url;
  });
}
