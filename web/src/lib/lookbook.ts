// Dữ liệu Lookbook thực tế lấy trực tiếp từ products/products.csv, products/mau-anh.csv và video-theo-mau.json.
// Không tự điền giá hay thông số ngoài nguồn sản phẩm chính.
import fs from 'node:fs';
import path from 'node:path';
import { laySanPham, giaVN, taoUrlTheoMau, type SanPham } from './san-pham.ts';
import { layVideoLookbook, posterChoVideo } from './video-theo-mau.ts';

export interface MucLookbook {
  id: string;
  sku: string;
  nhanNgan: string;
  tieuDe: string;
  mau: string;
  anh: string;
  video: string | null;
  posterVideo: string | null;
  giaBan: number;
  giaGoc: number | null;
  giaHienThi: string;
  giaGocHienThi: string | null;
  moTaNgan: string;
  urlSanPham: string;
  urlDatNhanh: string;
  coVideo: boolean;
}

interface CauHinhLookbook {
  id: string;
  sku: string;
  mau: string;
  nhanNgan: string;
  chiSoAnh: number;
  urlDatNhanh?: string;
}

const DANH_SACH_CHON_LOC: CauHinhLookbook[] = [
  { id: 'vd-nm-navy', sku: 'VD-NM', mau: 'Xanh Navy', nhanNgan: 'Nguyên Miếng', chiSoAnh: 0, urlDatNhanh: '/mua/vi-da-nguyen-mieng' },
  { id: 'vd-sv-navy', sku: 'VD-SV', mau: 'Xanh Navy', nhanNgan: 'Ví Đứng', chiSoAnh: 0, urlDatNhanh: '/mua/vi-dung-slim-vertical' },
  { id: 'vn-sb-den', sku: 'VN-SB', mau: 'Đen', nhanNgan: 'Ví Ngang', chiSoAnh: 0, urlDatNhanh: '/mua/vi-ngang-slim-bifold' },
  { id: 'vd-nm-nau', sku: 'VD-NM', mau: 'Nâu bò', nhanNgan: 'Nâu Bò', chiSoAnh: 0, urlDatNhanh: '/mua/vi-da-nguyen-mieng' },
  { id: 'vd-sv-nau', sku: 'VD-SV', mau: 'Nâu sẫm', nhanNgan: 'Da Nappa', chiSoAnh: 0, urlDatNhanh: '/mua/vi-dung-slim-vertical' },
  { id: 'vn-sb-navy', sku: 'VN-SB', mau: 'Xanh Navy', nhanNgan: 'Slim Bifold', chiSoAnh: 0, urlDatNhanh: '/mua/vi-ngang-slim-bifold' },
  { id: 'tl-ktd', sku: 'TL-KTD', mau: 'Khóa vàng dây xanh thẫm', nhanNgan: 'Thắt Lưng', chiSoAnh: 0 },
];

function kiemTraWebpMacDinh(duongDanWebp: string): boolean {
  const tenTep = path.basename(duongDanWebp);
  const thuMucProducts = process.env.LL_PRODUCTS_DIR
    ? path.resolve(process.env.LL_PRODUCTS_DIR)
    : path.resolve(process.cwd(), '../products');
  return (
    fs.existsSync(path.join(thuMucProducts, 'anh', tenTep)) ||
    fs.existsSync(path.resolve(process.cwd(), 'public/anh-sp', tenTep))
  );
}

export function taoDanhSachLookbook(
  sanPham: SanPham[] = laySanPham(),
  tuyChon?: { coTepWebp?: (duongDanWebp: string) => boolean }
): MucLookbook[] {
  const theoSku = new Map(sanPham.map((s) => [s.sku.toUpperCase(), s]));
  const coTepWebp = tuyChon?.coTepWebp ?? kiemTraWebpMacDinh;
  const ketQua: MucLookbook[] = [];

  for (const cfg of DANH_SACH_CHON_LOC) {
    const sp = theoSku.get(cfg.sku.toUpperCase());
    if (!sp || sp.tonKho <= 0) continue;

    const bienThe = sp.bienThe.find((b) => b.mau.toLowerCase() === cfg.mau.toLowerCase()) ?? sp.bienThe[0];
    const anh = bienThe?.anh[cfg.chiSoAnh] ?? bienThe?.anh[0] ?? sp.anh[0];
    if (!anh) continue;

    const mauChon = bienThe?.mau ?? cfg.mau;
    const urlSanPham = taoUrlTheoMau(sp.url, mauChon, sp.bienThe.length > 1);
    const video = layVideoLookbook(sp.sku, sp.video, undefined, cfg.id);
    const posterVideo = video ? posterChoVideo(video, anh, coTepWebp) : anh;

    ketQua.push({
      id: cfg.id,
      sku: sp.sku,
      nhanNgan: cfg.nhanNgan,
      tieuDe: sp.ten,
      mau: mauChon,
      anh,
      video,
      posterVideo,
      giaBan: sp.giaBan,
      giaGoc: sp.giaGoc,
      giaHienThi: giaVN(sp.giaBan),
      giaGocHienThi: sp.giaGoc && sp.giaGoc > sp.giaBan ? giaVN(sp.giaGoc) : null,
      moTaNgan: sp.moTaNgan,
      urlSanPham,
      urlDatNhanh: cfg.urlDatNhanh ?? urlSanPham,
      coVideo: Boolean(video),
    });
  }

  return ketQua;
}
