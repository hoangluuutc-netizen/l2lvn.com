// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { parse } from 'csv-parse/sync';
import { cauHinhGiaoDienHopLe, kiemTraNguonLuuGiaoDien } from './src/lib/kiem-tra-luu-giao-dien.mjs';

const SITE_URL = process.env.SITE_URL || 'https://l2lvn.com';
const products = parse(fs.readFileSync(path.resolve(process.cwd(), '../products/products.csv'), 'utf8'), {
  columns: true, skip_empty_lines: true, trim: true, bom: true,
});
const coHuongDanSize = products.some((p) =>
  /^(giày|dép|thắt lưng)$/i.test((p.danh_muc ?? '').trim()),
);
const coKhacTen = products.some((p) => /^(co|có|x|1|yes)$/i.test((p.khac_ten ?? '').trim()));

/** Plugin chỉ chạy ở chế độ dev cục bộ: cho phép Bảng Chỉnh Trực Quan lưu thẳng về src/data/giao-dien.json. */
function llVisualStudioSavePlugin() {
  return {
    name: 'll-visual-studio-save',
    configureServer(server) {
      server.middlewares.use('/__ll-save-theme', (req, res, next) => {
        if (req.method !== 'POST') return next();
        const kiemTraNguon = kiemTraNguonLuuGiaoDien({
          host: req.headers.host,
          origin: req.headers.origin,
          contentType: req.headers['content-type'],
        });
        if (!kiemTraNguon.ok) {
          res.statusCode = kiemTraNguon.status;
          res.end(JSON.stringify({ ok: false, loi: kiemTraNguon.status === 415 ? 'Content-Type phải là application/json' : 'Nguồn yêu cầu không hợp lệ' }));
          return;
        }
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
          if (body.length > 300_000) {
            res.statusCode = 413;
            res.end(JSON.stringify({ ok: false, loi: 'Dữ liệu quá lớn' }));
            req.destroy();
          }
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (!cauHinhGiaoDienHopLe(parsed)) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, loi: 'Cấu trúc giao-dien.json không hợp lệ' }));
              return;
            }
            const target = path.resolve(process.cwd(), 'src/data/giao-dien.json');
            const tam = `${target}.${process.pid}.${randomUUID()}.tmp`;
            try {
              fs.writeFileSync(tam, JSON.stringify(parsed, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' });
              fs.renameSync(tam, target);
            } catch (error) {
              try { fs.rmSync(tam, { force: true }); } catch {}
              throw error;
            }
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
      filter: (page) => !/\/(gio-hang|dat-hang|cam-on)\/?$/.test(page)
        && !/\/(mua|lp)\//.test(page)
        && (coHuongDanSize || !/\/huong-dan-size\/?$/.test(page))
        && (coKhacTen || !/\/ca-nhan-hoa\/?$/.test(page)),
    }),
  ],
  vite: { plugins: [tailwindcss(), llVisualStudioSavePlugin()] },
});
