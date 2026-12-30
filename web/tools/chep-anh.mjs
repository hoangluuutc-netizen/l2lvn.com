// Chép ảnh sản phẩm và video đang dùng (từ products.csv + src/data/video-theo-mau.json)
// từ products/anh/ sang public/anh-sp/ trước khi chạy dev/build/test.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function trichTenTepVideoTuJson(giaTri, ketQua, duongDanKhoa = '') {
  if (typeof giaTri === 'string') {
    const ten = giaTri.trim().replace(/^\/anh-sp\//i, '');
    if (!ten || !/^[\w.-]+\.(?:mp4|webm)$/i.test(ten)) {
      throw new Error(`[chep-anh] Tên tệp video không hợp lệ tại "${duongDanKhoa || 'root'}": "${giaTri}"`);
    }
    ketQua.set(ten.toLowerCase(), ten);
    return;
  }
  if (giaTri && typeof giaTri === 'object') {
    for (const [k, v] of Object.entries(giaTri)) {
      trichTenTepVideoTuJson(v, ketQua, duongDanKhoa ? `${duongDanKhoa}.${k}` : k);
    }
  }
}

/** Thu thập danh sách tệp video cần chép (map chữ thường -> tên gốc để báo lỗi rõ). */
export function thuThapVideoCanChep({
  csvPath = path.resolve('../products/products.csv'),
  videoJsonPath = path.resolve('src/data/video-theo-mau.json'),
} = {}) {
  const videoTheoTenThuong = new Map();
  if (fs.existsSync(csvPath)) {
    const txt = fs.readFileSync(csvPath, 'utf8');
    for (const m of txt.matchAll(/\b[\w.-]+\.(?:mp4|webm)\b/gi)) {
      const ten = m[0];
      if (!videoTheoTenThuong.has(ten.toLowerCase())) {
        videoTheoTenThuong.set(ten.toLowerCase(), ten);
      }
    }
  }
  if (videoJsonPath && fs.existsSync(videoJsonPath)) {
    const raw = fs.readFileSync(videoJsonPath, 'utf8');
    const json = JSON.parse(raw);
    trichTenTepVideoTuJson(json, videoTheoTenThuong);
  }
  return videoTheoTenThuong;
}

export async function chayChepAnh({
  nguon = path.resolve('../products/anh'),
  csvPath = path.resolve('../products/products.csv'),
  videoJsonPath = path.resolve('src/data/video-theo-mau.json'),
  dich = path.resolve('public/anh-sp'),
  manifest = path.resolve('src/data/anh-sp-kich-thuoc.json'),
  taoBienTheWebp = true,
  ghiLog = true,
} = {}) {
  fs.rmSync(dich, { recursive: true, force: true });
  fs.mkdirSync(dich, { recursive: true });

  const videoCanChep = thuThapVideoCanChep({ csvPath, videoJsonPath });
  const danhSachNguon = fs.existsSync(nguon) ? fs.readdirSync(nguon) : [];
  const tepNguonTheoThuong = new Map(danhSachNguon.map((f) => [f.toLowerCase(), f]));

  const videoThieu = [];
  for (const [tenThuong, tenGoc] of videoCanChep.entries()) {
    const tenThat = tepNguonTheoThuong.get(tenThuong);
    if (!tenThat || tenThat !== tenGoc) {
      videoThieu.push(tenGoc);
    }
  }
  if (videoThieu.length > 0) {
    throw new Error(
      `[chep-anh] Thiếu tệp video bắt buộc trong "${nguon}": ${videoThieu.join(', ')}. Dừng build.`
    );
  }

  let n = 0;
  let nVideo = 0;
  const bienThe = {};
  let sharp = null;
  if (taoBienTheWebp) {
    try {
      const mod = await import('sharp');
      sharp = mod.default;
    } catch {
      if (ghiLog) {
        console.warn('[chep-anh] Không nạp được sharp; chỉ chép ảnh gốc, bỏ qua bản WebP 480/800.');
      }
    }
  }

  for (const f of danhSachNguon) {
    const src = path.join(nguon, f);
    if (/\.(mp4|webm)$/i.test(f)) {
      if (videoCanChep.has(f.toLowerCase())) {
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
        if (ghiLog) {
          console.warn(`[chep-anh] Không tạo được biến thể cho ${f}: ${e instanceof Error ? e.message : e}`);
        }
      }
    }
  }

  fs.mkdirSync(path.dirname(manifest), { recursive: true });
  fs.writeFileSync(manifest, `${JSON.stringify(bienThe, null, 2)}\n`, 'utf8');
  if (ghiLog) {
    console.log(`[chep-anh] Đã chép ${n} ảnh sản phẩm (${Object.keys(bienThe).length} ảnh có biến thể) và ${nVideo} video.`);
  }
  return { soAnh: n, soVideo: nVideo, soAnhBienThe: Object.keys(bienThe).length };
}

const laChayTrucTiep =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (laChayTrucTiep) {
  try {
    await chayChepAnh();
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
