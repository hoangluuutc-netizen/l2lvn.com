import { json } from '../../lib-server/payos.ts';
import { layTonKhoPancake, taoDonPancake, type DonPancake } from '../../lib-server/pancake.ts';
import { tinhPhiDichVu } from '../../src/lib/phi-dich-vu.ts';
import { tinhGiamTheoSoLuong } from '../../src/lib/phi-dich-vu.ts';

interface KV { get<T = unknown>(key: string, type?: 'json'): Promise<T | null>; put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void> }
interface Env { DON_KV?: KV; PANCAKE_API_KEY?: string; PANCAKE_SHOP_ID?: string; PUBLIC_ORDER_ENDPOINT?: string; APPS_SCRIPT_SECRET?: string; DAT_HANG?: string }
interface YeuCau { orderId?: string; lp?: string; nguon?: string; uuDai?: string; dongY?: boolean; hoTen?: string; sdt?: string; tinh?: string; xa?: string; diaChi?: string; ghiChu?: string; khacTen?: string; maGiamGia?: string; thanhToan?: string; hoaToc?: boolean; hopQua?: boolean; dong?: { sku?: string; mau?: string; size?: string; sl?: number }[] }
const SDT = /^0(3|5|7|8|9)\d{8}$/;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const hai = (n: number) => String(n).padStart(2, '0');
const taoMaDon = (d = new Date()) => `LL${hai(d.getDate())}${hai(d.getMonth() + 1)}${String(d.getFullYear()).slice(-2)}-${String(crypto.getRandomValues(new Uint16Array(1))[0] % 1000).padStart(3, '0')}`;
const fail = (loi: string, truong: string, status = 400) => json({ ok: false, loi, truong }, status);
const chuanSdt = (s: string) => s.replace(/[\s.\-()]/g, '').replace(/^\+?84/, '0');
const norm = (s: string) => s.trim().toLocaleLowerCase('vi');
const dongKey = (sku: string, mau: string, size: string) => `ton:${sku}|${mau}|${size}`;

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (env.DAT_HANG === '0') return json({ ok: false, loi: 'L&L đang nhận đơn qua Zalo/điện thoại.', truong: 'don' }, 403);
  const len = Number(request.headers.get('content-length') || 0);
  if (len > 64_000) return fail('Dữ liệu đơn hàng quá lớn.', 'dong', 413);
  let yc: YeuCau;
  try { const raw = await request.text(); if (raw.length > 64_000) return fail('Dữ liệu đơn hàng quá lớn.', 'dong', 413); yc = JSON.parse(raw); }
  catch { return fail('Dữ liệu gửi lên không hợp lệ.', 'dong'); }
  if (!yc || typeof yc !== 'object') return fail('Dữ liệu gửi lên không hợp lệ.', 'dong');
  if (yc.dongY !== true) return fail('Quý khách vui lòng xác nhận đồng ý với chính sách bảo mật thông tin.', 'dongY');
  if (!yc.orderId || !uuid.test(yc.orderId)) return fail('Mã phiên đặt hàng không hợp lệ. Vui lòng tải lại trang.', 'orderId');
  const kvKey = `don:${yc.orderId}`;
  let retryDon: (DonPancake & Record<string, any>) | null = null;
  if (env.DON_KV) {
    const cu = await env.DON_KV.get<any>(kvKey, 'json');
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
      await Promise.all([
        ...Object.entries(kq.ton).map(([k, q]) => env.DON_KV!.put(`ton:${k}`, JSON.stringify(q))),
        env.DON_KV.put('_ton_dong_bo_luc', JSON.stringify(Date.now())),
      ]);
    }
    return tonPancakeLive;
  };
  for (let i = 0; i < yc.dong.length; i++) {
    const d = yc.dong[i];
    const p = map.get(String(d?.sku ?? ''));
    if (!p) return fail('Sản phẩm trong giỏ không còn hợp lệ.', `dong.${i}.sku`);
    if (khacTen && p.khacTen !== true) return fail('Sản phẩm này không hỗ trợ khắc tên.', 'khacTen');
    const mau = String(d.mau ?? '').trim(), size = String(d.size ?? '').trim();
    if (p.mau.length ? !p.mau.some((x: string) => norm(x) === norm(mau)) : !!mau) return fail('Màu sản phẩm không hợp lệ.', `dong.${i}.mau`);
    if (p.size.length ? !p.size.some((x: string) => norm(x) === norm(size)) : !!size) return fail('Size sản phẩm không hợp lệ.', `dong.${i}.size`);
    if (['giày', 'dép', 'giay', 'dep'].includes(String(p.danhMuc ?? '').toLocaleLowerCase('vi')) && !size) return fail('Anh/chị chọn size cho sản phẩm này.', `dong.${i}.size`);
    const sl = Number(d.sl);
    if (!Number.isInteger(sl) || sl < 1) return fail('Số lượng vượt tồn kho hiện có.', `dong.${i}.sl`);
    if (!retryDon) {
      // Lấy Pancake POS làm gốc tồn kho (DON_KV từ webhook hoặc gọi trực tiếp Pancake); chỉ dùng CSV khi POS chưa cấu hình.
      const khoa = `${p.sku}|${mau}|${size}`;
      let tonPos: number | null = env.DON_KV ? await env.DON_KV.get<number>(dongKey(p.sku, mau, size), 'json') : null;
      if (tonPos === null && env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID) {
        const live = await layTonTuPancakeNeuCan();
        if (typeof live[khoa] === 'number' && Number.isInteger(live[khoa])) tonPos = live[khoa];
      }
      if (tonPos !== null) {
        if (!Number.isInteger(tonPos) || sl > tonPos) return fail('Mẫu/size này hiện không đủ tồn kho.', `dong.${i}.sl`);
      } else {
        const bienTheMau = Array.isArray(p.bienThe) ? p.bienThe.find((b: any) => norm(String(b?.mau ?? '')) === norm(mau)) : null;
        const tonToiDa = typeof bienTheMau?.tonKho === 'number' ? bienTheMau.tonKho : p.tonKho;
        if (sl > tonToiDa) return fail('Số lượng vượt tồn kho hiện có.', `dong.${i}.sl`);
      }
    }
    items.push({ sku: p.sku, ten: p.ten, mau, size, sl, gia: p.gia });
    tamTinh += p.gia * sl;
  }

  if (env.DON_KV) {
    await env.DON_KV.put(kvKey, JSON.stringify({ trangThai: 'dang-xu-ly', luc: Date.now() }), { expirationTtl: 600 });
  }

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
    orderId: yc.orderId, maDon: taoMaDon(now), thoiGian: `${hai(now.getDate())}/${hai(now.getMonth() + 1)}/${now.getFullYear()} ${hai(now.getHours())}:${hai(now.getMinutes())}`,
    hoTen, sdt, tinh, xa, diaChi, ghiChu, khacTen, thanhToan,
    hoaToc: yc.hoaToc === true, hopQua: yc.hopQua === true, dong: items.map((d) => ({ ...d, thanhTien: d.gia * d.sl })),
    soSp, tamTinh, giamCombo, phiShip: 'Miễn phí', tong: phi.tong, phiKhac: phi.phiKhac, phiHopQua: phi.phiHopQua, tienCoc: phi.tienCoc, codConLai: phi.codConLai, maGiamGia: phi.maApDung, giamMa: phi.giamMa,
    ...(nguon ? { nguon } : {}), ...(uuDai ? { uuDai } : {}),
    cheDoThu: !env.PUBLIC_ORDER_ENDPOINT && !(env.PANCAKE_API_KEY && env.PANCAKE_SHOP_ID), daGui: false,
    dongYLuc: now.toISOString(),
  };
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
    if (env.DON_KV) await env.DON_KV.put(kvKey, JSON.stringify({ trangThai: 'sheet-loi', don, luc: Date.now() }), { expirationTtl: 7 * 24 * 60 * 60 });
    return json({ ok: false, loi: 'Chưa ghi được đơn. Anh/chị thử lại sau ít phút.', truong: 'don' }, 502);
  }

  const ketQua = { ok: true, maDon: don.maDon, don, maPancake: don.maPancake || null, dayPos: don.dayPos, daGuiSheet };
  if (env.DON_KV) {
    await env.DON_KV.put(kvKey, JSON.stringify({ trangThai: 'xong', ketQua, maDon: don.maDon, sdtCuoi: sdt.slice(-4), luc: Date.now() }), { expirationTtl: 7 * 24 * 60 * 60 });
    if (posOk) {
      await env.DON_KV.put(`trangthai:${don.maDon}`, JSON.stringify({ maDon: don.maDon, sdtCuoi: sdt.slice(-4), trangThai: 'Mới', thoiGian: don.thoiGian }), { expirationTtl: 90 * 24 * 60 * 60 });
      // Giảm ngay tồn kho đệm trong DON_KV trước khi webhook Pancake gửi về
      for (const d of items) {
        const k = dongKey(d.sku, d.mau, d.size);
        const cu = await env.DON_KV.get<number>(k, 'json');
        if (typeof cu === 'number' && Number.isInteger(cu)) {
          await env.DON_KV.put(k, JSON.stringify(Math.max(0, cu - d.sl)));
        }
      }
    }
  }
  return json({ ...ketQua, ...(maLoi ? { maLoi } : {}) });
};
