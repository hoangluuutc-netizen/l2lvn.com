import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { parse } from 'csv-parse/sync';
import { MAU_CHUAN, DANH_MUC } from './chuan.mjs';
import { tenMauThuong } from './ten-mau.mjs';

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.resolve(webDir, '..');
const products = parse(fs.readFileSync(path.join(root, 'products/products.csv'), 'utf8'), { columns: true, skip_empty_lines: true, trim: true, bom: true });
const workbook = new ExcelJS.Workbook();
workbook.creator = 'L&L';
workbook.calcProperties.fullCalcOnLoad = true;
const sp = workbook.addWorksheet('SanPham', { views: [{ state: 'frozen', ySplit: 1 }] });
const mau = workbook.addWorksheet('MauVaAnh', { views: [{ state: 'frozen', ySplit: 1 }] });
const guide = workbook.addWorksheet('HuongDan');
const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF33251D' } };
const requiredFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFE8C5' } };
const headersSp = ['Thao tác', 'Áp dụng web', 'Mã SKU', 'Tên', 'Danh mục', 'Giá bán', 'Giá gốc', 'Size', 'Chất liệu', 'Khắc tên', 'Kích thước & mô tả thật', 'Xuất xứ', 'Video/ghi chú'];
const headersMau = ['Mã SKU', 'Thứ tự màu', 'Tên màu', 'Tồn kho màu', 'Thư mục ảnh', 'Số ảnh tìm thấy', 'Trạng thái'];
sp.addRow(headersSp); mau.addRow(headersMau);
const widthsSp = [20, 14, 17, 44, 24, 16, 16, 20, 44, 14, 55, 18, 36];
sp.columns = widthsSp.map((width) => ({ width }));
const widthsMau = [17, 15, 20, 18, 58, 20, 32];
mau.columns = widthsMau.map((width) => ({ width }));
const bienDau = {
  a: 'áàảãạăắằẳẵặâấầẩẫậ', e: 'éèẻẽẹêếềểễệ', i: 'íìỉĩị', o: 'óòỏõọôốồổỗộơớờởỡợ',
  u: 'úùủũụưứừửữự', y: 'ýỳỷỹỵ', d: 'đ',
};
const congThucThuMucAnh = (rowNum) => {
  let expr = `LOWER(C${rowNum})`;
  for (const [ascii, letters] of Object.entries(bienDau)) for (const letter of letters) expr = `SUBSTITUTE(${expr},"${letter}","${ascii}")`;
  expr = `SUBSTITUTE(${expr}," ","-")`;
  return `"products/anh-goc/"&A${rowNum}&"/"&${expr}&"/"`;
};
for (const sheet of [sp, mau]) {
  const row = sheet.getRow(1);
  row.height = 32;
  row.eachCell((cell) => { cell.fill = headerFill; cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }; cell.alignment = { vertical: 'middle', wrapText: true }; });
  row.autoFilter = { from: 'A1', to: `${sheet === sp ? 'M' : 'G'}1` };
}
const spRows = new Map();
products.forEach((p, i) => {
  const rowNum = i + 2;
  spRows.set(p.sku, rowNum);
  sp.addRow([i === 0 ? 'Sửa' : 'Sửa', 'Có', p.sku, p.ten, p.danh_muc, Number(p.gia_ban), p.gia_goc ? Number(p.gia_goc) : null, p.size, p.chat_lieu, p.khac_ten.toLowerCase() === 'co' ? 'Có' : 'Không', p.mo_ta_ngan, p.xuat_xu, p.video]);
  const row = sp.getRow(rowNum);
  [1, 2, 3, 4, 5, 6, 9, 10].forEach((col) => { row.getCell(col).fill = requiredFill; });
  row.getCell(1).dataValidation = { type: 'list', allowBlank: false, formulae: ['"Thêm mới,Sửa,Cập nhật giá & tồn,Xóa"'] };
  row.getCell(2).dataValidation = { type: 'list', allowBlank: false, formulae: ['"Có,Không"'] };
  row.getCell(5).dataValidation = { type: 'list', allowBlank: false, formulae: [`"${DANH_MUC.join(',')}"`] };
  row.getCell(10).dataValidation = { type: 'list', allowBlank: false, formulae: ['"Có,Không"'] };
  for (const col of [6, 7]) row.getCell(col).numFmt = '#,##0"đ"';
});
for (let rowNum = products.length + 2; rowNum <= 50; rowNum++) {
  const row = sp.addRow([]);
  row.getCell(1).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Thêm mới,Sửa,Cập nhật giá & tồn,Xóa"'] };
  row.getCell(2).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Có,Không"'] };
  row.getCell(5).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${DANH_MUC.join(',')}"`] };
  row.getCell(10).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Có,Không"'] };
  row.getCell(1).fill = requiredFill; row.getCell(2).fill = requiredFill; row.getCell(3).fill = requiredFill;
}
let rowIdx = 2;
for (const p of products) {
  const colors = p.mau.split('|').map((x) => x.trim()).filter(Boolean);
  colors.forEach((color, idx) => {
    const row = mau.addRow([p.sku, idx + 1, color, Number(p.ton_kho) || 0, null, null, null]);
    row.getCell(5).value = { formula: congThucThuMucAnh(rowIdx) };
    row.getCell(6).value = null;
    row.getCell(7).value = null;
    row.getCell(1).fill = requiredFill; row.getCell(2).fill = requiredFill; row.getCell(3).fill = requiredFill; row.getCell(4).fill = requiredFill;
    row.getCell(3).dataValidation = { type: 'list', allowBlank: false, formulae: [`"${MAU_CHUAN.join(',')}"`], showErrorMessage: false, promptTitle: 'Tên màu', prompt: 'Chọn màu chuẩn hoặc nhập tên màu mới.' };
    row.getCell(3).note = 'Có thể gõ tên màu mới nếu chưa có trong danh sách.';
    rowIdx++;
  });
}
for (let rowNum = rowIdx; rowNum <= 101; rowNum++) {
  const row = mau.addRow([]);
  row.getCell(5).value = { formula: congThucThuMucAnh(rowNum) };
  row.getCell(3).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${MAU_CHUAN.join(',')}"`], showErrorMessage: false, promptTitle: 'Tên màu', prompt: 'Chọn màu chuẩn hoặc nhập tên màu mới.' };
  row.getCell(3).note = 'Có thể gõ tên màu mới nếu chưa có trong danh sách.';
  for (const col of [1, 2, 3, 4]) row.getCell(col).fill = requiredFill;
}
const swatches = { 'Đen': 'FF1C1410', 'Nâu bò': 'FF8A5A2B', 'Nâu sẫm': 'FF4A2E1A', 'Bò sáng': 'FFB98352', 'Kem': 'FFE9DCC0', 'Xanh rêu': 'FF1E6B3A', 'Đỏ rượu': 'FF6E1F2A', 'Hồng đất': 'FFB97765', 'Xám': 'FF8A8A86', 'Trắng': 'FFFFFFFF', 'Vàng bò': 'FFC79A4E' };
for (const [colorName, argb] of Object.entries(swatches)) mau.addConditionalFormatting({
  ref: `C2:C101`, rules: [{ type: 'containsText', operator: 'containsText', text: colorName, style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb } } } }],
});
guide.columns = [{ width: 110 }];
guide.addRow(['HƯỚNG DẪN CẬP NHẬT SẢN PHẨM L&L']);
guide.addRow(['1. Điền hoặc sửa thông tin tại SanPham; giữ nguyên mã SKU.']);
guide.addRow(['2. Điền ít nhất 3 dòng màu cho mỗi sản phẩm tại MauVaAnh; mỗi màu cần ít nhất 4 và tối đa 12 ảnh.']);
guide.addRow(['3. Kéo ảnh gốc vào thư mục hiển thị ở cột Thư mục ảnh; đặt tên 1.jpg, 2.png… theo thứ tự.']);
guide.addRow(['4. Bấm CAP-NHAT-SAN-PHAM.bat ở thư mục dự án và chờ hoàn tất.']);
guide.addRow(['5. Đọc products/BAO-CAO-CAP-NHAT.txt để xem sản phẩm nào được cập nhật hoặc cần bổ sung.']);
guide.addRow(['6. Cột Video/ghi chú để trống sẽ giữ video hiện có; nhập XOA nếu muốn bỏ video.']);
guide.addRow(['Mẫu hiện có bốn sản phẩm, mỗi sản phẩm một màu. Hãy bổ sung màu 2–3 trước khi nhập.']);
guide.getRow(1).font = { bold: true, size: 16, color: { argb: 'FF7A5C22' } };
for (const row of guide.getRows(2, guide.rowCount - 1) ?? []) row.height = 28;
await workbook.xlsx.writeFile(path.join(root, 'products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx'));
console.log('Đã tạo products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx');
