import kichThuocAnh from '../data/anh-sp-kich-thuoc.json' with { type: 'json' };

type BienTheAnh = { widths: number[]; width: number; height: number };
const manifest = kichThuocAnh as Record<string, BienTheAnh>;

function tenTep(src: string): string {
  try { return decodeURIComponent(new URL(src, 'https://ll.invalid').pathname.split('/').pop() ?? ''); }
  catch { return ''; }
}

export function thuocTinhAnh(src: string, width: number, height: number, sizes: string): { srcset?: string; sizes?: string; width: number; height: number } {
  const out: { srcset?: string; sizes?: string; width: number; height: number } = { width, height };
  const entry = manifest[tenTep(src)];
  if (!entry?.widths.length) return out;
  out.width = entry.width;
  out.height = entry.height;
  const stem = src.replace(/\.[^.\/]+(?=($|\?))/, '');
  out.srcset = [...entry.widths.map((w) => `${stem}-${w}.webp ${w}w`), `${src} ${entry.width}w`].join(', ');
  out.sizes = sizes;
  return out;
}
