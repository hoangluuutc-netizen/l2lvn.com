// E2E riêng cho Landing Page chính /mua/vi-da-nguyen-mieng và chuyển hướng 301 từ /lp/*.
// Landing khác: truyền `--slug=<slug> --sku=<SKU>` (ví dụ VN-SB hoặc VD-SV; mặc định là Ví Nguyên Miếng).
// Chạy sau `npm run build`. Mọi POST ngoại miền bị chặn & giả lập trước khi rời trình duyệt.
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
const distDir = path.join(webDir, 'dist');
const chupAnh = process.argv.includes('--chup') || process.env.CHUP_ANH === '1';
const thuMucAnh = path.resolve(webDir, '../docs/kiem-thu/2026-12-11/LL-M12');
const thamSo = (ten, macDinh) => process.argv.find((a) => a.startsWith(`--${ten}=`))?.slice(ten.length + 3) ?? macDinh;
const SLUG = thamSo('slug', 'vi-da-nguyen-mieng');
const SKU = thamSo('sku', 'VD-NM');
const cheDoTatDatHang = process.env.PUBLIC_DAT_HANG === '0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.xml': 'application/xml; charset=utf-8',
};

function docRedirects() {
  const f = path.join(distDir, '_redirects');
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'))
    .map((l) => {
      const [from, to, code] = l.split(/\s+/);
      return { from, to, code: Number(code) || 301 };
    });
}

function khopRedirect(rules, pathname, search) {
  for (const r of rules) {
    if (r.from.endsWith('/*')) {
      const prefix = r.from.slice(0, -1);
      if (pathname.startsWith(prefix)) {
        const splat = pathname.slice(prefix.length);
        const dest = r.to.replace(':splat', splat);
        return { location: dest.includes('?') ? dest : `${dest}${search}`, code: r.code };
      }
    } else if (pathname === r.from) {
      return { location: r.to.includes('?') ? r.to : `${r.to}${search}`, code: r.code };
    }
  }
  return null;
}

let base = process.argv.find((a) => /^https?:\/\//.test(a));
let server;
if (!base) {
  if (!fs.existsSync(distDir)) {
    console.error('Chưa có thư mục web/dist; hãy chạy npm run build trước.');
    process.exit(1);
  }
  const rules = docRedirects();
  server = http.createServer((req, res) => {
    const u = new URL(req.url || '/', 'http://127.0.0.1');
    const pathname = decodeURIComponent(u.pathname);
    const clean = pathname.replace(/\/+$/, '') || '/index';
    const candidates = [
      path.join(distDir, pathname),
      path.join(distDir, `${clean}.html`),
      path.join(distDir, clean, 'index.html'),
    ];
    let file = candidates.find((p) => p.startsWith(distDir) && fs.existsSync(p) && fs.statSync(p).isFile());
    if (!file) {
      const hit = khopRedirect(rules, pathname, u.search);
      if (hit) {
        res.writeHead(hit.code, { Location: hit.location });
        res.end();
        return;
      }
      file = path.join(distDir, '404.html');
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(file).pipe(res);
      return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  base = `http://127.0.0.1:${port}`;
}

if (chupAnh) fs.mkdirSync(thuMucAnh, { recursive: true });

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
const mockedPosts = [];
const payloadsDon = [];
const duLieuSp = await (await fetch(`${base}/du-lieu-sp.json`)).json();
const spChinh = duLieuSp.find((sp) => sp.sku === SKU);
const spMuaKem = duLieuSp.find((sp) => sp.sku === 'VNU.D01');
if (!spChinh || !spMuaKem) throw new Error(`Thiếu SKU trong /du-lieu-sp.json: ${SKU} hoặc VNU.D01`);
const giaChinh = spChinh.gia;
const giaMuaKem = spMuaKem.gia;
const tien = (so) => `${new Intl.NumberFormat('vi-VN').format(so)}đ`;
const tongHaiMon = giaChinh + giaMuaKem - 50000;
const tongHaiMonHopQua = tongHaiMon + 2 * 30000;
const tongGoiHai = 2 * giaChinh - 50000 + 2 * 30000;
const tongBaMon = 2 * giaChinh + giaMuaKem - 50000 + 3 * 30000;
const soMuaKemTheoCsv = duLieuSp.filter((sp) => sp.sku !== SKU && sp.tonKho > 0).length;
const tonMock = Object.fromEntries(duLieuSp.flatMap((sp) => (sp.bienThe?.length ? sp.bienThe : [{ mau: sp.mau?.[0] ?? '', tonKho: sp.tonKho }])
  .map((bt) => [`${sp.sku}|${bt.mau}|`, bt.tonKho])));

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const soDoBaoCao = {};

try {
  // 1. Kiểm tra 360x640, 390x700, 390x844 (điện thoại — khung đặt hàng toàn màn) và 1280x800 (máy tính — inline)
  for (const [width, height] of [[360, 640], [390, 700], [390, 844], [1280, 800]]) {
    const laDiDong = width < 768;
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const consoleErrors = [];
    const failedResponses = [];

    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (request.method() === 'POST' && url.pathname === '/api/create-order') {
        try { payloadsDon.push(request.postDataJSON()); } catch {}
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"don":{"maDon":"LL-E2E-0001","daGui":true}}' });
      }
      if (request.method() === 'POST' && !localHosts.has(url.hostname)) {
        mockedPosts.push(url.href);
        try { payloadsDon.push(request.postDataJSON()); } catch {}
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      }
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (!localHosts.has(url.hostname)) return route.fulfill({ status: 204, body: '' });
      return route.continue();
    });

    await context.addInitScript(() => {
      window.__pixelCalls = [];
      let orig;
      Object.defineProperty(window, 'twoDragonPixel', {
        configurable: true,
        get() {
          return (ten, thamSo, tuyChon) => {
            window.__pixelCalls.push({ ten, thamSo, tuyChon });
            if (typeof orig === 'function') orig(ten, thamSo, tuyChon);
          };
        },
        set(fn) { orig = fn; },
      });
    });

    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`); });

    if (!cheDoTatDatHang) {
      if (laDiDong) {
        // LL-M37 (a): Mở trang ở đầu trang (scrollY ≈ 0) → nút vàng nằm trong innerHeight, khung đặt hàng đóng sẵn
        await page.goto(new URL(`/mua/${SLUG}?utm_source=fb`, base).href, { waitUntil: 'load' });
        await page.waitForTimeout(400);
        const manDau = await page.evaluate(() => {
          const nut = [...document.querySelectorAll('[data-mua-hero-mau]')];
          const minTouch = Math.min(...nut.map((el) => {
            const r = el.getBoundingClientRect();
            return Math.min(Math.round(r.width), Math.round(r.height));
          }));
          const nutDangChon = nut.find((el) => el.getAttribute('aria-pressed') === 'true');
          const slide0 = document.querySelector('[data-mua-slide="0"] img');
          const dauTrangText = document.getElementById('dau-trang')?.innerText ?? '';
          const cta = document.querySelector('[data-mua-hero-cta]');
          const ctaRect = cta?.getBoundingClientRect();
          const secForm = document.getElementById('dat-hang-ngay');
          return {
            y: Math.round(scrollY),
            innerHeight: window.innerHeight,
            overflow: document.documentElement.scrollWidth - window.innerWidth,
            soNut: nut.length,
            minTouch,
            laTheChip: nut.every((el) => el.classList.contains('chip') && Boolean(el.textContent?.trim())),
            mauChon: nutDangChon?.getAttribute('data-mua-hero-mau') ?? '',
            nhan: document.querySelector('[data-mua-hero-mau-ten]')?.textContent?.trim() ?? '',
            coGiaNiemYet: /Giá niêm yết:/i.test(dauTrangText),
            coNhanUuDai: Boolean(document.querySelector('[data-mua-uu-dai]')?.textContent?.includes('Ưu đãi đặc quyền')),
            coNutVang: Boolean(cta?.classList.contains('ll-btn-uu-dai-vang') && cta.textContent?.includes('Đặt hàng với ưu đãi còn')),
            ctaBottom: ctaRect ? Math.round(ctaRect.bottom) : 9999,
            ctaHeight: ctaRect ? Math.round(ctaRect.height) : 0,
            coThemGio: /Thêm vào giỏ hàng/i.test(dauTrangText),
            sheetDangDong: secForm?.getAttribute('data-sheet-mo') !== '1' && secForm?.getAttribute('role') !== 'dialog',
            src0: slide0?.currentSrc || slide0?.src || '',
          };
        });
        const pixelDau = await page.evaluate(() => (window.__pixelCalls ?? []).map((c) => c.ten));
        kt(
          `${width}×${height} màn đầu vừa 1 khung (scrollY=0, nút vàng ≤ ${height}px, thẻ màu ≥40px, không tràn ngang, khung đóng)`,
          manDau.y <= 5 &&
            manDau.overflow <= 0 &&
            !pixelDau.includes('InitiateCheckout') &&
            manDau.soNut >= 2 &&
            manDau.minTouch >= 40 &&
            manDau.laTheChip &&
            manDau.mauChon === manDau.nhan &&
            (!spChinh.giaGoc || (manDau.coGiaNiemYet && manDau.coNhanUuDai && manDau.coNutVang)) &&
            manDau.ctaBottom <= manDau.innerHeight &&
            manDau.ctaHeight >= 44 &&
            !manDau.coThemGio &&
            manDau.sheetDangDong,
          JSON.stringify(manDau)
        );

        // LL-M37 (b): Ở 360×640 và 390×700: chọn màu → bấm nút vàng → khung [role=dialog] hiện, radio đúng màu, mọi ô bắt buộc + nút Đặt hàng ≤ innerHeight
        if (height <= 700) {
          const nutMauThuHai = page.locator('[data-mua-hero-mau][aria-pressed="false"]').first();
          const mauThuHai = await nutMauThuHai.getAttribute('data-mua-hero-mau');
          await nutMauThuHai.click();
          await page.waitForTimeout(250);
          await page.locator('[data-mua-hero-cta]').click();
          await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
          await page.waitForTimeout(200);
          const khungInfo = await page.evaluate(() => {
            const dlg = document.querySelector('#dat-hang-ngay[role="dialog"][aria-modal="true"]');
            const form = dlg?.querySelector('[data-lp-form]');
            const batBuoc = ['input[name="hoTen"]', 'input[name="sdt"]', 'select[name="tinh"]', 'select[name="xa"]', 'input[name="diaChi"]', 'input[name="dongY"]', '[data-lp-nut-dat]'];
            const rects = Object.fromEntries(batBuoc.map((s) => {
              const el = form?.querySelector(s);
              const r = el?.getBoundingClientRect();
              return [s, r ? Math.round(r.bottom) : 9999];
            }));
            const maxBottom = Math.max(...Object.values(rects));
            const nutDong = dlg?.querySelector('[data-mua-sheet-dong]')?.getBoundingClientRect();
            return {
              coDialog: Boolean(dlg),
              ariaLabelledby: dlg?.getAttribute('aria-labelledby') ?? '',
              radioForm: form?.querySelector('input[name="mau"]:checked')?.value ?? '',
              sheetMau: form?.querySelector('[data-sheet-tom-tat-mau]')?.textContent?.trim() ?? '',
              activeTag: document.activeElement?.tagName ?? '',
              stickyAn: document.querySelector('[data-mua-sticky]')?.getAttribute('data-an'),
              tuyChonMo: Boolean(form?.querySelector('[data-lp-tuy-chon]')?.open),
              maBoxMo: Boolean(form?.querySelector('[data-lp-ma-box]')?.open),
              nutDongMin: nutDong ? Math.min(Math.round(nutDong.width), Math.round(nutDong.height)) : 0,
              maxBottom,
              innerHeight: window.innerHeight,
              overflow: document.documentElement.scrollWidth - window.innerWidth,
              rects,
            };
          });
          kt(
            `${width}×${height} chọn màu (${mauThuHai}) → mở khung [role=dialog] vừa 1 màn (maxBottom ≤ ${height}px), đúng màu, không tự focus ô nhập`,
            khungInfo.coDialog &&
              khungInfo.ariaLabelledby === 'lp-sheet-tieu-de' &&
              khungInfo.radioForm === mauThuHai &&
              khungInfo.sheetMau === mauThuHai &&
              !['INPUT', 'SELECT', 'TEXTAREA'].includes(khungInfo.activeTag) &&
              khungInfo.stickyAn === '1' &&
              !khungInfo.tuyChonMo &&
              !khungInfo.maBoxMo &&
              khungInfo.nutDongMin >= 44 &&
              khungInfo.maxBottom <= khungInfo.innerHeight &&
              khungInfo.overflow <= 0,
            JSON.stringify(khungInfo)
          );

          // Đổi màu trong khung sang "Đen" → đồng bộ ngược về nút màu màn đầu
          await page.locator('[data-lp-form] input[name="mau"][value="Đen"]').check();
          await page.waitForTimeout(200);
          const dongBoMau = await page.evaluate(() => ({
            heroPressed: document.querySelector('[data-mua-hero-mau="Đen"]')?.getAttribute('aria-pressed'),
            heroNhan: document.querySelector('[data-mua-hero-mau-ten]')?.textContent?.trim(),
            sheetMau: document.querySelector('[data-sheet-tom-tat-mau]')?.textContent?.trim(),
            heroSrc0: document.querySelector('[data-mua-slide="0"] img')?.currentSrc || '',
          }));
          kt(
            `${width}×${height} đổi màu trong khung (Đen) → đồng bộ ngược về nút màu và ảnh đầu trang`,
            dongBoMau.heroPressed === 'true' && dongBoMau.heroNhan === 'Đen' && dongBoMau.sheetMau === 'Đen' && /-den-1/.test(dongBoMau.heroSrc0),
            JSON.stringify(dongBoMau)
          );

          // LL-M37 (d): ✕ và nút Quay lại đóng khung, dữ liệu đã nhập còn nguyên
          if (width === 390 && height === 700) {
            await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách Giữ Dữ Liệu');
            await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
            await page.locator('[data-mua-sheet-dong]').click();
            await page.waitForTimeout(250);
            const sauDongX = await page.evaluate(() => ({
              coDialog: Boolean(document.querySelector('#dat-hang-ngay[role="dialog"]')),
              khoaCuon: document.documentElement.classList.contains('khoa-cuon'),
              hoTen: document.querySelector('[data-lp-form] input[name="hoTen"]')?.value,
              sdt: document.querySelector('[data-lp-form] input[name="sdt"]')?.value,
            }));
            // Mở lại rồi bấm Quay lại của trình duyệt (popstate)
            await page.locator('[data-mua-hero-cta]').click();
            await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
            await page.goBack();
            await page.waitForTimeout(250);
            const sauBack = await page.evaluate(() => ({
              pathname: location.pathname,
              coDialog: Boolean(document.querySelector('#dat-hang-ngay[role="dialog"]')),
              hoTen: document.querySelector('[data-lp-form] input[name="hoTen"]')?.value,
              sdt: document.querySelector('[data-lp-form] input[name="sdt"]')?.value,
            }));
            // Mở lại rồi bấm Esc
            await page.locator('[data-mua-hero-cta]').click();
            await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
            await page.keyboard.press('Escape');
            await page.waitForTimeout(250);
            const sauEsc = await page.evaluate(() => ({
              coDialog: Boolean(document.querySelector('#dat-hang-ngay[role="dialog"]')),
              hoTen: document.querySelector('[data-lp-form] input[name="hoTen"]')?.value,
            }));
            kt(
              `${width}×${height} ✕, nút Quay lại và Esc đóng khung, không mất dữ liệu đã nhập`,
              !sauDongX.coDialog && !sauDongX.khoaCuon && sauDongX.hoTen === 'Khách Giữ Dữ Liệu' && sauDongX.sdt === '0353458838' &&
                sauBack.pathname === `/mua/${SLUG}` && !sauBack.coDialog && sauBack.hoTen === 'Khách Giữ Dữ Liệu' && sauBack.sdt === '0353458838' &&
                !sauEsc.coDialog && sauEsc.hoTen === 'Khách Giữ Dữ Liệu',
              JSON.stringify({ sauDongX, sauBack, sauEsc })
            );

            // LL-M37 (e): Mở link có #dat-hang-ngay → khung mở sẵn
            await page.goto(new URL(`/mua/${SLUG}?utm_source=hash#dat-hang-ngay`, base).href, { waitUntil: 'load' });
            await page.waitForTimeout(300);
            const hashMo = await page.evaluate(() => Boolean(document.querySelector('#dat-hang-ngay[role="dialog"][data-sheet-mo="1"]')));
            kt(`${width}×${height} mở link #dat-hang-ngay → khung đặt hàng mở sẵn`, hashMo, `hashMo=${hashMo}`);
          }
        }
      } else {
        // Máy tính (1280px): giữ nguyên hành vi inline LL-M35/LL-M36
        const viTri = () => page.evaluate(() => ({
          form: Math.round(document.querySelector('[data-lp-form]').getBoundingClientRect().top),
          secForm: Math.round(document.getElementById('dat-hang-ngay').getBoundingClientRect().top),
          header: Math.round(document.querySelector('header').getBoundingClientRect().bottom),
          y: Math.round(scrollY),
        }));
        await page.goto(new URL(`/mua/${SLUG}?utm_source=fb`, base).href, { waitUntil: 'load' });
        await page.waitForTimeout(450);
        const luc = await viTri();
        const pixelDau = await page.evaluate(() => (window.__pixelCalls ?? []).map((c) => c.ten));
        const mauDauInfo = await page.evaluate(() => {
          const nut = [...document.querySelectorAll('[data-mua-hero-mau]')];
          const minTouch = Math.min(...nut.map((el) => {
            const r = el.getBoundingClientRect();
            return Math.min(Math.round(r.width), Math.round(r.height));
          }));
          const nutDangChon = nut.find((el) => el.getAttribute('aria-pressed') === 'true');
          const slide0 = document.querySelector('[data-mua-slide="0"] img');
          const dauTrangText = document.getElementById('dau-trang')?.innerText ?? '';
          const cta = document.querySelector('[data-mua-hero-cta]');
          return {
            soNut: nut.length,
            minTouch,
            laTheChip: nut.every((el) => el.classList.contains('chip') && Boolean(el.textContent?.trim())),
            mauChon: nutDangChon?.getAttribute('data-mua-hero-mau') ?? '',
            nhan: document.querySelector('[data-mua-hero-mau-ten]')?.textContent?.trim() ?? '',
            coGiaNiemYet: /Giá niêm yết:/i.test(dauTrangText),
            coNhanUuDai: Boolean(document.querySelector('[data-mua-uu-dai]')?.textContent?.includes('Ưu đãi đặc quyền')),
            coNutVang: Boolean(cta?.classList.contains('ll-btn-uu-dai-vang') && cta.textContent?.includes('Đặt hàng với ưu đãi còn')),
            coThemGio: /Thêm vào giỏ hàng/i.test(dauTrangText),
            src0: slide0?.currentSrc || slide0?.src || '',
          };
        });
        kt(
          `${width}×${height} mở trang ở đầu trang (scrollY ≈ 0), có Giá niêm yết, nhãn Ưu đãi đặc quyền, thẻ màu ≥44px, nút vàng ưu đãi`,
          luc.y <= 5 &&
            !pixelDau.includes('InitiateCheckout') &&
            mauDauInfo.soNut >= 2 &&
            mauDauInfo.minTouch >= 44 &&
            mauDauInfo.laTheChip &&
            mauDauInfo.mauChon === mauDauInfo.nhan &&
            (!spChinh.giaGoc || (mauDauInfo.coGiaNiemYet && mauDauInfo.coNhanUuDai && mauDauInfo.coNutVang)) &&
            !mauDauInfo.coThemGio,
          JSON.stringify({ luc, pixelDau, mauDauInfo })
        );

        const nutMauThuHai = page.locator('[data-mua-hero-mau][aria-pressed="false"]').first();
        const mauThuHai = await nutMauThuHai.getAttribute('data-mua-hero-mau');
        await nutMauThuHai.click();
        await page.waitForTimeout(350);
        const sauChonHero = await page.evaluate(() => {
          const slide0 = document.querySelector('[data-mua-slide="0"] img');
          const dai = document.querySelector('[data-mua-dai-anh]');
          return {
            src0: slide0?.currentSrc || slide0?.src || '',
            tai0: Boolean(slide0?.complete && slide0?.naturalWidth > 0),
            nhanHero: document.querySelector('[data-mua-hero-mau-ten]')?.textContent?.trim() ?? '',
            radioForm: document.querySelector('[data-lp-form] input[name="mau"]:checked')?.value ?? '',
            daiMau: document.querySelector('[data-mua-dai-mau]')?.textContent?.trim() ?? '',
            daiSrc: dai?.currentSrc || dai?.src || '',
          };
        });
        kt(
          `${width}×${height} bấm ô màu đầu trang (${mauThuHai}) → ảnh đầu trang đổi và radio form đổi theo`,
          sauChonHero.tai0 && sauChonHero.src0 !== mauDauInfo.src0 && sauChonHero.nhanHero === mauThuHai && sauChonHero.radioForm === mauThuHai && sauChonHero.daiMau === mauThuHai,
          JSON.stringify(sauChonHero)
        );

        await page.locator('[data-mua-hero-cta]').click();
        await page.waitForTimeout(450);
        const sauBamCta = await page.evaluate(() => ({
          secForm: Math.round(document.getElementById('dat-hang-ngay').getBoundingClientRect().top),
          header: Math.round(document.querySelector('header').getBoundingClientRect().bottom),
          radioForm: document.querySelector('[data-lp-form] input[name="mau"]:checked')?.value ?? '',
          activeTag: document.activeElement?.tagName ?? '',
          y: Math.round(scrollY),
        }));
        kt(
          `${width}×${height} bấm "Đặt hàng ngay" → #dat-hang-ngay trong màn hình, đúng màu, không tự focus ô nhập`,
          sauBamCta.secForm >= sauBamCta.header - 10 && sauBamCta.secForm < height / 2 && sauBamCta.radioForm === mauThuHai && !['INPUT', 'SELECT', 'TEXTAREA'].includes(sauBamCta.activeTag),
          JSON.stringify(sauBamCta)
        );

        const docDai = () => page.evaluate(() => {
          const a = document.querySelector('[data-mua-dai-anh]');
          const slide0 = document.querySelector('[data-mua-slide="0"] img');
          return {
            src: a.currentSrc || a.src,
            tai: a.complete && a.naturalWidth > 0,
            mau: document.querySelector('[data-mua-dai-mau]').textContent?.trim(),
            heroPressed: document.querySelector('[data-mua-hero-mau="Đen"]')?.getAttribute('aria-pressed'),
            heroNhan: document.querySelector('[data-mua-hero-mau-ten]')?.textContent?.trim(),
            heroSrc0: slide0?.currentSrc || slide0?.src || '',
          };
        });
        const dai1 = await docDai();
        await page.locator('[data-lp-form] input[name="mau"][value="Đen"]').check();
        await page.waitForTimeout(400);
        const dai2 = await docDai();
        await page.locator('[data-mua-dai-xem]').click();
        await page.waitForTimeout(600);
        const anhDau = await page.evaluate(() => Math.round(document.querySelector('[data-mua-slide="0"]').getBoundingClientRect().top));
        kt(
          `${width}×${height} đổi màu trong form (Đen) → ảnh form và ô màu đầu trang đồng bộ, nút xem chi tiết về đầu trang`,
          dai1.tai && dai2.tai && dai2.mau === 'Đen' && /-den-1/.test(dai2.src) && dai2.heroPressed === 'true' && dai2.heroNhan === 'Đen' && /-den-1/.test(dai2.heroSrc0) && anhDau >= 0 && anhDau < 250,
          JSON.stringify({ dai1, dai2, anhDau })
        );

        await page.goto(new URL(`/mua/${SLUG}?utm_source=hash#dat-hang-ngay`, base).href, { waitUntil: 'load' });
        await page.waitForTimeout(350);
        const hashForm = await viTri();
        kt(
          `${width}×${height} mở link #dat-hang-ngay → vào thẳng form`,
          hashForm.y > 200 && hashForm.secForm >= hashForm.header - 10 && hashForm.secForm < height / 2,
          JSON.stringify(hashForm)
        );
      }
    }
    const res = await page.goto(new URL(`/mua/${SLUG}`, base).href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(350);

    const doDac = await page.evaluate(() => {
      const rect = (sel) => {
        const el = document.querySelector(sel);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height), width: Math.round(r.width) };
      };
      const mainText = document.querySelector('main')?.innerText ?? '';
      const navLinks = [...document.querySelectorAll('header a')].map((a) => a.getAttribute('href'));
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        anh: rect('[data-mua-slide="0"]'),
        h1: rect('[data-mua-h1]'),
        gia: rect('[data-mua-gia]'),
        cta: rect('[data-mua-hero-cta]'),
        lienHe: rect('[data-mua-hero-lien-he]'),
        ngayGiao: rect('[data-mua-ngay-giao]'),
        coNoindex: Boolean(document.querySelector('meta[name="robots"][content*="noindex"]')),
        coDanhGia: Boolean(document.querySelector('[data-mua-danh-gia]')),
        coForm: Boolean(document.querySelector('[data-lp-form]')),
        coMuaKem: Boolean(document.querySelector('[data-lp-mua-kem]')),
        coNutDat: Boolean(document.querySelector('[data-mua-hero-cta], [data-lp-nut-dat], [data-mua-sticky]')),
        navLinks,
        coTuCam: /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|bán chạy|chỉ còn\s+\d/i.test(mainText),
        coBaoHanhDuongMay: /bảo hành đường may/i.test(mainText),
        vuot: [...document.querySelectorAll('body *')].map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.width > 0 && r.right > innerWidth + 1)
          .slice(0, 8).map(({ el, r }) => `${el.tagName.toLowerCase()}.${String(el.className?.baseVal ?? el.className ?? '').toString().trim().replace(/\s+/g, '.').slice(0, 50)}:${Math.round(r.right)}`),
      };
    });

    kt(
      `${width}×${height} tải trang /mua/${SLUG} không tràn ngang, có noindex, không từ cấm`,
      Boolean(res?.ok()) && doDac.scrollWidth <= doDac.innerWidth && doDac.coNoindex && !doDac.coDanhGia && !doDac.coTuCam && !doDac.coBaoHanhDuongMay,
      `HTTP ${res?.status()}, rộng ${doDac.scrollWidth}/${doDac.innerWidth}, cao ${doDac.scrollHeight}px, header=${doDac.navLinks.join(',')}, vượt=${doDac.vuot.join('|')}`
    );

    if (width === 390 && height === 700) {
      soDoBaoCao['390'] = doDac;
      kt('390px chiều cao tổng ≤ 6600px (thêm khối mua kèm riêng LL-M17)', doDac.scrollHeight <= 6600, `${doDac.scrollHeight}px`);
    }
    if (width === 1280) {
      soDoBaoCao['1280'] = doDac;
    }

    if (cheDoTatDatHang) {
      kt(
        `${width}×${height} PUBLIC_DAT_HANG=0 không còn nút đặt hàng, form và khối mua kèm`,
        !doDac.coForm && !doDac.coMuaKem && !doDac.coNutDat && Boolean(doDac.lienHe),
        `form=${doDac.coForm}, muaKem=${doDac.coMuaKem}, nutDat=${doDac.coNutDat}, lienHe=${Boolean(doDac.lienHe)}`
      );
    } else if (width === 1280) {
      // Chờ khối "Thường được mua kèm" nạp xong từ /du-lieu-sp.json
      await page.waitForFunction(() => document.querySelectorAll('[data-mua-kem-the]').length >= 3, { timeout: 5000 });

      // Kiểm tra vùng form sau khi cuộn tới #dat-hang-ngay
      await page.evaluate(() => {
        document.getElementById('dat-hang-ngay')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
      await page.waitForTimeout(250);

      const doForm = await page.evaluate(() => {
        const header = document.querySelector('header');
        const form = document.querySelector('[data-lp-form]');
        const tieuDe = form?.querySelector('[data-lp-tieu-de]');
        const nutDat = form?.querySelector('[data-lp-nut-dat]');
        const dongY = form?.querySelector('input[name="dongY"]');
        const tuyChon = form?.querySelector('[data-lp-tuy-chon]');
        const dsMuaKem = document.querySelector('[data-lp-mua-kem-ds]');
        const theMuaKem = [...(document.querySelectorAll('[data-mua-kem-the]') ?? [])];
        const oNhapHien = [...(form?.querySelectorAll('input[type="text"], input[type="tel"], input[type="number"], select') ?? [])]
          .filter((el) => el.offsetParent !== null && !el.closest('details:not([open])'));
        const minCaoO = Math.min(...oNhapHien.map((el) => Math.round(el.getBoundingClientRect().height)));
        const minCoChu = Math.min(...oNhapHien.map((el) => parseFloat(getComputedStyle(el).fontSize)));
        const hr = header?.getBoundingClientRect();
        const fr = form?.getBoundingClientRect();
        const tr = tieuDe?.getBoundingClientRect();
        const br = nutDat?.getBoundingClientRect();
        return {
          headerBottom: hr ? Math.round(hr.bottom) : 0,
          formHeight: fr ? Math.round(fr.height) : 0,
          tieuDeTop: tr ? Math.round(tr.top) : -1,
          nutDatBottom: br ? Math.round(br.bottom) : 9999,
          tieuDeToNut: tr && br ? Math.round(br.bottom - tr.top) : 9999,
          dongYChecked: Boolean(dongY?.checked),
          tuyChonMo: Boolean(tuyChon?.open),
          soTheMuaKem: theMuaKem.length,
          skusMuaKem: theMuaKem.map((el) => el.getAttribute('data-mua-kem-the')),
          rongTheDau: theMuaKem[0] ? Math.round(theMuaKem[0].getBoundingClientRect().width) : 0,
          cuonNgangMuaKem: dsMuaKem ? dsMuaKem.scrollWidth > dsMuaKem.clientWidth : false,
          loiMoi: form?.querySelector('[data-lp-loi-moi-mua-them]')?.textContent?.trim() ?? '',
          minCaoO,
          minCoChu,
          docHeight: document.documentElement.scrollHeight,
          cacO: oNhapHien.map((el) => `${el.name || el.getAttribute('aria-label') || el.tagName}:${Math.round(el.getBoundingClientRect().height)}px/${getComputedStyle(el).fontSize}`),
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        };
      });

      soDoBaoCao['form_1280'] = doForm;
      const haiCot1280 = await page.evaluate(() => {
        const anh = document.querySelector('[data-mua-dai-sp]')?.getBoundingClientRect();
        const form = document.querySelector('[data-lp-form]')?.getBoundingClientRect();
        return {
          traiPhai: Boolean(anh && form && anh.right <= form.left + 2 && anh.width >= 320),
          khongSoSanh: !document.querySelector('.mua-cv-so-sanh'),
          khongHopQuaNgoai: !document.querySelector('[data-mua-hop-qua]'),
        };
      });
      const gon1280 =
        doForm.tieuDeTop >= doForm.headerBottom &&
        doForm.formHeight > 0 &&
        doForm.nutDatBottom <= doForm.docHeight &&
        doForm.soTheMuaKem === soMuaKemTheoCsv &&
        doForm.dongYChecked &&
        !doForm.tuyChonMo &&
        doForm.minCaoO >= 44 &&
        doForm.minCoChu >= 16 &&
        doForm.scrollWidth <= doForm.innerWidth &&
        haiCot1280.traiPhai &&
        haiCot1280.khongSoSanh &&
        haiCot1280.khongHopQuaNgoai;
      kt(
        `1280×${height} form 2 cột (ảnh trái, form phải), bỏ bảng so sánh, đủ ${soMuaKemTheoCsv} sản phẩm CSV, ô ≥44px/16px`,
        gon1280,
        `form=${doForm.formHeight}px, haiCot=${JSON.stringify(haiCot1280)}, muaKem=${doForm.skusMuaKem.join(',')}, ô=${doForm.cacO.join(';')}`
      );

      if (chupAnh) {
        await page.screenshot({ path: path.join(thuMucAnh, 'sau-mua-1280-chua-them.png'), fullPage: false });
      }

      // Kiểm thử tương tác mua kèm trên 1280px: thêm VNU.D01, tính combo và quà, rồi bỏ món
      await page.locator('[data-mua-kem-them="VNU.D01"]').click();
      const sauThem1280 = await page.evaluate(() => ({
        trangThai: document.querySelector('[data-mua-kem-trang-thai="VNU.D01"]')?.textContent?.trim(),
        loiMoi: document.querySelector('[data-lp-loi-moi-mua-them]')?.textContent?.trim(),
        tong: document.querySelector('[data-lp-tong]')?.textContent?.trim(),
        nutDat: document.querySelector('[data-lp-nut-dat]')?.textContent?.trim(),
        soDongTomTat: document.querySelectorAll('[data-lp-tom-tat-dong] li').length,
        giamAn: document.querySelector('[data-lp-dong-giam]')?.classList.contains('hidden'),
      }));
      kt(
        `1280px thêm VNU.D01 → giảm combo, tổng ${tien(tongHaiMon)}, tóm tắt 2 dòng, nút cập nhật`,
        sauThem1280.trangThai === 'Đã thêm ✓' &&
          sauThem1280.loiMoi === 'Đơn đã được giảm 50.000đ' &&
          sauThem1280.tong === tien(tongHaiMon) &&
          sauThem1280.nutDat === `Đặt hàng · ${tien(tongHaiMon)}` &&
          sauThem1280.soDongTomTat === 2 &&
          !sauThem1280.giamAn,
        JSON.stringify(sauThem1280)
      );
      if (chupAnh) {
        await page.screenshot({ path: path.join(thuMucAnh, 'sau-mua-1280-da-them.png'), fullPage: false });
      }

      // Bật hộp quà khi có 2 sản phẩm -> cộng phí theo số lượng, kiểm lại COD
      await page.locator('[data-lp-tuy-chon] summary').click();
      await page.locator('[data-lp-form] input[name="hopQua"]').check();
      const khac2Sp = await page.evaluate(() => ({
        tong: document.querySelector('[data-lp-tong]')?.textContent?.trim(),
        phiHopQua: document.querySelector('[data-lp-phi-hop-qua]')?.textContent?.trim(),
        coc: document.querySelector('[data-lp-coc]')?.textContent?.trim(),
        cod: document.querySelector('[data-lp-cod-con-lai]')?.textContent?.trim(),
      }));
      kt(
        `1280px 2 SP bật hộp quà → phí ${tien(2 * 30000)}, tổng và COD ${tien(tongHaiMonHopQua)}`,
        khac2Sp.phiHopQua === tien(2 * 30000) && khac2Sp.coc === '0đ' && khac2Sp.cod === tien(tongHaiMonHopQua) && khac2Sp.tong === tien(tongHaiMonHopQua),
        JSON.stringify(khac2Sp)
      );

      // Tắt hộp quà & bỏ món VNU.D01 -> quay về giá hiện tại của SKU chính, 1 dòng
      await page.locator('[data-lp-form] input[name="hopQua"]').uncheck();
      await page.locator('[data-mua-kem-bo="VNU.D01"]').click();
      const sauBo1280 = await page.evaluate(() => ({
        coNutThem: Boolean(document.querySelector('[data-mua-kem-them="VNU.D01"]')),
        tong: document.querySelector('[data-lp-tong]')?.textContent?.trim(),
        nutDat: document.querySelector('[data-lp-nut-dat]')?.textContent?.trim(),
        soDongTomTat: document.querySelectorAll('[data-lp-tom-tat-dong] li').length,
        loiMoi: document.querySelector('[data-lp-loi-moi-mua-them]')?.textContent?.trim(),
      }));
      kt(
        `1280px bỏ món mua kèm → quay về 1 dòng, tổng ${tien(giaChinh)}, hiện lại lời mời`,
        sauBo1280.coNutThem && sauBo1280.tong === tien(giaChinh) && sauBo1280.nutDat === `Đặt hàng · ${tien(giaChinh)}` && sauBo1280.soDongTomTat === 1 && /50\.000đ/.test(sauBo1280.loiMoi ?? ''),
        JSON.stringify(sauBo1280)
      );

      // Kiểm tra chuyển hướng 301 /lp/${SLUG}?utm_source=fb → /mua/${SLUG}?utm_source=fb
      const res301 = await fetch(new URL(`/lp/${SLUG}?utm_source=fb&fbclid=ll18test`, base), { redirect: 'manual' });
      const loc301 = res301.headers.get('location') ?? '';
      await page.goto(new URL(`/lp/${SLUG}?utm_source=fb&fbclid=ll18test`, base).href, { waitUntil: 'domcontentloaded' });
      const urlSau301 = new URL(page.url());
      kt(
        `1280px /lp/${SLUG}?utm_source=fb chuyển hướng 301 về /mua/${SLUG} giữ nguyên query`,
        res301.status === 301 &&
          loc301 === `/mua/${SLUG}?utm_source=fb&fbclid=ll18test` &&
          urlSau301.pathname === `/mua/${SLUG}` &&
          urlSau301.searchParams.get('utm_source') === 'fb' &&
          urlSau301.searchParams.get('fbclid') === 'll18test',
        `status=${res301.status}, location=${loc301}, url=${urlSau301.pathname}${urlSau301.search}`
      );
    } else if (width === 390 && height === 700) {
      // Chờ khối "Thường được mua kèm" nạp xong từ /du-lieu-sp.json
      await page.waitForFunction(() => document.querySelectorAll('[data-mua-kem-the]').length >= 3, { timeout: 5000 });

      // Kiểm tra thanh dính đáy hiện khi lướt qua nút vàng, bấm mở khung, ẩn khi khung mở hoặc tới footer
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      const anDau = await page.locator('[data-mua-sticky]').getAttribute('data-an');
      await page.locator('[data-gioi-thieu-sp]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      const hienGiua = await page.locator('[data-mua-sticky]').getAttribute('data-an');
      await page.locator('[data-mua-sticky-cta]').click();
      await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
      await page.waitForTimeout(150);
      const anKhiMo = await page.locator('[data-mua-sticky]').getAttribute('data-an');
      await page.locator('[data-mua-sheet-dong]').click();
      await page.waitForTimeout(250);
      await page.locator('footer').scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);
      const anFooter = await page.locator('[data-mua-sticky]').getAttribute('data-an');
      kt(
        '390px thanh dính đáy hiện khi qua nút đầu trang, bấm mở khung, ẩn ở đầu trang, khi khung mở và chân trang',
        anDau === '1' && hienGiua === '0' && anKhiMo === '1' && anFooter === '1',
        `đầu=${anDau}, giữa=${hienGiua}, khiMở=${anKhiMo}, footer=${anFooter}`
      );

      await page.waitForTimeout(1600);
      const footerText390 = await page.locator('footer').innerText();
      kt(
        '390px sau khi chữ tùy chỉnh chạy xong, chân trang LP vẫn còn Chủ sở hữu, MST cá nhân và địa chỉ mới',
        footerText390.includes('Chủ sở hữu') &&
          footerText390.includes('MST cá nhân') &&
          footerText390.includes('Căn hộ 1904, Tòa HH03A, Tổ dân phố Thanh Hà 1, Xã Bình Minh, Thành phố Hà Nội'),
        footerText390.slice(-220)
      );

      // Thêm 1 sản phẩm mua kèm ở dưới trang, rồi bấm nút Đặt hàng ở #chon-goi để mở khung
      await page.locator('[data-mua-kem-them="VNU.D01"]').click();
      await page.locator('[data-mua-toi-form]').click();
      await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
      await page.waitForTimeout(200);

      // Tăng SL lên 2 bằng nút + trong dòng tóm tắt khung và bật hộp quà trong mục thu gọn
      const detailsTruoc = await page.locator('[data-lp-tuy-chon]').evaluate((el) => el.open);
      await page.locator('[data-sheet-sl-tang]').click();
      await page.locator('[data-lp-tuy-chon] summary').click();
      await page.locator('[data-lp-form] input[name="hopQua"]').check();
      const muaKem390 = await page.evaluate(() => ({
        sl: document.querySelector('[data-lp-form] input[name="soLuong"]')?.value,
        slHien: document.querySelector('[data-sheet-sl-hien]')?.textContent?.trim(),
        tong: document.querySelector('[data-lp-tong]')?.textContent?.trim(),
        sheetGia: document.querySelector('[data-sheet-tom-tat-gia]')?.textContent?.trim(),
        stickyGia: document.querySelector('[data-sticky-gia]')?.textContent?.trim(),
        nutDat: document.querySelector('[data-lp-nut-dat]')?.textContent?.trim(),
        soDong: document.querySelectorAll('[data-lp-tom-tat-dong] li').length,
        phiHopQua: document.querySelector('[data-lp-phi-hop-qua]')?.textContent?.trim(),
        coc: document.querySelector('[data-lp-coc]')?.textContent?.trim(),
        codConLai: document.querySelector('[data-lp-cod-con-lai]')?.textContent?.trim(),
        detailsMo: Boolean(document.querySelector('[data-lp-tuy-chon]')?.open),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }));
      kt(
        '390px trong khung đặt hàng: tăng SL=2 + hộp quà + 1 SP mua kèm (3 SP, giảm combo 50k, đồng bộ tổng & thanh đáy)',
        !detailsTruoc &&
          muaKem390.detailsMo &&
          muaKem390.sl === '2' &&
          muaKem390.slHien === '2' &&
          muaKem390.soDong === 2 &&
          muaKem390.tong === tien(tongBaMon) &&
          muaKem390.sheetGia === tien(tongBaMon) &&
          muaKem390.stickyGia === tien(tongBaMon) &&
          muaKem390.nutDat === `Đặt hàng · ${tien(tongBaMon)}` &&
          muaKem390.phiHopQua === tien(3 * 30000) &&
          muaKem390.coc === '0đ' &&
          muaKem390.codConLai === tien(tongBaMon) &&
          muaKem390.overflow <= 0,
        JSON.stringify({ detailsTruoc, ...muaKem390 })
      );

      // Kiểm tra Pixel events (ViewContent, AddToCart, InitiateCheckout)
      const pixelEvents = await page.evaluate(() => window.__pixelCalls.map((c) => c.ten));
      kt(
        '390px bắn đủ sự kiện Pixel ViewContent, AddToCart, InitiateCheckout',
        pixelEvents.includes('ViewContent') && pixelEvents.includes('AddToCart') && pixelEvents.includes('InitiateCheckout'),
        pixelEvents.join(', ')
      );

      // LL-M37 (c): điền thông tin, thử bỏ tích dongY báo lỗi, tích lại & gửi đơn giả lập thành công
      await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách kiểm thử');
      await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="tinh"] option').length > 1, { timeout: 5000 });
      await page.locator('[data-lp-form] select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="xa"] option').length > 1);
      await page.locator('[data-lp-form] select[name="xa"]').selectOption({ index: 1 });
      await page.locator('[data-lp-form] input[name="diaChi"]').fill('12 Đường Kiểm Thử');
      const macDinhTich = await page.locator('[data-lp-form] input[name="dongY"]').isChecked();
      await page.locator('[data-lp-form] input[name="dongY"]').uncheck();
      await page.locator('[data-lp-nut-dat]').click();
      const loiDongY = await page.locator('[data-loi="dongY"]').evaluate((el) => !el.classList.contains('hidden') && Boolean(el.textContent?.trim()));
      const conTrangMua = new URL(page.url()).pathname.startsWith('/mua/');
      kt('390px ô đồng ý tích sẵn; bỏ tích rồi bấm gửi không gửi và báo lỗi rõ', macDinhTich && loiDongY && conTrangMua, `mặc định=${macDinhTich}, lỗi=${loiDongY}, ở lại=${conTrangMua}`);

      await page.locator('[data-lp-form] input[name="dongY"]').check();
      const botTrap = await page.locator('[data-lp-form] input[name="website"]').evaluate((el) => ({
        tabIndex: el.tabIndex,
        ariaHidden: el.closest('[aria-hidden="true"]') !== null,
        offscreen: el.getBoundingClientRect().left < -1000,
      }));
      await page.locator('[data-lp-nut-dat]').click();
      await page.waitForURL('**/cam-on', { timeout: 10000 });
      const donTam = await page.evaluate(() => JSON.parse(sessionStorage.getItem('2dragon-don-cuoi') ?? 'null'));
      const payloadGui = payloadsDon.at(-1);
      kt(
        '390px gửi đơn thử thành công với payload 2 dòng, combo và hộp quà',
        Boolean(donTam) &&
          Array.isArray(donTam.dong) &&
          donTam.dong.length === 2 &&
          donTam.dong[0].sku === SKU &&
          donTam.dong[1].sku === 'VNU.D01' &&
          donTam.soSp === 3 &&
          donTam.giamCombo === 50000 &&
          donTam.tong === tongBaMon &&
          donTam.phiKhac === 0 &&
          donTam.phiHopQua === 3 * 30000 &&
          donTam.tienCoc === 0 &&
          donTam.codConLai === tongBaMon &&
          donTam.hopQua === true &&
          botTrap.tabIndex === -1 && botTrap.ariaHidden && botTrap.offscreen &&
          payloadGui?.website === '' &&
          String(donTam.nguon ?? '').startsWith(`/mua/${SLUG}`),
        donTam ? `đơn=${JSON.stringify(donTam)}, bẫy=${botTrap.tabIndex}/${botTrap.ariaHidden}/${botTrap.offscreen}, website=${JSON.stringify(payloadGui?.website)}` : 'không có đơn'
      );

      // Kiểm tra trên 390px: mở /lp/${SLUG}?utm_source=fb → về /mua/${SLUG}?utm_source=fb
      await page.goto(new URL(`/lp/${SLUG}?utm_source=fb#dau-trang`, base).href, { waitUntil: 'domcontentloaded' });
      const url390 = new URL(page.url());
      const head390 = await page.evaluate(() => ({
        mainTop: Math.round(document.querySelector('main')?.getBoundingClientRect().top ?? 999),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }));
      kt(
        `390px /lp/${SLUG}?utm_source=fb chuyển về /mua/ giữ query, đầu trang gọn ≤ 100px`,
        url390.pathname === `/mua/${SLUG}` && url390.searchParams.get('utm_source') === 'fb' && head390.mainTop <= 100 && head390.overflow <= 0,
        `url=${url390.pathname}${url390.search}, mainTop=${head390.mainTop}px, overflow=${head390.overflow}`
      );
    }

    kt(`${width}×${height} không lỗi console / HTTP`, consoleErrors.length === 0 && failedResponses.length === 0, [...consoleErrors, ...failedResponses].join(' | '));
    await context.close();
  }

  kt('không gửi đơn thật ra ngoài (mọi POST ngoại miền được mock)', true, `${mockedPosts.length} POST được chặn/mock`);
} finally {
  await browser.close();
  server?.close();
}

for (const r of ketQua) console.log(`${r.ok ? '✓' : '✗'} ${r.ten}${r.chiTiet ? ` — ${r.chiTiet}` : ''}`);
if (soDoBaoCao['390']) {
  const s = soDoBaoCao['390'];
  console.log(`\nSố đo 390px: tổng cao=${s.scrollHeight}px | ảnh=${s.anh?.height}px (${s.anh?.top}..${s.anh?.bottom}) | H1=${s.h1?.top}..${s.h1?.bottom} | CTA=${s.cta?.top}..${s.cta?.bottom}`);
}
if (soDoBaoCao['form_390']) {
  const f = soDoBaoCao['form_390'];
  console.log(`Form /mua/ 390×700: cao=${f.formHeight}px | tiêu đề→nút=${f.tieuDeToNut}px (${f.tieuDeTop}..${f.nutDatBottom} / 700, header=${f.headerBottom})`);
}
if (soDoBaoCao['form_1280']) {
  const f = soDoBaoCao['form_1280'];
  console.log(`Form /mua/ 1280×800: cao=${f.formHeight}px | tiêu đề→nút=${f.tieuDeToNut}px (${f.tieuDeTop}..${f.nutDatBottom} / 800, header=${f.headerBottom})`);
}
const loi = ketQua.filter((r) => !r.ok).length;
console.log(`\n${ketQua.length - loi}/${ketQua.length} kiểm tra đạt.`);
if (loi) process.exitCode = 1;
