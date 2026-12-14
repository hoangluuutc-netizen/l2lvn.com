// Kiểm tra giao diện & luồng mua trên trang sản phẩm (LL-M5) ở 375px, 390px và 1280px.
// Tuyệt đối không gửi đơn thử (chỉ đi tới /dat-hang để đối chiếu đúng hàng).
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Chưa cài Playwright: chạy `npm run test:e2e:cai` trong web/.'); process.exit(1); }

const webDir = path.resolve(dir, '../..');
const rootDir = path.resolve(webDir, '..');
const distDir = path.join(webDir, 'dist');
const chupDir = process.env.CHUP_ANH_DIR ? path.resolve(process.env.CHUP_ANH_DIR) : '';
if (chupDir) fs.mkdirSync(chupDir, { recursive: true });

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
  '.xml': 'application/xml; charset=utf-8',
};

let base = process.argv[2];
let server;
if (!base) {
  if (!fs.existsSync(distDir)) {
    console.error('Chưa có thư mục web/dist; hãy chạy npm run build trước.');
    process.exit(1);
  }
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url || '/', 'http://127.0.0.1').pathname);
    const clean = pathname.replace(/\/+$/, '') || '/index';
    const candidates = [
      path.join(distDir, pathname),
      path.join(distDir, `${clean}.html`),
      path.join(distDir, clean, 'index.html'),
    ];
    let file = candidates.find((p) => p.startsWith(distDir) && fs.existsSync(p) && fs.statSync(p).isFile());
    let status = 200;
    if (!file) {
      file = path.join(distDir, '404.html');
      status = 404;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(status, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  base = `http://127.0.0.1:${port}`;
}

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
const bangRes = await fetch(`${base}/du-lieu-sp.json`);
const products = bangRes.ok ? await bangRes.json() : [];
const soSanPhamCsv = fs.readFileSync(path.join(rootDir, 'products', 'products.csv'), 'utf8').trim().split(/\r?\n/).length - 1;
kt(`Tải đủ sản phẩm từ /du-lieu-sp.json theo CSV (${soSanPhamCsv})`, bangRes.ok && products.length === soSanPhamCsv, `${products.length}/${soSanPhamCsv} sản phẩm`);
const tonMock = Object.fromEntries(products.flatMap((sp) => (sp.bienThe?.length ? sp.bienThe : [{ mau: sp.mau?.[0] ?? '', tonKho: sp.tonKho }])
  .map((bt) => [`${sp.sku}|${bt.mau}|`, bt.tonKho])));

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const localHosts = new Set(['localhost', '127.0.0.1', '::1']);

try {
  for (const [width, height] of [[375, 812], [390, 844], [1280, 800]]) {
    const laDiDong = width < 768;
    const context = await browser.newContext({ viewport: { width, height } });
    const consoleErrors = [];
    const failedResponses = [];

    await context.route('**/*', async (route) => {
      const req = route.request();
      const u = new URL(req.url());
      if (req.method() === 'GET' && u.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (!localHosts.has(u.hostname)) {
        if (req.method() === 'POST') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
        return route.fulfill({ status: 204, body: '' });
      }
      return route.continue();
    });
    await context.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));

    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`); });

    for (const sp of products) {
      const resp = await page.goto(new URL(sp.url, base).href, { waitUntil: 'networkidle' });
      // @view-transition chạy 400ms; chờ xong trước khi test điều hướng sang sản phẩm kế tiếp.
      await page.waitForTimeout(450);

      const layout = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const bc = document.querySelector('nav[aria-label="Đường dẫn"] ol');
        const bcRect = bc?.getBoundingClientRect();
        const anhKhung = document.querySelector('[data-slide-anh="0"]')?.getBoundingClientRect();
        const nutThem = document.querySelector('[data-them]')?.getBoundingClientRect();
        const nutKhac = document.querySelector('a[href^="/ca-nhan-hoa?sku="]')?.getBoundingClientRect();
        const dongNhan = document.querySelector('h1')?.previousElementSibling;
        const nhanKhac = [...(dongNhan?.querySelectorAll('span') ?? [])].find((el) => el.textContent?.includes('Nhận khắc chữ'));
        const dauPhanCach = nhanKhac?.previousElementSibling;
        const nutNoi = document.querySelector('[data-nut-noi]');
        const nutNoiHien = nutNoi ? getComputedStyle(nutNoi.parentElement).display !== 'none' : false;
        const thanhMua = document.querySelector('[data-thanh-mua]');
        const thanhMuaHienCss = thanhMua ? getComputedStyle(thanhMua).display !== 'none' : false;
        const h1 = document.querySelector('h1')?.getBoundingClientRect();
        const gia = document.querySelector('h1 + div p')?.getBoundingClientRect();
        const footer = document.querySelector('footer')?.getBoundingClientRect();
        return {
          overflow,
          bcHeight: bcRect ? Math.round(bcRect.height) : 0,
          anhRatio: anhKhung && anhKhung.height ? +(anhKhung.width / anhKhung.height).toFixed(2) : 0,
          nutThemRect: nutThem ? { h: Math.round(nutThem.height), top: Math.round(nutThem.top), bottom: Math.round(nutThem.bottom) } : null,
          nutKhacRect: nutKhac ? { h: Math.round(nutKhac.height), top: Math.round(nutKhac.top) } : null,
          dauPhanCachHien: dauPhanCach ? getComputedStyle(dauPhanCach).display !== 'none' : false,
          nutNoiHien,
          thanhMuaHienCss,
          h1Top: h1 ? Math.round(h1.top) : 9999,
          giaTop: gia ? Math.round(gia.top) : 9999,
          footerHeight: footer ? Math.round(footer.height) : 0,
        };
      });

      const okLayout =
        Boolean(resp?.ok()) &&
        layout.overflow <= 0 &&
        (laDiDong ? layout.bcHeight <= 24 : true) &&
        (laDiDong ? !layout.dauPhanCachHien : true) &&
        (laDiDong ? layout.anhRatio >= 0.95 && layout.anhRatio <= 1.15 : Math.abs(layout.anhRatio - 0.8) <= 0.05) &&
        (laDiDong ? !layout.nutNoiHien && layout.thanhMuaHienCss : layout.nutNoiHien && !layout.thanhMuaHienCss) &&
        (laDiDong && layout.nutKhacRect ? layout.nutKhacRect.top >= layout.nutThemRect.bottom && layout.nutThemRect.h <= 56 && layout.nutKhacRect.h <= 56 : true);

      kt(
        `${width}px ${sp.sku}: bố cục, tỷ lệ ảnh, breadcrumb, ẩn nút nổi`,
        okLayout,
        `overflow=${layout.overflow}, bcH=${layout.bcHeight}, ratio=${layout.anhRatio}, nutNoi=${layout.nutNoiHien}, thanhMua=${layout.thanhMuaHienCss}, h1Top=${layout.h1Top}, giaTop=${layout.giaTop}`
      );

      // Kiểm tra vuốt ảnh / bấm ảnh nhỏ
      const nutAnh2 = page.locator('[data-chon-anh]').nth(1);
      if (await nutAnh2.count()) {
        await nutAnh2.click();
        await page.waitForFunction(() => {
          const ray = document.querySelector('[data-ray-anh]');
          return ray && Math.abs(ray.scrollLeft - ray.clientWidth) <= 1;
        }, null, { timeout: 3000 }).catch(() => {});
        const slideSau = await page.evaluate(() => {
          const ray = document.querySelector('[data-ray-anh]');
          return {
            scrollLeft: Math.round(ray?.scrollLeft ?? 0),
            width: Math.round(ray?.clientWidth ?? 0),
            active2: document.querySelectorAll('[data-chon-anh]')[1]?.getAttribute('aria-pressed'),
          };
        });
        kt(
          `${width}px ${sp.sku}: chuyển ảnh nhỏ và đồng bộ scroll-snap`,
          slideSau.active2 === 'true' && Math.abs(slideSau.scrollLeft - slideSau.width) <= 4,
          `scrollLeft=${slideSau.scrollLeft}, width=${slideSau.width}`
        );
      }

      if (laDiDong) {
        // Kiểm tra đầu trang mobile gọn (<= 12% chiều cao màn), nút mở tìm kiếm >= 44px, mở/thu ô tìm kiếm không giật bố cục
        const docHBefore = await page.evaluate(() => document.documentElement.scrollHeight);
        const dauTrangLucDau = await page.evaluate(() => ({
          thu: document.querySelector('[data-tim-di-dong]')?.getAttribute('data-thu'),
          mainTop: Math.round(document.querySelector('main')?.getBoundingClientRect().top ?? 999),
          nutTimH: Math.round(document.querySelector('[data-mo-tim]')?.getBoundingClientRect().height ?? 0),
        }));
        await page.locator('[data-mo-tim]').click();
        await page.waitForTimeout(250);
        const stateOpen = await page.evaluate(() => ({
          thu: document.querySelector('[data-tim-di-dong]')?.getAttribute('data-thu'),
          docH: document.documentElement.scrollHeight,
          vienKhiMo: getComputedStyle(document.querySelector('.header-hang-tren')).borderBottomColor,
        }));
        // Khi đang gõ tìm kiếm thì cuộn không thu
        await page.locator('[data-tim-di-dong] input[type="search"]').focus();
        await page.evaluate(() => window.scrollTo(0, 460));
        await page.waitForTimeout(250);
        const thuKhiFocus = await page.evaluate(() => document.querySelector('[data-tim-di-dong]')?.getAttribute('data-thu'));
        // Rời ô tìm kiếm rồi cuộn xuống -> tự thu gọn, không giật bố cục
        await page.locator('[data-tim-di-dong] input[type="search"]').blur();
        await page.evaluate(() => window.scrollTo(0, 200));
        await page.waitForTimeout(100);
        await page.evaluate(() => window.scrollTo(0, 460));
        await page.waitForTimeout(250);
        const stateDown = await page.evaluate(() => ({
          thu: document.querySelector('[data-tim-di-dong]')?.getAttribute('data-thu'),
          docH: document.documentElement.scrollHeight,
          vienKhiThu: getComputedStyle(document.querySelector('.header-hang-tren')).borderBottomColor,
        }));
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);

        kt(
          `${width}px ${sp.sku}: header gọn mở/thu ô tìm kiếm không giật bố cục`,
          dauTrangLucDau.thu === '1' &&
            dauTrangLucDau.mainTop <= Math.round(height * 0.12) &&
            dauTrangLucDau.nutTimH >= 44 &&
            stateOpen.thu === '0' &&
            thuKhiFocus === '0' &&
            stateDown.thu === '1' &&
            Math.abs(stateOpen.docH - docHBefore) <= 1 &&
            Math.abs(stateDown.docH - docHBefore) <= 1 &&
            stateOpen.vienKhiMo === 'rgba(0, 0, 0, 0)' &&
            stateDown.vienKhiThu !== 'rgba(0, 0, 0, 0)',
          `mainTop=${dauTrangLucDau.mainTop}/${height}, nutTim=${dauTrangLucDau.nutTimH}px, open=${stateOpen.thu}, focus=${thuKhiFocus}, down=${stateDown.thu}, docH=${docHBefore}/${stateOpen.docH}/${stateDown.docH}`
        );

        // Kiểm tra thanh mua ẩn khi nút mua chính trong màn hình và hiện khi cuộn qua
        await page.locator('[data-them]').scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        const anKhiThayNut = await page.evaluate(() => ({
          thanhAn: document.querySelector('[data-thanh-mua]')?.getAttribute('data-an'),
          lienHeText: document.querySelector('[data-lien-he-nhanh]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
        }));
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(300);
        const hienKhiCuonQua = await page.evaluate(() => {
          const bar = document.querySelector('[data-thanh-mua]');
          const footerLast = document.querySelector('footer > div:last-child')?.getBoundingClientRect();
          const barRect = bar?.getBoundingClientRect();
          return {
            thanhAn: bar?.getAttribute('data-an'),
            footerCovered: Boolean(footerLast && barRect && footerLast.bottom > barRect.top),
          };
        });
        kt(
          `${width}px ${sp.sku}: thanh mua ẩn/hiện đúng và không che chân trang`,
          anKhiThayNut.thanhAn === '1' &&
            anKhiThayNut.lienHeText.includes('Nhắn Zalo') &&
            anKhiThayNut.lienHeText.includes('Gọi 035.345.8838') &&
            hienKhiCuonQua.thanhAn === '0' &&
            !hienKhiCuonQua.footerCovered,
          `anKhiThay=${anKhiThayNut.thanhAn}, hienKhiCuon=${hienKhiCuonQua.thanhAn}, cheFooter=${hienKhiCuonQua.footerCovered}`
        );
      }

      if (chupDir && (sp.sku === 'VN.UW.N01' || sp.sku === 'TD.D01')) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(chupDir, `sp-${sp.sku.toLowerCase()}-${width}-top.png`) });
        if (laDiDong && sp.sku === 'VN.UW.N01') {
          await page.locator('[data-them]').scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          await page.screenshot({ path: path.join(chupDir, `sp-${sp.sku.toLowerCase()}-${width}-cta.png`) });
        }
      }
    }

    // Kiểm tra giới hạn tồn của túi TD.D01 còn 1; dùng sản phẩm còn đủ hàng cho bài giá × 10.
    const sp1 = products.find((sp) => sp.sku === 'TD.D01' && sp.tonKho === 1);
    const sp2 = products.find((sp) => sp.sku !== 'TD.D01' && sp.tonKho >= 10);
    if (!sp1 || !sp2) throw new Error('Không tìm thấy túi TD.D01 tồn 1 và sản phẩm còn ít nhất 10 chiếc trong CSV.');
    await page.goto(new URL(sp1.url, base).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());

    // 1. Bấm nút chính [data-them]
    await page.locator('[data-them]').click();
    await page.waitForSelector('dialog#tui-hang-truot[open] [data-tui-ds] li');
    const nhanDaThem = (await page.locator('[data-them]').textContent())?.trim();
    const drawerState1 = await page.evaluate(() => {
      const d = document.querySelector('dialog#tui-hang-truot');
      const r = document.querySelector('[data-tui-hop]')?.getBoundingClientRect();
      return {
        open: Boolean(d?.open),
        locked: document.documentElement.classList.contains('khoa-cuon'),
        drawerW: r ? Math.round(r.width) : 0,
        sl: document.querySelector('[data-tui-sl]')?.textContent?.trim(),
      };
    });
    if (chupDir) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(chupDir, `drawer-${width}.png`) });
    }

    // Túi TD.D01 chỉ còn 1: không thể tăng vượt tồn, sau đó vẫn có thể xóa.
    const sl2 = await page.locator('[data-tui-sl]').first().textContent();
    const sl1 = await page.locator('[data-tui-sl]').first().textContent();
    const nutTangKhoa = await page.locator('[data-tui-tang]').first().isDisabled();
    const nutGiamKhoa = await page.locator('[data-tui-giam]').first().isDisabled();
    // Xóa -> trạng thái trống
    await page.locator('[data-tui-xoa]').first().click();
    await page.waitForTimeout(100);
    const trongHien = await page.locator('[data-tui-trong]').isVisible();

    // Đóng bằng Esc
    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    const dongBangEsc = await page.evaluate(() => ({
      open: Boolean(document.querySelector('dialog#tui-hang-truot')?.open),
      locked: document.documentElement.classList.contains('khoa-cuon'),
      activeAttr: document.activeElement?.hasAttribute('data-them'),
    }));

    kt(
      `${width}px TD.D01 tồn 1 khóa tăng/giảm, xóa được, Esc trả focus`,
      nhanDaThem === 'Đã thêm' &&
        drawerState1.open &&
        drawerState1.locked &&
        drawerState1.sl === '1' &&
        (laDiDong ? drawerState1.drawerW <= Math.ceil(width * 0.92) + 1 : drawerState1.drawerW === 420) &&
        sl2 === '1' &&
        nutTangKhoa &&
        nutGiamKhoa &&
        sl1 === '1' &&
        trongHien &&
        !dongBangEsc.open &&
        !dongBangEsc.locked &&
        dongBangEsc.activeAttr,
      `nhan=${nhanDaThem}, w=${drawerState1.drawerW}, sl=${sl2}->${sl1}, tang/giamKhoa=${nutTangKhoa}/${nutGiamKhoa}, trong=${trongHien}, escOpen=${dongBangEsc.open}, focusBack=${dongBangEsc.activeAttr}`
    );

    // Giá sản phẩm theo CSV × 1 và × 10 phải nằm gọn trong danh sách.
    await page.goto(new URL(sp2.url, base).href, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.locator('[data-them]').click();
    await page.waitForSelector('dialog#tui-hang-truot[open] [data-tui-gia]');
    const gia1 = await page.evaluate(() => {
      const gia = document.querySelector('[data-tui-gia]');
      const cumSl = document.querySelector('[data-tui-giam]')?.parentElement;
      if (!gia || !cumSl) return null;
      const range = document.createRange();
      range.selectNodeContents(gia);
      return {
        text: gia.textContent?.trim(),
        soDong: range.getClientRects().length,
        cungHangVoiSoLuong: Math.abs(
          gia.getBoundingClientRect().top + gia.getBoundingClientRect().height / 2 -
          cumSl.getBoundingClientRect().top - cumSl.getBoundingClientRect().height / 2
        ) < 1,
      };
    });
    kt(
      `${width}px giá ${sp2.gia.toLocaleString('vi-VN')}đ chỉ cao một dòng`,
      gia1?.text === `${sp2.gia.toLocaleString('vi-VN')}đ` && gia1.soDong === 1 && (width !== 390 || gia1.cungHangVoiSoLuong),
      gia1 ? `giá=${gia1.text}, số dòng=${gia1.soDong}, cùng hàng 390=${gia1.cungHangVoiSoLuong}` : 'không tìm thấy giá'
    );
    if (chupDir && width === 390) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(chupDir, 'drawer-price-1-390.png') });
    }
    for (let i = 1; i < 10; i++) await page.locator('[data-tui-tang]').first().click();
    const gia10 = await page.evaluate(() => {
      const gia = document.querySelector('[data-tui-gia]');
      const danhSach = document.querySelector('[data-tui-ds]');
      if (!gia || !danhSach) return null;
      const range = document.createRange();
      range.selectNodeContents(gia);
      const giaRect = gia.getBoundingClientRect();
      const danhSachRect = danhSach.getBoundingClientRect();
      const style = getComputedStyle(danhSach);
      const leTrongPhai = danhSachRect.right - parseFloat(style.paddingRight || '0');
      return {
        text: gia.textContent?.trim(),
        soDong: range.getClientRects().length,
        giaRight: Math.round(giaRect.right * 10) / 10,
        leTrongPhai: Math.round(leTrongPhai * 10) / 10,
      };
    });
    kt(
      `${width}px giá ${(sp2.gia * 10).toLocaleString('vi-VN')}đ nằm trong mép phải danh sách túi`,
      gia10?.text === `${(sp2.gia * 10).toLocaleString('vi-VN')}đ` && gia10.soDong === 1 && gia10.giaRight <= gia10.leTrongPhai + 1,
      gia10 ? `giá=${gia10.text}, phải giá=${gia10.giaRight}, mép trong=${gia10.leTrongPhai}` : 'không tìm thấy giá hoặc danh sách'
    );
    if (chupDir && laDiDong) {
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(chupDir, `drawer-price-10-${width}.png`) });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(450);
    await page.evaluate(() => localStorage.clear());

    // 2. Thêm sản phẩm 2: ở di động bấm nút thanh đáy [data-them-day], ở máy tính bấm [data-them], rồi bấm nền để đóng
    await page.goto(new URL(sp2.url, base).href, { waitUntil: 'networkidle' });
    if (laDiDong) {
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(300);
      await page.locator('[data-them-day]').click();
    } else {
      await page.locator('[data-them]').click();
    }
    await page.waitForSelector('dialog#tui-hang-truot[open] [data-tui-ds] li');
    await page.waitForTimeout(400);
    // Bấm vào vùng nền bên trái của dialog (ngoài drawer)
    await page.mouse.click(10, 200);
    await page.waitForTimeout(450);
    const dongBangNen = await page.evaluate(() => !document.querySelector('dialog#tui-hang-truot')?.open);
    kt(`${width}px thêm bằng ${laDiDong ? 'thanh đáy' : 'nút chính'} và bấm nền đóng`, dongBangNen);

    // 3. Mở lại và đi sang /dat-hang đối chiếu đúng sản phẩm (KHÔNG gửi đơn)
    if (laDiDong) {
      await page.locator('[data-them-day]').click();
    } else {
      await page.locator('[data-them]').click();
    }
    await page.waitForSelector('dialog#tui-hang-truot[open] a[href="/dat-hang"]');
    await page.locator('dialog#tui-hang-truot a[href="/dat-hang"]').click();
    await page.waitForURL('**/dat-hang', { timeout: 10000 });
    await page.waitForSelector('[data-tom-tat] li');
    await page.waitForFunction((ten) => document.querySelector('[data-tom-tat]')?.textContent?.includes(ten), sp2.ten);
    const tomTatText = await page.locator('[data-tom-tat]').innerText();
    kt(
      `${width}px sang /dat-hang thấy đúng hàng (không gửi đơn)`,
      tomTatText.includes(sp2.ten) && tomTatText.includes('× 2'),
      tomTatText.replace(/\s+/g, ' ').trim()
    );

    kt(
      `${width}px không lỗi console hoặc HTTP >= 400`,
      consoleErrors.length === 0 && failedResponses.length === 0,
      [...consoleErrors, ...failedResponses].join(' | ')
    );

    await context.close();
  }

  // Kiểm tra prefers-reduced-motion: reduce tắt trượt
  const rmContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  const rmPage = await rmContext.newPage();
  await rmPage.goto(new URL(products[0].url, base).href, { waitUntil: 'networkidle' });
  await rmPage.locator('[data-them]').click();
  await rmPage.waitForSelector('dialog#tui-hang-truot[open]');
  const rmCheck = await rmPage.evaluate(() => {
    const hop = document.querySelector('[data-tui-hop]');
    const bar = document.querySelector('[data-thanh-mua]');
    const tim = document.querySelector('[data-tim-di-dong]');
    const dur = (el) => (el ? getComputedStyle(el).transitionDuration : '');
    return {
      hop: dur(hop),
      bar: dur(bar),
      tim: dur(tim),
    };
  });
  await rmPage.keyboard.press('Escape');
  const dongNgay = await rmPage.evaluate(() => !document.querySelector('dialog#tui-hang-truot')?.open);
  kt(
    'prefers-reduced-motion: reduce tắt trượt và đóng tức thì',
    rmCheck.hop === '0s' && rmCheck.bar === '0s' && rmCheck.tim === '0s' && dongNgay,
    `hop=${rmCheck.hop}, bar=${rmCheck.bar}, tim=${rmCheck.tim}, dongNgay=${dongNgay}`
  );
  await rmContext.close();
} finally {
  await browser.close();
  server?.close();
}

for (const r of ketQua) console.log(`${r.ok ? '✓' : '✗'} ${r.ten}${r.chiTiet ? ` — ${r.chiTiet}` : ''}`);
const loi = ketQua.filter((r) => !r.ok).length;
console.log(`\n${ketQua.length - loi}/${ketQua.length} kiểm tra LL-M5 đạt.`);
if (loi) process.exitCode = 1;
