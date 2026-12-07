const laDoiTuong = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

export function kiemTraNguonLuuGiaoDien({ host, origin, contentType }) {
  const hostHopLe = typeof host === 'string' && /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(host);
  if (!hostHopLe) return { ok: false, status: 403 };
  try {
    const url = new URL(origin);
    if (url.host.toLowerCase() !== host.toLowerCase() || !['http:', 'https:'].includes(url.protocol)) {
      return { ok: false, status: 403 };
    }
  } catch {
    return { ok: false, status: 403 };
  }
  if (typeof contentType !== 'string' || !/^application\/json(?:\s*;|\s*$)/i.test(contentType)) {
    return { ok: false, status: 415 };
  }
  return { ok: true, status: 200 };
}

export function cauHinhGiaoDienHopLe(data) {
  if (!laDoiTuong(data)) return false;
  const nhomTruong = {
    mau: ['nenToi', 'nenPhuToi', 'nenThanhTren', 'vangDong', 'vangDongDam', 'nenKem', 'chuTrenNenSang'],
    kichThuoc: ['coLogoPx', 'coPhuLogoPx', 'gianPhuLogoEm', 'coHeroPx', 'coTieuDeMucPx', 'coChuThanPx', 'boGocPx'],
    hienThi: ['bannerNoel', 'thiepNoel', 'khoiBaoHanh', 'khoiKhacChu', 'khoiQuaTangDoanhNghiep'],
    noiDung: ['thongBaoVe1', 'thongBaoVe2', 'tieuDeHero1', 'tieuDeHero2', 'moTaHero', 'sloganTruongTon', 'noelTieuDe', 'noelMoTa', 'noelQuaTang'],
  };
  for (const [nhom, truong] of Object.entries(nhomTruong)) {
    if (!laDoiTuong(data[nhom])) return false;
    for (const khoa of truong) {
      const value = data[nhom][khoa];
      if (nhom === 'hienThi' ? typeof value !== 'boolean' : nhom === 'kichThuoc' ? typeof value !== 'number' || !Number.isFinite(value) : typeof value !== 'string') return false;
    }
  }
  return ['vanBanTuyChinh', 'kieuTuyChinh'].every((key) => data[key] === undefined || laDoiTuong(data[key]));
}
