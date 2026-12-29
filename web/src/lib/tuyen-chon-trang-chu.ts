// Hàm thuần sắp xếp danh sách thẻ sản phẩm cho mục "Tuyển chọn mới nhất" ở trang chủ.
// Không phụ thuộc fs/Node để dùng chung cho build và kiểm thử đơn vị.
import { slugMau } from '../scripts/bien-the-mau.ts';
import type { MaDanhMuc, SanPham } from './san-pham.ts';

export interface CauHinhMucTuyenChon {
  sku: string;
  mauUuTien?: string;
  /** Tách riêng một thẻ cho đúng biến thể màu này (ví dụ TL-KTD tách 2 thẻ khóa vàng / khóa đen). */
  tachMau?: boolean;
}

export interface TheTuyenChonTrangChu {
  idThe: string;
  sp: SanPham;
  mauUuTien?: string;
  tachMau: boolean;
  hetHangThe: boolean;
  maChuyenTrang: string;
}

/** Thứ tự cố định đã duyệt cho mục "Tuyển chọn mới nhất" ở trang chủ (10 thẻ với dữ liệu hiện tại). */
export const THU_TU_TUYEN_CHON_TRANG_CHU: readonly CauHinhMucTuyenChon[] = [
  { sku: 'VD-NM', mauUuTien: 'Nâu bò' },
  { sku: 'VD-SV', mauUuTien: 'Xanh Navy' },
  { sku: 'VN-SB', mauUuTien: 'Đen' },
  { sku: 'VN.UW.N01' },
  { sku: 'VNU.D01' },
  { sku: 'VNU.D02' },
  { sku: 'TL-KTD', mauUuTien: 'Khóa vàng dây xanh thẫm', tachMau: true },
  { sku: 'TL-KTD', mauUuTien: 'Khóa đen dây đen', tachMau: true },
  { sku: 'TD.D01' },
  { sku: 'CD-LT' },
];

/** Thứ tự nhóm ưu tiên cho các SKU mới chưa khai báo: ví nam → ví nữ → thắt lưng → còn lại. */
export function thuTuNhomDanhMucTrangChu(slugDanhMuc: MaDanhMuc | string): number {
  switch (slugDanhMuc) {
    case 'vi-da-nam':
      return 0;
    case 'vi-da-nu':
      return 1;
    case 'that-lung':
      return 2;
    default:
      return 3;
  }
}

function taoMaChuyenTrangGoc(sku: string): string {
  return `sp-anh-${sku.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

/**
 * Dựng danh sách thẻ cho mục "Tuyển chọn mới nhất" ở trang chủ:
 * - Các mục đã khai báo đứng đầu đúng thứ tự; SKU hoặc mẫu đã gỡ khỏi CSV thì tự mất.
 * - Các SKU mới chưa khai báo tự nối tiếp phía sau theo nhóm: ví nam → ví nữ → thắt lưng → còn lại.
 * - Sản phẩm (hoặc mẫu tách riêng) hết hàng vẫn hiện để hiển thị nhãn "Tạm hết hàng" sẵn có.
 * - Mỗi thẻ nhận `maChuyenTrang` duy nhất để không trùng `view-transition-name`.
 */
export function xepTuyenChonTrangChu(
  danhSachSp: readonly SanPham[],
  cauHinhThuTu: readonly CauHinhMucTuyenChon[] = THU_TU_TUYEN_CHON_TRANG_CHU
): TheTuyenChonTrangChu[] {
  const theoSku = new Map<string, SanPham>();
  for (const sp of danhSachSp) {
    theoSku.set(sp.sku.trim().toUpperCase(), sp);
  }

  const skuDaXuat = new Set<string>();
  const daDungChuyenTrang = new Set<string>();
  const ketQua: TheTuyenChonTrangChu[] = [];

  const capMaChuyenTrang = (sku: string, mauUuTien?: string): string => {
    const goc = taoMaChuyenTrangGoc(sku);
    if (!daDungChuyenTrang.has(goc)) {
      daDungChuyenTrang.add(goc);
      return goc;
    }
    const hauTo = slugMau(mauUuTien ?? '') || String(daDungChuyenTrang.size + 1);
    let ungVien = `${goc}-${hauTo}`;
    let dem = 2;
    while (daDungChuyenTrang.has(ungVien)) {
      ungVien = `${goc}-${hauTo}-${dem}`;
      dem += 1;
    }
    daDungChuyenTrang.add(ungVien);
    return ungVien;
  };

  for (const muc of cauHinhThuTu) {
    const maSku = muc.sku.trim().toUpperCase();
    const sp = theoSku.get(maSku);
    if (!sp) continue;

    const tachMau = Boolean(muc.tachMau);
    let bienTheKhop = undefined;
    if (muc.mauUuTien && sp.bienThe.length > 0) {
      const slugMucTieu = slugMau(muc.mauUuTien);
      bienTheKhop = sp.bienThe.find((b) => slugMau(b.mau) === slugMucTieu);
      if (tachMau && !bienTheKhop) continue;
    } else if (tachMau && muc.mauUuTien) {
      const slugMucTieu = slugMau(muc.mauUuTien);
      if (!sp.mau.some((m) => slugMau(m) === slugMucTieu)) continue;
    }

    const mauChon = bienTheKhop?.mau ?? muc.mauUuTien;
    const hetHangThe =
      sp.tonKho <= 0 || Boolean(tachMau && bienTheKhop && bienTheKhop.tonKho <= 0);
    const idThe = tachMau && mauChon ? `${sp.sku}::${slugMau(mauChon)}` : sp.sku;

    ketQua.push({
      idThe,
      sp,
      mauUuTien: mauChon,
      tachMau,
      hetHangThe,
      maChuyenTrang: capMaChuyenTrang(sp.sku, mauChon),
    });
    skuDaXuat.add(maSku);
  }

  const chuaKhaiBao = danhSachSp
    .map((sp, chiSoGoc) => ({ sp, chiSoGoc }))
    .filter(({ sp }) => !skuDaXuat.has(sp.sku.trim().toUpperCase()))
    .sort((a, b) => {
      const nhomA = thuTuNhomDanhMucTrangChu(a.sp.danhMuc.slug);
      const nhomB = thuTuNhomDanhMucTrangChu(b.sp.danhMuc.slug);
      return nhomA - nhomB || a.chiSoGoc - b.chiSoGoc;
    });

  for (const { sp } of chuaKhaiBao) {
    ketQua.push({
      idThe: sp.sku,
      sp,
      mauUuTien: undefined,
      tachMau: false,
      hetHangThe: sp.tonKho <= 0,
      maChuyenTrang: capMaChuyenTrang(sp.sku),
    });
  }

  return ketQua;
}
