// Cột sản phẩm bổ sung (dùng chung cho trang Đặt hàng và Giỏ hàng).
// Liệt kê đầy đủ sản phẩm còn hàng theo thứ tự từ trên xuống kèm giá & nút "Thêm vào giỏ hàng".
import { giaVN, themVaoGio, type DongGio, type SpRutGon } from './gio-hang.ts';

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
