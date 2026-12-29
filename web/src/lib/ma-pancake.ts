// Bảng nối duy nhất giữa mã mẫu trên Pancake POS (ghép Shopee/TikTok) và biến thể sản phẩm trên web.
// Mã dạng chuẩn của web (`SKU|Màu|Size`) giữ nguyên hành vi cũ; mã lạ khác (ví dụ `XD-CN-KC-NA`) bị bỏ qua.

export interface DongNoiPancake {
  readonly maPancake: string;
  readonly sku: string;
  readonly mau: string;
  readonly size: string;
}

export interface BienTheDaPhanTich {
  sku: string;
  mau: string;
  size: string;
  khoaTon: string;
}

export const BANG_NOI_MA_PANCAKE: readonly DongNoiPancake[] = [
  { maPancake: 'TL-KV-XT', sku: 'TL-KTD', mau: 'Khóa vàng dây xanh thẫm', size: '' },
  { maPancake: 'TL-KD-DE', sku: 'TL-KTD', mau: 'Khóa đen dây đen', size: '' },
];

const chuanSoSanh = (s: string) => String(s ?? '').trim().toLocaleLowerCase('vi').replace(/\s+/g, ' ');

const theoMaPancake = new Map<string, DongNoiPancake>(
  BANG_NOI_MA_PANCAKE.map((d) => [chuanSoSanh(d.maPancake), d]),
);

const khoaWeb = (sku: string, mau: string, size: string) => {
  const m = mau.trim() === 'MAC-DINH' ? '' : mau;
  const sz = size.trim() === 'MAC-DINH' ? '' : size;
  return `${chuanSoSanh(sku)}|${chuanSoSanh(m)}|${chuanSoSanh(sz)}`;
};

const theoKhoaWeb = new Map<string, string>(
  BANG_NOI_MA_PANCAKE.map((d) => [khoaWeb(d.sku, d.mau, d.size), d.maPancake]),
);

/** Tra từ mã mẫu Pancake (không phân biệt hoa thường, bỏ khoảng trắng đầu cuối) sang biến thể web. */
export function traMaWebTuPancake(maPancake: string | null | undefined): BienTheDaPhanTich | null {
  const d = theoMaPancake.get(chuanSoSanh(String(maPancake ?? '')));
  if (!d) return null;
  return {
    sku: d.sku,
    mau: d.mau,
    size: d.size,
    khoaTon: `${d.sku}|${d.mau}|${d.size}`,
  };
}

/** Tra từ dòng hàng web sang mã mẫu Pancake nếu sản phẩm nằm trong bảng nối; trả null nếu dùng dạng cũ `SKU|Màu|Size`. */
export function traMaPancakeTuWeb(d: { sku: string; mau?: string; size?: string }): string | null {
  return theoKhoaWeb.get(khoaWeb(d.sku, d.mau ?? '', d.size ?? '')) ?? null;
}

/** Phân tích mã biến thể từ Pancake (bảng nối hoặc dạng cũ `SKU|Màu|Size`); trả null nếu là mã lạ. */
export function phanTichMaBienThePancake(ma: string | null | undefined): BienTheDaPhanTich | null {
  const s = String(ma ?? '').trim();
  if (!s) return null;
  const tuBang = traMaWebTuPancake(s);
  if (tuBang) return tuBang;
  const p = s.split('|');
  if (p.length !== 3 || !p.every((x) => x.trim().length > 0)) return null;
  const sku = p[0]!.trim();
  const mau = p[1]!.trim() === 'MAC-DINH' ? '' : p[1]!.trim();
  const size = p[2]!.trim() === 'MAC-DINH' ? '' : p[2]!.trim();
  return { sku, mau, size, khoaTon: `${sku}|${mau}|${size}` };
}
