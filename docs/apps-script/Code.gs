/**
 * L&L — nhận đơn hàng từ website và ghi vào Google Sheets.
 * Cách cài: xem docs/huong-dan-apps-script.md
 *
 * Website gửi POST (Content-Type: text/plain) với nội dung JSON:
 * { maDon, thoiGian, hoTen, sdt, tinh, xa, diaChi, ghiChu, thanhToan: "COD"|"CK",
 *   dong: [{ sku, ten, mau, sl, gia, thanhTien }], soSp, tamTinh, phiShip, tong,
 *   phiKhac, phiHopQua, tienCoc, codConLai,
 *   maPancake, dayPos (hai trường này tùy chọn, tương thích đơn cũ) }
 */

// ====== CẤU HÌNH ======
var TEN_TRANG = 'Don hang';                 // tên tab trong Google Sheet
var EMAIL_BAO_DON = '';                     // email nhận báo đơn mới, để trống = không gửi email
var MA_SHEET = '';                          // mã Google Sheet (đoạn giữa /d/ và /edit trong link) khi script không gắn sẵn với Sheet
// ======================

// Bí mật dùng chung với website (APPS_SCRIPT_SECRET) — KHÔNG ghi ở đây.
// Đặt trong: Cài đặt dự án (⚙) → Thuộc tính tập lệnh → thêm  BI_MAT = <chuỗi ngẫu nhiên>.

var COT = ['M\u00e3 \u0111\u01a1n','Th\u1eddi gian','H\u1ecd t\u00ean','S\u0110T','T\u1ec9nh/Th\u00e0nh','Ph\u01b0\u1eddng/X\u00e3','\u0110\u1ecba ch\u1ec9','S\u1ea3n ph\u1ea9m','H\u1ecfa t\u1ed1c','H\u1ed9p qu\u00e0','S\u1ed1 SP','Ti\u1ec1n h\u00e0ng','Ph\u00ed ship','Thanh to\u00e1n','Ghi ch\u00fa','Tr\u1ea1ng th\u00e1i','M\u00e3 payOS','\u0110\u00e3 nh\u1eadn ti\u1ec1n','M\u00e3 giao d\u1ecbch','M\u00e3 Pancake','\u0110\u1ea9y POS','Ngu\u1ed3n / UTM','\u01afu \u0111\u00e3i / Qu\u00e0 t\u1eb7ng','Ph\u00ed kh\u1eafc t\u00ean','Ph\u00ed h\u1ed9p qu\u00e0','Ti\u1ec1n c\u1ecdc','COD c\u00f2n l\u1ea1i','Gi\u1ea3m combo','M\u00e3 gi\u1ea3m gi\u00e1','Gi\u1ea3m m\u00e3','T\u1ed5ng \u0111\u01a1n','C\u1eadp nh\u1eadt Pancake l\u00fac','Gi\u00e1 tr\u1ecb g\u1ed1c (tr\u01b0\u1edbc h\u1ee7y)'];
var COT_TRANG_THAI = 16, COT_MA_PAYOS = 17, COT_DA_NHAN = 18, COT_MA_GD = 19;
var COT_CAP_NHAT_PANCAKE = 32, COT_GIA_TRI_GOC_PANCAKE = 33;
var COT_TIEN_PANCAKE = [12, 24, 25, 26, 27, 28, 30, 31];

function doPost(e) {
  var khoa = LockService.getScriptLock();
  khoa.waitLock(20000);
  try {
    var don = JSON.parse(e.postData.contents);
    if (don.thaoTac === 'capNhatTrangThai') return capNhatTrangThai(don);
    if (don.thaoTac === 'capNhatTrangThaiPancake') return capNhatTrangThaiPancake(don);
    if (don.thaoTac === 'traCuuDon') return traCuuDon(don);
    if (don.thaoTac === 'yeuCauCaNhanHoa') return ghiYeuCau(don, 'Ca nhan hoa', ['M\u00e3 y\u00eau c\u1ea7u','Th\u1eddi gian','H\u1ecd t\u00ean','S\u0110T','SKU','Ki\u1ec3u','N\u1ed9i dung','Ghi ch\u00fa']);
    if (don.thaoTac === 'baoGiaDoanhNghiep') return ghiYeuCau(don, 'Doanh nghiep', ['M\u00e3 y\u00eau c\u1ea7u','Th\u1eddi gian','C\u00f4ng ty','Ng\u01b0\u1eddi li\u00ean h\u1ec7','S\u0110T','Email','S\u1ed1 l\u01b0\u1ee3ng','H\u1ea1n giao','Ng\u00e2n s\u00e1ch','In logo','Ghi ch\u00fa']);
    var loi = kiemTra(don);
    if (loi) return traVe({ ok: false, loi: loi });

    var trang = layTrang();
    // GAS dùng LockService phía trên; chống ghi dòng trùng khi máy chủ gửi lại sau timeout.
    var soDongHienCo = trang.getLastRow();
    if (soDongHienCo >= 2) {
      var maDonDaGhi = trang.getRange(2, 1, soDongHienCo - 1, 1).getDisplayValues();
      for (var iDon = 0; iDon < maDonDaGhi.length; iDon++) {
        if (String(maDonDaGhi[iDon][0] || '').trim() === String(don.maDon || '').trim()) return traVe({ ok: true, maDon: don.maDon, trung: true });
      }
    }
    var sanPham = don.dong.map(function (d) {
      return d.ten + (d.mau ? ' (' + d.mau + ')' : '') + (d.size ? ' · size ' + d.size : '') + ' x' + d.sl + ' = ' + dinhDangGia(d.thanhTien);
    }).join('\n');

    var giamMa = Number(don.giamMa) || 0;
    var tongDon = Number(don.tong) || Number(don.tamTinh) || 0;
    var giamCombo = don.giamCombo !== undefined && don.giamCombo !== null ? Number(don.giamCombo) || 0
      : Math.max(0, (Number(don.tamTinh) || 0) + (Number(don.phiKhac) || 0) + (Number(don.phiHopQua) || 0) - giamMa - tongDon);

    trang.appendRow([
      don.maDon, don.thoiGian, don.hoTen, "'" + don.sdt, don.tinh, don.xa, don.diaChi, sanPham, don.hoaToc ? 'Có' : 'Không', don.hopQua ? 'Có' : 'Không',
      don.soSp, don.tamTinh, don.phiShip, don.thanhToan === 'CK' ? 'Chuyển khoản' : 'COD', don.ghiChu || '',
      don.thanhToan === 'CK' ? 'Chờ chuyển khoản' : 'Mới', don.maPayos ? String(don.maPayos) : '', '', '', don.maPancake || '', don.dayPos || '', don.nguon || '', don.uuDai || '',
      Number(don.phiKhac) || 0, Number(don.phiHopQua) || 0, Number(don.tienCoc) || 0, Number(don.codConLai) || 0,
      giamCombo, don.maGiamGia || '', giamMa, tongDon,
    ]);

    if (EMAIL_BAO_DON) {
      MailApp.sendEmail(EMAIL_BAO_DON, '[L&L] Đơn mới ' + don.maDon + ' — ' + dinhDangGia(don.tamTinh),
        'Khách: ' + don.hoTen + ' — ' + don.sdt + '\n' +
        'Địa chỉ: ' + don.diaChi + ', ' + don.xa + ', ' + don.tinh + '\n' +
        'Thanh toán: ' + (don.thanhToan === 'CK' ? 'Chuyển khoản' : 'COD') + '\n\n' + sanPham + '\n\n' +
        'Tiền hàng: ' + dinhDangGia(don.tamTinh) + ' · Phí khắc: ' + dinhDangGia(Number(don.phiKhac) || 0) + ' · Hộp quà: ' + dinhDangGia(Number(don.phiHopQua) || 0) + '\n' +
        'Giảm combo: ' + dinhDangGia(giamCombo) + (don.maGiamGia ? ' · Mã ' + don.maGiamGia + ': -' + dinhDangGia(giamMa) : '') + '\n' +
        'Tổng đơn: ' + dinhDangGia(tongDon) + ' · Cọc: ' + dinhDangGia(Number(don.tienCoc) || 0) + ' · COD còn lại: ' + dinhDangGia(Number(don.codConLai) || 0) + '\n' +
        'Ghi chú: ' + (don.ghiChu || '—'));
    }
    return traVe({ ok: true, maDon: don.maDon });
  } catch (err) {
    return traVe({ ok: false, loi: String(err) });
  } finally {
    khoa.releaseLock();
  }
}

function doGet() {
  return traVe({ ok: true, thongTin: 'L&L nhận đơn — dùng POST' });
}

/**
 * Website (Cloudflare, sau khi kiểm chữ ký payOS) báo đơn đã được chuyển khoản.
 * Dữ liệu: { thaoTac:'capNhatTrangThai', biMat, maPayos, soTien, maGiaoDich, thoiGian, trangThai }
 */
function capNhatTrangThai(d) {
  var biMat = PropertiesService.getScriptProperties().getProperty('BI_MAT');
  if (!biMat || d.biMat !== biMat) return traVe({ ok: false, loi: 'Sai bí mật' });
  if (!d.maPayos) return traVe({ ok: false, loi: 'Thiếu mã payOS' });

  var trang = layTrang();
  var n = trang.getLastRow();
  if (n < 2) return traVe({ ok: false, loi: 'Không có đơn' });
  var maPayos = trang.getRange(2, COT_MA_PAYOS, n - 1, 1).getDisplayValues();
  for (var i = 0; i < maPayos.length; i++) {
    if (maPayos[i][0] === String(d.maPayos)) {
      var dong = i + 2;
      var tienHang = Number(trang.getRange(dong, 12).getValue());
      var du = Number(d.soTien) >= tienHang;
      trang.getRange(dong, COT_TRANG_THAI).setValue(du ? 'Đã thanh toán' : 'Thanh toán thiếu — kiểm tra');
      trang.getRange(dong, COT_DA_NHAN).setValue(Number(d.soTien) || 0);
      trang.getRange(dong, COT_MA_GD).setValue((d.maGiaoDich || '') + (d.thoiGian ? ' · ' + d.thoiGian : ''));
      if (EMAIL_BAO_DON) {
        MailApp.sendEmail(EMAIL_BAO_DON, '[L&L] Đã nhận chuyển khoản đơn ' + trang.getRange(dong, 1).getValue(),
          'Số tiền: ' + dinhDangGia(Number(d.soTien) || 0) + (du ? '' : ' (THIẾU so với tiền hàng ' + dinhDangGia(tienHang) + ')'));
      }
      return traVe({ ok: true });
    }
  }
  return traVe({ ok: false, loi: 'Không tìm thấy đơn có mã payOS ' + d.maPayos });
}

/** Webhook Pancake hoặc poller báo trạng thái; chỉ cập nhật đơn web đã có. */
function capNhatTrangThaiPancake(d) {
  if (!d || typeof d !== 'object') return traVe({ ok: false, loi: 'Dữ liệu trống' });
  var biMat = PropertiesService.getScriptProperties().getProperty('BI_MAT');
  if (!biMat || d.biMat !== biMat) return traVe({ ok: false, loi: 'Sai bí mật' });
  return traVe(capNhatDonHangTuPancake_(d));
}

/**
 * Cập nhật đúng một đơn trong tab Don hang. Có thể truyền sheet và chỉ mục dùng chung
 * để poller xử lý nhiều đơn mà chỉ đọc cột Mã đơn một lần.
 */
function capNhatDonHangTuPancake_(d, trang, chiMucMaDon) {
  var maDon = String(d && d.maDon || '').trim();
  var maTrangThai = Number(d && d.maTrangThai);
  var trangThai = String(d && d.trangThai || '').trim();
  if (!/^(?:LL|2D)\d{6}-\d{3}$/i.test(maDon)) return { ok: false, loi: 'Mã đơn không hợp lệ' };
  if (d.maTrangThai === null || d.maTrangThai === undefined || d.maTrangThai === '' || !isFinite(maTrangThai) || Math.floor(maTrangThai) !== maTrangThai || !trangThai) return { ok: false, loi: 'Trạng thái không hợp lệ' };

  trang = trang || layTrang();
  chiMucMaDon = chiMucMaDon || chiMucDonHangPancake_(trang);
  if (!Object.prototype.hasOwnProperty.call(chiMucMaDon, maDon)) return { ok: true, boQua: 'khong-thay-don' };
  var dong = chiMucMaDon[maDon];
  var giaTriDong = trang.getRange(dong, 1, 1, COT.length).getValues()[0];
  var oGoc = giaTriDong[COT_GIA_TRI_GOC_PANCAKE - 1];
  var coGiaTriGoc = oGoc !== '' && oGoc !== null && oGoc !== undefined;
  var laHuyHoan = [4, 5, 6, 7].indexOf(maTrangThai) >= 0;
  var khoiPhuc = null;

  if (!laHuyHoan && coGiaTriGoc) {
    try { khoiPhuc = JSON.parse(String(oGoc)); } catch (_) { return { ok: false, loi: 'Giá trị gốc không hợp lệ' }; }
    if (!khoiPhuc || typeof khoiPhuc !== 'object' || Array.isArray(khoiPhuc)) return { ok: false, loi: 'Giá trị gốc không hợp lệ' };
    for (var i = 0; i < COT_TIEN_PANCAKE.length; i++) {
      var cotKiemTra = COT_TIEN_PANCAKE[i];
      var giaTri = khoiPhuc[String(cotKiemTra)];
      if (!Object.prototype.hasOwnProperty.call(khoiPhuc, String(cotKiemTra)) || (giaTri !== null && typeof giaTri !== 'number' && typeof giaTri !== 'string')) {
        return { ok: false, loi: 'Giá trị gốc không hợp lệ' };
      }
    }
  }

  trang.getRange(dong, COT_TRANG_THAI).setValue(trangThai);
  var maPancake = String(d.maPancake || '').trim();
  if (maPancake && !String(giaTriDong[19] || '').trim()) trang.getRange(dong, 20).setValue(maPancake);

  if (laHuyHoan) {
    if (!coGiaTriGoc) {
      var giaTriGoc = {};
      COT_TIEN_PANCAKE.forEach(function(cot) { giaTriGoc[String(cot)] = giaTriDong[cot - 1] == null ? '' : giaTriDong[cot - 1]; });
      // Lưu bản gốc trước khi xóa giá trị tiền; một ô 0 đã có sẵn cũng được giữ nguyên.
      trang.getRange(dong, COT_GIA_TRI_GOC_PANCAKE).setValue(JSON.stringify(giaTriGoc));
    }
    pancakeGhiTien_(trang, dong, { '12': 0, '24': 0, '25': 0, '26': 0, '27': 0, '28': 0, '30': 0, '31': 0 });
  } else if (khoiPhuc) {
    pancakeGhiTien_(trang, dong, khoiPhuc);
    trang.getRange(dong, COT_GIA_TRI_GOC_PANCAKE).clearContent();
  }

  var capNhatLuc = d.capNhatLuc ? new Date(d.capNhatLuc) : new Date();
  if (isNaN(capNhatLuc.getTime())) capNhatLuc = new Date();
  trang.getRange(dong, COT_CAP_NHAT_PANCAKE).setValue(Utilities.formatDate(capNhatLuc, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss'));
  return { ok: true };
}

function pancakeGhiTien_(trang, dong, giaTri) {
  var giaTri12 = giaTri['12'];
  trang.getRange(dong, 12).setValue(giaTri12 === null ? '' : giaTri12);
  trang.getRange(dong, 24, 1, 5).setValues([[24, 25, 26, 27, 28].map(function(cot) {
    var value = giaTri[String(cot)]; return value === null ? '' : value;
  })]);
  trang.getRange(dong, 30, 1, 2).setValues([[30, 31].map(function(cot) {
    var value = giaTri[String(cot)]; return value === null ? '' : value;
  })]);
}

function chiMucDonHangPancake_(trang) {
  var chiMuc = {}, soDong = trang.getLastRow();
  if (soDong < 2) return chiMuc;
  var maDon = trang.getRange(2, 1, soDong - 1, 1).getDisplayValues();
  for (var i = 0; i < maDon.length; i++) {
    var ma = String(maDon[i][0] || '').trim();
    if (ma && !Object.prototype.hasOwnProperty.call(chiMuc, ma)) chiMuc[ma] = i + 2;
  }
  return chiMuc;
}

/**
 * Khách hàng tra cứu trạng thái đơn bằng Mã đơn + SĐT.
 * Chỉ trả về thông tin đơn tối thiểu (không trả họ tên, địa chỉ chi tiết để bảo vệ riêng tư).
 */
function traCuuDon(d) {
  var maDon = String(d.maDon || '').trim().toUpperCase();
  var sdt = String(d.sdt || '').replace(/\s+/g, '').replace(/^\+?84/, '0');
  if (!/^(2D|LL)\d{6}-\d{3}$/.test(maDon)) return traVe({ ok: false, loi: 'Mã đơn chưa đúng định dạng (ví dụ 2D031226-123).' });
  if (!/^0(3|5|7|8|9)\d{8}$/.test(sdt)) return traVe({ ok: false, loi: 'Số điện thoại chưa đúng định dạng.' });

  var trang = layTrang();
  var n = trang.getLastRow();
  if (n < 2) return traVe({ ok: false, loi: 'Không tìm thấy đơn hàng khớp với thông tin vừa nhập.' });

  var rows = trang.getRange(2, 1, n - 1, COT.length).getDisplayValues();
  for (var i = rows.length - 1; i >= 0; i--) {
    var ma = String(rows[i][0] || '').trim().toUpperCase();
    var sdtDong = String(rows[i][3] || '').replace(/^'/, '').replace(/\s+/g, '');
    if (ma === maDon && sdtDong === sdt) {
      return traVe({
        ok: true,
        don: {
          maDon: ma,
          thoiGian: rows[i][1],
          sanPham: rows[i][7],
          soSp: Number(rows[i][10]) || 0,
          tamTinh: Number(rows[i][11]) || 0,
          phiShip: rows[i][12],
          thanhToan: rows[i][13],
          phiKhac: Number(rows[i][23]) || 0,
          phiHopQua: Number(rows[i][24]) || 0,
          tienCoc: Number(rows[i][25]) || 0,
          codConLai: Number(rows[i][26]) || 0,
          trangThai: rows[i][15] || 'Mới',
        },
      });
    }
  }
  return traVe({ ok: false, loi: 'Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại này.' });
}

function ghiYeuCau(d, ten, cot) {
  var phone = String(d.sdt || '').replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
  if (String(d.hoTen || d.nguoiLienHe || '').trim().length < 2) return traVe({ ok:false, loi:'Contact name is required' });
  if (!/^0(3|5|7|8|9)\d{8}$/.test(phone)) return traVe({ ok:false, loi:'Invalid phone number' });
  var row = ten === 'Ca nhan hoa'
    ? [d.maYC,d.thoiGian,d.hoTen,"'"+phone,d.sku||'',d.kieu,d.noiDung,d.ghiChu||'']
    : [d.maYC,d.thoiGian,d.congTy,d.nguoiLienHe,"'"+phone,d.email||'',d.soLuong,d.hanGiao,d.nganSach||'',d.inLogo,d.ghiChu||''];
  var ss=moBang(), sh=ss.getSheetByName(ten)||ss.insertSheet(ten);
  if(sh.getLastRow()===0) sh.appendRow(cot);
  sh.appendRow(row);
  if(EMAIL_BAO_DON) MailApp.sendEmail(EMAIL_BAO_DON,'[L&L] New request '+d.maYC,JSON.stringify(d,null,2));
  return traVe({ok:true,maYC:d.maYC});
}

function kiemTra(d) {
  if (!d || typeof d !== 'object') return 'Dữ liệu trống';
  if (!/^(2D|LL)\d{6}-\d{3}$/.test(d.maDon || '')) return 'Mã đơn không hợp lệ';
  if (!d.hoTen || String(d.hoTen).length > 100) return 'Thiếu họ tên';
  if (!/^0(3|5|7|8|9)\d{8}$/.test(d.sdt || '')) return 'SĐT không hợp lệ';
  if (!d.tinh || !d.xa || !d.diaChi) return 'Thiếu địa chỉ';
  if (!Array.isArray(d.dong) || d.dong.length === 0 || d.dong.length > 50) return 'Giỏ hàng trống';
  return '';
}

function layTrang() {
  var ss = moBang();
  var t = ss.getSheetByName(TEN_TRANG) || ss.insertSheet(TEN_TRANG);
  if (t.getMaxColumns() < COT.length) t.insertColumnsAfter(t.getMaxColumns(), COT.length - t.getMaxColumns());
  if (t.getLastRow() === 0) {
    t.appendRow(COT);
    t.getRange(1, 1, 1, COT.length).setFontWeight('bold').setBackground('#D6ECFA');
    t.setFrozenRows(1);
  } else if (t.getLastColumn() < COT.length) {
    // Sheet tạo từ bản cũ (14 cột) → bổ sung tiêu đề cột mới
    t.getRange(1, 1, 1, COT.length).setValues([COT]).setFontWeight('bold').setBackground('#D6ECFA');
  }
  return t;
}

function dinhDangGia(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
}

function traVe(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function moBang() {
  return MA_SHEET ? SpreadsheetApp.openById(MA_SHEET) : SpreadsheetApp.getActiveSpreadsheet();
}
