// Điều khiển tương tác khối giới thiệu sản phẩm "vòng tròn + video" (mẫu v6):
// - Rê chuột / chạm / focus 4 vòng tròn để chuyển nội dung tấm lời giới thiệu.
// - Video mp4 hoặc YouTube (IFrame API tải lười khi khách rê/chạm lần đầu):
//   rê chuột vào là phát, rời chuột vẫn phát tới hết, hết hiện nút xem lại, bấm để dừng/phát.

interface ThongSoNho {
  nhan: string;
  giaTri: string;
}

interface DiemHienThi {
  soLaMa: string;
  tieuDe: string;
  moTa: string;
  thongSo: ThongSoNho[];
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  getDuration: () => number;
  getCurrentTime: () => number;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string;
      host?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: () => void;
        onStateChange?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const AM_LUONG = 40; // âm lượng nhỏ mặc định (0–100)
const ICON_PHAT = 'M6 4l14 8-14 8z';
const ICON_XEM_LAI = 'M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z';

let ytApiPromise: Promise<YTNamespace> | null = null;

function taiYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const cu = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof cu === 'function') {
        try {
          cu();
        } catch {}
      }
      if (window.YT?.Player) resolve(window.YT);
    };

    const daCoScript = document.querySelector<HTMLScriptElement>(
      'script[src*="youtube.com/iframe_api"]'
    );
    if (!daCoScript) {
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      document.head.appendChild(s);
    }
  });

  return ytApiPromise;
}

function giamChuyenDong(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function laDienThoai(): boolean {
  return window.matchMedia('(max-width: 820px)').matches;
}

function khoiTaoChonDiem(root: HTMLElement): void {
  const ct = root.querySelector<HTMLElement>('[data-gt-chi-tiet]');
  const ctSo = root.querySelector<HTMLElement>('[data-gt-ct-so]');
  const ctTen = root.querySelector<HTMLElement>('[data-gt-ct-ten]');
  const ctMoTa = root.querySelector<HTMLElement>('[data-gt-ct-mota]');
  const ctTs = root.querySelector<HTMLUListElement>('[data-gt-ct-ts]');
  const nutDiem = [...root.querySelectorAll<HTMLButtonElement>('[data-gt-diem]')];
  const duLieuEl = root.querySelector<HTMLScriptElement>('[data-gt-du-lieu]');

  if (!ct || !ctSo || !ctTen || !ctMoTa || !nutDiem.length || !duLieuEl?.textContent) {
    return;
  }

  let dsDiem: DiemHienThi[] = [];
  try {
    dsDiem = JSON.parse(duLieuEl.textContent) as DiemHienThi[];
  } catch {
    return;
  }
  if (!dsDiem.length) return;

  let dangChon = 0;
  let hen = 0;

  const canMuiTen = (idx: number) => {
    const nut = nutDiem[idx];
    if (!nut) return;
    const nb = nut.getBoundingClientRect();
    const cb = ct.getBoundingClientRect();
    if (cb.width > 0 && nb.width > 0) {
      const viTri = Math.max(8, Math.min(cb.width - 48, nb.left + nb.width / 2 - cb.left - 20));
      ct.style.setProperty('--gt-mui', `${Math.round(viTri)}px`);
    }
  };

  const doNoiDung = (idx: number) => {
    const d = dsDiem[idx];
    if (!d) return;
    ctSo.textContent = `Điểm ${d.soLaMa}`;
    ct.dataset.so = d.soLaMa;
    ctTen.textContent = d.tieuDe;
    ctMoTa.textContent = d.moTa;

    if (ctTs) {
      ctTs.replaceChildren();
      d.thongSo.forEach((o) => {
        const li = document.createElement('li');
        const b = document.createElement('b');
        b.textContent = o.nhan;
        li.append(b, document.createTextNode(o.giaTri));
        ctTs.appendChild(li);
      });
      ctTs.hidden = d.thongSo.length === 0;
    }
    canMuiTen(idx);
  };

  const hienDiem = (idx: number) => {
    if (idx < 0 || idx >= dsDiem.length || idx === dangChon) return;
    dangChon = idx;

    nutDiem.forEach((b, i) => {
      const chon = i === idx;
      b.classList.toggle('chon', chon);
      b.setAttribute('aria-pressed', String(chon));
    });
    ct.classList.toggle('ben-phai', idx === 1 || idx === 2);

    window.clearTimeout(hen);
    if (giamChuyenDong()) {
      ct.classList.remove('doi');
      doNoiDung(idx);
      return;
    }

    ct.classList.add('doi');
    hen = window.setTimeout(() => {
      doNoiDung(idx);
      ct.classList.remove('doi');
    }, 160);
  };

  nutDiem.forEach((b, idx) => {
    b.addEventListener('mouseenter', () => hienDiem(idx));
    b.addEventListener('focus', () => hienDiem(idx));
    b.addEventListener('click', () => hienDiem(idx));
  });

  canMuiTen(0);
  window.addEventListener('resize', () => canMuiTen(dangChon), { passive: true });
}

type TrangThaiVideo = 'cho' | 'phat' | 'dung' | 'het';

interface PhanTuGioiThieu extends HTMLElement {
  __gtDatLaiVideo?: (srcMoi?: string) => void;
}

interface BoPhatVideo {
  phat: () => Promise<void> | void;
  dung: () => void;
  veDau: () => void;
  tat: () => boolean;
  batTieng: (coTieng: boolean) => void;
  dangChay: () => boolean;
  tienDo: () => number;
}

function khoiTaoVideo(root: HTMLElement): void {
  const khung = root.querySelector<HTMLElement>('[data-gt-video]');
  if (!khung) return;

  const loai = khung.dataset.gtVideoLoai;
  if (loai !== 'mp4' && loai !== 'youtube') return;

  const manHinh = khung.querySelector<HTMLElement>('[data-gt-man-hinh]');
  const nutTieng = khung.querySelector<HTMLButtonElement>('[data-gt-tieng]');
  const thanh = khung.querySelector<HTMLElement>('[data-gt-thanh]');
  const iconPhat = khung.querySelector<SVGPathElement>('[data-gt-icon-phat]');
  const tenSp = khung.dataset.gtTen || 'sản phẩm';

  if (!manHinh || !nutTieng || !thanh || !iconPhat) return;

  let trangThai: TrangThaiVideo = 'cho';
  let henKiemTra = 0;
  let boDemTienDo = 0;
  let phienPhat = 0;

  const datTrangThai = (tt: TrangThaiVideo) => {
    trangThai = tt;
    khung.dataset.gtTrangThai = tt;
    khung.classList.toggle('dang-phat', tt === 'phat');
    khung.classList.toggle('da-het', tt === 'het');
    iconPhat.setAttribute('d', tt === 'het' ? ICON_XEM_LAI : ICON_PHAT);
    khung.setAttribute(
      'aria-label',
      tt === 'phat'
        ? `Tạm dừng video giới thiệu ${tenSp}`
        : tt === 'het'
          ? `Xem lại video giới thiệu ${tenSp}`
          : `Phát video giới thiệu ${tenSp}`
    );
    if (tt === 'het') thanh.style.width = '100%';
  };

  let p: BoPhatVideo;

  const capNhatNutTieng = () => {
    nutTieng.textContent = p.tat() ? 'Bật tiếng' : 'Tắt tiếng';
  };

  const dungDemTienDo = () => {
    if (boDemTienDo) {
      window.clearInterval(boDemTienDo);
      boDemTienDo = 0;
    }
  };

  const batDemTienDo = () => {
    if (boDemTienDo) return;
    boDemTienDo = window.setInterval(() => {
      const td = Math.max(0, Math.min(1, p.tienDo()));
      thanh.style.width = `${(td * 100).toFixed(2)}%`;
    }, 250);
  };

  if (loai === 'youtube') {
    const ytId = khung.dataset.gtVideoYt || '';
    if (!ytId) return;

    let yt: YTPlayerInstance | null = null;
    let sanSang = false;
    let dangTai = false;
    let dangTatTieng = false;
    const hangCho: Array<() => void> = [];

    const chayLenh = (fn: () => void) => {
      if (sanSang && yt) {
        fn();
        return;
      }
      hangCho.push(fn);
      if (dangTai) return;
      dangTai = true;

      const o = document.createElement('div');
      manHinh.replaceChildren(o);

      taiYouTubeApi()
        .then((YT) => {
          yt = new YT.Player(o, {
            videoId: ytId,
            host: 'https://www.youtube-nocookie.com',
            playerVars: {
              controls: 0,
              rel: 0,
              playsinline: 1,
              modestbranding: 1,
              disablekb: 1,
              iv_load_policy: 3,
            },
            events: {
              onReady: () => {
                sanSang = true;
                yt?.setVolume(AM_LUONG);
                while (hangCho.length) {
                  const lenh = hangCho.shift();
                  lenh?.();
                }
                capNhatNutTieng();
              },
              onStateChange: (e) => {
                if (e.data === 1) {
                  datTrangThai('phat');
                  batDemTienDo();
                } else if (e.data === 2) {
                  datTrangThai('dung');
                  dungDemTienDo();
                } else if (e.data === 0) {
                  datTrangThai('het');
                  dungDemTienDo();
                }
                capNhatNutTieng();
              },
            },
          });
        })
        .catch(() => {
          dangTai = false;
        });
    };

    p = {
      phat: () => chayLenh(() => yt?.playVideo()),
      dung: () => chayLenh(() => yt?.pauseVideo()),
      veDau: () => chayLenh(() => yt?.seekTo(0, true)),
      tat: () => (sanSang && yt ? yt.isMuted() : dangTatTieng),
      batTieng: (coTieng) => {
        dangTatTieng = !coTieng;
        chayLenh(() => (coTieng ? yt?.unMute() : yt?.mute()));
      },
      dangChay: () => Boolean(sanSang && yt && [1, 3].includes(yt.getPlayerState())),
      tienDo: () => {
        if (!sanSang || !yt) return 0;
        const d = yt.getDuration();
        return d ? yt.getCurrentTime() / d : 0;
      },
    };
  } else {
    const v = khung.querySelector<HTMLVideoElement>('[data-gt-video-el]');
    if (!v) return;
    v.volume = AM_LUONG / 100;

    v.addEventListener('playing', () => {
      datTrangThai('phat');
      capNhatNutTieng();
    });
    v.addEventListener('pause', () => {
      if (trangThai === 'cho') return;
      if (!v.ended) datTrangThai('dung');
    });
    v.addEventListener('ended', () => {
      datTrangThai('het');
    });
    v.addEventListener('timeupdate', () => {
      if (trangThai === 'cho') return;
      if (v.duration) {
        thanh.style.width = `${((v.currentTime / v.duration) * 100).toFixed(2)}%`;
      }
    });

    p = {
      phat: () => v.play(),
      dung: () => v.pause(),
      veDau: () => {
        v.currentTime = 0;
      },
      tat: () => v.muted,
      batTieng: (coTieng) => {
        v.muted = !coTieng;
      },
      dangChay: () => !v.paused && !v.ended,
      tienDo: () => (v.duration ? v.currentTime / v.duration : 0),
    };
  }

  const batDau = (coThaoTac: boolean) => {
    phienPhat += 1;
    const phien = phienPhat;
    window.clearTimeout(henKiemTra);
    if (trangThai === 'het') p.veDau();
    p.batTieng(true);

    const thuKhongTieng = () => {
      if (phien !== phienPhat) return;
      if (p.dangChay()) return;
      p.batTieng(false);
      nutTieng.classList.add('hien');
      Promise.resolve(p.phat()).catch(() => {});
      capNhatNutTieng();
    };

    try {
      const kq = p.phat();
      if (kq && typeof (kq as Promise<void>).catch === 'function') {
        (kq as Promise<void>).catch(() => {
          if (phien !== phienPhat) return;
          if (!coThaoTac) thuKhongTieng();
        });
      }
    } catch {
      if (phien === phienPhat && !coThaoTac) thuKhongTieng();
    }

    henKiemTra = window.setTimeout(() => {
      if (phien !== phienPhat) return;
      if (!p.dangChay()) thuKhongTieng();
      capNhatNutTieng();
    }, 900);
    window.setTimeout(() => {
      if (phien !== phienPhat) return;
      capNhatNutTieng();
    }, 250);
  };

  // Rê chuột vào là phát; rời chuột KHÔNG dừng — phát tới hết video
  khung.addEventListener('mouseenter', () => {
    if (!laDienThoai() && (trangThai === 'cho' || trangThai === 'het')) {
      batDau(false);
    }
  });

  khung.addEventListener('click', (e) => {
    const target = e.target as Node | null;
    if (target && (target === nutTieng || nutTieng.contains(target))) return;
    if (trangThai === 'cho' || trangThai === 'het' || trangThai === 'dung') {
      batDau(true);
    } else if (p.tat()) {
      p.batTieng(true);
    } else {
      p.dung();
    }
    window.setTimeout(capNhatNutTieng, 200);
  });

  khung.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      khung.click();
    }
  });

  nutTieng.addEventListener('click', (e) => {
    e.stopPropagation();
    p.batTieng(p.tat());
    if (!p.dangChay()) {
      Promise.resolve(p.phat()).catch(() => {});
    }
    window.setTimeout(capNhatNutTieng, 200);
  });

  (root as PhanTuGioiThieu).__gtDatLaiVideo = (srcMoi?: string) => {
    phienPhat += 1;
    window.clearTimeout(henKiemTra);
    henKiemTra = 0;
    dungDemTienDo();
    datTrangThai('cho');
    thanh.style.width = '0%';
    nutTieng.classList.remove('hien');
    if (loai === 'mp4') {
      const v = khung.querySelector<HTMLVideoElement>('[data-gt-video-el]');
      if (v) {
        try {
          if (!v.paused) v.pause();
        } catch {}
        try {
          v.currentTime = 0;
        } catch {}
        v.muted = false;
        v.setAttribute('preload', 'none');
        v.preload = 'none';
        if (srcMoi && v.getAttribute('src') !== srcMoi) {
          v.setAttribute('src', srcMoi);
        }
      }
    } else {
      try {
        p.dung();
        p.veDau();
      } catch {}
    }
  };
}

export function khoiTaoGioiThieuSp(root: HTMLElement): void {
  if (root.dataset.gtDaKhoiTao === '1') return;
  root.dataset.gtDaKhoiTao = '1';
  khoiTaoChonDiem(root);
  khoiTaoVideo(root);
}

export function khoiTaoTatCaGioiThieuSp(): void {
  document.querySelectorAll<HTMLElement>('[data-gioi-thieu-sp]').forEach(khoiTaoGioiThieuSp);
}
