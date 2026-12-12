// Chép ảnh sản phẩm (và video đang dùng trong products.csv) từ products/anh/ sang public/anh-sp/ trước khi chạy dev/build.
import fs from 'node:fs';
import path from 'node:path';
const nguon = path.resolve('../products/anh');
const csvPath = path.resolve('../products/products.csv');
const dich = path.resolve('public/anh-sp');
const manifest = path.resolve('src/data/anh-sp-kich-thuoc.json');
fs.rmSync(dich, { recursive: true, force: true });
fs.mkdirSync(dich, { recursive: true });
const videoDangDung = new Set();
if (fs.existsSync(csvPath)) {
  const txt = fs.readFileSync(csvPath, 'utf8');
  for (const m of txt.matchAll(/\b[\w.-]+\.(?:mp4|webm)\b/gi)) videoDangDung.add(m[0].toLowerCase());
}
let n = 0;
let nVideo = 0;
const bienThe = {};
let sharp;
try {
  const mod = await import('sharp');
  sharp = mod.default;
} catch {
  console.warn('[chep-anh] Không nạp được sharp; chỉ chép ảnh gốc, bỏ qua bản WebP 480/800.');
}
if (fs.existsSync(nguon)) {
  for (const f of fs.readdirSync(nguon)) {
    const src = path.join(nguon, f);
    if (/\.(mp4|webm)$/i.test(f)) {
      if (videoDangDung.has(f.toLowerCase())) {
        fs.copyFileSync(src, path.join(dich, f));
        nVideo++;
      }
      continue;
    }
    if (!/\.(jpe?g|png|webp|avif|gif)$/i.test(f)) continue;
    fs.copyFileSync(src, path.join(dich, f));
    n++;
    if (sharp) {
      try {
        const image = sharp(src, { animated: false });
        const meta = await image.metadata();
        if (!meta.width || !meta.height) continue;
        const stem = path.basename(f, path.extname(f));
        const dims = [];
        for (const width of [480, 800]) {
          if (meta.width <= width) continue;
          const out = `${stem}-${width}.webp`;
          await sharp(src).resize({ width, withoutEnlargement: true }).webp().toFile(path.join(dich, out));
          dims.push(width);
        }
        if (dims.length) bienThe[f] = { widths: dims, width: meta.width, height: meta.height };
      } catch (e) {
        console.warn(`[chep-anh] Không tạo được biến thể cho ${f}: ${e instanceof Error ? e.message : e}`);
      }
    }
  }
}
fs.mkdirSync(path.dirname(manifest), { recursive: true });
fs.writeFileSync(manifest, `${JSON.stringify(bienThe, null, 2)}\n`, 'utf8');
console.log(`[chep-anh] Đã chép ${n} ảnh sản phẩm (${Object.keys(bienThe).length} ảnh có biến thể) và ${nVideo} video.`);
