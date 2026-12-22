import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { GIAO_DIEN, maMauHopLe, taoCssBienGiaoDien, chuanHoaDuongDanTrang } from '../src/lib/giao-dien.ts';
import { apDungMotKieu, chu, kieu, taoKhoaVanBan, timPhanTuTheoKhoa } from '../src/lib/sua-chu-toan-trang.ts';
import { thuocTinhAnh } from '../src/lib/anh-nhieu-co.ts';

describe('Cấu hình giao diện trực quan mở rộng (giao-dien.json)', () => {
  test('đủ 7 màu, 7 kích thước/bo góc, hiển thị, nội dung và vanBanTuyChinh', () => {
    for (const k of ['nenToi', 'nenPhuToi', 'nenThanhTren', 'vangDong', 'vangDongDam', 'nenKem', 'chuTrenNenSang'] as const) {
      assert.match(GIAO_DIEN.mau[k], /^#[0-9a-fA-F]{6}$/);
    }
    assert.ok(GIAO_DIEN.kichThuoc.coLogoPx >= 18 && GIAO_DIEN.kichThuoc.coLogoPx <= 42);
    assert.ok(GIAO_DIEN.kichThuoc.coHeroPx >= 40 && GIAO_DIEN.kichThuoc.coHeroPx <= 88);
    assert.ok(GIAO_DIEN.kichThuoc.coTieuDeMucPx >= 20 && GIAO_DIEN.kichThuoc.coTieuDeMucPx <= 46);
    assert.ok(GIAO_DIEN.kichThuoc.boGocPx >= 0 && GIAO_DIEN.kichThuoc.boGocPx <= 16);
    assert.equal(typeof GIAO_DIEN.hienThi.bannerNoel, 'boolean');
    assert.equal(typeof GIAO_DIEN.vanBanTuyChinh, 'object');
    assert.match(GIAO_DIEN.noiDung.sloganTruongTon, /Bảo hành 12 tháng/i);
  });

  test('maMauHopLe lọc màu sai định dạng về mặc định an toàn', () => {
    assert.equal(maMauHopLe('#C29B49', '#000000'), '#C29B49');
    assert.equal(maMauHopLe('javascript:alert(1)', '#151412'), '#151412');
    assert.equal(maMauHopLe('#fff', '#151412'), '#151412');
  });

  test('chuanHoaDuongDanTrang đồng nhất giữa dev, static .html và URL sạch', () => {
    assert.equal(chuanHoaDuongDanTrang('/'), '/');
    assert.equal(chuanHoaDuongDanTrang('/index.html'), '/');
    assert.equal(chuanHoaDuongDanTrang('/gioi-thieu.html'), '/gioi-thieu');
    assert.equal(chuanHoaDuongDanTrang('/san-pham/vn.uw.n01/'), '/san-pham/vn.uw.n01');
  });

  test('taoCssBienGiaoDien xuất đủ biến CSS 7 màu và 7 kích thước/bo góc', () => {
    const css = taoCssBienGiaoDien();
    assert.ok(css.includes(`--color-than:${GIAO_DIEN.mau.nenToi}`));
    assert.ok(css.includes(`--color-da:${GIAO_DIEN.mau.nenPhuToi}`));
    assert.ok(css.includes(`--color-dasam:${GIAO_DIEN.mau.nenThanhTren}`));
    assert.ok(css.includes(`--color-trang:${GIAO_DIEN.mau.vangDong}`));
    assert.ok(css.includes(`--ll-h2-size:${GIAO_DIEN.kichThuoc.coTieuDeMucPx}px`));
    assert.ok(css.includes(`--ll-radius:${GIAO_DIEN.kichThuoc.boGocPx}px`));
  });

  test('khóa cố định ưu tiên data-sua-chu rồi data-ll-id trước đường dẫn vị trí', () => {
    const node = { dataset: { suaChu: 'tenCu', llId: 'home.hero.nhan' } } as unknown as HTMLElement;
    assert.equal(taoKhoaVanBan(node, '/'), 'noiDung::tenCu');
    delete (node as unknown as { dataset: { suaChu?: string; llId?: string } }).dataset.suaChu;
    assert.equal(taoKhoaVanBan(node, '/'), 'id::home.hero.nhan');
  });

  test('timPhanTuTheoKhoa phân giải khóa id:: bằng data-ll-id', () => {
    const expected = {};
    const oldDocument = globalThis.document;
    const oldCSS = globalThis.CSS;
    Object.assign(globalThis, {
      document: { querySelector: (selector: string) => selector === '[data-ll-id="home.hero.nhan"]' ? expected : null },
      CSS: { escape: (value: string) => value },
    });
    try {
      assert.equal(timPhanTuTheoKhoa('id::home.hero.nhan', '/'), expected);
      assert.equal(timPhanTuTheoKhoa('id::khong-co', '/'), null);
    } finally {
      Object.assign(globalThis, { document: oldDocument, CSS: oldCSS });
    }
  });

  test('chu và kieu đọc cấu hình id::, kiểu dùng đúng giới hạn của Inspector', () => {
    const nhan = GIAO_DIEN.vanBanTuyChinh['id::home.hero.nhan'];
    assert.equal(chu('home.hero.nhan', 'mặc định'), nhan ?? 'mặc định');
    const kieuNhan = GIAO_DIEN.kieuTuyChinh['id::home.hero.nhan'];
    if (kieuNhan?.fontSize) assert.match(kieu('home.hero.nhan'), new RegExp(`font-size:.*${kieuNhan.fontSize}px`));
    if (kieuNhan?.fontWeight) assert.match(kieu('home.hero.nhan'), new RegExp(`font-weight:${kieuNhan.fontWeight}`));
    if (kieuNhan?.letterSpacing !== undefined) {
      assert.match(kieu('home.hero.nhan'), new RegExp(`letter-spacing:${String(kieuNhan.letterSpacing).replace('.', '\\.')}em`));
    }
    const styles: Record<string, string> = {};
    apDungMotKieu(
      { style: { setProperty: (name: string, value: string) => { styles[name] = value; } } } as unknown as HTMLElement,
      { fontSize: 28, paddingX: 42 }
    );
    assert.equal(styles['font-size'], 'clamp(20px, 2.734vw, 28px)');
    assert.equal(styles['padding-left'], 'clamp(16px, 4.102vw, 42px)');
  });

  test('thuocTinhAnh tạo srcset đúng kích thước thực và giữ fallback cho ảnh chưa có biến thể', () => {
    const img = thuocTinhAnh('/anh-sp/td-d01-1.webp', 480, 600, '50vw');
    assert.equal(img.width, 967);
    assert.equal(img.height, 1200);
    assert.match(img.srcset ?? '', /td-d01-1-480\.webp 480w/);
    assert.match(img.srcset ?? '', /td-d01-1-800\.webp 800w/);
    assert.equal(img.sizes, '50vw');
    assert.deepEqual(thuocTinhAnh('/anh-sp/khong-co.webp', 480, 600, '50vw'), { width: 480, height: 600 });
  });

  test('mỗi id:: trong cấu hình có đúng một data-ll-id trong mẫu Astro', () => {
    // LL-M29: bỏ 3 ô 01/02/03 trong Hero nhưng không sửa web/src/data/giao-dien.json (dữ liệu chủ shop)
    const idDaBo = new Set(['id::home.hero.giao-nhan']);
    const dir = path.resolve('src');
    const files: string[] = [];
    const visit = (p: string) => {
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        const full = path.join(p, e.name);
        if (e.isDirectory()) visit(full);
        else if (e.name.endsWith('.astro')) files.push(full);
      }
    };
    visit(dir);
    const source = files.map((p) => fs.readFileSync(p, 'utf8')).join('\n');
    for (const key of [...Object.keys(GIAO_DIEN.vanBanTuyChinh), ...Object.keys(GIAO_DIEN.kieuTuyChinh)]) {
      if (!key.startsWith('id::') || idDaBo.has(key)) continue;
      const id = key.slice(4).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`data-ll-id(?:="${id}"|=\\{[^}]*['"]${id}['"])`, 'g');
      assert.equal([...source.matchAll(re)].length, 1, `data-ll-id của ${key} phải xuất hiện một lần trong Astro`);
    }
  });
});
