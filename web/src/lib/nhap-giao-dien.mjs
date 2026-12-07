/** Quyết định thuần túy về việc có thể tự nạp nháp giao diện hay cần người dùng chọn. */
export function danhGiaNhapGiaoDien(nhap, dauVetBanGoc) {
  if (!nhap || typeof nhap !== 'object' || Array.isArray(nhap)) return { trangThai: 'khong-co-nhap' };
  const coDauVet = typeof nhap.__llDauVetBanGoc === 'string';
  return {
    trangThai: coDauVet && nhap.__llDauVetBanGoc === dauVetBanGoc ? 'trung-khop' : 'lech-ban-goc',
    state: Object.fromEntries(Object.entries(nhap).filter(([k]) => k !== '__llDauVetBanGoc')),
  };
}

export function taoNhapGiaoDien(state, dauVetBanGoc) {
  return { ...state, __llDauVetBanGoc: dauVetBanGoc };
}

