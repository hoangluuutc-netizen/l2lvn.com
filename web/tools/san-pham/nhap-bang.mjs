import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import sharp from 'sharp';
import { parse } from 'csv-parse/sync';
import { DANH_MUC, DANH_MUC_CAN_SIZE, SO_MAU_TOI_THIEU, SO_ANH_TOI_THIEU_MOI_MAU, SO_ANH_TOI_DA_MOI_MAU } from './chuan.mjs';
import { tenMauThuong, slugSku } from './ten-mau.mjs';

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const ROOT_MAC_DINH = path.resolve(webDir, '..');
const anhDuoiChoPhep = /\.(jpe?g|png|webp|heic)$/i;
const cotSanPham = ['sku', 'ten', 'danh_muc', 'gia_ban', 'gia_goc', 'mau', 'size', 'chat_lieu', 'ton_kho', 'khac_ten', 'anh', 'video', 'mo_ta_ngan', 'xuat_xu'];

const clean = (v) => String(v ?? '').trim();
const csvEscape = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
function ghiCsv(file, headers, rows) {
  const content = `${headers.join(',')}\r\n${rows.map((r) => headers.map((h) => csvEscape(r[h])).join(',')).join('\r\n')}\r\n`;
  const tmp = `${file}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, file);
}
function docBang(pathXlsx) {
  const wb = new ExcelJS.Workbook();
  return wb.xlsx.readFile(pathXlsx).then(() => {
    const sheetRows = (name) => {
      const ws = wb.getWorksheet(name);
      if (!ws) throw new Error(`Thiếu trang ${name} trong bảng V2.`);
      const heads = ws.getRow(1).values.slice(1).map(clean);
      return { ws, rows: Array.from({ length: Math.max(0, ws.rowCount - 1) }, (_, idx) => {
        const row = ws.getRow(idx + 2);
        const obj = {};
        heads.forEach((h, i) => { const val = row.getCell(i + 1).value; obj[h] = val && typeof val === 'object' && 'text' in val ? val.text : val; });
        return { rowNum: idx + 2, values: obj };
      }) };
    };
    return { wb, sanPham: sheetRows('SanPham'), mauVaAnh: sheetRows('MauVaAnh') };
  });
}
function docCua(root, relative, headersDefault = []) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) return { file, headers: headersDefault, rows: [] };
  const rows = parse(fs.readFileSync(file, 'utf8'), { columns: true, skip_empty_lines: true, trim: true, bom: true });
  return { file, headers: rows.columns ?? (rows[0] ? Object.keys(rows[0]) : headersDefault), rows };
}

const soSanhAnh = (a, b) => {
  const so = Number.parseInt(a, 10) - Number.parseInt(b, 10);
  if (so) return so;
  const uuTien = { '.jpg': 0, '.jpeg': 1, '.png': 2, '.webp': 3, '.heic': 4 };
  return (uuTien[path.extname(a).toLowerCase()] ?? 99) - (uuTien[path.extname(b).toLowerCase()] ?? 99) || a.localeCompare(b, 'en');
};

function validate(products, colors, root, skippedImages, firstImages) {
  const errors = [];
  const skuCounts = new Map();
  for (const p of products) if (p.sku && p.apply) skuCounts.set(p.sku, (skuCounts.get(p.sku) ?? 0) + 1);
  for (const p of products) {
    p.errors = [];
    const { sku, operation, apply } = p;
    if (!sku || !apply || operation === 'Chỉ 2dragon') continue;
    if (skuCounts.get(sku) > 1) p.errors.push('Mã SKU bị trùng trong bảng.');
    if (/\s/.test(sku)) p.errors.push('Mã SKU không được có dấu cách.');
    if (!['Thêm mới', 'Sửa', 'Cập nhật giá & tồn', 'Xóa'].includes(operation)) p.errors.push('Thao tác không hợp lệ.');
    if (operation === 'Xóa') continue;
    if (!p.name) p.errors.push('Thiếu tên sản phẩm.');
    if (!DANH_MUC.includes(p.category)) p.errors.push('Danh mục không hợp lệ.');
    if (!Number.isFinite(p.price) || p.price <= 0) p.errors.push('Giá bán phải là số lớn hơn 0.');
    if (p.originalPrice !== null && (!Number.isFinite(p.originalPrice) || p.originalPrice <= p.price)) p.errors.push('Giá gốc phải lớn hơn giá bán.');
    if (!['Có', 'Không'].includes(p.engrave)) p.errors.push('Khắc tên phải là Có hoặc Không.');
    if (DANH_MUC_CAN_SIZE.has(p.category) && !p.size) p.errors.push('Danh mục này bắt buộc có size.');
    const cs = colors.filter((c) => c.sku === sku);
    if (cs.length < SO_MAU_TOI_THIEU) p.errors.push(`Chưa đủ ${SO_MAU_TOI_THIEU} màu (hiện có ${cs.length}).`);
    for (const c of cs) {
      if (!c.color) { c.status = 'Thiếu tên màu'; p.errors.push(`Dòng màu ${c.order}: thiếu tên màu.`); continue; }
      const dir = path.join(root, 'products', 'anh-goc', sku, tenMauThuong(c.color));
      c.folder = path.relative(root, dir).split(path.sep).join('/') + '/';
      let files = [];
      try { files = fs.readdirSync(dir).filter((f) => anhDuoiChoPhep.test(f) && /^\d+\.(jpe?g|png|webp|heic)$/i.test(f)).sort(soSanhAnh); }
      catch { /* missing directory is reported below */ }
      const ignored = skippedImages.filter((item) => item.sku === sku && item.mau === c.color).map((item) => item.tep);
      const beforeLimit = files.filter((file) => !ignored.includes(file));
      const firstImage = firstImages.find((item) => item.sku === sku && item.mau === c.color)?.tep;
      if (firstImage && beforeLimit.includes(firstImage)) beforeLimit.splice(beforeLimit.indexOf(firstImage), 1), beforeLimit.unshift(firstImage);
      c.ignoredFiles = ignored.filter((file) => files.includes(file));
      c.omittedFiles = beforeLimit.slice(SO_ANH_TOI_DA_MOI_MAU);
      c.files = beforeLimit.slice(0, SO_ANH_TOI_DA_MOI_MAU);
      c.status = c.files.length >= SO_ANH_TOI_THIEU_MOI_MAU ? `✅ ${c.files.length} ảnh` : `⚠️ thiếu ${Math.max(0, SO_ANH_TOI_THIEU_MOI_MAU - c.files.length)} ảnh`;
      if (c.files.length < SO_ANH_TOI_THIEU_MOI_MAU) p.errors.push(`${sku} · màu ${c.color}: mới có ${c.files.length}/${SO_ANH_TOI_THIEU_MOI_MAU} ảnh, thêm ảnh vào ${c.folder}`);
      c.imagePaths = c.files.map((f) => path.join(dir, f));
    }
  }
  for (const p of products) if (p.errors?.length) errors.push(`${p.sku || '(thiếu SKU)'}: ${p.errors.join(' ')}`);
  return errors;
}

async function optimizeImage(src, dest) {
  const input = sharp(src, { animated: false, failOn: 'error' });
  const metadata = await input.metadata();
  if (!metadata.width || !metadata.height) throw new Error('không đọc được kích thước ảnh');
  const { data, info } = await sharp(src, { animated: false }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const hash = crypto.createHash('sha256').update(data).update(`${info.width}x${info.height}`).digest('hex');
  const temp = `${dest}.tmp-${process.pid}.webp`;
  await sharp(src, { animated: false }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toFile(temp);
  fs.renameSync(temp, dest);
  return hash;
}

export async function nhapBang({ root = ROOT_MAC_DINH, dryRun = false, workbookPath = path.join(root, 'products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx') } = {}) {
  const { wb, sanPham, mauVaAnh } = await docBang(workbookPath);
  const current = docCua(root, 'products/products.csv', cotSanPham);
  const variant = docCua(root, 'products/mau-anh.csv', ['sku', 'mau', 'thu_tu', 'ton_kho', 'anh']);
  const skippedImages = docCua(root, 'products/bo-qua-anh.csv', ['sku', 'mau', 'tep', 'ly_do']).rows;
  const firstImages = docCua(root, 'products/anh-dau.csv', ['sku', 'mau', 'tep']).rows;
  const products = sanPham.rows.map(({ rowNum, values: v }) => ({
    rowNum, operation: clean(v['Thao tác']), apply: clean(v['Áp dụng web']).toLowerCase() !== 'không', sku: clean(v['Mã SKU']),
    name: clean(v['Tên']), category: clean(v['Danh mục']), price: v['Giá bán'] === null || v['Giá bán'] === '' ? NaN : Number(v['Giá bán']),
    originalPrice: v['Giá gốc'] === null || v['Giá gốc'] === '' ? null : Number(v['Giá gốc']), size: clean(v.Size), material: clean(v['Chất liệu']),
    engrave: clean(v['Khắc tên']), description: clean(v['Kích thước & mô tả thật']), origin: clean(v['Xuất xứ']), video: clean(v['Video/ghi chú']),
  })).filter((p) => p.sku && p.operation !== 'Chỉ 2dragon');
  const colors = mauVaAnh.rows.map(({ rowNum, values: v }) => ({ rowNum, sku: clean(v['Mã SKU']), order: Number(v['Thứ tự màu']), color: clean(v['Tên màu']), stock: Number(v['Tồn kho màu']) || 0 })).filter((c) => c.sku);
  const issues = validate(products, colors, root, skippedImages, firstImages);
  for (const c of colors) {
    for (const file of c.ignoredFiles ?? []) issues.push(`${c.sku} · màu ${c.color}: bỏ qua ${file} theo products/bo-qua-anh.csv.`);
    for (const file of c.omittedFiles ?? []) issues.push(`${c.sku} · màu ${c.color}: vượt giới hạn 12 ảnh, bỏ khỏi lần nhập: ${file}.`);
  }
  for (const p of products) {
    for (const c of colors.filter((color) => color.sku === p.sku)) {
      for (const imagePath of c.imagePaths ?? []) {
        try {
          const meta = await sharp(imagePath, { animated: false, failOn: 'error' }).metadata();
          if (!meta.width || !meta.height) throw new Error('không có kích thước ảnh hợp lệ');
        } catch {
          const ext = path.extname(imagePath).toLowerCase();
          const reason = ext === '.heic' ? 'HEIC không đọc được bởi sharp' : 'ảnh không đọc được bởi sharp';
          const message = `${p.sku} · màu ${c.color}: ${reason}: ${path.basename(imagePath)}.`;
          c.status = `⚠️ ${reason}`;
          p.errors.push(message);
          issues.push(message);
        }
      }
    }
  }
  const existingBySku = new Map(current.rows.map((r) => [r.sku, r]));
  const existingVariantBySku = new Map();
  for (const v of variant.rows) existingVariantBySku.set(v.sku, [...(existingVariantBySku.get(v.sku) ?? []), v]);
  const errorsBySku = new Map(products.filter((p) => p.errors?.length).map((p) => [p.sku, p.errors]));
  const ready = products.filter((p) => p.apply && p.operation !== 'Xóa' && !p.errors.length);
  const removes = products.filter((p) => p.apply && p.operation === 'Xóa');
  const nextProducts = current.rows.map((r) => ({ ...r }));
  const nextVariants = variant.rows.map((r) => ({ ...r }));
  for (const p of removes) {
    const i = nextProducts.findIndex((r) => r.sku === p.sku);
    if (i >= 0) nextProducts.splice(i, 1);
    for (let i = nextVariants.length - 1; i >= 0; i--) if (nextVariants[i].sku === p.sku) nextVariants.splice(i, 1);
  }
  const newImages = [];
  for (const p of ready) {
    const cs = colors.filter((c) => c.sku === p.sku).sort((a, b) => a.order - b.order);
    const variantRows = [];
    for (const c of cs) {
      const names = [];
      const hashes = new Set();
      for (const [idx, src] of c.imagePaths.entries()) {
        const ext = path.extname(src).toLowerCase();
        const name = `${slugSku(p.sku)}-${tenMauThuong(c.color)}-${idx + 1}.webp`;
        const dest = path.join(root, 'products/anh', name);
        let hash;
        try {
          const { data, info } = await sharp(src, { animated: false }).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
          hash = crypto.createHash('sha256').update(data).update(`${info.width}x${info.height}`).digest('hex');
          if (!hashes.has(hash)) { hashes.add(hash); newImages.push({ src, dest, name, ext }); names.push(name); }
        } catch (e) { p.errors.push(`${p.sku} · màu ${c.color}: không đọc được ${path.basename(src)} (${e instanceof Error ? e.message : e}).`); }
      }
      if (p.errors.length) break;
      variantRows.push({ sku: p.sku, mau: c.color, thu_tu: c.order, ton_kho: c.stock, anh: names.join('|') });
    }
    if (p.errors.length) { errorsBySku.set(p.sku, p.errors); continue; }
    const existing = existingBySku.get(p.sku) ?? {};
    const first = variantRows[0];
    const row = {
      ...existing, sku: p.sku, ten: p.name, danh_muc: p.category,
      gia_ban: String(p.price),
      gia_goc: p.originalPrice === null ? '' : String(p.originalPrice),
      mau: variantRows.map((v) => v.mau).join('|'), size: p.size, chat_lieu: p.material, ton_kho: String(variantRows.reduce((sum, v) => sum + Number(v.ton_kho), 0)),
      khac_ten: p.engrave.toLowerCase() === 'có' ? 'co' : 'khong', anh: first.anh,
      video: p.video ? (p.video.toUpperCase() === 'XOA' ? '' : p.video) : (existingBySku.get(p.sku)?.video ?? ''),
      mo_ta_ngan: p.description, xuat_xu: p.origin,
    };
    const pos = nextProducts.findIndex((r) => r.sku === p.sku);
    if (pos >= 0) nextProducts[pos] = row; else nextProducts.push(row);
    for (let i = nextVariants.length - 1; i >= 0; i--) if (nextVariants[i].sku === p.sku) nextVariants.splice(i, 1);
    nextVariants.push(...variantRows);
  }
  const accepted = ready.filter((p) => !errorsBySku.has(p.sku));
  const report = [
    'BÁO CÁO CẬP NHẬT SẢN PHẨM L&L',
    `Sản phẩm được cập nhật: ${accepted.length}`,
    `Sản phẩm đã xóa khỏi danh sách: ${removes.length}`,
    `Sản phẩm chưa đạt, giữ nguyên dữ liệu đang có: ${errorsBySku.size}`,
    ...issues.map((issue) => `⚠️ ${issue}`),
    ...[...errorsBySku.entries()].map(([sku, errs]) => `- ${sku}: ${errs.join(' ')}`),
  ].join('\r\n');
  if (!dryRun) {
    for (const img of newImages) {
      fs.mkdirSync(path.dirname(img.dest), { recursive: true });
      await optimizeImage(img.src, img.dest);
    }
    if (accepted.length || removes.length) {
      const backupDir = path.join(root, 'products/sao-luu', new Date().toISOString().replace(/[:.]/g, '-'));
      fs.mkdirSync(backupDir, { recursive: true });
      if (fs.existsSync(current.file)) fs.copyFileSync(current.file, path.join(backupDir, 'products.csv'));
      if (fs.existsSync(variant.file)) fs.copyFileSync(variant.file, path.join(backupDir, 'mau-anh.csv'));
      const headers = current.headers.length ? current.headers : cotSanPham;
      ghiCsv(current.file, headers, nextProducts);
      ghiCsv(variant.file, ['sku', 'mau', 'thu_tu', 'ton_kho', 'anh'], nextVariants);
      const backups = fs.readdirSync(path.join(root, 'products/sao-luu'), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort().reverse();
      for (const old of backups.slice(10)) fs.rmSync(path.join(root, 'products/sao-luu', old), { recursive: true, force: true });
    }
    fs.mkdirSync(path.dirname(path.join(root, 'products/BAO-CAO-CAP-NHAT.txt')), { recursive: true });
    fs.writeFileSync(path.join(root, 'products/BAO-CAO-CAP-NHAT.txt'), `${report}\r\n`, 'utf8');
  }
  return { report, accepted: accepted.length, rejected: errorsBySku.size, removed: removes.length, issues, dryRun };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--thu');
  const bangIndex = args.indexOf('--bang');
  if (bangIndex >= 0 && !args[bangIndex + 1]) {
    console.error('Thiếu đường dẫn sau --bang.');
    process.exitCode = 1;
  }
  try {
    const workbookPath = bangIndex >= 0 ? path.resolve(ROOT_MAC_DINH, args[bangIndex + 1]) : undefined;
    if (process.exitCode) throw new Error('Cú pháp: nhap-bang.mjs [--thu] [--bang <tệp>]');
    const result = await nhapBang({ dryRun, workbookPath });
    console.log(result.report);
    if (dryRun) console.log('\nChế độ --thu: không ghi tệp nào.');
    else {
      if (result.rejected) console.log('\nSản phẩm chưa đạt được giữ nguyên dữ liệu hiện có.');
      if (result.accepted > 0) console.log('\nGiá đã nhập theo bảng được chọn; chưa thực hiện đồng bộ giá POS.');
    }
  } catch (e) {
    console.error(`Không thể cập nhật sản phẩm: ${e instanceof Error ? e.message : e}`);
    process.exitCode = 1;
  }
}
