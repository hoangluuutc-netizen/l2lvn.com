// Cấu hình video theo biến thể màu của từng SKU và video riêng cho Lookbook trang chủ.
import duLieuJson from '../data/video-theo-mau.json' with { type: 'json' };
import { slugMau } from '../scripts/bien-the-mau.ts';

export interface CauHinhVideoTheoMau {
  theoMau: Record<string, Record<string, string>>;
  lookbook: Record<string, string>;
  lookbookTheoMuc?: Record<string, string>;
}

export const VIDEO_THEO_MAU: CauHinhVideoTheoMau = {
  theoMau: duLieuJson.theoMau ?? {},
  lookbook: duLieuJson.lookbook ?? {},
  lookbookTheoMuc: (duLieuJson as { lookbookTheoMuc?: Record<string, string> }).lookbookTheoMuc ?? {},
};

/** Chuẩn hóa tên tệp hoặc đường dẫn video thành đường dẫn web `/anh-sp/...`. */
export function chuanHoaDuongDanVideo(video: string | null | undefined): string | null {
  const raw = String(video ?? '').trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw) || raw.startsWith('/')) return raw;
  return `/anh-sp/${raw}`;
}

function timTheoKhoaKhongPhanBietHoaThuong<T>(
  banDo: Record<string, T> | undefined,
  khoa: string
): T | undefined {
  if (!banDo) return undefined;
  if (khoa in banDo) return banDo[khoa];
  const mucTieu = khoa.trim().toUpperCase();
  for (const [k, v] of Object.entries(banDo)) {
    if (k.trim().toUpperCase() === mucTieu) return v;
  }
  return undefined;
}

/** Trả về bảng ánh xạ `slugMau -> đường dẫn video` cho SKU nếu có cấu hình theo màu, ngược lại trả null. */
export function layBangVideoTheoMau(
  sku: string,
  cauHinh: CauHinhVideoTheoMau = VIDEO_THEO_MAU
): Record<string, string> | null {
  const bangMau = timTheoKhoaKhongPhanBietHoaThuong(cauHinh.theoMau, sku);
  if (!bangMau) return null;
  const ketQua: Record<string, string> = {};
  for (const [tenMau, tep] of Object.entries(bangMau)) {
    const slug = slugMau(tenMau);
    const src = chuanHoaDuongDanVideo(tep);
    if (slug && src) ketQua[slug] = src;
  }
  return Object.keys(ketQua).length > 0 ? ketQua : null;
}

/** Chọn video đúng theo màu đang xem; nếu SKU/màu không có trong bảng thì rơi về video mặc định. */
export function layVideoTheoMau(
  sku: string,
  tenMau: string | null | undefined,
  videoMacDinh?: string | null,
  cauHinh: CauHinhVideoTheoMau = VIDEO_THEO_MAU
): string | null {
  const bang = layBangVideoTheoMau(sku, cauHinh);
  const slug = slugMau(tenMau ?? '');
  if (bang && slug && bang[slug]) return bang[slug];
  return chuanHoaDuongDanVideo(videoMacDinh);
}

/** Chọn video riêng cho Lookbook trang chủ (ưu tiên theo mã mục, sau đó theo SKU); không khai báo thì dùng video mặc định của sản phẩm. */
export function layVideoLookbook(
  sku: string,
  videoMacDinh?: string | null,
  cauHinh: CauHinhVideoTheoMau = VIDEO_THEO_MAU,
  maMuc?: string
): string | null {
  if (maMuc) {
    const theoMuc = timTheoKhoaKhongPhanBietHoaThuong(cauHinh.lookbookTheoMuc, maMuc);
    if (theoMuc) {
      const daChuanMuc = chuanHoaDuongDanVideo(theoMuc);
      if (daChuanMuc) return daChuanMuc;
    }
  }
  const rieng = timTheoKhoaKhongPhanBietHoaThuong(cauHinh.lookbook, sku);
  if (rieng) {
    const daChuan = chuanHoaDuongDanVideo(rieng);
    if (daChuan) return daChuan;
  }
  return chuanHoaDuongDanVideo(videoMacDinh);
}

/**
 * Chọn ảnh bìa (poster) tổng quát cho video:
 * - Nếu tệp kết thúc bằng `-doc.mp4` (hoặc `-doc.webm`) và có tệp `.webp` cùng tên thì dùng tệp `.webp` đó.
 * - Ngược lại dùng ảnh sản phẩm mặc định `anhMacDinh`.
 */
export function posterChoVideo(
  videoSrc: string | null | undefined,
  anhMacDinh: string,
  coTepWebp?: (duongDanWebp: string) => boolean
): string {
  const v = chuanHoaDuongDanVideo(videoSrc);
  if (!v || !/-doc\.(mp4|webm)$/i.test(v)) return anhMacDinh;
  const ungVien = v.replace(/\.(mp4|webm)$/i, '.webp');
  if (coTepWebp && !coTepWebp(ungVien)) return anhMacDinh;
  return ungVien;
}
