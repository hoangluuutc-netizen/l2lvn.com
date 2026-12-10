import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  slugMau,
  timBienTheTheoMau,
  taoUrlTheoMau,
  tongHopAnhJsonLd,
  anhDaiDienTheoMau,
  tonKhoTheoMau,
} from '../src/scripts/bien-the-mau.ts';
import {
  tinhTomTatGio,
  anhCuaBienThe,
  tonKhoCuaBienThe,
  urlCuaBienThe,
  type SpRutGon,
} from '../src/scripts/gio-hang.ts';
import { laySanPham } from '../src/lib/san-pham.ts';

describe('Biến thể màu và chọn theo ?mau= (LL-M9)', () => {
  const bienTheMau = [
    { mau: 'Nâu sẫm', maMau: '#4A2E1A', tonKho: 10, anh: ['/anh-sp/a-1.webp', '/anh-sp/a-2.webp', '/anh-sp/a-3.webp', '/anh-sp/a-4.webp', '/anh-sp/a-5.webp', '/anh-sp/a-6.webp'] },
    { mau: 'Đen', maMau: '#1C1410', tonKho: 5, anh: ['/anh-sp/b-1.webp', '/anh-sp/b-2.webp', '/anh-sp/b-3.webp', '/anh-sp/b-4.webp', '/anh-sp/b-5.webp', '/anh-sp/b-6.webp'] },
    { mau: 'Nâu bò', maMau: '#8A5A2B', tonKho: 0, anh: ['/anh-sp/c-1.webp', '/anh-sp/c-2.webp', '/anh-sp/c-3.webp', '/anh-sp/c-4.webp', '/anh-sp/c-5.webp', '/anh-sp/c-6.webp'] },
  ];

  test('slugMau bỏ dấu tiếng Việt, xử lý chữ đ/Đ và khoảng trắng nhất quán', () => {
    assert.equal(slugMau('Nâu sẫm'), 'nau-sam');
    assert.equal(slugMau('Đen'), 'den');
    assert.equal(slugMau('Nâu bò'), 'nau-bo');
    assert.equal(slugMau('Đỏ rượu'), 'do-ruou');
    assert.equal(slugMau('  Xanh   rêu  '), 'xanh-reu');
    assert.equal(slugMau(''), '');
  });

  test('timBienTheTheoMau khớp cả slug không dấu, tên có dấu và fallback về màu đầu khi sai hoặc thiếu', () => {
    const k1 = timBienTheTheoMau(bienTheMau, 'den');
    assert.equal(k1.chiSo, 1);
    assert.equal(k1.bienThe?.mau, 'Đen');

    const k2 = timBienTheTheoMau(bienTheMau, 'nau-bo');
    assert.equal(k2.chiSo, 2);
    assert.equal(k2.bienThe?.mau, 'Nâu bò');

    const k3 = timBienTheTheoMau(bienTheMau, 'Nâu Bò');
    assert.equal(k3.chiSo, 2);

    const fallbackTrong = timBienTheTheoMau(bienTheMau, null);
    assert.equal(fallbackTrong.chiSo, 0);
    assert.equal(fallbackTrong.bienThe?.mau, 'Nâu sẫm');

    const fallbackSai = timBienTheTheoMau(bienTheMau, 'khong-ton-tai');
    assert.equal(fallbackSai.chiSo, 0);
    assert.equal(fallbackSai.bienThe?.mau, 'Nâu sẫm');

    const rong = timBienTheTheoMau([], 'den');
    assert.equal(rong.chiSo, -1);
    assert.equal(rong.bienThe, null);
  });

  test('taoUrlTheoMau gắn ?mau= khi có nhiều màu và giữ nguyên khi chỉ 1 màu', () => {
    assert.equal(taoUrlTheoMau('/san-pham/test.m9', 'Đen', true), '/san-pham/test.m9?mau=den');
    assert.equal(taoUrlTheoMau('/san-pham/test.m9', 'Nâu bò', true), '/san-pham/test.m9?mau=nau-bo');
    assert.equal(taoUrlTheoMau('/san-pham/test.m9?mau=den#chi-tiet', 'Nâu sẫm', true), '/san-pham/test.m9?mau=nau-sam#chi-tiet');
    assert.equal(taoUrlTheoMau('/san-pham/vn.uw.n01', 'Nâu sẫm', false), '/san-pham/vn.uw.n01');
  });

  test('tongHopAnhJsonLd gom ảnh mọi màu, loại trùng và giới hạn tối đa 10 ảnh đầu', () => {
    const ds = tongHopAnhJsonLd(bienTheMau, ['/anh-sp/a-1.webp'], 10);
    assert.equal(ds.length, 10);
    assert.equal(ds[0], '/anh-sp/a-1.webp');
    assert.equal(ds[6], '/anh-sp/b-1.webp');
    assert.equal(new Set(ds).size, 10);
  });

  test('giỏ hàng lấy đúng ảnh đại diện, URL và tồn kho theo từng màu biến thể', () => {
    const sp: SpRutGon = {
      sku: 'TEST.M9',
      ten: 'Ví thử nghiệm 3 màu',
      gia: 490000,
      giaGoc: null,
      mau: ['Nâu sẫm', 'Đen', 'Nâu bò'],
      size: [],
      khacTen: true,
      tonKho: 15,
      url: '/san-pham/test.m9',
      anh: '/anh-sp/a-1.webp',
      hinh: 'vi',
      danhMuc: 'Ví da nam',
      bienThe: bienTheMau.map((b) => ({ mau: b.mau, maMau: b.maMau, tonKho: b.tonKho, anh: b.anh[0] })),
    };

    assert.equal(anhCuaBienThe(sp, 'Đen'), '/anh-sp/b-1.webp');
    assert.equal(anhCuaBienThe(sp, 'Không khớp'), '/anh-sp/a-1.webp');
    assert.equal(tonKhoCuaBienThe(sp, 'Đen'), 5);
    assert.equal(tonKhoCuaBienThe(sp, 'Nâu bò'), 0);
    assert.equal(urlCuaBienThe(sp, 'Đen'), '/san-pham/test.m9?mau=den');
    assert.equal(anhDaiDienTheoMau(sp.bienThe, 'Nâu bò', null), '/anh-sp/c-1.webp');
    assert.equal(tonKhoTheoMau(sp.bienThe, 'Nâu sẫm', 15), 10);

    const bang = new Map<string, SpRutGon>([['TEST.M9', sp]]);
    const kq = tinhTomTatGio(
      [
        { sku: 'TEST.M9', mau: 'Đen', size: '', sl: 8 },
        { sku: 'TEST.M9', mau: 'Nâu bò', size: '', sl: 1 },
      ],
      bang
    );
    assert.equal(kq.danhSach.length, 1);
    assert.equal(kq.danhSach[0].dong.mau, 'Đen');
    assert.equal(kq.danhSach[0].dong.sl, 5);
    assert.equal(kq.tamTinh, 5 * 490000);
  });

  test('laySanPham đọc dữ liệu 3 màu × 6 ảnh từ thư mục tạm và sắp theo thu_tu không chạm CSV thật', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'll-m9-unit-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, 'products.csv'),
        [
          'sku,ten,danh_muc,gia_ban,gia_goc,mau,size,chat_lieu,ton_kho,khac_ten,anh,video,mo_ta_ngan,xuat_xu',
          'TEST.M9,Ví Da Thử 3 Màu,Ví da nam,490000,690000,Nâu sẫm|Đen|Nâu bò,,Da bò thật,15,co,vn-uw-n01-1.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp|vn-uw-n01-4.webp,,"Ngang 12 x Cao 10 cm; 01 ngăn tiền.",Việt Nam',
        ].join('\n'),
        'utf8'
      );
      fs.writeFileSync(
        path.join(tmpDir, 'mau-anh.csv'),
        [
          'sku,mau,thu_tu,ton_kho,anh',
          'TEST.M9,Đen,2,5,vnu-d01-1.webp|vnu-d01-2.webp|vnu-d01-3.webp|vnu-d01-4.webp|td-d01-3.webp|td-d01-4.webp',
          'TEST.M9,Nâu bò,3,0,vnu-d02-1.webp|vnu-d02-2.webp|vnu-d02-3.webp|vnu-d02-4.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp',
          'TEST.M9,Nâu sẫm,1,10,vn-uw-n01-1.webp|vn-uw-n01-2.webp|vn-uw-n01-3.webp|vn-uw-n01-4.webp|td-d01-1.webp|td-d01-2.webp',
        ].join('\n'),
        'utf8'
      );
      const ds = laySanPham(tmpDir);
      assert.equal(ds.length, 1);
      assert.equal(ds[0].bienThe.length, 3);
      assert.deepEqual(ds[0].mau, ['Nâu sẫm', 'Đen', 'Nâu bò']);
      assert.equal(ds[0].bienThe[0].anh.length, 6);
      assert.equal(ds[0].bienThe[1].anh.length, 6);
      assert.equal(ds[0].bienThe[2].tonKho, 0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
