import { json } from '../../lib-server/payos.ts';
import { layTonKhoPancake, taoDonPancake, type DonPancake } from '../../lib-server/pancake.ts';
import { tinhPhiDichVu } from '../../src/lib/phi-dich-vu.ts';
import { tinhGiamTheoSoLuong } from '../../src/lib/phi-dich-vu.ts';

interface KV { get<T = unknown>(key: string, type?: 'json'): Promise<T | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>; list(options?: { prefix?: string; cursor?: string }): Promise<{ keys: { name: string }[]; list_complete: boolean; cursor?: string }> }
interface Env { DON_KV?: KV; PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string; PUBLIC_ORDER_ENDPOINT?: string; APPS_SCRIPT_SECRET?: string; DAT_HANG?: string }
interface YeuCau { orderId?: string; website?: string; lp?: string; nguon?: string; uuDai?: string; dongY?: boolean; hoTen?: string; sdt?: string; tinh?: string; xa?: string; diaChi?: string; ghiChu?: string; khacTen?: string; maGiamGia?: string; thanhToan?: string; hoaToc?: boolean; hopQua?: boolean; dong?: { sku?: string; mau?: string; size?: string; sl?: number }[] }
const SDT = /^0(3|5|7|8|9)\d{8}$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const hai = (n: number) => String(n).padStart(2, '0');
const ngayGioVN = (d = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d);
  return Object.fromEntries(parts.map((p) => [p.type, p.value]));
};
export const thoiGianVN = (d = new Date()) => { const p = ngayGioVN(d); return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`; };
export const taoMaDon = (d = new Date(), n = crypto.getRandomValues(new Uint16Array(1))[0] % 1000) => { const p = ngayGioVN(d); return `LL${p.day}${p.month}${p.year.slice(-2)}-${String(n).padStart(3, '0')}`; };
const fail = (loi: string, truong: string, status = 400) => json({ ok: false, loi, truong }, status);
const chuanSdt = (s: string) => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
const norm = (s: string) => s.trim().toLocaleLowerCase('vi');
const safeGet = async <T>(kv: KV | undefined, key: string): Promise<T | null> => { try { return kv ? await kv.get<T>(key, 'json') : null; } catch { console.warn('DON_KV get thất bại'); return null; } };
const safePut = async (kv: KV | undefined, key: string, value: unknown, expirationTtl?: number) => { try { if (kv) await kv.put(key, JSON.stringify(value), expirationTtl ? { expirationTtl } : undefined); return true; } catch { console.warn('DON_KV put thất bại'); return false; } };
const tonGop = async (kv: KV | undefined): Promise<Record<string, number>> => {
  const saved = await safeGet<{ ton?: Record<string, number> }>(kv, 'ton:_tat_ca');
  if (saved?.ton && typeof saved.ton === 'object') return saved.ton;
  const old: Record<string, number> = {};
  if (!kv) return old;
  try {
    let cursor: string | undefined;
    do { const page = await kv.list({ prefix: 'ton:', cursor }); for (const x of page.keys) { if (x.name === 'ton:_tat_ca') continue; const value = await safeGet<number>(kv, x.name); if (typeof value === 'number') old[x.name.slice(4)] = value; } cursor = page.list_complete ? undefined : page.cursor; } while (cursor);
  } catch { console.warn('DON_KV list thất bại'); }
  return old;
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (env.DAT_HANG === '0') return json({ ok: false, loi: 'L&L đang nhận đơn qua Zalo/điện thoại.', truong: 'don' }, 403);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 64_000) return fail('Dữ liệu đơn hàng quá lớn.', 'dong', 413);
  let yc: YeuCau;
  try { const raw = await request.text(); if (raw.length > 64_000) return fail('Dữ liệu đơn hàng quá lớn.', 'dong', 413); yc = JSON.parse(raw); }
  catch { return fail('Dữ liệu gửi lên không hợp lệ.', 'dong'); }
  if (!yc || typeof yc !== 'object') return fail('Dữ liệu gửi lên không hợp lệ.', 'dong');
  if (String(yc.website ?? '').trim()) return json({ ok: true });
  if (yc.dongY !== true) return fail('Quý khách vui lòng xác nhận đồng ý với chính sách bảo mật thông tin.', 'dongY');
  if (!yc.orderId || !uuid.test(yc.orderId)) return fail('Mã phiên đặt hàng không hợp lệ. Vui lòng tải lại trang.', 'orderId');
  const kvKey = `don:${yc.orderId}`;
  let retryDon: (DonPancake & Record<string, any>) | null = null;
  {
    const cu = await safeGet<any>(env.DON_KV, kvKey);
    if (cu?.trangThai === 'xong') return json({ ...cu.ketQua, trung: true });
    if (cu?.trangThai === 'dang-xu-ly') return json({ ok: false, loi: 'Đơn đang được xử lý. Anh/chị chờ ít phút rồi tra cứu mã đơn.', truong: 'orderId' }, 409);
    if (cu?.trangThai === 'sheet-loi' && cu.don) retryDon = cu.don;
  }
  const hoTen = String(yc.hoTen ?? '').trim(), sdt = chuanSdt(String(yc.sdt ?? ''));
  const tinh = String(yc.tinh ?? '').trim(), xa = String(yc.xa ?? '').trim(), diaChi = String(yc.diaChi ?? '').trim();
  if (hoTen.length < 2 || hoTen.length > 100) return fail('Anh/chị nhập họ tên từ 2 đến 100 ký tự.', 'hoTen');
  if (!SDT.test(sdt)) return fail('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).', 'sdt');
  if (diaChi.length < 3 || diaChi.length > 250) return fail('Địa chỉ cần từ 3 đến 250 ký tự.', 'diaChi');
  if (String(yc.ghiChu ?? '').length > 1000) return fail('Ghi chú quá dài.', 'ghiChu');
  const khacTen = String(yc.khacTen ?? '').trim();
  if (khacTen.length > 20) return fail('Nội dung khắc tên tối đa 20 ký tự.', 'khacTen');
  if (!['COD', 'CK'].includes(String(yc.thanhToan))) return fail('Phương thức thanh toán chưa hợp lệ.', 'thanhToan');
  if (!Array.isArray(yc.dong) || yc.dong.length < 1 || yc.dong.length > 20) return fail('Giỏ hàng cần từ 1 đến 20 dòng sản phẩm.', 'dong');
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip && env.DON_KV) {
    const key = `gioi-han:${ip}`;
    const current = await safeGet<{ count: number; start: number }>(env.DON_KV, key);
    const nowMs = Date.now();
    if (current && nowMs - current.start < 600_000 && current.count >= 5) return json({ ok: false, loi: 'Quý khách vui lòng chờ ít phút rồi gửi lại đơn.', truong: 'don' }, 429);
    await safePut(env.DON_KV, key, current && nowMs - current.start < 600_000 ? { count: current.count + 1, start: current.start } : { count: 1, start: nowMs }, 600);
  }
  const dvhc = await fetch(new URL('/dvhc.json', new URL(request.url).origin)).then((r) => r.ok ? r.json() : null).catch(() => null) as any;
  const province = dvhc?.tinh?.find((p: any[]) => norm(String(p?.[1])) === norm(tinh));
  if (!province) return fail('Tỉnh/thành phố không có trong danh mục hiện hành.', 'tinh');
  if (!province[2]?.some((w: any[]) => norm(String(w?.[1])) === norm(xa))) return fail('Phường/xã không thuộc tỉnh/thành đã chọn.', 'xa');

  const products = await fetch(new URL('/du-lieu-sp.json', new URL(request.url).origin)).then((r) => r.ok ? r.json() : null).catch(() => null) as any[] | null;
  if (!products) return json({ ok: false, loi: 'Chưa tải được danh sách sản phẩm. Anh/chị thử lại sau.', truong: 'don' }, 502);
  const map = new Map(products.map((p) => [p.sku, p]));
  const items: DonPancake['dong'] = [];
  let tamTinh = 0;
  let tonPancakeLive: Record<string, number> | null = null;
  const layTonTuPancakeNeuCan = async () => {
    if (tonPancakeLive !== null) return tonPancakeLive;
    const kq = await layTonKhoPancake(env);
    tonPancakeLive = kq.ok ? kq.ton : {};
    if (kq.ok && env.DON_KV) {
      const now = Date.now();
      const changed = JSON.stringify(Object.fromEntries(Object.entries(stockCache).sort())) !== JSON.stringify(Object.fromEntries(Object.entries(kq.ton).sort()));
      const last = Number(await safeGet<number>(env.DON_KV, '_ton_dong_bo_luc') ?? 0);
      if (changed || now - last > 600_000) await safePut(env.DON_KV, 'ton:_tat_ca', { ton: kq.ton, luc: now });
      if (changed || now - last > 60_000) await safePut(env.DON_KV, '_ton_dong_bo_luc', now);
    }
    return tonPancakeLive;
  };
  const demand = new Map<string, number>();
  for (const d of yc.dong) {
    const p = map.get(String(d?.sku ?? ''));
    if (!p) continue;
    const mau = p.mau.find((x: string) => norm(x) === norm(String(d?.mau ?? '').trim())) ?? '';
    const size = p.size.find((x: string) => norm(x) === norm(String(d?.size ?? '').trim())) ?? '';
    const key = `${p.sku}|${mau}|${size}`;
    demand.set(key, (demand.get(key) ?? 0) + Number(d?.sl));
  }
  const stockCache = await tonGop(env.DON_KV);
  for (let i = 0; i < yc.dong.length; i++) {
    const d = yc.dong[i];
    const p = map.get(String(d?.sku ?? ''));
    if (!p) return fail('Sản phẩm trong giỏ không còn hợp lệ.', `dong.${i}.sku`);
    if (khacTen && p.khacTen !== true) return fail('Sản phẩm này không hỗ trợ khắc tên.', 'khacTen');
    const mauNhap = String(d.mau ?? '').trim(), sizeNhap = String(d.size ?? '').trim();
    const mau = p.mau.find((x: string) => norm(x) === norm(mauNhap)) ?? '';
    const size = p.size.find((x: string) => norm(x) === norm(sizeNhap)) ?? '';
    if (p.mau.length ? !mau : !!mauNhap) return fail('Màu sản phẩm không hợp lệ.', `dong.${i}.mau`);
    if (p.size.length ? !size : !!sizeNhap) return fail('Size sản phẩm không hợp lệ.', `dong.${i}.size`);
    if (['giày', 'dép', 'giay', 'dep'].includes(String(p.danhMuc ?? '').toLocaleLowerCase('vi')) && !size) return fail('Anh/chị chọn size cho sản phẩm này.', `dong.${i}.size`);
    const sl = Number(d.sl);
    if (!Number.isInteger(sl) || sl < 1) return fail('Số lượng vượt tồn kho hiện có.', `dong.${i}.sl`);
    if (!retryDon) {
      // Lấy Pancake POS làm gốc tồn kho (DON_KV từ webhook hoặc gọi trực tiếp Pancake); chỉ dùng CSV khi POS chưa cấu hình.
      const khoa = `${p.sku}|${mau}|${size}`;
      let tonPos: number | null = typeof stockCache[khoa] === 'number' ? stockCache[khoa] : null;
      if (tonPos === null && env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID) {
        const live = await layTonTuPancakeNeuCan();
        if (typeof live[khoa] === 'number' && Number.isInteger(live[khoa])) tonPos = live[khoa];
      }
      if (tonPos !== null) {
        if (!Number.isInteger(tonPos) || (demand.get(khoa) ?? sl) > tonPos) return fail('Mẫu/size này hiện không đủ tồn kho.', `dong.${i}.sl`);
      } else {
        const bienTheMau = Array.isArray(p.bienThe) ? p.bienThe.find((b: any) => norm(String(b?.mau ?? '')) === norm(mau)) : null;
        const tonToiDa = typeof bienTheMau?.tonKho === 'number' ? bienTheMau.tonKho : p.tonKho;
        if ((demand.get(khoa) ?? sl) > tonToiDa) return fail('Số lượng vượt tồn kho hiện có.', `dong.${i}.sl`);
      }
    }
    items.push({ sku: p.sku, ten: p.ten, mau, size, sl, gia: p.gia });
    tamTinh += p.gia * sl;
  }

  await safePut(env.DON_KV, kvKey, { trangThai: 'dang-xu-ly', luc: Date.now() }, 600);

  const now = new Date();
  const soSp = items.reduce((n, d) => n + d.sl, 0);
  const thanhToan = yc.thanhToan as 'COD' | 'CK';
  const giamCombo = tinhGiamTheoSoLuong(soSp);
  const phi = tinhPhiDichVu({ tamTinh, soSp, khacTen, hopQua: yc.hopQua === true, thanhToan, maGiamGia: yc.maGiamGia, thoiDiem: now });
  const maLoi = yc.maGiamGia?.trim() && !phi.maApDung ? 'Mã giảm giá không hợp lệ hoặc đã hết hạn.' : '';
  const ghiChu = [String(yc.ghiChu ?? '').trim(), khacTen ? `Khắc tên: "${khacTen}"` : ''].filter(Boolean).join(' | ');
  const nguon = String(yc.nguon ?? '').trim().slice(0, 200);
  const uuDai = String(yc.uuDai ?? '').trim().slice(0, 300);
  const don: DonPancake & Record<string, any> = retryDon ?? {
    orderId: yc.orderId, maDon: '', thoiGian: thoiGianVN(now),
    hoTen, sdt, tinh, xa, diaChi, ghiChu, khacTen, thanhToan,
    hoaToc: yc.hoaToc === true, hopQua: yc.hopQua === true, dong: items.map((d) => ({ ...d, thanhTien: d.gia * d.sl })),
    soSp, tamTinh, giamCombo, phiShip: 'Miễn phí', tong: phi.tong, phiKhac: phi.phiKhac, phiHopQua: phi.phiHopQua, tienCoc: phi.tienCoc, codConLai: phi.codConLai, maGiamGia: phi.maApDung, giamMa: phi.giamMa,
    ...(nguon ? { nguon } : {}), ...(uuDai ? { uuDai } : {}),
    cheDoThu: !env.PUBLIC_ORDER_ENDPOINT && !(env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID), daGui: false,
    dongYLuc: now.toISOString(),
  };
  if (!retryDon) {
    for (let i = 0; i < 8; i++) {
      const maDon = taoMaDon(now);
      if (env.DON_KV) {
        const held = await safeGet<boolean>(env.DON_KV, `ma:${maDon}`);
        if (held) continue;
        if (!await safePut(env.DON_KV, `ma:${maDon}`, true, 2 * 24 * 60 * 60)) { don.maDon = maDon; break; }
      }
      don.maDon = maDon; break;
    }
    if (!don.maDon) don.maDon = taoMaDon(now);
  }
  let posOk = Boolean(retryDon?.maPancake);
  if (!retryDon) {
    let pos: { ok: true; maPancake: string } | { ok: false } = { ok: false };
    if (env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID) pos = await taoDonPancake(don, env);
    posOk = pos.ok;
    don.maPancake = pos.ok ? pos.maPancake : '';
    don.dayPos = pos.ok ? 'Đã đẩy POS' : (env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID ? 'Chưa đẩy POS' : 'Chưa cấu hình POS');
    if (pos.ok) don.daGui = true;
  }

  // Google Sheet chỉ nhận bản sao 1 chiều để theo dõi đơn hàng — không bao giờ làm hỏng hoặc ghi đè đơn đã đẩy Pancake POS.
  let daGuiSheet = false;
  let sheetLoi = false;
  if (env.PUBLIC_ORDER_ENDPOINT) {
    try {
      const r = await fetch(env.PUBLIC_ORDER_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(don) });
      const kq = await r.json().catch(() => null) as any;
      if (!r.ok || kq?.ok === false) throw new Error('Apps Script từ chối ghi đơn');
      daGuiSheet = true;
      don.daGui = true;
    } catch {
      sheetLoi = true;
    }
  }

  if (sheetLoi && !posOk) {
    await safePut(env.DON_KV, kvKey, { trangThai: 'sheet-loi', don, luc: Date.now() }, 7 * 24 * 60 * 60);
    return json({ ok: false, loi: 'Chưa ghi được đơn. Anh/chị thử lại sau ít phút.', truong: 'don' }, 502);
  }

  const ketQua = { ok: true, maDon: don.maDon, don, maPancake: don.maPancake || null, dayPos: don.dayPos, daGuiSheet };
  await safePut(env.DON_KV, kvKey, { trangThai: 'xong', ketQua, maDon: don.maDon, sdtCuoi: sdt.slice(-4), luc: Date.now() }, 7 * 24 * 60 * 60);
  if (posOk && env.DON_KV) {
    await safePut(env.DON_KV, `trangthai:${don.maDon}`, { maDon: don.maDon, sdtCuoi: sdt.slice(-4), trangThai: 'Mới', thoiGian: don.thoiGian }, 90 * 24 * 60 * 60);
    const stock = await tonGop(env.DON_KV);
    let changed = false;
    for (const d of items) { const k = `${d.sku}|${d.mau}|${d.size}`; if (Number.isInteger(stock[k])) { stock[k] = Math.max(0, stock[k] - d.sl); changed = true; } }
    if (changed) await safePut(env.DON_KV, 'ton:_tat_ca', { ton: stock, luc: Date.now() });
  }
  return json({ ...ketQua, ...(maLoi ? { maLoi } : {}) });
};
