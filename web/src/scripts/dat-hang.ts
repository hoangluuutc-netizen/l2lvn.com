// Form đặt hàng: kiểm tra dữ liệu, tính tiền từ dữ liệu chuẩn, gửi đơn về Google Apps Script.
import { docGio, luuGio, layDuLieuSp, giaVN, MIEN_SHIP_TU, tonKhoCuaBienThe } from './gio-hang';
import { veSanPhamBoSung } from './sp-bo-sung';
import { PHI_DICH_VU, tinhPhiDichVu, tinhGiamTheoSoLuong } from '../lib/phi-dich-vu';
import { kiemTraMa } from '../lib/ma-giam-gia';

export interface DongDon { sku: string; ten: string; mau: string; size: string; sl: number; gia: number; thanhTien: number }
export interface Don {
  maDon: string; thoiGian: string; hoTen: string; sdt: string; tinh: string; xa: string; diaChi: string;
  ghiChu: string; thanhToan: 'COD' | 'CK'; hoaToc: boolean; hopQua: boolean; dong: DongDon[]; soSp: number; tamTinh: number; phiShip: string;
  tong: number; cheDoThu: boolean; daGui: boolean;
  phiKhac?: number; phiHopQua?: number; tienCoc?: number; codConLai?: number;
  khacTen?: string;
  maGiamGia?: string; giamMa?: number;
  dongY?: boolean;
  /** Mã đơn payOS (orderCode) — có khi đơn chuyển khoản tạo link payOS thành công */
  maPayos?: number;
  payos?: { checkoutUrl: string; bin: string; accountNumber: string; accountName: string; amount: number; description: string };
}

const ENDPOINT = import.meta.env.PUBLIC_ORDER_ENDPOINT ?? '';
const DUNG_API_DON = (import.meta.env as ImportMetaEnv & { PUBLIC_DUNG_API_DON?: string }).PUBLIC_DUNG_API_DON === '1';
export const KHOA_DON = '2dragon-don-cuoi';
const KHOA_ORDER_ID = '2dragon-order-id-dang-gui';

function taoMaDon(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `LL${p.day}${p.month}${p.year.slice(-2)}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
}
const thoiGianVN = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
};
export const chuanHoaSdt = (s: string) => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
export const sdtHopLe = (s: string) => /^0(3|5|7|8|9)\d{8}$/.test(chuanHoaSdt(s));

type DuLieuDvhc = { tinh: [number, string, [number, string][]][] };

export async function khoiTaoDatHang() {
  const form = document.querySelector<HTMLFormElement>('[data-form-dat]')!;
  const $ = <T extends Element = HTMLElement>(s: string) => form.querySelector<T>(s)!;
  const chonTinh = $<HTMLSelectElement>('select[name=tinh]');
  const chonXa = $<HTMLSelectElement>('select[name=xa]');
  const locXa = $<HTMLInputElement>('[data-loc-xa]');

  // --- Giỏ hàng & tiền (giá luôn lấy từ du-lieu-sp.json, tự cập nhật khi bấm thêm sản phẩm bổ sung) ---
  const bang = await layDuLieuSp();
  const tomTat = $('[data-tom-tat]');
  const dsBoSung = form.querySelector<HTMLElement>('[data-sp-bo-sung-ds]');
  const phiShip = 'Miễn phí';
  let dong: DongDon[] = [];
  let soSp = 0;
  let tamTinh = 0;
  let giamCombo = 0;
  let maGiamGia = '';
  const dongGiamMa = form.querySelector<HTMLElement>('[data-dong-giam-ma]');
  const oMaGiamGia = form.querySelector<HTMLInputElement>('[data-ma-giam-gia]');
  const loiMaGiamGia = form.querySelector<HTMLElement>('[data-loi-ma-giam-gia]');
  const trangThaiMa = form.querySelector<HTMLElement>('[data-trang-thai-ma]');

  const capNhatPhi = () => {
    const phi = tinhPhiDichVu({ tamTinh, soSp, maGiamGia, hopQua: Boolean(form.querySelector<HTMLInputElement>('input[name="hopQua"]')?.checked), thanhToan: form.querySelector<HTMLInputElement>('input[name="thanhToan"]:checked')?.value === 'CK' ? 'CK' : 'COD' });
    $('[data-tong-tien]').textContent = giaVN(phi.tong);
    $('[data-phi-hop-qua-so]').textContent = giaVN(phi.phiHopQua);
    $('[data-dong-phi-hop-qua]').classList.toggle('hidden', phi.phiHopQua <= 0);
    $('[data-dong-coc]').classList.toggle('hidden', phi.tienCoc <= 0);
    $('[data-tien-coc]').textContent = giaVN(phi.tienCoc);
    $('[data-cod-con-lai]').textContent = giaVN(phi.codConLai);
    dongGiamMa?.classList.toggle('hidden', phi.giamMa <= 0);
    if (dongGiamMa) dongGiamMa.querySelector('dd')!.textContent = `-${giaVN(phi.giamMa)}`;
    if (trangThaiMa) trangThaiMa.textContent = maGiamGia ? `${maGiamGia} · −5%` : '';
    form.querySelector<HTMLElement>('[data-ap-dung-ma]')?.classList.toggle('hidden', Boolean(maGiamGia));
    form.querySelector<HTMLElement>('[data-bo-ma]')?.classList.toggle('hidden', !maGiamGia);
    return phi;
  };

  const veTomTatDon = (lanDau = false) => {
    const gio = docGio().filter((d) => {
      const p = bang.get(d.sku);
      return Boolean(p && tonKhoCuaBienThe(p, d.mau) > 0);
    });
    if (!gio.length) { location.replace('/gio-hang'); return false; }
    dong = gio.map((d) => {
      const p = bang.get(d.sku)!;
      const sl = Math.min(d.sl, tonKhoCuaBienThe(p, d.mau));
      return { sku: p.sku, ten: p.ten, mau: d.mau, size: d.size, sl, gia: p.gia, thanhTien: p.gia * sl };
    });
    soSp = dong.reduce((t, d) => t + d.sl, 0);
    tamTinh = dong.reduce((t, d) => t + d.thanhTien, 0);
    giamCombo = tinhGiamTheoSoLuong(soSp);
    if (lanDau) {
      window.twoDragonPixel?.('InitiateCheckout', { content_ids: dong.map((d) => d.sku), content_type: 'product', num_items: soSp, value: tamTinh, currency: 'VND' });
    }
    tomTat.innerHTML = '';
    for (const d of dong) {
      const li = document.createElement('li');
      li.className = 'flex justify-between gap-3';
      const trai = document.createElement('span');
      trai.textContent = `${d.ten}${d.mau ? ` · ${d.mau}` : ''}${d.size ? ` · size ${d.size}` : ''} × ${d.sl}`;
      const phai = document.createElement('b');
      phai.className = 'shrink-0'; phai.textContent = giaVN(d.thanhTien);
      li.append(trai, phai);
      tomTat.append(li);
    }
    $('[data-tam-tinh]').textContent = giaVN(tamTinh);
    $('[data-dong-giam]').classList.toggle('hidden', giamCombo <= 0);
    $('[data-giam]').textContent = `-${giaVN(giamCombo)}`;
    $('[data-goi-y-giam]').classList.toggle('hidden', soSp === 0 || soSp >= PHI_DICH_VU.giamTuSoLuong);
    $('[data-phi-ship]').innerHTML = '<b class="text-xanh-700">Miễn phí</b>';
    capNhatPhi();
    veSanPhamBoSung({ dsEl: dsBoSung, bang, gio, onThem: () => veTomTatDon(false) });
    return true;
  };

  if (!veTomTatDon(true)) return;
  form.querySelector('[data-ap-dung-ma]')?.addEventListener('click', () => {
    const kq = kiemTraMa(oMaGiamGia?.value ?? '');
    if (!kq.hopLe) { if (loiMaGiamGia) { loiMaGiamGia.textContent = 'Mã giảm giá không hợp lệ hoặc đã hết hạn.'; loiMaGiamGia.classList.remove('hidden'); } return; }
    maGiamGia = kq.ma;
    if (loiMaGiamGia) loiMaGiamGia.classList.add('hidden');
    const phi = capNhatPhi();
    window.twoDragonPixel?.('InitiateCheckout', { content_ids: dong.map((d) => d.sku), content_type: 'product', num_items: soSp, value: phi.tong, currency: 'VND' });
  });
  form.querySelector('[data-bo-ma]')?.addEventListener('click', () => { maGiamGia = ''; if (oMaGiamGia) oMaGiamGia.value = ''; capNhatPhi(); });
  form.addEventListener('change', (e) => { if (['hopQua', 'thanhToan'].includes((e.target as HTMLInputElement).name)) capNhatPhi(); });

  // --- Tỉnh/thành – phường/xã ---
  let dvhc: DuLieuDvhc | null = null;
  try {
    dvhc = await fetch('/dvhc.json').then((r) => r.json());
    chonTinh.innerHTML = '<option value="">Chọn tỉnh/thành phố</option>';
    for (const [ma, ten] of dvhc!.tinh) chonTinh.add(new Option(ten, String(ma)));
    chonTinh.disabled = false;
  } catch {
    chonTinh.innerHTML = '<option value="">Không tải được danh sách — vui lòng tải lại trang</option>';
  }
  const veXa = () => {
    const t = dvhc?.tinh.find(([ma]) => String(ma) === chonTinh.value);
    const tu = locXa.value.trim().toLowerCase();
    const boDau = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
    const giu = chonXa.value;
    chonXa.innerHTML = '';
    chonXa.add(new Option(t ? 'Chọn phường/xã' : 'Chọn tỉnh/thành trước', ''));
    for (const [ma, ten] of t?.[2] ?? []) if (!tu || boDau(ten.toLowerCase()).includes(boDau(tu))) chonXa.add(new Option(ten, String(ma)));
    chonXa.value = giu;
    chonXa.disabled = !t;
    locXa.classList.toggle('hidden', !t);
  };
  chonTinh.addEventListener('change', () => { locXa.value = ''; chonXa.value = ''; veXa(); });
  locXa.addEventListener('input', veXa);

  // --- Kiểm tra dữ liệu ---
  const baoLoi = (ten: string, loi: string) => {
    const o = form.querySelector<HTMLElement>(`[name=${ten}]`);
    const c = form.querySelector<HTMLElement>(`[data-loi=${ten}]`)!;
    c.textContent = loi; c.classList.toggle('hidden', !loi);
    o?.setAttribute('aria-invalid', String(!!loi));
    o?.classList.toggle('border-red-500', !!loi);
  };
  function kiemTra() {
    const f = new FormData(form);
    const loi: [string, string][] = [
      ['hoTen', String(f.get('hoTen') ?? '').trim().length < 2 ? 'Anh/chị nhập họ tên người nhận giúp shop.' : ''],
      ['sdt', !sdtHopLe(String(f.get('sdt') ?? '')) ? 'Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).' : ''],
      ['tinh', !f.get('tinh') ? 'Chọn tỉnh/thành phố.' : ''],
      ['xa', !f.get('xa') ? 'Chọn phường/xã.' : ''],
      ['diaChi', String(f.get('diaChi') ?? '').trim().length < 3 ? 'Nhập số nhà, tên đường hoặc thôn/xóm.' : ''],
      ['dongY', f.get('dongY') !== 'on' ? 'Quý khách vui lòng đồng ý với chính sách bảo mật thông tin.' : ''],
    ];
    loi.forEach(([k, v]) => baoLoi(k, v));
    const dau = loi.find(([, v]) => v);
    if (dau) {
      const o = form.querySelector<HTMLElement>(`[name=${dau[0]}]`);
      o?.focus();
      o?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return !dau;
  }
  form.addEventListener('input', (e) => {
    const ten = (e.target as HTMLInputElement).name;
    if (ten && form.querySelector(`[data-loi=${ten}]:not(.hidden)`)) baoLoi(ten, '');
  });

  // --- Gửi đơn ---
  const nut = $<HTMLButtonElement>('[data-nut-dat]');
  const loiChung = $('[data-loi-chung]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    loiChung.classList.add('hidden');
    if (!kiemTra()) return;
    const f = new FormData(form);
    const phi = capNhatPhi();
    const don: Don = {
      maDon: taoMaDon(),
      thoiGian: thoiGianVN(),
      hoTen: String(f.get('hoTen')).trim(),
      sdt: chuanHoaSdt(String(f.get('sdt'))),
      tinh: chonTinh.selectedOptions[0].text,
      xa: chonXa.selectedOptions[0].text,
      diaChi: String(f.get('diaChi')).trim(),
      ghiChu: String(f.get('ghiChu') ?? '').trim(),
      thanhToan: f.get('thanhToan') === 'CK' ? 'CK' : 'COD',
      hoaToc: f.get('hoaToc') === 'on', hopQua: f.get('hopQua') === 'on',
      dong, soSp, tamTinh, phiShip, tong: phi.tong, phiKhac: phi.phiKhac, phiHopQua: phi.phiHopQua, tienCoc: phi.tienCoc, codConLai: phi.codConLai, maGiamGia: phi.maApDung, giamMa: phi.giamMa,
      cheDoThu: !DUNG_API_DON && !ENDPOINT,
      daGui: false,
      dongY: f.get('dongY') === 'on',
    };
    nut.disabled = true;
    nut.textContent = 'Đang gửi đơn…';
    try {
      // Chuyển khoản: thử tạo link payOS (máy chủ tự tính tiền). Chưa cấu hình / lỗi → dùng QR VietQR tĩnh như cũ.
      // API mới tạo mã đơn phía máy chủ; giữ payOS ở luồng cũ để mã không lệch mã đơn trong Sheet.
      if (don.thanhToan === 'CK' && !DUNG_API_DON && !maGiamGia && giamCombo === 0 && phi.phiKhac === 0 && phi.phiHopQua === 0) {
        try {
          const r = await fetch('/api/payos/tao-link', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maDon: don.maDon, dong: dong.map((d) => ({ sku: d.sku, sl: d.sl })) }),
          });
          const kq = await r.json().catch(() => null);
          if (r.ok && kq?.ok) {
            don.maPayos = kq.orderCode;
            don.payos = { checkoutUrl: kq.checkoutUrl, bin: kq.bin, accountNumber: kq.accountNumber, accountName: kq.accountName, amount: kq.amount, description: kq.description };
          }
        } catch { /* không có payOS → bỏ qua */ }
      }
      if (DUNG_API_DON) {
        let orderId = sessionStorage.getItem(KHOA_ORDER_ID);
        if (!orderId) { orderId = crypto.randomUUID(); sessionStorage.setItem(KHOA_ORDER_ID, orderId); }
        const r = await fetch('/api/create-order', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, website: String(f.get('website') ?? ''), dongY: f.get('dongY') === 'on', hoTen: don.hoTen, sdt: don.sdt, tinh: don.tinh, xa: don.xa, diaChi: don.diaChi, ghiChu: don.ghiChu, thanhToan: don.thanhToan, hoaToc: don.hoaToc, hopQua: don.hopQua, khacTen: '', maGiamGia, dong: dong.map((d) => ({ sku: d.sku, mau: d.mau, size: d.size, sl: d.sl })) }),
        });
        const kq = await r.json().catch(() => null);
        if (!r.ok || !kq?.ok || !kq.don) throw new Error(kq?.loi || `HTTP ${r.status}`);
        Object.assign(don, kq.don);
        don.daGui = true;
      } else if (ENDPOINT) {
        // text/plain để tránh preflight CORS với Google Apps Script
        const r = await fetch(ENDPOINT, { method: 'POST', body: JSON.stringify(don), headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
        const kq = await r.json().catch(() => ({ ok: r.ok }));
        if (!r.ok || kq.ok === false) throw new Error(kq.loi || `HTTP ${r.status}`);
        don.daGui = true;
      }
      sessionStorage.setItem(KHOA_DON, JSON.stringify(don));
      if (DUNG_API_DON) sessionStorage.removeItem(KHOA_ORDER_ID);
      luuGio([]);
      location.href = '/cam-on';
    } catch (err) {
      console.error(err);
      nut.disabled = false;
      nut.textContent = 'Đặt hàng';
      loiChung.textContent = 'Chưa gửi được đơn. Anh/chị thử lại, hoặc nhắn Zalo/gọi 035.345.8838 để L&L lên đơn giúp.';
      loiChung.classList.remove('hidden');
    }
  });
}
