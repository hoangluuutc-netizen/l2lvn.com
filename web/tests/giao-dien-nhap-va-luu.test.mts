import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { danhGiaNhapGiaoDien, taoNhapGiaoDien } from '../src/lib/nhap-giao-dien.mjs';
import { cauHinhGiaoDienHopLe, kiemTraNguonLuuGiaoDien } from '../src/lib/kiem-tra-luu-giao-dien.mjs';

describe('nháp giao diện', () => {
  test('chỉ tự nạp nháp có dấu vết trùng bản gốc hiện tại', () => {
    const nhap = taoNhapGiaoDien({ mau: { vangDong: '#123456' } }, 'goc-a');
    assert.equal(danhGiaNhapGiaoDien(nhap, 'goc-a').trangThai, 'trung-khop');
    assert.equal(danhGiaNhapGiaoDien(nhap, 'goc-b').trangThai, 'lech-ban-goc');
  });

  test('nháp kiểu cũ thiếu dấu vết cần người dùng chọn và không làm mất nội dung', () => {
    const nhapCu = { mau: { vangDong: '#123456' } };
    const ketQua = danhGiaNhapGiaoDien(nhapCu, 'goc-a');
    assert.equal(ketQua.trangThai, 'lech-ban-goc');
    assert.deepEqual(ketQua.state, nhapCu);
  });
});

describe('cổng lưu giao diện', () => {
  const cauHinh = {
    mau: Object.fromEntries(['nenToi', 'nenPhuToi', 'nenThanhTren', 'vangDong', 'vangDongDam', 'nenKem', 'chuTrenNenSang'].map((k) => [k, '#151412'])),
    kichThuoc: Object.fromEntries(['coLogoPx', 'coPhuLogoPx', 'gianPhuLogoEm', 'coHeroPx', 'coTieuDeMucPx', 'coChuThanPx', 'boGocPx'].map((k) => [k, 10])),
    hienThi: Object.fromEntries(['bannerNoel', 'thiepNoel', 'khoiBaoHanh', 'khoiKhacChu', 'khoiQuaTangDoanhNghiep'].map((k) => [k, true])),
    noiDung: Object.fromEntries(['thongBaoVe1', 'thongBaoVe2', 'tieuDeHero1', 'tieuDeHero2', 'moTaHero', 'sloganTruongTon', 'noelTieuDe', 'noelMoTa', 'noelQuaTang'].map((k) => [k, 'nội dung'])),
    vanBanTuyChinh: {},
    kieuTuyChinh: {},
  };

  test('chỉ chấp nhận loopback, Origin trùng Host và JSON', () => {
    assert.deepEqual(kiemTraNguonLuuGiaoDien({ host: 'localhost:4321', origin: 'http://localhost:4321', contentType: 'application/json' }), { ok: true, status: 200 });
    assert.equal(kiemTraNguonLuuGiaoDien({ host: 'example.com', origin: 'https://example.com', contentType: 'application/json' }).status, 403);
    assert.equal(kiemTraNguonLuuGiaoDien({ host: '127.0.0.1:4321', origin: 'http://127.0.0.1:9999', contentType: 'application/json' }).status, 403);
    assert.equal(kiemTraNguonLuuGiaoDien({ host: '[::1]:4321', origin: 'http://[::1]:4321', contentType: 'text/plain' }).status, 415);
  });

  test('kiểm tra đủ nhóm và trường bắt buộc', () => {
    assert.equal(cauHinhGiaoDienHopLe(cauHinh), true);
    assert.equal(cauHinhGiaoDienHopLe({ ...cauHinh, kichThuoc: { coLogoPx: 'lớn' } }), false);
    assert.equal(cauHinhGiaoDienHopLe({ ...cauHinh, hienThi: { ...cauHinh.hienThi, bannerNoel: 'true' } }), false);
  });
});
