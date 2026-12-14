// E2E kiểm tra hiển thị sản phẩm theo màu (LL-M9): 3 màu × 6 ảnh từ dữ liệu tạm (KHÔNG chạm products/ thật).
// Kiểm ở 390px và 1280px: bấm màu đổi ảnh, cuộn đủ 6 ảnh nhỏ, tải lại ?mau=, màu hết hàng khóa nút,
// thêm giỏ đúng màu + ảnh màu đó, thẻ sản phẩm hover/click chấm màu, sản phẩm thật giữ nguyên, không tràn ngang.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Chưa cài Playwright: chạy `npm run test:e2e:cai` trong web/.'); process.exit(1); }

const webDir = path.resolve(dir, '../..');
const rootDir = path.resolve(webDir, '..');
const chup = process.argv.includes('--chup');
const chupDir = chup ? path.join(rootDir, 'docs', 'kiem-thu', '2026-12-11') : '';
if (chupDir) fs.mkdirSync(chupDir, { recursive: true });

// 1. Tạo thư mục fixture tạm gồm dữ liệu CSV thật + 1 sản phẩm thử 3 màu × 6 ảnh (dùng ảnh WebP đã có sẵn)
const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'll-m9-e2e-'));
const fixtureProductsDir = path.join(tmpRoot, 'products');
// Đặt outDir cùng ổ đĩa với web/.astro để tránh lỗi EXDEV khi Astro rename trên Windows (xóa sạch trong finally).
const fixtureDistDir = path.join(webDir, '.astro', `e2e-m9-dist-${process.pid}`);
fs.mkdirSync(fixtureProductsDir, { recursive: true });

const realProductsCsv = fs.readFileSync(path.join(rootDir, 'products', 'products.csv'), 'utf8').trimEnd();
const realMauAnhCsv = fs.readFileSync(path.join(rootDir, 'products', 'mau-anh.csv'), 'utf8').trimEnd();
const soSanPhamThat = realProductsCsv.split(/\r?\n/).length - 1;

const testProductRow =
  'TEST.M9,Ví Da Bò Thủ Công 3 Màu,Ví da nam,490000,690000,Nâu sẫm|Đen|Nâu bò,,Da bò thật gia công thủ công,15,co,vn-uw-n01-1.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp|vn-uw-n01-4.webp|td-d01-1.webp|td-d01-2.webp,,"Ngang 12 x Cao 10 cm; 02 ngăn tiền + 4 khe đựng thẻ. Thiết kế gập đôi gọn gàng.",Việt Nam';
const testMauRows = [
  'TEST.M9,Nâu sẫm,1,10,vn-uw-n01-1.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp|vn-uw-n01-4.webp|td-d01-1.webp|td-d01-2.webp',
  'TEST.M9,Đen,2,5,vnu-d01-1.webp|vnu-d01-2.webp|vnu-d01-3.webp|vnu-d01-4.webp|td-d01-3.webp|td-d01-4.webp',
  'TEST.M9,Nâu bò,3,0,vnu-d02-1.webp|vnu-d02-2.webp|vnu-d02-3.webp|vnu-d02-4.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp',
];

fs.writeFileSync(path.join(fixtureProductsDir, 'products.csv'), `${realProductsCsv}\r\n${testProductRow}\r\n`, 'utf8');
fs.writeFileSync(path.join(fixtureProductsDir, 'mau-anh.csv'), `${realMauAnhCsv}\r\n${testMauRows.join('\r\n')}\r\n`, 'utf8');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
let server;
let browser;

try {
  // Đảm bảo public/anh-sp đã có ảnh WebP trước khi build bản thử vào tmpDist
  if (!fs.existsSync(path.join(webDir, 'public', 'anh-sp', 'vn-uw-n01-1.webp'))) {
    execFileSync(process.execPath, [path.join(webDir, 'tools', 'chep-anh.mjs')], { cwd: webDir, stdio: 'pipe' });
  }

  console.log('[LL-M9 E2E] Đang build bản thử 3 màu × 6 ảnh vào thư mục tạm...');
  execFileSync(
    process.execPath,
    [path.join(webDir, 'node_modules', 'astro', 'bin', 'astro.mjs'), 'build', '--outDir', fixtureDistDir],
    {
      cwd: webDir,
      stdio: 'pipe',
      env: { ...process.env, ASTRO_TELEMETRY_DISABLED: '1', LL_PRODUCTS_DIR: fixtureProductsDir },
    }
  );
  kt('Build bản thử 3 màu × 6 ảnh từ dữ liệu tạm thành công', fs.existsSync(path.join(fixtureDistDir, 'san-pham', 'test.m9.html')));

  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
    const clean = pathname.replace(/\/+$/, '') || '/index';
    const candidates = [
      path.join(fixtureDistDir, pathname),
      path.join(fixtureDistDir, `${clean}.html`),
      path.join(fixtureDistDir, clean, 'index.html'),
    ];
    let file = candidates.find((p) => p.startsWith(fixtureDistDir) && fs.existsSync(p) && fs.statSync(p).isFile());
    let status = 200;
    if (!file) {
      file = path.join(fixtureDistDir, '404.html');
      status = 404;
    }
    res.writeHead(status, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const duLieuFixture = await (await fetch(`${base}/du-lieu-sp.json`)).json();
  kt('Fixture giữ đủ sản phẩm CSV và thêm sản phẩm thử', duLieuFixture.length === soSanPhamThat + 1, `${duLieuFixture.length}/${soSanPhamThat + 1} sản phẩm`);
  const tonMock = Object.fromEntries(duLieuFixture.flatMap((sp) => (sp.bienThe?.length ? sp.bienThe : [{ mau: sp.mau?.[0] ?? '', tonKho: sp.tonKho }])
    .map((bt) => [`${sp.sku}|${bt.mau}|`, bt.tonKho])));

  try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
  const localHosts = new Set(['localhost', '127.0.0.1', '::1']);

  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const laMayTinh = width >= 1024;
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const consoleErrors = [];
    const failedResponses = [];
    await context.route('**/*', async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      if (req.method() === 'GET' && u.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (req.method() === 'POST' && !localHosts.has(u.hostname)) return route.abort();
      if (!localHosts.has(u.hostname)) {
        const type = req.resourceType();
        const contentType = type === 'stylesheet' ? 'text/css' : type === 'script' ? 'application/javascript' : type === 'image' ? 'image/gif' : 'application/json';
        return route.fulfill({ status: 200, contentType, body: type === 'image' ? Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', 'base64') : type === 'script' ? '' : type === 'stylesheet' ? '' : '{}' });
      }
      return route.continue();
    });
    await context.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));

    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`); });

    // 2. Mở trang sản phẩm thử TEST.M9 (3 màu × 6 ảnh)
    await page.goto(`${base}/san-pham/test.m9`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);

    const banDau = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth - window.innerWidth;
      const slides = [...document.querySelectorAll('[data-ray-anh] [data-slide-anh]')];
      const thumbs = [...document.querySelectorAll('[data-thu-vien] [data-chon-anh]')];
      const chonMau = document.querySelector('[data-chon-mau-sp]');
      const giaRect = document.querySelector('h1 + div')?.getBoundingClientRect();
      const mauRect = chonMau?.getBoundingClientRect();
      const imgTrongRay = [...document.querySelectorAll('[data-ray-anh] img')].map((i) => i.getAttribute('src'));
      const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')]
        .map((s) => JSON.parse(s.textContent || '{}'))
        .find((x) => x['@type'] === 'Product');
      return {
        overflow,
        soSlide: slides.length,
        soThumb: thumbs.length,
        anhDau: imgTrongRay[0],
        coChuaAnhMau2: imgTrongRay.some((s) => s?.includes('vnu-d01-')),
        mauDuoiGia: Boolean(giaRect && mauRect && mauRect.top >= giaRect.bottom - 2),
        jsonLdAnhCount: Array.isArray(jsonLd?.image) ? jsonLd.image.length : 0,
        jsonLdVariantCount: Array.isArray(jsonLd?.hasVariant) ? jsonLd.hasVariant.length : 0,
        tenMau: document.querySelector('[data-ten-mau-dang-chon]')?.textContent?.trim(),
        historyLen: history.length,
      };
    });

    kt(
      `${width}px TEST.M9 ban đầu: 6 ảnh màu 1, dãy màu ngay dưới giá, không tải sẵn ảnh màu khác, JSON-LD đủ ảnh/biến thể`,
      banDau.overflow <= 0 &&
        banDau.soSlide === 6 &&
        banDau.soThumb === 6 &&
        banDau.anhDau === '/anh-sp/vn-uw-n01-1.webp' &&
        !banDau.coChuaAnhMau2 &&
        banDau.mauDuoiGia &&
        banDau.jsonLdAnhCount === 10 &&
        banDau.jsonLdVariantCount === 3 &&
        banDau.tenMau === 'Nâu sẫm',
      JSON.stringify(banDau)
    );

    if (chupDir) {
      await page.evaluate((mt) => window.scrollTo(0, mt ? 140 : 220), laMayTinh);
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(chupDir, `sau-sp-${width}-mau1.png`) });
      await page.evaluate(() => window.scrollTo(0, 0));
    }

    // 3. Bấm màu 2 (Đen) → ảnh đổi, URL ?mau=den (replaceState không tăng history), cuộn đủ 6 ảnh nhỏ
    await page.locator('[data-chon-mau-sp] label', { hasText: 'Đen' }).click();
    await page.waitForTimeout(200);
    const sauMau2 = await page.evaluate(() => ({
      url: location.pathname + location.search,
      historyLen: history.length,
      tenMau: document.querySelector('[data-ten-mau-dang-chon]')?.textContent?.trim(),
      anhChinh: document.querySelector('[data-ray-anh] [data-anh-chinh]')?.getAttribute('src'),
      soSlide: document.querySelectorAll('[data-ray-anh] [data-slide-anh]').length,
      soThumb: document.querySelectorAll('[data-thu-vien] [data-chon-anh]').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      thumbScrollable: (() => {
        const tv = document.querySelector('[data-thu-vien]');
        return Boolean(tv && tv.scrollWidth > tv.clientWidth + 4);
      })(),
    }));

    kt(
      `${width}px bấm màu 2 (Đen): đổi sang 6 ảnh màu 2, ?mau=den dùng replaceState, hàng ảnh nhỏ cuộn ngang được`,
      sauMau2.url === '/san-pham/test.m9?mau=den' &&
        sauMau2.historyLen === banDau.historyLen &&
        sauMau2.tenMau === 'Đen' &&
        sauMau2.anhChinh === '/anh-sp/vnu-d01-1.webp' &&
        sauMau2.soSlide === 6 &&
        sauMau2.soThumb === 6 &&
        sauMau2.thumbScrollable &&
        sauMau2.overflow <= 0,
      JSON.stringify(sauMau2)
    );

    // Cuộn tới ảnh nhỏ thứ 6 và bấm
    if (laMayTinh) {
      const nutSau = page.locator('[data-thu-vien-sau]');
      if (await nutSau.isVisible()) await nutSau.click();
      await page.waitForTimeout(150);
    }
    const thumb6 = page.locator('[data-thu-vien] [data-chon-anh]').nth(5);
    await thumb6.scrollIntoViewIfNeeded();
    await thumb6.click();
    await page.waitForTimeout(200);
    const kqThumb6 = await page.evaluate(() => {
      const ray = document.querySelector('[data-ray-anh]');
      const t6 = document.querySelectorAll('[data-thu-vien] [data-chon-anh]')[5];
      return {
        pressed: t6?.getAttribute('aria-pressed'),
        hasRing: t6?.classList.contains('border-than') && t6?.classList.contains('ring-1'),
        scrollLeft: Math.round(ray?.scrollLeft ?? 0),
        expected: Math.round((ray?.clientWidth ?? 0) * 5),
      };
    });
    kt(
      `${width}px cuộn và bấm ảnh nhỏ thứ 6 của màu 2: viền chọn + dải ảnh nhảy đúng slide 6`,
      kqThumb6.pressed === 'true' && kqThumb6.hasRing && Math.abs(kqThumb6.scrollLeft - kqThumb6.expected) <= 6,
      JSON.stringify(kqThumb6)
    );

    if (chupDir) {
      // Quay về ảnh 1 của màu 2 và cuộn nhẹ để ảnh chụp thấy đủ ảnh chính + hàng 6 ảnh nhỏ + dãy chọn màu
      await page.locator('[data-thu-vien] [data-chon-anh]').nth(0).click();
      await page.waitForTimeout(200);
      await page.evaluate((mt) => window.scrollTo(0, mt ? 140 : 220), laMayTinh);
      await page.waitForTimeout(150);
      await page.screenshot({ path: path.join(chupDir, `sau-sp-${width}-mau2.png`) });
      await page.evaluate(() => window.scrollTo(0, 0));
    }

    // 4. Tải lại URL ?mau=den → mở đúng màu 2
    await page.goto(`${base}/san-pham/test.m9?mau=den`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const taiLaiMau2 = await page.evaluate(() => ({
      checkedMau: document.querySelector('input[name="mau"]:checked')?.value,
      tenMau: document.querySelector('[data-ten-mau-dang-chon]')?.textContent?.trim(),
      anhChinh: document.querySelector('[data-ray-anh] [data-anh-chinh]')?.getAttribute('src'),
    }));
    kt(
      `${width}px tải lại ?mau=den: hiển thị đúng màu 2 và ảnh màu 2`,
      taiLaiMau2.checkedMau === 'Đen' && taiLaiMau2.tenMau === 'Đen' && taiLaiMau2.anhChinh === '/anh-sp/vnu-d01-1.webp',
      JSON.stringify(taiLaiMau2)
    );

    // 5. Thêm vào giỏ màu 2 → ngăn giỏ trượt và /gio-hang đều hiện màu 2 + ảnh màu 2
    await page.evaluate(() => localStorage.clear());
    await page.locator('[data-them]').click();
    await page.waitForSelector('dialog#tui-hang-truot[open] [data-tui-ds] li');
    const trongDrawer = await page.evaluate(() => {
      const li = document.querySelector('dialog#tui-hang-truot [data-tui-ds] li');
      return {
        text: li?.textContent ?? '',
        imgSrc: li?.querySelector('img')?.getAttribute('src'),
        linkHref: li?.querySelector('a')?.getAttribute('href'),
      };
    });
    kt(
      `${width}px ngăn giỏ trượt sau khi thêm màu 2: hiện đúng "Màu: Đen" + ảnh màu 2`,
      trongDrawer.text.includes('Màu: Đen') &&
        trongDrawer.imgSrc === '/anh-sp/vnu-d01-1.webp' &&
        trongDrawer.linkHref === '/san-pham/test.m9?mau=den',
      JSON.stringify(trongDrawer)
    );

    await page.goto(`${base}/gio-hang`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-ds] li');
    const trongGioHang = await page.evaluate(() => {
      const li = document.querySelector('[data-ds] li');
      return {
        text: li?.textContent ?? '',
        imgSrc: li?.querySelector('img')?.getAttribute('src'),
        linkHref: li?.querySelector('a')?.getAttribute('href'),
      };
    });
    kt(
      `${width}px trang /gio-hang: hiện đúng "Màu: Đen" + ảnh màu 2`,
      trongGioHang.text.includes('Màu: Đen') &&
        trongGioHang.imgSrc === '/anh-sp/vnu-d01-1.webp' &&
        trongGioHang.linkHref === '/san-pham/test.m9?mau=den',
      JSON.stringify(trongGioHang)
    );

    // 6. Màu 3 hết hàng (Nâu bò, tonKho=0): vẫn xem được đủ 6 ảnh nhưng khóa nút mua + hiện "Hết màu này"
    await page.goto(`${base}/san-pham/test.m9?mau=nau-bo`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const mauHetHang = await page.evaluate(() => ({
      trangThai: document.querySelector('[data-trang-thai-mau]')?.textContent?.trim(),
      trangThaiAn: document.querySelector('[data-trang-thai-mau]')?.classList.contains('hidden'),
      anhChinh: document.querySelector('[data-ray-anh] [data-anh-chinh]')?.getAttribute('src'),
      soSlide: document.querySelectorAll('[data-ray-anh] [data-slide-anh]').length,
      nutThemDisabled: document.querySelector('[data-them]')?.hasAttribute('disabled'),
      nutDatNgayDisabled: document.querySelector('[data-dat-ngay]')?.hasAttribute('disabled'),
      nutThemDayDisabled: document.querySelector('[data-them-day]')?.hasAttribute('disabled'),
    }));
    kt(
      `${width}px màu 3 hết hàng (Nâu bò): xem được đủ 6 ảnh, hiện "Hết màu này" và khóa nút mua`,
      mauHetHang.trangThai === 'Hết màu này' &&
        !mauHetHang.trangThaiAn &&
        mauHetHang.anhChinh === '/anh-sp/vnu-d02-1.webp' &&
        mauHetHang.soSlide === 6 &&
        mauHetHang.nutThemDisabled &&
        mauHetHang.nutDatNgayDisabled &&
        mauHetHang.nutThemDayDisabled,
      JSON.stringify(mauHetHang)
    );

    // 7. Thẻ sản phẩm trên danh mục: 3 chấm màu, hover (1280px) đổi ảnh, click mở đúng ?mau=
    await page.goto(`${base}/danh-muc/vi-da-nam`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const theCard = page.locator('[data-the-sp]', { hasText: 'Ví Da Bò Thủ Công 3 Màu' }).first();
    const chamMau2 = theCard.locator('[data-cham-mau="Đen"]');
    const soCham = await theCard.locator('[data-cham-mau]').count();
    let hoverOk = true;
    if (laMayTinh) {
      await chamMau2.hover();
      await page.waitForTimeout(100);
      const srcHover = await theCard.locator('[data-anh-the]').getAttribute('src');
      hoverOk = srcHover === '/anh-sp/vnu-d01-1.webp';
    }
    const hrefCham2 = await chamMau2.getAttribute('href');
    await chamMau2.click();
    await page.waitForURL('**/san-pham/test.m9?mau=den', { timeout: 8000 });
    kt(
      `${width}px thẻ sản phẩm: hiện 3 chấm màu${laMayTinh ? ', rê chuột đổi ảnh màu 2' : ''} và bấm mở đúng ?mau=den`,
      soCham === 3 && hoverOk && hrefCham2 === '/san-pham/test.m9?mau=den' && page.url().endsWith('/san-pham/test.m9?mau=den'),
      `soCham=${soCham}, hoverOk=${hoverOk}, href=${hrefCham2}, url=${page.url()}`
    );

    // 8. Các sản phẩm thật giữ nguyên theo CSV (1 màu, không dãy màu thừa dưới giá, không tràn ngang)
    await page.goto(`${base}/san-pham/vn.uw.n01`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    const spThat = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      coDayMauMoi: Boolean(document.querySelector('[data-chon-mau-sp]')),
      soSlide: document.querySelectorAll('[data-ray-anh] [data-slide-anh]').length,
      soThumb: document.querySelectorAll('[data-thu-vien] [data-chon-anh]').length,
    }));
    kt(
      `${width}px sản phẩm thật VN.UW.N01 (1 màu): hiển thị như cũ, không có dãy màu thừa, không tràn ngang`,
      spThat.overflow <= 0 && !spThat.coDayMauMoi && spThat.soSlide === 4 && spThat.soThumb === 4,
      JSON.stringify(spThat)
    );

    kt(
      `${width}px không lỗi console hoặc HTTP >= 400`,
      consoleErrors.length === 0 && failedResponses.length === 0,
      [...consoleErrors, ...failedResponses].join(' | ')
    );

    await context.close();
  }
} finally {
  await browser?.close();
  server?.close();
  fs.rmSync(tmpRoot, { recursive: true, force: true });
  fs.rmSync(fixtureDistDir, { recursive: true, force: true });
}

for (const r of ketQua) console.log(`${r.ok ? '✓' : '✗'} ${r.ten}${r.chiTiet ? ` — ${r.chiTiet}` : ''}`);
const loi = ketQua.filter((r) => !r.ok).length;
console.log(`\n${ketQua.length - loi}/${ketQua.length} kiểm tra LL-M9 đạt.`);
if (loi) process.exitCode = 1;
