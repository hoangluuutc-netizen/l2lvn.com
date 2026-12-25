// Logic tương tác cho Landing Page 1 sản phẩm: đổi ảnh, thử khắc tên, tính combo tự động, bắt UTM, gửi đơn 1 bước & Meta Pixel.
import { KHOA_DON, chuanHoaSdt, sdtHopLe, type Don } from './dat-hang';
import { giaVN, layDuLieuSp, type SpRutGon } from './gio-hang';
import { timBienTheTheoMau } from './bien-the-mau';
import { veSanPhamMuaKemLP } from './sp-bo-sung';
import { type QuyTacComboLP } from '../lib/landing-pages';
import { kiemTraMa } from '../lib/ma-giam-gia';
import {
  boMuaKem,
  datSoLuongMuaKem,
  doiMauMuaKem,
  themMuaKem,
  tinhTongDonLP,
  type DongMuaKem,
} from '../lib/don-lp';

const ENDPOINT = import.meta.env.PUBLIC_ORDER_ENDPOINT ?? '';
const DUNG_API_DON = (import.meta.env as ImportMetaEnv & { PUBLIC_DUNG_API_DON?: string }).PUBLIC_DUNG_API_DON === '1';
const KHOA_UTM = 'l2l-utm-v1';
const KHOA_ORDER_ID_LP = 'l2l-lp-order-id-dang-gui';

type DuLieuDvhc = { tinh: [number, string, [number, string][]][] };

interface BienTheLP {
  mau: string;
  slug: string;
  maMau: string;
  tonKho: number;
  anh: { src: string; srcset: string; thumbSrcset: string; vuong: boolean }[];
}

interface CauHinhFormLP {
  sku: string;
  ten: string;
  giaBan: number;
  mauMacDinh: string;
  slug: string;
  combo: QuyTacComboLP;
  bienThe?: BienTheLP[];
  metaPixelId?: string;
}

function taoMaDon(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `LL${p.day}${p.month}${p.year.slice(-2)}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
}
const thoiGianVN = (d = new Date()) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}/${p.month}/${p.year} ${p.hour}:${p.minute}`;
};

function docVaLuuUtm(slug: string): string {
  const params = new URLSearchParams(location.search);
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'];
  const cap: string[] = [];
  for (const k of keys) {
    const v = params.get(k)?.trim();
    if (v) cap.push(`${k}=${k === 'fbclid' ? v.slice(0, 16) : v}`);
  }
  if (cap.length) {
    const str = `/mua/${slug} | ${cap.join('&')}`;
    try { sessionStorage.setItem(KHOA_UTM, str); } catch {}
    return str;
  }
  try {
    const cu = sessionStorage.getItem(KHOA_UTM);
    if (cu) return cu;
  } catch {}
  return `/mua/${slug}`;
}

export async function khoiTaoLandingPage() {
  const root = document.querySelector<HTMLElement>('[data-lp-root]');
  if (!root) return;
  const cfg = JSON.parse(root.dataset.lpConfig || '{}') as CauHinhFormLP;
  const nguonUtm = docVaLuuUtm(cfg.slug);

  // Meta Pixel ViewContent ngay khi vào Landing Page
  window.twoDragonPixel?.('ViewContent', {
    content_ids: [cfg.sku],
    content_name: cfg.ten,
    content_type: 'product',
    value: cfg.giaBan,
    currency: 'VND',
  });

  // --- 1. Gallery ảnh thật & đổi ảnh theo màu biến thể ---
  const anhChinh = root.querySelector<HTMLImageElement>('[data-lp-anh-chinh]');
  const thuVienLp = root.querySelector<HTMLElement>('[data-lp-thu-vien]');
  const anhSticky = root.querySelector<HTMLImageElement>('[data-lp-sticky-anh]');
  const elTenMauLp = root.querySelector<HTMLElement>('[data-lp-ten-mau]');
  const elHetMauLp = root.querySelector<HTMLElement>('[data-lp-het-mau]');
  const dsNutMauHero = [...root.querySelectorAll<HTMLButtonElement>('[data-lp-mau]')];

  const datAnhChinhLp = (src: string, srcset: string, vuong: boolean) => {
    if (!anhChinh || !src) return;
    anhChinh.src = src;
    if (srcset) {
      anhChinh.srcset = srcset;
      anhChinh.sizes = '(max-width: 768px) 100vw, 48vw';
    } else {
      anhChinh.removeAttribute('srcset');
      anhChinh.removeAttribute('sizes');
    }
    anhChinh.classList.toggle('object-contain', vuong);
    anhChinh.classList.toggle('bg-white', vuong);
    anhChinh.classList.toggle('object-cover', !vuong);
  };

  const ganSuKienThumbLp = () => {
    const dsThumb = [...root.querySelectorAll<HTMLButtonElement>('[data-lp-thumb]')];
    dsThumb.forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.lpThumb ?? '';
        datAnhChinhLp(src, btn.dataset.lpSrcset ?? '', btn.dataset.lpVuong === '1');
        dsThumb.forEach((b) => {
          const active = b === btn;
          b.setAttribute('aria-pressed', String(active));
          b.classList.toggle('border-trang', active);
          b.classList.toggle('border-white/20', !active);
        });
      });
    });
  };
  ganSuKienThumbLp();

  // --- 2. Mô phỏng khắc tên tương tác & gắn thẳng vào Form ---
  const oThuKhac = root.querySelector<HTMLInputElement>('[data-lp-thu-khac]');
  const xemKhac = root.querySelector<HTMLElement>('[data-lp-xem-khac]');
  const nutGanKhac = root.querySelector<HTMLButtonElement>('[data-lp-gan-khac]');
  const form = root.querySelector<HTMLFormElement>('[data-lp-form]')!;
  const oKhacForm = form.querySelector<HTMLInputElement>('input[name="khacTen"]');
  const chiTietTuyChon = form.querySelector<HTMLDetailsElement>('[data-lp-tuy-chon]');
  const moTuyChonNeuCoGiaTri = () => {
    if (!chiTietTuyChon) return;
    const coKhac = Boolean(oKhacForm?.value.trim());
    const coHopQua = Boolean(form.querySelector<HTMLInputElement>('input[name="hopQua"]')?.checked);
    const coHoaToc = Boolean(form.querySelector<HTMLInputElement>('input[name="hoaToc"]')?.checked);
    const coGhiChu = Boolean(form.querySelector<HTMLInputElement>('input[name="ghiChu"]')?.value.trim());
    if (coKhac || coHopQua || coHoaToc || coGhiChu) {
      chiTietTuyChon.open = true;
    }
  };
  moTuyChonNeuCoGiaTri();
  oThuKhac?.addEventListener('input', () => {
    const v = oThuKhac.value.trim();
    if (xemKhac) xemKhac.textContent = v || 'Tên của anh/chị';
  });
  nutGanKhac?.addEventListener('click', () => {
    const v = (oThuKhac?.value ?? '').trim();
    if (oKhacForm && v) oKhacForm.value = v;
    moTuyChonNeuCoGiaTri();
    document.getElementById('dat-hang-ngay')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => oKhacForm?.focus(), 400);
  });

  // --- 3. Chọn gói số lượng & tự tính tiền combo ---
  const $ = <T extends Element = HTMLElement>(s: string) => form.querySelector<T>(s)!;
  let bienTheDangChon: BienTheLP | null = cfg.bienThe?.[0] ?? null;
  const oSl = $<HTMLInputElement>('input[name="soLuong"]');
  const nutGiam = $<HTMLButtonElement>('[data-sl-giam]');
  const nutTang = $<HTMLButtonElement>('[data-sl-tang]');
  const dsGoi = [...form.querySelectorAll<HTMLButtonElement>('[data-goi-sl]')];
  const elTamTinh = $('[data-lp-tam-tinh]');
  const elDongGiam = $('[data-lp-dong-giam]');
  const elGiamSo = $('[data-lp-giam-so]');
  const elTong = $('[data-lp-tong]');
  const elPhiKhac = $('[data-lp-phi-khac]');
  const elPhiHopQua = $('[data-lp-phi-hop-qua]');
  const elDongKhac = $('[data-lp-dong-khac]');
  const elDongHopQua = $('[data-lp-dong-hop-qua]');
  const elCoc = $('[data-lp-coc]');
  const elCodConLai = $('[data-lp-cod-con-lai]');
  const elDongCoc = $('[data-lp-dong-coc]');
  const elThanhToanCopy = $('[data-lp-thanh-toan-copy]');
  const elNutDat = $<HTMLButtonElement>('[data-lp-nut-dat]');
  const elTomTatDong = form.querySelector<HTMLElement>('[data-lp-tom-tat-dong]');
  const elKhungMuaKem = document.querySelector<HTMLElement>('[data-lp-mua-kem]');
  const elDsMuaKem = document.querySelector<HTMLElement>('[data-lp-mua-kem-ds]');
  const elLoiMoiMuaThem = document.querySelector<HTMLElement>('[data-lp-loi-moi-mua-them]');
  const stickyGia = document.querySelector<HTMLElement>('[data-sticky-gia]');
  const elSheetSlHien = form.querySelector<HTMLElement>('[data-sheet-sl-hien]');
  const elSheetGia = form.querySelector<HTMLElement>('[data-sheet-tom-tat-gia]');
  const nutSheetGiam = form.querySelector<HTMLButtonElement>('[data-sheet-sl-giam]');
  const nutSheetTang = form.querySelector<HTMLButtonElement>('[data-sheet-sl-tang]');
  let maGiamGia = '';
  const oMaGiamGia = form.querySelector<HTMLInputElement>('[data-lp-ma-giam-gia]');
  const loiMaGiamGia = form.querySelector<HTMLElement>('[data-lp-loi-ma]');
  const rowGiamMa = form.querySelector<HTMLElement>('[data-lp-dong-ma]');
  const trangThaiMa = form.querySelector<HTMLElement>('[data-lp-trang-thai-ma]');

  let muaKem: DongMuaKem[] = [];
  let bangSp: Map<string, SpRutGon> | null = null;
  const mauMuaKemChon = new Map<string, string>();

  const layMauChinh = () =>
    form.querySelector<HTMLInputElement>('input[name="mau"]:checked')?.value.trim() || cfg.mauMacDinh;

  const layThanhToan = (): 'COD' | 'CK' =>
    form.querySelector<HTMLInputElement>('input[name="thanhToan"]:checked')?.value === 'CK' ? 'CK' : 'COD';

  const tinhTrangThaiDon = (slOverride?: number) => {
    const sl = typeof slOverride === 'number' ? slOverride : Number(oSl.value);
    return tinhTongDonLP({
      dongChinh: {
        sku: cfg.sku,
        ten: cfg.ten,
        mau: layMauChinh(),
        giaBan: cfg.giaBan,
        sl,
      },
      muaKem,
      combo: cfg.combo,
      khacTen: oKhacForm?.value ?? '',
      hopQua: Boolean(form.querySelector<HTMLInputElement>('input[name="hopQua"]')?.checked),
      thanhToan: layThanhToan(),
      maGiamGia,
    });
  };

  let daBanInitiate = false;
  const banInitiate = () => {
    if (daBanInitiate) return;
    daBanInitiate = true;
    const kq = tinhTrangThaiDon();
    window.twoDragonPixel?.('InitiateCheckout', {
      content_ids: kq.dong.map((d) => d.sku),
      content_type: 'product',
      num_items: kq.soSp,
      value: kq.phi.tong,
      currency: 'VND',
    });
  };

  function veTomTatDong(kq: ReturnType<typeof tinhTrangThaiDon>) {
    if (!elTomTatDong) return;
    elTomTatDong.replaceChildren();
    for (const d of kq.dong) {
      const li = document.createElement('li');
      li.className = 'flex items-baseline justify-between gap-2';
      const trai = document.createElement('span');
      trai.className = 'flex min-w-0 items-baseline gap-1';
      const tenMau = document.createElement('span');
      tenMau.className = 'truncate';
      tenMau.textContent = `${d.ten}${d.mau ? ` · ${d.mau}` : ''}`;
      const slNhan = document.createElement('span');
      slNhan.className = 'shrink-0 whitespace-nowrap font-semibold';
      slNhan.textContent = `× ${d.sl}`;
      trai.append(tenMau, slNhan);
      const phai = document.createElement('b');
      phai.className = 'shrink-0 tabular-nums';
      phai.textContent = giaVN(d.thanhTien);
      li.append(trai, phai);
      elTomTatDong.append(li);
    }
  }

  function veLaiMuaKem() {
    if (!bangSp || !elDsMuaKem) return;
    veSanPhamMuaKemLP({
      khungEl: elKhungMuaKem,
      dsEl: elDsMuaKem,
      bang: bangSp,
      skuChinh: cfg.sku,
      muaKem,
      mauDangChon: mauMuaKemChon,
      onThem: (sp, mau, tonKho) => {
        muaKem = themMuaKem(muaKem, { sku: sp.sku, ten: sp.ten, mau, gia: sp.gia, tonKho });
        capNhatGia();
        veLaiMuaKem();
        window.twoDragonPixel?.('AddToCart', {
          content_ids: [sp.sku],
          content_name: sp.ten,
          content_type: 'product',
          num_items: 1,
          value: sp.gia,
          currency: 'VND',
        });
        banInitiate();
      },
      onDoiSoLuong: (sku, slMoi) => {
        muaKem = datSoLuongMuaKem(muaKem, sku, slMoi);
        capNhatGia();
        veLaiMuaKem();
        banInitiate();
      },
      onBo: (sku) => {
        muaKem = boMuaKem(muaKem, sku);
        capNhatGia();
        veLaiMuaKem();
      },
      onDoiMau: (sp, mauMoi, tonKhoMoi) => {
        muaKem = doiMauMuaKem(muaKem, sp.sku, mauMoi, tonKhoMoi);
        capNhatGia();
        veLaiMuaKem();
      },
    });
  }

  function capNhatGia(slMoi?: number) {
    if (typeof slMoi === 'number') oSl.value = String(Math.max(1, Math.min(99, slMoi)));
    const kq = tinhTrangThaiDon();
    const { phi } = kq;
    elThanhToanCopy.textContent = layThanhToan() === 'CK'
      ? 'Chuyển khoản qua QR toàn bộ tổng đơn; không thu cọc riêng.'
      : 'COD có khắc tên cần thanh toán cọc trước qua QR.';
    oSl.value = String(kq.slChinh);
    if (elSheetSlHien) elSheetSlHien.textContent = String(kq.slChinh);
    if (elSheetGia) elSheetGia.textContent = giaVN(phi.tong);
    if (elTomTatDong) elTomTatDong.classList.toggle('hidden', kq.dong.length <= 1);
    veTomTatDong(kq);
    elTamTinh.textContent = giaVN(kq.tamTinh);
    elTamTinh.classList.toggle('hidden', kq.giamCombo <= 0);
    elDongGiam.classList.toggle('hidden', kq.giamCombo <= 0);
    elGiamSo.textContent = `-${giaVN(kq.giamCombo)}`;
    elTong.textContent = giaVN(phi.tong);
    if (rowGiamMa) { rowGiamMa.classList.toggle('hidden', phi.giamMa <= 0); rowGiamMa.querySelector('b')!.textContent = `-${giaVN(phi.giamMa)}`; }
    if (trangThaiMa) trangThaiMa.textContent = maGiamGia ? `${maGiamGia} · −5%` : '';
    form.querySelector<HTMLElement>('[data-lp-ap-ma]')?.classList.toggle('hidden', Boolean(maGiamGia));
    form.querySelector<HTMLElement>('[data-lp-bo-ma]')?.classList.toggle('hidden', !maGiamGia);
    elPhiKhac.textContent = giaVN(phi.phiKhac);
    elPhiHopQua.textContent = giaVN(phi.phiHopQua);
    elDongKhac.classList.toggle('hidden', phi.phiKhac <= 0);
    elDongHopQua.classList.toggle('hidden', phi.phiHopQua <= 0);
    elDongCoc.classList.toggle('hidden', phi.tienCoc <= 0);
    elCoc.textContent = giaVN(phi.tienCoc);
    elCodConLai.textContent = giaVN(phi.codConLai);
    if (elLoiMoiMuaThem) {
      elLoiMoiMuaThem.textContent = kq.loiMoiMuaThem;
      elLoiMoiMuaThem.classList.toggle('text-than', kq.daDatGiam);
      elLoiMoiMuaThem.classList.toggle('text-dasang', !kq.daDatGiam);
    }
    if (bienTheDangChon && bienTheDangChon.tonKho <= 0) {
      elNutDat.disabled = true;
      elNutDat.textContent = 'Hết màu này';
    } else {
      elNutDat.disabled = false;
      elNutDat.textContent = `Đặt hàng · ${giaVN(phi.tong)}`;
    }
    if (stickyGia) stickyGia.textContent = giaVN(phi.tong);

    dsGoi.forEach((b) => {
      const chon = Number(b.dataset.goiSl) === kq.slChinh;
      b.setAttribute('aria-pressed', String(chon));
      b.classList.toggle('border-than', chon);
      b.classList.toggle('bg-than', chon);
      b.classList.toggle('text-[#F5F0E6]', chon);
      b.classList.toggle('border-[#D4CEC3]', !chon);
      b.classList.toggle('bg-white', !chon);
      b.classList.toggle('text-than', !chon);
    });
  }

  dsGoi.forEach((b) =>
    b.addEventListener('click', () => {
      capNhatGia(Number(b.dataset.goiSl));
      banInitiate();
    })
  );
  nutGiam.addEventListener('click', () => { capNhatGia(Number(oSl.value) - 1); banInitiate(); });
  nutTang.addEventListener('click', () => { capNhatGia(Number(oSl.value) + 1); banInitiate(); });
  nutSheetGiam?.addEventListener('click', () => { capNhatGia(Number(oSl.value) - 1); banInitiate(); });
  nutSheetTang?.addEventListener('click', () => { capNhatGia(Number(oSl.value) + 1); banInitiate(); });
  oSl.addEventListener('change', () => { capNhatGia(Number(oSl.value)); banInitiate(); });
  form.addEventListener('input', (e) => { if ((e.target as HTMLInputElement).name === 'khacTen') capNhatGia(); });
  form.addEventListener('change', (e) => {
    const ten = (e.target as HTMLInputElement).name;
    if (['hopQua', 'thanhToan'].includes(ten)) capNhatGia();
    if (ten === 'mau') { apDungMauLp((e.target as HTMLInputElement).value); capNhatGia(); }
  });

  // Đồng bộ đổi màu giữa Hero LP và form đặt hàng (đổi toàn bộ dải ảnh và trạng thái còn/hết màu)
  function apDungMauLp(tenMau: string) {
    if (!cfg.bienThe?.length) return;
    const { bienThe: bt } = timBienTheTheoMau(cfg.bienThe, tenMau);
    if (!bt) return;
    bienTheDangChon = bt;
    if (elTenMauLp) elTenMauLp.textContent = bt.mau;
    if (elHetMauLp) elHetMauLp.classList.toggle('hidden', bt.tonKho > 0);
    dsNutMauHero.forEach((b) => {
      const chon = b.dataset.lpMau === bt.mau;
      b.setAttribute('aria-pressed', String(chon));
      b.classList.toggle('border-trang', chon);
      b.classList.toggle('bg-trang', chon);
      b.classList.toggle('text-than', chon);
      b.classList.toggle('border-white/25', !chon);
      b.classList.toggle('bg-white/5', !chon);
      b.classList.toggle('text-[#F5F0E6]', !chon);
    });
    const radioForm = form.querySelector<HTMLInputElement>(`input[name="mau"][value="${CSS.escape(bt.mau)}"]`);
    if (radioForm && !radioForm.checked) radioForm.checked = true;
    const anhDau = bt.anh[0];
    if (anhDau) {
      datAnhChinhLp(anhDau.src, anhDau.srcset, anhDau.vuong);
      if (anhSticky) {
        anhSticky.src = anhDau.src;
        anhSticky.removeAttribute('srcset');
      }
    }
    if (thuVienLp && bt.anh.length > 1) {
      const nhieuAnh = bt.anh.length >= 5;
      thuVienLp.className = nhieuAnh
        ? 'mt-3 flex gap-2.5 overflow-x-auto scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        : 'mt-3 grid grid-cols-4 gap-2.5';
      thuVienLp.replaceChildren();
      bt.anh.forEach((a, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.lpThumb = a.src;
        btn.dataset.lpSrcset = a.srcset;
        btn.dataset.lpVuong = a.vuong ? '1' : '0';
        btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
        btn.setAttribute('aria-label', `Xem ảnh góc ${idx + 1}`);
        btn.className = [
          'overflow-hidden border-2 bg-white transition',
          nhieuAnh ? 'w-[calc((100%-1.875rem)/4)] shrink-0 snap-start' : '',
          idx === 0 ? 'border-trang' : 'border-white/20 hover:border-trang/70',
        ].filter(Boolean).join(' ');
        const img = document.createElement('img');
        img.src = a.src;
        if (a.thumbSrcset) {
          img.srcset = a.thumbSrcset;
          img.sizes = '25vw';
        }
        img.alt = '';
        img.loading = 'lazy';
        img.className = `aspect-square w-full ${a.vuong ? 'bg-white object-contain' : 'object-cover'}`;
        btn.append(img);
        thuVienLp.append(btn);
      });
      ganSuKienThumbLp();
    }
    if (bt.tonKho <= 0) {
      elNutDat.disabled = true;
      elNutDat.textContent = 'Hết màu này';
    } else {
      elNutDat.disabled = false;
      capNhatGia();
    }
  }
  dsNutMauHero.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.lpMau) apDungMauLp(btn.dataset.lpMau);
    });
  });

  capNhatGia(1);
  form.querySelector('[data-lp-ap-ma]')?.addEventListener('click', () => {
    const kq = kiemTraMa(oMaGiamGia?.value ?? '');
    if (!kq.hopLe) { if (loiMaGiamGia) { loiMaGiamGia.textContent = 'Mã giảm giá không hợp lệ hoặc đã hết hạn.'; loiMaGiamGia.classList.remove('hidden'); } return; }
    maGiamGia = kq.ma; if (loiMaGiamGia) loiMaGiamGia.classList.add('hidden');
    const kqDon = tinhTrangThaiDon();
    window.twoDragonPixel?.('InitiateCheckout', { content_ids: kqDon.dong.map((d) => d.sku), content_type: 'product', num_items: kqDon.soSp, value: kqDon.phi.tong, currency: 'VND' });
    capNhatGia();
  });
  form.querySelector('[data-lp-bo-ma]')?.addEventListener('click', () => { maGiamGia = ''; if (oMaGiamGia) oMaGiamGia.value = ''; capNhatGia(); });
  if (bienTheDangChon && bienTheDangChon.tonKho <= 0) {
    elNutDat.disabled = true;
    elNutDat.textContent = 'Hết màu này';
  }

  // Nạp danh sách sản phẩm + tồn kho thực tế từ Pancake POS (/api/ton-kho) cho sản phẩm chính và khối "Thường được mua kèm"
  layDuLieuSp()
    .then((bang) => {
      bangSp = bang;
      const spPos = bang.get(cfg.sku);
      if (spPos?.bienThe?.length && cfg.bienThe?.length) {
        let thayDoi = false;
        for (const bt of cfg.bienThe) {
          const khop = spPos.bienThe.find((b) => b.mau.trim().toLowerCase() === bt.mau.trim().toLowerCase());
          if (khop && typeof khop.tonKho === 'number' && khop.tonKho !== bt.tonKho) {
            bt.tonKho = khop.tonKho;
            thayDoi = true;
          }
        }
        if (thayDoi && bienTheDangChon) {
          if (bienTheDangChon.tonKho <= 0) {
            elNutDat.disabled = true;
            elNutDat.textContent = 'Hết màu này';
          } else {
            elNutDat.disabled = false;
            capNhatGia();
          }
        }
      }
      if (elDsMuaKem) veLaiMuaKem();
    })
    .catch(() => {});

  form.addEventListener('focusin', banInitiate, { once: true });

  // --- 4. Sticky Bottom CTA Bar trên 390px (ẩn khi đang xem Hero đầu hoặc đang ở vùng Form) ---
  const stickyBar = document.querySelector<HTMLElement>('[data-lp-sticky]');
  const formSec = document.getElementById('dat-hang-ngay');
  if (stickyBar && formSec && 'IntersectionObserver' in window) {
    let dangTrongForm = false;
    const capNhatSticky = () => {
      const daCuonXuong = window.scrollY > 360;
      stickyBar.classList.toggle('translate-y-full', !daCuonXuong || dangTrongForm);
      stickyBar.classList.toggle('opacity-0', !daCuonXuong || dangTrongForm);
    };
    const obs = new IntersectionObserver(
      (entries) => {
        dangTrongForm = entries.some((e) => e.isIntersecting);
        capNhatSticky();
      },
      { threshold: 0.1 }
    );
    obs.observe(formSec);
    window.addEventListener('scroll', capNhatSticky, { passive: true });
    capNhatSticky();
  }

  // --- 5. Địa giới 34 tỉnh/thành – phường/xã (tải lười khi cuộn gần form hoặc tương tác) ---
  const chonTinh = $<HTMLSelectElement>('select[name="tinh"]');
  const chonXa = $<HTMLSelectElement>('select[name="xa"]');
  const locXa = $<HTMLInputElement>('[data-loc-xa]');
  let dvhc: DuLieuDvhc | null = null;
  let dangTaiDvhc: Promise<void> | null = null;
  const taiDvhc = () => {
    if (dvhc || dangTaiDvhc) return dangTaiDvhc ?? Promise.resolve();
    dangTaiDvhc = fetch('/dvhc.json')
      .then((r) => r.json())
      .then((data: DuLieuDvhc) => {
        dvhc = data;
        chonTinh.innerHTML = '<option value="">Chọn tỉnh/thành</option>';
        for (const [ma, ten] of dvhc.tinh) chonTinh.add(new Option(ten, String(ma)));
        chonTinh.disabled = false;
      })
      .catch(() => {
        dangTaiDvhc = null;
        chonTinh.innerHTML = '<option value="">Không tải được danh sách — tải lại trang</option>';
      });
    return dangTaiDvhc;
  };
  if (formSec && 'IntersectionObserver' in window) {
    const obsDvhc = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          obsDvhc.disconnect();
          taiDvhc();
        }
      },
      { rootMargin: '600px 0px' }
    );
    obsDvhc.observe(formSec);
  } else {
    taiDvhc();
  }
  form.addEventListener('focusin', () => { taiDvhc(); }, { once: true });
  form.addEventListener('pointerdown', () => { taiDvhc(); }, { once: true });
  if (formSec?.dataset.sheetMo === '1') taiDvhc();
  formSec?.addEventListener('ll:sheet-mo', () => { taiDvhc(); });
  document.querySelectorAll<HTMLElement>('a[href="#dat-hang-ngay"]').forEach((a) => {
    a.addEventListener('click', () => { taiDvhc(); }, { once: true });
  });
  const veXa = () => {
    const t = dvhc?.tinh.find(([ma]) => String(ma) === chonTinh.value);
    const tu = locXa.value.trim().toLowerCase();
    const boDau = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const giu = chonXa.value;
    chonXa.innerHTML = '';
    chonXa.add(new Option(t ? 'Chọn phường/xã' : 'Chọn tỉnh/thành trước', ''));
    for (const [ma, ten] of t?.[2] ?? []) {
      if (!tu || boDau(ten.toLowerCase()).includes(boDau(tu))) chonXa.add(new Option(ten, String(ma)));
    }
    chonXa.value = giu;
    chonXa.disabled = !t;
    locXa.classList.toggle('hidden', !t);
  };
  chonTinh.addEventListener('change', () => { locXa.value = ''; chonXa.value = ''; veXa(); });
  locXa.addEventListener('input', veXa);

  // --- 6. Kiểm tra dữ liệu & gửi đơn 1 bước ---
  const baoLoi = (ten: string, loi: string) => {
    const o = form.querySelector<HTMLElement>(`[name="${ten}"]`);
    const c = form.querySelector<HTMLElement>(`[data-loi="${ten}"]`);
    if (c) { c.textContent = loi; c.classList.toggle('hidden', !loi); }
    o?.setAttribute('aria-invalid', String(!!loi));
    o?.classList.toggle('border-red-600', !!loi);
  };

  function kiemTra() {
    const f = new FormData(form);
    const loi: [string, string][] = [
      ['hoTen', String(f.get('hoTen') ?? '').trim().length < 2 ? 'Anh/chị nhập họ tên người nhận giúp L&L.' : ''],
      ['sdt', !sdtHopLe(String(f.get('sdt') ?? '')) ? 'Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).' : ''],
      ['tinh', !f.get('tinh') ? 'Chọn tỉnh/thành phố.' : ''],
      ['xa', !f.get('xa') ? 'Chọn phường/xã.' : ''],
      ['diaChi', String(f.get('diaChi') ?? '').trim().length < 3 ? 'Nhập số nhà, tên đường hoặc thôn/xóm.' : ''],
      ['dongY', f.get('dongY') !== 'on' ? 'Quý khách vui lòng đồng ý với chính sách bảo mật thông tin.' : ''],
    ];
    loi.forEach(([k, v]) => baoLoi(k, v));
    const dau = loi.find(([, v]) => v);
    if (dau) {
      const o = form.querySelector<HTMLElement>(`[name="${dau[0]}"]`);
      o?.focus();
      o?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return !dau;
  }

  const xoaLoiKhiSua = (e: Event) => {
    const ten = (e.target as HTMLInputElement).name;
    if (ten && form.querySelector(`[data-loi="${ten}"]:not(.hidden)`)) baoLoi(ten, '');
    if (ten === 'khacTen' || ten === 'hopQua' || ten === 'hoaToc' || ten === 'ghiChu') {
      moTuyChonNeuCoGiaTri();
    }
  };
  form.addEventListener('input', xoaLoiKhiSua);
  form.addEventListener('change', xoaLoiKhiSua);

  const loiChung = $('[data-loi-chung]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    loiChung.classList.add('hidden');
    if (!kiemTra()) return;
    banInitiate();

    const f = new FormData(form);
    const khacTen = String(f.get('khacTen') ?? '').trim();
    const thanhToan = f.get('thanhToan') === 'CK' ? 'CK' : 'COD';
    const kqDon = tinhTongDonLP({
      dongChinh: {
        sku: cfg.sku,
        ten: cfg.ten,
        mau: String(f.get('mau') ?? cfg.mauMacDinh).trim() || cfg.mauMacDinh,
        giaBan: cfg.giaBan,
        sl: Number(f.get('soLuong')),
      },
      muaKem,
      combo: cfg.combo,
      khacTen,
      hopQua: f.get('hopQua') === 'on',
      thanhToan,
      maGiamGia,
    });
    const { phi } = kqDon;
    const ghiChuKhach = String(f.get('ghiChu') ?? '').trim();
    const ghiChuDayDu = [
      `[/mua/${cfg.slug}] ${kqDon.moTaUuDai}`,
      khacTen ? `Khắc tên: "${khacTen}"` : '',
      ghiChuKhach,
    ].filter(Boolean).join(' | ');

    const don: Don & { nguon?: string; uuDai?: string; giamCombo?: number; khacTen?: string; lp?: string; metaPixelId?: string } = {
      maDon: taoMaDon(),
      thoiGian: thoiGianVN(),
      hoTen: String(f.get('hoTen')).trim(),
      sdt: chuanHoaSdt(String(f.get('sdt'))),
      tinh: chonTinh.selectedOptions[0].text,
      xa: chonXa.selectedOptions[0].text,
      diaChi: String(f.get('diaChi')).trim(),
      ghiChu: ghiChuDayDu,
      thanhToan,
      hoaToc: f.get('hoaToc') === 'on',
      hopQua: f.get('hopQua') === 'on',
      dong: kqDon.dong,
      soSp: kqDon.soSp,
      tamTinh: kqDon.tamTinh,
      phiShip: 'Miễn phí',
      tong: phi.tong,
      phiKhac: phi.phiKhac,
      phiHopQua: phi.phiHopQua,
      tienCoc: phi.tienCoc,
      codConLai: phi.codConLai,
      maGiamGia: phi.maApDung,
      giamMa: phi.giamMa,
      khacTen,
      lp: cfg.slug,
      ...(cfg.metaPixelId ? { metaPixelId: cfg.metaPixelId } : {}),
      cheDoThu: !DUNG_API_DON && !ENDPOINT,
      daGui: false,
      dongY: f.get('dongY') === 'on',
      nguon: nguonUtm,
      uuDai: kqDon.moTaUuDai,
      giamCombo: kqDon.giamCombo,
    };

    elNutDat.disabled = true;
    elNutDat.textContent = 'Đang gửi đơn hàng…';
    try {
      if (DUNG_API_DON) {
        let orderId = sessionStorage.getItem(KHOA_ORDER_ID_LP);
        if (!orderId) { orderId = crypto.randomUUID(); sessionStorage.setItem(KHOA_ORDER_ID_LP, orderId); }
        const r = await fetch('/api/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId,
            website: String(f.get('website') ?? ''),
            lp: cfg.slug,
            nguon: nguonUtm,
            uuDai: kqDon.moTaUuDai,
            dongY: f.get('dongY') === 'on',
            hoTen: don.hoTen,
            sdt: don.sdt,
            tinh: don.tinh,
            xa: don.xa,
            diaChi: don.diaChi,
            ghiChu: ghiChuDayDu,
            khacTen,
            maGiamGia,
            thanhToan,
            hoaToc: don.hoaToc,
            hopQua: don.hopQua,
            dong: don.dong.map((d) => ({ sku: d.sku, mau: d.mau, size: d.size, sl: d.sl })),
          }),
        });
        const kq = await r.json().catch(() => null);
        if (!r.ok || !kq?.ok || !kq.don) throw new Error(kq?.loi || `HTTP ${r.status}`);
        Object.assign(don, kq.don);
        don.daGui = true;
        sessionStorage.removeItem(KHOA_ORDER_ID_LP);
      } else if (ENDPOINT) {
        const r = await fetch(ENDPOINT, {
          method: 'POST',
          body: JSON.stringify(don),
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        });
        const kq = await r.json().catch(() => ({ ok: r.ok }));
        if (!r.ok || kq.ok === false) throw new Error(kq.loi || `HTTP ${r.status}`);
        don.daGui = true;
      }
      sessionStorage.setItem(KHOA_DON, JSON.stringify(don));
      location.href = '/cam-on';
    } catch (err) {
      console.error(err);
      elNutDat.disabled = false;
      capNhatGia();
      loiChung.textContent = 'Chưa gửi được đơn lúc này. Anh/chị thử lại hoặc nhắn Zalo 035.345.8838 để L&L lên đơn ngay.';
      loiChung.classList.remove('hidden');
    }
  });
}
