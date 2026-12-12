import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LANDING_PAGES, tinhGiaComboLP } from '../src/lib/landing-pages.ts';
import { giaVN, laySanPham } from '../src/lib/san-pham.ts';
import { SHOP } from '../src/lib/shop.ts';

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

  test('HTML build /mua/vi-da-nguyen-khoi và /lp/vi-da-nguyen-khoi đạt cấu trúc và luật nội dung', (t) => {
    const dist = path.join(process.cwd(), 'dist');
    const muaFile = path.join(dist, 'mua', 'vi-da-nguyen-khoi.html');
    const lpFile = path.join(dist, 'lp', 'vi-da-nguyen-khoi.html');
    if (!fs.existsSync(muaFile) || !fs.existsSync(lpFile)) {
      t.skip('Chạy npm run build để kiểm tra HTML Landing Page.');
      return;
    }

    const muaHtml = fs.readFileSync(muaFile, 'utf8');
    const muaMain = muaHtml.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
    assert.match(muaHtml, /<meta name="robots" content="noindex, nofollow"/);
    assert.match(muaMain, /<h1[^>]*>[\s\S]*?Ví da bò nguyên miếng, không đường may[\s\S]*?<\/h1>/);
    assert.ok(muaMain.includes(giaVN(sp.giaBan)), `thiếu giá bán ${giaVN(sp.giaBan)}`);
    if (sp.giaGoc && sp.giaGoc > sp.giaBan) {
      assert.ok(muaMain.includes(giaVN(sp.giaGoc)), `thiếu giá gốc ${giaVN(sp.giaGoc)}`);
      assert.ok(muaMain.includes(`Tiết kiệm ${giaVN(sp.giaGoc - sp.giaBan)}`));
    }
    assert.match(muaMain, /href="\/chinh-sach\/doi-tra"/);
    assert.ok(muaMain.includes(SHOP.phapLy.diaChiDayDu), 'thiếu địa chỉ showroom đầy đủ');
    assert.doesNotMatch(muaMain, /data-mua-danh-gia/, 'khối đánh giá phải ẩn khi danhGia rỗng');
    assert.doesNotMatch(muaMain, /bảo hành đường may/i, 'không ghi bảo hành đường may cho ví không đường may');
    assert.doesNotMatch(muaMain, /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|bán chạy|chỉ còn\s+\d/i);
    assert.match(muaMain, /loading="eager"[^>]*fetchpriority="high"|fetchpriority="high"[^>]*loading="eager"/);
    for (const n of [1, 2, 3, 4]) {
      assert.ok(muaMain.includes(`vn-uw-n01-${n}.webp`), `thiếu ảnh vn-uw-n01-${n}.webp`);
    }

    const lpHtml = fs.readFileSync(lpFile, 'utf8');
    assert.doesNotMatch(lpHtml, /name="robots" content="noindex/);
    assert.match(lpHtml, /data-lp-form/);
    assert.match(lpHtml, /name="dongY"[^>]*checked|checked[^>]*name="dongY"/);
    assert.match(muaMain, /name="dongY"[^>]*checked|checked[^>]*name="dongY"/);
    assert.match(muaMain, /<details[^>]*data-lp-tuy-chon(?![^>]*\bopen\b)/);
    assert.match(lpHtml, /<details[^>]*data-lp-tuy-chon(?![^>]*\bopen\b)/);
    assert.match(muaMain, /autocomplete="name"/);
    assert.match(muaMain, /autocomplete="tel"/);
    assert.match(muaMain, /autocomplete="street-address"/);
    assert.match(muaMain, /href="\/chinh-sach\/bao-mat"/);
  });
});
