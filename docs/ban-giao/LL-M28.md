# Bàn giao LL-M28 — Landing Ví Đứng Slim Vertical

- **Ngày:** 21/12/2026 · **Nhánh:** `task/LL-M28`
- **Tệp sửa:** `web/src/lib/landing-pages.ts`, `web/src/lib/lookbook.ts`, `web/src/components/TrinhChinhTrucQuan.astro`, `web/tests/landing-page.test.mts`, `web/tests/e2e/mua-lp.mjs`.
- **Landing:** `/mua/vi-dung-slim-vertical` · SKU `VD-SV`.

## Giả định và nội dung

- Chọn Xanh Navy mặc định vì đây là màu đầu trong `products/mau-anh.csv` và có tồn cao nhất trong các màu VD-SV tại bảng này (70; Nâu sẫm và Đen 50 mỗi màu). Ảnh giới thiệu 0–3 lấy theo các ảnh Xanh Navy đã khai báo.
- Dùng Meta Pixel `1190719283450945`, cùng mẫu VN-SB.
- Giá, kích thước, số ngăn, chất liệu và màu lấy theo `products/products.csv`; ảnh và tồn theo `products/mau-anh.csv`. FAQ riêng cho VD-SV; không thêm đánh giá.
- Chưa có thông tin xác nhận về độ dày/khối lượng thực tế và quà tặng/hộp có đi kèm mặc định hay không. Nội dung chưa đưa ra các cam kết này; chủ shop bổ sung nếu muốn quảng bá.

## Kiểm tra

- `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build` — đạt, 33 trang.
- `npm test` — đạt, 186/186.
- `node tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` — đạt, 29/29; kiểm tra responsive 375/390/1280px, đổi màu dải ảnh, vào thẳng form, không tràn ngang và mock toàn bộ POST ngoại miền.
- `git diff --check` — đạt; Git chỉ cảnh báo `lookbook.ts` sẽ đổi LF thành CRLF khi Git cập nhật tệp.
