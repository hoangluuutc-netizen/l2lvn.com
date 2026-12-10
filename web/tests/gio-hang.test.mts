import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  gopDong,
  khoaDong,
  capNhatSoLuongDong,
  xoaDong,
  tinhTomTatGio,
  type SpRutGon,
} from '../src/scripts/gio-hang.ts';
import { laySanPham } from '../src/lib/san-pham.ts';
import { tachThongSoSanPham } from '../src/lib/thong-so.ts';

test('giỏ phân biệt theo sku, màu và size; cộng số lượng cùng biến thể', () => {
  const a = { sku: 'A', mau: 'Đen', size: '41', sl: 1 };
  assert.equal(khoaDong(a), khoaDong({ ...a }));
  assert.notEqual(khoaDong(a), khoaDong({ ...a, size: '42' }));
  assert.deepEqual(gopDong([a], { ...a, sl: 2 }), [{ ...a, sl: 3 }]);
  assert.equal(gopDong([], { ...a, sl: 150 })[0].sl, 99);
});

describe('Hàm mới cho ngăn túi trượt và giao diện trang sản phẩm (LL-M5)', () => {
  const spMau = new Map<string, SpRutGon>([
    [
      'VN.UW.N01',
      {
        sku: 'VN.UW.N01',
        ten: 'Ví Da Nguyên Khối',
        gia: 390000,
        giaGoc: 699000,
        mau: ['Nâu sẫm'],
        size: [],
        khacTen: true,
        tonKho: 5,
        url: '/san-pham/vn.uw.n01',
        anh: '/anh-sp/vn-uw-n01-1.webp',
        hinh: 'vi',
        danhMuc: 'Ví da nam',
      },
    ],
    [
      'HET.01',
      {
        sku: 'HET.01',
        ten: 'Sản phẩm hết hàng',
        gia: 500000,
        giaGoc: null,
        mau: ['Đen'],
        size: [],
        khacTen: false,
        tonKho: 0,
        url: '/san-pham/het.01',
        anh: null,
        hinh: 'vi',
        danhMuc: 'Ví da nam',
      },
    ],
  ]);

  test('tăng/giảm và xóa dòng giỏ hàng tôn trọng giới hạn 1..min(tồn kho, 99)', () => {
    const gio = [{ sku: 'VN.UW.N01', mau: 'Nâu sẫm', size: '', sl: 1 }];
    assert.equal(capNhatSoLuongDong(gio, 0, -1, 5)[0].sl, 1);
    assert.equal(capNhatSoLuongDong(gio, 0, 2, 5)[0].sl, 3);
    assert.equal(capNhatSoLuongDong(gio, 0, 10, 5)[0].sl, 5);
    assert.deepEqual(xoaDong(gio, 0), []);
  });

  test('tinhTomTatGio chỉ lấy giá chuẩn từ bảng sản phẩm và lọc sản phẩm hết hàng', () => {
    const kq = tinhTomTatGio(
      [
        { sku: 'VN.UW.N01', mau: 'Nâu sẫm', size: '', sl: 8 },
        { sku: 'HET.01', mau: 'Đen', size: '', sl: 2 },
      ],
      spMau
    );
    assert.equal(kq.danhSach.length, 1);
    assert.equal(kq.soSp, 5);
    assert.equal(kq.tamTinh, 5 * 390000);
    assert.equal(kq.danhSach[0].thanhTien, 5 * 390000);
  });

  test('thongBao dùng màu L&L và không còn bo tròn lớn kiểu cũ', () => {
    const src = fs.readFileSync(path.resolve('src/scripts/gio-hang.ts'), 'utf8');
    assert.doesNotMatch(src, /rounded-2xl|rounded-full|bg-xanh-800|text-xanh-800/);
    assert.match(src, /bg-than/);
    assert.match(src, /bg-trang/);
  });

  test('HTML build trang sản phẩm có thanh mua đáy, ngăn túi trượt <dialog>, link Zalo/Gọi và không lặp kích thước cạnh giá', (t) => {
    const dist = path.resolve('dist');
    if (!fs.existsSync(dist)) {
      t.skip('Chạy npm run build để kiểm tra HTML build.');
      return;
    }
    for (const sp of laySanPham()) {
      const html = fs.readFileSync(path.join(dist, 'san-pham', `${sp.sku.toLowerCase()}.html`), 'utf8');
      assert.match(html, /id="tui-hang-truot"[^>]*data-tui-truot/);
      assert.match(html, /data-thanh-mua/);
      assert.match(html, /data-them-day/);
      if (sp.tonKho > 0) {
        assert.match(html, /data-dat-ngay/);
        assert.match(html, /data-dat-ngay-day/);
        assert.ok(html.indexOf('data-dat-ngay') < html.indexOf('data-them'), `${sp.sku}: Đặt hàng ngay phải đứng trước Thêm vào giỏ hàng`);
        assert.match(html, /Thêm vào giỏ hàng/);
      }
      assert.match(html, /Xem giỏ hàng/);
      assert.doesNotMatch(html, /Túi mua sắm|Xem túi/);
      if (sp.khacTen) {
        assert.match(html, /Khắc chữ cho sản phẩm này/);
        assert.doesNotMatch(html, /Khắc chữ cho món này/);
      }
      assert.match(html, /data-ray-anh/);
      assert.match(html, /Nhắn Zalo/);
      assert.match(html, /Gọi 035\.345\.8838/);
      const moTaCanhGia = html.match(/data-mo-ta-canh-gia[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? '';
      const ts = tachThongSoSanPham(sp);
      if (ts.kichThuoc) {
        assert.equal(moTaCanhGia.includes(ts.kichThuoc), false, `${sp.sku}: mô tả cạnh giá vẫn lặp kích thước ${ts.kichThuoc}`);
      }
      assert.ok(moTaCanhGia.length > 10, `${sp.sku}: mô tả cạnh giá không được trống`);
    }
    for (const trang of ['dat-hang.html', 'gio-hang.html']) {
      const html = fs.readFileSync(path.join(dist, trang), 'utf8');
      assert.match(html, /data-sp-bo-sung/);
      assert.match(html, /data-sp-bo-sung-ds/);
    }
  });
});
