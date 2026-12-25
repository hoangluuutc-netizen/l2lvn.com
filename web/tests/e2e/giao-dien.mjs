// E2E giao diện L&L ở 390px và 1280px; chạy sau `npm run build`.
// Mọi POST ra ngoài localhost bị chặn tại Playwright trước khi rời trình duyệt.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Chưa cài Playwright: chạy `npm run test:e2e:cai` trong web/.'); process.exit(1); }

const webDir = path.resolve(dir, '../..');
let base = process.argv[2];
let preview;
if (!base) {
  const port = 4329;
  base = `http://127.0.0.1:${port}`;
  preview = spawn(process.execPath, [path.join(webDir, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(port), '--host', '127.0.0.1'], { cwd: webDir, stdio: 'ignore' });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    try { ready = (await fetch(base)).ok; } catch {}
    if (!ready) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) { preview.kill(); console.error('Không khởi động được astro preview; hãy chạy npm run build trước.'); process.exit(1); }
}

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
const bangRes = await fetch(`${base}/du-lieu-sp.json`);
const products = bangRes.ok ? await bangRes.json() : [];
const product = products.find((s) => s.tonKho > 0 && !s.size?.length && s.danhMucSlug === 'tui-dung-tai-lieu')
  ?? products.find((s) => s.tonKho > 0 && !s.size?.length);
kt('Dữ liệu sản phẩm tải được và có túi còn hàng', bangRes.ok && Boolean(product), `${products.length} sản phẩm`);
const tonMock = Object.fromEntries(products.flatMap((sp) => (sp.bienThe?.length ? sp.bienThe : [{ mau: sp.mau?.[0] ?? '', tonKho: sp.tonKho }])
  .map((bt) => [`${sp.sku}|${bt.mau}|`, bt.tonKho])));

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
const mockedExternalPosts = [];
const payloadsDon = [];
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
try {
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const consoleErrors = [];
    const failedResponses = [];
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (request.method() === 'POST' && url.pathname === '/api/payos/tao-link') {
        return route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false,"loi":"E2E giả lập"}' });
      }
      if (request.method() === 'POST' && url.pathname === '/api/create-order') {
        payloadsDon.push(request.postDataJSON());
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, don: { maDon: 'LL-E2E-0001', daGui: true } }) });
      }
      if (request.method() === 'POST' && !localHosts.has(url.hostname)) {
        mockedExternalPosts.push(url.href);
        try { payloadsDon.push(request.postDataJSON()); } catch {}
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      }
      if (!localHosts.has(url.hostname)) {
        const type = request.resourceType();
        const contentType = type === 'stylesheet' ? 'text/css' : type === 'script' ? 'application/javascript' : type === 'image' ? 'image/gif' : 'application/json';
        return route.fulfill({ status: 200, contentType, body: type === 'image' ? Buffer.from('R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=', 'base64') : type === 'stylesheet' || type === 'script' ? '' : '{}' });
      }
      return route.continue();
    });
    await context.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));
    const page = await context.newPage();
    page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    page.on('response', (response) => { if (response.status() >= 400) failedResponses.push(`${response.status()} ${response.url()}`); });
    const trang = ['/', '/tim-kiem', `/danh-muc/${product?.danhMucSlug ?? 'vi-da-nam'}`, product?.url, '/gio-hang']
      .filter(Boolean);
    let routesOk = true;
    for (const url of [...new Set(trang)]) {
      const response = await page.goto(new URL(url, base).href, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const result = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth,
        viewport: innerWidth,
        text: document.body.innerText,
        coTuiTruot: Boolean(document.querySelector('#tui-hang-truot')),
        nutDatHang: document.querySelectorAll('a[href="/dat-hang"]').length,
      }));
      const dungTrangTui = url.startsWith('/san-pham/') ? result.coTuiTruot : !result.coTuiTruot;
      const dungLienKetDatHang = url === '/gio-hang' ? result.nutDatHang === 1 : true;
      const good = Boolean(response?.ok()) && result.width <= result.viewport &&
        // Chủ shop chốt 10/12/2026: chỉ cho phép tên 2Dragon trong khẩu hiệu "2Dragon Leather & Đồ da La Pelle"
        !/(?:giày|dép|2dragon)/i.test(result.text.replace(/2dragon leather\s*&\s*đồ da la pelle/gi, '')) && dungTrangTui && dungLienKetDatHang;
      routesOk &&= good;
      kt(`${width}px ${url}: không tràn, drawer và CTA đúng trang`, good,
        `HTTP ${response?.status()}, rộng ${result.width}/${result.viewport}, drawer=${result.coTuiTruot}, /dat-hang=${result.nutDatHang}`);
    }

    const response404 = await fetch(new URL('/e2e-khong-ton-tai-ll-m4', base));
    const html404 = await response404.text();
    kt(`${width}px trang 404`, response404.status === 404 && html404.includes('Không tìm thấy trang này'), `HTTP ${response404.status}`);

    if (product) {
      await page.goto(new URL(product.url, base).href, { waitUntil: 'domcontentloaded' });
      await page.locator('[data-them]').click();
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('2dragon-gio-v1') ?? '[]').length > 0);
      await page.goto(new URL('/gio-hang', base).href, { waitUntil: 'domcontentloaded' });
      const tenTrongGio = page.locator('[data-ds] [data-ten]').filter({ hasText: product.ten }).first();
      await tenTrongGio.waitFor({ state: 'visible', timeout: 5000 });
      const cartHasProduct = await tenTrongGio.isVisible();
      kt(`${width}px thêm túi và giỏ hàng`, cartHasProduct, product.sku);
      await page.locator('a[href="/dat-hang"]').click();
      await page.locator('[data-form-dat]').waitFor();
      const checkoutReady = await page.locator('[data-nut-dat]').isVisible();
      const botTrap = await page.locator('[data-form-dat] input[name="website"]').evaluate((el) => ({
        tabIndex: el.tabIndex,
        ariaHidden: el.closest('[aria-hidden="true"]') !== null,
        offscreen: el.getBoundingClientRect().left < -1000,
      }));
      await page.locator('input[name="hoTen"]').fill('');
      await page.locator('input[name="sdt"]').fill('');
      await page.locator('input[name="diaChi"]').fill('');
      await page.locator('[data-nut-dat]').click();
      const validationShown = await page.locator('[data-loi="hoTen"]').evaluate((el) => !el.classList.contains('hidden') && Boolean(el.textContent?.trim()));
      await page.locator('input[name="hoTen"]').fill('Khách kiểm thử');
      await page.locator('input[name="sdt"]').fill('0353458838');
      await page.locator('select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('select[name="xa"] option').length > 1);
      await page.locator('select[name="xa"]').selectOption({ index: 1 });
      await page.locator('input[name="diaChi"]').fill('12 Đường Kiểm Thử');
      const tongTruocMa = await page.locator('[data-tong-tien]').innerText();
      await page.locator('[data-ma-giam-gia]').fill('ABC');
      await page.locator('[data-ap-dung-ma]').click();
      const maSaiBaoLoi = await page.locator('[data-loi-ma-giam-gia]').isVisible();
      await page.locator('[data-ma-giam-gia]').fill('LL838');
      await page.locator('[data-ap-dung-ma]').click();
      const tongSauMa = await page.locator('[data-tong-tien]').innerText();
      const maDaApDung = await page.locator('[data-dong-giam-ma]').isVisible();
      const consentRequired = await page.evaluate(() => {
        const tb = document.querySelector('[data-thong-bao-bao-mat]');
        return Boolean(tb && tb.getBoundingClientRect().height > 0 && /Chính sách bảo mật/.test(tb.textContent || '') && !document.querySelector('input[type="checkbox"][name="dongY"]'));
      });
      const stillOnCheckout = new URL(page.url()).pathname === '/dat-hang';
      await page.locator('[data-nut-dat]').click();
      await page.waitForURL('**/cam-on', { timeout: 10000 });
      const fakeOrderSaved = await page.evaluate(() => {
        const raw = sessionStorage.getItem('2dragon-don-cuoi');
        const don = raw ? JSON.parse(raw) : null;
        return don?.hoTen === 'Khách kiểm thử' && don.maGiamGia === 'LL838' && don.giamMa > 0;
      });
      const payloadCheckout = payloadsDon.at(-1);
      kt(`${width}px form bảo mật, kiểm mã giảm giá và gửi đơn`, checkoutReady && validationShown && consentRequired && stillOnCheckout && maSaiBaoLoi && maDaApDung && tongTruocMa !== tongSauMa && fakeOrderSaved && botTrap.ariaHidden && botTrap.offscreen && botTrap.tabIndex === -1 && payloadCheckout?.website === '', `form=${checkoutReady}; lỗi form=${validationShown}; mã sai=${maSaiBaoLoi}; mã áp dụng=${maDaApDung}; bẫy ẩn/tab=${botTrap.ariaHidden}/${botTrap.offscreen}/${botTrap.tabIndex}; website=${JSON.stringify(payloadCheckout?.website)}; payload=${fakeOrderSaved}`);
    }
    if (width === 390) {
      // Kiểm tra đầu trang gọn (<= 12% chiều cao màn) và lưới sản phẩm lẻ không hở ô trên trang chủ & tìm kiếm
      for (const gridUrl of ['/', '/tim-kiem']) {
        await page.goto(new URL(gridUrl, base).href, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(250);
        const gridInfo = await page.evaluate(() => {
          const mainTop = Math.round(document.querySelector('main')?.getBoundingClientRect().top ?? 999);
          const cards = [...document.querySelectorAll('[data-the-sp]')].filter((el) => !el.hidden);
          const widths = cards.map((el) => Math.round(el.getBoundingClientRect().width));
          const containerW = cards[0]?.parentElement ? Math.round(cards[0].parentElement.getBoundingClientRect().width) : 0;
          return { mainTop, count: cards.length, widths, containerW };
        });
        const leKhongHo = gridInfo.count % 2 === 1 && gridInfo.count >= 3
          ? gridInfo.widths.at(-1) >= gridInfo.containerW - 4
          : true;
        kt(
          `390px ${gridUrl}: đầu trang gọn ≤ 12% màn hình và lưới ${gridInfo.count} SP không hở ô`,
          gridInfo.mainTop <= Math.round(height * 0.12) && leKhongHo,
          `mainTop=${gridInfo.mainTop}/${height}, widths=${gridInfo.widths.join(',')}/${gridInfo.containerW}`
        );
      }

      await page.goto(new URL('/mua/vi-da-nguyen-mieng', base).href, { waitUntil: 'load' });
      if (width < 768) {
        await page.locator('[data-mua-hero-cta]').waitFor({ state: 'visible' });
        await page.locator('[data-mua-hero-cta]').click();
        await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
      }
      await page.locator('[data-lp-form]').waitFor({ state: 'visible' });
      if (width >= 768) {
        await page.evaluate(() => document.getElementById('dat-hang-ngay')?.scrollIntoView({ behavior: 'instant', block: 'start' }));
      }
      const lpConsentDefaultChecked = await page.locator('[data-lp-form] input[name="dongY"]').isChecked();
      await page.locator('input[name="hoTen"]').fill('Khách kiểm thử');
      await page.locator('input[name="sdt"]').fill('0353458838');
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="tinh"] option').length > 1, { timeout: 5000 });
      await page.locator('select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('select[name="xa"] option').length > 1);
      await page.locator('select[name="xa"]').selectOption({ index: 1 });
      await page.locator('input[name="diaChi"]').fill('12 Đường Kiểm Thử');
      await page.locator('[data-lp-form] input[name="dongY"]').uncheck();
      await page.locator('[data-lp-nut-dat]').click();
      const lpConsentRequired = await page.locator('[data-loi="dongY"]').evaluate((el) => !el.classList.contains('hidden') && Boolean(el.textContent?.trim()));
      const lpStayedOnForm = new URL(page.url()).pathname.startsWith('/mua/');
      await page.locator('[data-lp-form] input[name="dongY"]').check();
      const lpTrap = page.locator('[data-lp-form] input[name="website"]');
      const lpBotTrapHidden = await lpTrap.evaluate((el) => el.tabIndex === -1 && el.closest('[aria-hidden="true"]') !== null && el.getBoundingClientRect().left < -1000);
      await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách kiểm thử landing');
      await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
      await page.locator('select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="xa"] option').length > 1);
      await page.locator('select[name="xa"]').selectOption({ index: 1 });
      await page.locator('[data-lp-form] input[name="diaChi"]').fill('12 Đường Kiểm Thử');
      await page.locator('[data-lp-nut-dat]').click();
      await page.waitForURL('**/cam-on', { timeout: 10000 });
      const payloadLanding = payloadsDon.at(-1);
      kt('LP /mua tích sẵn đồng ý, kiểm tra lỗi, gửi đơn giả với website rỗng và bẫy không hiện/tab được', lpConsentDefaultChecked && lpConsentRequired && lpStayedOnForm && lpBotTrapHidden && payloadLanding?.website === '', `mặc định=${lpConsentDefaultChecked}; lỗi=${lpConsentRequired}; còn form=${lpStayedOnForm}; bẫy=${lpBotTrapHidden}; website=${JSON.stringify(payloadLanding?.website)}`);
    }
    kt(`${width}px không có lỗi trình duyệt`, consoleErrors.length === 0 && failedResponses.length === 0, [...consoleErrors, ...failedResponses].join(' | '));
    await context.close();
  }
  kt('mọi POST ngoại miền được giả lập trước khi gửi', true, `${mockedExternalPosts.length} POST được mock`);
} finally {
  await browser.close();
  preview?.kill();
}

for (const r of ketQua) console.log(`${r.ok ? '✓' : '✗'} ${r.ten}${r.chiTiet ? ` — ${r.chiTiet}` : ''}`);
const loi = ketQua.filter((r) => !r.ok).length;
console.log(`\n${ketQua.length - loi}/${ketQua.length} kiểm tra đạt.`);
if (loi) process.exitCode = 1;
