"""Tạo các phương án logo vector 2Dragon Leather + trang so sánh.
Chạy: python tao_logo.py  -> ghi các tệp .svg và so-sanh.html cùng thư mục.
"""
from pathlib import Path

OUT = Path(__file__).parent

# Bảng màu lấy theo logo gốc
XANH = "#1F6B35"     # xanh rồng
NAU = "#8B5A2B"      # nâu da bò
VANG = "#C9A23A"     # vàng đồng (trăng)
KEM = "#F7F1E1"      # nền kem
DEN = "#1D1B18"

FONT = "'Playfair Display', 'Times New Roman', serif"

# ---- Song long: hai thân rồng xoắn thành vòng tròn, đầu chầu trăng ----
import math

CX, CY = 100, 112


def _than_xoan():
    """Thân rồng trái: xoắn từ trên-trái, vòng qua đáy, thon dần về bên phải."""
    n, a0, a1 = 90, 225, -28
    pts, L, R = [], [], []
    for i in range(n + 1):
        t = i / n
        a = math.radians(a0 + (a1 - a0) * t)
        r = 66 - 14 * t
        pts.append((CX + r * math.cos(a), CY + r * math.sin(a), 16 * (1 - t ** 2.4) + 0.4))
    for i, (x, y, w) in enumerate(pts):
        x2, y2, _ = pts[min(i + 1, n)]
        x1, y1, _ = pts[max(i - 1, 0)]
        dx, dy = x2 - x1, y2 - y1
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        L.append((x + nx * w / 2, y + ny * w / 2))
        R.append((x - nx * w / 2, y - ny * w / 2))
    ring = L + R[::-1]
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in ring) + " Z"


THAN = _than_xoan()
# Đầu rồng vẽ quay sang phải, cổ ở gốc (0,0); sau đó xoay về phía trăng
DAU = ("M-8 10 C-12 -4 -8 -14 0 -18 L10 -22 C16 -27 23 -27 27 -22 L44 -18 "
       "C51 -17 55 -14 53 -9 L32 -8 L25 -5 L46 -1 C48 0 48 3 46 4 L22 6 "
       "C16 8 12 11 9 16 Z")
SUNG = ("M5 -21 C1 -35 -7 -45 -21 -51 C-11 -41 -5 -31 -2 -18 Z "
        "M14 -24 C14 -36 10 -44 2 -52 C6 -42 8 -32 7 -22 Z")
BOM = ("M-6 -10 C-18 -12 -28 -20 -32 -30 C-22 -22 -14 -20 -4 -18 Z "
       "M-9 2 C-22 2 -32 -4 -38 -14 C-28 -8 -18 -6 -8 -6 Z "
       "M-8 12 C-22 15 -32 11 -40 2 C-29 7 -18 8 -6 6 Z")
RAU = "M52 -11 C58 -6 58 4 52 9"
DAT_DAU = "translate(53.5 66) rotate(-22) scale(0.86)"


def rong(than, bom, mat, mirror=False):
    t = ' transform="translate(200 0) scale(-1 1)"' if mirror else ""
    return (f'<g{t}><path d="{THAN}" fill="{than}"/>'
            f'<g transform="{DAT_DAU}"><path d="{BOM}" fill="{bom}"/>'
            f'<path d="{SUNG}" fill="{than}"/><path d="{DAU}" fill="{than}"/>'
            f'<ellipse cx="20" cy="-17" rx="3.4" ry="2" fill="{mat}"/></g></g>')


def trang(uid, mau):
    # trăng lưỡi liềm bằng mask
    return (f'<mask id="m{uid}"><rect x="-50" y="-50" width="300" height="300" fill="#fff"/>'
            f'<circle cx="106" cy="11" r="10.5" fill="#000"/></mask>'
            f'<circle cx="100" cy="15" r="12.5" fill="{mau}" mask="url(#m{uid})"/>')


def bieu_tuong(uid, c1=XANH, c2=NAU, c3=VANG, mat=VANG, chu=True):
    """Song long chầu nguyệt: rồng xanh bờm nâu + rồng nâu bờm xanh, giữa là chữ 2D."""
    mono = (f'<text x="100" y="134" text-anchor="middle" font-family="{FONT}" '
            f'font-weight="700" font-size="58" fill="{c1}">2<tspan fill="{c2}">D</tspan></text>'
            if chu else "")
    return trang(uid, c3) + rong(c1, c2, mat) + rong(c2, c1, mat, mirror=True) + mono


def svg(view, body, w=None, h=None):
    size = f' width="{w}" height="{h}"' if w else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"{size}>'
            f'{body}</svg>')


# A. Biểu tượng + chữ xếp dọc (gần logo gốc nhất)
def pa_a(uid="a", chu1=XANH, chu2=NAU, **kw):
    return svg("0 0 400 340",
               f'<g transform="translate(80 0) scale(1.2)">{bieu_tuong(uid, **kw)}</g>'
               f'<text x="200" y="272" text-anchor="middle" font-family="{FONT}" '
               f'font-weight="700" font-size="46"><tspan fill="{chu1}">2DRAGON</tspan>'
               f'<tspan fill="{chu2}" dx="12">LEATHER</tspan></text>'
               f'<text x="200" y="310" text-anchor="middle" font-family="{FONT}" '
               f'font-size="17" letter-spacing="6" fill="{chu2}">ĐỒ DA CHẤT THẬT</text>')


# B. Chữ lồng 2D trong con dấu khâu tay (dập nổi lên da)
def pa_b(mau=XANH, mau2=NAU):
    return svg("0 0 200 200",
               f'<circle cx="100" cy="100" r="94" fill="none" stroke="{mau}" stroke-width="6"/>'
               f'<circle cx="100" cy="100" r="82" fill="none" stroke="{mau2}" stroke-width="2.2" '
               f'stroke-dasharray="7 5" stroke-linecap="round"/>'
               f'<text x="100" y="122" text-anchor="middle" font-family="{FONT}" '
               f'font-weight="700" font-size="76" fill="{mau}">2<tspan fill="{mau2}">D</tspan></text>'
               f'<text x="100" y="150" text-anchor="middle" font-family="{FONT}" '
               f'font-size="12" letter-spacing="5" fill="{mau2}">LEATHER</text>')


# C. Huy hiệu tròn: biểu tượng giữa, chữ chạy vòng (avatar, tem, hộp quà)
def pa_c(uid="c", nen=KEM, vien=XANH, chu=NAU, **kw):
    return svg("0 0 300 300",
               f'<defs><path id="tren{uid}" d="M42 150 A108 108 0 0 1 258 150"/>'
               f'<path id="duoi{uid}" d="M34 150 A116 116 0 0 0 266 150"/></defs>'
               f'<circle cx="150" cy="150" r="146" fill="{nen}"/>'
               f'<circle cx="150" cy="150" r="140" fill="none" stroke="{vien}" stroke-width="5"/>'
               f'<circle cx="150" cy="150" r="96" fill="none" stroke="{chu}" stroke-width="1.6" '
               f'stroke-dasharray="6 4"/>'
               f'<text font-family="{FONT}" font-weight="700" font-size="21" letter-spacing="3" fill="{vien}">'
               f'<textPath href="#tren{uid}" startOffset="50%" text-anchor="middle">2DRAGON LEATHER</textPath></text>'
               f'<text font-family="{FONT}" font-size="17" letter-spacing="5" fill="{chu}">'
               f'<textPath href="#duoi{uid}" startOffset="50%" text-anchor="middle">ĐỒ DA CHẤT THẬT</textPath></text>'
               f'<circle cx="34" cy="150" r="3" fill="{VANG}"/><circle cx="266" cy="150" r="3" fill="{VANG}"/>'
               f'<g transform="translate(60 66) scale(0.9)">{bieu_tuong(uid, **kw)}</g>')


# D. Logo ngang (đầu trang web, banner, hóa đơn)
def pa_d(uid="d", chu1=XANH, chu2=NAU, **kw):
    return svg("0 0 560 160",
               f'<g transform="translate(0 2) scale(0.82)">{bieu_tuong(uid, **kw)}</g>'
               f'<text x="178" y="88" font-family="{FONT}" font-weight="700" font-size="54" '
               f'fill="{chu1}">2DRAGON</text>'
               f'<line x1="180" y1="104" x2="548" y2="104" stroke="{VANG}" stroke-width="1.5"/>'
               f'<text x="180" y="134" font-family="{FONT}" font-size="18" letter-spacing="4" '
               f'fill="{chu2}">LEATHER · ĐỒ DA CHẤT THẬT</text>')


MONO_DEN = dict(c1=DEN, c2=DEN, c3=DEN, mat="#fff")
MONO_TRANG = dict(c1="#fff", c2="#fff", c3="#fff", mat=DEN)
MONO_DA = dict(c1="#4a2c14", c2="#4a2c14", c3="#4a2c14", mat="#7a4a24")
VANG_LA = dict(c1=VANG, c2=VANG, c3=VANG, mat="#111")

files = {
    "bieu-tuong.svg": svg("0 0 200 200", bieu_tuong("bt")),
    "pa-a-dung.svg": pa_a(),
    "pa-b-chu-long.svg": pa_b(),
    "pa-c-huy-hieu.svg": pa_c(),
    "pa-d-ngang.svg": pa_d(),
}
for name, s in files.items():
    (OUT / name).write_text(s, encoding="utf-8")

CARDS = [
    ("A", "Biểu tượng + chữ (xếp dọc)",
     "Giữ ý tưởng gốc “song long chầu nguyệt”: hai rồng xanh – nâu cùng hướng về vầng trăng vàng. "
     "Vẽ lại phẳng, ít chi tiết để in, thêu, dập được.", pa_a("a1"),
     pa_a("a2", chu1="#fff", chu2="#E9D9B8", c1="#7FC08F", c2="#C89A64"), pa_a("a3", chu1=DEN, chu2=DEN, **MONO_DEN)),
    ("B", "Chữ lồng 2D – con dấu khâu tay",
     "Chỉ còn chữ “2D” trong vòng chỉ khâu. Rõ ở cỡ nhỏ nhất, hợp để dập nổi lên ví, thắt lưng, mác da.",
     pa_b(), pa_b("#fff", "#E9D9B8"), pa_b(DEN, DEN)),
    ("C", "Huy hiệu tròn",
     "Biểu tượng ở giữa, tên và slogan chạy vòng. Vừa khít khung tròn avatar Shopee/TikTok/Zalo, làm tem niêm phong hộp quà.",
     pa_c("c1"), pa_c("c2", nen="#15140F", vien=VANG, chu="#E9D9B8", c1="#7FC08F", c2="#C89A64"),
     pa_c("c3", nen="#fff", vien=DEN, chu=DEN, **MONO_DEN)),
    ("D", "Logo ngang",
     "Cho đầu website, ảnh bìa Facebook/Shopee, hóa đơn, danh thiếp – nơi chỗ cao hẹp.",
     pa_d("d1"), pa_d("d2", chu1="#fff", chu2="#E9D9B8", c1="#7FC08F", c2="#C89A64"),
     pa_d("d3", chu1=DEN, chu2=DEN, **MONO_DEN)),
]

cards_html = ""
for key, ten, y_nghia, sang, toi, mono in CARDS:
    cards_html += f"""
<section class="card">
  <h2><span class="k">{key}</span>{ten}</h2>
  <p>{y_nghia}</p>
  <div class="row">
    <figure class="bg-kem">{sang}<figcaption>Nền sáng</figcaption></figure>
    <figure class="bg-toi">{toi}<figcaption>Nền tối</figcaption></figure>
    <figure class="bg-trang">{mono}<figcaption>Một màu</figcaption></figure>
  </div>
</section>"""

sz = lambda s, px: s.replace("<svg ", f'<svg width="{px}" height="{px}" ', 1)
avatar_c = pa_c("av")
avatar_b = pa_b()
test_nho = "".join(
    f'<div class="tn"><div class="circ" style="width:{px}px;height:{px}px">{sz(pa_c(f"t{px}"), px)}</div>'
    f'<div class="circ" style="width:{px}px;height:{px}px;background:{KEM}">{sz(pa_b(), px)}</div>'
    f'<span>{px}px</span></div>' for px in (160, 96, 48, 32))

import base64
ANH_GOC = "data:image/png;base64," + base64.b64encode((OUT / "logo-goc.png").read_bytes()).decode()
html = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>2Dragon Leather – Phương án logo</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Be+Vietnam+Pro:wght@400;600&display=swap&subset=vietnamese" rel="stylesheet">
<style>
:root{{--xanh:{XANH};--nau:{NAU};--vang:{VANG};--kem:{KEM}}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:'Be Vietnam Pro',sans-serif;background:#EFE8D6;color:#2a241c;line-height:1.5}}
header{{padding:32px 20px 8px;max-width:1100px;margin:auto}}
h1{{font-family:'Playfair Display',serif;margin:0 0 6px;color:var(--xanh)}}
.wrap{{max-width:1100px;margin:auto;padding:0 20px 40px}}
.card{{background:#fff;border-radius:14px;padding:20px;margin:18px 0;box-shadow:0 1px 3px #0001}}
.card h2{{margin:0 0 4px;font-size:20px;display:flex;align-items:center;gap:10px}}
.k{{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--xanh);color:#fff;font-size:16px}}
.card p{{margin:0 0 14px;color:#5b5145}}
.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
figure{{margin:0;border-radius:10px;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:220px}}
figure svg{{width:100%;max-height:200px}}
figcaption{{font-size:12px;margin-top:8px;opacity:.7}}
.bg-kem{{background:var(--kem)}} .bg-toi{{background:#15140F;color:#ddd}} .bg-trang{{background:#fff;border:1px solid #eee}}
.goc img{{width:220px;border-radius:10px}}
.goc{{display:flex;gap:20px;align-items:center;flex-wrap:wrap}}
.goc ul{{margin:0;padding-left:18px;color:#5b5145}}
.tests{{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-end}}
.tn{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}}
.circ{{border-radius:50%;overflow:hidden;display:grid;place-items:center;box-shadow:0 0 0 1px #0002}}
.mock{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
.mock>div{{border-radius:12px;min-height:240px;display:grid;place-items:center;position:relative;overflow:hidden}}
.mock span{{position:absolute;bottom:8px;left:12px;font-size:12px;color:#fff;opacity:.8}}
.da{{background:radial-gradient(circle at 30% 30%,#9a6436,#6b3f1d 70%,#4f2d13)}}
.da svg{{width:46%;filter:drop-shadow(1px 1px 0 #ffffff26) drop-shadow(-1px -1px 0 #0006)}}
.hop{{background:linear-gradient(135deg,#1b1a17,#0d0c0a)}}
.hop svg{{width:60%}}
.ava{{background:#ddd}}
.ava .circ{{width:170px;height:170px}}
@media(max-width:760px){{.row,.mock{{grid-template-columns:1fr}}}}
</style></head><body>
<header><h1>2Dragon Leather – Phương án logo</h1>
<div>Vẽ lại bằng vector từ logo gốc. Chọn 1 phương án chính; các phương án còn lại dùng làm bộ phụ trợ (dấu dập da, avatar, logo ngang).</div></header>
<div class="wrap">
<section class="card"><h2>Logo gốc của shop</h2>
<div class="goc"><img src="{ANH_GOC}" alt="Logo gốc">
<ul><li>Ý tưởng mạnh: hai rồng chầu trăng, xanh + nâu da – nên giữ.</li>
<li>Là ảnh vẽ nhiều chi tiết, đổ bóng, vân da → thu nhỏ làm avatar bị nhòe, không dập nổi lên da hay thêu được.</li>
<li>Chữ “2Dragon” dính liền, khó đọc ở cỡ nhỏ.</li></ul></div></section>
{cards_html}
<section class="card"><h2>Thử thu nhỏ (avatar tròn)</h2>
<p>Hàng trên: huy hiệu C · hàng dưới: chữ lồng B. Ở 32–48px (cỡ hiện trong danh sách chat, bình luận) bản B rõ hơn.</p>
<div class="tests">{test_nho}</div></section>
<section class="card"><h2>Thử trên sản phẩm</h2>
<div class="mock">
<div class="da">{pa_b("#3e2410", "#3e2410")}<span>Dập chìm lên da (B)</span></div>
<div class="hop">{pa_c("hp", nen="none", vien=VANG, chu=VANG, **VANG_LA)}<span>Ép kim vàng trên hộp quà (C)</span></div>
<div class="ava"><div class="circ">{sz(avatar_c, 170)}</div><span style="color:#333">Avatar shop (C)</span></div>
</div></section>
<section class="card"><h2>Màu &amp; chữ</h2>
<p>Xanh rồng <b>{XANH}</b> · Nâu da <b>{NAU}</b> · Vàng đồng <b>{VANG}</b> · Kem nền <b>{KEM}</b> · Đen <b>{DEN}</b><br>
Chữ logo: Playfair Display (có dấu tiếng Việt, miễn phí dùng thương mại). Chữ nội dung: Be Vietnam Pro.</p></section>
</div></body></html>"""
(OUT / "so-sanh.html").write_text(html, encoding="utf-8")
print("OK:", ", ".join(list(files) + ["so-sanh.html"]))
