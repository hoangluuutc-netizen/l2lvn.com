import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { laySanPham, layDanhMucCoSanPham, coDanhMucCanHuongDanSize, tongHopAnhJsonLd } from '../src/lib/san-pham.ts';
import { moTaSeoNgon } from '../src/lib/seo.ts';

const products = laySanPham();
const web = process.cwd();
const dist = path.join(web, 'dist');
const decodeEntities = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

describe('lọc danh mục và mô tả SEO', () => {
  test('danh mục còn hiện khi sản phẩm đã hết hàng', () => {
    const hetHang = [{ ...products[0], tonKho: 0 }];
    const danhMucHetHang = layDanhMucCoSanPham(hetHang);
    assert.ok(danhMucHetHang.some((d) => d.slug === products[0].danhMuc.slug));
  });

  test('rút gọn mô tả không quá 160 ký tự và không cắt giữa từ', () => {
    const text = 'Một mô tả dài có nhiều từ riêng biệt để kiểm tra độ dài và ranh giới khi được rút ngắn an toàn';
    const result = moTaSeoNgon(text.repeat(5));
    assert.ok(result.length <= 160);
    assert.ok(!result.endsWith('…'));
    assert.ok(!/[\p{L}\p{N}]/u.test(text.repeat(5)[result.length] ?? ''));
    assert.equal(moTaSeoNgon('  Mô tả ngắn  '), 'Mô tả ngắn');
  });

  test('hướng dẫn size vẫn hiện với nhóm sản phẩm hết hàng', () => {
    const hetHangCanSize = [{ ...products[0], tonKho: 0, danhMuc: { ...products[0].danhMuc, coSize: true } }];
    assert.equal(coDanhMucCanHuongDanSize(hetHangCanSize), true);
  });

  test('không redirect slug danh mục đã có sản phẩm trong CSV', () => {
    const redirectFile = path.join(web, 'public', '_redirects');
    if (!fs.existsSync(redirectFile)) return;
    const activeSlugs = new Set(products.map((p) => p.danhMuc.slug));
    for (const line of fs.readFileSync(redirectFile, 'utf8').split(/\r?\n/)) {
      const slug = line.match(/^\/danh-muc\/([^\s/]+)/)?.[1];
      if (slug) assert.equal(activeSlugs.has(slug), false, `slug /danh-muc/${slug} có sản phẩm trong CSV nhưng vẫn bị redirect`);
    }
  });
});

test('HTML build: danh mục không rỗng, Product JSON-LD khớp CSV, description tối đa 160 ký tự', (t) => {
  if (!fs.existsSync(dist)) { t.skip('Chạy npm run build để kiểm tra HTML build.'); return; }

  for (const dm of layDanhMucCoSanPham()) {
    const file = path.join(dist, 'danh-muc', `${dm.slug}.html`);
    assert.ok(fs.existsSync(file), `thiếu trang danh mục ${dm.slug}`);
    assert.ok(products.some((p) => p.danhMuc.slug === dm.slug), `danh mục không có sản phẩm trong CSV: ${dm.slug}`);
  }

  for (const p of products) {
    const file = path.join(dist, 'san-pham', `${p.sku.toLowerCase()}.html`);
    const html = fs.readFileSync(file, 'utf8');
    const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    const productLd = blocks.map((m) => JSON.parse(m[1])).find((x) => x['@type'] === 'Product');
    assert.ok(productLd, `thiếu Product JSON-LD: ${p.sku}`);
    assert.equal(productLd.name, p.ten);
    assert.equal(productLd.sku, p.sku);
    assert.equal(productLd.offers.price, p.giaBan);
    assert.match(productLd.description, new RegExp(p.ten.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.ok(productLd.description.includes('miễn phí giao hàng toàn quốc'));
    assert.equal(productLd.offers.priceCurrency, 'VND');
    assert.equal(productLd.offers.availability, `https://schema.org/${p.tonKho > 0 ? 'InStock' : 'OutOfStock'}`);
    assert.equal(productLd.offers.url, `https://l2lvn.com${p.url}`);
    assert.ok(productLd.description.length <= 160);
    const dsAnhDuKien = tongHopAnhJsonLd(p.bienThe, p.anh, 10).map((a) => new URL(a, 'https://l2lvn.com').toString());
    const anhChinh = new URL(p.anh[0] ?? '/og-mac-dinh.png', 'https://l2lvn.com').toString();
    assert.ok(Array.isArray(productLd.image), `JSON-LD image phải là mảng ảnh: ${p.sku}`);
    assert.ok(productLd.image.length >= 1 && productLd.image.length <= 10);
    assert.deepEqual(productLd.image, dsAnhDuKien.length ? dsAnhDuKien : [anhChinh]);
    assert.equal(html.match(/<meta property="og:image" content="([^"]+)"/)?.[1], productLd.image[0]);
    assert.equal(productLd.review, undefined);
    assert.equal(productLd.aggregateRating, undefined);
  }

  const htmlFiles: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  };
  walk(dist);
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const desc = html.match(/<meta name="description" content="([^"]*)"/i)?.[1];
    assert.ok(desc !== undefined, `${file}: thiếu description`);
    assert.ok(decodeEntities(desc!).length <= 160, `${file}: description dài ${decodeEntities(desc!).length} ký tự`);
    assert.ok(!decodeEntities(desc!).endsWith('…'), `${file}: description kết thúc bằng dấu ba chấm`);
  }

  if (!coDanhMucCanHuongDanSize()) {
    const guide = fs.readFileSync(path.join(dist, 'huong-dan-size.html'), 'utf8');
    assert.match(guide, /name="robots" content="noindex, nofollow"/);
    const xmlFiles = fs.readdirSync(dist).filter((name) => /^sitemap.*\.xml$/i.test(name));
    assert.ok(xmlFiles.length > 0, 'thiếu sitemap');
    for (const name of xmlFiles) assert.doesNotMatch(fs.readFileSync(path.join(dist, name), 'utf8'), /huong-dan-size/);
    for (const file of htmlFiles) {
      assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /href="\/huong-dan-size"/i, `${file}: liên kết tới hướng dẫn size`);
    }
  }
});
