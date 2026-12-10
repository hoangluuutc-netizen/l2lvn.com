// Danh sách sản phẩm rút gọn cho giỏ hàng / đặt hàng (sinh lúc build từ products.csv).
import type { APIRoute } from 'astro';
import { laySanPham } from '../lib/san-pham';

export const GET: APIRoute = () => {
  const ds = laySanPham().map((s) => ({
    sku: s.sku, ten: s.ten, gia: s.giaBan, giaGoc: s.giaGoc, mau: s.mau, tonKho: s.tonKho, url: s.url,
    anh: s.anh[0] ?? null, hinh: s.danhMuc.hinh, size: s.size, khacTen: s.khacTen, danhMuc: s.danhMuc.ten, danhMucSlug: s.danhMuc.slug,
    bienThe: s.bienThe.map((b) => ({ mau: b.mau, maMau: b.maMau, tonKho: b.tonKho, anh: b.anh[0] ?? null })),
  }));
  return new Response(JSON.stringify(ds), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
