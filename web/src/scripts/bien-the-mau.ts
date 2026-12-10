// Hàm thuần xử lý biến thể màu (dùng chung cho trình duyệt, Astro build và unit test — không nhập module Node).

/** Chuyển tên màu tiếng Việt sang dạng slug không dấu cho tham số ?mau= (khớp web/tools/san-pham/ten-mau.mjs). */
export function slugMau(ten: string): string {
  return String(ten ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Chọn biến thể theo tham số ?mau= (hỗ trợ cả slug không dấu lẫn tên đầy đủ); không khớp thì rơi về màu đầu. */
export function timBienTheTheoMau<T extends { mau: string }>(
  bienThe: readonly T[],
  thamSoMau?: string | null
): { bienThe: T | null; chiSo: number } {
  if (!bienThe.length) return { bienThe: null, chiSo: -1 };
  const mucTieu = slugMau(thamSoMau ?? '');
  if (mucTieu) {
    const chiSo = bienThe.findIndex((b) => slugMau(b.mau) === mucTieu);
    if (chiSo >= 0) return { bienThe: bienThe[chiSo], chiSo };
  }
  return { bienThe: bienThe[0], chiSo: 0 };
}

/** Gắn ?mau=<slug> vào đường dẫn sản phẩm khi sản phẩm có nhiều màu. */
export function taoUrlTheoMau(urlGoc: string, tenMau?: string | null, coNhieuMau = true): string {
  if (!coNhieuMau) return urlGoc;
  const slug = slugMau(tenMau ?? '');
  if (!slug) return urlGoc;
  const [phanChinh, hash] = urlGoc.split('#');
  const [pathPart, queryPart] = phanChinh.split('?');
  const params = new URLSearchParams(queryPart ?? '');
  params.set('mau', slug);
  const qs = params.toString();
  return `${pathPart}${qs ? `?${qs}` : ''}${hash !== undefined ? `#${hash}` : ''}`;
}

/** Gom ảnh mọi biến thể màu (tối đa toiDa ảnh, loại trùng, giữ thứ tự từ màu đầu) cho Product JSON-LD. */
export function tongHopAnhJsonLd(
  bienThe: readonly { anh: readonly string[] }[],
  anhMacDinh: readonly string[],
  toiDa = 10
): string[] {
  const ketQua: string[] = [];
  const daCo = new Set<string>();
  const them = (url: string) => {
    const s = (url ?? '').trim();
    if (!s || daCo.has(s) || ketQua.length >= toiDa) return;
    daCo.add(s);
    ketQua.push(s);
  };
  for (const b of bienThe) {
    for (const a of b.anh) them(a);
  }
  for (const a of anhMacDinh) them(a);
  return ketQua;
}

/** Lấy ảnh đại diện (ảnh 1) ứng với màu đang chọn trong giỏ; thiếu biến thể thì dùng ảnh mặc định. */
export function anhDaiDienTheoMau<T extends { mau: string; anh?: string | readonly string[] | null }>(
  bienThe: readonly T[] | undefined,
  tenMau: string | undefined,
  macDinh: string | null
): string | null {
  if (bienThe?.length && tenMau) {
    const mucTieu = slugMau(tenMau);
    const khop = bienThe.find((b) => slugMau(b.mau) === mucTieu);
    if (khop) {
      if (typeof khop.anh === 'string' && khop.anh) return khop.anh;
      if (Array.isArray(khop.anh) && khop.anh[0]) return khop.anh[0];
    }
  }
  return macDinh;
}

/** Lấy tồn kho theo màu đang chọn; thiếu biến thể thì rơi về tồn kho tổng. */
export function tonKhoTheoMau<T extends { mau: string; tonKho: number }>(
  bienThe: readonly T[] | undefined,
  tenMau: string | undefined,
  tonKhoTong: number
): number {
  if (bienThe?.length && tenMau) {
    const mucTieu = slugMau(tenMau);
    const khop = bienThe.find((b) => slugMau(b.mau) === mucTieu);
    if (khop) return Math.max(0, khop.tonKho);
  }
  return Math.max(0, tonKhoTong);
}
