// Hàm thuần gộp dòng sản phẩm và tính tổng đơn cho Landing Page (/mua/ và /lp/).
// Dùng chung quy tắc giảm giá và phí dịch vụ từ phi-dich-vu.ts, không viết cứng số tiền.
import { PHI_DICH_VU, tinhGiamTheoSoLuong, tinhPhiDichVu } from './phi-dich-vu.ts';
import type { QuyTacComboLP } from './landing-pages.ts';

export interface DongMuaKem {
  sku: string;
  ten: string;
  mau: string;
  gia: number;
  sl: number;
  tonKho: number;
}

export interface DongDonLP {
  sku: string;
  ten: string;
  mau: string;
  size: string;
  sl: number;
  gia: number;
  thanhTien: number;
}

export interface DongChinhLP {
  sku: string;
  ten: string;
  mau: string;
  giaBan: number;
  sl: number;
}

export interface TinhTongDonLPInput {
  dongChinh: DongChinhLP;
  muaKem: DongMuaKem[];
  combo: QuyTacComboLP;
  khacTen?: string;
  hopQua?: boolean;
  thanhToan: 'COD' | 'CK';
  maGiamGia?: string;
}

export interface KetQuaDonLP {
  dong: DongDonLP[];
  slChinh: number;
  soSp: number;
  tamTinh: number;
  giamCombo: number;
  phi: ReturnType<typeof tinhPhiDichVu>;
  moTaUuDai: string;
  daDatGiam: boolean;
  loiMoiMuaThem: string;
}

const dinhDangVND = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

const kepSoLuong = (slRaw: number, tonKho = 99) => {
  const toiDa = Math.max(0, Math.min(99, Math.floor(Number(tonKho) || 0)));
  if (toiDa <= 0) return 0;
  return Math.max(1, Math.min(toiDa, Math.floor(Number(slRaw) || 1)));
};

/** Lọc sản phẩm còn hàng khác sản phẩm chính của landing, giữ nguyên thứ tự trong CSV. */
export function locSanPhamMuaKem<
  T extends { sku: string; tonKho: number; bienThe?: { mau: string; tonKho: number }[] }
>(danhSach: Iterable<T>, skuChinh: string): T[] {
  const kq: T[] = [];
  for (const sp of danhSach) {
    if (!sp || sp.sku === skuChinh) continue;
    const conHang = sp.bienThe?.length
      ? sp.bienThe.some((b) => b.tonKho > 0)
      : sp.tonKho > 0;
    if (conHang) kq.push(sp);
  }
  return kq;
}

/** Thêm 1 sản phẩm mua kèm (hoặc tăng +1 nếu SKU đã có, giới hạn theo tồn kho màu). */
export function themMuaKem(ds: DongMuaKem[], mon: Omit<DongMuaKem, 'sl'> & { sl?: number }): DongMuaKem[] {
  const toiDa = Math.max(0, Math.min(99, Math.floor(Number(mon.tonKho) || 0)));
  if (toiDa <= 0) return ds.map((d) => ({ ...d }));
  const daCo = ds.find((d) => d.sku === mon.sku);
  if (daCo) {
    return ds.map((d) =>
      d.sku === mon.sku
        ? { ...d, mau: mon.mau, gia: mon.gia, tonKho: mon.tonKho, sl: Math.min(toiDa, d.sl + (mon.sl ?? 1)) }
        : { ...d }
    );
  }
  return [...ds.map((d) => ({ ...d })), { ...mon, sl: kepSoLuong(mon.sl ?? 1, mon.tonKho) }];
}

/** Cập nhật số lượng cho sản phẩm mua kèm; nếu <= 0 thì bỏ khỏi đơn. */
export function datSoLuongMuaKem(ds: DongMuaKem[], sku: string, slMoi: number): DongMuaKem[] {
  const n = Math.floor(Number(slMoi) || 0);
  if (n <= 0) return ds.filter((d) => d.sku !== sku).map((d) => ({ ...d }));
  return ds
    .map((d) => {
      if (d.sku !== sku) return { ...d };
      const sl = kepSoLuong(n, d.tonKho);
      return sl > 0 ? { ...d, sl } : null;
    })
    .filter((d): d is DongMuaKem => d !== null);
}

/** Đổi màu cho sản phẩm mua kèm nếu đang có trong đơn; kẹp số lượng theo tồn kho màu mới. */
export function doiMauMuaKem(ds: DongMuaKem[], sku: string, mauMoi: string, tonKhoMoi: number): DongMuaKem[] {
  return ds
    .map((d) => {
      if (d.sku !== sku) return { ...d };
      const sl = kepSoLuong(d.sl, tonKhoMoi);
      return sl > 0 ? { ...d, mau: mauMoi, tonKho: tonKhoMoi, sl } : null;
    })
    .filter((d): d is DongMuaKem => d !== null);
}

/** Bỏ sản phẩm mua kèm khỏi đơn. */
export function boMuaKem(ds: DongMuaKem[], sku: string): DongMuaKem[] {
  return ds.filter((d) => d.sku !== sku).map((d) => ({ ...d }));
}

/** Gộp dòng chính + các dòng mua kèm và tính toàn bộ tiền, giảm giá, phí, cọc và lời mời. */
export function tinhTongDonLP(input: TinhTongDonLPInput): KetQuaDonLP {
  const slChinh = Math.max(1, Math.min(99, Math.floor(Number(input.dongChinh.sl) || 1)));
  const cacDong: DongDonLP[] = [];

  const gop = (sku: string, ten: string, mau: string, gia: number, sl: number) => {
    const chuanSl = Math.max(0, Math.min(99, Math.floor(Number(sl) || 0)));
    if (chuanSl <= 0) return;
    const co = cacDong.find((d) => d.sku === sku && d.mau === mau && d.size === '');
    if (co) {
      co.sl = Math.min(99, co.sl + chuanSl);
      co.thanhTien = co.gia * co.sl;
    } else {
      cacDong.push({ sku, ten, mau, size: '', sl: chuanSl, gia, thanhTien: gia * chuanSl });
    }
  };

  gop(input.dongChinh.sku, input.dongChinh.ten, input.dongChinh.mau, input.dongChinh.giaBan, slChinh);
  for (const m of input.muaKem) {
    if (!m || m.sl <= 0) continue;
    const slHopLe = kepSoLuong(m.sl, m.tonKho);
    if (slHopLe > 0) gop(m.sku, m.ten, m.mau, m.gia, slHopLe);
  }

  const soSp = cacDong.reduce((tong, d) => tong + d.sl, 0);
  const tamTinh = cacDong.reduce((tong, d) => tong + d.thanhTien, 0);
  const giamCombo = tinhGiamTheoSoLuong(soSp);
  const phi = tinhPhiDichVu({
    tamTinh,
    soSp,
    khacTen: input.khacTen ?? '',
    hopQua: Boolean(input.hopQua),
    thanhToan: input.thanhToan,
    maGiamGia: input.maGiamGia,
  });

  const soTienGiamChu = dinhDangVND(PHI_DICH_VU.soTienGiamDon);
  const phanUuDai: string[] = [/^nhập mã/i.test(input.combo.quaTang) ? input.combo.quaTang : `Tặng ${input.combo.quaTang}`];
  if (giamCombo > 0) {
    phanUuDai.push(`Giảm ${dinhDangVND(giamCombo)} (mua từ ${PHI_DICH_VU.giamTuSoLuong} sản phẩm)`);
  }

  const thieu = Math.max(0, PHI_DICH_VU.giamTuSoLuong - soSp);
  const loiMoiMuaThem =
    thieu > 0
      ? `Thêm ${thieu} sản phẩm nữa để được giảm ${soTienGiamChu} cho cả đơn`
      : `Đơn đã được giảm ${soTienGiamChu}`;

  return {
    dong: cacDong,
    slChinh,
    soSp,
    tamTinh,
    giamCombo,
    phi,
    moTaUuDai: phanUuDai.join(' · '),
    daDatGiam: giamCombo > 0,
    loiMoiMuaThem,
  };
}
