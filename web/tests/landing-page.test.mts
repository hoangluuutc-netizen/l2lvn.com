import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { LANDING_PAGES, tinhGiaComboLP } from '../src/lib/landing-pages.ts';
import { giaVN, laySanPham } from '../src/lib/san-pham.ts';
import { SHOP } from '../src/lib/shop.ts';

describe('Landing Page Hướng C (VD-NM)', () => {
  const lp = LANDING_PAGES.find((x) => x.slug === 'vi-da-nguyen-mieng')!;
  const sp = laySanPham().find((s) => s.sku === lp.sku)!;

  test('khớp sản phẩm thật VD-NM từ products.csv', () => {
    assert.ok(lp);
    assert.ok(sp);
    assert.ok(sp.giaBan > 0);
    assert.equal(lp.mauMacDinh, 'Nâu bò');
    assert.equal(lp.tieuDeChinh, 'NHẤT PHIẾN BÌ, NHẤT ĐAO TRẢM, NHẤT PHONG THÁI');
  });

  test('tính đúng giá combo theo giá CSV: ưu đãi mã LL838; 2–3 ví giảm 50k một lần', () => {
    const k1 = tinhGiaComboLP(sp.giaBan, 1, lp.combo);
    assert.equal(k1.giamCombo, 0);
    assert.equal(k1.tongThanhToan, sp.giaBan);
    assert.match(k1.moTaUuDai, /LL838/i);

    const k2 = tinhGiaComboLP(sp.giaBan, 2, lp.combo);
    assert.equal(k2.tamTinhGoc, sp.giaBan * 2);
    assert.equal(k2.giamCombo, 50000);
    assert.equal(k2.tongThanhToan, sp.giaBan * 2 - 50000);

    const k3 = tinhGiaComboLP(sp.giaBan, 3, lp.combo);
    assert.equal(k3.tamTinhGoc, sp.giaBan * 3);
    assert.equal(k3.giamCombo, 50000);
    assert.equal(k3.tongThanhToan, sp.giaBan * 3 - 50000);
  });

  test('nội dung Landing Page không có từ cấm quảng cáo', () => {
    assert.doesNotMatch(JSON.stringify(lp), /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
  });

  test('HTML build /mua/vi-da-nguyen-mieng đạt cấu trúc, tốc độ LCP, chuyển hướng /lp/ và lọc sitemap', (t) => {
    const dist = path.join(process.cwd(), 'dist');
    const muaFile = path.join(dist, 'mua', 'vi-da-nguyen-mieng.html');
    const lpFile = path.join(dist, 'lp', 'vi-da-nguyen-mieng.html');
    if (!fs.existsSync(muaFile)) {
      t.skip('Chạy npm run build để kiểm tra HTML Landing Page.');
      return;
    }

    assert.equal(fs.existsSync(lpFile), false, 'không được sinh trang tĩnh /lp/ để _redirects 301 sang /mua/ hoạt động');

    const muaHtml = fs.readFileSync(muaFile, 'utf8');
    const muaHead = muaHtml.match(/<head[\s\S]*?<\/head>/)?.[0] ?? '';
    const muaMain = muaHtml.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
    assert.match(muaHtml, /<meta name="robots" content="noindex, nofollow"/);
    assert.match(muaHead, /rel="preload"[^>]*as="image"[^>]*lp-vd-nm-bia\.webp/);
    assert.ok(muaMain.includes('lp-vd-nm-bia-390.webp 390w'), 'thiếu srcset 390w cho ảnh LCP');
    assert.ok(muaMain.includes('lp-vd-nm-bia-768.webp 768w'), 'thiếu srcset 768w cho ảnh LCP');
    assert.match(muaMain, /<h1[^>]*>[\s\S]*?Ví Nguyên Miếng - Unibody Wallet - Da Bò Sáp, Da Navy[\s\S]*?<\/h1>/);
    assert.ok(muaMain.includes(giaVN(sp.giaBan)), `thiếu giá bán ${giaVN(sp.giaBan)}`);
    if (sp.giaGoc && sp.giaGoc > sp.giaBan) {
      assert.ok(muaMain.includes(giaVN(sp.giaGoc)), `thiếu giá gốc ${giaVN(sp.giaGoc)}`);
      assert.ok(muaMain.includes('Giá niêm yết:'), 'thiếu nhãn Giá niêm yết ở đầu trang');
      assert.match(muaMain, /data-nhan-uu-dai-cuoi-nam/, 'thiếu nhãn ưu đãi cuối năm đè ảnh đầu trang');
      assert.ok(muaMain.includes(`✦ Ưu đãi đặc quyền -${giaVN(sp.giaGoc - sp.giaBan)}`), 'thiếu nhãn Ưu đãi đặc quyền ở đầu trang');
      assert.match(muaMain, /class="[^"]*ll-btn-uu-dai-vang[^"]*"/, 'thiếu nút vàng ưu đãi ở đầu trang');
      assert.ok(muaMain.includes('Đặt hàng với ưu đãi còn'), 'thiếu chữ Đặt hàng với ưu đãi còn');
    }
    assert.doesNotMatch(muaMain, /Thêm vào giỏ hàng/i, 'landing không có nút Thêm vào giỏ hàng');
    assert.doesNotMatch(muaMain, /mua-cv-so-sanh/, 'đã bỏ bảng so sánh');
    assert.doesNotMatch(muaMain, /data-mua-hop-qua|data-mua-goi-sl/, 'số lượng/hộp quà chỉ ở trong form');
    assert.doesNotMatch(muaMain, /scrollRestoration\s*=\s*['"]manual['"]/, 'bỏ tự nhảy tới form khi mở trang (LL-M35)');
    assert.match(muaMain, /data-mua-hero-mau-khung/, 'thiếu hàng chọn màu ở đầu trang');
    assert.match(muaMain, /data-mua-hero-mau="Nâu bò"[^>]*aria-pressed="true"/, 'màu mặc định Nâu bò phải được chọn sẵn ở đầu trang');
    assert.match(muaMain, /data-mua-sheet/, 'thiếu khung đặt hàng di động trên #dat-hang-ngay');
    assert.match(muaMain, /data-mua-sheet-dong/, 'thiếu nút đóng khung đặt hàng di động');
    assert.match(muaMain, /id="lp-sheet-tieu-de"/, 'thiếu tiêu đề aria-labelledby cho khung đặt hàng');
    assert.equal((muaMain.match(/<form\b[^>]*data-lp-form/g) ?? []).length, 1, 'không được nhân đôi form đặt hàng');
    assert.doesNotMatch(muaMain, /data-gt-ct-ts/, 'không lặp khối thông số trong Điểm I…');
    assert.match(muaMain, /data-gt-dai/, 'giữ 1 bảng thông số tối');
    assert.match(muaMain, /href="\/chinh-sach\/doi-tra"/);
    assert.ok(muaMain.includes(SHOP.phapLy.diaChiDayDu), 'thiếu địa chỉ showroom đầy đủ');
    assert.doesNotMatch(muaMain, /data-mua-danh-gia/, 'khối đánh giá phải ẩn khi danhGia rỗng');
    assert.doesNotMatch(muaMain, /bảo hành đường may/i, 'không ghi bảo hành đường may cho ví không đường may');
    assert.doesNotMatch(muaMain, /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|bán chạy|chỉ còn\s+\d/i);
    assert.match(muaMain, /loading="eager"[^>]*fetchpriority="high"|fetchpriority="high"[^>]*loading="eager"/);
    assert.ok(muaMain.includes('/lp-vd-nm-bia.webp'), 'thiếu ảnh bìa /lp-vd-nm-bia.webp');
    for (const n of [1, 2, 3]) {
      assert.ok(muaMain.includes(`vd-nm-nau-bo-${n}.webp`), `thiếu ảnh vd-nm-nau-bo-${n}.webp`);
    }

    assert.match(muaMain, /name="dongY"[^>]*checked|checked[^>]*name="dongY"/);
    assert.match(muaMain, /<details[^>]*data-lp-tuy-chon(?![^>]*\bopen\b)/);
    assert.match(muaMain, /autocomplete="name"/);
    assert.match(muaMain, /autocomplete="tel"/);
    assert.match(muaMain, /autocomplete="street-address"/);
    assert.match(muaMain, /href="\/chinh-sach\/bao-mat"/);
    assert.match(muaMain, /href="\/chinh-sach\/quyen-nghia-vu"[^>]*>Điều khoản<\/a>/);
    const muaFooter = muaHtml.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.match(muaFooter, /Xem toàn bộ sản phẩm l2lvn\.com/);
    assert.doesNotMatch(muaFooter, /gian hàng/i);
    assert.match(muaFooter, /<div class="mt-1\.5"[^>]*>Chủ sở hữu:/);
    assert.ok(muaFooter.includes(SHOP.phapLy.diaChiChuSoHuu), 'chân trang LP thiếu địa chỉ chủ sở hữu mới');

    // Kiểm tra _redirects chuyển /lp/* sang /mua/:splat 301 và sitemap không chứa /mua/ hoặc /lp/
    const redirects = fs.readFileSync(path.join(dist, '_redirects'), 'utf8');
    assert.match(redirects, /^\/lp\/vi-da-nguyen-khoi\s+\/mua\/vi-da-nguyen-mieng\s+301$/m);
    assert.match(redirects, /^\/lp\/\*\s+\/mua\/:splat\s+301$/m);

    const xmlFiles = fs.readdirSync(dist).filter((name) => /^sitemap.*\.xml$/i.test(name));
    assert.ok(xmlFiles.length > 0, 'thiếu sitemap');
    for (const name of xmlFiles) {
      const xml = fs.readFileSync(path.join(dist, name), 'utf8');
      assert.doesNotMatch(xml, /\/mua\//, `${name} không được chứa /mua/`);
      assert.doesNotMatch(xml, /\/lp\//, `${name} không được chứa /lp/`);
    }

    // Xác nhận Meta Pixel 2042895606402843 nằm trong <head> trên trang chính và LP VD-NM
    for (const rel of ['index.html', 'mua/vi-da-nguyen-mieng.html', 'san-pham/vd-nm.html']) {
      const f = path.join(dist, rel);
      const head = fs.readFileSync(f, 'utf8').match(/<head[\s\S]*?<\/head>/)?.[0] ?? '';
      assert.ok(head.includes("fbq('init','2042895606402843')"), `${rel} thiếu fbq init Meta Pixel`);
      assert.ok(head.includes("fbq('track','PageView')"), `${rel} thiếu fbq track PageView`);
      assert.ok(head.includes('https://www.facebook.com/tr?id=2042895606402843'), `${rel} thiếu thẻ noscript Meta Pixel`);
    }

    // Xác nhận LP Ví Ngang Slim Bifold (VN-SB) dùng đúng Meta Pixel riêng 1190719283450945 trong <head>
    const vnSbFile = path.join(dist, 'mua', 'vi-ngang-slim-bifold.html');
    assert.ok(fs.existsSync(vnSbFile), 'thiếu dist/mua/vi-ngang-slim-bifold.html');
    const vnSbHead = fs.readFileSync(vnSbFile, 'utf8').match(/<head[\s\S]*?<\/head>/)?.[0] ?? '';
    assert.ok(vnSbHead.includes("fbq('init','1190719283450945')"), 'vi-ngang-slim-bifold thiếu fbq init 1190719283450945');
    assert.ok(vnSbHead.includes("fbq('track','PageView')"), 'vi-ngang-slim-bifold thiếu fbq track PageView');
    assert.ok(vnSbHead.includes('https://www.facebook.com/tr?id=1190719283450945'), 'vi-ngang-slim-bifold thiếu thẻ noscript 1190719283450945');
    assert.ok(!vnSbHead.includes('2042895606402843'), 'vi-ngang-slim-bifold không được lẫn Pixel 2042895606402843');

    // Xác nhận LP Ví Đứng Slim Vertical (VD-SV) có nội dung, màu mặc định, ảnh Navy và Pixel riêng.
    const vdSv = LANDING_PAGES.find((x) => x.slug === 'vi-dung-slim-vertical')!;
    const vdSvSp = laySanPham().find((s) => s.sku === 'VD-SV')!;
    const vdSvFile = path.join(dist, 'mua', 'vi-dung-slim-vertical.html');
    assert.ok(fs.existsSync(vdSvFile), 'thiếu dist/mua/vi-dung-slim-vertical.html');
    const vdSvHtml = fs.readFileSync(vdSvFile, 'utf8');
    const vdSvHead = vdSvHtml.match(/<head[\s\S]*?<\/head>/)?.[0] ?? '';
    const vdSvMain = vdSvHtml.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
    assert.ok(vdSvHead.includes("fbq('init','1190719283450945')"), 'vi-dung-slim-vertical thiếu fbq init Pixel');
    assert.ok(vdSvHead.includes("fbq('track','PageView')"), 'vi-dung-slim-vertical thiếu fbq track PageView');
    assert.ok(vdSvHead.includes('https://www.facebook.com/tr?id=1190719283450945'), 'vi-dung-slim-vertical thiếu Pixel noscript');
    assert.ok(vdSvMain.includes('Da Nappa'), 'thiếu tên Da Nappa');
    assert.ok(vdSvMain.includes(giaVN(vdSvSp.giaBan)), 'thiếu giá VD-SV từ CSV');
    assert.ok(vdSvMain.includes('1.290.000đ'), 'thiếu giá niêm yết 1.290.000đ của VD-SV');
    assert.ok(vdSvMain.includes('✦ Ưu đãi đặc quyền -700.000đ'), 'thiếu nhãn ưu đãi -700.000đ của VD-SV');
    assert.match(vdSvMain, /name="mau"[^>]*value="Xanh Navy"[^>]*checked|checked[^>]*name="mau"[^>]*value="Xanh Navy"/, 'màu mặc định phải là Xanh Navy');
    assert.ok(vdSvMain.includes('vd-sv-xanh-navy-1.webp'), 'ảnh đầu phải thuộc bộ ảnh Xanh Navy thật');
    assert.doesNotMatch(vdSvMain, /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
  });
});

describe('Mọi Landing Page', () => {
  for (const lp of LANDING_PAGES) {
    test(`${lp.slug}: khớp CSV, không từ cấm, không lẫn nội dung ví khác`, (t) => {
      const sp = laySanPham().find((s) => s.sku === lp.sku)!;
      assert.ok(sp, `không có ${lp.sku} trong products.csv`);
      assert.ok(sp.mau.includes(lp.mauMacDinh!), 'màu mặc định phải có thật');
      assert.equal(LANDING_PAGES.filter((x) => x.slug === lp.slug).length, 1);
      assert.doesNotMatch(JSON.stringify(lp), /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
      const file = path.join(process.cwd(), 'dist', 'mua', `${lp.slug}.html`);
      if (!fs.existsSync(file)) { t.skip('Chạy npm run build để kiểm tra HTML.'); return; }
      const main = fs.readFileSync(file, 'utf8').match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
      assert.ok(main.includes(giaVN(sp.giaBan)));
      assert.ok(main.includes(`màu ${lp.mauMacDinh!.toLowerCase()} và chất da bò thật`));
      assert.doesNotMatch(main, /scrollRestoration\s*=\s*['"]manual['"]/, `${lp.slug}: bỏ tự nhảy tới form khi mở trang`);
      assert.match(main, /data-mua-hero-mau-khung/, `${lp.slug}: thiếu hàng chọn màu đầu trang`);
      assert.ok(main.includes(sp.ten), `${lp.slug}: H1 phải dùng tên sản phẩm từ CSV`);
      assert.ok(main.includes(`Mã ${sp.sku}`), `${lp.slug}: thiếu dòng Mã ${sp.sku}`);
      if (sp.giaGoc && sp.giaGoc > sp.giaBan) {
        assert.ok(main.includes('Giá niêm yết:'), `${lp.slug}: thiếu nhãn Giá niêm yết`);
        assert.ok(main.includes(`✦ Ưu đãi đặc quyền -${giaVN(sp.giaGoc - sp.giaBan)}`), `${lp.slug}: thiếu nhãn Ưu đãi đặc quyền`);
        assert.match(main, /ll-btn-uu-dai-vang/, `${lp.slug}: thiếu nút vàng ưu đãi`);
      }
      assert.match(main, /class="[^"]*\bchip\b[^"]*"/, `${lp.slug}: nút màu đầu trang phải là dạng thẻ .chip`);
      for (const m of sp.mau) {
        assert.ok(main.includes(`data-mua-hero-mau="${m}"`), `${lp.slug}: thiếu ô màu ${m} ở đầu trang`);
      }
      assert.ok(
        new RegExp(`data-mua-hero-mau="${lp.mauMacDinh}"[^>]*aria-pressed="true"`).test(main),
        `${lp.slug}: màu mặc định ${lp.mauMacDinh} phải được chọn sẵn ở đầu trang`
      );
      if (lp.sku !== 'VD-NM') assert.doesNotMatch(main, /nguyên khối|không đường may|VD-NM/i);
    });
  }

  test('VN-SB: tên Da Nappa theo bảng cập nhật 17/12/2026', () => {
    const ten = laySanPham().filter((s) => ['VN-SB', 'VD-SV'].includes(s.sku)).map((s) => s.ten);
    assert.equal(ten.length, 2);
    for (const x of ten) assert.match(x, /Da Nappa$/);
  });

  test('giá 8 SKU khớp bảng Vòng 2 và CD-LT nằm trong danh mục Cặp da', () => {
    const expected = new Map([
      ['VD-NM', [290000, 1090000]], ['VN-SB', [390000, 1090000]], ['VD-SV', [590000, 1290000]],
      ['VN.UW.N01', [490000, null]], ['VNU.D01', [390000, null]], ['VNU.D02', [390000, null]],
      ['TD.D01', [1499000, null]], ['CD-LT', [2500000, 3800000]],
    ]);
    const products = laySanPham();
    for (const [sku, [sale, original]] of expected) {
      const sp = products.find((item) => item.sku === sku);
      assert.ok(sp, `thiếu SKU ${sku}`);
      assert.equal(sp.giaBan, sale, `${sku} giá bán`);
      assert.equal(sp.giaGoc, original, `${sku} giá gốc`);
    }
    const laptop = products.find((item) => item.sku === 'CD-LT')!;
    assert.equal(laptop.danhMuc.slug, 'cap-da');
    assert.deepEqual(laptop.mau, ['Đen']);
    assert.equal(laptop.tonKho, 1);
    assert.equal(laptop.khacTen, false);
  });

  test('mô tả SEO ba landing được lấp giá bán và giá gốc từ products.csv lúc dựng trang', () => {
    for (const sku of ['VD-NM', 'VN-SB', 'VD-SV']) {
      const lp = LANDING_PAGES.find((item) => item.sku === sku)!;
      const sp = laySanPham().find((item) => item.sku === sku)!;
      assert.ok(lp.moTaSeo.includes('{gia}'));
      const file = path.join(process.cwd(), 'dist', 'mua', `${lp.slug}.html`);
      if (!fs.existsSync(file)) continue;
      const html = fs.readFileSync(file, 'utf8');
      assert.ok(html.includes(giaVN(sp.giaBan)));
      if (sp.giaGoc) assert.ok(html.includes(giaVN(sp.giaGoc)));
      assert.doesNotMatch(html, /\{gia\}/);
    }
  });

  test('sản phẩm CD-LT và danh mục Cặp da được dựng', (t) => {
    const productFile = path.join(process.cwd(), 'dist', 'san-pham', 'cd-lt.html');
    const categoryFile = path.join(process.cwd(), 'dist', 'danh-muc', 'cap-da.html');
    if (!fs.existsSync(productFile) || !fs.existsSync(categoryFile)) { t.skip('Chạy npm run build để kiểm tra trang CD-LT.'); return; }
    const productHtml = fs.readFileSync(productFile, 'utf8');
    const categoryHtml = fs.readFileSync(categoryFile, 'utf8');
    assert.match(productHtml, /Cặp Da Laptop L&amp;L MILANO/);
    assert.match(categoryHtml, /Cặp Da Laptop L&amp;L MILANO/);
  });
});
