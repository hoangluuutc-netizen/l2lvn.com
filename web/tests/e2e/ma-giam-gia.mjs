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
const sp = data.find((x) => x.sku === 'VN.UW.N01');
const mau = sp.bienThe?.[0]?.mau ?? sp.mau[0] ?? '';
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
try {
  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' });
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

    await page.goto(`${base}/mua/vi-da-nguyen-khoi`, { waitUntil: 'networkidle' });
    await page.locator('[data-lp-form]').scrollIntoViewIfNeeded();
    await page.locator('[data-lp-form] summary').filter({ hasText: 'Có mã giảm giá?' }).click();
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
      await page.locator('[data-lp-form] select[name="tinh"]').selectOption({ index: 1 });
      await page.waitForFunction(() => document.querySelectorAll('[data-lp-form] select[name="xa"] option').length > 1);
      await page.locator('[data-lp-form] select[name="xa"]').selectOption({ index: 1 });
      await page.locator('[data-lp-form] input[name="diaChi"]').fill('Số 1 phố thử');
      await page.locator('[data-lp-nut-dat]').click();
      await page.waitForURL('**/cam-on', { timeout: 10000 });
      const payload = await page.evaluate(() => JSON.parse(sessionStorage.getItem('2dragon-don-cuoi') ?? 'null'));
      if (payload?.maGiamGia !== 'LL838' || payload.giamMa <= 0 || payload.tong <= 0) throw new Error('Payload landing thiếu mã hoặc số tiền sau giảm');
    }
    console.log(`✓ ${width}px /dat-hang và /mua đã áp LL838; đã lưu ảnh.`);
    await context.close();
  }
} finally { await browser.close(); preview.kill(); }
