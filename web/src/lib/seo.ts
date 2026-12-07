/** Giới hạn an toàn cho mô tả tìm kiếm chưa được biên tập, tối đa 160 ký tự. */
export function moTaSeoNgon(value: string, gioiHan = 160): string {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= gioiHan) return text;
  const phan = text.slice(0, Math.max(0, gioiHan));
  const ranhGioi = phan.lastIndexOf(' ');
  return phan.slice(0, ranhGioi > 0 ? ranhGioi : phan.length).trimEnd();
}
