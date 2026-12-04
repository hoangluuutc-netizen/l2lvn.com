"""Logo 2Dragon Leather – BẢN 2: tối giản, nét mảnh, một màu, chữ viết thường.
Chạy: python tao_logo_v2.py -> ghi v2-*.svg và so-sanh-v2.html cùng thư mục.
"""
import base64
import math
from pathlib import Path

OUT = Path(__file__).parent

NAU = "#6E4524"      # nâu da đậm
DONG = "#B08A52"     # vàng đồng
XANH = "#173B2B"     # xanh rừng đậm (nền sang)
KEM = "#F6F0E2"
DEN = "#1D1B18"

FONT_TEN = "'Cormorant Garamond', 'Times New Roman', serif"
FONT_PHU = "'Be Vietnam Pro', Arial, sans-serif"

CX, CY = 100, 112


def _than():
    n, a0, a1 = 100, 218, -30
    pts, L, R = [], [], []
    for i in range(n + 1):
        t = i / n
        a = math.radians(a0 + (a1 - a0) * t)
        r = 64 - 12 * t
        pts.append((CX + r * math.cos(a), CY + r * math.sin(a), 8.5 * (1 - t ** 2.6) + 0.3))
    for i, (x, y, w) in enumerate(pts):
        x2, y2, _ = pts[min(i + 1, n)]
        x1, y1, _ = pts[max(i - 1, 0)]
        dx, dy = x2 - x1, y2 - y1
        d = math.hypot(dx, dy) or 1
        nx, ny = -dy / d, dx / d
        L.append((x + nx * w / 2, y + ny * w / 2))
        R.append((x - nx * w / 2, y - ny * w / 2))
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in L + R[::-1]) + " Z"


THAN = _than()
# Đầu rồng tối giản (quay phải, cổ ở gốc 0,0)
DAU = ("M-4 5 C-6 -4 -2 -11 6 -14 L14 -16 C18 -19 23 -19 26 -16 L33 -14 "
       "C36 -18 40 -17 41 -13 C45 -12 47 -9 45 -6 L30 -5 L25 -3 L39 0 "
       "C41 1 40 3 38 3 L20 3 C14 4 8 6 4 9 Z")
# Sừng rồng phân nhánh (gạc) – dấu hiệu nhận ra rồng, không lẫn với dê/ngựa
SUNG = ("M9 -14 C5 -22 -2 -28 -14 -31 C-5 -26 0 -21 3 -13 Z "
        "M0 -19 C0 -29 2 -35 7 -40 C4 -33 4 -28 5 -19 Z "
        "M-8 -24 C-10 -33 -10 -39 -6 -45 C-7 -38 -6 -33 -3 -24 Z")
# Bờm cuộn ra sau gáy + râu rồng
BOM = ("M-3 -2 C-12 -2 -19 3 -23 11 C-15 6 -9 4 -1 4 Z "
       "M-4 -9 C-13 -12 -20 -10 -26 -4 C-18 -6 -11 -5 -3 -3 Z")
# mắt khoét rỗng (trong suốt trên mọi nền)
MAT = "M15.2 -11 a2.8 1.5 0 1 0 5.6 0 a2.8 1.5 0 1 0 -5.6 0 Z"
RAU = "M35 -4 C42 2 40 12 30 16"
DAT_DAU = "translate(49 71.5) rotate(-15) scale(1.12)"


def rong(mau, nen, mirror=False, tach=False):
    t = ' transform="translate(200 0) scale(-1 1)"' if mirror else ""
    # tach: viền màu nền để thấy rõ thân rồng đè lên nhau
    k = f' stroke="{nen}" stroke-width="3" paint-order="stroke"' if tach and nen != "none" else ""
    return (f'<g{t}><path d="{THAN}" fill="{mau}"{k}/>'
            f'<g transform="{DAT_DAU}"><path d="{BOM}" fill="{mau}"/>'
            f'<path d="{SUNG}" fill="{mau}"/><path d="{DAU} {MAT}" fill="{mau}" fill-rule="evenodd"{k}/>'
            f'<path d="{RAU}" fill="none" stroke="{mau}" stroke-width="1.6" stroke-linecap="round"/>'
            f'</g></g>')


def trang(uid, mau):
    return (f'<mask id="m{uid}"><rect x="-60" y="-60" width="320" height="320" fill="#fff"/>'
            f'<circle cx="105.5" cy="15" r="9.5" fill="#000"/></mask>'
            f'<circle cx="100" cy="19" r="11" fill="{mau}" mask="url(#m{uid})"/>')


def bieu_tuong(uid, mau=NAU, nen=KEM, mau_trang=None):
    return (trang(uid, mau_trang or mau) + rong(mau, nen)
            + rong(mau, nen, mirror=True, tach=True))


def svg(view, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}">{body}</svg>'


def ten(x, y, size, mau, anchor="middle"):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT_TEN}" '
            f'font-weight="600" font-size="{size}" fill="{mau}">2Dragon Leather</text>')


def slogan(x, y, size, mau, anchor="middle", ls=5):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{FONT_PHU}" '
            f'font-weight="500" font-size="{size}" letter-spacing="{ls}" fill="{mau}">ĐỒ DA CHẤT THẬT</text>')


# 1. Logo chính – xếp dọc
def doc(uid, mau=NAU, nen=KEM, phu=DONG):
    return svg("0 0 400 350",
               (f'<rect width="400" height="350" fill="{nen}"/>' if nen != "none" else "")
               + f'<g transform="translate(95 4) scale(1.05)">{bieu_tuong(uid, mau, nen, phu)}</g>'
               + ten(200, 266, 50, mau)
               + f'<line x1="150" y1="288" x2="250" y2="288" stroke="{phu}" stroke-width="1.2"/>'
               + slogan(204, 314, 14, mau))


# 2. Logo ngang
def ngang(uid, mau=NAU, nen=KEM, phu=DONG):
    return svg("0 0 600 170",
               (f'<rect width="600" height="170" fill="{nen}"/>' if nen != "none" else "")
               + f'<g transform="translate(10 4) scale(0.82)">{bieu_tuong(uid, mau, nen, phu)}</g>'
               + ten(192, 92, 54, mau, "start")
               + f'<line x1="194" y1="110" x2="248" y2="110" stroke="{phu}" stroke-width="1.2"/>'
               + slogan(194, 136, 14, mau, "start", 5))


# 3. Avatar tròn – chỉ biểu tượng (đọc rõ ở cỡ nhỏ)
def avatar(uid, mau=DONG, nen=XANH):
    return svg("0 0 200 200",
               f'<circle cx="100" cy="100" r="100" fill="{nen}"/>'
               f'<circle cx="100" cy="100" r="91" fill="none" stroke="{mau}" stroke-width="1.2"/>'
               f'<g transform="translate(24 20) scale(0.76)">{bieu_tuong(uid, mau, nen)}</g>')


# 4. Dấu dập da – biểu tượng + vòng chỉ khâu
def dau_da(uid, mau=NAU, nen=KEM):
    return svg("0 0 200 200",
               f'<circle cx="100" cy="100" r="95" fill="none" stroke="{mau}" stroke-width="2"/>'
               f'<circle cx="100" cy="100" r="87" fill="none" stroke="{mau}" stroke-width="1.6" '
               f'stroke-dasharray="5 4" stroke-linecap="round"/>'
               f'<g transform="translate(30 22) scale(0.7)">{bieu_tuong(uid, mau, nen)}</g>'
               f'<text x="100" y="178" text-anchor="middle" font-family="{FONT_TEN}" font-weight="600" '
               f'font-size="15" fill="{mau}">2Dragon</text>')


files = {
    "v2-bieu-tuong.svg": svg("0 0 200 200", bieu_tuong("bt", nen="none")),
    "v2-doc.svg": doc("f1", nen="none"),
    "v2-ngang.svg": ngang("f2", nen="none"),
    "v2-avatar.svg": avatar("f3"),
    "v2-dau-da.svg": dau_da("f4", nen="none"),
}
for name, s in files.items():
    (OUT / name).write_text(s, encoding="utf-8")

PHOI = [  # (tên phối màu, màu chính, nền, màu phụ)
    ("Nâu da trên kem", NAU, KEM, DONG),
    ("Vàng đồng trên xanh rừng", DONG, XANH, DONG),
    ("Một màu đen", DEN, "#FFFFFF", DEN),
]


def hang(fn, uid):
    out = ""
    for i, (nhan, m, n, p) in enumerate(PHOI):
        out += (f'<figure style="background:{n}">{fn(f"{uid}{i}", m, n, p)}'
                f'<figcaption style="color:{m}">{nhan}</figcaption></figure>')
    return out


ANH_GOC = "data:image/png;base64," + base64.b64encode((OUT / "logo-goc.png").read_bytes()).decode()
sz = lambda s, px: s.replace("<svg ", f'<svg width="{px}" height="{px}" ', 1)
thu_nho = "".join(
    f'<div class="tn">{sz(avatar(f"t{px}"), px)}<span>{px}px</span></div>' for px in (160, 96, 48, 32))

html = f"""<!doctype html><html lang="vi"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>2Dragon Leather – Logo bản 2 (tối giản)</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Be+Vietnam+Pro:wght@400;500;600&display=swap" rel="stylesheet">
<style>
*{{box-sizing:border-box}}
body{{margin:0;font-family:'Be Vietnam Pro',sans-serif;background:#EEE8DA;color:#2a241c;line-height:1.5}}
.wrap{{max-width:1100px;margin:auto;padding:28px 20px 40px}}
h1{{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:34px;margin:0;color:{NAU}}}
.card{{background:#fff;border-radius:14px;padding:20px;margin:18px 0;box-shadow:0 1px 3px #0001}}
.card h2{{margin:0 0 4px;font-size:19px}} .card p{{margin:0 0 14px;color:#5b5145}}
.row{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
figure{{margin:0;border-radius:10px;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:200px;border:1px solid #0000000d}}
figure svg{{width:100%;max-height:230px}}
figcaption{{font-size:12px;margin-top:8px;opacity:.75}}
.goc{{display:flex;gap:18px;align-items:center;flex-wrap:wrap}} .goc img{{width:150px;border-radius:10px}}
.tests{{display:flex;gap:24px;align-items:flex-end;flex-wrap:wrap}} .tn{{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px}}
.mock{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}}
.mock>div{{border-radius:12px;min-height:240px;display:grid;place-items:center;position:relative;overflow:hidden}}
.mock span{{position:absolute;bottom:8px;left:12px;font-size:12px;color:#fff;opacity:.85}}
.da{{background:radial-gradient(circle at 30% 30%,#9a6436,#6b3f1d 70%,#4f2d13)}}
.da svg{{width:48%;filter:drop-shadow(1px 1px 0 #ffffff2e) drop-shadow(-1px -1px 0 #0007)}}
.hop{{background:linear-gradient(135deg,{XANH},#0e2419)}} .hop svg{{width:78%}}
.the{{background:#d9d3c5}} .the>div{{width:82%;aspect-ratio:1.75;background:{KEM};border-radius:6px;box-shadow:0 6px 18px #0003;display:grid;place-items:center}}
.the>div svg{{width:86%}}
@media(max-width:760px){{.row,.mock{{grid-template-columns:1fr}}}}
</style></head><body><div class="wrap">
<h1>2Dragon Leather – Logo bản 2</h1>
<div>Theo yêu cầu: rồng <b>tối giản, nét mảnh, một màu</b>; tên viết <b>“2Dragon Leather”</b> chữ có chân thanh lịch như logo gốc.</div>

<section class="card"><h2>Ý tưởng</h2><div class="goc"><img src="{ANH_GOC}" alt="Logo gốc">
<p style="margin:0;max-width:640px">Giữ “song long chầu nguyệt” của logo gốc nhưng rút gọn: thân rồng mảnh thành một vòng tròn khép kín (bền vững, trọn vẹn), mỗi rồng chỉ còn đầu – một sừng – một bờm. Dùng <b>một màu</b> nên in, ép kim, dập da đều đẹp và rẻ.</p></div></section>

<section class="card"><h2>1. Logo chính (xếp dọc)</h2><p>Hộp quà, túi giấy, catalog, tem bảo hành.</p>
<div class="row">{hang(doc, "d")}</div></section>

<section class="card"><h2>2. Logo ngang</h2><p>Ảnh bìa Facebook/Shopee/TikTok, website, hóa đơn, danh thiếp.</p>
<div class="row">{hang(ngang, "n")}</div></section>

<section class="card"><h2>3. Avatar &amp; dấu dập da</h2><p>Avatar chỉ dùng biểu tượng (chữ quá nhỏ sẽ không đọc được); tên shop đã hiện cạnh avatar.</p>
<div class="row">
<figure style="background:#fff">{avatar("a1")}<figcaption>Avatar – vàng đồng / xanh rừng</figcaption></figure>
<figure style="background:#fff">{avatar("a2", KEM, NAU)}<figcaption>Avatar – kem / nâu da</figcaption></figure>
<figure style="background:{KEM}">{dau_da("dd")}<figcaption>Dấu dập da</figcaption></figure>
</div></section>

<section class="card"><h2>Thử thu nhỏ</h2><p>Ở 32–48px (danh sách chat, bình luận) vẫn nhận ra vòng tròn + hai đầu rồng + trăng.</p>
<div class="tests">{thu_nho}</div></section>

<section class="card"><h2>Thử trên sản phẩm</h2><div class="mock">
<div class="da">{dau_da("mk1", "#3e2410", "none")}<span>Dập chìm lên ví da</span></div>
<div class="hop">{doc("mk2", DONG, "none", DONG)}<span>Ép kim đồng trên hộp quà xanh rừng</span></div>
<div class="the"><div>{ngang("mk3", NAU, "none", DONG)}</div><span style="color:#333">Danh thiếp</span></div>
</div></section>

<section class="card"><h2>Màu &amp; chữ</h2>
<p>Nâu da <b>{NAU}</b> · Vàng đồng <b>{DONG}</b> · Xanh rừng <b>{XANH}</b> · Kem <b>{KEM}</b><br>
Tên: Cormorant Garamond 600 · Slogan &amp; nội dung: Be Vietnam Pro (cả hai có dấu tiếng Việt, miễn phí dùng thương mại).</p></section>
</div></body></html>"""
(OUT / "so-sanh-v2.html").write_text(html, encoding="utf-8")
print("OK:", ", ".join(list(files) + ["so-sanh-v2.html"]))
