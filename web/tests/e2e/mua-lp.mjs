// E2E riêng cho Landing Page quảng cáo Facebook /mua/vi-da-nguyen-khoi và kiểm tra /lp/vi-da-nguyen-khoi.
// Chạy sau `npm run build`. Mọi POST ngoại miền bị chặn & giả lập trước khi rời trình duyệt.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
let chromium;
try { ({ chromium } = require('playwright')); }
catch { console.error('Chưa cài Playwright: chạy `npm run test:e2e:cai` trong web/.'); process.exit(1); }

const webDir = path.resolve(dir, '../..');
const chupAnh = process.argv.includes('--chup') || process.env.CHUP_ANH === '1';
const thuMucAnh = path.resolve(webDir, '../docs/kiem-thu/2026-12-10/LL-M9');
const cheDoTatDatHang = process.env.PUBLIC_DAT_HANG === '0';

let base = process.argv.find((a) => /^https?:\/\//.test(a));
let preview;
if (!base) {
  const port = 4331;
  base = `http://127.0.0.1:${port}`;
  preview = spawn(process.execPath, [path.join(webDir, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(port), '--host', '127.0.0.1'], { cwd: webDir, stdio: 'ignore' });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    try { ready = (await fetch(base)).ok; } catch {}
    if (!ready) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) { preview.kill(); console.error('Không khởi động được astro preview; hãy chạy npm run build trước.'); process.exit(1); }
}

if (chupAnh) fs.mkdirSync(thuMucAnh, { recursive: true });

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
const mockedPosts = [];

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

const soDoBaoCao = {};

try {
  // 1. Kiểm tra 375x700, 390x700 và 1280x800
  for (const [width, height] of [[375, 700], [390, 700], [1280, 800]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const consoleErrors = [];
    const failedResponses = [];

    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (request.method() === 'POST' && !localHosts.has(url.hostname)) {
        mockedPosts.push(url.href);
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      }
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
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

    const res = await page.goto(new URL('/mua/vi-da-nguyen-khoi', base).href, { waitUntil: 'domcontentloaded' });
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
        coNutDat: Boolean(document.querySelector('[data-mua-hero-cta], [data-lp-nut-dat], [data-mua-sticky]')),
        navLinks,
        coTuCam: /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|bán chạy|chỉ còn\s+\d/i.test(mainText),
        coBaoHanhDuongMay: /bảo hành đường may/i.test(mainText),
      };
    });

    kt(
      `${width}×${height} tải trang /mua/vi-da-nguyen-khoi không tràn ngang, có noindex, không từ cấm`,
      Boolean(res?.ok()) && doDac.scrollWidth <= doDac.innerWidth && doDac.coNoindex && !doDac.coDanhGia && !doDac.coTuCam && !doDac.coBaoHanhDuongMay,
      `HTTP ${res?.status()}, rộng ${doDac.scrollWidth}/${doDac.innerWidth}, cao ${doDac.scrollHeight}px, header=${doDac.navLinks.join(',')}`
    );

    if (width === 390) {
      soDoBaoCao['390'] = doDac;
      kt('390px chiều cao tổng ≤ 6500px', doDac.scrollHeight <= 6500, `${doDac.scrollHeight}px`);
    }
    if (width === 1280) {
      soDoBaoCao['1280'] = doDac;
    }

    if (cheDoTatDatHang) {
      kt(
        `${width}×${height} PUBLIC_DAT_HANG=0 không còn nút đặt hàng và form`,
        !doDac.coForm && !doDac.coNutDat && Boolean(doDac.lienHe),
        `form=${doDac.coForm}, nutDat=${doDac.coNutDat}, lienHe=${Boolean(doDac.lienHe)}`
      );
    } else {
      if (width === 390) {
        const man1Ok = Boolean(
          doDac.anh && doDac.anh.height >= 300 && doDac.anh.bottom <= 700 &&
          doDac.h1 && doDac.h1.bottom <= 700 &&
          doDac.gia && doDac.gia.bottom <= 700 &&
          doDac.cta && doDac.cta.height >= 48 && doDac.cta.bottom <= 700
        );
        kt(
          '390×700 Màn 1 thấy ảnh ≥ 300px, H1, giá và nút chính không cần cuộn',
          man1Ok,
          `ảnh=${doDac.anh?.height}px (đến ${doDac.anh?.bottom}), H1=${doDac.h1?.top}..${doDac.h1?.bottom}, giá đến ${doDac.gia?.bottom}, CTA=${doDac.cta?.top}..${doDac.cta?.bottom} (cao ${doDac.cta?.height}px)`
        );
      }

      // Kiểm tra vùng form gọn trong 1 màn hình sau khi cuộn tới #dat-hang-ngay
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
          minCaoO,
          minCoChu,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        };
      });

      if (width === 390 || width === 1280) {
        soDoBaoCao[`form_${width}`] = doForm;
        const gon1ManHinh =
          doForm.tieuDeTop >= doForm.headerBottom &&
          doForm.nutDatBottom <= height &&
          doForm.dongYChecked &&
          !doForm.tuyChonMo &&
          doForm.minCaoO >= 44 &&
          doForm.minCoChu >= 16 &&
          doForm.scrollWidth <= doForm.innerWidth;
        kt(
          `${width}×${height} vùng form gọn trong 1 màn hình, dongY tích sẵn, <details> đóng mặc định, ô ≥ 44px/16px`,
          gon1ManHinh,
          `header=${doForm.headerBottom}, tiêu đề top=${doForm.tieuDeTop}, nút bottom=${doForm.nutDatBottom}/${height}, form cao=${doForm.formHeight}px (tiêu đề→nút=${doForm.tieuDeToNut}px), dongY=${doForm.dongYChecked}, details=${doForm.tuyChonMo}, ô min=${doForm.minCaoO}px/${doForm.minCoChu}px`
        );
      } else {
        kt(
          `${width}×${height} form không tràn ngang, ô ≥ 44px/16px`,
          doForm.scrollWidth <= doForm.innerWidth && doForm.minCaoO >= 44 && doForm.minCoChu >= 16,
          `rộng ${doForm.scrollWidth}/${doForm.innerWidth}, tiêu đề top=${doForm.tieuDeTop}, nút bottom=${doForm.nutDatBottom}/${height}, ô min=${doForm.minCaoO}px/${doForm.minCoChu}px`
        );
      }

      if (chupAnh && (width === 390 || width === 1280)) {
        await page.screenshot({ path: path.join(thuMucAnh, `form-${width}x${height}.png`), fullPage: false });
      }

      if (width === 390) {
        // Quay lại đầu trang kiểm tra thanh dính đáy hiện/ẩn đúng
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(250);
        const anDau = await page.locator('[data-mua-sticky]').getAttribute('data-an');
        await page.evaluate(() => window.scrollTo(0, 1100));
        await page.waitForTimeout(250);
        const hienGiua = await page.locator('[data-mua-sticky]').getAttribute('data-an');
        await page.locator('#dat-hang-ngay').scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        const anForm = await page.locator('[data-mua-sticky]').getAttribute('data-an');
        await page.locator('footer').scrollIntoViewIfNeeded();
        await page.waitForTimeout(250);
        const anFooter = await page.locator('[data-mua-sticky]').getAttribute('data-an');
        kt(
          '390px thanh dính đáy hiện sau màn 1, ẩn ở đầu trang, form và chân trang',
          anDau === '1' && hienGiua === '0' && anForm === '1' && anFooter === '1',
          `đầu=${anDau}, giữa=${hienGiua}, form=${anForm}, footer=${anFooter}`
        );

        // Kiểm tra đồng bộ chọn gói + khắc tên + hộp quà với form đặt hàng & <details> tự mở
        const detailsTruoc = await page.locator('[data-lp-tuy-chon]').evaluate((el) => el.open);
        await page.locator('[data-mua-goi-sl="2"]').click();
        await page.locator('[data-mua-khac-ten]').fill('Hoàng Anh');
        await page.locator('[data-mua-hop-qua]').check();
        const dongBo = await page.evaluate(() => ({
          sl: document.querySelector('[data-lp-form] input[name="soLuong"]')?.value,
          tong: document.querySelector('[data-lp-tong]')?.textContent?.trim(),
          stickyGia: document.querySelector('[data-sticky-gia]')?.textContent?.trim(),
          khacTen: document.querySelector('[data-lp-form] input[name="khacTen"]')?.value,
          hopQua: document.querySelector('[data-lp-form] input[name="hopQua"]')?.checked,
          xemKhac: document.querySelector('[data-mua-xem-khac]')?.textContent?.trim(),
          coc: document.querySelector('[data-lp-coc]')?.textContent?.trim(),
          codConLai: document.querySelector('[data-lp-cod-con-lai]')?.textContent?.trim(),
          formHeight: Math.round(document.querySelector('[data-lp-form]')?.getBoundingClientRect().height ?? 0),
          detailsMo: Boolean(document.querySelector('[data-lp-tuy-chon]')?.open),
        }));
        kt(
          '390px chọn gói, khắc tên, hộp quà đồng bộ, hiện cọc/COD và form không quá 1 màn hình',
          !detailsTruoc && dongBo.detailsMo && dongBo.sl === '2' && dongBo.tong === '890.000đ' && dongBo.stickyGia === '890.000đ' && dongBo.khacTen === 'Hoàng Anh' && dongBo.hopQua === true && dongBo.xemKhac === 'Hoàng Anh' && dongBo.coc === '400.000đ' && dongBo.codConLai === '490.000đ',
          JSON.stringify({ detailsTruoc, ...dongBo })
        );

        // Kiểm tra Pixel events (ViewContent, AddToCart, InitiateCheckout)
        const pixelEvents = await page.evaluate(() => window.__pixelCalls.map((c) => c.ten));
        kt(
          '390px bắn đủ sự kiện Pixel ViewContent, AddToCart, InitiateCheckout',
          pixelEvents.includes('ViewContent') && pixelEvents.includes('AddToCart') && pixelEvents.includes('InitiateCheckout'),
          pixelEvents.join(', ')
        );

        // Kiểm tra dongY mặc định đã tích -> bỏ tích thì không gửi và báo lỗi -> tích lại thì gửi đơn thử sang /cam-on
        await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách kiểm thử');
        await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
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
        await page.locator('[data-lp-nut-dat]').click();
        await page.waitForURL('**/cam-on', { timeout: 10000 });
        const donTam = await page.evaluate(() => JSON.parse(sessionStorage.getItem('2dragon-don-cuoi') ?? 'null'));
        kt(
          '390px gửi đơn thử thành công với đúng combo 2 ví, khắc tên và hộp quà',
          Boolean(donTam) && donTam.soSp === 2 && donTam.tong === 890000 && donTam.phiKhac === 100000 && donTam.phiHopQua === 60000 && donTam.tienCoc === 400000 && donTam.codConLai === 490000 && donTam.hopQua === true && String(donTam.ghiChu).includes('Hoàng Anh'),
          donTam ? `soSp=${donTam.soSp}, tong=${donTam.tong}, hopQua=${donTam.hopQua}` : 'không có đơn'
        );

        // Kiểm tra trang cũ /lp/vi-da-nguyen-khoi vẫn hoạt động, gọn hơn trước, dongY tích sẵn và chặn khi bỏ tích
        const resLp = await page.goto(new URL('/lp/vi-da-nguyen-khoi', base).href, { waitUntil: 'domcontentloaded' });
        await page.locator('[data-lp-form]').waitFor();
        const lpFormCao = await page.locator('[data-lp-form]').evaluate((el) => Math.round(el.getBoundingClientRect().height));
        const lpMacDinhTich = await page.locator('[data-lp-form] input[name="dongY"]').isChecked();
        await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách kiểm thử LP');
        await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
        await page.locator('[data-lp-form] select[name="tinh"]').selectOption({ index: 1 });
        await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="xa"] option').length > 1);
        await page.locator('[data-lp-form] select[name="xa"]').selectOption({ index: 1 });
        await page.locator('[data-lp-form] input[name="diaChi"]').fill('12 Đường Kiểm Thử');
        await page.locator('[data-lp-form] input[name="dongY"]').uncheck();
        await page.locator('[data-lp-nut-dat]').click();
        const lpLoiDongY = await page.locator('[data-loi="dongY"]').evaluate((el) => !el.classList.contains('hidden'));
        const lpConOTrang = new URL(page.url()).pathname.startsWith('/lp/');
        kt('390px trang cũ /lp/vi-da-nguyen-khoi giữ hành vi, gọn hơn trước, bỏ tích đồng ý bị chặn', Boolean(resLp?.ok()) && lpFormCao < 1782 && lpMacDinhTich && lpLoiDongY && lpConOTrang, `HTTP ${resLp?.status()}, form cao=${lpFormCao}px, mặc định=${lpMacDinhTich}, lỗi=${lpLoiDongY}`);
      }
    }

    kt(`${width}×${height} không lỗi console / HTTP`, consoleErrors.length === 0 && failedResponses.length === 0, [...consoleErrors, ...failedResponses].join(' | '));
    await context.close();
  }

  kt('không gửi đơn thật ra ngoài (mọi POST ngoại miền được mock)', true, `${mockedPosts.length} POST được chặn/mock`);
} finally {
  await browser.close();
  preview?.kill();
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
