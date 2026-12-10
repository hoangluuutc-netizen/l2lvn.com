// Chế độ "Sắp ra mắt / Đang hoàn thiện" cho L&L LUXURY AND LIFESTYLE (l2lvn.com).
// Bật trên Cloudflare Pages (Settings → Variables and Secrets):
//   BAO_TRI = 1
//   MA_XEM_TRUOC = <mã bí mật chủ shop tự đặt>
// Mở khóa xem trước trên bất kỳ mạng Wi-Fi/4G nào: https://l2lvn.com/?xem=<MA_XEM_TRUOC>
// Khóa lại để kiểm tra góc nhìn khách ngoài: https://l2lvn.com/?khoa=1
// Khi sẵn sàng mở bán: đổi BAO_TRI = 0 (hoặc xóa biến) rồi Retry deployment.

interface Env {
  BAO_TRI?: string;
  MA_XEM_TRUOC?: string;
}

const TEN_COOKIE = 'l2l_xem_truoc';
const DUONG_DAN_CONG_KHAI = new Set(['/logo-vang.webp', '/favicon-32.png', '/apple-touch-icon.png', '/robots.txt']);

function soSanhAnToan(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let khac = 0;
  for (let i = 0; i < a.length; i++) khac |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return khac === 0;
}

async function taoTokenCookie(ma: string): Promise<string> {
  const bytes = new TextEncoder().encode('l2l-preview-v1:' + ma);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

function docCookie(header: string | null, ten: string): string {
  if (!header) return '';
  for (const phan of header.split(';')) {
    const [k, ...rest] = phan.trim().split('=');
    if (k === ten) return rest.join('=');
  }
  return '';
}

export function taoTrangSapRaMat(): string {
  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <meta name="theme-color" content="#151412" />
  <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32" />
  <title>L&amp;L LUXURY AND LIFESTYLE — Website đang hoàn thiện</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100dvh;
      background: #151412;
      color: #F5F0E6;
      font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      display: grid;
      place-items: center;
      padding: 20px;
      -webkit-font-smoothing: antialiased;
    }
    .card {
      width: 100%;
      max-width: 600px;
      background: #1B1916;
      border: 1px solid rgba(194, 155, 73, 0.55);
      padding: 44px 32px;
      text-align: center;
      position: relative;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
    }
    .card::before {
      content: "";
      position: absolute;
      inset: 10px;
      border: 1px solid rgba(194, 155, 73, 0.22);
      pointer-events: none;
    }
    .logo {
      height: 88px;
      width: auto;
      margin: 0 auto 18px;
      display: block;
    }
    .badge {
      display: inline-block;
      border: 1px solid #C29B49;
      color: #C29B49;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      padding: 6px 14px;
    }
    h1 {
      margin-top: 20px;
      font-size: clamp(22px, 4.5vw, 30px);
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      line-height: 1.25;
      color: #F5F0E6;
    }
    .line {
      width: 56px;
      height: 2px;
      background: #C29B49;
      margin: 18px auto;
    }
    p {
      font-size: 14.5px;
      line-height: 1.75;
      color: #CFC8BC;
      max-width: 460px;
      margin: 0 auto;
    }
    .actions {
      margin-top: 28px;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      position: relative;
    }
    .btn-gold {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      padding: 0 24px;
      background: #C29B49;
      color: #151412;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      text-decoration: none;
    }
    .btn-wire {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      padding: 0 24px;
      border: 1px solid rgba(245, 240, 230, 0.35);
      color: #F5F0E6;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      text-decoration: none;
    }
    .meta {
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid rgba(255, 255, 255, 0.12);
      font-size: 12px;
      line-height: 1.7;
      color: #9E978B;
    }
    .meta strong { color: #E8E2D6; }
  </style>
</head>
<body>
  <main class="card">
    <img src="/logo-vang.webp" alt="L&amp;L LUXURY AND LIFESTYLE" class="logo" />
    <span class="badge">Sắp ra mắt · Coming Soon</span>
    <h1>L&amp;L LUXURY AND LIFESTYLE</h1>
    <div class="line"></div>
    <p>
      Website chính thức <strong>l2lvn.com</strong> hiện đang trong giai đoạn hoàn thiện thiết kế và thủ tục đăng ký vận hành.
      Quý khách cần hỗ trợ hoặc tư vấn trực tiếp, vui lòng liên hệ qua Hotline hoặc Zalo bên dưới.
    </p>
    <div class="actions">
      <a class="btn-gold" href="https://zalo.me/0353458838" target="_blank" rel="noopener">Nhắn Zalo tư vấn</a>
      <a class="btn-wire" href="tel:0353458838">Gọi 0353 458 838</a>
    </div>
    <div class="meta">
      <div><strong>Địa chỉ kho hàng và trưng bày:</strong> B1.1 BT3-03 Khu đô thị Thanh Hà B Cienco5, Phú Lương, Hà Nội</div>
      <div>Giờ làm việc: 8h00 – 18h00 hằng ngày</div>
    </div>
  </main>
</body>
</html>`;
}

export async function onRequest(context: {
  request: Request;
  env: Env;
  next: () => Promise<Response>;
}): Promise<Response> {
  const { request, env, next } = context;
  if ((env?.BAO_TRI ?? '').trim() !== '1') {
    return next();
  }

  const url = new URL(request.url);
  if (DUONG_DAN_CONG_KHAI.has(url.pathname)) {
    return next();
  }

  const isHttps = url.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';

  // Chủ shop muốn khóa lại ngay để kiểm tra giao diện khách ngoài thấy
  if (url.searchParams.get('khoa') === '1') {
    url.searchParams.delete('khoa');
    return new Response(null, {
      status: 302,
      headers: {
        Location: url.pathname + (url.search ? url.search : ''),
        'Set-Cookie': `${TEN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`,
        'Cache-Control': 'no-store',
      },
    });
  }

  const maBiMat = (env?.MA_XEM_TRUOC ?? '').trim();
  if (maBiMat) {
    const tokenDung = await taoTokenCookie(maBiMat);

    // Mở khóa bằng link có tham số ?xem=<MA_XEM_TRUOC>
    const maNhap = (url.searchParams.get('xem') ?? '').trim();
    if (maNhap && soSanhAnToan(maNhap, maBiMat)) {
      url.searchParams.delete('xem');
      return new Response(null, {
        status: 302,
        headers: {
          Location: url.pathname + (url.search ? url.search : ''),
          'Set-Cookie': `${TEN_COOKIE}=${tokenDung}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${secureFlag}`,
          'Cache-Control': 'no-store',
        },
      });
    }

    // Kiểm tra cookie xem trước đã lưu trên trình duyệt của chủ shop
    const cookieHienTai = docCookie(request.headers.get('Cookie'), TEN_COOKIE);
    if (cookieHienTai && soSanhAnToan(cookieHienTai, tokenDung)) {
      return next();
    }
  }

  // Với API khi đang bảo trì → trả JSON 503
  if (url.pathname.startsWith('/api/')) {
    return new Response(JSON.stringify({ ok: false, loi: 'Website đang hoàn thiện, vui lòng quay lại sau.' }), {
      status: 503,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store',
      },
    });
  }

  return new Response(taoTrangSapRaMat(), {
    status: 503,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store',
      'Retry-After': '86400',
    },
  });
}
