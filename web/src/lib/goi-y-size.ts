// Bảng tham khảo chuẩn tỷ lệ bàn chân người Việt Nam (size 38–44) & công thức quy đổi.

export const BANG_SIZE_CHAN: Readonly<Record<string, number>> = {
  '38': 240,
  '39': 245,
  '40': 250,
  '41': 255,
  '42': 260,
  '43': 265,
  '44': 270,
};

/** Chiều rộng bàn chân tham khảo theo tỷ lệ nhân trắc học người Việt (~39–40% chiều dài). */
export const BANG_RONG_CHAN_VN: Readonly<Record<string, string>> = {
  '38': '9,0 – 9,5 cm',
  '39': '9,5 cm',
  '40': '9,5 – 10,0 cm',
  '41': '10,0 cm',
  '42': '10,0 – 10,5 cm',
  '43': '10,5 cm',
  '44': '10,5 – 11,0 cm',
};

export const CHIEU_DAI_CHAN_MIN_MM = 200;
export const CHIEU_DAI_CHAN_MAX_MM = 320;
const CHENH_GIUA_HAI_CO_MM = 2;
const CONG_PHOM_CHAN_BE_MM = 5;

export interface MucSizeChan {
  size: string;
  chieuDaiMm: number;
  chieuRongThamKhao: string;
}

export interface KetQuaGoiYSize {
  size: string | null;
  ghiChu: string;
}

export type KetQuaDocSoDo =
  | { ok: true; mm: number }
  | { ok: false; loi: string };

const DS_SIZE_CHUAN: readonly MucSizeChan[] = Object.entries(BANG_SIZE_CHAN)
  .map(([size, chieuDaiMm]) => ({
    size,
    chieuDaiMm,
    chieuRongThamKhao: BANG_RONG_CHAN_VN[size] ?? '9,5 – 10,5 cm',
  }))
  .sort((a, b) => a.chieuDaiMm - b.chieuDaiMm);

export const danhSachBangSize = (): readonly MucSizeChan[] => DS_SIZE_CHUAN;

/**
 * Công thức quy đổi size giày chuẩn theo tỷ lệ bàn chân người Việt Nam:
 *   Size VN = làm tròn((Chiều dài bàn chân (cm) + 1,5) × 1,5)
 * Nếu bàn chân bè ngang hoặc mu bàn chân dày (đặc trưng phổ biến của phom chân Việt):
 * cộng thêm 0,5 cm (tương đương +1 size) để mang thoải mái.
 */
export function tinhSizeTheoCongThucVN(chieuDaiMm: number, chanBeHoacMuDay = false): number {
  const chieuDaiHieuDungCm = (chieuDaiMm + (chanBeHoacMuDay ? CONG_PHOM_CHAN_BE_MM : 0)) / 10;
  return Math.round((chieuDaiHieuDungCm + 1.5) * 1.5);
}

/** Định dạng số đo mm sang chuỗi cm kiểu Việt Nam, VD "24,0 cm" hoặc "25,5 cm". */
export function dinhDangCm(mm: number, luonCoThapPhan = false): string {
  const cm = mm / 10;
  const chuoi = luonCoThapPhan ? cm.toFixed(1) : Number(cm.toFixed(1)).toString();
  return `${chuoi.replace('.', ',')} cm`;
}

/**
 * Đọc số đo chiều dài bàn chân người dùng nhập theo cm hoặc mm (VD "25", "25,5", "255").
 * Giá trị < 100 (không ghi đơn vị) được hiểu là cm; kiểm tra hợp lệ trong khoảng 200–320 mm.
 */
export function chuyenSangMm(giaTri: string | number): KetQuaDocSoDo {
  const chuoi = String(giaTri ?? '').trim().replace(/,/g, '.');
  const khop = chuoi.match(/^(\d+(?:\.\d+)?)\s*(cm|mm)?$/i);
  if (!khop) {
    return {
      ok: false,
      loi: 'Vui lòng nhập số đo hợp lệ bằng cm hoặc mm (ví dụ: 25,5 hoặc 255).',
    };
  }

  const so = Number(khop[1]);
  const donVi = khop[2]?.toLowerCase();
  if (!Number.isFinite(so) || so <= 0) {
    return {
      ok: false,
      loi: 'Vui lòng nhập số đo hợp lệ bằng cm hoặc mm (ví dụ: 25,5 hoặc 255).',
    };
  }

  const mmGoc = donVi === 'cm' ? so * 10 : donVi === 'mm' ? so : so < 100 ? so * 10 : so;
  const mm = Math.round(mmGoc * 10) / 10;

  if (mm < CHIEU_DAI_CHAN_MIN_MM || mm > CHIEU_DAI_CHAN_MAX_MM) {
    return {
      ok: false,
      loi: 'Chiều dài bàn chân hợp lệ từ 20 đến 32 cm (200–320 mm). Anh/chị vui lòng kiểm tra lại.',
    };
  }

  return { ok: true, mm };
}

/**
 * Gợi ý size giày/dép theo chiều dài bàn chân (mm) trong danh sách size mà mẫu có.
 * - Chọn size nhỏ nhất có chiều dài ≥ số đo (cộng thêm 5 mm nếu chọn phom chân bè/mu dày).
 * - Nằm giữa 2 cỡ (chênh ≤ 2 mm so với cỡ dưới) → gợi ý cỡ lớn hơn và kèm lưu ý chân bè/mu dày.
 * - Ngoài khoảng của mẫu → không gợi ý, mời nhắn Zalo 035.345.8838.
 */
export function goiYSize(
  mm: number,
  dsSizeCoSan?: readonly string[],
  chanBeHoacMuDay = false
): KetQuaGoiYSize {
  if (!Number.isFinite(mm) || mm < CHIEU_DAI_CHAN_MIN_MM || mm > CHIEU_DAI_CHAN_MAX_MM) {
    return {
      size: null,
      ghiChu: 'Chiều dài bàn chân hợp lệ từ 20 đến 32 cm (200–320 mm). Anh/chị vui lòng kiểm tra lại.',
    };
  }

  const mmTinh = chanBeHoacMuDay ? mm + CONG_PHOM_CHAN_BE_MM : mm;

  const dsCo =
    dsSizeCoSan === undefined
      ? DS_SIZE_CHUAN
      : (() => {
          const tap = new Set(dsSizeCoSan.map((s) => s.trim()));
          return DS_SIZE_CHUAN.filter((m) => tap.has(m.size));
        })();

  if (dsCo.length === 0) {
    return {
      size: null,
      ghiChu: 'Ngoài khoảng size của mẫu này, nhắn Zalo 035.345.8838 để L&L tư vấn.',
    };
  }

  const minMm = dsCo[0]!.chieuDaiMm;
  const maxMm = dsCo[dsCo.length - 1]!.chieuDaiMm;
  if (mmTinh < minMm || mmTinh > maxMm) {
    return {
      size: null,
      ghiChu: 'Ngoài khoảng size của mẫu này, nhắn Zalo 035.345.8838 để L&L tư vấn.',
    };
  }

  const idx = dsCo.findIndex((m) => m.chieuDaiMm >= mmTinh);
  const coChon = dsCo[idx]!;
  const coDuoi = idx > 0 ? dsCo[idx - 1]! : null;

  const coChuan = DS_SIZE_CHUAN.find((m) => m.chieuDaiMm >= mmTinh);
  if (coChuan && coChuan.size !== coChon.size) {
    return {
      size: coChon.size,
      ghiChu: `Mẫu này chưa có size ${coChuan.size}, gợi ý size ${coChon.size}; nếu chân bè/mu dày, nhắn Zalo để L&L tư vấn.`,
    };
  }

  if (chanBeHoacMuDay) {
    return {
      size: coChon.size,
      ghiChu: 'Đã cộng +0,5 cm theo phom chân bè ngang / mu dày chuẩn tỷ lệ người Việt.',
    };
  }

  if (coDuoi && mmTinh > coDuoi.chieuDaiMm && mmTinh - coDuoi.chieuDaiMm <= CHENH_GIUA_HAI_CO_MM) {
    return {
      size: coChon.size,
      ghiChu: 'Nếu chân bè/mu dày, nhắn Zalo để L&L tư vấn.',
    };
  }

  return { size: coChon.size, ghiChu: '' };
}
