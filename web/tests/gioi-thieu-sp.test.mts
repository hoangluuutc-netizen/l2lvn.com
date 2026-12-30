import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  GIOI_THIEU_SP,
  kiemTraGioiThieuSp,
  layGioiThieuSp,
  phanLoaiNguonVideo,
  tachIdYouTube,
  type GioiThieuSanPham,
} from '../src/lib/gioi-thieu-sp.ts';
import { laySanPham } from '../src/lib/san-pham.ts';

describe('Khối giới thiệu sản phẩm (gioi-thieu-sp)', () => {
  const dsSp = laySanPham();

  test('dữ liệu VN.UW.N01 hợp lệ, ánh xạ đúng 4 góc ảnh (0, 3, 1, 2) và không dùng từ cấm', () => {
    const sp = dsSp.find((s) => s.sku === 'VN.UW.N01')!;
    assert.ok(sp);
    const gt = layGioiThieuSp(sp);
    assert.ok(gt);
    assert.equal(gt.diem.length, 4);
    assert.deepEqual(
      gt.diem.map((d) => d.anh),
      [0, 3, 1, 2]
    );
    assert.match(gt.diem[2].tieuDe, /^Nguyên miếng/);
    assert.equal(gt.dai.length, 4);
    assert.doesNotMatch(
      JSON.stringify(gt),
      /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn|bảo hành đường may/i
    );
  });

  test('3 SKU chưa khai báo dữ liệu trả về null và không gây lỗi', () => {
    for (const sku of ['TD.D01', 'VNU.D01', 'VNU.D02']) {
      const sp = dsSp.find((s) => s.sku === sku);
      assert.ok(sp, `thiếu ${sku} trong products.csv`);
      assert.equal(layGioiThieuSp(sp), null);
    }
  });

  test('VD-NM ánh xạ mô tả kích thước tới ảnh kích thước 10,5 × 8,5 cm', () => {
    const vdNm = GIOI_THIEU_SP['VD-NM'];
    assert.equal(vdNm.diem[1].anh, 1, 'Xanh Navy: ảnh kích thước là ảnh 2');
    assert.equal(vdNm.diem[1].anhNauBo, 2, 'Nâu bò: ảnh kích thước là ảnh 3');
    assert.match(vdNm.diem[1].moTa, /Cao 10,5 × Ngang 8,5 cm/);
    assert.equal(vdNm.diem[2].anh, 4);
    assert.match(vdNm.diem[2].tieuDe, /^Nguyên miếng/);
  });

  test('VN-SB ánh xạ mô tả ngăn chứa tới ảnh ví mở', () => {
    const vnSb = GIOI_THIEU_SP['VN-SB'];
    assert.equal(vnSb.diem[3].anh, 4);
    assert.match(vnSb.diem[3].moTa, /2 ngăn tiền rộng rãi kết hợp 6 ngăn thẻ/);
  });

  test('kiemTraGioiThieuSp báo lỗi rõ khi thiếu ảnh, thiếu điểm hoặc chỉ số ảnh sai', () => {
    const mauHopLe = GIOI_THIEU_SP['VN.UW.N01'];
    const bonAnh = ['/anh-sp/a1.webp', '/anh-sp/a2.webp', '/anh-sp/a3.webp', '/anh-sp/a4.webp'];

    assert.doesNotThrow(() => kiemTraGioiThieuSp('TEST.01', mauHopLe, bonAnh));

    assert.throws(
      () => kiemTraGioiThieuSp('TEST.02', mauHopLe, bonAnh.slice(0, 3)),
      /tối thiểu 4 ảnh/i
    );

    assert.throws(
      () =>
        kiemTraGioiThieuSp(
          'TEST.03',
          { diem: mauHopLe.diem.slice(0, 3), dai: mauHopLe.dai },
          bonAnh
        ),
      /đúng 4 điểm/i
    );

    const diemSaiChiSo: GioiThieuSanPham['diem'] = [
      mauHopLe.diem[0],
      { ...mauHopLe.diem[1], anh: 4 },
      mauHopLe.diem[2],
      mauHopLe.diem[3],
    ];
    assert.throws(
      () => kiemTraGioiThieuSp('TEST.04', { diem: diemSaiChiSo, dai: mauHopLe.dai }, bonAnh),
      /chỉ số ảnh không hợp lệ/i
    );

    const diemAm: GioiThieuSanPham['diem'] = [
      { ...mauHopLe.diem[0], anh: -1 },
      mauHopLe.diem[1],
      mauHopLe.diem[2],
      mauHopLe.diem[3],
    ];
    assert.throws(
      () => kiemTraGioiThieuSp('TEST.05', { diem: diemAm, dai: mauHopLe.dai }, bonAnh),
      /chỉ số ảnh không hợp lệ/i
    );

    const diemThieuMoTa: GioiThieuSanPham['diem'] = [
      { ...mauHopLe.diem[0], moTa: '   ' },
      mauHopLe.diem[1],
      mauHopLe.diem[2],
      mauHopLe.diem[3],
    ];
    assert.throws(
      () => kiemTraGioiThieuSp('TEST.06', { diem: diemThieuMoTa, dai: mauHopLe.dai }, bonAnh),
      /thiếu tiêu đề hoặc mô tả/i
    );
  });

  test('tachIdYouTube nhận đúng mọi định dạng link YouTube và loại trừ mp4/link lạ', () => {
    const id = 'dQw4w9WgXcQ';
    assert.equal(tachIdYouTube(`https://www.youtube.com/watch?v=${id}`), id);
    assert.equal(tachIdYouTube(`https://www.youtube.com/watch?si=abc&v=${id}&t=30s`), id);
    assert.equal(tachIdYouTube(`https://m.youtube.com/watch?v=${id}`), id);
    assert.equal(tachIdYouTube(`https://youtu.be/${id}?si=xyz`), id);
    assert.equal(tachIdYouTube(`https://www.youtube.com/shorts/${id}`), id);
    assert.equal(tachIdYouTube(`https://www.youtube.com/embed/${id}`), id);
    assert.equal(tachIdYouTube(`https://www.youtube-nocookie.com/embed/${id}`), id);
    assert.equal(tachIdYouTube(id), id);
    assert.equal(tachIdYouTube(`/anh-sp/youtu.be/${id}`), id);

    assert.equal(tachIdYouTube(''), null);
    assert.equal(tachIdYouTube(null), null);
    assert.equal(tachIdYouTube('/anh-sp/vi-nguyen-khoi.mp4'), null);
    assert.equal(tachIdYouTube('video-12345.mp4'), null);
    assert.equal(tachIdYouTube('https://youtu.be/qua-ngan'), null);
    assert.equal(tachIdYouTube('https://vimeo.com/12345678901'), null);
  });

  test('phanLoaiNguonVideo phân biệt trống, YouTube (kèm ảnh bìa hqdefault) và mp4 nội bộ', () => {
    assert.deepEqual(phanLoaiNguonVideo(''), { loai: 'trong' });
    assert.deepEqual(phanLoaiNguonVideo(null), { loai: 'trong' });
    assert.deepEqual(phanLoaiNguonVideo('https://youtu.be/dQw4w9WgXcQ'), {
      loai: 'youtube',
      id: 'dQw4w9WgXcQ',
      anhBia: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    });
    assert.deepEqual(phanLoaiNguonVideo('vi-da.mp4'), {
      loai: 'mp4',
      src: '/anh-sp/vi-da.mp4',
    });
    assert.deepEqual(phanLoaiNguonVideo('/anh-sp/vi-da.mp4'), {
      loai: 'mp4',
      src: '/anh-sp/vi-da.mp4',
    });
  });

  test('HTML build gắn khối mới đúng ở /mua, /san-pham/vn.uw.n01 và ẩn ở 3 SKU khác', (t) => {
    const dist = path.join(process.cwd(), 'dist');
    const muaFile = path.join(dist, 'mua', 'vi-da-nguyen-mieng.html');
    const spCoFile = path.join(dist, 'san-pham', 'vn.uw.n01.html');
    const spKhongFile = path.join(dist, 'san-pham', 'td.d01.html');

    if (!fs.existsSync(muaFile) || !fs.existsSync(spCoFile)) {
      t.skip('Chạy npm run build trước để kiểm tra HTML build.');
      return;
    }

    for (const file of [
      muaFile,
      spCoFile,
      path.join(dist, 'san-pham', 'vd-nm.html'),
      path.join(dist, 'san-pham', 'vd-sv.html'),
      path.join(dist, 'san-pham', 'vn-sb.html'),
    ]) {
      const html = fs.readFileSync(file, 'utf8');
      assert.match(html, /data-gioi-thieu-sp/, `${path.basename(file)} thiếu khối giới thiệu`);
      assert.match(html, /L&amp;L Nâng tầm trải nghiệm/, `${path.basename(file)} thiếu tiêu đề dòng 1`);
      assert.match(html, /&amp; đẳng cấp trong phong cách/, `${path.basename(file)} thiếu tiêu đề dòng 2`);
      assert.match(html, /data-gt-video-loai="mp4"/, `${path.basename(file)} thiếu trình phát video mp4`);
      // VD-NM (cả /mua và /lp) có video dọc riêng; các mẫu khác dùng video chung.
      const video = [spCoFile, path.join(dist, 'san-pham', 'vd-sv.html'), path.join(dist, 'san-pham', 'vn-sb.html')].includes(file)
        ? 'vi-da-gioi-thieu.mp4'
        : 'vi-nguyen-mieng-doc.mp4';
      assert.ok(html.includes(`/anh-sp/${video}`), `${path.basename(file)} thiếu nguồn /anh-sp/${video}`);
      assert.doesNotMatch(html, /Bốn điểm tạo nên sự khác biệt/i, `${path.basename(file)} còn chữ tiêu đề cũ`);
      assert.doesNotMatch(html, /youtube\.com\/iframe_api/i, `${path.basename(file)} không được nhúng sẵn script YouTube`);
    }
    for (const tep of ['vi-da-gioi-thieu.mp4', 'vi-nguyen-mieng-doc.mp4', 'vi-nguyen-mieng-doc.webp']) {
      assert.ok(fs.existsSync(path.join(dist, 'anh-sp', tep)), `thiếu ${tep} trong dist/anh-sp`);
    }

    for (const sku of ['td.d01', 'vnu.d01', 'vnu.d02']) {
      const f = path.join(dist, 'san-pham', `${sku}.html`);
      if (!fs.existsSync(f)) continue;
      const html = fs.readFileSync(f, 'utf8');
      assert.doesNotMatch(html, /data-gioi-thieu-sp/, `SKU ${sku} chưa có dữ liệu không được hiện khối`);
    }
    assert.ok(fs.existsSync(spKhongFile));

    // Các sản phẩm nhiều màu (VD-NM, VD-SV, VN-SB, và LP /mua/vi-da-nguyen-mieng) phải có bản đồ ảnh 4 điểm theo từng màu
    for (const [file, cacSlugMau] of [
      [path.join(dist, 'san-pham', 'vd-nm.html'), ['xanh-navy', 'nau-bo', 'den']],
      [path.join(dist, 'san-pham', 'vd-sv.html'), ['xanh-navy', 'nau-sam', 'den']],
      [path.join(dist, 'san-pham', 'vn-sb.html'), ['xanh-navy', 'nau-sam', 'den']],
      [muaFile, ['xanh-navy', 'nau-bo', 'den']],
    ] as const) {
      const html = fs.readFileSync(file, 'utf8');
      const match = html.match(/<script type="application\/json" data-gt-theo-mau>([\s\S]*?)<\/script>/);
      assert.ok(match, `${path.basename(file)} thiếu script data-gt-theo-mau để đổi 4 ảnh tròn theo màu`);
      const bangMau = JSON.parse(match[1]) as Record<string, { diemAnh: { src: string }[] }>;
      for (const s of cacSlugMau) {
        assert.ok(bangMau[s], `${path.basename(file)} thiếu cấu hình màu ${s}`);
        assert.equal(bangMau[s].diemAnh.length, 4);
        assert.ok(bangMau[s].diemAnh.every((d) => d.src.includes(`-${s}-`)), `${path.basename(file)} màu ${s} phải trỏ tới ảnh đúng màu`);
      }
    }
    const muaHtml = fs.readFileSync(muaFile, 'utf8');
    assert.match(muaHtml, /data-gt-mau-dau="Nâu bò"/, 'Landing /mua/vi-da-nguyen-mieng phải khởi tạo 4 ảnh tròn theo màu mặc định Nâu bò');
  });
});
