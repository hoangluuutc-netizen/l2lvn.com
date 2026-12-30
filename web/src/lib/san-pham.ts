// Đọc sản phẩm từ products/products.csv — nguồn dữ liệu DUY NHẤT về giá, màu, size, chất liệu, tồn kho.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { slugMau, timBienTheTheoMau, taoUrlTheoMau, tongHopAnhJsonLd } from '../scripts/bien-the-mau.ts';

export { slugMau, timBienTheTheoMau, taoUrlTheoMau, tongHopAnhJsonLd };

export type MaDanhMuc = 'vi-da-nam' | 'vi-da-nu' | 'that-lung' | 'giay' | 'dep' | 'tui-dung-tai-lieu' | 'cap-da';
export type Hinh = 'vi' | 'vinu' | 'thatlung' | 'giay' | 'dep' | 'tui' | 'cap';

export interface DanhMuc {
  slug: MaDanhMuc;
  ten: string;
  hinh: Hinh;
  moTa: string;
  coSize: boolean; // giày/dép chọn size
  tieuDeCauChuyen?: string;
  cauChuyen?: string;
}

export const DANH_MUC: DanhMuc[] = [
  {
    slug: 'vi-da-nam',
    ten: 'Ví da nam',
    hinh: 'vi',
    moTa: 'Chế tác từ một tấm da bò cao cấp, cắt liền mạch, gấp nếp nguyên miếng vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
    coSize: false,
    tieuDeCauChuyen: 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI',
    cauChuyen: 'Chế tác từ một tấm da bò cao cấp, cắt liền mạch, gấp nếp nguyên miếng vững chãi. Không chắp vá, không thỏa hiệp – càng tối giản, càng bền bỉ. Một tuyệt tác thủ công dành cho Quý ông trân trọng sự nguyên bản.',
  },
  { slug: 'vi-da-nu', ten: 'Ví da nữ', hinh: 'vinu', moTa: 'Ví dài, ví gập, ví cầm tay đồ da cao cấp — nhỏ gọn, thanh lịch.', coSize: false },
  { slug: 'that-lung', ten: 'Thắt lưng', hinh: 'thatlung', moTa: 'Thắt lưng nam da bò, khóa tự động, dây không đục lỗ.', coSize: false },
  { slug: 'giay', ten: 'Giày', hinh: 'giay', moTa: 'Giày lười, giày tây, giày cổ lửng đồ da cao cấp — chuẩn tỷ lệ size người Việt.', coSize: true },
  { slug: 'dep', ten: 'Dép', hinh: 'dep', moTa: 'Dép quai ngang, quai chéo, sandal đồ da cao cấp — êm chân, dễ phối.', coSize: true },
  { slug: 'tui-dung-tai-lieu', ten: 'Túi đựng tài liệu', hinh: 'tui', moTa: 'Túi A4, túi hồ sơ, túi laptop đồ da cao cấp cho người đi làm.', coSize: false },
  { slug: 'cap-da', ten: 'Cặp da', hinh: 'cap', moTa: 'Cặp công sở, cặp đeo chéo, cặp laptop — đứng dáng, bền màu theo năm tháng.', coSize: false },
];

export const KHOANG_GIA = [
  { slug: 'duoi-700', ten: 'Dưới 700.000đ', tu: 0, den: 699_999 },
  { slug: '700-1500', ten: '700.000đ – 1.500.000đ', tu: 700_000, den: 1_500_000 },
  { slug: 'tren-1500', ten: 'Trên 1.500.000đ', tu: 1_500_001, den: Infinity },
] as const;

const MA_MAU: Record<string, string> = {
  'đen': '#1C1410', 'nâu bò': '#8A5A2B', 'nâu sẫm': '#4A2E1A', 'bò sáng': '#B98352', 'kem': '#E9DCC0',
  'xanh navy': '#1B2A4A', 'xanh rêu': '#1E6B3A', 'đỏ rượu': '#6E1F2A', 'hồng đất': '#B97765', 'xám': '#8A8A86', 'trắng': '#FFFFFF', 'vàng bò': '#C79A4E',
  'khóa vàng dây xanh thẫm': '#1B2A4A', 'khóa đen dây đen': '#1C1410',
};
export const maMau = (ten: string) => MA_MAU[ten.trim().toLowerCase()] ?? '#B8A88E';

export type BienTheMau = { mau: string; maMau: string; tonKho: number; anh: string[] };

export interface SanPham {
  sku: string;
  ten: string;
  danhMuc: DanhMuc;
  giaBan: number;
  giaGoc: number | null;
  phanTramGiam: number | null;
  mau: string[];
  bienThe: BienTheMau[];
  size: string[];
  chatLieu: string;
  xuatXu: string;
  tonKho: number;
  khacTen: boolean;
  anh: string[]; // đường dẫn ảnh đã sẵn trên web, rỗng = dùng hình minh họa
  video: string | null;
  moTaNgan: string;
  laMau: boolean;
  url: string;
}

const tachDanh = (s: string) => s.split('|').map((x) => x.trim()).filter(Boolean);

function timDanhMuc(ten: string): DanhMuc {
  const t = ten.trim().toLowerCase();
  const dm = DANH_MUC.find((d) => d.ten.toLowerCase() === t || d.slug === t);
  if (!dm) throw new Error(`products.csv: danh mục không hợp lệ "${ten}". Dùng: ${DANH_MUC.map((d) => d.ten).join(', ')}`);
  return dm;
}

export function docXuatXu(dong: Record<string, string | undefined>): string {
  return (dong.xuat_xu ?? '').trim();
}

function docSo(s: string, cot: string, sku: string): number | null {
  const t = (s ?? '').replace(/[.\s,đ]/g, '');
  if (!t) return null;
  const n = Number(t);
  if (!Number.isFinite(n)) throw new Error(`products.csv: ${sku} cột ${cot} không phải số: "${s}"`);
  return n;
}

const boNhoTheoThuMuc = new Map<string, SanPham[]>();

export function laySanPham(thuMucTuyChon?: string): SanPham[] {
  const thuMucProducts = thuMucTuyChon
    ? path.resolve(thuMucTuyChon)
    : process.env.LL_PRODUCTS_DIR
      ? path.resolve(process.env.LL_PRODUCTS_DIR)
      : path.resolve(process.cwd(), '../products');
  const daCo = boNhoTheoThuMuc.get(thuMucProducts);
  if (daCo) return daCo;
  const file = path.join(thuMucProducts, 'products.csv');
  const dong: Record<string, string>[] = parse(fs.readFileSync(file, 'utf8'), {
    columns: true, skip_empty_lines: true, trim: true, bom: true,
  });
  const fileMauAnh = path.join(thuMucProducts, 'mau-anh.csv');
  const dongMauAnh: Record<string, string>[] = fs.existsSync(fileMauAnh)
    ? parse(fs.readFileSync(fileMauAnh, 'utf8'), { columns: true, skip_empty_lines: true, trim: true, bom: true })
    : [];
  const bienTheTheoSku = new Map<string, { thuTu: number; chiSo: number; muc: BienTheMau }[]>();
  dongMauAnh.forEach((mau, chiSo) => {
    const sku = (mau.sku ?? '').trim();
    const danhSach = bienTheTheoSku.get(sku) ?? [];
    const thuTuSo = Number(mau.thu_tu);
    danhSach.push({
      thuTu: Number.isFinite(thuTuSo) && mau.thu_tu !== '' ? thuTuSo : chiSo + 1,
      chiSo,
      muc: {
        mau: (mau.mau ?? '').trim(),
        maMau: maMau((mau.mau ?? '').trim()),
        tonKho: docSo(mau.ton_kho ?? '', 'ton_kho', sku) ?? 0,
        anh: tachDanh(mau.anh ?? '').map((a) => (a.startsWith('http') ? a : `/anh-sp/${a}`)),
      },
    });
    bienTheTheoSku.set(sku, danhSach);
  });
  const ketQua = dong.map((d) => {
    const sku = d.sku;
    const giaBan = docSo(d.gia_ban, 'gia_ban', sku);
    if (giaBan === null) throw new Error(`products.csv: ${sku} thiếu gia_ban`);
    const giaGocRaw = docSo(d.gia_goc, 'gia_goc', sku);
    const giaGoc = giaGocRaw && giaGocRaw > giaBan ? giaGocRaw : null;
    const danhMuc = timDanhMuc(d.danh_muc);
    const size = tachDanh(d.size ?? '');
    if (danhMuc.coSize && !size.length) throw new Error(`products.csv: ${sku} (${danhMuc.ten}) cần cột size, ví dụ 38|39|40`);
    const video = (d.video ?? '').trim();
    const mau = tachDanh(d.mau ?? '');
    const dsRaw = bienTheTheoSku.get(sku);
    const bienThe: BienTheMau[] = dsRaw
      ? [...dsRaw].sort((a, b) => a.thuTu - b.thuTu || a.chiSo - b.chiSo).map((x) => x.muc)
      : (mau.length ? [{
        mau: mau[0], maMau: maMau(mau[0]), tonKho: docSo(d.ton_kho, 'ton_kho', sku) ?? 0,
        anh: tachDanh(d.anh ?? '').map((a) => (a.startsWith('http') ? a : `/anh-sp/${a}`)),
      }] : []);
    return {
      sku,
      ten: d.ten,
      danhMuc,
      giaBan,
      giaGoc,
      phanTramGiam: giaGoc ? Math.round((1 - giaBan / giaGoc) * 100) : null,
      mau: bienThe.length ? bienThe.map((b) => b.mau) : mau,
      bienThe,
      size,
      chatLieu: d.chat_lieu ?? '',
      xuatXu: docXuatXu(d),
      tonKho: docSo(d.ton_kho, 'ton_kho', sku) ?? 0,
      khacTen: /^(co|có|x|1|yes)$/i.test((d.khac_ten ?? '').trim()),
      anh: tachDanh(d.anh ?? '').map((a) => (a.startsWith('http') ? a : `/anh-sp/${a}`)),
      video: video ? (video.startsWith('http') ? video : `/anh-sp/${video}`) : null,
      moTaNgan: d.mo_ta_ngan ?? '',
      laMau: sku.toUpperCase().startsWith('MAU-'),
      url: `/san-pham/${sku.toLowerCase()}`,
    } satisfies SanPham;
  });
  boNhoTheoThuMuc.set(thuMucProducts, ketQua);
  return ketQua;
}

export const coDuLieuMau = () => laySanPham().some((s) => s.laMau);

/** Cho biết hiện có sản phẩm nào đang bật dịch vụ khắc tên. */
export const coKhacTen = (sanPham: SanPham[] = laySanPham()) => sanPham.some((s) => s.khacTen);

/** Chỉ trả về danh mục có ít nhất một sản phẩm trong products.csv, kể cả khi đã hết hàng. */
export function layDanhMucCoSanPham(sanPham = laySanPham()): DanhMuc[] {
  const tap = new Set(sanPham.map((s) => s.danhMuc.slug));
  return DANH_MUC.filter((d) => tap.has(d.slug));
}

/** Danh mục có sản phẩm cần hướng dẫn chọn size hoặc đo thắt lưng. */
export function coDanhMucCanHuongDanSize(sanPham = laySanPham()): boolean {
  return sanPham.some((s) => s.danhMuc.coSize || s.danhMuc.slug === 'that-lung');
}

export const giaVN = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

export const khoangGiaCua = (sp: SanPham) => KHOANG_GIA.find((k) => sp.giaBan >= k.tu && sp.giaBan <= k.den)!.slug;

/** Mô tả size gọn cho thẻ sản phẩm, ví dụ "Size 38–44". */
export const nhanSize = (sp: SanPham) => (sp.size.length ? `Size ${sp.size[0]}${sp.size.length > 1 ? '–' + sp.size[sp.size.length - 1] : ''}` : '');
