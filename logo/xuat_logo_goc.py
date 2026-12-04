"""Xuất bộ logo từ ảnh gốc logo-goc.png (2Dragon Leather).
Chạy: python xuat_logo_goc.py  -> thư mục xuat/
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

GOC = Path(__file__).parent
OUT = GOC / "xuat"
OUT.mkdir(exist_ok=True)

KEM = (250, 244, 224)
im = Image.open(GOC / "logo-goc.png").convert("RGB")
a = np.asarray(im).astype(np.float32)

# 1) Ước lượng nền (kem, có loang sáng tối) bằng cách che phần logo rồi làm mờ lấp chỗ trống
d0 = np.abs(a - a[5, 5]).sum(2)
mask_logo = Image.fromarray(((d0 > 30) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15))
keep = 1 - np.asarray(mask_logo, dtype=np.float32) / 255


def mo(x, r=30, lan=3):
    """Làm mờ hộp lặp lại (xấp xỉ Gaussian) bằng numpy."""
    for _ in range(lan):
        for ax in (0, 1):
            c = np.cumsum(np.pad(x, [(r + 1, r) if i == ax else (0, 0) for i in range(x.ndim)], mode="edge"), axis=ax)
            x = (np.take(c, range(2 * r + 1, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * r - 1), axis=ax)) / (2 * r + 1)
    return x


num = mo(a * keep[..., None])
den = mo(keep)
bg = num / np.maximum(den[..., None], 1e-3)

# 2) Tách nền: độ trong theo khoảng cách màu so với nền, rồi khử viền kem
dist = np.sqrt(((a - bg) ** 2).sum(2))
alpha = np.clip((dist - 10) / 45, 0, 1)
col = (a - (1 - alpha[..., None]) * bg) / np.maximum(alpha[..., None], 1e-3)
col = np.clip(np.where(alpha[..., None] > 0, col, 0), 0, 255)
rgba = np.dstack([col, alpha * 255]).astype(np.uint8)
trong = Image.fromarray(rgba, "RGBA")


def cat(img, box, pad=0):
    x0, y0, x1, y1 = box
    return img.crop((x0 - pad, y0 - pad, x1 + pad, y1 + pad))


def bbox(img, y0=0, y1=None):
    al = np.asarray(img)[y0:y1, :, 3]
    ys, xs = np.where(al > 40)
    return xs.min(), ys.min() + y0, xs.max() + 1, ys.max() + 1 + y0


bb_all = bbox(trong)
bb_sym = bbox(trong, 0, 715)
bb_txt = bbox(trong, 715, 900)
logo_tt = cat(trong, bb_all, 24)
sym_tt = cat(trong, bb_sym, 12)
txt_tt = cat(trong, bb_txt, 8)
logo_tt.save(OUT / "2dragon-logo-nen-trong-suot.png")
sym_tt.save(OUT / "2dragon-bieu-tuong-nen-trong-suot.png")


def dan(canvas, layer, cx, cy, h=None, w=None):
    if h:
        layer = layer.resize((round(layer.width * h / layer.height), h), Image.LANCZOS)
    if w:
        layer = layer.resize((w, round(layer.height * w / layer.width)), Image.LANCZOS)
    canvas.alpha_composite(layer, (round(cx - layer.width / 2), round(cy - layer.height / 2)))
    return canvas


def nen(w, h, mau=KEM):
    return Image.new("RGBA", (w, h), mau + (255,))


# 3) Avatar 1024 (Shopee, TikTok, Facebook, Zalo) – an toàn khi bị cắt tròn
av = dan(nen(1024, 1024), sym_tt, 512, 500, h=700)
av.convert("RGB").save(OUT / "avatar-bieu-tuong-1024.png")
# Avatar có chữ: toàn bộ logo, thu nhỏ để nằm gọn trong vòng tròn
av2 = dan(nen(1024, 1024), logo_tt, 512, 512, w=760)
av2.convert("RGB").save(OUT / "avatar-co-chu-1024.png")

# 4) Logo vuông đầy đủ trên nền kem phẳng (thay nền loang của ảnh gốc)
vg = dan(nen(1200, 1200), logo_tt, 600, 600, w=1000)
vg.convert("RGB").save(OUT / "2dragon-logo-vuong-1200.png")

# 5) Logo ngang: biểu tượng trái + chữ phải
H = 420
s = sym_tt.resize((round(sym_tt.width * H / sym_tt.height), H), Image.LANCZOS)
t = txt_tt.resize((1000, round(txt_tt.height * 1000 / txt_tt.width)), Image.LANCZOS)
W = 60 + s.width + 50 + t.width + 60
ngang_tt = Image.new("RGBA", (W, H + 80), (0, 0, 0, 0))
ngang_tt.alpha_composite(s, (60, 40))
ngang_tt.alpha_composite(t, (60 + s.width + 50, 40 + (H - t.height) // 2))
ngang_tt.save(OUT / "2dragon-logo-ngang-nen-trong-suot.png")
ng = nen(W, H + 80)
ng.alpha_composite(ngang_tt)
ng.convert("RGB").save(OUT / "2dragon-logo-ngang.png")

print("OK", [p.name for p in sorted(OUT.iterdir())])
