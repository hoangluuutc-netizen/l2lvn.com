// Tạo bảng thống kê gian hàng Pancake POS chuẩn (theo mẫu bảng Sản phẩm & Mẫu mã của POS Pancake)
// và hỗ trợ đẩy tự động danh mục + 7 sản phẩm / 13 mẫu mã lên Pancake Shop 101133660 qua Open API.
// Nguồn dữ liệu DUY NHẤT: products/products.csv và products/mau-anh.csv.
// Bảo mật: KHÔNG lưu PANCAKE_API_KEY vào file/Git — chỉ đọc từ biến môi trường khi chạy --day.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { parse } from 'csv-parse/sync';

const API_BASE = 'https://pos.pages.fm/api/v1';
const SITE_URL = (process.env.SITE_URL || 'https://l2lvn.com').replace(/\/$/, '');
const SHOP_ID_MAC_DINH = '101133660';

const webDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rootDir = path.resolve(webDir, '..');

const tach = (s) => String(s ?? '').split('|').map((x) => x.trim()).filter(Boolean);
const toNum = (s) => {
  const n = Number(String(s ?? '').replace(/[.\s,đ]/g, ''));
  return Number.isFinite(n) ? n : 0;
};
const anhUrl = (ten) => (ten.startsWith('http') ? ten : `${SITE_URL}/anh-sp/${ten}`);

export function docDuLieuGianHang(root = rootDir) {
  const spCsv = parse(fs.readFileSync(path.join(root, 'products/products.csv'), 'utf8'), {
    columns: true, skip_empty_lines: true, trim: true, bom: true,
  });
  const mauCsv = parse(fs.readFileSync(path.join(root, 'products/mau-anh.csv'), 'utf8'), {
    columns: true, skip_empty_lines: true, trim: true, bom: true,
  });
  const mauTheoSku = new Map();
  for (const m of mauCsv) {
    const ds = mauTheoSku.get(m.sku) ?? [];
    ds.push({
      sku: m.sku,
      mau: m.mau,
      thuTu: Number(m.thu_tu) || ds.length + 1,
      tonKho: toNum(m.ton_kho),
      anh: tach(m.anh).map(anhUrl),
    });
    mauTheoSku.set(m.sku, ds);
  }
  const sanPham = spCsv.map((p) => {
    const giaBan = toNum(p.gia_ban);
    const bienThe = (mauTheoSku.get(p.sku) ?? [])
      .sort((a, b) => a.thuTu - b.thuTu)
      .map((v) => ({
        ...v,
        customId: `${p.sku}|${v.mau || 'MAC-DINH'}|MAC-DINH`,
        giaBan,
        thanhTien: giaBan * v.tonKho,
      }));
    const tongTon = bienThe.length ? bienThe.reduce((s, v) => s + v.tonKho, 0) : toNum(p.ton_kho);
    const moTa = [
      p.chat_lieu ? `Chất liệu: ${p.chat_lieu}.` : '',
      p.mo_ta_ngan || '',
      p.xuat_xu ? `Xuất xứ: ${p.xuat_xu}.` : '',
    ].filter(Boolean).join(' ');
    return {
      sku: p.sku,
      ten: p.ten,
      danhMuc: p.danh_muc,
      loaiHinh: 'Sản phẩm',
      khoThaoTac: 'Tất cả kho',
      giaBan,
      tongTon,
      tongTienCoTheBan: giaBan * tongTon,
      anhDaiDien: bienThe[0]?.anh[0] ?? tach(p.anh).map(anhUrl)[0] ?? '',
      moTa,
      bienThe,
    };
  });
  const tongHop = {
    soSanPham: sanPham.length,
    soMauMa: sanPham.reduce((s, p) => s + p.bienThe.length, 0),
    tongCoTheBan: sanPham.reduce((s, p) => s + p.tongTon, 0),
    tongTienCoTheBan: sanPham.reduce((s, p) => s + p.tongTienCoTheBan, 0),
  };
  return { sanPham, tongHop };
}

export function taoPayloadSanPhamPancake(sp, { categoryIds = [], warehouseId = null } = {}) {
  const dsMau = [...new Set(sp.bienThe.map((v) => v.mau).filter(Boolean))];
  return {
    product: {
      name: sp.ten,
      type: 'product',
      custom_id: sp.sku,
      ...(categoryIds.length ? { category_ids: categoryIds } : {}),
      note_product: sp.moTa,
      is_published: true,
      product_attributes: dsMau.length ? [{ name: 'Màu sắc', values: dsMau }] : [],
      variations: sp.bienThe.map((v) => ({
        fields: v.mau ? [{ name: 'Màu sắc', value: v.mau }] : [],
        retail_price: v.giaBan,
        custom_id: v.customId,
        images: v.anh.slice(0, 6),
        is_hidden: false,
        ...(warehouseId ? {
          variations_warehouses: [{ warehouse_id: warehouseId, remain_quantity: v.tonKho }],
        } : {}),
      })),
    },
  };
}

export async function xuatExcelThongKe(duLieu, outPath = path.join(rootDir, 'products/THONG-KE-GIAN-HANG-PANCAKE-L2LVN.xlsx')) {
  const { sanPham, tongHop } = duLieu;
  const wb = new ExcelJS.Workbook();
  wb.creator = 'LUXURY AND LIFESTYLE';
  wb.calcProperties.fullCalcOnLoad = true;

  const fillHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2B211B' } };
  const fillTotal = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF5EFE2' } };
  const fillAccent = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFF3D1' } };
  const fontHeader = { bold: true, color: { argb: 'FFF2CE74' }, size: 11 };

  // Sheet 1: Thống kê Sản phẩm (khớp màn hình POS Pancake /product/management)
  const wsSp = wb.addWorksheet('SanPham', { views: [{ state: 'frozen', ySplit: 2 }] });
  wsSp.mergeCells('A1:L1');
  wsSp.getCell('A1').value = `THỐNG KÊ GIAN HÀNG PANCAKE POS — LUXURY AND LIFESTYLE (Shop ID: ${SHOP_ID_MAC_DINH})`;
  wsSp.getCell('A1').font = { bold: true, size: 13, color: { argb: 'FF2B211B' } };
  wsSp.getCell('A1').fill = fillAccent;
  wsSp.getRow(1).height = 30;

  const headSp = [
    'STT', 'Mã SP', 'Tên sản phẩm', 'Danh mục', 'Loại hình SP', 'Kho thao tác',
    'Số mẫu mã', 'Tổng có thể bán', 'Giá bán', 'Tổng tiền có thể bán', 'Ảnh đại diện (URL)', 'Mô tả sản phẩm',
  ];
  wsSp.addRow(headSp);
  const rHeadSp = wsSp.getRow(2);
  rHeadSp.height = 28;
  rHeadSp.eachCell((c) => { c.fill = fillHeader; c.font = fontHeader; c.alignment = { vertical: 'middle', wrapText: true }; });
  wsSp.columns = [
    { width: 6 }, { width: 14 }, { width: 42 }, { width: 20 }, { width: 14 }, { width: 14 },
    { width: 12 }, { width: 16 }, { width: 15 }, { width: 22 }, { width: 44 }, { width: 58 },
  ];

  sanPham.forEach((p, idx) => {
    const r = wsSp.addRow([
      idx + 1, p.sku, p.ten, p.danhMuc, p.loaiHinh, p.khoThaoTac,
      p.bienThe.length, p.tongTon, p.giaBan, p.tongTienCoTheBan, p.anhDaiDien, p.moTa,
    ]);
    r.getCell(8).numFmt = '#,##0';
    r.getCell(9).numFmt = '#,##0"đ"';
    r.getCell(10).numFmt = '#,##0"đ"';
    r.alignment = { vertical: 'middle', wrapText: true };
  });

  const rowTongSp = wsSp.addRow([
    '', 'TỔNG CỘNG', `Số SP: ${tongHop.soSanPham}`, '', '', '',
    tongHop.soMauMa, tongHop.tongCoTheBan, '', tongHop.tongTienCoTheBan, '', '',
  ]);
  rowTongSp.height = 26;
  rowTongSp.eachCell((c) => { c.fill = fillTotal; c.font = { bold: true, size: 11 }; });
  rowTongSp.getCell(8).numFmt = '#,##0';
  rowTongSp.getCell(10).numFmt = '#,##0"đ"';

  // Sheet 2: Danh sách 13 Mẫu mã (Variations) chuẩn Custom ID
  const wsMau = wb.addWorksheet('MauMa_Variations', { views: [{ state: 'frozen', ySplit: 2 }] });
  wsMau.mergeCells('A1:J1');
  wsMau.getCell('A1').value = 'BẢNG MẪU MÃ (VARIATIONS) — MÃ MẪU MÃ (CUSTOM ID) ĐỒNG BỘ 2 CHIỀU WEB ↔ PANCAKE POS';
  wsMau.getCell('A1').font = { bold: true, size: 12, color: { argb: 'FF2B211B' } };
  wsMau.getCell('A1').fill = fillAccent;
  wsMau.getRow(1).height = 28;

  wsMau.addRow([
    'STT', 'Mã SP', 'Tên sản phẩm', 'Thuộc tính (Màu sắc)', 'Mã mẫu mã (Custom ID POS)',
    'Giá bán lẻ', 'Tồn có thể bán', 'Thành tiền tồn', 'Số ảnh', 'Ảnh màu chính (URL)',
  ]);
  const rHeadMau = wsMau.getRow(2);
  rHeadMau.height = 28;
  rHeadMau.eachCell((c) => { c.fill = fillHeader; c.font = fontHeader; c.alignment = { vertical: 'middle', wrapText: true }; });
  wsMau.columns = [
    { width: 6 }, { width: 14 }, { width: 40 }, { width: 18 }, { width: 32 },
    { width: 15 }, { width: 16 }, { width: 20 }, { width: 10 }, { width: 46 },
  ];

  let sttMau = 0;
  for (const p of sanPham) {
    for (const v of p.bienThe) {
      sttMau++;
      const r = wsMau.addRow([
        sttMau, p.sku, p.ten, v.mau, v.customId,
        v.giaBan, v.tonKho, v.thanhTien, v.anh.length, v.anh[0] ?? '',
      ]);
      r.getCell(5).font = { bold: true, color: { argb: 'FF7A4E1D' } };
      r.getCell(6).numFmt = '#,##0"đ"';
      r.getCell(7).numFmt = '#,##0';
      r.getCell(8).numFmt = '#,##0"đ"';
      r.alignment = { vertical: 'middle', wrapText: true };
    }
  }
  const rowTongMau = wsMau.addRow([
    '', 'TỔNG', `${tongHop.soMauMa} mẫu mã`, '', '', '', tongHop.tongCoTheBan, tongHop.tongTienCoTheBan, '', '',
  ]);
  rowTongMau.eachCell((c) => { c.fill = fillTotal; c.font = { bold: true }; });
  rowTongMau.getCell(7).numFmt = '#,##0';
  rowTongMau.getCell(8).numFmt = '#,##0"đ"';

  // Sheet 3: Hướng dẫn cấu hình Gói B (2 chiều)
  const wsHd = wb.addWorksheet('CauHinh_GoiB_2Chieu');
  wsHd.columns = [{ width: 32 }, { width: 78 }];
  const dongHd = [
    ['Mục cấu hình', 'Giá trị / Cách thực hiện'],
    ['Pancake Shop ID', `${SHOP_ID_MAC_DINH} (https://pos.pancake.vn/shop/${SHOP_ID_MAC_DINH}/overview)`],
    ['Vai trò Google Sheet', 'Chỉ nhận bản sao 1 chiều để theo dõi đơn hàng — sửa/xóa trên Sheet không tác động ngược Web hay Pancake.'],
    ['Cloudflare KV binding', 'Tạo KV namespace (vd: l2l-don-kv) và gắn vào Pages Settings → Functions → KV namespace bindings với tên chính xác: DON_KV'],
    ['Biến Cloudflare 1', 'PANCAKE_SHOP_ID = 101133660'],
    ['Biến Cloudflare 2', 'PANCAKE_API_KEY = <Shop API Key lấy tại Pancake → Cài đặt → Ứng dụng → Webhook/API → API Key> (chọn Secret/Encrypt)'],
    ['Biến Cloudflare 3', 'PANCAKE_WEBHOOK_SECRET = <Chuỗi bí mật dài tự tạo, chọn Secret/Encrypt>'],
    ['Biến Cloudflare 4', 'PUBLIC_DUNG_API_DON = 1 (sau khi thêm biến, bấm Retry deployment để build lại)'],
    ['Webhook URL dán vào Pancake', 'https://l2lvn.com/api/pancake-webhook?khoa=<PANCAKE_WEBHOOK_SECRET> (chọn sự kiện: orders và variations_warehouses)'],
    ['Đẩy 7 SP lên Pancake tự động', 'Chạy trên máy: $env:PANCAKE_API_KEY="<key>"; npm --prefix web run pancake:day-san-pham (không lưu khóa vào Git)'],
    ['Đồng bộ giá bán Web → Pancake', 'Mỗi khi đổi giá trong Excel/CSV, chạy: $env:PANCAKE_API_KEY="<key>"; npm --prefix web run pancake:dong-bo-gia (thêm :thu để xem trước chênh lệch)'],
  ];
  dongHd.forEach((row, i) => {
    const r = wsHd.addRow(row);
    r.height = 26;
    r.alignment = { vertical: 'middle', wrapText: true };
    if (i === 0) r.eachCell((c) => { c.fill = fillHeader; c.font = fontHeader; });
    else r.getCell(1).font = { bold: true };
  });

  await wb.xlsx.writeFile(outPath);
  return outPath;
}

async function dayLenPancake(duLieu, { shopId, apiKey, dryRun = false }) {
  if (dryRun) {
    console.log(`[THỬ] Sẽ tạo ${duLieu.sanPham.length} sản phẩm (${duLieu.tongHop.soMauMa} mẫu mã) cho Shop ${shopId}:`);
    for (const sp of duLieu.sanPham) {
      const payload = taoPayloadSanPhamPancake(sp);
      console.log(`  - ${sp.sku} (${sp.ten}): ${payload.product.variations.length} mẫu mã [${payload.product.variations.map((v) => v.custom_id).join(', ')}]`);
    }
    return;
  }
  if (!apiKey) {
    throw new Error('Thiếu biến môi trường PANCAKE_API_KEY. Đặt $env:PANCAKE_API_KEY="..." trước khi chạy --day (không lưu khóa vào Git).');
  }
  const goi = async (p, init) => {
    const u = new URL(`${API_BASE}/shops/${encodeURIComponent(shopId)}${p}`);
    u.searchParams.set('api_key', apiKey);
    const r = await fetch(u, { headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) }, ...init });
    const data = await r.json().catch(() => null);
    if (!r.ok || data?.success === false) throw new Error(`Pancake API lỗi ${r.status} tại ${p}`);
    return data;
  };

  // Lấy danh sách sản phẩm, danh mục, kho hiện có để tránh tạo trùng
  const [dsCu, dsDm, dsKho] = await Promise.all([
    goi('/products?page_size=100').catch(() => ({ data: [] })),
    goi('/categories').catch(() => ({ data: [] })),
    goi('/warehouses').catch(() => ({ data: [] })),
  ]);
  const skuDaCo = new Set((dsCu?.data ?? []).map((p) => String(p.custom_id ?? '').trim().toUpperCase()).filter(Boolean));
  const dmTheoTen = new Map((dsDm?.data ?? []).map((c) => [String(c.name ?? '').trim().toLocaleLowerCase('vi'), c.id]));
  const warehouseId = dsKho?.data?.[0]?.id ?? null;

  // Tạo tự động các danh mục còn thiếu trên Pancake (Ví da nam, Ví da nữ, Túi đựng tài liệu)
  for (const tenDm of [...new Set(duLieu.sanPham.map((s) => s.danhMuc).filter(Boolean))]) {
    const k = tenDm.trim().toLocaleLowerCase('vi');
    if (dmTheoTen.has(k)) continue;
    try {
      const kqDm = await goi('/categories', { method: 'POST', body: JSON.stringify({ name: tenDm }) });
      const newId = kqDm?.data?.id ?? kqDm?.id;
      if (newId) {
        dmTheoTen.set(k, newId);
        console.log(`  📁 Đã tạo danh mục "${tenDm}" (ID: ${newId})`);
      }
    } catch {
      console.log(`  ℹ️ Bỏ qua tạo danh mục "${tenDm}" qua API (có thể gán thủ công trên POS nếu cần).`);
    }
  }

  let daTao = 0;
  let boQua = 0;
  for (const sp of duLieu.sanPham) {
    if (skuDaCo.has(sp.sku.toUpperCase())) {
      console.log(`  ⏭ Bỏ qua ${sp.sku} (đã tồn tại trên Shop ${shopId})`);
      boQua++;
      continue;
    }
    const catId = dmTheoTen.get(sp.danhMuc.trim().toLocaleLowerCase('vi'));
    const payload = taoPayloadSanPhamPancake(sp, {
      categoryIds: catId ? [catId] : [],
      warehouseId,
    });
    const kqSp = await goi('/products', { method: 'POST', body: JSON.stringify(payload) });
    const idSp = kqSp?.data?.id ?? kqSp?.id ?? '';
    console.log(`  ✅ Đã tạo ${sp.sku} — ${sp.ten} (${sp.bienThe.length} mẫu màu${idSp ? `, ID: ${idSp}` : ''})`);
    daTao++;
  }
  console.log(`Hoàn tất đồng bộ gian hàng Shop ${shopId}: tạo mới ${daTao}, bỏ qua đã có ${boQua}.`);
}

const csvEsc = (v) => { const s = String(v ?? ''); return /[",\r\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s; };
function ghiCsv(filePath, headers, rows) {
  const out = `${headers.join(',')}\r\n${rows.map((r) => headers.map((h) => csvEsc(r[h])).join(',')).join('\r\n')}\r\n`;
  fs.writeFileSync(filePath, out, 'utf8');
}

async function dongBoTonTuPancake({ shopId, apiKey, root = rootDir }) {
  if (!apiKey) {
    throw new Error('Thiếu biến môi trường PANCAKE_API_KEY. Đặt $env:PANCAKE_API_KEY="..." trước khi chạy --dong-bo-ton.');
  }
  const tonTheoMa = new Map();
  for (let page = 1; page <= 10; page++) {
    const u = new URL(`${API_BASE}/shops/${encodeURIComponent(shopId)}/products/variations`);
    u.searchParams.set('api_key', apiKey);
    u.searchParams.set('page_size', '100');
    if (page > 1) u.searchParams.set('page_number', String(page));
    const r = await fetch(u, { headers: { Accept: 'application/json' } });
    const d = await r.json().catch(() => null);
    if (!r.ok || !Array.isArray(d?.data)) throw new Error(`Không đọc được tồn kho Pancake (HTTP ${r.status}).`);
    for (const v of d.data) {
      const ma = String(v.display_id ?? v.custom_id ?? '').trim();
      const qty = typeof v.remain_quantity === 'number' ? Math.max(0, Math.floor(v.remain_quantity)) : null;
      if (ma && qty !== null) tonTheoMa.set(ma.toLocaleLowerCase('vi'), qty);
    }
    if (d.data.length < 100) break;
  }

  const mauPath = path.join(root, 'products/mau-anh.csv');
  const spPath = path.join(root, 'products/products.csv');
  const mauRows = parse(fs.readFileSync(mauPath, 'utf8'), { columns: true, skip_empty_lines: true, trim: true, bom: true });
  const spRows = parse(fs.readFileSync(spPath, 'utf8'), { columns: true, skip_empty_lines: true, trim: true, bom: true });

  const tongTheoSku = new Map();
  let soCapNhat = 0;
  for (const row of mauRows) {
    const ma = `${row.sku}|${row.mau || 'MAC-DINH'}|MAC-DINH`.toLocaleLowerCase('vi');
    if (tonTheoMa.has(ma)) {
      const moi = tonTheoMa.get(ma);
      if (String(moi) !== String(row.ton_kho)) soCapNhat++;
      row.ton_kho = String(moi);
    }
    tongTheoSku.set(row.sku, (tongTheoSku.get(row.sku) ?? 0) + toNum(row.ton_kho));
  }
  for (const row of spRows) {
    if (tongTheoSku.has(row.sku)) row.ton_kho = String(tongTheoSku.get(row.sku));
  }
  ghiCsv(mauPath, ['sku', 'mau', 'thu_tu', 'ton_kho', 'anh'], mauRows);
  ghiCsv(spPath, ['sku', 'ten', 'danh_muc', 'gia_ban', 'gia_goc', 'mau', 'size', 'chat_lieu', 'ton_kho', 'khac_ten', 'anh', 'video', 'mo_ta_ngan', 'xuat_xu'], spRows);
  console.log(`✅ Đã đồng bộ tồn kho từ Pancake Shop ${shopId} về CSV (cập nhật ${soCapNhat} mẫu mã).`);
}

export function taoPayloadCapNhatGiaPancake(spPos, giaMoi) {
  const categoryIds = Array.isArray(spPos.categories)
    ? spPos.categories.map((c) => c?.id).filter((id) => id !== undefined && id !== null)
    : (Array.isArray(spPos.category_ids) ? spPos.category_ids : []);
  return {
    product: {
      name: spPos.name,
      type: spPos.type || 'product',
      custom_id: spPos.custom_id,
      ...(categoryIds.length ? { category_ids: categoryIds } : {}),
      ...(typeof spPos.note_product === 'string' ? { note_product: spPos.note_product } : {}),
      ...(typeof spPos.is_published === 'boolean' ? { is_published: spPos.is_published } : {}),
      ...(Array.isArray(spPos.product_attributes)
        ? { product_attributes: spPos.product_attributes.map((a) => ({ name: a.name, values: a.values })) }
        : {}),
      variations: (spPos.variations ?? []).map((v) => {
        const gia = typeof giaMoi === 'function' ? giaMoi(v) : giaMoi;
        const giaApDung = Number.isFinite(gia) && gia > 0 ? Math.round(gia) : v.retail_price;
        return {
          id: v.id,
          custom_id: v.display_id || v.custom_id,
          fields: Array.isArray(v.fields) ? v.fields.map((f) => ({ name: f.name, value: f.value })) : [],
          retail_price: giaApDung,
          ...(v.barcode ? { barcode: v.barcode } : {}),
          ...(typeof v.weight === 'number' ? { weight: v.weight } : {}),
          ...(typeof v.last_imported_price === 'number' ? { last_imported_price: v.last_imported_price } : {}),
          ...(typeof v.price_at_counter === 'number' ? { price_at_counter: v.price_at_counter } : {}),
          ...(Array.isArray(v.images) ? { images: v.images } : {}),
          ...(typeof v.is_hidden === 'boolean' ? { is_hidden: v.is_hidden } : {}),
          ...(Array.isArray(v.wholesale_price) ? { wholesale_price: v.wholesale_price } : {}),
        };
      }),
    },
  };
}

export async function dongBoGiaLenPancake(duLieu, { shopId = SHOP_ID_MAC_DINH, apiKey, dryRun = false, fetchImpl = fetch } = {}) {
  if (!apiKey) {
    throw new Error('Thiếu biến môi trường PANCAKE_API_KEY. Đặt $env:PANCAKE_API_KEY="..." trước khi chạy --dong-bo-gia (không lưu khóa vào Git).');
  }
  const goi = async (p, init) => {
    const u = new URL(`${API_BASE}/shops/${encodeURIComponent(shopId)}${p}`);
    u.searchParams.set('api_key', apiKey);
    const r = await fetchImpl(u, {
      headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) },
      ...init,
    });
    const data = await r.json().catch(() => null);
    if (!r.ok || data?.success === false) {
      const chiTiet = data?.message || data?.error || (data ? JSON.stringify(data).slice(0, 300) : '');
      throw new Error(`Pancake API lỗi ${r.status} tại ${p}${chiTiet ? `: ${chiTiet}` : ''}`);
    }
    return data;
  };

  const giaWebTheoSku = new Map(duLieu.sanPham.map((s) => [s.sku.trim().toUpperCase(), s.giaBan]));
  const dsPos = [];
  for (let page = 1; page <= 10; page++) {
    const kq = await goi(`/products?page_size=100${page > 1 ? `&page_number=${page}` : ''}`);
    const list = Array.isArray(kq?.data) ? kq.data : [];
    dsPos.push(...list);
    if (list.length < 100) break;
  }

  const thayDoi = [];
  const boQua = [];
  for (const spPos of dsPos) {
    const sku = String(spPos.custom_id ?? '').trim().toUpperCase();
    const giaWeb = giaWebTheoSku.get(sku);
    if (!giaWeb) {
      boQua.push({ sku: sku || spPos.name, lyDo: 'Không có trong products/products.csv' });
      continue;
    }
    const mauLech = (spPos.variations ?? []).filter((v) => Number(v.retail_price) !== giaWeb);
    if (!mauLech.length) {
      boQua.push({ sku, lyDo: `Đã khớp ${giaWeb.toLocaleString('vi-VN')}đ` });
      continue;
    }
    thayDoi.push({
      spPos,
      sku,
      giaWeb,
      mauLech: mauLech.map((v) => ({
        id: v.id,
        ma: v.display_id || v.custom_id || v.id,
        giaCu: Number(v.retail_price) || 0,
        giaMoi: giaWeb,
        tonTruoc: v.remain_quantity,
        soAnhTruoc: Array.isArray(v.images) ? v.images.length : 0,
      })),
    });
  }

  if (!thayDoi.length) {
    console.log(`✅ Toàn bộ giá trên Pancake Shop ${shopId} đã khớp với products/products.csv (0 mẫu mã lệch).`);
    return { capNhatSp: 0, capNhatMau: 0, boQua, dryRun };
  }

  let tongMau = 0;
  for (const muc of thayDoi) {
    tongMau += muc.mauLech.length;
    const moTaMau = muc.mauLech.map((m) => `${m.ma}: ${m.giaCu.toLocaleString('vi-VN')}đ → ${m.giaMoi.toLocaleString('vi-VN')}đ`).join('; ');
    if (dryRun) {
      console.log(`  [THỬ] ${muc.sku} (${muc.mauLech.length} mẫu): ${moTaMau}`);
      continue;
    }
    const payload = taoPayloadCapNhatGiaPancake(muc.spPos, muc.giaWeb);
    await goi(`/products/${encodeURIComponent(muc.spPos.id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    console.log(`  ✅ Đã cập nhật ${muc.sku} (${muc.mauLech.length} mẫu): ${moTaMau}`);
  }

  if (dryRun) {
    console.log(`[THỬ] Sẽ cập nhật ${thayDoi.length} sản phẩm (${tongMau} mẫu mã) trên Shop ${shopId}. Không ghi dữ liệu nào.`);
    return { capNhatSp: thayDoi.length, capNhatMau: tongMau, boQua, dryRun: true };
  }

  // Đọc lại để xác minh giá mới và tồn kho/ảnh không bị thay đổi ngoài ý muốn
  const dsSau = [];
  for (let page = 1; page <= 10; page++) {
    const kq = await goi(`/products?page_size=100${page > 1 ? `&page_number=${page}` : ''}`);
    const list = Array.isArray(kq?.data) ? kq.data : [];
    dsSau.push(...list);
    if (list.length < 100) break;
  }
  const sauTheoId = new Map(dsSau.map((p) => [p.id, p]));
  for (const muc of thayDoi) {
    const spSau = sauTheoId.get(muc.spPos.id);
    if (!spSau) throw new Error(`Xác minh thất bại: không thấy lại sản phẩm ${muc.sku} sau khi cập nhật.`);
    for (const m of muc.mauLech) {
      const vSau = (spSau.variations ?? []).find((v) => v.id === m.id);
      if (!vSau || Number(vSau.retail_price) !== m.giaMoi) {
        throw new Error(`Xác minh giá thất bại tại ${m.ma}: kỳ vọng ${m.giaMoi}, thực tế ${vSau?.retail_price}.`);
      }
      if (typeof m.tonTruoc === 'number' && vSau.remain_quantity !== m.tonTruoc) {
        console.warn(`  ⚠️ Tồn kho ${m.ma} thay đổi từ ${m.tonTruoc} → ${vSau.remain_quantity} (kiểm tra có đơn phát sinh đồng thời).`);
      }
      const soAnhSau = Array.isArray(vSau.images) ? vSau.images.length : 0;
      if (soAnhSau !== m.soAnhTruoc) {
        console.warn(`  ⚠️ Số ảnh ${m.ma} thay đổi từ ${m.soAnhTruoc} → ${soAnhSau}.`);
      }
    }
  }
  console.log(`✅ Đã đồng bộ & xác minh xong giá cho ${thayDoi.length} sản phẩm (${tongMau} mẫu mã) trên Pancake Shop ${shopId}.`);
  return { capNhatSp: thayDoi.length, capNhatMau: tongMau, boQua, dryRun: false };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = new Set(process.argv.slice(2));
  const shopId = process.env.PANCAKE_SHOP_ID || SHOP_ID_MAC_DINH;
  const apiKey = process.env.PANCAKE_API_KEY || '';
  if (args.has('--dong-bo-ton')) {
    await dongBoTonTuPancake({ shopId, apiKey });
  }
  const duLieu = docDuLieuGianHang();
  if (args.has('--dong-bo-gia')) {
    await dongBoGiaLenPancake(duLieu, { shopId, apiKey, dryRun: args.has('--thu') });
    if (args.has('--thu')) process.exit(0);
  }
  const outPath = await xuatExcelThongKe(duLieu);
  console.log(`✅ Đã xuất thống kê gian hàng Pancake: ${path.relative(rootDir, outPath)}`);
  console.log(`   Số SP: ${duLieu.tongHop.soSanPham} | Mẫu mã: ${duLieu.tongHop.soMauMa} | Tổng có thể bán: ${duLieu.tongHop.tongCoTheBan} | Tổng tiền có thể bán: ${duLieu.tongHop.tongTienCoTheBan.toLocaleString('vi-VN')}đ`);
  if (args.has('--day')) {
    await dayLenPancake(duLieu, { shopId, apiKey, dryRun: false });
  } else if (args.has('--thu') && !args.has('--dong-bo-gia')) {
    await dayLenPancake(duLieu, { shopId, apiKey: '', dryRun: true });
  }
}
