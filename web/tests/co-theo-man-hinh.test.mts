import test from 'node:test';
import assert from 'node:assert/strict';
import { coTheoManHinh } from '../src/lib/sua-chu-toan-trang.ts';

test('cỡ chữ lớn co lại trên điện thoại, đủ cỡ từ 1024px', () => {
  assert.equal(coTheoManHinh(14, 16), '14px');
  const [, min, vw, max] = coTheoManHinh(38, 24).match(/^clamp\((\d+)px, ([\d.]+)vw, (\d+)px\)$/)!.map(Number);
  assert.equal(min, 24);
  assert.equal(max, 38);
  assert.ok((vw * 390) / 100 < 24);
  assert.ok(Math.abs((vw * 1024) / 100 - 38) < 0.1);
});
