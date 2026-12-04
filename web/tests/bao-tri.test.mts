import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { onRequest } from '../functions/_middleware.ts';

const nextOk = async () => new Response('OK_WEB', { status: 200 });

describe('Chế độ khóa tạm Sắp ra mắt (functions/_middleware.ts)', () => {
  test('BAO_TRI tắt → mở web bình thường', async () => {
    const r = await onRequest({ request: new Request('https://l2lvn.com/'), env: { BAO_TRI: '0' }, next: nextOk });
    assert.equal(r.status, 200);
    assert.equal(await r.text(), 'OK_WEB');
  });

  test('BAO_TRI=1 khách ngoài → trả 503 + noindex + trang Sắp ra mắt (không có giỏ hàng)', async () => {
    const r = await onRequest({ request: new Request('https://l2lvn.com/lp/vi-da-nguyen-khoi'), env: { BAO_TRI: '1', MA_XEM_TRUOC: 'll-secret-99' }, next: nextOk });
    assert.equal(r.status, 503);
    assert.equal(r.headers.get('X-Robots-Tag'), 'noindex, nofollow');
    const html = await r.text();
    assert.match(html, /L&amp;L LUXURY AND LIFESTYLE/);
    assert.match(html, /Website chính thức/);
    assert.doesNotMatch(html, /Thêm vào giỏ|Xác nhận đặt hàng/i);
  });

  test('BAO_TRI=1 vẫn cho tải logo-vang.webp và favicon để trang Sắp ra mắt hiển thị đẹp', async () => {
    const r = await onRequest({ request: new Request('https://l2lvn.com/logo-vang.webp'), env: { BAO_TRI: '1', MA_XEM_TRUOC: 'll-secret-99' }, next: nextOk });
    assert.equal(r.status, 200);
  });

  test('nhập sai mã ?xem=... vẫn bị chặn 503', async () => {
    const r = await onRequest({ request: new Request('https://l2lvn.com/?xem=sai-ma'), env: { BAO_TRI: '1', MA_XEM_TRUOC: 'll-secret-99' }, next: nextOk });
    assert.equal(r.status, 503);
  });

  test('nhập đúng ?xem=<mã> → 302 cấp cookie HttpOnly Secure; lượt sau vào web bình thường; ?khoa=1 xóa cookie', async () => {
    const env = { BAO_TRI: '1', MA_XEM_TRUOC: 'll-secret-99' };
    const rUnlock = await onRequest({ request: new Request('https://l2lvn.com/lp/vi-da-nguyen-khoi?xem=ll-secret-99'), env, next: nextOk });
    assert.equal(rUnlock.status, 302);
    assert.equal(rUnlock.headers.get('Location'), '/lp/vi-da-nguyen-khoi');
    const setCookie = rUnlock.headers.get('Set-Cookie') || '';
    assert.match(setCookie, /l2l_xem_truoc=[a-f0-9]{32}/);
    assert.match(setCookie, /HttpOnly/);
    assert.match(setCookie, /Secure/);

    const cookiePair = setCookie.split(';')[0];
    const rAllowed = await onRequest({
      request: new Request('https://l2lvn.com/lp/vi-da-nguyen-khoi', { headers: { Cookie: cookiePair } }),
      env,
      next: nextOk,
    });
    assert.equal(rAllowed.status, 200);
    assert.equal(await rAllowed.text(), 'OK_WEB');

    const rRelock = await onRequest({
      request: new Request('https://l2lvn.com/?khoa=1', { headers: { Cookie: cookiePair } }),
      env,
      next: nextOk,
    });
    assert.equal(rRelock.status, 302);
    assert.match(rRelock.headers.get('Set-Cookie') || '', /Max-Age=0/);
  });
});
