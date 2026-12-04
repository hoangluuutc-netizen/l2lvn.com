// Xuất ảnh đại diện (720×720), ảnh bìa A/B (1640×624) và ảnh xem trước (máy tính + điện thoại)
// Chạy: node fanpage/anh/nguon/xuat-anh.mjs (từ thư mục gốc dự án)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../../..');
const require = createRequire(import.meta.url);
const { chromium } = require(path.join(rootDir, 'web/tests/e2e/node_modules/playwright'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const fullPath = path.resolve(rootDir, '.' + urlPath);
      if (!fullPath.startsWith(rootDir) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function pngSize(filePath) {
  const buf = fs.readFileSync(filePath);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

fs.mkdirSync(path.join(rootDir, 'fanpage/anh/xem-truoc'), { recursive: true });

const { server, baseUrl } = await startServer();
let browser;
try { browser = await chromium.launch({ channel: 'chrome' }); } catch { browser = await chromium.launch(); }

try {
  const jobs = [
    { url: '/fanpage/anh/nguon/anh-dai-dien.html', out: 'fanpage/anh/anh-dai-dien.png', w: 720, h: 720 },
    { url: '/fanpage/anh/nguon/anh-bia-a.html', out: 'fanpage/anh/anh-bia-a.png', w: 1640, h: 624 },
    { url: '/fanpage/anh/nguon/anh-bia-b.html', out: 'fanpage/anh/anh-bia-b.png', w: 1640, h: 624 },
  ];

  const previews = [
    { url: '/fanpage/anh/nguon/xem-truoc.html?anh=a&khung=may-tinh', out: 'fanpage/anh/xem-truoc/bia-a-may-tinh.png', w: 1200, h: 640 },
    { url: '/fanpage/anh/nguon/xem-truoc.html?anh=a&khung=dien-thoai', out: 'fanpage/anh/xem-truoc/bia-a-dien-thoai.png', w: 390, h: 460 },
    { url: '/fanpage/anh/nguon/xem-truoc.html?anh=b&khung=may-tinh', out: 'fanpage/anh/xem-truoc/bia-b-may-tinh.png', w: 1200, h: 640 },
    { url: '/fanpage/anh/nguon/xem-truoc.html?anh=b&khung=dien-thoai', out: 'fanpage/anh/xem-truoc/bia-b-dien-thoai.png', w: 390, h: 460 },
  ];

  for (const job of [...jobs, ...previews]) {
    const page = await browser.newPage({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 });
    await page.goto(baseUrl + job.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const outPath = path.join(rootDir, job.out);
    await page.screenshot({ path: outPath, type: 'png' });
    await page.close();
    const { width, height } = pngSize(outPath);
    console.log(`OK ${job.out} -> ${width}x${height}`);
  }
} finally {
  await browser.close();
  server.close();
}
