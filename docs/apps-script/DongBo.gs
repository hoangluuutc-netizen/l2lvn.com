/**
 * L&L · Đồng bộ Pancake → Google Sheets. Apps Script V8, dùng chung project với Code.gs.
 * Đọc Pancake (GET), ghi ba tab theo dõi và cập nhật trạng thái/giá trị tiền của đơn web đã có.
 * Không tạo đơn web mới; chỉ dùng ScriptLock ngắn khi cập nhật tab Don hang.
 * Không chứa thông tin bí mật; API key và shop ID chỉ đọc từ Script Properties.
 */
var LLM20 = {
  BASE: 'https://pos.pages.fm/api/v1/shops/',
  SHOP_PROPERTY: 'PANCAKE_SHOP_ID', KEY_PROPERTY: 'PANCAKE_API_KEY',
  STATE_PROPERTY: 'LLM20_SYNC_STATE', RUN_PROPERTY: 'LLM20_SYNC_RUN',
  BATCH_MS: 270000, PAGE_SIZE: 100, LOOKBACK_SECONDS: 600,
  ORDERS: 'Don Pancake', HISTORY: 'Lịch sử mua', CUSTOMERS: 'Dữ Liệu KH',
  ORDER_HEADERS: ['Mã Pancake','Mã đơn web','Ngày tạo','Ngày cập nhật','Kênh','Họ tên','SĐT','Địa chỉ','Sản phẩm','Số lượng','Tiền hàng','Trạng thái','Hãng vận chuyển','Mã vận đơn','Tên bưu tá','SĐT bưu tá','_Dòng hàng JSON','_Khóa KH'],
  HISTORY_HEADERS: ['Khóa KH','Họ tên','SĐT','Sản phẩm','Số lượng','Mã Pancake','Ngày nhận','Ngày hết bảo hành','Số ngày còn lại'],
  CUSTOMER_HEADERS: ['Khóa KH','Họ tên','SĐT','Địa chỉ mới nhất','Sản phẩm đã mua','Tổng số lượng','Số đơn','Tổng tiền','Ngày mua đầu','Ngày mua gần nhất','Kênh mua','Hãng vận chuyển gần nhất','Bưu tá gần nhất','Mã vận đơn gần nhất','Trạng thái đơn gần nhất','Số đơn nhận','Số đơn hoàn','Tỷ lệ nhận','Ngày hết bảo hành gần nhất','Số ngày còn lại','Nhóm khách','Ngày sinh','Đồng ý nhận tin','Dịp tặng quà','Ghi chú','_Còn trong Pancake'],
  STATUS: {0:'Mới',17:'Chờ xác nhận',11:'Đang bổ sung hàng',12:'Chờ in',13:'Đã in',20:'Đã mua hàng',1:'Đã xác nhận',8:'Đang đóng gói',9:'Chờ lấy hàng',2:'Đang giao hàng',3:'Đã nhận hàng',16:'Đã thu tiền',4:'Đang hoàn hàng',15:'Hoàn hàng một phần',5:'Đã hoàn hàng',6:'Đã hủy',7:'Đã xóa gần đây'}
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu('L&L').addItem('Kiểm tra kết nối Pancake', 'kiemTraTruong')
    .addItem('Đồng bộ ngay', 'dongBoNgay').addItem('Bật lịch 15 phút', 'batLichDongBo')
    .addItem('Tắt lịch đồng bộ', 'tatLichDongBo').addToUi();
}

function kiemTraTruong() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty(LLM20.KEY_PROPERTY), shop = p.getProperty(LLM20.SHOP_PROPERTY);
  Logger.log('PANCAKE_API_KEY: ' + (key ? 'có' : 'không'));
  Logger.log('PANCAKE_SHOP_ID: ' + (shop ? 'có' : 'không'));
  if (!key || !shop) throw new Error('Thiếu PANCAKE_API_KEY hoặc PANCAKE_SHOP_ID trong Thuộc tính tập lệnh.');
  var cfg = {key:key,shop:shop};
  var sources = llm20Fetch(cfg, '/order_source');
  var list = Array.isArray(sources) ? sources : (sources && sources.data) || [];
  Logger.log('Nguồn đơn: ' + list.map(function(x) { return String(x.name || x.id || ''); }).join(', '));
  var probe = llm20Fetch(cfg, '/orders?page_size=20&page_number=1&updateStatus=updated_at&startDateTime=0&endDateTime=' + Math.floor(Date.now()/1000));
  var orders = ((probe && probe.data) || []).slice(0,20);
  var order = orders[0] || {};
  ['id','custom_id','inserted_at','updated_at','status','status_history','bill_full_name','bill_phone_number','shipping_address','items','customer','order_sources','partner'].forEach(function(k) {
    Logger.log(k + ': ' + (Object.prototype.hasOwnProperty.call(order, k) ? 'có' : 'không'));
  });
  var seen={};
  orders.forEach(function(o){Object.keys(o||{}).forEach(function(k){var v=o[k];if(v!==null&&v!==''&&!(Array.isArray(v)&&!v.length))seen[k]=(seen[k]||0)+1;});});
  Logger.log('Trường có giá trị (số đơn/'+orders.length+'): '+Object.keys(seen).sort().map(function(k){return k+'='+seen[k];}).join(', '));
  ['display_id','p_utm_source','marketplace_id','order_sources_name','account_name','page_id','is_livestream'].forEach(function(k){var vals={};orders.forEach(function(o){var v=o&&o[k];if(v!=null&&v!==''&&typeof v!=='object'){var t=k==='display_id'?String(v).replace(/[0-9]/g,'9').slice(0,12):String(v).slice(0,40);vals[t]=1;}});Logger.log(k+': '+(Object.keys(vals).join(' | ')||'không'));});
  ['partner.delivery_name','partner.delivery_tel','customer.date_of_birth','status_history','order_sources','custom_id','display_id'].forEach(function(path) {
    Logger.log(path + ' (20 đơn): ' + (llm20HasPathValue(orders, path) ? 'có' : 'không'));
  });
  return true;
}

function dongBoNgay() {
  // Trigger một lần đã chạy vẫn còn trong danh sách Apps Script; dọn trước khi tạo lượt tiếp.
  llm20DeleteContinuationTriggers();
  var lock = LockService.getUserLock();
  lock.waitLock(20000);
  var state, runId;
  try {
    var props = PropertiesService.getScriptProperties();
    var active = Number(props.getProperty(LLM20.RUN_PROPERTY) || 0);
    if (active && Date.now() - active < 360000) return;
    runId = String(Date.now()) + '-' + Math.floor(Math.random()*1000000);
    props.setProperty(LLM20.RUN_PROPERTY, String(Date.now()));
    state = JSON.parse(props.getProperty(LLM20.STATE_PROPERTY) || '{}');
    if (state.end == null || !state.end) {
      state.start = Number(state.lastSuccess || 0);
      state.end = Math.floor(Date.now()/1000);
      state.page = 1;
    }
    // Lưu checkpoint ban đầu trước cả khi gọi mạng để lỗi API vẫn có mốc tiếp tục rõ ràng.
    props.setProperty(LLM20.STATE_PROPERTY, JSON.stringify(state));
  } finally { lock.releaseLock(); }

  var cfg, began = Date.now(), page = Number(state.page || 1), maxPage = 1, timedOut = false, failed = false;
  try {
    cfg = llm20Config();
    var sources = llm20Sources(llm20Fetch(cfg, '/order_source'));
    while (Date.now() - began < LLM20.BATCH_MS) {
      var path = '/orders?api_key=' + encodeURIComponent(cfg.key) + '&page_size=' + LLM20.PAGE_SIZE + '&page_number=' + page +
        '&updateStatus=updated_at&startDateTime=' + state.start + '&endDateTime=' + state.end + '&include_removed=1';
      var result = llm20Fetch(cfg, path), rows = result && Array.isArray(result.data) ? result.data : null;
      if (!rows) throw new Error('Pancake trả về danh sách đơn không hợp lệ.');
      maxPage = Math.max(1, Number(result.total_pages) || 1);
      var prepared = rows.map(function(order) { return llm20NormalizeOrder(order, sources); });
      var writeLock = LockService.getUserLock(); writeLock.waitLock(20000);
      try {
        llm20WriteBatch(prepared);
        llm20UpdateWebOrderStatuses_(prepared);
        state.page = page + 1;
        PropertiesService.getScriptProperties().setProperty(LLM20.STATE_PROPERTY, JSON.stringify(state));
      } finally { writeLock.releaseLock(); }
      page++;
      if (page > maxPage || rows.length === 0) {
        var finishLock = LockService.getUserLock(); finishLock.waitLock(20000);
        try {
          state.lastSuccess = state.end; state.start = state.end = 0; state.page = 1;
          PropertiesService.getScriptProperties().setProperty(LLM20.STATE_PROPERTY, JSON.stringify(state));
        } finally { finishLock.releaseLock(); }
        break;
      }
    }
    timedOut = !!state.end && page <= maxPage && Date.now() - began >= LLM20.BATCH_MS;
  } catch (err) {
    failed = true;
    // Trang hiện tại chưa ghi thì cursor vẫn trỏ đúng trang đó. Không log response hoặc dữ liệu đơn.
    Logger.log('Đồng bộ Pancake lỗi: ' + llm20SafeError(err));
    try { SpreadsheetApp.getActiveSpreadsheet().toast('Đồng bộ Pancake thất bại: ' + llm20SafeError(err), 'L&L', 10); } catch (_) {}
  } finally {
    var doneLock = LockService.getUserLock(); doneLock.waitLock(20000);
    try { PropertiesService.getScriptProperties().deleteProperty(LLM20.RUN_PROPERTY); }
    finally { doneLock.releaseLock(); }
  }
  if (!failed && timedOut) llm20ScheduleContinuation();
}

function llm20Config() {
  var p = PropertiesService.getScriptProperties(), key = p.getProperty(LLM20.KEY_PROPERTY), shop = p.getProperty(LLM20.SHOP_PROPERTY);
  if (!key || !shop) throw new Error('Thiếu PANCAKE_API_KEY hoặc PANCAKE_SHOP_ID trong Thuộc tính tập lệnh.');
  return {key:key, shop:shop};
}

function llm20Fetch(cfg, path) {
  if (path.indexOf('api_key=') < 0) path += (path.indexOf('?') >= 0 ? '&' : '?') + 'api_key=' + encodeURIComponent(cfg.key);
  var url = LLM20.BASE + encodeURIComponent(cfg.shop) + path;
  var response = UrlFetchApp.fetch(url, {method:'get', muteHttpExceptions:true, headers:{Accept:'application/json'}});
  var code = response.getResponseCode();
  if (code === 429) {
    var headers = response.getHeaders ? response.getHeaders() : {}, retry = Number(headers['Retry-After'] || headers['retry-after'] || 1);
    if (retry > 0 && retry <= 30) {
      Utilities.sleep(retry * 1000);
      response = UrlFetchApp.fetch(url, {method:'get', muteHttpExceptions:true, headers:{Accept:'application/json'}});
      code = response.getResponseCode();
    }
  }
  if (code < 200 || code >= 300) throw new Error('Pancake HTTP ' + code + (code === 429 ? ' (hãy thử lại sau)' : ''));
  try { return JSON.parse(response.getContentText()); } catch (_) { throw new Error('Pancake trả về JSON không hợp lệ.'); }
}

function llm20SafeError(err) { var s = String(err && err.message || err || 'Lỗi'); return s.replace(/api_key=[^&\s]+/gi, 'api_key=[ẩn]').slice(0, 180); }
function llm20HasPathValue(orders, path) { var keys=path.split('.'); return orders.some(function(order) { var value=order; for(var i=0;i<keys.length;i++) value=value==null?null:value[keys[i]]; return Array.isArray(value)?value.length>0:value!=null&&value!==''; }); }
function llm20Sources(response) { var a = Array.isArray(response) ? response : (response && response.data) || []; var out = {}; a.forEach(function(x) { if (x && x.id != null) out[String(x.id)] = String(x.name || x.id); }); return out; }
// Pancake trả mã đơn web (LLddmmyy-...) ở display_id hoặc custom_id tùy đơn.
function llm20Code(o) {
  var direct = llm20Str(o && o.custom_id) || llm20Str(o && o.display_id) || llm20Str(o && o.order_code);
  if (direct) return direct;
  // Đơn từ web ghi dòng đầu ghi chú: "Mã đơn web: LL/2Dddmmyy-xxx · ID gửi: ..." (Pancake không trả custom_id).
  var m = /Mã đơn web:\s*((?:LL|2D)\d[\w-]*)/i.exec(llm20Str(o && o.note)) || /Mã đơn web:\s*((?:LL|2D)\d[\w-]*)/i.exec(llm20Str(o && o.note_print));
  return m ? m[1] : '';
}
function llm20Str(v) { return v == null ? '' : String(v).trim(); }
function llm20SafeCell(v) { var s = llm20Str(v); return /^[=+\-@\t\r]/.test(s) ? "'" + s : s; }
function llm20Phone(v) { var s = llm20Str(v); if (!s || /\*/.test(s)) return ''; s = s.replace(/[\s.()\-]/g, ''); if (/^\+?84/.test(s)) s = '0' + s.replace(/^\+?84/, ''); return /^0\d{9}$/.test(s) ? s : ''; }
function llm20Date(v) {
  if (v == null || v === '') return null;
  var input = typeof v === 'string' && /^\d{4}-\d\d-\d\d(?:[ T]\d\d:\d\d(?::\d\d(?:\.\d+)?)?)?$/.test(v) ? v.replace(' ', 'T') + 'Z' : v;
  var d = v instanceof Date ? new Date(v.getTime()) : new Date(typeof input === 'number' ? input * 1000 : input);
  return isNaN(d.getTime()) ? null : d;
}
function llm20Fmt(v) { var d = llm20Date(v); return d ? Utilities.formatDate(d, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') : ''; }
function llm20BirthdayFmt(v) { var s=llm20Str(v); if(/^\d{4}-\d\d-\d\d$/.test(s)){var p=s.split('-');return p[2]+'/'+p[1]+'/'+p[0];} var d=llm20Date(v);return d?Utilities.formatDate(d,'Asia/Ho_Chi_Minh','dd/MM/yyyy'):''; }
function llm20Key(order) {
  var phone = llm20Phone(order.bill_phone_number || (order.shipping_address || {}).phone_number || '');
  if (phone && !/\*/.test(phone)) return phone;
  var customerId = order.customer && order.customer.id;
  return customerId != null && customerId !== '' ? 'KH:' + customerId : 'DON:' + llm20Str(order.id);
}
function llm20Name(order) { return llm20Str(order.bill_full_name || (order.shipping_address || {}).full_name || ''); }
function llm20Address(order) { var a = order.shipping_address || {}; return llm20Str(a.full_address || [a.address, a.ward, a.district, a.province].filter(Boolean).join(', ')); }
function llm20Status(order) { return LLM20.STATUS[Number(order.status)] || llm20Str(order.status); }
function llm20Channel(order, sources) {
  if (/^LL\d/i.test(llm20Code(order))) return 'Web';
  var src = order.order_sources;
  var ids = Array.isArray(src) ? src : src == null ? [] : [src];
  var names = ids.map(function(x) { var id = x && typeof x === 'object' ? (x.id != null ? x.id : x.name) : x; return sources[String(id)] || String(id); });
  var joined = names.join(', '), low = joined.toLowerCase();
  if (low.indexOf('shopee') >= 0) return 'Shopee'; if (low.indexOf('tiktok') >= 0) return 'TikTok'; if (low.indexOf('facebook') >= 0) return 'Facebook'; if (low.indexOf('web') >= 0) return 'Web';
  var extra=(llm20Str(order.order_sources_name)+' '+llm20Str(order.p_utm_source)).toLowerCase();
  if (!joined && extra.indexOf('shopee')>=0) return 'Shopee'; if (!joined && extra.indexOf('tiktok')>=0) return 'TikTok'; if (!joined && extra.indexOf('facebook')>=0) return 'Facebook';
  if (!joined && order.page_id) return 'Facebook';
  if (!joined && !(order.partner && order.partner.partner_name)) return 'Tại cửa hàng';
  return joined || llm20Str(order.marketplace_id) || 'Tại cửa hàng';
}
function llm20Items(order) { return Array.isArray(order.items) ? order.items : []; }
function llm20ItemName(item) {
  var v = item.variation_info || {}, n = llm20Str(v.name || item.name || item.product_name);
  var fields = Array.isArray(v.fields) ? v.fields.map(function(f) { return f && f.value ? llm20Str(f.name) + ': ' + llm20Str(f.value) : ''; }).filter(Boolean) : [];
  return [n].concat(fields).filter(Boolean).join(' · ');
}
function llm20Qty(item) { return Math.max(0, Number(item.quantity) || 0); }
function llm20Returned(item) { return Math.max(0, Number(item.returned_count) || 0); }
function llm20UnitPrice(item) { return Number((item.variation_info || {}).retail_price || item.retail_price || item.price) || 0; }
function llm20OrderAmount(order) {
  var status = Number(order.status); if ([4,5,6,7].indexOf(status) >= 0) return 0;
  var gross=llm20Items(order).reduce(function(sum, x) { return sum + Math.max(0, llm20Qty(x) - (status === 15 ? llm20Returned(x) : 0)) * llm20UnitPrice(x); }, 0);
  var giamTheoDong=llm20Items(order).reduce(function(sum, x) { return sum + Math.max(0, Number(x.discount_each_product)||0) * llm20Qty(x); }, 0);
  var giam=Math.max(0, Number(order.total_discount)||0, giamTheoDong);
  return Math.max(0,gross-giam);
}
function llm20ReceivedAt(order) {
  var history = Array.isArray(order.status_history) ? order.status_history : [];
  for (var i=0;i<history.length;i++) if ([3,16].indexOf(Number(history[i].status)) >= 0) return llm20Date(history[i].updated_at || history[i].created_at || history[i].time || history[i].timestamp);
  if ([3,16].indexOf(Number(order.status)) >= 0) {
    if (!(order.partner && order.partner.partner_name)) return llm20Date(order.inserted_at);
    return llm20Date(order.last_update_status_at);
  }
  return null;
}
function llm20AddMonths(date, months) { var d = new Date(date.getTime()), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth()+months); var last = new Date(d.getFullYear(), d.getMonth()+1, 0).getDate(); d.setDate(Math.min(day,last)); return d; }
function llm20NormalizeOrder(order, sources) {
  var p = order.partner || {}, key = llm20Key(order), phone = llm20Phone(order.bill_phone_number || (order.shipping_address || {}).phone_number || '');
  var items = llm20Items(order).map(function(i) { return {name:llm20ItemName(i), quantity:llm20Qty(i), returned_count:llm20Returned(i), unit_price:llm20UnitPrice(i)}; });
  var rawPhone=llm20Str(order.bill_phone_number || (order.shipping_address || {}).phone_number || '');
  return {id:llm20Str(order.id), customId:llm20Code(order), created:llm20Fmt(order.inserted_at), updated:llm20Fmt(order.updated_at), pancakeUpdatedAt:order.updated_at || order.last_update_status_at || '', receivedAt:llm20Fmt(llm20ReceivedAt(order)), channel:llm20Channel(order,sources), name:llm20Name(order), phone:phone || (rawPhone && !/\*/.test(rawPhone) ? rawPhone : 'SĐT bị che'), address:llm20Address(order), items:items, quantity:items.reduce(function(s,i){return s+i.quantity;},0), amount:llm20OrderAmount(order), statusCode:Number(order.status), status:llm20Status(order), carrier:llm20Str(p.partner_name), tracking:llm20Str(p.extend_code || order.tracking_link), courier:llm20Str(p.delivery_name), courierPhone:llm20Phone(p.delivery_tel), key:key, birthday:llm20BirthdayFmt(order.customer && order.customer.date_of_birth)};
}

function llm20UpdateWebOrderStatuses_(orders) {
  var webOrders = orders.filter(function(o) { return /^(?:LL|2D)\d{6}-\d{3}$/i.test(llm20Str(o.customId)); });
  if (!webOrders.length) return;
  if (typeof capNhatDonHangTuPancake_ !== 'function' || typeof chiMucDonHangPancake_ !== 'function' || typeof layTrang !== 'function') {
    throw new Error('Thiếu hàm cập nhật trạng thái Pancake trong Code.gs.');
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var trang = layTrang();
    // Chỉ đọc cột Mã đơn một lần cho toàn batch; không thêm dòng khi mã không tồn tại.
    var chiMuc = chiMucDonHangPancake_(trang);
    webOrders.forEach(function(o) {
      capNhatDonHangTuPancake_({
        maDon: llm20Str(o.customId).toUpperCase(), maPancake: o.id, maTrangThai: o.statusCode,
        trangThai: o.status, capNhatLuc: o.pancakeUpdatedAt,
      }, trang, chiMuc);
    });
  } finally { lock.releaseLock(); }
}

function llm20WriteBatch(orders) {
  if(!orders.length)return;
  var ss = llm20OpenBook(), orderSheet = llm20GetTab(ss, LLM20.ORDERS), manual = llm20ReadManual(ss), existing = llm20RowsById(orderSheet,1);
  var changed=false;
  orders.forEach(function(o) { if (o.id) { var next=[o.id,o.customId,o.created,o.updated,o.channel,o.name,o.phone,o.address,o.items.map(function(i){return i.name+' ×'+i.quantity;}).join('\n'),o.quantity,o.amount,o.status,o.carrier,o.tracking,o.courier,o.courierPhone,JSON.stringify({items:o.items,receivedAt:o.receivedAt,birthday:o.birthday,statusCode:o.statusCode}),o.key].map(function(v){return typeof v==='string'?llm20SafeCell(v):v;}); if(JSON.stringify(existing[o.id]||[])!==JSON.stringify(next)){changed=true;existing[o.id]=next;} } });
  if(!changed)return;
  llm20ReplaceBody(orderSheet, LLM20.ORDER_HEADERS, Object.keys(existing).sort().map(function(k){return existing[k];}), true);
  var all = Object.keys(existing).map(function(id){return llm20OrderFromRow(existing[id]);});
  llm20BuildHistory(ss, all);
  llm20BuildCustomers(ss, all, manual);
}
// Tự mở Sheet, không phụ thuộc Code.gs (bản Code.gs cũ thiếu hàm mở Sheet).
function llm20OpenBook() {
  var id = (typeof MA_SHEET !== 'undefined' && MA_SHEET) ? MA_SHEET : '';
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}
function llm20GetTab(ss, name) { var sh=ss.getSheets().filter(function(x){return x.getName().trim().toLowerCase()===name.trim().toLowerCase();})[0]; return sh || ss.insertSheet(name); }
function llm20Headers(sh) { return sh.getLastColumn() ? sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0].map(function(x){return String(x).trim();}) : []; }
function llm20ReplaceBody(sh, headers, rows, strict) {
  var last=sh.getLastRow(), old=llm20Headers(sh);
  if(last>0 && old.some(Boolean) && old.join('\u001f')!==headers.join('\u001f')) throw new Error('Tab "'+sh.getName()+'" có tiêu đề khác hệ thống; đã dừng để bảo toàn dữ liệu.');
  var needRows=Math.max(last,rows.length+1,1), needCols=Math.max(sh.getLastColumn(),headers.length);
  if(sh.getMaxRows()<needRows)sh.insertRowsAfter(sh.getMaxRows(),needRows-sh.getMaxRows());
  if(sh.getMaxColumns()<needCols)sh.insertColumnsAfter(sh.getMaxColumns(),needCols-sh.getMaxColumns());
  if(!last) sh.getRange(1,1,1,headers.length).setValues([headers]);
  llm20SetTextFormats(sh,headers);
  if(rows.length) sh.getRange(2,1,rows.length,headers.length).setValues(rows);
  if(last>1 && last-1>rows.length) sh.getRange(rows.length+2,1,last-1-rows.length,Math.max(sh.getLastColumn(),headers.length)).clearContent();
  sh.setFrozenRows(1); sh.getRange(1,1,1,headers.length).setFontWeight('bold');
  if(sh.getName()===LLM20.ORDERS && sh.getMaxColumns()>=18) sh.hideColumns(17,2);
  if(sh.getName()===LLM20.CUSTOMERS && sh.getMaxColumns()>=26) sh.hideColumns(1); // khóa KH vẫn có thể đọc qua script
}
function llm20SetTextFormats(sh,headers) {
  var textHeaders=['Mã Pancake','Mã đơn web','Ngày tạo','Ngày cập nhật','Ngày mua đầu','Ngày mua gần nhất','Ngày sinh','Kênh','Họ tên','SĐT','Địa chỉ','Sản phẩm','Trạng thái','Hãng vận chuyển','Mã vận đơn','Tên bưu tá','SĐT bưu tá','_Dòng hàng JSON','_Khóa KH','Khóa KH','Tên','Sản phẩm đã mua','Kênh mua','Hãng vận chuyển gần nhất','Bưu tá gần nhất','Mã vận đơn gần nhất','Trạng thái đơn gần nhất','Nhóm khách','Đồng ý nhận tin','Dịp tặng quà','Ghi chú'];
  headers.forEach(function(h,i){if(textHeaders.indexOf(h)>=0)sh.getRange(1,i+1,Math.max(1,sh.getMaxRows?sh.getMaxRows():sh.getLastRow()),1).setNumberFormat('@');});
}
function llm20RowsById(sh, col) { var out={}, n=sh.getLastRow(); if(n<2) return out; var values=sh.getRange(2,1,n-1,LLM20.ORDER_HEADERS.length).getValues(); values.forEach(function(r){if(r[col-1]) out[String(r[col-1])]=r;}); return out; }
function llm20StoredText(v) { return v instanceof Date ? llm20Fmt(v) : String(v||''); }
function llm20StoredKey(v) { var s=String(v||''); return /^\d{9}$/.test(s)?'0'+s:s; }
function llm20OrderFromRow(r) { var detail={items:[],receivedAt:'',birthday:'',statusCode:null}; try{detail=JSON.parse(r[16]||'{}');if(Array.isArray(detail))detail={items:detail};}catch(_){} return {id:String(r[0]||''),customId:String(r[1]||''),created:llm20StoredText(r[2]),updated:llm20StoredText(r[3]),channel:String(r[4]||''),name:String(r[5]||''),phone:llm20StoredKey(r[6]),address:String(r[7]||''),items:detail.items||[],receivedAt:detail.receivedAt||'',birthday:detail.birthday||'',quantity:Number(r[9])||0,amount:Number(r[10])||0,status:String(r[11]||''),statusCode:detail.statusCode==null?llm20CodeFromStatus(r[11]):Number(detail.statusCode),carrier:String(r[12]||''),tracking:String(r[13]||''),courier:String(r[14]||''),courierPhone:llm20StoredKey(r[15]),key:llm20StoredKey(r[17])}; }
function llm20CodeFromStatus(value) { var out=-1; Object.keys(LLM20.STATUS).some(function(k){if(LLM20.STATUS[k]===value){out=Number(k);return true;}return false;}); return out; }
function llm20CustomerCategory(received, returned, rate) { return returned>=2 && rate!=='' && rate<0.7 ? 'Hay hoàn' : received>=2 ? 'Quay lại' : 'Mới'; }

function llm20ReadManual(ss) {
  var sh=ss.getSheets().filter(function(x){return x.getName().trim().toLowerCase()===LLM20.CUSTOMERS.toLowerCase();})[0], out={};
  if(!sh||sh.getLastRow()<2)return out;
  var h=llm20Headers(sh), key=h.indexOf('Khóa KH'); if(key<0)return out;
  var cols=['Ngày sinh','Đồng ý nhận tin','Dịp tặng quà','Ghi chú'].map(function(x){return h.indexOf(x);}), vals=sh.getRange(2,1,sh.getLastRow()-1,sh.getLastColumn()).getValues();
  vals.forEach(function(r){var k=llm20StoredKey(r[key]);if(!k)return;out[k]={birthday:cols[0]>=0?r[cols[0]]:'',consent:cols[1]>=0?r[cols[1]]:'',occasion:cols[2]>=0?r[cols[2]]:'',note:cols[3]>=0?r[cols[3]]:''};}); return out;
}
function llm20BuildHistory(ss, orders) {
  var rows=[];
  orders.forEach(function(o){var received=llm20ReceivedFromStored(o); if([4,5,6,7].indexOf(o.statusCode)>=0)return;
    (o.items||[]).forEach(function(it){var qty=Math.max(0,Number(it.quantity||0)-(o.statusCode===15?Number(it.returned_count||0):0));if(!qty)return;var expiry=received?llm20AddMonths(received,12):null;
      rows.push([llm20SafeCell(o.key),llm20SafeCell(o.name),llm20SafeCell(o.phone),llm20SafeCell(it.name),qty,llm20SafeCell(o.id),received||'',expiry||'',expiry?'=MAX(0,INT('+llm20CellRef(rows.length+2,8)+'-TODAY()))':'']);
    });
  });
  llm20ReplaceBody(llm20GetTab(ss,LLM20.HISTORY),LLM20.HISTORY_HEADERS,rows,true);
}
function llm20ReceivedFromStored(o) { // Ngày nhận được lưu từ trạng thái/order cập nhật. Tạo fallback trực tiếp không có hãng giao.
  if(o.receivedAt)return llm20ParseDisplay(o.receivedAt);
  if([3,16].indexOf(o.statusCode)<0)return null;
  var d=llm20ParseDisplay(o.updated); return !o.carrier ? (llm20ParseDisplay(o.created)||d) : d;
}
function llm20ParseDisplay(v) { var m=String(v||'').match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?/);return m?new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),Number(m[4]||0),Number(m[5]||0)):null; }
function llm20CellRef(row,col) { var s='';while(col){var n=(col-1)%26;s=String.fromCharCode(65+n)+s;col=Math.floor((col-1)/26);}return s+row; }

function llm20BuildCustomers(ss, orders, manual) {
  var groups={};
  orders.forEach(function(o){var k=o.key||'DON:'+o.id,g=groups[k]||(groups[k]={key:k,orders:[],received:0,returned:0,qty:0,amount:0,items:{}});g.orders.push(o);
    var status=o.statusCode, good=[3,16,15].indexOf(status)>=0, returned=[4,5].indexOf(status)>=0;
    if(good)g.received++;if(returned)g.returned++;
    if([4,5,6,7].indexOf(status)<0){g.qty+=(o.items||[]).reduce(function(s,it){return s+Math.max(0,Number(it.quantity||0)-(status===15?Number(it.returned_count||0):0));},0);g.amount+=o.amount||0;(o.items||[]).forEach(function(it){var name=it.name||'';g.items[name]=(g.items[name]||0)+Math.max(0,Number(it.quantity||0)-(status===15?Number(it.returned_count||0):0));});}
  });
  var output=[], alive={};
  Object.keys(groups).forEach(function(k){var g=groups[k], list=g.orders.slice().sort(function(a,b){return (llm20ParseDisplay(a.created)||new Date(0))-(llm20ParseDisplay(b.created)||new Date(0));}), latest=list[list.length-1], receiving=g.received+g.returned, rate=receiving?g.received/receiving:'';
    var warranties=g.orders.filter(function(o){return [4,5,6,7].indexOf(o.statusCode)<0;}).map(function(o){var d=llm20ReceivedFromStored(o);return d?llm20AddMonths(d,12):null;}).filter(Boolean).sort(function(a,b){return a-b;}), today=new Date(new Date().setHours(0,0,0,0)), nearest=warranties.filter(function(d){return d>=today;})[0]||warranties[warranties.length-1]||null;
    var manualData=manual[k]||{}, birthday=manualData.birthday || (g.orders.map(function(o){return o.birthday;}).filter(Boolean)[0]||'');
    var category=llm20CustomerCategory(g.received,g.returned,rate);
    output.push([llm20SafeCell(k),llm20SafeCell(latest.name),llm20SafeCell(latest.phone),llm20SafeCell(latest.address),llm20SafeCell(Object.keys(g.items).map(function(n){return n+' ×'+g.items[n];}).join('\n')),g.qty,g.orders.length,g.amount,list[0].created,latest.created,llm20SafeCell(Array.from(new Set(g.orders.map(function(o){return o.channel;}))).join(', ')),llm20SafeCell(latest.carrier),llm20SafeCell(latest.courier),llm20SafeCell(latest.tracking),llm20SafeCell(latest.status),g.received,g.returned,rate,nearest||'',nearest?'=MAX(0,INT(S'+(output.length+2)+'-TODAY()))':'',category,birthday,llm20SafeCell(manualData.consent),llm20SafeCell(manualData.occasion),llm20SafeCell(manualData.note),'Có']);alive[k]=true;
  });
  Object.keys(manual).forEach(function(k){if(alive[k])return;var m=manual[k];if(m.note||m.occasion||m.consent||m.birthday)output.push([llm20SafeCell(k),'','','','','',0,0,'','','','','','','',0,0,'','','','',m.birthday,llm20SafeCell(m.consent),llm20SafeCell(m.occasion),llm20SafeCell(m.note),'Không']);});
  llm20ReplaceBody(llm20GetTab(ss,LLM20.CUSTOMERS),LLM20.CUSTOMER_HEADERS,output,true);
}

function batLichDongBo() {
  var triggers=ScriptApp.getProjectTriggers(), exists=triggers.some(function(t){return t.getHandlerFunction()==='dongBoNgay';});
  if(!exists)ScriptApp.newTrigger('dongBoNgay').timeBased().everyMinutes(15).create();
}
function tatLichDongBo() { ScriptApp.getProjectTriggers().filter(function(t){return ['dongBoNgay','llm20ContinueSync'].indexOf(t.getHandlerFunction())>=0;}).forEach(function(t){ScriptApp.deleteTrigger(t);}); }
function llm20DeleteContinuationTriggers() { ScriptApp.getProjectTriggers().filter(function(t){return t.getHandlerFunction()==='llm20ContinueSync';}).forEach(function(t){ScriptApp.deleteTrigger(t);}); }
function llm20ScheduleContinuation() {
  var has=ScriptApp.getProjectTriggers().some(function(t){return t.getHandlerFunction()==='llm20ContinueSync';});
  if(!has)ScriptApp.newTrigger('llm20ContinueSync').timeBased().after(60000).create();
}
function llm20ContinueSync() { dongBoNgay(); }
