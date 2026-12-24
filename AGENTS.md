# AGENTS.md — L&L LUXURY AND LIFESTYLE (l2lvn.com)

> Quy tắc chung cho MỌI agent (Claude Code, Codex, Antigravity). Nguồn duy nhất — đổi quy tắc thì sửa ở đây.
> Luật nội dung/thương hiệu chi tiết: `CLAUDE.md` (mục "Quy tắc bắt buộc"). Bộ nhận diện: `brand/ho-so-thuong-hieu.md`.

## 1. Dự án là gì
- Mục tiêu: website bán đồ da L&L (ví da nam, ví da nữ, túi đựng tài liệu), giao diện Luxury Editorial tối giản. Tách từ bản nền 2Dragon; không đưa tên, logo, màu 2Dragon vào nội dung cho khách.
- Người dùng: khách mua trên điện thoại (nam 23–50, nữ 20–45), mua dùng + quà tặng; doanh nghiệp đặt quà.
- Công nghệ: Astro 7 + Tailwind 4 (thư mục `web/`), dữ liệu `products/products.csv`, Cloudflare Pages + Pages Functions; đơn → Pancake POS (chính), bản theo dõi ở Google Sheets (Apps Script `docs/apps-script/Code.gs`); payOS bật sau.
- Lệnh (chạy trong `web/`):
  - Cài: `npm install` rồi **`npm run sua-loi-windows`** (máy Windows này chặn trình biên dịch native của Astro 7)
  - Chạy thử: `npm run dev` · Build: `npm run build` · Unit test: `npm test`
  - Giao diện (Playwright 390/1280px): `npm run test:e2e:cai` (lần đầu) → `npm run build && npm run test:e2e`
- Nhánh chính: `main`. Mỗi việc một nhánh `task/<mã>`.

## 2. Cấu trúc chính
- `web/src/lib/san-pham.ts` — đọc products.csv (danh mục, màu, size, giá, tồn kho). **Nguồn duy nhất về giá/size.**
- `web/src/lib/shop.ts` — thông tin shop + chính sách tóm tắt. `web/src/lib/chinh-sach.ts` — nội dung trang chính sách.
- `web/src/scripts/gio-hang.ts`, `dat-hang.ts` — giỏ (localStorage), đặt hàng, gửi đơn về Apps Script.
- `web/src/components/*`, `web/src/layouts/Base.astro`, `web/src/pages/*` — giao diện.
- `web/functions/api/payos/*` + `web/lib-server/payos.ts` — payOS (không sửa nếu TASK không yêu cầu).
- `web/tests/*.test.mts` (node:test), `web/tests/e2e/giao-dien.mjs` (Playwright).
- `logo/ll/` — logo L&L (chỉ dùng, **không vẽ lại**); `logo/xuat/`, `fanpage/` là của 2Dragon.
- **Bảng chỉnh trực quan:** chủ shop tự chỉnh qua `MO-TRINH-CHINH-SUA.bat`, lưu vào `web/src/data/giao-dien.json`. Đây là dữ liệu của chủ shop: **không ghi đè, không đặt lại**. Trang chủ và menu dùng mã cố định `data-ll-id` (khóa `id::…`): giữ nguyên mã khi đổi bố cục. Trang khác vẫn có thể lưu khóa theo thứ tự thẻ, đổi bố cục thì phải chuyển khóa theo.
- `docs/` — tài liệu, `HIEN_TRANG.md`, `nhat-ky.md`.

## 3. Vùng cấm
- Không đọc/ghi/in: `.env`, `.env.*`, `.dev.vars`, khóa API, số tài khoản, dữ liệu khách.
- Không sửa: `logo/` (ảnh gốc), `web/dist/`, `web/.astro/`, `node_modules`.
- Không thêm thư viện npm mới nếu TASK không ghi rõ. Không push, không deploy.

## 4. Quy tắc bắt buộc
1. Đọc file này, `HANDOVER.md` và TASK trước khi làm. Kế hoạch trong TASK **đã được Claude duyệt** — làm luôn, không cần chờ.
2. Chỉ sửa tệp trong "Được phép sửa" của TASK. Không tự mở rộng phạm vi.
3. Nội dung cho khách: tiếng Việt có dấu; gọi "quý khách" hoặc "anh/chị", tự xưng "L&L"; giá `1.290.000đ`, ngày `dd/mm/yyyy`, SĐT `0353 458 838`.
4. **Cấm** chữ: "100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất", "bền vĩnh viễn"; không bịa đánh giá, số đã bán, chứng nhận, số liệu (phí, size, thời gian giao) — thiếu thì ghi "đang cập nhật".
5. Giao diện mobile-first 390px, kiểm cả 1280px; nút ≥ 44px; không tràn ngang.
6. Chỉ một agent ghi tại một thời điểm, trên nhánh `task/<mã>`. Commit trên nhánh task (TASK cho phép), **không push/merge**.
7. Thợ chỉ chạy: `npm run build` + `npm test` + e2e **liên quan**; Claude chạy cả bộ khi nghiệm thu.
8. Xong hoặc phải dừng: cập nhật `HANDOVER.md`. Hết hạn mức: ghi rõ "hết hạn mức" để Claude chuyển thợ.
