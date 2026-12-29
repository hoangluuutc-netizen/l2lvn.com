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
import { demSoNguoiDaMuaPancake, taoThongKeFeed } from '../lib-server/thong-ke-feed.ts';
import {
  layThongKeFanpageMeta,
  layTuongTacBaiVietMeta,
  layTuongTacPancakePages,
} from '../lib-server/facebook-feed.ts';

function taoDuLieuSpJsonThucTe() {
  // Mô phỏng đúng hình dạng /du-lieu-sp.json lúc build (anh và bienThe[i].anh là string | null, không phải mảng)
  return laySanPham().map((s) => ({
    sku: s.sku,
    ten: s.ten,
    gia: s.giaBan,
    giaGoc: s.giaGoc,
    mau: s.mau,
    tonKho: s.tonKho,
    url: s.url,
    anh: s.anh[0] ?? null,
    bienThe: s.bienThe.map((b) => ({
      mau: b.mau,
      maMau: b.maMau,
      tonKho: b.tonKho,
      anh: b.anh[0] ?? null,
    })),
  }));
}

function kiemTraTepAnhTonTai(duongDanAnh: string) {
  assert.notEqual(duongDanAnh, '/', 'ảnh sản phẩm không bao giờ được là "/"');
  assert.match(duongDanAnh, /^\/anh-sp\/.+\.(webp|jpg|jpeg|png)$/i, `ảnh phải trỏ về /anh-sp/: ${duongDanAnh}`);
  const tepPublic = path.join(process.cwd(), 'public', duongDanAnh.replace(/^\//, ''));
  assert.equal(fs.existsSync(tepPublic), true, `tệp ảnh phải tồn tại trong public: ${tepPublic}`);
}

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

  test('anDanhDonHangKieu1 loại đơn hủy/hoàn/chưa duyệt, không trả thoiGian* và lấy đúng ảnh màu có thật', () => {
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
      thoiGianHienThi: '2 giờ trước',
      nhanXetDaDuyet: 'Nhận ví rất ưng tay, hộp quà đẹp.',
      daDuyet: true,
    }, dsSp);

    assert.ok(muc);
    assert.equal(muc.hienThiKhach, 'Anh L.H.T. (Hà Nội)');
    assert.equal(muc.tenVietTat, 'L.H.T.');
    assert.equal(muc.tinhThanh, 'Hà Nội');
    assert.equal(muc.trangThaiNhan, 'Đã nhận hàng');
    assert.equal(muc.sku, 'VD-NM');
    assert.equal('thoiGianIso' in muc, false, 'không trả thoiGianIso ra ngoài');
    assert.equal('thoiGianHienThi' in muc, false, 'không trả thoiGianHienThi ra ngoài');
    kiemTraTepAnhTonTai(muc.anh);
    assert.equal(kiemTraKhongLoDanhTinh(muc), true);

    // Kể cả khi truyền hình dạng du-lieu-sp.json (anh là string) vẫn không bao giờ ra "/"
    const mucTuString = anDanhDonHangKieu1(
      { id: 'ORD-992', hoTen: 'Trần Văn Nam', diaChi: 'Đà Nẵng', sku: 'VD-NM', mau: 'Nâu bò', trangThai: 2 },
      taoDuLieuSpJsonThucTe(),
    );
    assert.ok(mucTuString);
    kiemTraTepAnhTonTai(mucTuString.anh);

    // Thiếu màu hoặc màu không khớp -> fallback ảnh đầu của sản phẩm
    const mucFallback = anDanhDonHangKieu1(
      { id: 'ORD-993', hoTen: 'Đỗ Đức Mạnh', diaChi: 'TP.HCM', sku: 'VD-NM', mau: 'Màu lạ', trangThai: 1 },
      taoDuLieuSpJsonThucTe(),
    );
    assert.ok(mucFallback);
    kiemTraTepAnhTonTai(mucFallback.anh);

    const raw = JSON.stringify(muc);
    assert.doesNotMatch(raw, /Thành|Láng Hạ|Đống Đa|Ngõ 20|thoiGian/);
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

  test('docDonPancakeTho ánh xạ mã sàn TL-KV-XT / TL-KD-DE (hoa/thường) sang TL-KTD và bỏ qua mã lạ XD-CN-KC-NA', () => {
    const dsSp = taoDuLieuSpJsonThucTe();
    const donKv = docDonPancakeTho({
      id: 8801,
      status: 3,
      bill_full_name: 'Trần Minh Quân',
      shipping_address: { full_address: 'Cầu Giấy, Hà Nội' },
      items: [{ variation_info: { display_id: '  tl-kv-xt ', name: 'Thắt lưng nam khóa tự động' } }],
    });
    assert.ok(donKv);
    assert.equal(donKv.sku, 'TL-KTD');
    assert.equal(donKv.mau, 'Khóa vàng dây xanh thẫm');
    const mucKv = anDanhDonHangKieu1(donKv, dsSp);
    assert.ok(mucKv);
    assert.equal(mucKv.sku, 'TL-KTD');
    assert.equal(mucKv.mau, 'Khóa vàng dây xanh thẫm');
    assert.equal(mucKv.urlSanPham, '/san-pham/tl-ktd');
    assert.match(mucKv.anh, /tl-ktd-khoa-vang-day-xanh-tham-1\.webp$/);

    const donKd = docDonPancakeTho({
      id: 8802,
      status: 2,
      bill_full_name: 'Lê Hoàng Nam',
      shipping_address: { full_address: 'Hải Châu, Đà Nẵng' },
      items: [{ variation_info: { custom_id: 'TL-KD-DE', name: 'Thắt lưng nam đen' } }],
    });
    assert.ok(donKd);
    assert.equal(donKd.sku, 'TL-KTD');
    assert.equal(donKd.mau, 'Khóa đen dây đen');
    const mucKd = anDanhDonHangKieu1(donKd, dsSp);
    assert.ok(mucKd);
    assert.match(mucKd.anh, /tl-ktd-khoa-den-day-den-1\.webp$/);

    const donLa = docDonPancakeTho({
      id: 8803,
      status: 3,
      bill_full_name: 'Phạm Văn An',
      shipping_address: { full_address: 'Quận 1, TP. Hồ Chí Minh' },
      items: [{ variation_info: { display_id: 'XD-CN-KC-NA', name: 'Túi xe đạp chống nước' } }],
    });
    assert.equal(donLa, null);
  });

  test('tronXenKeDonVaFanpage trộn 2:1 và luân phiên hành động like -> comment -> share -> follow', () => {
    const dsSp = laySanPham();
    const dons = [
      anDanhDonHangKieu1({ id: 1, hoTen: 'Lê Huy Thành', diaChi: 'Hà Nội', sku: 'VD-NM' }, dsSp)!,
      anDanhDonHangKieu1({ id: 2, hoTen: 'Trần Văn Nam', diaChi: 'Đà Nẵng', sku: 'VD-SV' }, dsSp)!,
      anDanhDonHangKieu1({ id: 3, hoTen: 'Đỗ Đức Mạnh', diaChi: 'TP.HCM', sku: 'VN-SB' }, dsSp)!,
      anDanhDonHangKieu1({ id: 4, hoTen: 'Bùi Quốc Bảo', diaChi: 'Hải Phòng', sku: 'VD-NM' }, dsSp)!,
      anDanhDonHangKieu1({ id: 5, hoTen: 'Ngô Minh Quân', diaChi: 'Cần Thơ', sku: 'VD-SV' }, dsSp)!,
      anDanhDonHangKieu1({ id: 6, hoTen: 'Phạm Thị Mai', diaChi: 'Huế', sku: 'VNU.D01' }, dsSp)!,
    ];

    const fbLike1 = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Nguyễn Hoàng Anh', hanhDong: 'like' })!;
    const fbLike2 = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Vũ Minh Đức', hanhDong: 'like' })!;
    const fbCmt = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Trần Thị Hoa', hanhDong: 'comment' })!;
    const fbShare = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Lê Quang Hải', hanhDong: 'share' })!;
    const fbFollow = anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Phạm Thị Lan', hanhDong: 'follow' })!;

    assert.equal(fbLike1.nhanHanhDong, 'đã thích bài viết của L&L');
    assert.equal(fbCmt.nhanHanhDong, 'đã bình luận trên Fanpage');
    assert.equal(fbShare.nhanHanhDong, 'đã chia sẻ bài viết');
    assert.equal(fbFollow.nhanHanhDong, 'đã theo dõi Fanpage');

    const tron = tronXenKeDonVaFanpage(dons, [fbLike1, fbLike2, fbCmt, fbShare, fbFollow], 15);
    assert.deepEqual(
      tron.map((x) => (x.loai === 'fanpage' ? `fb:${x.hanhDong}` : 'don')),
      ['don', 'don', 'fb:like', 'don', 'don', 'fb:comment', 'don', 'don', 'fb:share', 'fb:follow', 'fb:like'],
    );

    // Không có dữ liệu Facebook thì chỉ trả đơn, tuyệt đối không chèn mục giả
    const chiDon = tronXenKeDonVaFanpage(dons.slice(0, 3), [], 10);
    assert.equal(chiDon.every((x) => x.loai === 'don-hang'), true);
    assert.equal(chiDon.length, 3);
  });
});

describe('Thống kê số người đã mua & API GET /api/don-thuc-te', () => {
  test('demSoNguoiDaMuaPancake gộp trùng theo SĐT, loại đơn hủy/hoàn 4-7 & 15 và không lộ SĐT', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response(JSON.stringify({
      data: [
        { id: 1, status: 3, bill_phone_number: '0912 345 678' },
        { id: 2, status: 2, bill_phone_number: '+84912345678' }, // trùng khách 1
        { id: 3, status: 1, shipping_address: { phone_number: '0988111222' } }, // khách 2
        { id: 4, status: 6, bill_phone_number: '0900000001' }, // hủy -> loại
        { id: 5, status: 4, bill_phone_number: '0900000002' }, // loại
        { id: 6, status: 5, bill_phone_number: '0900000003' }, // loại
        { id: 7, status: 7, bill_phone_number: '0900000004' }, // hoàn -> loại
        { id: 8, status: 15, bill_phone_number: '0900000005' }, // loại
      ],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })) as typeof fetch;

    try {
      const kq = await demSoNguoiDaMuaPancake({ PANCAKE_API_KEY: 'k', PANCAKE_SHOP_ID: '123' });
      assert.deepEqual(kq, { ok: true, soNguoiDaMua: 2 });
      assert.deepEqual(
        taoThongKeFeed({ daMua: 2, thich: 100, binhLuan: 15, chiaSe: 5 }),
        { tong: 122, daMua: 2, thich: 100, binhLuan: 15, chiaSe: 5 },
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('API /api/don-thuc-te với hình dạng du-lieu-sp.json thực tế: ảnh hợp lệ (khác "/"), không thoiGian*, không có FB thì không mục fanpage', async () => {
    const kvStore = new Map<string, string>();
    const kv = {
      async get(k: string, type?: 'json') {
        const v = kvStore.get(k);
        return v == null ? null : (type === 'json' ? JSON.parse(v) : v);
      },
      async put(k: string, v: string) { kvStore.set(k, v); },
    };

    const spJson = taoDuLieuSpJsonThucTe();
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
              bill_phone_number: '0977111222',
              shipping_address: { full_address: 'Quận 1, TP. Hồ Chí Minh' },
              items: [{ variation_info: { display_id: 'VD-NM|Đen|MAC-DINH', name: 'Ví Nguyên Miếng' } }],
            },
            {
              id: 503,
              status: 6,
              tags: [{ name: 'TuyenChonWeb' }],
              bill_full_name: 'Đỗ Tuấn Anh',
              bill_phone_number: '0966111222',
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
      assert.equal(body.danhSach.length, 1);
      assert.equal(body.danhSach[0].hienThiKhach, 'Anh P.Q.M. (Hà Nội)');
      assert.equal(body.danhSach[0].sku, 'VD-SV');
      kiemTraTepAnhTonTai(body.danhSach[0].anh);

      // Không có trường thoiGian* nào trong JSON trả ra
      assert.doesNotMatch(bodyText, /"thoiGian/);

      // Không có token Facebook -> không có mục fanpage giả
      assert.deepEqual(body.danhSachFanpage, []);
      assert.equal(body.feedHopNhat.every((x: any) => x.loai === 'don-hang'), true);

      // Bộ đếm tổng: 2 khách hợp lệ trên Pancake (id 501 và 502; 503 bị hủy), 0 FB
      assert.deepEqual(body.thongKe, { tong: 2, daMua: 2, thich: 0, binhLuan: 0, chiaSe: 0 });

      // Không lộ PII trong cả response lẫn KV
      const tatCaDuLieu = bodyText + [...kvStore.values()].join(' ');
      assert.doesNotMatch(tatCaDuLieu, /Phạm Quang Minh|0988777666|0977111222|Cầu Giấy|Hoàng Văn Bình|Đỗ Tuấn Anh/);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('API /api/don-thuc-te gộp Meta Graph (like/comment/shares) + Pancake Pages (comment/share), bỏ chính Fanpage, tính đúng tổng 4 thành phần', async () => {
    const kvStore = new Map<string, string>();
    const kv = {
      async get(k: string, type?: 'json') {
        const v = kvStore.get(k);
        return v == null ? null : (type === 'json' ? JSON.parse(v) : v);
      },
      async put(k: string, v: string) { kvStore.set(k, v); },
    };
    const spJson = taoDuLieuSpJsonThucTe();
    const origFetch = globalThis.fetch;

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = String(input);
      if (u.endsWith('/du-lieu-sp.json')) {
        return new Response(JSON.stringify(spJson), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('pos.pages.fm') && u.includes('/orders')) {
        return new Response(JSON.stringify({
          data: [
            {
              id: 701,
              status: 3,
              bill_full_name: 'Vũ Quang Khải',
              bill_phone_number: '0911222333',
              shipping_address: { full_address: 'Quận 3, TP. Hồ Chí Minh' },
              items: [{ variation_info: { display_id: 'VN-SB|Đen|MAC-DINH', name: 'Ví Ngang Slim Bifold' } }],
            },
            {
              id: 702,
              status: 2,
              bill_full_name: 'Nguyễn Thị Thu',
              bill_phone_number: '0911222444',
              shipping_address: { full_address: 'Hai Bà Trưng, Hà Nội' },
              items: [{ variation_info: { display_id: 'VD-NM|Nâu bò|MAC-DINH', name: 'Ví Nguyên Miếng' } }],
            },
          ],
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('graph.facebook.com') && u.includes('/posts')) {
        return new Response(JSON.stringify({
          data: [
            {
              id: 'post1',
              reactions: {
                summary: { total_count: 15 },
                data: [
                  { id: 'fb1', name: 'L&L Luxury and Lifestyle' }, // chính Fanpage -> bỏ
                  { id: 'u1', name: 'Nguyễn Hoàng Anh' },
                ],
              },
              comments: {
                summary: { total_count: 6 },
                data: [
                  { id: 'c0', from: { id: 'fb1', name: 'L&L Luxury and Lifestyle' }, message: 'Cảm ơn anh chị' }, // chính Fanpage -> bỏ
                  { id: 'c1', from: { id: 'u2', name: 'Trần Thị Lan' }, message: 'Inbox giá ví số 0912345678' },
                ],
              },
              shares: { count: 4 },
            },
          ],
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('graph.facebook.com')) {
        return new Response(JSON.stringify({
          id: 'fb1',
          name: 'L&L Luxury and Lifestyle',
          fan_count: 1200,
          followers_count: 1380,
        }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (u.includes('pages.fm/api/public_api/v1') && u.includes('/conversations')) {
        return new Response(JSON.stringify({
          conversations: [
            {
              id: 'cv1',
              type: 'COMMENT',
              from: { id: 'u3', name: 'Ngô Minh Tuấn' },
              tags: [],
              snippet: 'Bình luận riêng 0987654321',
            },
            {
              id: 'cv2',
              type: 'INBOX',
              from: { id: 'u4', name: 'Lê Thị Hương' },
              tags: [{ text: 'Share' }],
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
          PANCAKE_API_KEY: 'k',
          PANCAKE_SHOP_ID: '101',
          PANCAKE_PAGE_ID: 'pg1',
          PANCAKE_PAGE_ACCESS_TOKEN: 'pt',
          FB_PAGE_ID: 'fb1',
          FB_PAGE_ACCESS_TOKEN: 'ft',
        },
      });
      assert.equal(res.status, 200);
      const text = await res.text();
      const body = JSON.parse(text);

      // Kiểm ảnh của cả 2 đơn
      for (const don of body.danhSach) kiemTraTepAnhTonTai(don.anh);

      // Kiểm bộ đếm tổng = daMua (2) + thich (1200 + 15 = 1215) + binhLuan (6) + chiaSe (4) = 1227
      assert.deepEqual(body.thongKe, {
        tong: 1227,
        daMua: 2,
        thich: 1215,
        binhLuan: 6,
        chiaSe: 4,
      });

      // Kiểm danh sách tương tác FB có đủ like, comment, share (đã bỏ chính Fanpage)
      const hanhDongs = new Set(body.danhSachFanpage.map((x: any) => x.hanhDong));
      assert.equal(hanhDongs.has('like'), true);
      assert.equal(hanhDongs.has('comment'), true);
      assert.equal(hanhDongs.has('share'), true);

      // Kiểm không có thoiGian* và không lộ họ tên đầy đủ / nội dung bình luận / SĐT / link
      assert.doesNotMatch(text, /"thoiGian/);
      const allData = text + [...kvStore.values()].join(' ');
      assert.doesNotMatch(
        allData,
        /Nguyễn Hoàng Anh|Trần Thị Lan|Ngô Minh Tuấn|Lê Thị Hương|Vũ Quang Khải|Nguyễn Thị Thu|0912345678|0987654321|Inbox giá ví|Bình luận riêng|facebook\.com/i,
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('Vòng 2: Pancake Pages không tạo tương tác giả cho INBOX không thẻ; chỉ tạo khi có bằng chứng', async () => {
    const origFetch = globalThis.fetch;
    let sawSignal = false;
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.signal) sawSignal = true;
      return new Response(JSON.stringify({
        conversations: [
          { id: 'c1', type: 'INBOX', from: { id: 'u1', name: 'Nguyễn Văn An' }, tags: [] },
          { id: 'c2', type: 'INBOX', from: { id: 'u2', name: 'Trần Thị Bình' }, tags: [{ text: 'Khách hỏi giá' }] },
          { id: 'c3', type: 'COMMENT', from: { id: 'u3', name: 'Lê Minh Quân' }, tags: [] },
          { id: 'c4', type: 'INBOX', from: { id: 'u4', name: 'Phạm Thị Hoa' }, tags: [{ text: 'Thích bài viết' }] },
          { id: 'c5', type: 'INBOX', from: { id: 'u5', name: 'Đỗ Quốc Dũng' }, tags: [{ text: 'Chia sẻ' }] },
          { id: 'c6', type: 'INBOX', from: { id: 'u6', name: 'Vũ Thị Mai' }, tags: [{ text: 'Theo dõi' }] },
        ],
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;

    try {
      const kq = await layTuongTacPancakePages({
        PANCAKE_PAGE_ID: 'pg1',
        PANCAKE_PAGE_ACCESS_TOKEN: 'secret-page-token',
      });
      assert.equal(sawSignal, true, 'fetch Pancake Pages phải có AbortSignal timeout');
      assert.equal(kq.ok, true);
      if (kq.ok) {
        assert.equal(kq.danhSach.length, 4, '2 hội thoại INBOX không thẻ hợp lệ phải bị bỏ qua');
        assert.deepEqual(
          kq.danhSach.map((x) => x.hanhDong),
          ['comment', 'like', 'share', 'follow'],
        );
      }
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('Vòng 2: Meta Graph gửi token bằng header Authorization Bearer, không lộ access_token trên URL và có timeout signal', async () => {
    const origFetch = globalThis.fetch;
    const calls: Array<{ url: string; auth: string | null; hasSignal: boolean }> = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const u = String(input);
      const headers = new Headers(init?.headers);
      calls.push({ url: u, auth: headers.get('Authorization'), hasSignal: Boolean(init?.signal) });
      if (u.includes('/posts')) {
        return new Response(JSON.stringify({ data: [] }), { status: 200 });
      }
      return new Response(JSON.stringify({ id: 'fb1', name: 'L&L', fan_count: 100, followers_count: 120 }), { status: 200 });
    }) as typeof fetch;

    try {
      const tk = await layThongKeFanpageMeta({ FB_PAGE_ID: 'fb1', FB_PAGE_ACCESS_TOKEN: 'meta-secret-123' });
      const bv = await layTuongTacBaiVietMeta({ FB_PAGE_ID: 'fb1', FB_PAGE_ACCESS_TOKEN: 'meta-secret-123' });
      assert.equal(tk.ok, true);
      assert.equal(bv.ok, true);
      assert.equal(calls.length, 2);
      for (const c of calls) {
        assert.doesNotMatch(c.url, /access_token=/, 'không truyền access_token trong URL Meta Graph');
        assert.equal(c.auth, 'Bearer meta-secret-123');
        assert.equal(c.hasSignal, true, 'fetch Meta Graph phải có AbortSignal timeout');
      }
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('Vòng 2: demSoNguoiDaMuaPancake trả ok:false khi trang 2 lỗi hoặc chạm giới hạn trang mà còn dữ liệu', async () => {
    const origFetch = globalThis.fetch;
    const taoTrangDay = (batDau: number) =>
      Array.from({ length: 100 }, (_, i) => ({
        id: batDau + i,
        status: 3,
        bill_phone_number: `09${String(10000000 + batDau + i).slice(-8)}`,
      }));

    // Trường hợp 1: trang 2 lỗi 500
    let pageCalls = 0;
    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      assert.ok(init?.signal, 'fetch Pancake POS đếm phải có AbortSignal timeout');
      pageCalls += 1;
      if (pageCalls === 1) {
        return new Response(JSON.stringify({ data: taoTrangDay(0) }), { status: 200 });
      }
      return new Response('err', { status: 500 });
    }) as typeof fetch;

    try {
      const kqLoiTrang2 = await demSoNguoiDaMuaPancake({ PANCAKE_API_KEY: 'k', PANCAKE_SHOP_ID: '1' }, 5);
      assert.deepEqual(kqLoiTrang2, { ok: false });

      // Trường hợp 2: chạm giới hạn trang (2 trang đều đủ 100 bản ghi, không có total_pages báo hết)
      globalThis.fetch = (async () => new Response(JSON.stringify({ data: taoTrangDay(0) }), { status: 200 })) as typeof fetch;
      const kqChamGioiHan = await demSoNguoiDaMuaPancake({ PANCAKE_API_KEY: 'k', PANCAKE_SHOP_ID: '1' }, 2);
      assert.deepEqual(kqChamGioiHan, { ok: false });

      // Trường hợp 3: chạm giới hạn nhưng total_pages khớp -> ok:true
      globalThis.fetch = (async () => new Response(JSON.stringify({ data: taoTrangDay(0), total_pages: 2 }), { status: 200 })) as typeof fetch;
      const kqDuTrang = await demSoNguoiDaMuaPancake({ PANCAKE_API_KEY: 'k', PANCAKE_SHOP_ID: '1' }, 2);
      assert.equal(kqDuTrang.ok, true);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test('Vòng 2: Cache Facebook và bộ đếm người mua giữ nguyên luc/cache cũ khi upstream lỗi hoặc timeout', async () => {
    const lucCu = Date.now() - 2_000_000; // đã hết hạn TTL
    const kvStore = new Map<string, string>();
    kvStore.set('feed:fb_tuong_tac_k1_v2', JSON.stringify({
      luc: lucCu,
      danhSach: [anDanhNguoiTheoDoiFbKieu1({ hoTen: 'Nguyễn Hoàng Anh', hanhDong: 'like' })],
    }));
    kvStore.set('feed:fb_thong_ke_v2', JSON.stringify({
      luc: lucCu,
      thongKe: { soThich: 500, soTheoDoi: 520 },
      thongKeBaiViet: { soReactionBaiViet: 20, soBinhLuan: 10, soChiaSe: 5 },
    }));
    kvStore.set('feed:tong_nguoi_mua_v1', JSON.stringify({
      luc: lucCu,
      soNguoiDaMua: 88,
    }));

    let kvPutCalls: string[] = [];
    const kv = {
      async get(k: string, type?: 'json') {
        const v = kvStore.get(k);
        return v == null ? null : (type === 'json' ? JSON.parse(v) : v);
      },
      async put(k: string, v: string) {
        kvPutCalls.push(k);
        kvStore.set(k, v);
      },
    };

    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const u = String(input);
      if (u.endsWith('/du-lieu-sp.json')) {
        return new Response(JSON.stringify(taoDuLieuSpJsonThucTe()), { status: 200 });
      }
      // Giả lập timeout cho mọi upstream (Graph, Pancake Pages, Pancake POS)
      throw new DOMException('Timed out', 'TimeoutError');
    }) as typeof fetch;

    try {
      const res = await getDonThucTe({
        request: new Request('https://l2lvn.com/api/don-thuc-te'),
        env: {
          DON_KV: kv,
          PANCAKE_API_KEY: 'k',
          PANCAKE_SHOP_ID: '101',
          FB_PAGE_ID: 'fb1',
          FB_PAGE_ACCESS_TOKEN: 'ft',
          PANCAKE_PAGE_ID: 'pg1',
          PANCAKE_PAGE_ACCESS_TOKEN: 'pt',
        },
      });
      assert.equal(res.status, 200);
      const body = await res.json() as any;

      // Fallback dùng cache cũ: daMua=88, thich=500+20=520, binhLuan=10, chiaSe=5 -> tong=623
      assert.deepEqual(body.thongKe, { tong: 623, daMua: 88, thich: 520, binhLuan: 10, chiaSe: 5 });
      assert.equal(body.danhSachFanpage.length, 1);

      // Không được ghi đè KV khi upstream thất bại -> luc cũ giữ nguyên
      assert.equal(kvPutCalls.includes('feed:fb_tuong_tac_k1_v2'), false);
      assert.equal(kvPutCalls.includes('feed:fb_thong_ke_v2'), false);
      assert.equal(kvPutCalls.includes('feed:tong_nguoi_mua_v1'), false);
      assert.equal(JSON.parse(kvStore.get('feed:fb_tuong_tac_k1_v2')!).luc, lucCu);
      assert.equal(JSON.parse(kvStore.get('feed:fb_thong_ke_v2')!).luc, lucCu);
      assert.equal(JSON.parse(kvStore.get('feed:tong_nguoi_mua_v1')!).luc, lucCu);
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

  test('dist/index.html giữ nguyên section[0]/section[3], có thanh chạy liên tục và không có số liệu ảo / "đang hoạt động"', (t) => {
    const homePath = path.join(process.cwd(), 'dist', 'index.html');
    if (!fs.existsSync(homePath)) { t.skip('Chạy npm run build trước.'); return; }
    const html = fs.readFileSync(homePath, 'utf8');

    assert.match(html, /data-shell-3cot/);
    assert.match(html, /data-lookbook-rail/);
    assert.match(html, /data-feed-rail/);
    assert.match(html, /data-feed-track/);
    assert.match(html, /data-ticker-track/);
    assert.match(html, /data-mobile-story-bar/);
    assert.match(html, /data-mobile-ticker-wrap/);
    // LL-M29: bỏ dải Lookbook carousel lặp lại trên điện thoại (chỉ giữ hàng ảnh tròn đầu trang)
    assert.doesNotMatch(html, /data-mobile-carousel/);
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

    // Không bịa số liệu ảo và không dùng chữ "đang hoạt động"
    assert.doesNotMatch(html, /1,428\+|4\.9\/5|540\+\s*đánh giá|12 khách đang xem|đang hoạt động/i);

    // Vòng 2: Số đếm SSR trung tính ("—" + "Đang cập nhật"), không dùng số mục feed làm số đếm
    // 21/12/2026: bỏ bộ đếm số, thay bằng đồ thị tượng trưng (trang trí, aria-hidden, không con số)
    assert.doesNotMatch(html, /data-feed-dem/);
    assert.match(html, /data-feed-do-thi[\s\S]{0,200}<svg[^>]*class="ll-do-thi[^"]*"[^>]*aria-hidden="true"/);

    // Vòng 2: Marquee có bản sao aria-hidden="true" và inert; CSS có reduced-motion và hover/focus dừng
    assert.match(html, /ll-ticker-ban-sao[^>]*aria-hidden="true"[^>]*inert/);
    const css = fs.readFileSync(path.join(process.cwd(), 'src', 'styles', 'global.css'), 'utf8');
    assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.ll-feed-track[\s\S]*?animation:\s*none/);
    assert.match(css, /\[data-feed-rail\]:hover\s+\.ll-feed-track[\s\S]*?\[data-feed-rail\]:focus-within\s+\.ll-feed-track[\s\S]*?animation-play-state:\s*paused/);
    assert.match(css, /\[data-mo-sheet-don\]:hover\s+\.ll-ticker-track[\s\S]*?animation-play-state:\s*paused/);
  });
});
