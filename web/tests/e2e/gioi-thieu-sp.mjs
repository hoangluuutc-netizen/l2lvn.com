// E2E kiểm tra khối giới thiệu sản phẩm "vòng tròn + video" (LL-M11) trên /mua, /lp, /san-pham
// ở 390×844, 1024×768, 1280×900 và kịch bản video mp4 / YouTube tải lười (không gửi gì ra ngoài).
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
const thuMucAnh = path.resolve(webDir, '../docs/kiem-thu/2026-12-10/LL-M11');

let base = process.argv.find((a) => /^https?:\/\//.test(a));
let preview;
if (!base) {
  const port = 4333;
  base = `http://127.0.0.1:${port}`;
  preview = spawn(
    process.execPath,
    [path.join(webDir, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(port), '--host', '127.0.0.1'],
    { cwd: webDir, stdio: 'ignore' }
  );
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) {
    try { ready = (await fetch(base)).ok; } catch {}
    if (!ready) await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) {
    preview.kill();
    console.error('Không khởi động được astro preview; hãy chạy npm run build trước.');
    process.exit(1);
  }
}

if (chupAnh) fs.mkdirSync(thuMucAnh, { recursive: true });

const ketQua = [];
const kt = (ten, ok, chiTiet = '') => ketQua.push({ ten, ok, chiTiet });
const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
const duLieuSp = await (await fetch(`${base}/du-lieu-sp.json`)).json();
const tonMock = Object.fromEntries(duLieuSp.flatMap((sp) => (sp.bienThe?.length ? sp.bienThe : [{ mau: sp.mau?.[0] ?? '', tonKho: sp.tonKho }])
  .map((bt) => [`${sp.sku}|${bt.mau}|`, bt.tonKho])));
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

function thayKhungVideoTrong(html, taoHtmlMoi) {
  const re = /<div\b(?=[^>]*\bdata-gt-video(?:\s|=|>))[^>]*>/i;
  const match = re.exec(html);
  if (!match) throw new Error('Không tìm thấy khung video (data-gt-video) trong HTML.');
  const start = match.index;
  const cid = match[0].match(/\bdata-astro-cid-[a-z0-9]+/i)?.[0] ?? '';
  const tags = /<\/?div\b[^>]*>/gi;
  tags.lastIndex = start;
  let depth = 0;
  let end = -1;
  for (let tag; (tag = tags.exec(html));) {
    if (/^<\//.test(tag[0])) depth -= 1;
    else if (!/\/>$/.test(tag[0])) depth += 1;
    if (depth === 0) { end = tags.lastIndex; break; }
  }
  if (end < 0) throw new Error('Khung video (data-gt-video) không có thẻ đóng tương ứng.');
  return html.slice(0, start) + taoHtmlMoi(cid ? ` ${cid}` : '') + html.slice(end);
}

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

try {
  // 1. Kiểm tra giao diện & tương tác thật trên /mua/vi-da-nguyen-mieng và /san-pham/vn.uw.n01 ở 390, 1024, 1280
  for (const [width, height] of [[390, 844], [1024, 768], [1280, 900]]) {
    const context = await browser.newContext({ viewport: { width, height } });
    const consoleErrors = [];
    const failedResponses = [];

    await context.route('**/*', async (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (req.method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (req.method() === 'POST' && !localHosts.has(url.hostname)) {
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      }
      if (!localHosts.has(url.hostname)) return route.fulfill({ status: 204, body: '' });
      return route.continue();
    });

    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    page.on('response', (r) => { if (r.status() >= 400) failedResponses.push(`${r.status()} ${r.url()}`); });

    for (const duongDan of ['/mua/vi-da-nguyen-mieng', '/san-pham/vn.uw.n01']) {
      const laLandingNguyenMieng = duongDan.startsWith('/mua/');
      const anhDau = laLandingNguyenMieng ? 'vd-nm-nau-bo-1.webp' : 'vn-uw-n01-nau-sam-1.webp';
      const anhDiem = laLandingNguyenMieng
        ? ['vd-nm-nau-bo-1.webp', 'vd-nm-nau-bo-3.webp', 'vd-nm-nau-bo-5.webp', 'vd-nm-nau-bo-4.webp']
        : ['vn-uw-n01-nau-sam-1.webp', 'vn-uw-n01-nau-sam-4.webp', 'vn-uw-n01-nau-sam-2.webp', 'vn-uw-n01-nau-sam-3.webp'];
      const res = await page.goto(new URL(duongDan, base).href, { waitUntil: 'domcontentloaded' });
      const khoi = page.locator('[data-gioi-thieu-sp]');
      await khoi.waitFor({ timeout: 5000 });
      await khoi.scrollIntoViewIfNeeded();
      await page.waitForTimeout(250);

      const kiemTraDau = await page.evaluate(() => {
        const root = document.querySelector('[data-gioi-thieu-sp]');
        const tieuDe = root?.querySelector('[data-gt-tieu-de]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
        const textKhoi = root?.innerText ?? '';
        const textTrang = document.body.innerText ?? '';
        const khungVideo = root?.querySelector('[data-gt-khung-video]')?.getBoundingClientRect();
        const vong = [...(root?.querySelectorAll('[data-gt-diem]') ?? [])];
        const overlap = (a, b) =>
          Boolean(a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1);
        const coChong = vong.some((el) => {
          const rTron = (el.querySelector('.gt-tron') ?? el).getBoundingClientRect();
          return overlap(rTron, khungVideo);
        });
        const anhVong = vong.map((el) => el.querySelector('img')?.getAttribute('src') ?? '');
        const coNutPhat = Boolean(root?.querySelector('[data-gt-nut-phat]'));
        const anhBia = root?.querySelector('[data-gt-man-hinh] img')?.getAttribute('src') ??
          root?.querySelector('[data-gt-man-hinh] video')?.getAttribute('poster') ?? '';
        return {
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          tieuDe,
          coChuCu: /Bốn điểm tạo nên sự khác biệt/i.test(textTrang),
          coTrangThaiCho: /Video giới thiệu · đang cập nhật/i.test(textKhoi),
          coNutPhat,
          anhBia,
          soVong: vong.length,
          coChong,
          anhVong,
        };
      });

      const okCoBan =
        Boolean(res?.ok()) &&
        kiemTraDau.scrollWidth <= kiemTraDau.innerWidth &&
        kiemTraDau.tieuDe.includes('L&L Nâng tầm trải nghiệm') &&
        kiemTraDau.tieuDe.includes('đẳng cấp trong phong cách') &&
        !kiemTraDau.coChuCu &&
        kiemTraDau.soVong === 4 &&
        !kiemTraDau.coChong &&
        (kiemTraDau.coTrangThaiCho || kiemTraDau.coNutPhat) &&
        // VD-NM (/mua, /lp) dùng video dọc nên ảnh bìa là ảnh riêng của video
        kiemTraDau.anhBia.includes(laLandingNguyenMieng ? 'vi-nguyen-mieng-doc.webp' : anhDau) &&
        anhDiem.every((anh, i) => kiemTraDau.anhVong[i]?.includes(anh));

      kt(
        `${width}×${height} ${duongDan}: tiêu đề mới, 4 vòng không chồng video, đúng 4 góc ảnh, không tràn ngang`,
        okCoBan,
        `tiêu đề=${kiemTraDau.tieuDe}; rộng ${kiemTraDau.scrollWidth}/${kiemTraDau.innerWidth}, chữ cũ=${kiemTraDau.coChuCu}, chồng=${kiemTraDau.coChong}, video=${kiemTraDau.coTrangThaiCho}/${kiemTraDau.coNutPhat}, bìa=${kiemTraDau.anhBia}, ảnh=${kiemTraDau.anhVong.map((a) => a.split('/').pop()).join(',')}`
      );

      // Rê chuột (máy tính) hoặc chạm (điện thoại) vào vòng III → đổi tấm sang "Nguyên miếng…"
      const vong3 = page.locator('[data-gioi-thieu-sp] [data-gt-diem="2"]');
      if (width <= 820) {
        await vong3.click();
      } else {
        await vong3.hover();
      }
      await page.waitForTimeout(300);

      const sauChon3 = await page.evaluate(() => ({
        so: document.querySelector('[data-gt-ct-so]')?.textContent?.trim() ?? '',
        ten: document.querySelector('[data-gt-ct-ten]')?.textContent?.trim() ?? '',
        mota: document.querySelector('[data-gt-ct-mota]')?.textContent?.trim() ?? '',
        pressed: document.querySelector('[data-gt-diem="2"]')?.getAttribute('aria-pressed'),
        anh3: document.querySelector('[data-gt-diem="2"] img')?.getAttribute('src') ?? '',
      }));

      kt(
        `${width}×${height} ${duongDan}: rê/chạm vòng III đổi tấm sang "Nguyên miếng…" và đúng ảnh được ánh xạ`,
        sauChon3.so === 'Điểm III' &&
          sauChon3.ten.startsWith('Nguyên miếng') &&
          sauChon3.pressed === 'true' &&
          sauChon3.anh3.includes(laLandingNguyenMieng ? 'vd-nm-nau-bo-5.webp' : 'vn-uw-n01-nau-sam-2.webp'),
        `${sauChon3.so} · "${sauChon3.ten}" · ảnh=${sauChon3.anh3}`
      );

      // Chụp ảnh vùng khối mới trên /mua/vi-da-nguyen-mieng ở 390 / 1024 / 1280
      if (chupAnh && duongDan === '/mua/vi-da-nguyen-mieng') {
        await page.locator('[data-gioi-thieu-sp] [data-gt-diem="0"]').click();
        await page.waitForTimeout(280);
        // Tạm ẩn thanh dính trên/dưới khi chụp riêng phần tử để ảnh nghiệm thu thấy trọn tiêu đề và dải thông số
        await page.evaluate(() => {
          document.querySelectorAll('body > header, [data-mua-sticky]').forEach((el) => {
            el.dataset.e2ePrevVis = el.style.visibility;
            el.style.visibility = 'hidden';
          });
        });
        await khoi.scrollIntoViewIfNeeded();
        await page.waitForTimeout(150);
        await khoi.screenshot({ path: path.join(thuMucAnh, `gioi-thieu-${width}.png`) });
        await page.evaluate(() => {
          document.querySelectorAll('body > header, [data-mua-sticky]').forEach((el) => {
            el.style.visibility = el.dataset.e2ePrevVis ?? '';
            delete el.dataset.e2ePrevVis;
          });
        });
      }
    }

    // /lp/ đã gộp về /mua/ bằng chuyển hướng 301 trong _redirects (không sinh trang riêng)

    // Kiểm tra SKU chưa có dữ liệu không hiện khối
    if (width === 1280) {
      for (const skuUrl of ['/san-pham/td.d01', '/san-pham/vnu.d01', '/san-pham/vnu.d02']) {
        await page.goto(new URL(skuUrl, base).href, { waitUntil: 'domcontentloaded' });
        const dem = await page.locator('[data-gioi-thieu-sp]').count();
        kt(`${skuUrl}: SKU chưa có dữ liệu không hiện khối`, dem === 0, `số khối=${dem}`);
      }
    }

    kt(
      `${width}×${height} không có lỗi console / HTTP`,
      consoleErrors.length === 0 && failedResponses.length === 0,
      [...consoleErrors, ...failedResponses].join(' | ')
    );
    await context.close();
  }

  // 2. Giả lập kiểm tra video MP4 trên bản build thật (rê chuột phát, rời chuột vẫn phát, hết hiện nút xem lại)
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.addInitScript(() => {
      // Giả lập bộ giải mã HTMLMediaElement (để kiểm tra ổn định trên mọi bản Chromium không cần tệp mp4 trong repo)
      const proto = HTMLMediaElement.prototype;
      const trangThaiMap = new WeakMap();
      const lay = (el) => {
        if (!trangThaiMap.has(el)) {
          trangThaiMap.set(el, { paused: true, ended: false, currentTime: 0, duration: 5, lanThu: 0 });
        }
        return trangThaiMap.get(el);
      };
      Object.defineProperties(proto, {
        paused: { configurable: true, get() { return lay(this).paused; } },
        ended: { configurable: true, get() { return lay(this).ended; } },
        duration: { configurable: true, get() { return lay(this).duration; } },
        currentTime: {
          configurable: true,
          get() { return lay(this).currentTime; },
          set(v) { lay(this).currentTime = Number(v) || 0; },
        },
      });
      proto.play = function () {
        const st = lay(this);
        st.lanThu += 1;
        // Giả lập chính sách autoplay trình duyệt chặn lần phát có tiếng khi rê chuột → bắt buộc fallback không tiếng
        if (!this.muted && st.lanThu === 1) {
          return Promise.reject(new DOMException('Autoplay blocked', 'NotAllowedError'));
        }
        st.paused = false;
        st.ended = false;
        this.dispatchEvent(new Event('playing'));
        return Promise.resolve();
      };
      proto.pause = function () {
        const st = lay(this);
        st.paused = true;
        this.dispatchEvent(new Event('pause'));
      };
      window.__ketThucVideoMau = () => {
        const v = document.querySelector('[data-gt-video-el]');
        if (!v) return;
        const st = lay(v);
        st.paused = true;
        st.ended = true;
        st.currentTime = st.duration;
        v.dispatchEvent(new Event('ended'));
      };
    });

    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (route.request().method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (url.pathname === '/mua/vi-da-nguyen-mieng') {
        const res = await route.fetch();
        const html = thayKhungVideoTrong(
          await res.text(),
          (cid) =>
            `<div class="gt-video" data-gt-video data-gt-video-loai="mp4" data-gt-video-src="/anh-sp/thu-nghiem.mp4" data-gt-ten="Ví Da Nguyên Khối" data-gt-trang-thai="cho" role="button" tabindex="0" aria-label="Phát video giới thiệu Ví Da Nguyên Khối"${cid}>` +
            `<div class="gt-man-hinh" data-gt-man-hinh${cid}><video data-gt-video-el src="/anh-sp/thu-nghiem.mp4" poster="/anh-sp/vn-uw-n01-nau-sam-1.webp" playsinline preload="none"${cid}></video></div>` +
            `<div class="gt-phu" data-gt-phu${cid}><span class="gt-nut-phat" data-gt-nut-phat aria-hidden="true"${cid}><svg viewBox="0 0 24 24"${cid}><path data-gt-icon-phat d="M6 4l14 8-14 8z"${cid}></path></svg></span></div>` +
            `<div class="gt-chu-v"${cid}>Video giới thiệu<b${cid}>Ví Da Nguyên Khối</b></div>` +
            `<button class="gt-tieng" data-gt-tieng type="button"${cid}>Bật tiếng</button>` +
            `<span class="gt-thanh" data-gt-thanh aria-hidden="true"${cid}></span>` +
            `</div>`
        );
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      }
      if (!localHosts.has(url.hostname)) return route.fulfill({ status: 204, body: '' });
      return route.continue();
    });

    const page = await context.newPage();
    await page.goto(new URL('/mua/vi-da-nguyen-mieng', base).href, { waitUntil: 'domcontentloaded' });
    const videoBox = page.locator('[data-gt-video]');
    await videoBox.scrollIntoViewIfNeeded();

    const preloadAttr = await page.locator('[data-gt-video-el]').getAttribute('preload');
    await videoBox.hover();
    await page.waitForTimeout(200);
    const khiReChuot = await page.evaluate(() => ({
      tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
      muted: document.querySelector('[data-gt-video-el]')?.muted,
      nutTieng: document.querySelector('[data-gt-tieng]')?.textContent?.trim(),
      nutTiengHien: document.querySelector('[data-gt-tieng]')?.classList.contains('hien'),
    }));

    // Rời chuột khỏi video → vẫn tiếp tục phát
    await page.mouse.move(10, 10);
    await page.waitForTimeout(200);
    const sauRoiChuot = await page.locator('[data-gt-video]').getAttribute('data-gt-trang-thai');

    // Hết video → hiện nút xem lại
    await page.evaluate(() => window.__ketThucVideoMau());
    await page.waitForTimeout(100);
    const khiHet = await page.evaluate(() => ({
      tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
      coDaHet: document.querySelector('[data-gt-video]')?.classList.contains('da-het'),
      iconPath: document.querySelector('[data-gt-icon-phat]')?.getAttribute('d') ?? '',
    }));

    kt(
      'Video mp4: preload=none, rê chuột phát (fallback không tiếng + nút Bật tiếng), rời chuột vẫn phát, hết hiện nút xem lại',
      preloadAttr === 'none' &&
        khiReChuot.tt === 'phat' &&
        khiReChuot.muted === true &&
        khiReChuot.nutTieng === 'Bật tiếng' &&
        khiReChuot.nutTiengHien === true &&
        sauRoiChuot === 'phat' &&
        khiHet.tt === 'het' &&
        khiHet.coDaHet === true &&
        khiHet.iconPath.startsWith('M12 5V2'),
      JSON.stringify({ preloadAttr, khiReChuot, sauRoiChuot, khiHet })
    );
    await context.close();
  }

  // 3. Giả lập kiểm tra video YouTube: chỉ tải script iframe_api khi rê/chạm lần đầu, nạp đúng ID và youtube-nocookie
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    let ytApiRequests = 0;

    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (route.request().method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (url.hostname === 'i.ytimg.com') {
        return route.fulfill({ status: 200, contentType: 'image/png', body: PNG_1X1 });
      }
      if (url.href.includes('youtube.com/iframe_api')) {
        ytApiRequests += 1;
        const mockYtJs = `
          window.__ytCalls = [];
          window.YT = {
            Player: function(el, opts) {
              window.__ytCalls.push({ videoId: opts.videoId, host: opts.host, playerVars: opts.playerVars });
              let muted = false;
              let state = -1;
              let playCalls = 0;
              const api = {
                setVolume: () => {},
                playVideo: () => {
                  playCalls += 1;
                  if (window.location.hash === '#touch-fallback' && playCalls === 1) return;
                  state = 1;
                  opts.events?.onStateChange?.({ data: 1 });
                },
                pauseVideo: () => { state = 2; opts.events?.onStateChange?.({ data: 2 }); },
                seekTo: () => {},
                mute: () => { muted = true; window.__ytMuted = true; },
                unMute: () => { muted = false; },
                isMuted: () => muted,
                getPlayerState: () => state,
                getDuration: () => 30,
                getCurrentTime: () => 5,
              };
              setTimeout(() => opts.events?.onReady?.(), 20);
              return api;
            }
          };
          if (typeof window.onYouTubeIframeAPIReady === 'function') window.onYouTubeIframeAPIReady();
        `;
        return route.fulfill({ status: 200, contentType: 'application/javascript', body: mockYtJs });
      }
      if (!['127.0.0.1', 'localhost', '::1'].includes(url.hostname)) return route.fulfill({ status: 204, body: '' });
      if (url.pathname === '/mua/vi-da-nguyen-mieng') {
        const res = await route.fetch();
        const html = thayKhungVideoTrong(
          await res.text(),
          (cid) =>
            `<div class="gt-video" data-gt-video data-gt-video-loai="youtube" data-gt-video-yt="dQw4w9WgXcQ" data-gt-ten="Ví Da Nguyên Khối" data-gt-trang-thai="cho" role="button" tabindex="0" aria-label="Phát video giới thiệu Ví Da Nguyên Khối"${cid}>` +
            `<div class="gt-man-hinh" data-gt-man-hinh${cid}></div>` +
            `<div class="gt-phu co-bia" data-gt-phu style="background-image:url(https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg)"${cid}><span class="gt-nut-phat" data-gt-nut-phat aria-hidden="true"${cid}><svg viewBox="0 0 24 24"${cid}><path data-gt-icon-phat d="M6 4l14 8-14 8z"${cid}></path></svg></span></div>` +
            `<div class="gt-chu-v"${cid}>Video giới thiệu<b${cid}>Ví Da Nguyên Khối</b></div>` +
            `<button class="gt-tieng" data-gt-tieng type="button"${cid}>Bật tiếng</button>` +
            `<span class="gt-thanh" data-gt-thanh aria-hidden="true"${cid}></span>` +
            `</div>`
        );
        return route.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html });
      }
      return route.continue();
    });

    const page = await context.newPage();
    await page.goto(new URL('/mua/vi-da-nguyen-mieng', base).href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(200);

    const truocTuongTac = await page.evaluate(
      () => document.querySelectorAll('script[src*="youtube.com/iframe_api"]').length
    );

    const videoBox = page.locator('[data-gt-video]');
    await videoBox.scrollIntoViewIfNeeded();
    await videoBox.hover();
    await page.waitForTimeout(250);

    const sauTuongTac = await page.evaluate(() => ({
      ytCalls: window.__ytCalls ?? [],
      tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
    }));

    const call = sauTuongTac.ytCalls[0];
    kt(
      'Video YouTube: chưa tải script trước khi tương tác; rê chuột tải đúng ID với youtube-nocookie & controls=0',
      truocTuongTac === 0 &&
        ytApiRequests === 1 &&
        Boolean(call) &&
        call.videoId === 'dQw4w9WgXcQ' &&
        call.host === 'https://www.youtube-nocookie.com' &&
        call.playerVars?.controls === 0 &&
        call.playerVars?.rel === 0 &&
        call.playerVars?.playsinline === 1 &&
        sauTuongTac.tt === 'phat',
      JSON.stringify({ truocTuongTac, ytApiRequests, call, tt: sauTuongTac.tt })
    );

    // Chạm khi API vừa tải: lần playVideo đầu bị mô phỏng là không phát; dự phòng phải phát không tiếng.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(new URL('/mua/vi-da-nguyen-mieng#touch-fallback', base).href, { waitUntil: 'domcontentloaded' });
    const videoCham = page.locator('[data-gt-video]');
    await videoCham.scrollIntoViewIfNeeded();
    await videoCham.click();
    await page.waitForTimeout(1100);

    const sauCham = await page.evaluate(() => ({
      tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
      muted: window.__ytMuted === true,
      nutTieng: document.querySelector('[data-gt-tieng]')?.textContent?.trim(),
      nutTiengHien: document.querySelector('[data-gt-tieng]')?.classList.contains('hien'),
      ytCalls: window.__ytCalls ?? [],
    }));
    kt(
      'Video YouTube chạm: nếu playVideo đầu không chạy thì fallback phát không tiếng và hiện Bật tiếng',
      sauCham.tt === 'phat' && sauCham.muted && sauCham.nutTieng === 'Bật tiếng' && sauCham.nutTiengHien,
      JSON.stringify(sauCham)
    );
    await context.close();
  }

  // 4. Kiểm tra đổi mẫu thắt lưng /san-pham/tl-ktd (LL-M42): đổi video, poster, 4 ảnh tròn, dừng về chờ + tiến độ 0, và đổi trước khi tải lười
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.addInitScript(() => {
      const proto = HTMLMediaElement.prototype;
      const trangThaiMap = new WeakMap();
      const lay = (el) => {
        if (!trangThaiMap.has(el)) {
          trangThaiMap.set(el, { paused: true, ended: false, currentTime: 0, duration: 14.4 });
        }
        return trangThaiMap.get(el);
      };
      Object.defineProperties(proto, {
        paused: { configurable: true, get() { return lay(this).paused; } },
        ended: { configurable: true, get() { return lay(this).ended; } },
        duration: { configurable: true, get() { return lay(this).duration; } },
        currentTime: {
          configurable: true,
          get() { return lay(this).currentTime; },
          set(v) { lay(this).currentTime = Number(v) || 0; },
        },
      });
      proto.play = function () {
        const st = lay(this);
        st.paused = false;
        st.ended = false;
        st.currentTime = 4.2;
        this.dispatchEvent(new Event('playing'));
        this.dispatchEvent(new Event('timeupdate'));
        return Promise.resolve();
      };
      proto.pause = function () {
        const st = lay(this);
        st.paused = true;
        this.dispatchEvent(new Event('pause'));
      };
    });

    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (route.request().method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (!localHosts.has(url.hostname)) return route.fulfill({ status: 204, body: '' });
      return route.continue();
    });

    const page = await context.newPage();

    // 4a. Đang phát mẫu khóa vàng -> bấm sang mẫu khóa đen -> dừng về chờ, tiến độ về 0, đổi video/poster/4 ảnh tròn
    await page.goto(new URL('/san-pham/tl-ktd', base).href, { waitUntil: 'domcontentloaded' });
    const khoi = page.locator('[data-gioi-thieu-sp]');
    await khoi.scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);

    const banDauTl = await page.evaluate(() => ({
      src: document.querySelector('[data-gt-video-el]')?.getAttribute('src'),
      poster: document.querySelector('[data-gt-video-el]')?.getAttribute('poster'),
      preload: document.querySelector('[data-gt-video-el]')?.getAttribute('preload'),
      anhVong: [...document.querySelectorAll('[data-gioi-thieu-sp] [data-gt-diem] img')].map((i) => i.getAttribute('src') ?? ''),
    }));

    await page.locator('[data-gt-video]').hover();
    await page.waitForTimeout(200);
    const dangPhatTl = await page.evaluate(() => ({
      tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
      thanh: document.querySelector('[data-gt-thanh]')?.style.width ?? '',
    }));

    await page.locator('[data-chon-mau-sp] label', { hasText: 'Khóa đen dây đen' }).click();
    await page.waitForTimeout(250);
    const sauDoiDen = await page.evaluate(() => {
      const v = document.querySelector('[data-gt-video-el]');
      return {
        tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
        dangPhatClass: document.querySelector('[data-gt-video]')?.classList.contains('dang-phat'),
        paused: v?.paused,
        currentTime: v?.currentTime,
        preload: v?.getAttribute('preload'),
        src: v?.getAttribute('src'),
        poster: v?.getAttribute('poster'),
        thanh: document.querySelector('[data-gt-thanh]')?.style.width ?? '',
        anhVong: [...document.querySelectorAll('[data-gioi-thieu-sp] [data-gt-diem] img')].map((i) => i.getAttribute('src') ?? ''),
      };
    });

    const vongVangKhop = ['1.webp', '9.webp', '8.webp', '7.webp'].every((duoi, i) =>
      banDauTl.anhVong[i]?.endsWith(`tl-ktd-khoa-vang-day-xanh-tham-${duoi}`)
    );
    const vongDenKhop = ['1.webp', '8.webp', '7.webp', '6.webp'].every((duoi, i) =>
      sauDoiDen.anhVong[i]?.endsWith(`tl-ktd-khoa-den-day-den-${duoi}`)
    );

    kt(
      'TL-KTD đang phát đổi sang Khóa đen dây đen: dừng về chờ, tiến độ 0%, preload=none, đổi video/poster và 4 ảnh tròn',
      banDauTl.src === '/anh-sp/tl-ktd-khoa-vang-doc.mp4' &&
        banDauTl.poster === '/anh-sp/tl-ktd-khoa-vang-doc.webp' &&
        banDauTl.preload === 'none' &&
        vongVangKhop &&
        dangPhatTl.tt === 'phat' &&
        parseFloat(dangPhatTl.thanh) > 0 &&
        sauDoiDen.tt === 'cho' &&
        sauDoiDen.dangPhatClass === false &&
        sauDoiDen.paused === true &&
        sauDoiDen.currentTime === 0 &&
        sauDoiDen.preload === 'none' &&
        sauDoiDen.src === '/anh-sp/tl-ktd-khoa-den-doc.mp4' &&
        sauDoiDen.poster === '/anh-sp/tl-ktd-khoa-den-doc.webp' &&
        (sauDoiDen.thanh === '0%' || sauDoiDen.thanh === '0px') &&
        vongDenKhop,
      JSON.stringify({ banDauTl, dangPhatTl, sauDoiDen })
    );

    // 4b. Đổi mẫu ở đầu trang TRƯỚC khi khối giới thiệu được cuộn tới (chưa tải lười), và mở thẳng bằng ?mau=khoa-den-day-den
    await page.setViewportSize({ width: 1280, height: 620 });
    await page.goto(new URL('/san-pham/tl-ktd', base).href, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(150);
    const chuaTaiLuoi = await page.evaluate(() =>
      Boolean(document.querySelector('[data-gioi-thieu-sp] img[data-gt-src]'))
    );
    await page.locator('[data-chon-mau-sp] label', { hasText: 'Khóa đen dây đen' }).click();
    await page.waitForTimeout(100);
    await page.locator('[data-gioi-thieu-sp]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const sauCuonDen = await page.evaluate(() => ({
      src: document.querySelector('[data-gt-video-el]')?.getAttribute('src'),
      poster: document.querySelector('[data-gt-video-el]')?.getAttribute('poster'),
      anh1: document.querySelector('[data-gioi-thieu-sp] [data-gt-diem="0"] img')?.getAttribute('src'),
      anh2: document.querySelector('[data-gioi-thieu-sp] [data-gt-diem="1"] img')?.getAttribute('src'),
    }));

    await page.goto(new URL('/san-pham/tl-ktd?mau=khoa-den-day-den', base).href, { waitUntil: 'domcontentloaded' });
    await page.locator('[data-gioi-thieu-sp]').scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
    const tuUrlDen = await page.evaluate(() => ({
      src: document.querySelector('[data-gt-video-el]')?.getAttribute('src'),
      poster: document.querySelector('[data-gt-video-el]')?.getAttribute('poster'),
      anh4: document.querySelector('[data-gioi-thieu-sp] [data-gt-diem="3"] img')?.getAttribute('src'),
    }));

    kt(
      'TL-KTD đổi mẫu trước khi tải lười và mở bằng ?mau=khoa-den-day-den đều ra đúng video/poster/ảnh mẫu đen',
      chuaTaiLuoi === true &&
        sauCuonDen.src === '/anh-sp/tl-ktd-khoa-den-doc.mp4' &&
        sauCuonDen.poster === '/anh-sp/tl-ktd-khoa-den-doc.webp' &&
        sauCuonDen.anh1 === '/anh-sp/tl-ktd-khoa-den-day-den-1.webp' &&
        sauCuonDen.anh2 === '/anh-sp/tl-ktd-khoa-den-day-den-8.webp' &&
        tuUrlDen.src === '/anh-sp/tl-ktd-khoa-den-doc.mp4' &&
        tuUrlDen.poster === '/anh-sp/tl-ktd-khoa-den-doc.webp' &&
        tuUrlDen.anh4 === '/anh-sp/tl-ktd-khoa-den-day-den-6.webp',
      JSON.stringify({ chuaTaiLuoi, sauCuonDen, tuUrlDen })
    );
    await context.close();
  }

  // 4c. Giữ chậm phản hồi mp4 khóa vàng, rê chuột rồi đổi sang khóa đen, đợi > 1 s: video mẫu mới đứng yên ở trạng thái chờ
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    let soYeuCauMp4Vang = 0;
    let soYeuCauMp4Den = 0;
    let baoDaGoiMp4Vang;
    const choGoiMp4Vang = new Promise((resolve) => {
      baoDaGoiMp4Vang = resolve;
    });

    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/favicon.ico') return route.fulfill({ status: 204, body: '' });
      if (route.request().method() === 'GET' && url.pathname === '/api/ton-kho') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, nguon: 'e2e', ton: tonMock }) });
      }
      if (url.pathname.endsWith('/tl-ktd-khoa-vang-doc.mp4')) {
        soYeuCauMp4Vang += 1;
        baoDaGoiMp4Vang();
        await new Promise((r) => setTimeout(r, 700));
        try { await route.continue(); } catch {}
        return;
      }
      if (url.pathname.endsWith('/tl-ktd-khoa-den-doc.mp4')) {
        soYeuCauMp4Den += 1;
      }
      if (!localHosts.has(url.hostname)) return route.fulfill({ status: 204, body: '' });
      return route.continue();
    });

    const page = await context.newPage();
    await page.goto(new URL('/san-pham/tl-ktd', base).href, { waitUntil: 'domcontentloaded' });
    const khoi = page.locator('[data-gioi-thieu-sp]');
    await khoi.scrollIntoViewIfNeeded();
    await page.waitForFunction(
      () => document.querySelector('[data-gioi-thieu-sp]')?.getAttribute('data-gt-da-khoi-tao') === '1',
      null,
      { timeout: 5000 }
    );

    await page.locator('[data-gt-video]').hover();
    await Promise.race([choGoiMp4Vang, page.waitForTimeout(1000)]);

    await page.locator('[data-chon-mau-sp] label', { hasText: 'Khóa đen dây đen' }).click();
    await page.waitForTimeout(1200);

    const sauDoiKhiCho = await page.evaluate(() => {
      const v = document.querySelector('[data-gt-video-el]');
      return {
        tt: document.querySelector('[data-gt-video]')?.getAttribute('data-gt-trang-thai'),
        dangPhatClass: document.querySelector('[data-gt-video]')?.classList.contains('dang-phat'),
        nutTiengHien: document.querySelector('[data-gt-tieng]')?.classList.contains('hien'),
        src: v?.getAttribute('src'),
        paused: v?.paused,
        currentTime: v?.currentTime,
        thanh: document.querySelector('[data-gt-thanh]')?.style.width ?? '',
      };
    });

    kt(
      'TL-KTD giữ chậm mp4 khóa vàng, rê chuột rồi đổi sang Khóa đen dây đen, đợi > 1 s: video đứng yên, trạng thái cho',
      soYeuCauMp4Vang >= 1 &&
        soYeuCauMp4Den === 0 &&
        sauDoiKhiCho.src === '/anh-sp/tl-ktd-khoa-den-doc.mp4' &&
        sauDoiKhiCho.tt === 'cho' &&
        sauDoiKhiCho.dangPhatClass === false &&
        sauDoiKhiCho.nutTiengHien === false &&
        sauDoiKhiCho.paused === true &&
        sauDoiKhiCho.currentTime === 0 &&
        (sauDoiKhiCho.thanh === '0%' || sauDoiKhiCho.thanh === '0px'),
      JSON.stringify({ soYeuCauMp4Vang, soYeuCauMp4Den, sauDoiKhiCho })
    );
    await context.close();
  }
} finally {
  await browser.close();
  preview?.kill();
}

for (const r of ketQua) console.log(`${r.ok ? '✓' : '✗'} ${r.ten}${r.chiTiet ? ` — ${r.chiTiet}` : ''}`);
const loi = ketQua.filter((r) => !r.ok).length;
console.log(`\n${ketQua.length - loi}/${ketQua.length} kiểm tra đạt.`);
if (loi) process.exitCode = 1;
