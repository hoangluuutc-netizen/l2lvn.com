// Feed sản phẩm chuẩn RSS 2.0 (Meta Catalog / Google Merchant), sinh lúc build từ products/products.csv.
import type { APIRoute } from 'astro';
import { laySanPham } from '../lib/san-pham';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('https://2dragon.pages.dev');
  const ds = laySanPham();

  const items = ds
    .map((s) => {
      const link = new URL(s.url, base).href;
      const anh = new URL(s.anh[0] ?? '/og-mac-dinh.png', base).href;
      const coGiam = s.giaGoc !== null && s.giaGoc > s.giaBan;
      const giaXml = coGiam
        ? `<g:price>${s.giaGoc} VND</g:price>\n      <g:sale_price>${s.giaBan} VND</g:sale_price>`
        : `<g:price>${s.giaBan} VND</g:price>`;

      return `    <item>
      <g:id>${esc(s.sku)}</g:id>
      <g:title>${esc(s.ten)}</g:title>
      <g:description>${esc(s.moTaNgan || s.ten)}</g:description>
      <g:link>${esc(link)}</g:link>
      <g:image_link>${esc(anh)}</g:image_link>
      <g:availability>${s.tonKho > 0 ? 'in stock' : 'out of stock'}</g:availability>
      ${giaXml}
      <g:brand>L&L LUXURY AND LIFESTYLE</g:brand>
      <g:condition>new</g:condition>
      <g:product_type>${esc(s.danhMuc.ten)}</g:product_type>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>L&L LUXURY AND LIFESTYLE — Vali, cặp da và đồ dùng trẻ em</title>
    <link>${esc(base.href)}</link>
    <description>Danh mục sản phẩm chính thức từ L&L LUXURY AND LIFESTYLE</description>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
