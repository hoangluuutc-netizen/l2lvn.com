import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  anDanhTenKieu1,
  trichTinhThanh,
  lamSachGhiChuAnToan,
  anDanhDonHangKieu1,
  kiemTraKhongLoDanhTinh,
  docDonPancakeTho,
  anDanhNguoiTheoDoiFbKieu1,
  kiemTraFanpageKhongLoDanhTinh,
  tronXenKeDonVaFanpage,
} from '../src/lib/don-thuc-te.ts';
import { taoDanhSachLookbook } from '../src/lib/lookbook.ts';
import { laySanPham } from '../src/lib/san-pham.ts';
import { onRequestGet as getDonThucTe } from '../functions/api/don-thuc-te.ts';

describe('Ẩn danh đơn hàng thật Kiểu 1 (don-thuc-te.ts)', () => {
  test('anDanhTenKieu1 chỉ giữ chữ cái đầu tiếng Việt và loại sạch SĐT/ký tự lạ', () => {
    assert.deepEqual(anDanhTenKieu1('Lê Huy Thành'), { xungHo: 'Anh', tenVietTat: 'L.H.T.' });
    assert.deepEqual(anDanhTenKieu1('Nguyễn Thị Minh Anh'), { xungHo: 'Chị', tenVietTat: 'N.T.M.A.' });
    assert.deepEqual(anDanhTenKieu1('Đặng Đức Mạnh'), { xungHo: 'Anh', tenVietTat: 'Đ.Đ.M.' });
    assert.deepEqual(anDanhTenKieu1('Anh Trần Minh 0912345678'), { xungHo: 'Anh', tenVietTat: 'T.M.' });
    assert.deepEqual(anDanhTenKieu1('Chị N.T.H.'), { xungHo: 'Chị', tenVietTat: 'N.T.H.' });
    assert.deepEqual(anDanhTenKieu1('0987654321'), { xungHo: 'Quý khách', tenVietTat: 'K.H.' });
  });

  test('trichTinhThanh chỉ giữ tên tỉnh/thành, loại bỏ hoàn toàn số nhà/ngõ/phường xã', () => {
    assert.equal(trichTinhThanh('Số 12 ngõ 45 Nguyễn Trãi, Thanh Xuân, Hà Nội'), 'Hà Nội');
    assert.equal(trichTinhThanh('Chung cư Vinhomes, Bình Thạnh, TP. Hồ Chí Minh'), 'TP.HCM');
    assert.equal(trichTinhThanh('123 Lê Lợi, Hải Châu, Đà Nẵng'), 'Đà Nẵng');
    assert.equal(trichTinhThanh('Thôn Bình Hà, Đức Thọ, Hà Tĩnh'), 'Hà Tĩnh');
    assert.equal(trichTinhThanh('Số 99 đường bí mật, khu phố 3'), 'Việt Nam');
  });

  test('lamSachGhiChuAnToan chặn tuyệt đối SĐT, email và địa chỉ chi tiết', () => {
    assert.equal(lamSachGhiChuAnToan('Gọi mình số 0912 345 678 trước khi giao'), '');
    assert.equal(lamSachGhiChuAnToan('Gửi hóa đơn về khach@example.com'), '');
    assert.equal(lamSachGhiChuAnToan('Giao vào ngõ 15 số nhà 8 nhé'), '');
    assert.equal(lamSachGhiChuAnToan('Da mềm mịn, đóng hộp rất chỉn chu.'), 'Da mềm mịn, đóng hộp rất chỉn chu.');
  });

  test('anDanhDonHangKieu1 loại đơn hủy/hoàn/chưa duyệt và bảo đảm không lọt PII', () => {
    const dsSp = laySanPham();
    assert.equal(
      anDanhDonHangKieu1({ hoTen: 'Lê Huy Thành', diaChi: 'Hà Nội', sku: 'VD-NM', trangThai: 6 }, dsSp),
      null,
      'đơn đã hủy phải bị loại',
    );
    assert.equal(
      anDanhDonHangKieu1({ hoTen: 'Lê Huy Thành', diaChi: 'Hà Nội', sku: 'VD-NM', trangThai: 'Hoàn hàng' }, dsSp),
      null,
      'đơn hoàn hàng phải bị loại',
    );
    assert.equal(
      anDanhDonHangKieu1({ hoTen: 'Lê Huy Thành', diaChi: 'Hà Nội', sku: 'VD-NM', daDuyet: false }, dsSp),
      null,
      'đơn chưa duyệt phải bị loại',
    );

    const muc = anDanhDonHangKieu1({
      id: 'ORD-991',
      hoTen: 'Lê Huy Thành',
      diaChi: 'Số 18 Ngõ 20 Láng Hạ, Đống Đa, Hà Nội',
      sku: 'VD-NM',
      mau: 'Xanh Navy',
      trangThai: 3,
      thoiGianIso: '2026-12-19T06:00:00.000Z',
      nhanXetDaDuyet: 'Nhận ví rất ưng tay, hộp quà đẹp.',
      daDuyet: true,
    }, dsSp, new Date('2026-12-19T08:00:00.000Z'));

    assert.ok(muc);
    assert.equal(muc.hienThiKhach, 'Anh L.H.T. (Hà Nội)');
    assert.equal(muc.tenVietTat, 'L.H.T.');
    assert.equal(muc.tinhThanh, 'Hà Nội');
    assert.equal(muc.trangThaiNhan, 'Đã nhận hàng');
    assert.equal(muc.sku, 'VD-NM');
    assert.equal(kiemTraKhongLoDanhTinh(muc), true);

    const raw = JSON.stringify(muc);
    assert.doesNotMatch(raw, /Thành|Láng Hạ|Đống Đa|Ngõ 20/);
  });

  test('docDonPancakeTho không bao giờ lấy ghi chú giao hàng thô của khách', () => {
    const tho = docDonPancakeTho({
      id: 12345,
      status: 2,
      bill_full_name: 'Nguyễn Văn Hùng',
      bill_phone_number: '0912345678',
      note: 'Giao giờ hành chính tòa nhà Keangnam gọi 0912345678',
      shipping_address: {
        full_name: 'Nguyễn Văn Hùng',
        phone_number: '0912345678',
        full_address: 'Tòa Keangnam, Nam Từ Liêm, Hà Nội',
      },
      items: [{
        variation_info: { display_id: 'VN-SB|Đen|MAC-DINH', name: 'Ví Ngang Slim Bifold - Da Nappa' },
      }],
    });
    assert.ok(tho);
    assert.equal(tho.nhanXetDaDuyet, '');
    assert.equal(tho.sku, 'VN-SB');
    assert.equal(tho.mau, 'Đen');
  });
});

describe('API GET /api/don-thuc-te (ẩn danh máy chủ + lọc nhãn tuyển chọn)', () => {
  test('lọc đơn Pancake theo PANCAKE_FEED_TAG, loại đơn hủy và ẩn danh Kiểu 1 trước khi cache KV', async () => {
    const kvStore = new Map<string, string>();
    const kv = {
      async get(k: string, type?: 'json') {
        const v = kvStore.get(k);
        if (v == null) return null;
        return type === 'json' ? JSON.parse(v) : v;
      },
      async put(k: string, v: string) {
        kvStore.set(k, v);
      },
    };

    const spJson = laySanPham().map((s) => ({
      sku: s.sku, ten: s.ten, url: s.url, gia: s.giaBan, anh: s.anh, bienThe: s.bienThe,
    }));

    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = String(input);
      if (u.endsWith('/du-lieu-sp.json')) {
        return new Response(JSON.stringify(spJson), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('/orders')) {
        return new Response(JSON.stringify({
          data: [
            {
              id: 501,
              status: 3,
              tags: [{ name: 'TuyenChonWeb' }],
              bill_full_name: 'Phạm Quang Minh',
              bill_phone_number: '0988777666',
              note: 'Số nhà 22 ngõ 5 Cầu Giấy gọi 0988777666',
              shipping_address: { full_name: 'Phạm Quang Minh', full_address: 'Số 22 ngõ 5 Cầu Giấy, Hà Nội' },
              items: [{ variation_info: { display_id: 'VD-SV|Xanh Navy|MAC-DINH', name: 'Ví Đứng Slim Vertical' } }],
              updated_at: '2026-12-19T05:00:00.000Z',
            },
            {
              id: 502,
              status: 3,
              tags: [{ name: 'KhongHienThi' }],
              bill_full_name: 'Hoàng Văn Bình',
              shipping_address: { full_address: 'Quận 1, TP. Hồ Chí Minh' },
              items: [{ variation_info: { display_id: 'VD-NM|Đen|MAC-DINH', name: 'Ví Nguyên Miếng' } }],
            },
            {
              id: 503,
              status: 6,
              tags: [{ name: 'TuyenChonWeb' }],
              bill_full_name: 'Đỗ Tuấn Anh',
              shipping_address: { full_address: 'Đà Nẵng' },
              items: [{ variation_info: { display_id: 'VD-NM|Đen|MAC-DINH', name: 'Ví Nguyên Miếng' } }],
            },
          ],
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    try {
      const res = await getDonThucTe({
        request: new Request('https://l2lvn.com/api/don-thuc-te'),
        env: {
          DON_KV: kv,
          PANCAKE_API_KEY: 'test-key',
          PANCAKE_SHOP_ID: '123',
          PANCAKE_FEED_TAG: 'TuyenChonWeb',
        },
      });
      assert.equal(res.status, 200);
      const bodyText = await res.text();
      const body = JSON.parse(bodyText);
      assert.equal(body.ok, true);
      assert.equal(body.quyTacAnDanh, 'kieu-1');
      assert.equal(body.danhSach.length, 1);
      assert.equal(body.danhSach[0].hienThiKhach, 'Anh P.Q.M. (Hà Nội)');
      assert.equal(body.danhSach[0].sku, 'VD-SV');
      assert.equal(body.danhSach[0].nhanXetDaDuyet, '');

      // Không được có bất kỳ thông tin nhạy cảm nào trong cả response lẫn cache KV
      const tatCaDuLieu = bodyText + (kvStore.get('feed:don_thuc_te_kieu1') ?? '');
      assert.doesNotMatch(tatCaDuLieu, /Phạm Quang Minh|0988777666|Cầu Giấy|Hoàng Văn Bình|Đỗ Tuấn Anh/);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('ẩn danh người Like/Follow Fanpage Kiểu 1, tuyệt đối không có thời gian và trộn 2:1 với đơn Pancake', async () => {
    const fbLike = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Nguyễn Hoàng Anh', hanhDong: 'like' });
    const fbFollow = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Phạm Thị Lan', hanhDong: 'follow' });
    assert.ok(fbLike && fbFollow);
    assert.equal(fbLike.hienThiKhach, 'Anh N.H.A.');
    assert.equal(fbLike.nhanHanhDong, 'Đã thích trang L&L');
    assert.equal(fbFollow.hienThiKhach, 'Chị P.T.L.');
    assert.equal(fbFollow.nhanHanhDong, 'Đã theo dõi trang L&L');
    assert.equal('thoiGianIso' in fbLike, false, 'mục Fanpage không được chứa thoiGianIso');
    assert.equal('thoiGianHienThi' in fbLike, false, 'mục Fanpage không được chứa thoiGianHienThi');
    assert.equal(kiemTraFanpageKhongLoDanhTinh(fbLike), true);
    assert.equal(anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Lê Minh', daDuyet: false }), null);

    // Kiểm tra trộn xen kẽ tỷ lệ 2 đơn : 1 Fanpage
    const dsSp = laySanPham();
    const d1 = anDanhDonHangKieu1({ id: 1, hoTen: 'Lê Huy Thành', diaChi: 'Hà Nội', sku: 'VD-NM' }, dsSp)!;
    const d2 = anDanhDonHangKieu1({ id: 2, hoTen: 'Trần Văn Nam', diaChi: 'Đà Nẵng', sku: 'VD-SV' }, dsSp)!;
    const d3 = anDanhDonHangKieu1({ id: 3, hoTen: 'Đỗ Đức Mạnh', diaChi: 'TP.HCM', sku: 'VN-SB' }, dsSp)!;
    const tron = tronXenKeDonVaFanpage([d1, d2, d3], [fbLike, fbFollow], 10);
    assert.deepEqual(
      tron.map((x) => x.loai),
      ['don-hang', 'don-hang', 'fanpage', 'don-hang', 'fanpage'],
    );

    // Kiểm tra API /api/don-thuc-te gộp Pancake POS + Pancake Pages + Meta Graph count mà không lộ PII hay thời gian Fanpage
    const kvStore = new Map<string, string>();
    const kv = {
      async get(k: string, type?: 'json') {
        const v = kvStore.get(k);
        return v == null ? null : (type === 'json' ? JSON.parse(v) : v);
      },
      async put(k: string, v: string) { kvStore.set(k, v); },
    };
    const spJson = dsSp.map((s) => ({ sku: s.sku, ten: s.ten, url: s.url, gia: s.giaBan, anh: s.anh, bienThe: s.bienThe }));
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = String(input);
      if (u.endsWith('/du-lieu-sp.json')) {
        return new Response(JSON.stringify(spJson), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('pos.pages.fm') && u.includes('/orders')) {
        return new Response(JSON.stringify({
          data: [{
            id: 701, status: 3, bill_full_name: 'Vũ Quang Khải',
            shipping_address: { full_address: 'Quận 3, TP. Hồ Chí Minh' },
            items: [{ variation_info: { display_id: 'VN-SB|Đen|MAC-DINH', name: 'Ví Ngang Slim Bifold' } }],
            updated_at: '2026-12-19T07:00:00.000Z',
          }],
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('pages.fm/api/public_api/v1') && u.includes('/conversations')) {
        return new Response(JSON.stringify({
          conversations: [
            {
              id: 'c1',
              from: { name: 'Ngô Minh Tuấn' },
              tags: [{ text: 'DaTheoDoi' }],
              snippet: 'Inbox riêng tư 0912345678',
              updated_at: '2026-12-19T08:00:00.000Z',
            },
            {
              id: 'c2',
              from: { name: 'Bùi Thị Hằng' },
              tags: [{ text: 'KhongChon' }],
            },
          ],
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('graph.facebook.com')) {
        return new Response(JSON.stringify({ fan_count: 1240, followers_count: 1380 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    }) as typeof fetch;

    try {
      const res = await getDonThucTe({
        request: new Request('https://l2lvn.com/api/don-thuc-te'),
        env: {
          DON_KV: kv,
          PANCAKE_API_KEY: 'k',
          PANCAKE_SHOP_ID: '101',
          PANCAKE_PAGE_ID: 'pg1',
          PANCAKE_PAGE_ACCESS_TOKEN: 'pt',
          PANCAKE_PAGE_TAG: 'DaTheoDoi',
          FB_PAGE_ID: 'fb1',
          FB_PAGE_ACCESS_TOKEN: 'ft',
        },
      });
      assert.equal(res.status, 200);
      const text = await res.text();
      const body = JSON.parse(text);
      assert.deepEqual(body.thongKeFanpage, { soThich: 1240, soTheoDoi: 1380 });
      assert.equal(body.danhSach.length, 1);
      assert.equal(body.danhSachFanpage.length, 1);
      assert.equal(body.danhSachFanpage[0].hienThiKhach, 'Anh N.M.T.');
      assert.equal(body.danhSachFanpage[0].nhanHanhDong, 'Đã theo dõi trang L&L');
      assert.equal('thoiGianIso' in body.danhSachFanpage[0], false);
      assert.equal('thoiGianHienThi' in body.danhSachFanpage[0], false);
      assert.equal(body.feedHopNhat.length, 2);

      const allData = text + (kvStore.get('feed:fb_tuong_tac_kieu1') ?? '');
      assert.doesNotMatch(allData, /Ngô Minh Tuấn|Bùi Thị Hằng|0912345678|Inbox riêng tư|Vũ Quang Khải/);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe('Lookbook & HTML build bố cục 3 cột Desktop + Mobile Phương án A', () => {
  test('taoDanhSachLookbook lấy đúng dữ liệu sản phẩm và giá từ products.csv', () => {
    const lb = taoDanhSachLookbook();
    assert.ok(lb.length >= 4, 'Lookbook cần có ít nhất 4 mẫu từ products.csv');
    for (const item of lb) {
      assert.ok(item.giaBan > 0);
      assert.match(item.giaHienThi, /đ$/);
      assert.ok(item.anh.startsWith('/anh-sp/'));
    }
  });

  test('dist/index.html giữ nguyên section[0]/section[3], có 3 cột Desktop, Mobile Phương án A và không có số liệu ảo', (t) => {
    const homePath = path.join(process.cwd(), 'dist', 'index.html');
    if (!fs.existsSync(homePath)) { t.skip('Chạy npm run build trước.'); return; }
    const html = fs.readFileSync(homePath, 'utf8');

    assert.match(html, /data-shell-3cot/);
    assert.match(html, /data-lookbook-rail/);
    assert.match(html, /data-feed-rail/);
    assert.match(html, /data-mobile-story-bar/);
    assert.match(html, /data-mobile-ticker-wrap/);
    assert.match(html, /data-mobile-carousel/);
    assert.match(html, /id="ll-modal-lookbook"/);
    assert.match(html, /id="ll-sheet-don-thuc-te"/);
    assert.match(html, /data-nut-thu-gon-cot/);

    // Bảo toàn thứ tự trực tiếp <main> > <section> cho bộ chỉnh trực quan giao-dien.json
    const mainMatch = html.match(/<main[^>]*id="noi-dung"[^>]*>([\s\S]*?)<\/main>/);
    assert.ok(mainMatch, 'phải có <main id="noi-dung">');
    const sections = [...mainMatch[1]!.matchAll(/<section\b[^>]*>/g)].map((m) => m[0]);
    assert.ok(sections.length >= 4);
    assert.match(sections[0]!, /bg-than/, 'section[0] phải vẫn là Hero');
    assert.match(sections[1]!, /id="bo-suu-tap"/, 'section[1] phải vẫn là #bo-suu-tap');
    assert.match(sections[3]!, /id="bao-hanh-tron-doi"/, 'section[3] phải vẫn là #bao-hanh-tron-doi');

    // Không bịa số liệu ảo trên giao diện
    assert.doesNotMatch(html, /1,428\+|4\.9\/5|540\+\s*đánh giá|12 khách đang xem/i);
  });
});
