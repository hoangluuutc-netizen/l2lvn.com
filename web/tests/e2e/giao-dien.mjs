// Kiểm thử giao diện 2Dragon Leather bằng Playwright ở khổ 390px và 1280px.
// Cài lần đầu: npm run test:e2e:cai (trong thư mục web/)
// Chạy bản cục bộ: npm run build && npm run test:e2e → tự bật `astro preview`, chạy xong tự tắt
// Chạy bản online: npm run test:e2e -- https://2dragon.pages.dev
// Ảnh chụp lưu ở ../docs/kiem-thu/<ngày>/e2e/ (không đưa lên Git).
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(dir, 'package.json'));
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Chưa cài: chạy `npm run test:e2e:cai` trong web/'); process.exit(1); }

const webDir = path.resolve(dir, '../..');
let BASE = process.argv[2];
let preview;
if (!BASE) {
  const port = 4329;
  BASE = `http://127.0.0.1:${port}`;
  preview = spawn(process.execPath, [path.join(webDir, 'node_modules/astro/bin/astro.mjs'), 'preview', '--port', String(port), '--host', '127.0.0.1'], { cwd: webDir, stdio: 'ignore' });
  let ready = false;
  for (let i = 0; i < 60 && !ready; i++) { try { ready = (await fetch(BASE)).ok; } catch {} if (!ready) await new Promise((r) => setTimeout(r, 500)); }
  if (!ready) { preview.kill(); console.error('Không bật được astro preview — hãy chạy npm run build trước.'); process.exit(1); }
}
const ngay = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
const ANH = path.resolve(webDir, `../docs/kiem-thu/${ngay}/e2e`);
await fs.mkdir(ANH, { recursive: true });

let dat = 0, loi = 0;
const ketQua = [];
const kt = (ten, ok, chiTiet = '') => { ok ? dat++ : loi++; ketQua.push(`${ok ? '✔' : '✘'} ${ten}${chiTiet ? ' — ' + chiTiet : ''}`); };
const danhMuc = ['vi-da-nam', 'vi-da-nu', 'that-lung', 'giay', 'dep', 'tui-dung-tai-lieu', 'cap-da'];
const chinhSach = ['van-chuyen', 'doi-tra', 'bao-hanh', 'thanh-toan', 'bao-mat'];
const trangCoBan = [
  '/', '/tim-kiem', '/gio-hang', '/dat-hang', '/cam-on', '/tra-cuu-don', '/ca-nhan-hoa', '/doanh-nghiep',
  '/qua-tang', '/huong-dan-size', '/bao-quan-do-da', '/gioi-thieu', '/lien-he', '/404',
  ...danhMuc.map((s) => `/danh-muc/${s}`), ...chinhSach.map((s) => `/chinh-sach/${s}`),
];

let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }
try {
  const bangRes = await fetch(`${BASE}/du-lieu-sp.json`);
  const ds = bangRes.ok ? await bangRes.json() : [];
  kt('dữ liệu sản phẩm 2Dragon tải được', bangRes.ok && ds.length > 0, `${ds.length} sản phẩm`);
  const spVi = ds.find((s) => s.tonKho > 0 && !s.size?.length && s.mau?.length > 1);
  const spGiay = ds.find((s) => s.tonKho > 0 && s.size?.length > 0);
  kt('dữ liệu có ví nhiều màu và giày/dép còn tồn', !!spVi && !!spGiay, `${spVi?.sku ?? 'thiếu ví'}, ${spGiay?.sku ?? 'thiếu giày'}`);
  const trang = [...trangCoBan, ...ds.map((s) => s.url)];
  const missing404 = await fetch(`${BASE}/kiem-thu-404-khong-ton-tai`);
  const html404 = await missing404.text();
  kt('URL không tồn tại trả trang 404 với tiêu đề và H1', missing404.status === 404 && /<title>[^<]+/i.test(html404) && html404.includes('Lỗi 404') && html404.includes('Không tìm thấy trang này'), `HTTP ${missing404.status}`);

  for (const [width, height] of [[390, 844], [1280, 800]]) {
    const ctx = await browser.newContext({ viewport: { width, height } });
    await ctx.addInitScript((sku) => localStorage.setItem('2dragon-gio-v1', JSON.stringify([{ sku, mau: '', size: '', sl: 1 }])), spVi?.sku ?? 'MAU-VN01');
    const p = await ctx.newPage();
    const consoleErrors = [], pageErrors = [];
    p.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    p.on('pageerror', (e) => pageErrors.push(e.message));
    if (BASE.includes('127.0.0.1') || BASE.includes('localhost')) {
      await p.route('**/api/payos/tao-link', (route) => route.fulfill({ status: 503, contentType: 'application/json', body: '{"ok":false}' }));
      await p.route('**/favicon.ico', (route) => route.fulfill({ status: 204, body: '' }));
    }
    const hong = [];
    for (const url of trang) {
      const r = await p.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
      const info = await p.evaluate(() => ({
        tràn: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        h1: document.querySelectorAll('h1').length,
        title: Boolean(document.title.trim()),
        loiCam: [...document.querySelectorAll('body *')].filter((e) => e.children.length === 0 && e.getClientRects().length)
          .map((e) => e.textContent ?? '').join(' ').match(/100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i)?.[0] ?? '',
      }));
      const van = [];
      if (r.status() !== 200) van.push(`HTTP ${r.status()}`);
      if (info.tràn) van.push('tràn ngang');
      if (info.h1 !== 1) van.push(`${info.h1} H1`);
      if (!info.title) van.push('thiếu title');
      if (info.loiCam) van.push(`từ cấm: ${info.loiCam}`);
      if (van.length) hong.push(`${url}: ${van.join(', ')}`);
    }
    await p.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    const header = await p.evaluate(() => ({
      logo: Boolean(document.querySelector('header a[href="/"] img, header a[href="/"] svg')),
      search: Boolean(document.querySelector('header [data-o-tim]')),
      cart: Boolean(document.querySelector('header a[aria-label="Giỏ hàng"]')),
      menu: Boolean(document.querySelector('[data-mo-menu]')),
    }));
    if (!header.logo || !header.search || !header.cart || !header.menu) hong.push(`header: ${JSON.stringify(header)}`);
    if (width === 390) {
      await p.locator('[data-mo-menu]').click();
      const open = await p.locator('[data-menu-di-dong]').isVisible() && await p.locator('[data-mo-menu]').getAttribute('aria-expanded') === 'true';
      await p.locator('[data-mo-menu]').click();
      const closed = !(await p.locator('[data-menu-di-dong]').isVisible()) && await p.locator('[data-mo-menu]').getAttribute('aria-expanded') === 'false';
      kt('menu điện thoại mở/đóng được', open && closed);
    }
    await p.screenshot({ path: `${ANH}/trang-chu-${width}.png`, fullPage: true });
    kt(`${trang.length} trang ở ${width}px: HTTP, title/H1, không tràn ngang, không từ cấm`, !hong.length, hong.join(' | '));
    kt(`không lỗi console/JavaScript ở ${width}px`, !consoleErrors.length && !pageErrors.length, [...consoleErrors, ...pageErrors].join(' | '));
    await ctx.close();
  }

  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { loi++; ketQua.push(`✘ lỗi JavaScript luồng mua hàng — ${e.message}`); });

  // Bộ lọc danh mục phải cập nhật kết quả và URL theo thuộc tính thực của sản phẩm.
  await p.goto(`${BASE}/tim-kiem`, { waitUntil: 'domcontentloaded' });
  await p.locator('[data-mo-loc]').click();
  const truocLoc = await p.locator('[data-the-sp]:not([hidden])').count();
  const giaLoc = p.locator('[data-bo-loc] input[name="gia"][value="duoi-700"]');
  const giaValue = await giaLoc.getAttribute('value');
  await p.locator('[data-bo-loc] label:has(input[name="gia"])').first().click();
  const sauLoc = await p.locator('[data-the-sp]:not([hidden])').count();
  const urlLoc = new URL(p.url());
  const spLocDung = await p.locator('[data-the-sp]:not([hidden])').evaluateAll((els, value) => els.every((e) => e.getAttribute('data-gia') === value), giaValue);
  kt('lọc giá thay danh sách và URL', sauLoc < truocLoc && urlLoc.searchParams.get('gia') === giaValue && spLocDung, `${truocLoc} → ${sauLoc}; gia=${urlLoc.searchParams.get('gia')}`);
  const mauLoc = p.locator('[data-bo-loc] input[name="mau"]').first();
  if (await mauLoc.count()) {
    const mauValue = await mauLoc.getAttribute('value');
    await p.locator('[data-bo-loc] label:has(input[name="mau"])').first().click();
    const urlMau = new URL(p.url());
    const mauDung = await p.locator('[data-the-sp]:not([hidden])').evaluateAll((els, value) => els.every((e) => (e.getAttribute('data-mau') ?? '').split('|').includes(value)), mauValue);
    kt('lọc màu thay danh sách và URL', urlMau.searchParams.get('mau') === mauValue && mauDung, `mau=${urlMau.searchParams.get('mau')}`);
  } else kt('lọc màu thay danh sách và URL', false, 'không có lựa chọn màu');
  await p.goto(`${BASE}/danh-muc/giay`, { waitUntil: 'domcontentloaded' });
  await p.locator('[data-mo-loc]').click();
  const sizeLoc = p.locator('[data-bo-loc] input[name="size"]').first();
  if (await sizeLoc.count()) {
    const sizeValue = await sizeLoc.getAttribute('value');
    await p.locator('[data-bo-loc] label:has(input[name="size"])').first().click();
    const sizeDung = await p.locator('[data-the-sp]:not([hidden])').evaluateAll((els, value) => els.every((e) => (e.getAttribute('data-size') ?? '').split('|').includes(value)), sizeValue);
    kt('lọc size chỉ hiện sản phẩm tương ứng và cập nhật URL', new URL(p.url()).searchParams.get('size') === sizeValue && sizeDung, `size=${sizeValue}`);
  } else kt('lọc size chỉ hiện sản phẩm tương ứng và cập nhật URL', false, 'không có lựa chọn size');

  // Thêm ví đã chọn màu và giày sau khi xác thực bắt buộc chọn size.
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await p.goto(`${BASE}${spVi.url}`, { waitUntil: 'domcontentloaded' });
  await p.locator(`label:has(input[name="mau"][value=${JSON.stringify(spVi.mau[1])}])`).click();
  await p.locator('[data-them]').click();
  let gio = await p.evaluate(() => JSON.parse(localStorage.getItem('2dragon-gio-v1') || '[]'));
  kt('ví: chọn màu rồi thêm đúng màu vào giỏ', gio.length === 1 && gio[0].sku === spVi.sku && gio[0].mau === spVi.mau[1] && !gio[0].size, JSON.stringify(gio));
  await p.goto(`${BASE}${spGiay.url}`, { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => { const x = document.querySelector('input[name="size"]:checked'); if (x) x.checked = false; });
  await p.locator('[data-them]').click();
  const biChan = await p.locator('[data-loi-size]').isVisible() && (await p.evaluate(() => JSON.parse(localStorage.getItem('2dragon-gio-v1') || '[]'))).length === 1;
  await p.locator(`label:has(input[name="size"][value=${JSON.stringify(spGiay.size[0])}])`).click();
  await p.locator('[data-them]').click();
  gio = await p.evaluate(() => JSON.parse(localStorage.getItem('2dragon-gio-v1') || '[]'));
  kt('giày: chặn khi thiếu size, thêm đúng size sau khi chọn', biChan && gio.length === 2 && gio.some((d) => d.sku === spGiay.sku && d.size === spGiay.size[0]), JSON.stringify(gio));

  await p.goto(`${BASE}/gio-hang`, { waitUntil: 'domcontentloaded' });
  await p.locator('[data-ds] > li').nth(1).waitFor();
  const tongMongDoi = spVi.gia + spGiay.gia;
  const tongGio = await p.locator('[data-tong-tien]').textContent();
  const soDong = await p.locator('[data-ds] > li').count();
  await p.locator('[data-ds] [data-tang]').first().click();
  const slTang = await p.locator('[data-ds] [data-sl]').first().textContent();
  const tongSauTang = await p.locator('[data-tong-tien]').textContent();
  const tienSauTang = spVi.gia * 2 + spGiay.gia;
  kt('giỏ có 2 dòng, tăng số lượng cập nhật tổng và miễn ship', soDong === 2 && tongGio === `${tongMongDoi.toLocaleString('vi-VN')}đ` && slTang === '2' && tongSauTang === `${tienSauTang.toLocaleString('vi-VN')}đ` && (await p.locator('[data-phi-ship]').innerText()).includes('Miễn phí'), `${soDong} dòng; ${tongGio} → ${tongSauTang}`);
  await p.locator('[data-ds] [data-giam]').first().click();
  kt('giỏ giảm số lượng và khôi phục tổng tiền', await p.locator('[data-ds] [data-sl]').first().textContent() === '1' && await p.locator('[data-tong-tien]').textContent() === `${tongMongDoi.toLocaleString('vi-VN')}đ`);

  // COD: kiểm lỗi form, 34 tỉnh/thành, lọc xã, tùy chọn giao hàng và mã đơn.
  await p.goto(`${BASE}/dat-hang`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => document.querySelectorAll('[name="tinh"] option').length > 1);
  await p.locator('[data-nut-dat]').click();
  const loiForm = await p.locator('[data-loi]:not(.hidden)').count();
  const soTinh = await p.locator('[name="tinh"] option').count() - 1;
  await p.fill('[name="hoTen"]', 'Kiểm Thử Tự Động'); await p.fill('[name="sdt"]', '0912 345 678');
  await p.selectOption('[name="tinh"]', { label: 'Thành phố Hà Nội' });
  const soXaTruoc = await p.locator('[name="xa"] option').count();
  await p.fill('[data-loc-xa]', 'ba dinh');
  const xaLoc = await p.locator('[name="xa"] option').allTextContents();
  await p.selectOption('[name="xa"]', { index: 1 }); await p.fill('[name="diaChi"]', 'Đơn kiểm thử tự động');
  await p.locator('[name="hoaToc"]').check(); await p.locator('[name="hopQua"]').check();
  await p.locator('[data-nut-dat]').click(); await p.waitForURL(/cam-on/);
  const maDon = (await p.locator('[data-co-don] [data-ma-don]').first().textContent())?.trim() ?? '';
  const don = await p.evaluate(() => JSON.parse(sessionStorage.getItem('2dragon-don-cuoi') || '{}'));
  const gioSauDat = await p.evaluate(() => localStorage.getItem('2dragon-gio-v1'));
  kt('đặt COD: form, 34 tỉnh, lọc phường/xã, hỏa tốc + hộp quà, mã đơn 2D', loiForm === 5 && soTinh === 34 && soXaTruoc > xaLoc.length && /^2D\d{6}-\d{3}$/.test(maDon) && don.hoaToc && don.hopQua && gioSauDat === '[]', `lỗi=${loiForm}; tỉnh=${soTinh}; mã=${maDon}; xã lọc ${soXaTruoc} → ${xaLoc.length}`);
  await p.screenshot({ path: `${ANH}/cam-on-cod-390.png`, fullPage: true });

  // Đặt CK lần hai với giỏ được khởi tạo độc lập.
  await p.goto(`${BASE}${spVi.url}`, { waitUntil: 'domcontentloaded' });
  await p.locator('[data-them]').click();
  await p.goto(`${BASE}/dat-hang`, { waitUntil: 'domcontentloaded' });
  await p.fill('[name="hoTen"]', 'Kiểm Thử Chuyển Khoản'); await p.fill('[name="sdt"]', '0353 458 838');
  await p.selectOption('[name="tinh"]', { label: 'Thành phố Hà Nội' }); await p.selectOption('[name="xa"]', { index: 1 }); await p.fill('[name="diaChi"]', 'Địa chỉ kiểm thử');
  await p.locator('label:has(input[name="thanhToan"][value="CK"])').click();
  await p.locator('[data-nut-dat]').click(); await p.waitForURL(/cam-on/);
  const ck = await p.evaluate(() => ({
    khoi: !document.querySelector('[data-ck]')?.classList.contains('hidden'),
    qr: !document.querySelector('[data-co-qr]')?.classList.contains('hidden'),
    chuaQr: !document.querySelector('[data-chua-qr]')?.classList.contains('hidden'),
    ma: document.querySelector('[data-co-don] [data-ma-don]')?.textContent?.trim() ?? '',
  }));
  kt('đặt chuyển khoản: hiện QR hoặc hướng dẫn, mã đơn hợp lệ', ck.khoi && (ck.qr || ck.chuaQr) && /^2D\d{6}-\d{3}$/.test(ck.ma), JSON.stringify(ck));
  await p.screenshot({ path: `${ANH}/cam-on-ck-390.png`, fullPage: true });

  // Biểu mẫu và nội dung thử khắc tên.
  await p.goto(`${BASE}/ca-nhan-hoa`, { waitUntil: 'domcontentloaded' });
  await p.locator('button[type="submit"]').click();
  const caNhanBaoLoi = /Vui lòng nhập họ tên/.test(await p.locator('[data-status]').innerText());
  await p.fill('[name="hoTen"]', 'Kiểm Thử'); await p.fill('[name="sdt"]', '0353 458 838'); await p.fill('[name="noiDung"]', 'Dragon');
  const xemTruoc = await p.locator('#xem-truoc-da').innerText();
  await p.locator('button[type="submit"]').click();
  const caNhanThanhCong = await p.locator('[data-status]').filter({ hasText: /chế độ thử|đã nhận yêu cầu/i }).waitFor({ timeout: 15000 }).then(() => true, () => false);
  kt('cá nhân hóa: báo lỗi khi thiếu, xem trước chữ, gửi thử thành công', caNhanBaoLoi && xemTruoc === 'Dragon' && caNhanThanhCong, `${caNhanBaoLoi}; ${xemTruoc}; ${caNhanThanhCong}`);

  await p.goto(`${BASE}/doanh-nghiep`, { waitUntil: 'domcontentloaded' });
  await p.locator('button[type="submit"]').click();
  const dnBaoLoi = /Vui lòng nhập/.test(await p.locator('[data-status]').innerText());
  await p.fill('[name="congTy"]', 'Công ty Kiểm Thử'); await p.fill('[name="nguoiLienHe"]', 'Nguyễn An'); await p.fill('[name="sdt"]', '0353 458 838');
  const xemTruocCty = await p.locator('#xem-truoc-cty').innerText();
  await p.locator('button[type="submit"]').click();
  const dnThanhCong = await p.locator('[data-status]').filter({ hasText: /chế độ thử|đã nhận yêu cầu/i }).waitFor({ timeout: 15000 }).then(() => true, () => false);
  kt('doanh nghiệp: báo lỗi khi thiếu, xem trước tên, gửi thử thành công', dnBaoLoi && xemTruocCty === 'Công ty Kiểm Thử' && dnThanhCong, `${dnBaoLoi}; ${xemTruocCty}; ${dnThanhCong}`);

  await p.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await p.fill('#o-thu-khac', 'Khắc thử');
  const linkKhac = new URL(await p.locator('#nut-gui-khac').getAttribute('href'), BASE);
  kt('ô khắc tên trang chủ cập nhật bản xem trước', await p.locator('#xem-truoc-khac').innerText() === 'Khắc thử' && linkKhac.searchParams.get('noiDung') === 'Khắc thử');

  // Nút nổi không được phủ nút mua hoặc nội dung mô tả trên màn hình nhỏ.
  await p.goto(`${BASE}${spGiay.url}`, { waitUntil: 'domcontentloaded' });
  const overlap = await p.evaluate(() => {
    const floating = document.querySelector('[data-nut-noi]');
    const add = document.querySelector('[data-them]');
    const description = add?.closest('main')?.querySelector('h1 + div + p');
    if (!floating || !add || !description) return { missing: true };
    const a = floating.getBoundingClientRect();
    const intersects = (r) => a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top;
    const textRanges = [...description.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim()).flatMap((n) => { const range = document.createRange(); range.selectNodeContents(n); return [...range.getClientRects()]; });
    return { button: intersects(add.getBoundingClientRect()), description: textRanges.some(intersects) };
  });
  kt('nút nổi không che nút mua hoặc mô tả ở 390px', !overlap.missing && !overlap.button && !overlap.description, JSON.stringify(overlap));
  await ctx.close();
} finally {
  await browser.close();
  preview?.kill();
}

console.log(`\nKiểm thử giao diện ${BASE}\n${ketQua.join('\n')}\n\n${dat} đạt · ${loi} lỗi · ảnh: ${ANH}`);
process.exit(loi ? 1 : 0);
