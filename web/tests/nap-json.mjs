// Chỉ dùng khi chạy test bằng Node (npm test): cho phép nạp tệp .json mà không cần
// `with { type: 'json' }`. Mã thật trong functions/ KHÔNG được ghi cú pháp đó vì
// bộ dựng Functions của Cloudflare Pages không hiểu (lỗi dựng web 19/12/2026).
import { register } from 'node:module';

register(
  'data:text/javascript,' +
    encodeURIComponent(`
export async function load(url, context, nextLoad) {
  if (url.endsWith('.json')) {
    return nextLoad(url, { ...context, importAttributes: { ...context.importAttributes, type: 'json' } });
  }
  return nextLoad(url, context);
}`),
);
