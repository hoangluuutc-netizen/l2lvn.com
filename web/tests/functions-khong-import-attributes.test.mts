// Chặn lỗi dựng web 19/12/2026: bộ dựng Functions của Cloudflare Pages không hiểu
// `import ... with { type: 'json' }`. Mã trong functions/ phải nạp JSON không kèm `with`
// (khi test, tests/nap-json.mjs lo phần này).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const thuMuc = join(import.meta.dirname, '..', 'functions');

function tatCaTep(dir: string): string[] {
  return readdirSync(dir).flatMap((ten) => {
    const p = join(dir, ten);
    return statSync(p).isDirectory() ? tatCaTep(p) : /\.(ts|js|mjs)$/.test(ten) ? [p] : [];
  });
}

test('functions/ không dùng import attributes (with { type: ... }) vì Cloudflare Pages không dựng được', () => {
  const vietPham = tatCaTep(thuMuc).filter((p) => /\bwith\s*\{\s*type\s*:/.test(readFileSync(p, 'utf8')));
  assert.deepEqual(vietPham, []);
});
