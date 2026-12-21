// Dữ liệu Lookbook thực tế lấy trực tiếp từ products/products.csv và products/mau-anh.csv.
// Không tự điền giá hay thông số ngoài nguồn sản phẩm chính.
import { laySanPham, giaVN, taoUrlTheoMau, type SanPham } from './san-pham.ts';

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
];

export function taoDanhSachLookbook(sanPham: SanPham[] = laySanPham()): MucLookbook[] {
  const theoSku = new Map(sanPham.map((s) => [s.sku.toUpperCase(), s]));
  const ketQua: MucLookbook[] = [];

  for (const cfg of DANH_SACH_CHON_LOC) {
    const sp = theoSku.get(cfg.sku.toUpperCase());
    if (!sp || sp.tonKho <= 0) continue;

    const bienThe = sp.bienThe.find((b) => b.mau.toLowerCase() === cfg.mau.toLowerCase()) ?? sp.bienThe[0];
    const anh = bienThe?.anh[cfg.chiSoAnh] ?? bienThe?.anh[0] ?? sp.anh[0];
    if (!anh) continue;

    const mauChon = bienThe?.mau ?? cfg.mau;
    const urlSanPham = taoUrlTheoMau(sp.url, mauChon, sp.bienThe.length > 1);
    const posterVideo = sp.video?.endsWith('vi-nguyen-mieng-doc.mp4')
      ? '/anh-sp/vi-nguyen-mieng-doc.webp'
      : anh;

    ketQua.push({
      id: cfg.id,
      sku: sp.sku,
      nhanNgan: cfg.nhanNgan,
      tieuDe: sp.ten,
      mau: mauChon,
      anh,
      video: sp.video,
      posterVideo,
      giaBan: sp.giaBan,
      giaGoc: sp.giaGoc,
      giaHienThi: giaVN(sp.giaBan),
      giaGocHienThi: sp.giaGoc && sp.giaGoc > sp.giaBan ? giaVN(sp.giaGoc) : null,
      moTaNgan: sp.moTaNgan,
      urlSanPham,
      urlDatNhanh: cfg.urlDatNhanh ?? urlSanPham,
      coVideo: Boolean(sp.video),
    });
  }

  return ketQua;
}
