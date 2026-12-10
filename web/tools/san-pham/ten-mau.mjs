export function tenMauThuong(ten) {
  return String(ten ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, (x) => x === 'Đ' ? 'D' : 'd').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
export function slugSku(sku) { return String(sku ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
