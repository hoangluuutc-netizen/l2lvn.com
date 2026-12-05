// Chuẩn hóa mô tả & bóc tách thông số kỹ thuật từ dữ liệu sản phẩm (products/products.csv).
import type { SanPham } from './san-pham';

export interface ThongSoTach {
  kichThuoc: string | null;
  cauTao: string | null;
  moTaChiTiet: string;
  chatLieuHienThi: string;
}

/** Chuẩn hóa tên chất liệu hiển thị: giữ chất da bò thật ở dạng sang trọng "Da bò cao cấp". */
export function chuanHoaChatLieu(raw: string): string {
  const s = (raw ?? '').trim();
  if (!s) return 'Da bò cao cấp';
  return s
    .replace(/Da bò thật/g, 'Da bò cao cấp')
    .replace(/da bò thật/g, 'da bò cao cấp');
}

/**
 * Tách thông số kích thước và cấu tạo ngăn từ chuỗi moTaNgan dạng:
 * "Ngang 12 x Cao 10 cm; 01 ngăn lớn + 2 khe đựng thẻ. Da nguyên khối..."
 */
export function tachThongSoSanPham(sp: Pick<SanPham, 'moTaNgan' | 'chatLieu'>): ThongSoTach {
  const goc = (sp.moTaNgan ?? '').trim();
  let kichThuoc: string | null = null;
  let cauTao: string | null = null;
  let moTaChiTiet = goc;

  const khopKichThuoc = goc.match(/^([^;.\n]*\bcm\b[^;.\n]*)[;.]?\s*(.*)$/i);
  if (khopKichThuoc) {
    kichThuoc = khopKichThuoc[1]!.trim();
    const phanConLai = khopKichThuoc[2]!.trim();
    if (phanConLai) {
      const idxCham = phanConLai.indexOf('.');
      if (idxCham > 0) {
        cauTao = phanConLai.slice(0, idxCham).trim();
        moTaChiTiet = phanConLai.slice(idxCham + 1).trim() || phanConLai;
      } else {
        cauTao = phanConLai;
        moTaChiTiet = phanConLai;
      }
    }
  }

  return {
    kichThuoc,
    cauTao,
    moTaChiTiet: moTaChiTiet || goc,
    chatLieuHienThi: chuanHoaChatLieu(sp.chatLieu),
  };
}
