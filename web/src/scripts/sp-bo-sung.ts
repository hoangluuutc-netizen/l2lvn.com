// Cột sản phẩm bổ sung (dùng chung cho trang Đặt hàng, Giỏ hàng và Landing Page).
// Liệt kê đầy đủ sản phẩm còn hàng theo thứ tự CSV kèm giá, màu (khi >= 2 màu) & nút thêm.
import {
  anhCuaBienThe,
  giaVN,
  themVaoGio,
  tonKhoCuaBienThe,
  urlCuaBienThe,
  type DongGio,
  type SpRutGon,
} from './gio-hang.ts';
import { locSanPhamMuaKem, type DongMuaKem } from '../lib/don-lp.ts';

export interface TuyChonSpBoSung {
  dsEl: HTMLElement | null;
  bang: Map<string, SpRutGon>;
  gio: DongGio[];
  onThem: () => void;
}

export function veSanPhamBoSung({ dsEl, bang, gio, onThem }: TuyChonSpBoSung) {
  if (!dsEl) return;
  const demTheoSku = new Map<string, number>();
  for (const d of gio) {
    demTheoSku.set(d.sku, (demTheoSku.get(d.sku) ?? 0) + d.sl);
  }

  const danhSach = [...bang.values()].filter((p) => p.tonKho > 0);
  dsEl.replaceChildren();

  for (const p of danhSach) {
    const daCoSl = demTheoSku.get(p.sku) ?? 0;
    const hetTon = daCoSl >= Math.min(p.tonKho, 99);

    const li = document.createElement('li');
    li.className = 'py-2.5 first:pt-0 last:pb-0';

    const hang = document.createElement('div');
    hang.className = 'flex items-start gap-2.5';

    const linkAnh = document.createElement('a');
    linkAnh.href = p.url;
    linkAnh.className = 'grid h-14 w-14 shrink-0 place-items-center overflow-hidden border border-than/12 bg-kem';
    if (p.anh) {
      const im = document.createElement('img');
      im.src = p.anh;
      im.alt = p.ten;
      im.loading = 'lazy';
      im.className = 'h-full w-full object-cover';
      linkAnh.append(im);
    } else {
      const thayThe = document.createElement('span');
      thayThe.className = 'text-[11px] font-semibold text-than/60';
      thayThe.textContent = 'L&L';
      linkAnh.append(thayThe);
    }

    const thongTin = document.createElement('div');
    thongTin.className = 'min-w-0 flex-1';

    const linkTen = document.createElement('a');
    linkTen.href = p.url;
    linkTen.className = 'line-clamp-2 text-xs font-semibold leading-snug text-than transition hover:text-dasang';
    linkTen.textContent = p.ten;

    const hangGia = document.createElement('div');
    hangGia.className = 'mt-1 flex flex-wrap items-baseline justify-between gap-1';

    const gia = document.createElement('b');
    gia.className = 'text-xs font-bold tabular-nums text-ngoc sm:text-[13px]';
    gia.textContent = giaVN(p.gia);
    hangGia.append(gia);

    if (daCoSl > 0) {
      const nhan = document.createElement('span');
      nhan.className = 'text-[10px] font-semibold text-dasang';
      nhan.textContent = `Trong giỏ ×${daCoSl}`;
      hangGia.append(nhan);
    }

    thongTin.append(linkTen, hangGia);
    hang.append(linkAnh, thongTin);

    const nut = document.createElement('button');
    nut.type = 'button';
    nut.dataset.themBoSung = p.sku;
    nut.disabled = hetTon;
    nut.className =
      'mt-2 min-h-9 w-full border border-than/30 bg-kem/45 px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-than transition hover:border-than hover:bg-than hover:text-[#F5F0E6] disabled:cursor-not-allowed disabled:opacity-45';
    nut.textContent = hetTon ? 'Đã đủ số lượng' : 'Thêm vào giỏ hàng';

    nut.addEventListener('click', () => {
      if (nut.disabled) return;
      if (p.size.length) {
        location.href = p.url;
        return;
      }
      const mauConHang = p.bienThe?.find((b) => b.tonKho > 0)?.mau ?? p.mau[0] ?? '';
      themVaoGio(p.sku, mauConHang, '', 1);
      onThem();
    });

    li.append(hang, nut);
    dsEl.append(li);
  }
}

export interface TuyChonMuaKemLP {
  khungEl: HTMLElement | null;
  dsEl: HTMLElement | null;
  bang: Map<string, SpRutGon>;
  skuChinh: string;
  muaKem: DongMuaKem[];
  mauDangChon: Map<string, string>;
  onThem: (sp: SpRutGon, mau: string, tonKho: number) => void;
  onDoiSoLuong: (sku: string, slMoi: number) => void;
  onBo: (sku: string) => void;
  onDoiMau: (sp: SpRutGon, mauMoi: string, tonKhoMoi: number) => void;
}

function mauMacDinhConHang(p: SpRutGon): string {
  return p.bienThe?.find((b) => b.tonKho > 0)?.mau ?? p.mau[0] ?? '';
}

/** Vẽ danh sách "Thường được mua kèm" ngay trong form Landing Page (/mua/ và /lp/). */
export function veSanPhamMuaKemLP({
  khungEl,
  dsEl,
  bang,
  skuChinh,
  muaKem,
  mauDangChon,
  onThem,
  onDoiSoLuong,
  onBo,
  onDoiMau,
}: TuyChonMuaKemLP) {
  if (!dsEl) return;
  const danhSach = locSanPhamMuaKem(bang.values(), skuChinh);
  if (!danhSach.length) {
    khungEl?.classList.add('hidden');
    dsEl.replaceChildren();
    return;
  }
  khungEl?.classList.remove('hidden');

  const ngangDesktop = dsEl.dataset.boCuc === 'ngang-lg';
  const daThemMap = new Map(muaKem.map((d) => [d.sku, d]));
  dsEl.replaceChildren();

  for (const p of danhSach) {
    const daThem = daThemMap.get(p.sku);
    const mauChon = daThem?.mau ?? mauDangChon.get(p.sku) ?? mauMacDinhConHang(p);
    mauDangChon.set(p.sku, mauChon);

    const tonKhoMau = tonKhoCuaBienThe(p, mauChon);
    const toiDa = Math.min(tonKhoMau, 99);
    const anhSrc = anhCuaBienThe(p, mauChon);
    const urlSp = urlCuaBienThe(p, mauChon);
    const bienTheList = p.bienThe?.length
      ? p.bienThe
      : p.mau.map((m) => ({ mau: m, maMau: '', tonKho: p.tonKho, anh: p.anh }));
    const coNhieuMau = bienTheList.length >= 2;

    const li = document.createElement('li');
    li.dataset.muaKemThe = p.sku;
    li.className = [
      'flex shrink-0 snap-start flex-col justify-between border p-1.5 transition',
      ngangDesktop ? 'w-[144px] lg:w-auto lg:flex-row lg:items-center lg:gap-2 lg:p-2' : 'w-[144px] sm:w-auto sm:p-2',
      daThem ? 'border-than bg-[#FAF6EC]' : 'border-[#D4CEC3] bg-white',
    ].join(' ');

    const linkAnh = document.createElement('a');
    linkAnh.href = urlSp;
    linkAnh.target = '_blank';
    linkAnh.rel = 'noopener';
    linkAnh.setAttribute('aria-label', `Xem chi tiết ${p.ten}`);
    linkAnh.className = [
      'block shrink-0 overflow-hidden border border-than/10 bg-kem',
      ngangDesktop ? 'aspect-[4/3] w-full lg:h-14 lg:w-14 lg:aspect-square' : 'aspect-[4/3] w-full',
    ].join(' ');

    if (anhSrc) {
      const im = document.createElement('img');
      im.src = anhSrc;
      im.alt = p.ten;
      im.loading = 'lazy';
      im.className = 'h-full w-full object-cover';
      linkAnh.append(im);
    } else {
      const thayThe = document.createElement('span');
      thayThe.className = 'grid h-full w-full place-items-center text-xs font-semibold text-than/60';
      thayThe.textContent = 'L&L';
      linkAnh.append(thayThe);
    }

    const than = document.createElement('div');
    than.className = ngangDesktop
      ? 'mt-1.5 flex min-w-0 flex-1 flex-col justify-between gap-1 lg:mt-0'
      : 'mt-1.5 flex min-w-0 flex-1 flex-col justify-between gap-1';

    const linkTen = document.createElement('a');
    linkTen.href = urlSp;
    linkTen.target = '_blank';
    linkTen.rel = 'noopener';
    linkTen.title = p.ten;
    linkTen.className = 'line-clamp-1 text-xs font-semibold leading-tight text-than transition hover:text-dasang';
    linkTen.textContent = p.ten;
    than.append(linkTen);

    if (coNhieuMau) {
      const selectMau = document.createElement('select');
      selectMau.dataset.muaKemMau = p.sku;
      selectMau.setAttribute('aria-label', `Chọn màu cho ${p.ten}`);
      selectMau.className = 'min-h-11 w-full border border-[#D4CEC3] bg-white px-1.5 text-base text-than outline-none focus:border-than';
      for (const bt of bienTheList) {
        const opt = new Option(bt.tonKho > 0 ? bt.mau : `${bt.mau} (hết)`, bt.mau);
        opt.disabled = bt.tonKho <= 0;
        selectMau.add(opt);
      }
      selectMau.value = mauChon;
      selectMau.addEventListener('change', () => {
        const mauMoi = selectMau.value;
        mauDangChon.set(p.sku, mauMoi);
        onDoiMau(p, mauMoi, tonKhoCuaBienThe(p, mauMoi));
      });
      than.append(selectMau);
    }

    const hangDuoi = document.createElement('div');
    hangDuoi.className = ngangDesktop
      ? 'flex flex-col gap-1 lg:flex-row lg:items-center lg:justify-between lg:gap-1.5'
      : 'flex flex-col gap-1';

    const gia = document.createElement('b');
    gia.className = 'text-xs font-bold tabular-nums text-than';
    gia.textContent = giaVN(p.gia);
    hangDuoi.append(gia);

    if (!daThem) {
      const nutThem = document.createElement('button');
      nutThem.type = 'button';
      nutThem.dataset.muaKemThem = p.sku;
      nutThem.disabled = toiDa <= 0;
      nutThem.className = [
        'inline-flex min-h-11 items-center justify-center border border-than bg-white px-2.5 text-xs font-semibold text-than transition hover:bg-than hover:text-[#F5F0E6] disabled:cursor-not-allowed disabled:opacity-45',
        ngangDesktop ? 'w-full lg:w-auto lg:shrink-0' : 'w-full',
      ].join(' ');
      nutThem.textContent = '+ Thêm';
      nutThem.addEventListener('click', () => {
        if (nutThem.disabled) return;
        if (p.size.length) {
          window.open(urlSp, '_blank', 'noopener');
          return;
        }
        onThem(p, mauChon, tonKhoMau);
      });
      hangDuoi.append(nutThem);
    } else {
      const cumDaThem = document.createElement('div');
      cumDaThem.className = ngangDesktop ? 'flex flex-col gap-1 lg:items-end' : 'flex w-full flex-col gap-1';

      const hangTrangThai = document.createElement('div');
      hangTrangThai.className = 'flex w-full items-center justify-between gap-2 text-xs';

      const nhanDaThem = document.createElement('span');
      nhanDaThem.dataset.muaKemTrangThai = p.sku;
      nhanDaThem.className = 'font-semibold text-dasang';
      nhanDaThem.textContent = 'Đã thêm ✓';

      const nutBo = document.createElement('button');
      nutBo.type = 'button';
      nutBo.dataset.muaKemBo = p.sku;
      nutBo.setAttribute('aria-label', `Bỏ ${p.ten}`);
      nutBo.className = 'text-xs font-semibold text-than/70 underline underline-offset-2 hover:text-than';
      nutBo.textContent = 'Bỏ';
      nutBo.addEventListener('click', () => onBo(p.sku));

      hangTrangThai.append(nhanDaThem, nutBo);

      const cumSl = document.createElement('div');
      cumSl.className = 'inline-flex items-center gap-1';

      const nutGiam = document.createElement('button');
      nutGiam.type = 'button';
      nutGiam.dataset.muaKemGiam = p.sku;
      nutGiam.setAttribute('aria-label', `Giảm số lượng ${p.ten}`);
      nutGiam.className = 'grid min-h-11 min-w-10 place-items-center border border-than/35 bg-white text-sm font-bold text-than hover:border-than lg:min-h-9 lg:min-w-8';
      nutGiam.textContent = '−';
      nutGiam.addEventListener('click', () => onDoiSoLuong(p.sku, daThem.sl - 1));

      const soSl = document.createElement('span');
      soSl.dataset.muaKemSl = p.sku;
      soSl.className = 'min-w-6 text-center text-xs font-bold tabular-nums text-than';
      soSl.textContent = String(daThem.sl);

      const nutTang = document.createElement('button');
      nutTang.type = 'button';
      nutTang.dataset.muaKemTang = p.sku;
      nutTang.setAttribute('aria-label', `Tăng số lượng ${p.ten}`);
      nutTang.disabled = daThem.sl >= toiDa;
      nutTang.className = 'grid min-h-11 min-w-10 place-items-center border border-than/35 bg-white text-sm font-bold text-than hover:border-than disabled:cursor-not-allowed disabled:opacity-40 lg:min-h-9 lg:min-w-8';
      nutTang.textContent = '+';
      nutTang.addEventListener('click', () => onDoiSoLuong(p.sku, daThem.sl + 1));

      cumSl.append(nutGiam, soSl, nutTang);
      cumDaThem.append(hangTrangThai, cumSl);
      hangDuoi.append(cumDaThem);
    }

    than.append(hangDuoi);
    li.append(linkAnh, than);
    dsEl.append(li);
  }
}
