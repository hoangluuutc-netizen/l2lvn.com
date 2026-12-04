// Bảng tham khảo chung — CHỜ CHỦ SHOP xác nhận theo phom từng mẫu; sửa số ở đây là cả web đổi theo.

export const BANG_SIZE_CHAN: Readonly<Record<string, number>> = {
  '38': 240,
  '39': 245,
  '40': 250,
  '41': 255,
  '42': 260,
  '43': 265,
  '44': 270,
};

export const CHIEU_DAI_CHAN_MIN_MM = 200;
export const CHIEU_DAI_CHAN_MAX_MM = 320;
const CHENH_GIUA_HAI_CO_MM = 2;

export interface MucSizeChan {
  size: string;
  chieuDaiMm: number;
}

export interface KetQuaGoiYSize {
  size: string | null;
  ghiChu: string;
}

export type KetQuaDocSoDo =
  | { ok: true; mm: number }
  | { ok: false; loi: string };

const DS_SIZE_CHUAN: readonly MucSizeChan[] = Object.entries(BANG_SIZE_CHAN)
  .map(([size, chieuDaiMm]) => ({ size, chieuDaiMm }))
  .sort((a, b) => a.chieuDaiMm - b.chieuDaiMm);

export const danhSachBangSize = (): readonly MucSizeChan[] => DS_SIZE_CHUAN;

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
 * - Chọn size nhỏ nhất có chiều dài ≥ số đo.
 * - Nằm giữa 2 cỡ (chênh ≤ 2 mm so với cỡ dưới) → gợi ý cỡ lớn hơn và kèm lưu ý chân bè/mu dày.
 * - Ngoài khoảng của mẫu → không gợi ý, mời nhắn Zalo 0353 458 838.
 */
export function goiYSize(mm: number, dsSizeCoSan?: readonly string[]): KetQuaGoiYSize {
  if (!Number.isFinite(mm) || mm < CHIEU_DAI_CHAN_MIN_MM || mm > CHIEU_DAI_CHAN_MAX_MM) {
    return {
      size: null,
      ghiChu: 'Chiều dài bàn chân hợp lệ từ 20 đến 32 cm (200–320 mm). Anh/chị vui lòng kiểm tra lại.',
    };
  }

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
      ghiChu: 'Ngoài khoảng size của mẫu này, nhắn Zalo 0353 458 838 để 2Dragon tư vấn.',
    };
  }

  const minMm = dsCo[0]!.chieuDaiMm;
  const maxMm = dsCo[dsCo.length - 1]!.chieuDaiMm;
  if (mm < minMm || mm > maxMm) {
    return {
      size: null,
      ghiChu: 'Ngoài khoảng size của mẫu này, nhắn Zalo 0353 458 838 để 2Dragon tư vấn.',
    };
  }

  const idx = dsCo.findIndex((m) => m.chieuDaiMm >= mm);
  const coChon = dsCo[idx]!;
  const coDuoi = idx > 0 ? dsCo[idx - 1]! : null;

  // Kiểm tra trường hợp cỡ lý tưởng theo bảng chuẩn bị khuyết trên mẫu này
  const coChuan = DS_SIZE_CHUAN.find((m) => m.chieuDaiMm >= mm);
  if (coChuan && coChuan.size !== coChon.size) {
    return {
      size: coChon.size,
      ghiChu: `Mẫu này chưa có size ${coChuan.size}, gợi ý size ${coChon.size}; nếu chân bè/mu dày, nhắn Zalo để 2Dragon tư vấn.`,
    };
  }

  if (coDuoi && mm > coDuoi.chieuDaiMm && mm - coDuoi.chieuDaiMm <= CHENH_GIUA_HAI_CO_MM) {
    return {
      size: coChon.size,
      ghiChu: 'Nếu chân bè/mu dày, nhắn Zalo để 2Dragon tư vấn.',
    };
  }

  return { size: coChon.size, ghiChu: '' };
}
