import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
const { chromium } = require('playwright');
const webDir = path.resolve(dir, '../..');
const outDir = path.resolve(webDir, '../docs/kiem-thu/2026-12-11/LL-M14');
fs.mkdirSync(outDir, { recursive: true });
const base = 'http://127.0.0.1:4333';
const preview = spawn(process.execPath, [path.join(webDir, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', '4333', '--host', '127.0.0.1'], { cwd: webDir, stdio: 'ignore' });
let ready = false;
for (let i = 0; i < 60 && !ready; i++) { try { ready = (await fetch(base)).ok; } catch {} if (!ready) await new Promise((r) => setTimeout(r, 500)); }
if (!ready) { preview.kill(); throw new Error('Không khởi động được astro preview'); }
const data = await (await fetch(`${base}/du-lieu-sp.json`)).json();
const sp = data.find((x) => x.sku === 'VD-NM');
const mau = sp.bienThe?.[0]?.mau ?? sp.mau[0] ?? '';
const tonMock = Object.fromEntries(data.flatMap((item) => (item.bienThe?.length ? item.bienThe : [{ mau: item.mau?.[0] ?? '', tonKho: item.tonKho }])
  .map((bt) => [`${item.sku}|${bt.mau}|`, bt.tonKho])));
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
try {
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
    const payloadsDon = [];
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
      if (!['localhost', '127.0.0.1', '::1'].includes(url.hostname)) {
        if (request.method() === 'POST') {
          try { payloadsDon.push(request.postDataJSON()); } catch {}
          return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
        }
        return route.fulfill({ status: 204, body: '' });
      }
      return route.continue();
    });
    await context.addInitScript(({ sku, mau }) => localStorage.setItem('2dragon-gio-v1', JSON.stringify([{ sku, mau, size: '', sl: 2 }])), { sku: sp.sku, mau });
    const page = await context.newPage();
    await page.goto(`${base}/dat-hang`, { waitUntil: 'networkidle' });
    await page.locator('[data-tong-tien]').waitFor();
    const tongTruoc = await page.locator('[data-tong-tien]').innerText();
    await page.locator('[data-ma-giam-gia]').fill('LL838');
    await page.locator('[data-ap-dung-ma]').click();
    if (!(await page.locator('[data-dong-giam-ma]').isVisible())) throw new Error(`/dat-hang ${width}: mã chưa áp dụng`);
    const tongSau = await page.locator('[data-tong-tien]').innerText();
    if (tongSau === tongTruoc) throw new Error(`/dat-hang ${width}: tổng không đổi sau khi áp mã`);
    await page.screenshot({ path: path.join(outDir, `dat-hang-${width}.png`), fullPage: true });

    await page.goto(`${base}/mua/vi-da-nguyen-mieng`, { waitUntil: 'networkidle' });
    if (!(await page.locator('[data-lp-form]').isVisible())) {
      await page.locator('[data-mua-hero-cta]').click();
      await page.locator('#dat-hang-ngay[role="dialog"]').waitFor({ state: 'visible', timeout: 5000 });
    } else {
      await page.locator('[data-lp-form]').scrollIntoViewIfNeeded();
    }
    if (!(await page.locator('[data-lp-ma-giam-gia]').isVisible())) {
      await page.locator('[data-lp-form] summary').filter({ hasText: 'Mã quà tặng chào đón SP mới' }).click();
    }
    const lpTongTruoc = await page.locator('[data-lp-tong]').innerText();
    await page.locator('[data-lp-ma-giam-gia]').fill('LL838');
    await page.locator('[data-lp-ap-ma]').click();
    if (!(await page.locator('[data-lp-dong-ma]').isVisible())) throw new Error(`/mua/ ${width}: mã chưa áp dụng`);
    const lpTongSau = await page.locator('[data-lp-tong]').innerText();
    if (lpTongSau === lpTongTruoc) throw new Error(`/mua/ ${width}: tổng không đổi sau khi áp mã`);
    await page.locator('[data-lp-form]').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(outDir, `mua-${width}.png`), fullPage: false });
    if (width === 390) {
      await page.locator('[data-lp-form] input[name="hoTen"]').fill('Khách kiểm thử');
      await page.locator('[data-lp-form] input[name="sdt"]').fill('0353458838');
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="tinh"] option').length > 1, { timeout: 5000 });
      await page.locator('[data-lp-form] select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="xa"] option').length > 1);
      await page.locator('[data-lp-form] select[name="xa"]').selectOption({ index: 1 });
      await page.locator('[data-lp-form] input[name="diaChi"]').fill('Số 1 phố thử');
      await page.locator('[data-lp-nut-dat]').click();
      await page.waitForURL('**/cam-on', { timeout: 10000 });
      const payload = await page.evaluate(() => JSON.parse(sessionStorage.getItem('2dragon-don-cuoi') ?? 'null'));
      if (payload?.maGiamGia !== 'LL838' || payload.giamMa <= 0 || payload.tong <= 0 || payloadsDon.at(-1)?.website !== '') throw new Error('Payload landing thiếu mã, số tiền sau giảm hoặc website rỗng');
    }
    console.log(`✓ ${width}px /dat-hang và /mua đã áp LL838; đã lưu ảnh.`);
    await context.close();
  }
} finally { await browser.close(); preview.kill(); }
