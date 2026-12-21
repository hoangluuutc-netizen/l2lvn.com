import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const code = readFileSync(new URL('../../docs/apps-script/Code.gs', import.meta.url), 'utf8');
const sync = readFileSync(new URL('../../docs/apps-script/DongBo.gs', import.meta.url), 'utf8');

function makeEnv(fetchImpl = () => ({ data: [], total_pages: 1 })) {
  const props = new Map([['PANCAKE_API_KEY', 'FAKE_KEY'], ['PANCAKE_SHOP_ID', '101133660'], ['BI_MAT', 'BI_MAT_TEST']]);
  const sheets = new Map();
  class Range {
    constructor(sheet, row, col, nr = 1, nc = 1) { Object.assign(this, { sheet, row, col, nr, nc }); }
    getValues() { return Array.from({ length: this.nr }, (_, y) => Array.from({ length: this.nc }, (_, x) => this.sheet.cells[this.row - 1 + y]?.[this.col - 1 + x] ?? '')); }
    getDisplayValues() { return this.getValues().map(row => row.map(String)); }
    setValues(values) { values.forEach((row, y) => row.forEach((v, x) => this.sheet.put(this.row - 1 + y, this.col - 1 + x, this.sheet.coerce(this.row - 1 + y, this.col - 1 + x, v)))); return this; }
    setValue(v) { this.sheet.put(this.row - 1, this.col - 1, this.sheet.coerce(this.row - 1, this.col - 1, v)); return this; }
    setNumberFormat(format) { for (let y = 0; y < this.nr; y++) for (let x = 0; x < this.nc; x++) this.sheet.formats[`${this.row - 1 + y}:${this.col - 1 + x}`] = format; return this; }
    clearContent() { for (let y = 0; y < this.nr; y++) for (let x = 0; x < this.nc; x++) this.sheet.put(this.row - 1 + y, this.col - 1 + x, ''); return this; }
    setFontWeight() { return this; } setBackground() { return this; }
  }
  class Sheet {
    constructor(name) { this.name = name; this.cells = []; this.formats = {}; this.maxCols = 30; this.maxRows = 1000; }
    getName() { return this.name; }
    put(y, x, value) { this.cells[y] ||= []; this.cells[y][x] = value; }
    coerce(y, x, value) {
      if (typeof value !== 'string' || this.formats[`${y}:${x}`] === '@') return value;
      if (value.startsWith("'")) return value.slice(1);
      const formula = value.match(/^=MAX\(0,INT\(([A-Z]+)(\d+)-TODAY\(\)\)\)$/);
      if (formula) {
        let col=0; for (const ch of formula[1]) col=col*26+ch.charCodeAt(0)-64;
        const date=this.cells[Number(formula[2])-1]?.[col-1];
        return date instanceof Date ? Math.max(0,Math.floor((date-new Date(new Date().setHours(0,0,0,0)))/86400000)) : '';
      }
      if (/^\d+$/.test(value)) return Number(value);
      const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?$/);
      if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0));
      return value;
    }
    getLastRow() { let n = this.cells.length; while (n && !this.cells[n - 1]?.some(v => v !== '' && v != null)) n--; return n; }
    getLastColumn() { return Math.max(0, ...this.cells.slice(0, this.getLastRow()).map(r => r.reduce((a, v, i) => v !== '' && v != null ? Math.max(a, i + 1) : a, 0))); }
    getMaxColumns() { return this.maxCols; }
    getMaxRows() { return this.maxRows; }
    getRange(r, c, nr, nc) {
      if (r < 1 || c < 1 || r + nr - 1 > this.maxRows || c + nc - 1 > this.maxCols) throw new Error('Range exceeds grid limits');
      return new Range(this, r, c, nr, nc);
    }
    insertRowsAfter(after, amount) { this.maxRows += amount; }
    insertColumnsAfter(after, amount) { this.maxCols += amount; }
    appendRow(row) { this.getRange(this.getLastRow() + 1, 1, 1, row.length).setValues([row]); return this; }
    setFrozenRows() {} hideColumns() {}
  }
  const ss = {
    getSheetByName(name) { return sheets.get(name) || null; },
    insertSheet(name) { const sh = new Sheet(name); sheets.set(name, sh); return sh; },
    getSheets() { return [...sheets.values()]; },
  };
  const requests: string[] = [], triggers: any[] = [], toasts: string[] = [], logs: string[] = [];
  const context: any = {
    console, Date, Math, JSON, Object, String, Number, Array, RegExp, Error, isNaN,
    ContentService: { MimeType: { JSON: 'JSON' }, createTextOutput(value) { return { content: String(value), setMimeType() { return this; }, getContent() { return String(value); } }; } },
    Logger: { log(value) { logs.push(String(value)); } },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }), getUserLock: () => ({ waitLock() {}, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => props.get(k) ?? null, setProperty: (k, v) => props.set(k, v), deleteProperty: k => props.delete(k) }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({...ss, toast: message => toasts.push(message)}), openById: () => ss },
    Utilities: { formatDate: (d: Date, _zone?: string, format?: string) => { const z = new Date(d.getTime() + 7 * 3600000); const base = `${String(z.getUTCDate()).padStart(2,'0')}/${String(z.getUTCMonth()+1).padStart(2,'0')}/${z.getUTCFullYear()} ${String(z.getUTCHours()).padStart(2,'0')}:${String(z.getUTCMinutes()).padStart(2,'0')}`; return format?.includes(':ss') ? `${base}:${String(z.getUTCSeconds()).padStart(2,'0')}` : base; } },
    UrlFetchApp: { fetch: (url: string) => { requests.push(url); const result = fetchImpl(url); return { getResponseCode: () => 200, getContentText: () => JSON.stringify(result) }; } },
    ScriptApp: { getProjectTriggers: () => triggers, newTrigger: handler => ({ timeBased: () => ({ everyMinutes: () => ({ create() { triggers.push({getHandlerFunction:()=>handler}); } }), after: () => ({ create() { triggers.push({getHandlerFunction:()=>handler}); } }) }) }), deleteTrigger(trigger) { triggers.splice(triggers.indexOf(trigger),1); } },
  };
  runInNewContext(code + '\n' + sync, context);
  return { context, ss, sheets, requests, props, triggers, toasts, logs };
}

const order = (extra: any = {}) => ({
  id: 'p-1', custom_id: 'LL151226-001', inserted_at: '2026-12-01T00:00:00Z', updated_at: '2026-12-14T00:00:00Z', last_update_status_at: '2026-12-10T00:00:00Z', status: 3,
  bill_full_name: 'Nguyen Thi A', bill_phone_number: '+84912345678', shipping_address: { full_name: 'Nguyen Thi A', phone_number: '+84912345678', full_address: 'Dia chi gia' },
  items: [{ quantity: 2, returned_count: 0, variation_info: { name: 'Vi da', retail_price: 1290000, fields: [] } }],
  customer: { id: 44, date_of_birth: '1990-05-01' }, status_history: [{ status: 3, updated_at: '2026-12-10T00:00:00Z' }], order_sources: [], partner: {}, ...extra,
});

test('chuẩn hóa điện thoại, khóa khách, nguồn và bảo hành nhuận', () => {
  const e = makeEnv(); const c = e.context;
  assert.equal(c.llm20Phone('+84 912 345 678'), '0912345678');
  assert.equal(c.llm20NormalizeOrder(order(), {}).key, '0912345678');
  assert.equal(c.llm20NormalizeOrder(order({ bill_phone_number: '09****5678' }), {}).key, 'KH:44');
  assert.equal(c.llm20NormalizeOrder(order({ bill_phone_number: '', shipping_address: { phone_number: '' }, customer: {} }), {}).key, 'DON:p-1');
  assert.equal(c.llm20Channel(order({ custom_id: 'LL151226-001' }), {}), 'Web');
  assert.equal(c.llm20AddMonths(new Date(2024, 1, 29), 12).getDate(), 28);
  assert.equal(c.llm20ReceivedAt(order()).toISOString(), '2026-12-10T00:00:00.000Z');
  assert.equal(c.llm20ReceivedAt(order({ partner: {}, status_history: [], inserted_at: '2026-12-01T00:00:00Z' })).toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(c.llm20ReceivedAt(order({status:2, status_history:[]})), null);
});

test('tính tiền và số lượng sau hoàn một phần; nhóm theo tỷ lệ nhận', () => {
  const e = makeEnv(); const c = e.context;
  const partial = c.llm20NormalizeOrder(order({ status: 15, items: [{ quantity: 3, returned_count: 1, variation_info: { name: 'Vi', retail_price: 100 } }] }), {});
  assert.equal(partial.amount, 200);
  assert.equal(partial.items[0].quantity - partial.items[0].returned_count, 2);
  const received = c.llm20NormalizeOrder(order({ id: 'a', status: 3 }), {});
  const returned = c.llm20NormalizeOrder(order({ id: 'b', status: 4 }), {});
  const group = {};
  [received, received, returned, returned].forEach(o => { const g = group[o.key] ||= {received:0, returned:0}; if ([3,16,15].includes(o.statusCode)) g.received++; if ([4,5].includes(o.statusCode)) g.returned++; });
  assert.equal(group['0912345678'].received / (group['0912345678'].received + group['0912345678'].returned), 0.5);
  assert.equal(c.llm20CustomerCategory(0, 2, 0.5), 'Hay hoàn');
  assert.equal(c.llm20CustomerCategory(2, 2, 0.5), 'Hay hoàn');
  assert.equal(c.llm20CustomerCategory(2, 0, 1), 'Quay lại');
  assert.equal(c.llm20CustomerCategory(1, 0, 1), 'Mới');
});

test('một lượt đồng bộ giả upsert tab theo dõi và cập nhật đúng đơn web đã có', () => {
  const now = new Date(); const o = order({ inserted_at: new Date(now.getTime()-86400000).toISOString(), updated_at: now.toISOString(), status_history: [{status:3, updated_at:now.toISOString()}] });
  const e = makeEnv(url => url.includes('/order_source') ? {data:[{id:1,name:'Facebook'}]} : {data:[o],total_pages:1});
  const web = e.context.layTrang();
  const webOrder = Array(e.context.COT.length).fill('');
  Object.assign(webOrder, { 0: 'LL151226-001', 2: 'Tên cũ', 3: '0912345678', 7: 'Ví', 11: 1290000, 15: 'Chờ lấy hàng', 19: 'p-1', 23: 50000, 24: 30000, 25: 200000, 26: 300000, 27: 10000, 29: 20000, 30: 1690000 });
  web.appendRow(webOrder);
  e.context.dongBoNgay();
  assert.equal(e.sheets.get('Don Pancake').getLastRow(), 2);
  assert.equal(e.sheets.get('Lịch sử mua').getLastRow(), 2);
  assert.equal(e.sheets.get('Dữ Liệu KH').getLastRow(), 2);
  assert.equal(web.cells[1][15], 'Đã nhận hàng');
  assert.equal(web.cells[1][19], 'p-1');
  assert.equal(web.cells[1][2], 'Tên cũ');
  assert.equal(web.cells[1][7], 'Ví');
  assert.equal(web.cells[1][11], 1290000);
  assert.match(web.cells[1][31], /^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}:\d{2}$/);
  assert.equal(web.cells[1][32], '');
  e.context.dongBoNgay();
  assert.equal(e.sheets.get('Don Pancake').getLastRow(), 2);
  assert.equal(web.getLastRow(), 2, 'không nhân dòng đơn web');
  assert.equal(web.cells[1][2], 'Tên cũ');
  assert.ok(e.requests.every(url => url.startsWith('https://pos.pages.fm/api/v1/shops/101133660/')));
});

test('Pancake hủy lưu tiền gốc một lần, giữ dữ liệu khách, hoàn lại tiền khi mở lại', () => {
  const e = makeEnv(), c = e.context, sheet = c.layTrang();
  const row = Array(c.COT.length).fill('');
  Object.assign(row, { 0: 'LL151226-001', 2: 'Tên khách', 3: "'0912345678", 7: 'Ví da ×1', 11: 1290000, 15: 'Đang giao hàng', 23: 50000, 24: 30000, 25: 200000, 26: 1010000, 27: 10000, 29: 20000, 30: 1390000 });
  sheet.appendRow(row);
  const giaTriGoc = Object.fromEntries(c.COT_TIEN_PANCAKE.map((cot: number) => [String(cot), row[cot - 1]]));
  const huy = { maDon: ' LL151226-001 ', maPancake: 'p-1', maTrangThai: 6, trangThai: 'Đã hủy', capNhatLuc: '2026-12-15T10:00:00Z' };
  assert.equal(c.capNhatDonHangTuPancake_(huy).ok, true);
  assert.equal(sheet.cells[1][15], 'Đã hủy');
  assert.equal(sheet.cells[1][19], 'p-1', 'điền mã Pancake khi cột đang trống');
  assert.equal(sheet.cells[1][2], 'Tên khách');
  assert.equal(sheet.cells[1][3], '0912345678');
  assert.equal(sheet.cells[1][7], 'Ví da ×1');
  for (const cot of c.COT_TIEN_PANCAKE) assert.equal(sheet.cells[1][cot - 1], 0);
  const saved = sheet.cells[1][32];
  assert.deepEqual(JSON.parse(saved), giaTriGoc);
  assert.equal(c.capNhatDonHangTuPancake_(huy).ok, true);
  assert.equal(sheet.cells[1][32], saved, 'lần hủy lặp lại không ghi đè bản gốc');

  assert.equal(c.capNhatDonHangTuPancake_({ ...huy, maTrangThai: 2, trangThai: 'Đang giao hàng' }).ok, true);
  for (const cot of c.COT_TIEN_PANCAKE) assert.equal(sheet.cells[1][cot - 1], giaTriGoc[String(cot)]);
  assert.equal(sheet.cells[1][32], '', 'xóa bản gốc sau khi phục hồi');
  assert.equal(sheet.cells[1][2], 'Tên khách');
  assert.equal(sheet.getLastRow(), 2);
});

test('Apps Script xác thực bí mật Pancake, không thêm dòng khi không tìm thấy đơn', () => {
  const e = makeEnv(), c = e.context, sheet = c.layTrang();
  const wrong = c.doPost({ postData: { contents: JSON.stringify({ thaoTac: 'capNhatTrangThaiPancake', biMat: 'sai', maDon: 'LL151226-001', maTrangThai: 6, trangThai: 'Đã hủy' }) } });
  assert.equal(JSON.parse(wrong.getContent()).loi, 'Sai bí mật');
  assert.equal(c.capNhatDonHangTuPancake_({ maDon: 'LL151226-001', maTrangThai: 6, trangThai: 'Đã hủy' }).boQua, 'khong-thay-don');
  assert.equal(sheet.getLastRow(), 1, 'không tạo dòng mới');
});

test('cột nhập tay giữ theo Khóa KH; tab lạ không bị ghi đè', () => {
  const e = makeEnv(); const c=e.context, ss=e.ss;
  const sh=ss.insertSheet('Dữ Liệu KH'); sh.appendRow(c.LLM20.CUSTOMER_HEADERS); sh.getRange(2,1,1,1).setNumberFormat('@'); sh.appendRow(['0912345678','','','','',0,0,0,'','','','','','','',0,0,'','','','Mới','1990-01-01','Có','Sinh nhật','Ghi chú']);
  const saved=c.llm20ReadManual(ss); assert.equal(saved['0912345678'].note,'Ghi chú');
  // Mô phỏng chủ shop sắp lại hai dòng; khóa vẫn gắn các trường nhập tay với đúng khách.
  sh.getRange(3,1,1,1).setNumberFormat('@'); sh.appendRow(['0912345679','','','','',0,0,0,'','','','','','','',0,0,'','','','Mới','','Không','','Ghi chú khác']);
  const last=sh.cells[1], moved=sh.cells[2]; sh.cells[1]=moved; sh.cells[2]=last;
  const afterSort=c.llm20ReadManual(ss); assert.equal(afterSort['0912345678'].note,'Ghi chú'); assert.equal(afterSort['0912345679'].note,'Ghi chú khác');
  assert.equal(c.llm20SafeCell('=1+1'), "'=1+1"); assert.equal(c.llm20SafeCell('\tbad'), 'bad', 'ký tự tab đầu chuỗi bị cắt nên không thành công thức');
  const alien=ss.insertSheet('Lịch sử mua'); alien.appendRow(['Tiêu đề riêng']);
  assert.throws(()=>c.llm20ReplaceBody(alien,c.LLM20.HISTORY_HEADERS,[],true),/tiêu đề khác hệ thống/);
  assert.equal(alien.cells[0][0],'Tiêu đề riêng');
});

test('API lỗi không tiến mốc đồng bộ', () => {
  const e = makeEnv(() => { throw new Error('HTTP 503'); });
  e.context.UrlFetchApp.fetch = () => ({ getResponseCode: () => 503, getContentText: () => 'private response' });
  e.props.set('LLM20_SYNC_STATE', JSON.stringify({lastSuccess: 1000000000, start: 0, end: 0, page: 1}));
  e.context.dongBoNgay();
  const state=JSON.parse(e.props.get('LLM20_SYNC_STATE'));
  assert.equal(state.lastSuccess, 1000000000);
  assert.equal(state.start, 1000000000);
  assert.equal(state.page, 1);
});

test('định dạng cột chữ và ngày bảo toàn mã, khóa, số 0 đầu và dữ liệu nhập tay', () => {
  const e = makeEnv(); const c=e.context;
  const orders=[c.llm20NormalizeOrder(order({ id:'000123', bill_phone_number:'0912345678', inserted_at:'2026-12-01T00:00:00Z', customer:{id:'00044',date_of_birth:'1990-05-01'} }), {})];
  c.llm20WriteBatch(orders);
  const pancake=e.sheets.get('Don Pancake'), customer=e.sheets.get('Dữ Liệu KH');
  assert.equal(pancake.cells[1][0], '000123');
  assert.equal(pancake.cells[1][6], '0912345678');
  assert.equal(pancake.cells[1][2], '01/12/2026 07:00');
  assert.equal(c.llm20OrderFromRow(pancake.cells[1]).created, '01/12/2026 07:00');
  assert.equal(customer.cells[1][0], '0912345678');
  assert.ok(customer.cells[1][18] instanceof Date);
  customer.cells[1][21]=new Date(1990,4,1);
  assert.ok(c.llm20ReadManual(e.ss)['0912345678'].birthday instanceof Date);
  const legacy=[...pancake.cells[1]]; legacy[6]=912345678; legacy[17]=912345678;
  assert.equal(c.llm20OrderFromRow(legacy).phone,'0912345678');
  assert.equal(c.llm20OrderFromRow(legacy).key,'0912345678');
});

test('số điện thoại không đúng dạng VN giữ nguyên trong bảng khách', () => {
  const c = makeEnv().context;
  assert.equal(c.llm20NormalizeOrder(order({ bill_phone_number: '0123' }), {}).phone, '0123');
});

test('đồng bộ chỉ đọc Pancake và dùng ScriptLock ngắn cho trạng thái đơn web', () => {
  assert.doesNotMatch(sync, /method\s*:\s*'(post|put|patch|delete)'/i);
  assert.match(sync, /getScriptLock/);
  assert.match(sync, /llm20UpdateWebOrderStatuses_/);
  assert.doesNotMatch(sync, /TEN_TRANG/);
});

test('hủy, xóa, hoàn không tạo bảo hành; hết hạn vẫn hiện ngày gần nhất và 0', () => {
  const e=makeEnv(), c=e.context, ss=e.ss;
  const old={id:'old',key:'0912345678',name:'A',phone:'0912345678',created:'01/01/2020 00:00',updated:'01/01/2020 00:00',statusCode:3,status:'Đã nhận hàng',items:[{name:'Ví',quantity:1}],amount:100,receivedAt:'01/01/2020 00:00'};
  const canceled={...old,id:'cancel',statusCode:6};
  c.llm20BuildHistory(ss,[old,canceled]);
  c.llm20BuildCustomers(ss,[old,canceled],{});
  assert.equal(ss.getSheetByName('Lịch sử mua').getLastRow(),2);
  const customer=ss.getSheetByName('Dữ Liệu KH').cells[1];
  assert.equal(customer[6],2);
  assert.equal(customer[7],100, 'đơn hủy không cộng tiền');
  assert.equal(customer[5],1, 'đơn hủy không cộng số lượng');
  assert.ok(customer[18] instanceof Date);
  assert.equal(customer[19],0, 'bảo hành đã hết hiện 0 ngày');
});

test('ngày API UTC và ngày sinh chỉ hiển thị ngày lịch', () => {
  const e=makeEnv(), c=e.context;
  const normalized=c.llm20NormalizeOrder(order({customer:{id:44,date_of_birth:'1990-05-01'}}),{});
  assert.equal(normalized.birthday,'01/05/1990');
  assert.equal(c.llm20Fmt('2026-12-15T00:30:00'), '15/12/2026 07:30');
});

test('không ghi lại tab khi không đổi; giảm theo dòng chỉ trừ một lần khỏi tiền hàng', () => {
  const e=makeEnv(), c=e.context;
  const discounted=order({total_discount:0,items:[{quantity:2,discount_each_product:25000,is_discount_percent:false,variation_info:{name:'Ví',retail_price:1290000}}]});
  assert.equal(c.llm20OrderAmount(discounted),2530000);
  assert.equal(c.llm20OrderAmount({...discounted,total_discount:50000}),2530000, 'không cộng trừ cả giảm cấp đơn lẫn giảm theo dòng');
  assert.equal(c.llm20OrderAmount({...discounted,total_discount:60000}),2520000, 'dùng total_discount nếu lớn hơn tổng giảm theo dòng');
  const before=[...e.ss.getSheets()];
  c.llm20WriteBatch([]);
  assert.equal(e.ss.getSheets().length,before.length);
});

test('trigger tiếp tục đã chạy được dọn; lỗi đồng bộ thủ công hiện cho chủ shop', () => {
  const e=makeEnv(); e.triggers.push({getHandlerFunction:()=> 'llm20ContinueSync'});
  e.context.dongBoNgay();
  assert.ok(!e.triggers.some(t=>t.getHandlerFunction()==='llm20ContinueSync'));
  const failed=makeEnv(() => { throw new Error('HTTP 503'); });
  failed.context.UrlFetchApp.fetch=()=>({getResponseCode:()=>503,getContentText:()=>''});
  failed.context.dongBoNgay();
  assert.ok(failed.toasts.some(s=>s.includes('HTTP 503')));
  assert.equal(e.context.llm20SafeError(new Error('Pancake HTTP 503')), 'Pancake HTTP 503');
  assert.equal(e.context.llm20Phone('12345'), '');
});

test('lỗi HTTP hoặc ghi Sheet không lên lịch tiếp tục; chỉ hết thời gian mới lên lịch', () => {
  const http = makeEnv(() => { throw new Error('HTTP 503'); });
  http.context.UrlFetchApp.fetch=()=>({getResponseCode:()=>503,getContentText:()=>''});
  http.context.dongBoNgay();
  assert.equal(http.triggers.filter(t=>t.getHandlerFunction()==='llm20ContinueSync').length,0);

  const sheet = makeEnv(url => url.includes('/order_source') ? {data:[]} : {data:[order()],total_pages:2});
  sheet.context.llm20WriteBatch = () => { throw new Error('sheet write failed'); };
  sheet.context.dongBoNgay();
  assert.equal(sheet.triggers.filter(t=>t.getHandlerFunction()==='llm20ContinueSync').length,0);

  const timeout = makeEnv(url => url.includes('/order_source') ? {data:[]} : {data:[],total_pages:2});
  timeout.context.LLM20.BATCH_MS = 0;
  timeout.context.dongBoNgay();
  assert.equal(timeout.triggers.filter(t=>t.getHandlerFunction()==='llm20ContinueSync').length,1);
});

test('mở rộng lưới tab trước khi ghi vượt số dòng hoặc cột', () => {
  const e=makeEnv(), c=e.context, sh=e.ss.insertSheet('Tăng lưới');
  sh.maxRows=2; sh.maxCols=2;
  assert.doesNotThrow(()=>c.llm20ReplaceBody(sh,['A','B','C'],[[1,2,3],[4,5,6]],true));
  assert.ok(sh.maxRows>=3); assert.ok(sh.maxCols>=3);
  assert.deepEqual(sh.cells[2].slice(0,3),[4,5,6]);
});

test('các cột ngày dạng chữ được đặt định dạng @ trước khi ghi', () => {
  const e=makeEnv(), c=e.context;
  const o=c.llm20NormalizeOrder(order(),{});
  c.llm20WriteBatch([o]);
  const orders=e.sheets.get('Don Pancake'), history=e.sheets.get('Lịch sử mua'), customers=e.sheets.get('Dữ Liệu KH');
  assert.equal(orders.formats['1:2'],'@'); assert.equal(orders.formats['1:3'],'@');
  // Ngày nhận, ngày hết bảo hành là ngày thật (công thức đếm ngày dùng được) nên không đặt kiểu chữ.
  assert.notEqual(history.formats['1:6'],'@'); assert.notEqual(history.formats['1:7'],'@');
  assert.ok(history.getRange(2,8).getValues()[0][0] instanceof Date);
  assert.equal(typeof orders.getRange(2,10).getValues()[0][0], 'number');
  assert.equal(customers.formats['1:8'],'@'); assert.equal(customers.formats['1:9'],'@'); assert.equal(customers.formats['1:21'],'@');
});

test('kiemTraTruong kiểm tra tối đa 20 đơn mới nhất và chỉ ghi có hoặc không', () => {
  const sample=order({partner:{delivery_name:'Courier',delivery_tel:'0123'}, customer:{id:44,date_of_birth:'1990-01-01'}, status_history:[{status:3}],order_sources:[1],custom_id:'LL-1'});
  const e=makeEnv(url=>url.includes('/order_source')?{data:[{id:1,name:'Facebook'}]}:{data:[sample]});
  e.context.kiemTraTruong();
  assert.ok(e.requests.some(url=>url.includes('/orders?page_size=20&page_number=1')));
  assert.deepEqual(e.logs.filter(x=>/^(partner\.delivery_name|partner\.delivery_tel|customer\.date_of_birth|status_history|order_sources|custom_id) \(20 đơn\):/.test(x)),['partner.delivery_name (20 đơn): có','partner.delivery_tel (20 đơn): có','customer.date_of_birth (20 đơn): có','status_history (20 đơn): có','order_sources (20 đơn): có','custom_id (20 đơn): có']);
});

test('mã đơn web nằm ở display_id vẫn nhận ra kênh Web; page_id gợi ý Facebook', () => {
  const c = makeEnv().context;
  assert.equal(c.llm20Channel(order({ custom_id: '', display_id: 'LL161226-017' }), {}), 'Web');
  assert.equal(c.llm20NormalizeOrder(order({ custom_id: '', display_id: 'LL161226-017' }), {}).customId, 'LL161226-017');
  assert.equal(c.llm20Channel(order({ custom_id: '', display_id: '1234', page_id: '99' }), {}), 'Facebook');
  assert.equal(c.llm20Channel(order({ custom_id: '', display_id: '1234' }), {}), 'Tại cửa hàng');
});

test('đơn web nhận ra qua dòng "Mã đơn web" trong ghi chú Pancake', () => {
  const c = makeEnv().context;
  const o = order({ custom_id: undefined, note: 'Mã đơn web: LL161226-017 · ID gửi: abc\nVD-NM × 1' });
  assert.equal(c.llm20Channel(o, {}), 'Web');
  assert.equal(c.llm20NormalizeOrder(o, {}).customId, 'LL161226-017');
  assert.equal(c.llm20Channel(order({ custom_id: undefined, note: 'Khách mua trực tiếp' }), {}), 'Tại cửa hàng');
});

test('DongBo.gs chạy được khi Code.gs là bản cũ không có moBang', () => {
  const e = makeEnv();
  const ctx: any = { ...e.context }; delete ctx.moBang;
  assert.doesNotMatch(sync, /moBang/);
  assert.equal(typeof e.context.llm20OpenBook, 'function');
});
