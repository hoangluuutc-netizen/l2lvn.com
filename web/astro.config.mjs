// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = process.env.SITE_URL || 'https://l2lvn.com';

/** Plugin chỉ chạy ở chế độ dev cục bộ: cho phép Bảng Chỉnh Trực Quan lưu thẳng về src/data/giao-dien.json. */
function llVisualStudioSavePlugin() {
  return {
    name: 'll-visual-studio-save',
    configureServer(server) {
      server.middlewares.use('/__ll-save-theme', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 300_000) req.destroy();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (!parsed || typeof parsed !== 'object' || !parsed.mau || !parsed.kichThuoc || !parsed.hienThi || !parsed.noiDung) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, loi: 'Cấu trúc giao-dien.json không hợp lệ' }));
              return;
            }
            if (!parsed.vanBanTuyChinh || typeof parsed.vanBanTuyChinh !== 'object') {
              parsed.vanBanTuyChinh = {};
            }
            if (!parsed.kieuTuyChinh || typeof parsed.kieuTuyChinh !== 'object') {
              parsed.kieuTuyChinh = {};
            }
            const target = path.resolve(process.cwd(), 'src/data/giao-dien.json');
            fs.writeFileSync(target, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true }));
          } catch {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, loi: 'JSON không hợp lệ' }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  // Xuất /trang.html (không phải /trang/index.html) để Cloudflare Pages phục vụ /trang trực tiếp, không chuyển hướng 308
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(gio-hang|dat-hang|cam-on)\/?$/.test(page),
    }),
  ],
  vite: { plugins: [tailwindcss(), llVisualStudioSavePlugin()] },
});
