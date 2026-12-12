import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { laySanPham } from '../src/lib/san-pham.ts';

const dist = path.join(process.cwd(), 'dist');

describe('Bố cục tinh gọn LL-M6 (HTML build)', () => {
  test('trang chủ gộp danh mục, có dải 3 ô bảo hành ngắn và Showroom đúng tiêu đề', (t) => {
    const file = path.join(dist, 'index.html');
    if (!fs.existsSync(file)) { t.skip('Chạy npm run build trước.'); return; }
    const html = fs.readFileSync(file, 'utf8');

    assert.doesNotMatch(html, /Khám phá theo dòng sản phẩm/);
    assert.doesNotMatch(html, /L&amp;L LUXURY AND LIFESTYLE kính chào quý khách/);
    assert.match(html, /aria-label="Chọn nhanh danh mục"/);
    assert.match(html, /data-ll-id="home\.danh-muc\.qua-tang"[^>]*href="\/qua-tang"/);
    assert.match(html, /Chất liệu cao cấp/);
    assert.match(html, /Bảo hành 12 tháng/);
    assert.match(html, /Miễn phí giao hàng toàn quốc/);
    assert.match(html, /<h2[^>]*>Địa chỉ kho hàng và trưng bày<\/h2>/);
    assert.match(html, /data-ll-id="home\.showroom\.nguoi-ban"/);
  });

  test('lưới sản phẩm thích ứng dùng chung ở Quà tặng, Danh mục và Tìm kiếm', (t) => {
    if (!fs.existsSync(dist)) { t.skip('Chạy npm run build trước.'); return; }
    const quaTang = fs.readFileSync(path.join(dist, 'qua-tang.html'), 'utf8');
    const viNam = fs.readFileSync(path.join(dist, 'danh-muc', 'vi-da-nam.html'), 'utf8');
    const viNu = fs.readFileSync(path.join(dist, 'danh-muc', 'vi-da-nu.html'), 'utf8');
    const timKiem = fs.readFileSync(path.join(dist, 'tim-kiem.html'), 'utf8');

    const dsSp = laySanPham();
    const muc = (n: number) => (n <= 1 ? '1' : n === 2 ? '2' : 'nhieu');
    const soViNam = dsSp.filter((s) => s.danhMuc.slug === 'vi-da-nam').length;
    const soViNu = dsSp.filter((s) => s.danhMuc.slug === 'vi-da-nu').length;
    assert.match(quaTang, /data-luoi-sp[^>]*data-so-luong="(?:1|2|nhieu)"[^>]*data-vuot-di-dong="1"/);
    assert.match(viNam, new RegExp(`data-luoi-sp[^>]*data-so-luong="${muc(soViNam)}"`));
    assert.match(viNu, new RegExp(`data-luoi-sp[^>]*data-so-luong="${muc(soViNu)}"`));
    assert.match(timKiem, /data-luoi-sp[^>]*data-luoi/);
  });

  test('chân trang có nhóm <details> mặc định đóng trên HTML tĩnh và giữ thông tin cốt lõi', (t) => {
    const file = path.join(dist, 'index.html');
    if (!fs.existsSync(file)) { t.skip('Chạy npm run build trước.'); return; }
    const html = fs.readFileSync(file, 'utf8');
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

    const nhom = [...footer.matchAll(/<details[^>]*data-footer-nhom[^>]*>/g)];
    assert.equal(nhom.length, 2, 'chân trang cần có 2 nhóm link thu gọn <details>');
    for (const m of nhom) {
      assert.doesNotMatch(m[0], /\bopen\b/, 'nhóm link chân trang mặc định phải đóng trên điện thoại');
    }
    assert.match(footer, /035\.345\.8838/);
    assert.match(footer, /Nhắn Zalo/);
    assert.match(footer, /Google Maps/);
    assert.match(footer, /Chủ sở hữu:/);
  });
});
