import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { LANDING_PAGES, tinhGiaComboLP } from '../src/lib/landing-pages.ts';
import { laySanPham } from '../src/lib/san-pham.ts';

describe('Landing Page Hướng C (VN.UW.N01)', () => {
  const lp = LANDING_PAGES.find((x) => x.slug === 'vi-da-nguyen-khoi')!;
  const sp = laySanPham().find((s) => s.sku === lp.sku)!;

  test('khớp sản phẩm thật VN.UW.N01 từ products.csv', () => {
    assert.ok(lp);
    assert.ok(sp);
    assert.equal(sp.giaBan, 390000);
    assert.equal(lp.tieuDeChinh, 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI');
  });

  test('tính đúng giá combo: 1 ví 390k + tặng túi lì xì; 2 ví giảm 50k = 730k; 3 ví giảm 50k = 1.120k', () => {
    const k1 = tinhGiaComboLP(sp.giaBan, 1, lp.combo);
    assert.equal(k1.giamCombo, 0);
    assert.equal(k1.tongThanhToan, 390000);
    assert.match(k1.moTaUuDai, /túi đựng phong bao lì xì/i);

    const k2 = tinhGiaComboLP(sp.giaBan, 2, lp.combo);
    assert.equal(k2.tamTinhGoc, 780000);
    assert.equal(k2.giamCombo, 50000);
    assert.equal(k2.tongThanhToan, 730000);

    const k3 = tinhGiaComboLP(sp.giaBan, 3, lp.combo);
    assert.equal(k3.tamTinhGoc, 1170000);
    assert.equal(k3.giamCombo, 50000);
    assert.equal(k3.tongThanhToan, 1120000);
  });

  test('nội dung Landing Page không có từ cấm quảng cáo', () => {
    assert.doesNotMatch(JSON.stringify(lp), /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
  });
});
