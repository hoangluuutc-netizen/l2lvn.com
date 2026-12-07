// Hệ thống định vị, áp dụng chỉnh sửa văn bản & kiểu dáng riêng cho MỌI phần tử trên MỌI trang.
// Dùng textContent và style properties an toàn tuyệt đối (không innerHTML).
import { GIAO_DIEN, chuanHoaDuongDanTrang, maMauHopLe, type KieuPhanTu } from './giao-dien.ts';

const THE_CHO_PHEP = new Set([
  'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'P', 'LI', 'BLOCKQUOTE', 'DT', 'DD',
  'SPAN', 'STRONG', 'B', 'EM', 'SMALL',
  'A', 'BUTTON', 'SUMMARY', 'LEGEND', 'TH', 'TD', 'FIGCAPTION',
]);

const BO_QUA_SELECTOR = [
  '[data-no-sua-chu]',
  '#chon-mau-nhanh',
  'script', 'style', 'svg', 'noscript', 'input', 'textarea', 'select', 'option',
  '[data-so-gio]', '[data-tam-tinh]', '[data-phi-ship]', '[data-tong-tien]',
  '[data-tom-tat]', '[data-loi]', '[data-loi-chung]', '[data-status]', '[data-thong-bao]',
  '#xem-truoc-khac', '#xem-truoc-da', '#xem-truoc-cty', '[data-goi-y-size="ket-qua"]',
].join(',');

/** Kiểm tra một phần tử có phải là phần tử văn bản lá sửa chữ an toàn. */
export function laPhanTuSuaChuDuoc(el: Element): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (!THE_CHO_PHEP.has(el.tagName)) return false;
  if (el.closest(BO_QUA_SELECTOR)) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  if (el.classList.contains('sr-only')) return false;

  const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  if (text.length < 2) return false;
  if (/^[✦→←•·+\-✕×]+$/.test(text)) return false;

  for (const child of el.children) {
    if (child.tagName !== 'BR') return false;
  }

  return true;
}

/** Tạo đường dẫn DOM ổn định tính từ gốc vùng (header / main / footer / body). */
function taoDuongDanTrongVung(el: HTMLElement, root: HTMLElement): string {
  const parts: string[] = [];
  let cur: HTMLElement | null = el;
  while (cur && cur !== root) {
    const parent: HTMLElement | null = cur.parentElement;
    if (!parent) break;
    const tag = cur.tagName.toLowerCase();
    let idx = 0;
    for (const sib of parent.children) {
      if (sib === cur) break;
      if (sib.tagName === cur.tagName) idx++;
    }
    parts.push(`${tag}[${idx}]`);
    cur = parent;
  }
  return parts.reverse().join('>');
}

/** Tìm lại phần tử DOM từ đường dẫn `tag[idx]>tag[idx]` tương đối với vùng gốc. */
export function timPhanTuTheoKhoa(khoa: string, pathname = location.pathname): HTMLElement | null {
  if (!khoa) return null;
  if (khoa.startsWith('id::')) {
    const id = khoa.slice('id::'.length);
    return id ? document.querySelector<HTMLElement>(`[data-ll-id="${CSS.escape(id)}"]`) : null;
  }
  if (khoa.startsWith('noiDung::')) {
    const truong = khoa.slice('noiDung::'.length);
    return document.querySelector<HTMLElement>(`[data-sua-chu="${CSS.escape(truong)}"]`);
  }

  const segs = khoa.split('::');
  if (segs.length !== 3) return null;
  const [phamVi, vung, duongDan] = segs;
  const trangHienTai = chuanHoaDuongDanTrang(pathname);
  if (phamVi !== 'global' && phamVi !== trangHienTai) return null;

  let root: HTMLElement | null = null;
  if (vung === 'header') root = document.querySelector('header');
  else if (vung === 'footer') root = document.querySelector('footer');
  else if (vung === 'main') root = document.querySelector('main');
  else if (vung === 'body') root = document.body;
  if (!root) return null;
  if (!duongDan) return root;

  let cur: HTMLElement = root;
  for (const step of duongDan.split('>')) {
    const m = step.match(/^([a-z0-9]+)\[(\d+)\]$/i);
    if (!m) return null;
    const tag = m[1]!.toUpperCase();
    const targetIdx = Number(m[2]);
    let seen = 0;
    let found: HTMLElement | null = null;
    for (const child of cur.children) {
      if (child.tagName === tag) {
        if (seen === targetIdx && child instanceof HTMLElement) {
          found = child;
          break;
        }
        seen++;
      }
    }
    if (!found) return null;
    cur = found;
  }
  return cur;
}

/** Trả về khóa định danh duy nhất cho bất kỳ phần tử nào (cả chữ lẫn khung/thẻ/section). */
export function taoKhoaVanBan(el: HTMLElement, pathname = location.pathname): string {
  const fixed = el.dataset.suaChu;
  if (fixed) return `noiDung::${fixed}`;
  const id = el.dataset.llId;
  if (id) return `id::${id}`;

  const header = el.closest('header');
  if (header) return `global::header::${taoDuongDanTrongVung(el, header)}`;
  const footer = el.closest('footer');
  if (footer) return `global::footer::${taoDuongDanTrongVung(el, footer)}`;
  const main = el.closest('main');
  const trang = chuanHoaDuongDanTrang(pathname);
  if (main) return `${trang}::main::${taoDuongDanTrongVung(el, main)}`;
  return `${trang}::body::${taoDuongDanTrongVung(el, document.body)}`;
}

/** Tên hiển thị tiếng Việt dễ hiểu cho loại phần tử đang chọn trong khung Inspector. */
export function tenLoaiPhanTu(el: HTMLElement): string {
  const map: Record<string, string> = {
    H1: 'Tiêu đề chính (H1)',
    H2: 'Tiêu đề mục (H2)',
    H3: 'Tiêu đề nhỏ (H3)',
    P: 'Đoạn văn bản',
    BLOCKQUOTE: 'Trích dẫn / Slogan',
    A: 'Liên kết / Nút dẫn',
    BUTTON: 'Nút bấm',
    SPAN: 'Nhãn chữ',
    STRONG: 'Chữ nhấn đậm',
    B: 'Chữ in đậm',
    LI: 'Mục danh sách',
    SUMMARY: 'Tiêu đề xổ xuống',
    SECTION: 'Khối giao diện (Section)',
    ARTICLE: 'Thẻ nội dung (Card)',
    DIV: 'Khung bố cục',
    HEADER: 'Thanh đầu trang (Header)',
    FOOTER: 'Chân trang (Footer)',
  };
  return map[el.tagName] ?? `Phần tử (${el.tagName.toLowerCase()})`;
}

/** Giữ đúng cỡ chủ shop chọn từ màn hình 1024px trở lên, thu nhỏ dần tới `nhoNhat` trên điện thoại. */
export function coTheoManHinh(px: number, nhoNhat: number): string {
  return px <= nhoNhat ? `${px}px` : `clamp(${nhoNhat}px, ${(px / 10.24).toFixed(3)}vw, ${px}px)`;
}

/** Áp dụng 1 bộ KieuPhanTu lên đúng 1 phần tử DOM (đã kiểm tra giới hạn & mã màu an toàn). */
export function apDungMotKieu(el: HTMLElement, k: KieuPhanTu | undefined): void {
  for (const [property, value] of Object.entries(taoThuocTinhKieu(k))) {
    el.style.setProperty(property, value);
  }
}

/** Tạo map thuộc tính CSS đã kiểm tra dùng chung cho HTML build và Inspector. */
export function taoThuocTinhKieu(k: KieuPhanTu | undefined): Record<string, string> {
  const css: Record<string, string> = {};
  if (!k) return css;
  if (k.color) css.color = maMauHopLe(k.color, '');
  if (k.backgroundColor) css['background-color'] = maMauHopLe(k.backgroundColor, '');
  if (k.fontFamily === 'sans') css['font-family'] = 'var(--font-sans)';
  else if (k.fontFamily === 'serif') css['font-family'] = 'var(--font-serif)';
  if (typeof k.fontSize === 'number' && Number.isFinite(k.fontSize)) {
    const co = Math.max(9, Math.min(110, k.fontSize));
    css['font-size'] = coTheoManHinh(co, co <= 16 ? co : Math.round(16 + (co - 16) * 0.35));
  }
  if (k.fontWeight === '400' || k.fontWeight === '600' || k.fontWeight === '700') css['font-weight'] = k.fontWeight;
  if (k.fontStyle === 'normal' || k.fontStyle === 'italic') css['font-style'] = k.fontStyle;
  if (k.textTransform === 'none' || k.textTransform === 'uppercase') css['text-transform'] = k.textTransform;
  if (k.textAlign === 'left' || k.textAlign === 'center' || k.textAlign === 'right') css['text-align'] = k.textAlign;
  if (typeof k.letterSpacing === 'number' && Number.isFinite(k.letterSpacing)) css['letter-spacing'] = `${Math.max(-0.08, Math.min(0.5, k.letterSpacing))}em`;
  if (typeof k.paddingX === 'number' && Number.isFinite(k.paddingX)) {
    const px = coTheoManHinh(Math.max(0, Math.min(96, k.paddingX)), 16);
    css['padding-left'] = px; css['padding-right'] = px;
  }
  if (typeof k.paddingY === 'number' && Number.isFinite(k.paddingY)) {
    const py = `${Math.max(0, Math.min(96, k.paddingY))}px`;
    css['padding-top'] = py; css['padding-bottom'] = py;
  }
  if (typeof k.borderRadius === 'number' && Number.isFinite(k.borderRadius)) css['border-radius'] = `${Math.max(0, Math.min(48, k.borderRadius))}px`;
  return css;
}

/** Lấy nội dung đã lưu theo mã cố định; nếu chưa có thì dùng chữ mặc định. */
export function chu(ma: string, macDinh: string): string {
  return GIAO_DIEN.vanBanTuyChinh[`id::${ma}`] ?? macDinh;
}

/** Trả style inline theo mã cố định, giữ nguyên phần style do thành phần khai báo. */
export function kieu(ma: string): string {
  const css = taoThuocTinhKieu(GIAO_DIEN.kieuTuyChinh[`id::${ma}`]);
  return Object.entries(css).map(([p, v]) => `${p}:${v}`).join(';');
}

export const kieuTheoMa = kieu;

/** Xóa sạch các thuộc tính inline mà Inspector đã gắn lên phần tử để trả về gốc. */
export function xoaKieuTrenPhanTu(el: HTMLElement): void {
  for (const prop of [
    'color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight',
    'fontStyle', 'textTransform', 'textAlign', 'letterSpacing',
    'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'borderRadius',
  ] as const) {
    el.style[prop] = '';
  }
}

/** Quét toàn bộ phần tử văn bản sửa được trên trang hiện tại (kèm khóa định danh). */
export function quetTatCaPhanTuChu(pathname = location.pathname): { el: HTMLElement; khoa: string; laTruongCoDinh: string | null }[] {
  const ketQua: { el: HTMLElement; khoa: string; laTruongCoDinh: string | null }[] = [];
  const daThem = new Set<HTMLElement>();

  document.querySelectorAll<HTMLElement>('[data-sua-chu]').forEach((el) => {
    const truong = el.dataset.suaChu || null;
    if (truong) {
      daThem.add(el);
      ketQua.push({ el, khoa: `noiDung::${truong}`, laTruongCoDinh: truong });
    }
  });

  const all = document.body.querySelectorAll('*');
  for (const node of all) {
    if (!(node instanceof HTMLElement)) continue;
    if (daThem.has(node)) continue;
    if (!laPhanTuSuaChuDuoc(node)) continue;
    if (node.closest('[data-sua-chu]')) continue;
    daThem.add(node);
    ketQua.push({ el: node, khoa: taoKhoaVanBan(node, pathname), laTruongCoDinh: null });
  }

  return ketQua;
}

/** Áp dụng toàn bộ văn bản tùy chỉnh & kiểu dáng từng phần tử lên trang hiện tại. */
export function apDungTuyChinhToanTrang(
  vanBan: Record<string, string> | undefined,
  kieu: Record<string, KieuPhanTu> | undefined,
  pathname = location.pathname
): void {
  if (vanBan && typeof vanBan === 'object') {
    for (const [khoa, giaTri] of Object.entries(vanBan)) {
      // Bảo vệ tuyệt đối: không bao giờ ghi đè textContent lên thẻ vùng gốc (header/footer/main/body) hoặc container có thẻ con
      if (khoa.endsWith('::')) continue;
      const el = timPhanTuTheoKhoa(khoa, pathname);
      if (el && document.activeElement !== el && (el.dataset.suaChu || laPhanTuSuaChuDuoc(el))) {
        el.textContent = String(giaTri);
      }
    }
  }
  if (kieu && typeof kieu === 'object') {
    for (const [khoa, styleObj] of Object.entries(kieu)) {
      const el = timPhanTuTheoKhoa(khoa, pathname);
      if (el) apDungMotKieu(el, styleObj);
    }
  }
}

/** Giữ tương thích ngược cho tên hàm cũ. */
export const apDungVanBanTuyChinh = (banDo: Record<string, string> | undefined, pathname = location.pathname) =>
  apDungTuyChinhToanTrang(banDo, undefined, pathname);
