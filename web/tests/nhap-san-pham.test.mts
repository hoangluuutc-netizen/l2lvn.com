import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';
import sharp from 'sharp';
import { parse } from 'csv-parse/sync';
import { nhapBang } from '../tools/san-pham/nhap-bang.mjs';
import { tenMauThuong } from '../tools/san-pham/ten-mau.mjs';

const sku = 'TEST.A01';
const colsSp = ['Thao tác', 'Áp dụng web', 'Mã SKU', 'Tên', 'Danh mục', 'Giá bán', 'Giá gốc', 'Size', 'Chất liệu', 'Khắc tên', 'Kích thước & mô tả thật', 'Xuất xứ', 'Video/ghi chú'];
const colsColor = ['Mã SKU', 'Thứ tự màu', 'Tên màu', 'Tồn kho màu', 'Thư mục ảnh', 'Số ảnh tìm thấy', 'Trạng thái'];
async function setup({ colors = 3, count = 4, productRows, includeImages = true, videoExisting = '' } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'll-m8-'));
  fs.mkdirSync(path.join(root, 'products'), { recursive: true });
  fs.mkdirSync(path.join(root, 'products/anh'), { recursive: true });
  fs.writeFileSync(path.join(root, 'products/products.csv'), `sku,ten,danh_muc,gia_ban,gia_goc,mau,size,chat_lieu,ton_kho,khac_ten,anh,video,mo_ta_ngan,xuat_xu\r\nOLD.01,Old,Ví da nam,100,,,,Da,5,khong,old.webp,,Mô tả,VN\r\n${videoExisting ? `${sku},Tên cũ,Ví da nam,490000,,Đen,,Da,3,khong,old.webp,${videoExisting},Mô tả cũ,VN\r\n` : ''}`);
  fs.writeFileSync(path.join(root, 'products/mau-anh.csv'), 'sku,mau,thu_tu,ton_kho,anh\r\nOLD.01,Đen,1,5,old.webp\r\n');
  const wb = new ExcelJS.Workbook();
  const sp = wb.addWorksheet('SanPham'); sp.addRow(colsSp);
  for (const row of productRows ?? [[ 'Thêm mới', 'Có', sku, 'Ví thử nghiệm', 'Ví da nam', 490000, null, '', 'Da bò', 'Không', 'Kích thước mẫu', 'Việt Nam', '' ]]) sp.addRow(row);
  const colorsSheet = wb.addWorksheet('MauVaAnh'); colorsSheet.addRow(colsColor);
  for (let i = 0; i < colors; i++) {
    const color = ['Đen', 'Nâu bò', 'Kem', 'Xám'][i];
    colorsSheet.addRow([sku, i + 1, color, 3, null, null, null]);
    if (includeImages) {
      const dir = path.join(root, 'products/anh-goc', sku, tenMauThuong(color)); fs.mkdirSync(dir, { recursive: true });
      for (let n = 1; n <= count; n++) await sharp({ create: { width: 24, height: 18, channels: 3, background: { r: (i * 42 + n) % 255, g: (n * 15) % 255, b: 70 } } }).png().toFile(path.join(dir, `${n}.png`));
    }
  }
  wb.addWorksheet('HuongDan');
  const workbookPath = path.join(root, 'products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx'); await wb.xlsx.writeFile(workbookPath);
  return { root, workbookPath };
}
function readCsv(file) { return parse(fs.readFileSync(file, 'utf8'), { columns: true, skip_empty_lines: true, bom: true }); }

test('3 màu × 4 ảnh được nhập; ảnh WebP, tồn tổng và từng màu đúng', async () => {
  const { root, workbookPath } = await setup();
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  const data = readCsv(path.join(root, 'products/products.csv'));
  const inserted = data.find((p) => p.sku === sku)!;
  assert.equal(inserted.mau, 'Đen|Nâu bò|Kem'); assert.equal(inserted.ton_kho, '9');
  const variants = readCsv(path.join(root, 'products/mau-anh.csv')).filter((p) => p.sku === sku);
  assert.equal(variants.length, 3); assert.ok(variants.every((v) => v.anh.split('|').length === 4));
  assert.ok(fs.existsSync(path.join(root, 'products/anh', variants[0].anh.split('|')[0])));
});

test('ảnh được sắp theo số, gồm trường hợp 7 ảnh và 10 sau 9', async () => {
  const seven = await setup({ count: 7 });
  await nhapBang(seven);
  const sevenImgs = readCsv(path.join(seven.root, 'products/mau-anh.csv')).find((p) => p.sku === sku)!.anh.split('|');
  assert.equal(sevenImgs.length, 7); assert.match(sevenImgs[6], /-7\.webp$/);
  const ten = await setup({ count: 10 });
  await nhapBang(ten);
  const tenImgs = readCsv(path.join(ten.root, 'products/mau-anh.csv')).find((p) => p.sku === sku)!.anh.split('|');
  assert.deepEqual(tenImgs.map((name) => Number(name.match(/-(\d+)\.webp$/)?.[1])), [1,2,3,4,5,6,7,8,9,10]);
});

test('một màu được chấp nhận; trên 12 ảnh chỉ nhập 12 và ghi rõ ảnh bị bỏ', async () => {
  const { root, workbookPath } = await setup({ colors: 1, count: 14 });
  const beforeWorkbook = fs.readFileSync(workbookPath);
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  assert.match(result.report, /vượt giới hạn 12 ảnh, bỏ khỏi lần nhập: 13\.png/);
  assert.match(result.report, /vượt giới hạn 12 ảnh, bỏ khỏi lần nhập: 14\.png/);
  const images = readCsv(path.join(root, 'products/mau-anh.csv')).find((p) => p.sku === sku)?.anh.split('|') ?? [];
  assert.equal(images.length, 12);
  assert.deepEqual(fs.readFileSync(workbookPath), beforeWorkbook);
});

test('danh sách bỏ qua áp dụng trước giới hạn và ảnh đầu tùy chọn được đưa lên đầu', async () => {
  const { root, workbookPath } = await setup({ colors: 1, count: 13 });
  fs.writeFileSync(path.join(root, 'products/bo-qua-anh.csv'), 'sku,mau,tep,ly_do\nTEST.A01,Đen,1.png,ảnh thử\nTEST.A01,Đen,13.png,ảnh thử\n');
  fs.writeFileSync(path.join(root, 'products/anh-dau.csv'), 'sku,mau,tep\nTEST.A01,Đen,8.png\n');
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  assert.match(result.report, /bỏ qua 1\.png theo products\/bo-qua-anh\.csv/);
  assert.match(result.report, /bỏ qua 13\.png theo products\/bo-qua-anh\.csv/);
  const images = readCsv(path.join(root, 'products/mau-anh.csv')).find((p) => p.sku === sku)?.anh.split('|') ?? [];
  assert.equal(images.length, 11);
  const firstPixels = await sharp(path.join(root, 'products/anh', images[0])).raw().toBuffer();
  const sourcePixels = await sharp(path.join(root, 'products/anh-goc', sku, 'den', '8.png')).raw().toBuffer();
  assert.equal(firstPixels.length, sourcePixels.length);
  assert.ok([...firstPixels].every((value, index) => Math.abs(value - sourcePixels[index]) <= 5));
});

test('VN-SB style duplicate number sorts JPG before PNG', async () => {
  const { root, workbookPath } = await setup({ colors: 1, count: 3 });
  const dir = path.join(root, 'products/anh-goc', sku, 'den');
  await sharp({ create: { width: 24, height: 18, channels: 3, background: { r: 10, g: 20, b: 30 } } }).jpeg().toFile(path.join(dir, '3.jpg'));
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  const images = readCsv(path.join(root, 'products/mau-anh.csv')).find((p) => p.sku === sku)?.anh.split('|') ?? [];
  assert.equal(images.length, 4);
  assert.match(images[2], /-3\.webp$/);
  assert.match(images[3], /-4\.webp$/);
  const raw = async (file: string) => sharp(file).raw().toBuffer();
  const distance = (left: Buffer, right: Buffer) => [...left].reduce((sum, value, index) => sum + Math.abs(value - right[index]), 0);
  const jpg = await raw(path.join(dir, '3.jpg'));
  const png = await raw(path.join(dir, '3.png'));
  const third = await raw(path.join(root, 'products/anh', images[2]));
  const fourth = await raw(path.join(root, 'products/anh', images[3]));
  assert.ok(distance(third, jpg) < distance(third, png));
  assert.ok(distance(fourth, png) < distance(fourth, jpg));
});

test('nhập giá bán và giá gốc đã xác nhận trong bảng Excel', async () => {
  const { root, workbookPath } = await setup({
    colors: 1,
    videoExisting: 'video-cu.mp4',
    productRows: [['Sửa', 'Có', sku, 'Ví thử nghiệm cập nhật', 'Ví da nam', 999000, 1499000, '', 'Da bò', 'Không', 'Kích thước mẫu', 'Việt Nam', '']],
  });
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  const row = readCsv(path.join(root, 'products/products.csv')).find((p) => p.sku === sku);
  assert.equal(row?.gia_ban, '999000');
  assert.equal(row?.gia_goc, '1499000');
  assert.equal(row?.ten, 'Ví thử nghiệm cập nhật');
});

test('Video/ghi chú để trống giữ video cũ; XOA chủ động xóa video', async () => {
  const giữ = await setup({ videoExisting: 'video-cu.mp4', productRows: [['Sửa', 'Có', sku, 'Ví thử nghiệm', 'Ví da nam', 490000, null, '', 'Da bò', 'Không', 'Kích thước mẫu', 'Việt Nam', '']] });
  await nhapBang(giữ);
  assert.equal(readCsv(path.join(giữ.root, 'products/products.csv')).find((p) => p.sku === sku)?.video, 'video-cu.mp4');

  const xoa = await setup({ videoExisting: 'video-cu.mp4', productRows: [['Sửa', 'Có', sku, 'Ví thử nghiệm', 'Ví da nam', 490000, null, '', 'Da bò', 'Không', 'Kích thước mẫu', 'Việt Nam', 'XOA']] });
  await nhapBang(xoa);
  assert.equal(readCsv(path.join(xoa.root, 'products/products.csv')).find((p) => p.sku === sku)?.video, '');
});

test('2 màu được nhận và giữ đúng số màu', async () => {
  const { root, workbookPath } = await setup({ colors: 2 });
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 1);
  assert.equal(readCsv(path.join(root, 'products/products.csv')).find((p) => p.sku === sku)?.mau, 'Đen|Nâu bò');
});

test('màu có 2 ảnh không lên và báo chính xác thư mục ảnh', async () => {
  const { root, workbookPath } = await setup({ colors: 3, count: 2 });
  const result = await nhapBang({ root, workbookPath });
  assert.equal(result.accepted, 0);
  assert.match(result.report, /TEST\.A01 · màu Đen: mới có 2\/3 ảnh, thêm ảnh vào products\/anh-goc\/TEST\.A01\/den\//);
});

test('SKU trùng và giá bán sai đều bị từ chối', async () => {
  const duplicateRows = [
    ['Thêm mới', 'Có', sku, 'Sản phẩm 1', 'Ví da nam', 490000, null, '', 'Da', 'Không', 'Mô tả', 'VN', ''],
    ['Thêm mới', 'Có', sku, 'Sản phẩm 2', 'Ví da nam', 490000, null, '', 'Da', 'Không', 'Mô tả', 'VN', ''],
  ];
  const dup = await setup({ productRows: duplicateRows });
  const dupResult = await nhapBang(dup); assert.match(dupResult.report, /Mã SKU bị trùng/); assert.equal(dupResult.accepted, 0);
  const bad = await setup({ productRows: [['Thêm mới', 'Có', sku, 'Ví thử', 'Ví da nam', 0, null, '', 'Da', 'Không', 'Mô tả', 'VN', '']] });
  const badResult = await nhapBang(bad); assert.match(badResult.report, /Giá bán phải là số lớn hơn 0/); assert.equal(badResult.accepted, 0);
});

test('--thu không ghi báo cáo, Excel, CSV, ảnh hay bản sao lưu', async () => {
  const { root, workbookPath } = await setup();
  const before = fs.readFileSync(workbookPath);
  const result = await nhapBang({ root, workbookPath, dryRun: true });
  assert.equal(result.dryRun, true);
  assert.deepEqual(fs.readFileSync(workbookPath), before);
  assert.equal(fs.existsSync(path.join(root, 'products/BAO-CAO-CAP-NHAT.txt')), false);
  assert.equal(fs.existsSync(path.join(root, 'products/sao-luu')), false);
  assert.equal(fs.readdirSync(path.join(root, 'products/anh')).length, 0);
});

test('san-pham.ts đọc màu-ảnh hiện có và fallback khi thiếu tệp biến thể', async () => {
  const { laySanPham } = await import('../src/lib/san-pham.ts');
  const current = laySanPham();
  assert.equal(current[0].sku, 'VD-NM');
  assert.equal(current[0].bienThe.length, 3);
  assert.ok(current[0].bienThe[0].anh.length >= 4);
  const vnUw = current.find((s) => s.sku === 'VN.UW.N01')!;
  assert.ok(current.some((s) => s.sku === 'CD-LT'));
  assert.equal(current.at(-1)?.sku, 'TL-KTD');
  assert.equal(current.at(-1)?.bienThe.length, 2);
  assert.equal(current.at(-1)?.tonKho, 1000);
  assert.equal(vnUw.bienThe.length, 1);
  assert.equal(vnUw.bienThe[0].anh.length, 4);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'll-m8-fallback-'));
  fs.mkdirSync(path.join(root, 'products'), { recursive: true });
  fs.mkdirSync(path.join(root, 'web'), { recursive: true });
  fs.writeFileSync(path.join(root, 'products/products.csv'), 'sku,ten,danh_muc,gia_ban,gia_goc,mau,size,chat_lieu,ton_kho,khac_ten,anh,video,mo_ta_ngan,xuat_xu\nT.1,Test,Ví da nam,100,,Đen,,Da,2,khong,one.webp|two.webp,,,VN\n');
  const cwd = process.cwd();
  try {
    process.chdir(path.resolve(root, 'web'));
    const fresh = await import(`../src/lib/san-pham.ts?fallback=${Date.now()}`);
    const product = fresh.laySanPham()[0];
    assert.equal(product.bienThe[0].mau, 'Đen'); assert.equal(product.bienThe[0].tonKho, 2); assert.equal(product.bienThe[0].anh.length, 2);
  } finally { process.chdir(cwd); }
});
