/** Mã giảm giá dùng chung ở giao diện, landing và API đặt hàng.
 * LL838 áp dụng từ 11/12/2026 đến hết 10/03/2027 theo giờ Việt Nam (UTC+7).
 */
export const DANH_SACH_MA_GIAM_GIA = [
  { ma: 'LL838', phanTram: 5, tuNgay: '2026-12-11', denNgay: '2027-03-10' },
] as const;

const chuanMa = (ma: string) => String(ma ?? '').replace(/\s+/g, '').toLocaleUpperCase('vi');
const BAT_DAU = Date.parse('2026-12-11T00:00:00+07:00');
const KET_THUC = Date.parse('2027-03-11T00:00:00+07:00');

export type KetQuaKiemTraMa = { hopLe: true; ma: string; phanTram: number } | { hopLe: false; loi: 'ma-sai' | 'het-han' | 'chua-den-ngay' };

export function kiemTraMa(ma: string, thoiDiem: Date | number = new Date()): KetQuaKiemTraMa {
  const norm = chuanMa(ma);
  const cfg = DANH_SACH_MA_GIAM_GIA.find((m) => m.ma === norm);
  if (!cfg) return { hopLe: false, loi: 'ma-sai' };
  const luc = typeof thoiDiem === 'number' ? thoiDiem : thoiDiem.getTime();
  if (luc < BAT_DAU) return { hopLe: false, loi: 'chua-den-ngay' };
  if (luc >= KET_THUC) return { hopLe: false, loi: 'het-han' };
  return { hopLe: true, ma: cfg.ma, phanTram: cfg.phanTram };
}

export function tinhGiamMa(ma: string, coSo: number, thoiDiem: Date | number = new Date()) {
  const kq = kiemTraMa(ma, thoiDiem);
  if (!kq.hopLe) return { giamMa: 0, maApDung: '', maLoi: kq.loi };
  const giamMa = Math.floor(Math.max(0, Number(coSo) || 0) * kq.phanTram / 100 / 1000) * 1000;
  return { giamMa, maApDung: kq.ma, phanTram: kq.phanTram, maLoi: '' };
}
