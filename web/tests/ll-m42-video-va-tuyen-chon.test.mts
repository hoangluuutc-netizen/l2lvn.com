import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { laySanPham, DANH_MUC, type SanPham } from '../src/lib/san-pham.ts';
import {
  VIDEO_THEO_MAU,
  layBangVideoTheoMau,
  layVideoTheoMau,
  layVideoLookbook,
  posterChoVideo,
} from '../src/lib/video-theo-mau.ts';
import { GIOI_THIEU_SP, chonChiSoAnhDiem, layGioiThieuSp } from '../src/lib/gioi-thieu-sp.ts';
import { taoDanhSachLookbook } from '../src/lib/lookbook.ts';
import { xepTuyenChonTrangChu } from '../src/lib/tuyen-chon-trang-chu.ts';
import { chayChepAnh, thuThapVideoCanChep } from '../tools/chep-anh.mjs';

const dsSp = laySanPham();

describe('LL-M42 Việc 1 — Video theo mẫu, chép video và khối giới thiệu TL-KTD', () => {
  test('layVideoTheoMau chọn đúng video từng mẫu thắt lưng (cả tên có dấu lẫn slug) và giữ mặc định cho SP khác', () => {
    assert.equal(
      layVideoTheoMau('TL-KTD', 'Khóa vàng dây xanh thẫm', '/anh-sp/tl-ktd-khoa-vang-doc.mp4'),
      '/anh-sp/tl-ktd-khoa-vang-doc.mp4'
    );
    assert.equal(
      layVideoTheoMau('tl-ktd', 'khoa-den-day-den', '/anh-sp/tl-ktd-khoa-vang-doc.mp4'),
      '/anh-sp/tl-ktd-khoa-den-doc.mp4'
    );
    assert.equal(
      layVideoTheoMau('TL-KTD', 'Khóa đen dây đen', '/anh-sp/tl-ktd-khoa-vang-doc.mp4'),
      '/anh-sp/tl-ktd-khoa-den-doc.mp4'
    );
    assert.equal(
      layVideoTheoMau('TL-KTD', 'Màu chưa khai báo', '/anh-sp/tl-ktd-khoa-vang-doc.mp4'),
      '/anh-sp/tl-ktd-khoa-vang-doc.mp4'
    );
    assert.equal(layBangVideoTheoMau('VD-NM'), null);
    assert.equal(
      layVideoTheoMau('VD-NM', 'Nâu bò', '/anh-sp/vi-nguyen-mieng-doc.mp4'),
      '/anh-sp/vi-nguyen-mieng-doc.mp4'
    );
    assert.equal(VIDEO_THEO_MAU.lookbook['TL-KTD'], 'tl-ktd-2-mau-doc.mp4');
    assert.equal(
      layVideoLookbook('TL-KTD', '/anh-sp/tl-ktd-khoa-vang-doc.mp4'),
      '/anh-sp/tl-ktd-2-mau-doc.mp4'
    );
  });

  test('GIOI_THIEU_SP["TL-KTD"] khớp đúng chỉ số ảnh 2 bộ màu (0/8/7/6 và 0/7/6/5), không hứa cắt dây, không từ cấm', () => {
    const tl = dsSp.find((s) => s.sku === 'TL-KTD');
    assert.ok(tl, 'phải có TL-KTD trong products.csv');
    const gt = layGioiThieuSp(tl);
    assert.ok(gt);
    assert.equal(gt.nhan, 'Thắt Lưng Khóa Tự Động');
    assert.deepEqual(
      gt.diem.map((d) => d.tieuDe),
      [
        'Bản dây 3,4 cm, dáng thanh lịch',
        'Dây không đục lỗ',
        'Khóa tự động giữ từng nấc',
        'Gạt lẫy là mở',
      ]
    );
    assert.deepEqual(
      gt.diem.map((d) => chonChiSoAnhDiem(d, 'Khóa vàng dây xanh thẫm')),
      [0, 8, 7, 6]
    );
    assert.deepEqual(
      gt.diem.map((d) => chonChiSoAnhDiem(d, 'Khóa đen dây đen')),
      [0, 7, 6, 5]
    );
    assert.deepEqual(
      gt.dai.map((o) => o.giaTri),
      [
        'Bản rộng 3,4 cm',
        'Dài 115 cm, vòng bụng tối đa 105 cm',
        'Dây da bò, khóa thép không gỉ',
        '2 mẫu khóa vàng, khóa đen',
      ]
    );
    const chuoi = JSON.stringify(GIOI_THIEU_SP['TL-KTD']);
    assert.doesNotMatch(chuoi, /100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);
    assert.doesNotMatch(chuoi, /cắt\s*(dây|ngắn|vừa|miễn phí)|đo cắt/i);
  });

  test('chep-anh.mjs chép đủ video từ CSV + video-theo-mau.json và dừng build với lỗi rõ khi thiếu tệp video', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'll-m42-chep-anh-'));
    try {
      const nguon = path.join(tmp, 'anh');
      const dich = path.join(tmp, 'anh-sp');
      const manifest = path.join(tmp, 'data', 'manifest.json');
      const csvPath = path.join(tmp, 'products.csv');
      const jsonPath = path.join(tmp, 'video-theo-mau.json');
      fs.mkdirSync(nguon, { recursive: true });

      fs.writeFileSync(csvPath, 'sku,video\nTL-KTD,tl-ktd-khoa-vang-doc.mp4\n', 'utf8');
      fs.writeFileSync(
        jsonPath,
        JSON.stringify({
          theoMau: {
            'TL-KTD': {
              'Khóa vàng dây xanh thẫm': 'tl-ktd-khoa-vang-doc.mp4',
              'Khóa đen dây đen': 'tl-ktd-khoa-den-doc.mp4',
            },
          },
          lookbook: { 'TL-KTD': 'tl-ktd-2-mau-doc.mp4' },
        }),
        'utf8'
      );

      // Tạo đủ 3 tệp video cần dùng + 1 video thừa không dùng + 1 ảnh webp
      for (const f of [
        'tl-ktd-khoa-vang-doc.mp4',
        'tl-ktd-khoa-den-doc.mp4',
        'tl-ktd-2-mau-doc.mp4',
        'video-thua-khong-dung.mp4',
        'anh-1.webp',
      ]) {
        fs.writeFileSync(path.join(nguon, f), 'stub', 'utf8');
      }

      const tapVideo = thuThapVideoCanChep({ csvPath, videoJsonPath: jsonPath });
      assert.equal(tapVideo.size, 3);

      const kq = await chayChepAnh({
        nguon,
        csvPath,
        videoJsonPath: jsonPath,
        dich,
        manifest,
        taoBienTheWebp: false,
        ghiLog: false,
      });
      assert.equal(kq.soVideo, 3);
      assert.equal(kq.soAnh, 1);
      assert.equal(fs.existsSync(path.join(dich, 'tl-ktd-khoa-den-doc.mp4')), true);
      assert.equal(fs.existsSync(path.join(dich, 'tl-ktd-2-mau-doc.mp4')), true);
      assert.equal(fs.existsSync(path.join(dich, 'video-thua-khong-dung.mp4')), false);

      // Xóa 1 video trong JSON -> phải ném lỗi rõ tên tệp thiếu (dừng build)
      fs.unlinkSync(path.join(nguon, 'tl-ktd-khoa-den-doc.mp4'));
      await assert.rejects(
        () =>
          chayChepAnh({
            nguon,
            csvPath,
            videoJsonPath: jsonPath,
            dich,
            manifest,
            taoBienTheWebp: false,
            ghiLog: false,
          }),
        /Thiếu tệp video bắt buộc.*tl-ktd-khoa-den-doc\.mp4/i
      );

      // Chạy CLI trực tiếp trong thư mục thiếu video -> mã thoát khác 0
      const cliWork = path.join(tmp, 'cli-web');
      fs.mkdirSync(path.join(cliWork, 'src', 'data'), { recursive: true });
      fs.mkdirSync(path.join(tmp, 'products', 'anh'), { recursive: true });
      fs.writeFileSync(path.join(tmp, 'products', 'products.csv'), 'sku,video\n', 'utf8');
      fs.writeFileSync(
        path.join(cliWork, 'src', 'data', 'video-theo-mau.json'),
        JSON.stringify({ theoMau: {}, lookbook: { 'TL-KTD': 'video-bi-thieu.mp4' } }),
        'utf8'
      );
      assert.throws(
        () =>
          execFileSync(process.execPath, [path.resolve('tools/chep-anh.mjs')], {
            cwd: cliWork,
            stdio: 'pipe',
          }),
        /video-bi-thieu\.mp4/i
      );
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});

describe('LL-M42 Việc 2 — Lookbook trang chủ có mục Thắt Lưng và posterVideo tổng quát', () => {
  test('taoDanhSachLookbook đặt mục Thắt Lưng ở cuối với video tl-ktd-2-mau-doc.mp4 và poster .webp cùng tên', () => {
    const lb = taoDanhSachLookbook(dsSp);
    assert.equal(lb.length, 7);
    const cuoi = lb.at(-1)!;
    assert.equal(cuoi.sku, 'TL-KTD');
    assert.equal(cuoi.nhanNgan, 'Thắt Lưng');
    assert.equal(cuoi.video, '/anh-sp/tl-ktd-2-mau-doc.mp4');
    assert.equal(cuoi.posterVideo, '/anh-sp/tl-ktd-2-mau-doc.webp');
    assert.equal(cuoi.coVideo, true);
    assert.equal(cuoi.giaHienThi, '390.000đ');
    assert.equal(cuoi.giaGocHienThi, '765.000đ');

    // 6 mục đầu vẫn là các ví như cũ
    assert.deepEqual(
      lb.slice(0, 6).map((m) => m.sku),
      ['VD-NM', 'VD-SV', 'VN-SB', 'VD-NM', 'VD-SV', 'VN-SB']
    );
    assert.equal(lb[0]!.posterVideo, '/anh-sp/vi-nguyen-mieng-doc.webp');
    assert.equal(lb[1]!.posterVideo, lb[1]!.anh);
  });

  test('posterChoVideo tổng quát: dùng .webp cùng tên cho mọi tệp -doc.mp4 khi tệp tồn tại, ngược lại dùng ảnh SP', () => {
    assert.equal(
      posterChoVideo('/anh-sp/mau-moi-doc.mp4', '/anh-sp/anh-sp-1.webp', () => true),
      '/anh-sp/mau-moi-doc.webp'
    );
    assert.equal(
      posterChoVideo('/anh-sp/mau-moi-doc.mp4', '/anh-sp/anh-sp-1.webp', () => false),
      '/anh-sp/anh-sp-1.webp'
    );
    assert.equal(
      posterChoVideo('/anh-sp/video-ngang.mp4', '/anh-sp/anh-sp-1.webp', () => true),
      '/anh-sp/anh-sp-1.webp'
    );

    const lbKhongWebp = taoDanhSachLookbook(dsSp, { coTepWebp: () => false });
    assert.equal(lbKhongWebp.at(-1)!.posterVideo, lbKhongWebp.at(-1)!.anh);
  });
});

describe('LL-M42 Việc 3 — Xếp thứ tự 10 thẻ "Tuyển chọn mới nhất", sản phẩm mới, gỡ SKU và hết hàng', () => {
  test('dữ liệu hiện tại ra đúng 10 thẻ đúng thứ tự, thắt lưng 2 thẻ riêng không trùng view-transition-name', () => {
    const kq = xepTuyenChonTrangChu(dsSp);
    assert.equal(kq.length, 10);
    assert.deepEqual(
      kq.map((m) => `${m.sp.sku}:${m.mauUuTien ?? ''}`),
      [
        'VD-NM:Nâu bò',
        'VD-SV:Xanh Navy',
        'VN-SB:Đen',
        'VN.UW.N01:',
        'VNU.D01:',
        'VNU.D02:',
        'TL-KTD:Khóa vàng dây xanh thẫm',
        'TL-KTD:Khóa đen dây đen',
        'TD.D01:',
        'CD-LT:',
      ]
    );
    const tapVt = new Set(kq.map((m) => m.maChuyenTrang));
    assert.equal(tapVt.size, 10, '10 thẻ phải có 10 view-transition-name khác nhau');
    assert.notEqual(kq[6]!.maChuyenTrang, kq[7]!.maChuyenTrang);
  });

  test('SKU mới chưa khai báo tự vào sau theo nhóm ví nam → ví nữ → thắt lưng → còn lại; SKU gỡ tự mất; hết hàng vẫn hiện', () => {
    const mauGoc = dsSp[0]!;
    const taoSpGia = (sku: string, slugDm: SanPham['danhMuc']['slug'], tonKho = 5): SanPham => ({
      ...mauGoc,
      sku,
      ten: `Sản phẩm ${sku}`,
      danhMuc: DANH_MUC.find((d) => d.slug === slugDm)!,
      tonKho,
      mau: ['Đen'],
      bienThe: [{ mau: 'Đen', maMau: '#1C1410', tonKho, anh: ['/anh-sp/vnu-d01-den-1.webp'] }],
      url: `/san-pham/${sku.toLowerCase()}`,
    });

    // Gỡ VN.UW.N01 và CD-LT, đặt VNU.D02 + biến thể khóa đen của TL-KTD về tồn 0, thêm 5 SKU mới xáo trộn thứ tự
    const dsThu = dsSp
      .filter((s) => s.sku !== 'VN.UW.N01' && s.sku !== 'CD-LT')
      .map((s) => {
        if (s.sku === 'VNU.D02') {
          return {
            ...s,
            tonKho: 0,
            bienThe: s.bienThe.map((b) => ({ ...b, tonKho: 0 })),
          };
        }
        if (s.sku === 'TL-KTD') {
          return {
            ...s,
            tonKho: 500,
            bienThe: s.bienThe.map((b, i) => (i === 1 ? { ...b, tonKho: 0 } : b)),
          };
        }
        return s;
      });

    dsThu.push(
      taoSpGia('CAP-MOI', 'cap-da', 2),
      taoSpGia('TL-MOI', 'that-lung', 0),
      taoSpGia('VNU-MOI', 'vi-da-nu', 3),
      taoSpGia('TUI-MOI', 'tui-dung-tai-lieu', 1),
      taoSpGia('VD-MOI', 'vi-da-nam', 4)
    );

    const kq = xepTuyenChonTrangChu(dsThu);
    assert.deepEqual(
      kq.map((m) => `${m.sp.sku}${m.tachMau ? `(${m.mauUuTien})` : ''}`),
      [
        'VD-NM',
        'VD-SV',
        'VN-SB',
        'VNU.D01',
        'VNU.D02',
        'TL-KTD(Khóa vàng dây xanh thẫm)',
        'TL-KTD(Khóa đen dây đen)',
        'TD.D01',
        // Các SKU mới nối tiếp theo đúng nhóm: ví nam → ví nữ → thắt lưng → còn lại (giữ thứ tự gốc giữa CAP-MOI và TUI-MOI)
        'VD-MOI',
        'VNU-MOI',
        'TL-MOI',
        'CAP-MOI',
        'TUI-MOI',
      ]
    );

    const theVnu02 = kq.find((m) => m.sp.sku === 'VNU.D02')!;
    assert.equal(theVnu02.hetHangThe, true);
    const theTlDen = kq.find((m) => m.sp.sku === 'TL-KTD' && m.mauUuTien === 'Khóa đen dây đen')!;
    assert.equal(theTlDen.hetHangThe, true);
    const theTlMoi = kq.find((m) => m.sp.sku === 'TL-MOI')!;
    assert.equal(theTlMoi.hetHangThe, true);
  });

  test('SKU khai báo tách màu mà tên màu trong CSV bị đổi không khớp mục nào thì rơi xuống nhóm chưa khai báo và vẫn hiện 1 thẻ', () => {
    const mauGoc = dsSp[0]!;
    const capMoi: SanPham = {
      ...mauGoc,
      sku: 'CAP-MOI',
      ten: 'Sản phẩm CAP-MOI',
      danhMuc: DANH_MUC.find((d) => d.slug === 'cap-da')!,
      tonKho: 2,
      mau: ['Đen'],
      bienThe: [{ mau: 'Đen', maMau: '#1C1410', tonKho: 2, anh: ['/anh-sp/vnu-d01-den-1.webp'] }],
      url: '/san-pham/cap-moi',
    };

    const dsDoiMau = dsSp.map((s) => {
      if (s.sku !== 'TL-KTD') return s;
      return {
        ...s,
        mau: ['Khóa vàng bản mới', 'Khóa đen bản mới'],
        bienThe: s.bienThe.map((b, i) => ({
          ...b,
          mau: i === 0 ? 'Khóa vàng bản mới' : 'Khóa đen bản mới',
        })),
      };
    });
    dsDoiMau.push(capMoi);

    const kq = xepTuyenChonTrangChu(dsDoiMau);
    const dsTl = kq.filter((m) => m.sp.sku === 'TL-KTD');
    assert.equal(dsTl.length, 1, 'TL-KTD đổi tên màu không được biến mất khỏi trang chủ');
    assert.equal(dsTl[0]!.tachMau, false);
    assert.equal(dsTl[0]!.mauUuTien, undefined);
    // Rơi xuống nhóm chưa khai báo và đứng trước danh mục còn lại (cap-da)
    assert.deepEqual(
      kq.slice(-2).map((m) => m.sp.sku),
      ['TL-KTD', 'CAP-MOI']
    );
  });

  test('HTML build kiểm chứng đủ 3 việc: video/ảnh thắt lưng trong dist, 10 thẻ thu gọn trang chủ, không đổi thẻ trang khác', (t) => {
    const dist = path.join(process.cwd(), 'dist');
    if (!fs.existsSync(path.join(dist, 'index.html'))) {
      t.skip('Chạy npm run build trước.');
      return;
    }

    for (const tep of [
      'tl-ktd-khoa-vang-doc.mp4',
      'tl-ktd-khoa-vang-doc.webp',
      'tl-ktd-khoa-den-doc.mp4',
      'tl-ktd-khoa-den-doc.webp',
      'tl-ktd-2-mau-doc.mp4',
      'tl-ktd-2-mau-doc.webp',
    ]) {
      assert.equal(fs.existsSync(path.join(dist, 'anh-sp', tep)), true, `thiếu ${tep} trong dist/anh-sp`);
    }

    const tlHtml = fs.readFileSync(path.join(dist, 'san-pham', 'tl-ktd.html'), 'utf8');
    assert.match(tlHtml, /data-gioi-thieu-sp/);
    assert.match(tlHtml, /data-gt-theo-mau/);
    assert.match(tlHtml, /Thắt Lưng Khóa Tự Động/);
    assert.match(tlHtml, /preload="none"/);
    assert.match(tlHtml, /tl-ktd-khoa-vang-doc\.mp4/);
    assert.match(tlHtml, /tl-ktd-khoa-den-doc\.mp4/);

    const vdNmHtml = fs.readFileSync(path.join(dist, 'san-pham', 'vd-nm.html'), 'utf8');
    const vdNmGtMatch = vdNmHtml.match(/<script type="application\/json" data-gt-theo-mau>([\s\S]*?)<\/script>/);
    assert.ok(vdNmGtMatch, 'SP nhiều màu như VD-NM cần data-gt-theo-mau để đổi 4 ảnh mô tả theo màu đang chọn');
    const vdNmBangMau = JSON.parse(vdNmGtMatch[1]) as Record<string, { videoSrc: string }>;
    assert.ok(Object.values(vdNmBangMau).every((v) => v.videoSrc === '/anh-sp/vi-nguyen-mieng-doc.mp4'), 'VD-NM dùng chung video mặc định cho cả 3 màu');
    assert.doesNotMatch(vdNmHtml, /data-the-thu-gon="1"/, 'thẻ sản phẩm liên quan giữ nguyên kích thước cũ');

    const homeHtml = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
    assert.match(homeHtml, /tl-ktd-2-mau-doc\.mp4/);
    assert.match(homeHtml, /tl-ktd-2-mau-doc\.webp/);

    const boSuuTapMatch = homeHtml.match(/<section[^>]*id="bo-suu-tap"[\s\S]*?<\/section>/);
    assert.ok(boSuuTapMatch, 'trang chủ phải có section#bo-suu-tap');
    const boSuuTapHtml = boSuuTapMatch[0];
    const dsTheThuGon = [...boSuuTapHtml.matchAll(/data-the-thu-gon="1"/g)];
    assert.equal(dsTheThuGon.length, 10, 'section#bo-suu-tap phải có đúng 10 thẻ thu gọn');
    assert.match(boSuuTapHtml, /href="\/san-pham\/tl-ktd\?mau=khoa-vang-day-xanh-tham"/);
    assert.match(boSuuTapHtml, /href="\/san-pham\/tl-ktd\?mau=khoa-den-day-den"/);

    const dsVt = [...boSuuTapHtml.matchAll(/view-transition-name:(sp-anh-[a-z0-9-]+)/g)].map((m) => m[1]);
    assert.equal(dsVt.length, 10);
    assert.equal(new Set(dsVt).size, 10, 'không được trùng view-transition-name trong mục Tuyển chọn mới nhất');

    const dsLoading = [...boSuuTapHtml.matchAll(/<img\b[^>]*data-anh-the[^>]*>/g)].map((m) => m[0]);
    assert.equal(dsLoading.length, 10);
    for (const imgTag of dsLoading) {
      assert.match(imgTag, /loading="lazy"/, 'ảnh thẻ trong mục Tuyển chọn mới nhất tải lười');
    }

    // Các trang danh mục và tìm kiếm không dùng biến thể thẻ thu gọn
    for (const rel of [['danh-muc', 'vi-da-nam.html'], ['danh-muc', 'that-lung.html'], ['tim-kiem.html']]) {
      const html = fs.readFileSync(path.join(dist, ...rel), 'utf8');
      assert.doesNotMatch(html, /data-the-thu-gon="1"/, `${rel.join('/')} không được đổi sang thẻ thu gọn`);
    }
  });
});
