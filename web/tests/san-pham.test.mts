import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { laySanPham, giaVN, DANH_MUC, khoangGiaCua } from '../src/lib/san-pham.ts';
import { SHOP, CHINH_SACH } from '../src/lib/shop.ts';
const ds=laySanPham();
describe('products.csv',()=>{
 test('21 sản phẩm, SKU không trùng và đủ bảy danh mục',()=>{assert.equal(ds.length,21);assert.equal(new Set(ds.map(s=>s.sku)).size,ds.length);assert.equal(DANH_MUC.length,7);for(const d of DANH_MUC)assert.ok(ds.some(s=>s.danhMuc.slug===d.slug));});
 test('giá và thông tin hợp lệ',()=>{for(const s of ds){assert.ok(Number.isInteger(s.giaBan)&&s.giaBan>0);assert.ok(s.ten&&s.chatLieu);assert.ok(s.mau.length);assert.ok(Number.isInteger(s.tonKho)&&s.tonKho>=0);assert.ok(khoangGiaCua(s));if(s.giaGoc!==null)assert.ok(s.giaGoc>s.giaBan);if(s.danhMuc.coSize)assert.ok(s.size.length);}});
 test('nội dung chính sách không có từ cấm',()=>{assert.doesNotMatch(JSON.stringify({SHOP,CHINH_SACH}),/100%|tốt nhất|số 1|cao cấp nhất|rẻ nhất|bền vĩnh viễn/i);});
});
describe('Định dạng',()=>{test('giá kiểu 1.290.000đ',()=>{assert.equal(giaVN(1290000),'1.290.000đ');assert.equal(giaVN(90000),'90.000đ');});test('SĐT 0353 458 838',()=>{assert.equal(SHOP.dienThoai,'0353 458 838');assert.equal(SHOP.dienThoai.replace(/ /g,''),SHOP.dienThoaiSo);});});
