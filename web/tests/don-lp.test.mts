import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  boMuaKem,
  datSoLuongMuaKem,
  doiMauMuaKem,
  locSanPhamMuaKem,
  themMuaKem,
  tinhTongDonLP,
  type DongMuaKem,
} from '../src/lib/don-lp.ts';
import { LANDING_PAGES } from '../src/lib/landing-pages.ts';
import { PHI_DICH_VU } from '../src/lib/phi-dich-vu.ts';
import { laySanPham } from '../src/lib/san-pham.ts';

describe('don-lp — gộp dòng và tính tổng đơn Landing Page', () => {
  const lp = LANDING_PAGES.find((x) => x.slug === 'vi-da-nguyen-mieng')!;
  const dsSp = laySanPham();
  const spChinh = dsSp.find((s) => s.sku === lp.sku)!;
  const spViNu = dsSp.find((s) => s.sku === 'VNU.D01')!;
  const spTui = dsSp.find((s) => s.sku === 'TD.D01')!;

  test('locSanPhamMuaKem giữ đúng thứ tự CSV, bỏ sản phẩm chính và sản phẩm hết hàng', () => {
    const kq = locSanPhamMuaKem(dsSp, spChinh.sku);
    const kyVong = dsSp.filter((s) => s.sku !== spChinh.sku && s.tonKho > 0).map((s) => s.sku);
    assert.deepEqual(
      kq.map((s) => s.sku),
      kyVong
    );

    const giaLap = [
      { sku: 'A', tonKho: 10 },
      { sku: 'B', tonKho: 0 },
      { sku: 'C', tonKho: 5, bienThe: [{ mau: 'Đen', tonKho: 0 }, { mau: 'Nâu', tonKho: 2 }] },
      { sku: 'D', tonKho: 5, bienThe: [{ mau: 'Đen', tonKho: 0 }] },
    ];
    assert.deepEqual(
      locSanPhamMuaKem(giaLap, 'A').map((s) => s.sku),
      ['C']
    );
  });

  test('1 sản phẩm chính chưa giảm và nhắc mua thêm từ PHI_DICH_VU', () => {
    const kq = tinhTongDonLP({
      dongChinh: { sku: spChinh.sku, ten: spChinh.ten, mau: spChinh.mau[0], giaBan: spChinh.giaBan, sl: 1 },
      muaKem: [],
      combo: lp.combo,
      thanhToan: 'COD',
    });
    assert.equal(kq.dong.length, 1);
    assert.equal(kq.soSp, 1);
    assert.equal(kq.tamTinh, spChinh.giaBan);
    assert.equal(kq.giamCombo, 0);
    assert.equal(kq.phi.tong, spChinh.giaBan);
    assert.equal(kq.daDatGiam, false);
    assert.equal(
      kq.loiMoiMuaThem,
      `Thêm 1 sản phẩm nữa để được giảm ${PHI_DICH_VU.soTienGiamDon.toLocaleString('vi-VN')}đ cho cả đơn`
    );
  });

  test('thêm 1 ví nữ khác → 2 dòng, giảm 50.000đ, tổng đúng CSV', () => {
    const muaKem = themMuaKem([], {
      sku: spViNu.sku,
      ten: spViNu.ten,
      mau: spViNu.mau[0],
      gia: spViNu.giaBan,
      tonKho: spViNu.tonKho,
    });
    const kq = tinhTongDonLP({
      dongChinh: { sku: spChinh.sku, ten: spChinh.ten, mau: spChinh.mau[0], giaBan: spChinh.giaBan, sl: 1 },
      muaKem,
      combo: lp.combo,
      thanhToan: 'COD',
    });
    const kyVongTong = spChinh.giaBan + spViNu.giaBan - PHI_DICH_VU.soTienGiamDon;
    assert.equal(kq.dong.length, 2);
    assert.deepEqual(
      kq.dong.map((d) => ({ sku: d.sku, sl: d.sl, thanhTien: d.thanhTien })),
      [
        { sku: spChinh.sku, sl: 1, thanhTien: spChinh.giaBan },
        { sku: spViNu.sku, sl: 1, thanhTien: spViNu.giaBan },
      ]
    );
    assert.equal(kq.soSp, 2);
    assert.equal(kq.giamCombo, PHI_DICH_VU.soTienGiamDon);
    assert.equal(kq.phi.tong, kyVongTong);
    assert.equal(kq.daDatGiam, true);
    assert.equal(kq.loiMoiMuaThem, `Đơn đã được giảm ${PHI_DICH_VU.soTienGiamDon.toLocaleString('vi-VN')}đ`);
  });

  test('2 sản phẩm (chính + mua kèm) bật khắc tên & hộp quà: tính phí và cọc theo 2 sản phẩm', () => {
    const muaKem = themMuaKem([], {
      sku: spViNu.sku,
      ten: spViNu.ten,
      mau: spViNu.mau[0],
      gia: spViNu.giaBan,
      tonKho: spViNu.tonKho,
    });
    const kq = tinhTongDonLP({
      dongChinh: { sku: spChinh.sku, ten: spChinh.ten, mau: spChinh.mau[0], giaBan: spChinh.giaBan, sl: 1 },
      muaKem,
      combo: lp.combo,
      khacTen: 'Hoàng Anh',
      hopQua: true,
      thanhToan: 'COD',
    });
    assert.equal(kq.soSp, 2);
    assert.equal(kq.phi.soSpKhac, 2);
    assert.equal(kq.phi.phiKhac, 2 * PHI_DICH_VU.phiKhacTen);
    assert.equal(kq.phi.phiHopQua, 2 * PHI_DICH_VU.phiHopQua);
    assert.equal(kq.phi.tienCoc, 2 * PHI_DICH_VU.cocKhacTen);
    assert.equal(kq.phi.tong, spChinh.giaBan + spViNu.giaBan - PHI_DICH_VU.soTienGiamDon + 100_000 + 60_000);
    assert.equal(kq.phi.codConLai, kq.phi.tong - kq.phi.tienCoc);
  });

  test('gói combo 2 ví chính + 1 túi tài liệu: cộng dồn số lượng và chỉ giảm 50.000đ một lần', () => {
    const muaKem = themMuaKem([], {
      sku: spTui.sku,
      ten: spTui.ten,
      mau: spTui.mau[0],
      gia: spTui.giaBan,
      tonKho: spTui.tonKho,
    });
    const kq = tinhTongDonLP({
      dongChinh: { sku: spChinh.sku, ten: spChinh.ten, mau: spChinh.mau[0], giaBan: spChinh.giaBan, sl: 2 },
      muaKem,
      combo: lp.combo,
      thanhToan: 'CK',
    });
    assert.equal(kq.slChinh, 2);
    assert.equal(kq.soSp, 3);
    assert.equal(kq.giamCombo, PHI_DICH_VU.soTienGiamDon);
    assert.equal(kq.tamTinh, spChinh.giaBan * 2 + spTui.giaBan);
    assert.equal(kq.phi.tong, spChinh.giaBan * 2 + spTui.giaBan - PHI_DICH_VU.soTienGiamDon);
    assert.equal(kq.phi.tienCoc, 0);
    assert.equal(kq.phi.codConLai, 0);
  });

  test('tăng/giảm theo tồn kho màu, đổi màu kẹp tồn kho, và bỏ món trả về như cũ', () => {
    let ds: DongMuaKem[] = [];
    ds = themMuaKem(ds, { sku: 'X', ten: 'Ví X', mau: 'Nâu', gia: 390_000, tonKho: 3 });
    assert.equal(ds[0].sl, 1);

    ds = datSoLuongMuaKem(ds, 'X', 10);
    assert.equal(ds[0].sl, 3, 'kẹp tối đa theo tồn kho màu');

    ds = doiMauMuaKem(ds, 'X', 'Đen', 2);
    assert.equal(ds[0].mau, 'Đen');
    assert.equal(ds[0].sl, 2, 'đổi màu kẹp lại số lượng theo tồn màu mới');

    ds = datSoLuongMuaKem(ds, 'X', 0);
    assert.equal(ds.length, 0, 'giảm về 0 tự bỏ khỏi danh sách');

    ds = themMuaKem(ds, { sku: 'Y', ten: 'Ví Y', mau: 'Đen', gia: 390_000, tonKho: 5 });
    ds = boMuaKem(ds, 'Y');
    assert.equal(ds.length, 0);
  });
});
