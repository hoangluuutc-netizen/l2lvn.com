# Hiện trạng — 2Dragon Leather

> Cập nhật: 03/12/2026. Giữ ≤ 40 dòng, viết đè phần cũ.

## Đang ở đâu
- Chủ shop chọn **Mẫu C · Rồng & Trăng**; màu + font đã chốt trong `brand/`.
- **2DR-M1 (Codex) đã gộp `main`**: 7 danh mục, màu/size, giỏ hàng, đặt hàng (hỏa tốc, hộp quà, mã 2D…), trang Cá nhân hóa + Doanh nghiệp, Apps Script, logo xuất từ `logo/xuat/`. Build 44 trang, `npm test` 23/23 đạt.
- **2DR-M2 (Antigravity) đã gộp `main`**: giao diện Mẫu C toàn bộ trang + Quà tặng, Hướng dẫn size, Bảo quản đồ da. Build 47 trang, test 23/23; ảnh 390/1280px ở docs/kiem-thu/2026-12-03/2DR-M2/ (không lên Git).
- **2DR-M3 (Codex) đã gộp `main`**: e2e 2Dragon 21/21 đạt (47 trang, 390/1280px, giỏ, đặt COD/CK, form); nút nổi không che mô tả.
- **2DR-F1 (Antigravity) đã gộp `main`**: bộ Fanpage trong `fanpage/` — ảnh đại diện, 2 ảnh bìa (đã chốt B), thiết lập trang, Messenger, 8 bài + 3 video, 3 mẫu QC. Chưa đăng gì.
- **Đã lên mạng 03/12/2026:** https://2dragon.pages.dev — kho riêng tư GitHub hoangluuutc-netizen/2dragon, Cloudflare Pages tự build khi đẩy `main` (root `web`, NODE_VERSION 24, SITE_URL). e2e bản online 21/21.
- **Nhận đơn 03/12/2026:** Google Sheet "2Dragon Leather - Don hang" (Drive chủ shop) + Apps Script độc lập (MA_SHEET trỏ vào Sheet), Web app "Bất kỳ ai"; biến PUBLIC_ORDER_ENDPOINT trên Cloudflare. Đơn, Cá nhân hóa, Doanh nghiệp, tra cứu đơn đã kiểm thật. **Chạy e2e trên bản online sẽ ghi đơn thử "Kiểm Thử Tự Động" vào Sheet** → xóa sau khi chạy.

- **2DR-M4 (Antigravity) gộp main 03/12:** bộ lọc dạng ngăn kéo trên điện thoại, dính dưới header trên máy tính; gợi ý size theo chiều dài bàn chân (bảng tham khảo trong web/src/lib/goi-y-size.ts, chờ số đo thật).
- **2DR-M5 (Codex) gộp main 03/12:** /api/create-order (kiểm dữ liệu, tính lại tiền, chống trùng order_id qua KV), /api/pancake-webhook, /api/ton-kho, /api/tra-cuu-don. **Tắt mặc định** (cờ PUBLIC_DUNG_API_DON). Bật theo docs/huong-dan-pancake.md; KV DON_KV bắt buộc trước khi bật. Code.gs thêm cột Mã Pancake/Đẩy POS + chặn ghi trùng mã đơn — dán lại vào Apps Script khi bật.

## Việc tiếp theo
1. Chủ shop tự tạo trang (ảnh bìa B) theo `fanpage/thiet-lap-trang.md`.
2. Khi có: ngân hàng (PUBLIC_BANK_*), Pixel — đặt biến trên Cloudflare, xem docs/huong-dan-len-mang.md.
3. Thay dữ liệu mẫu bằng sản phẩm thật.
4. Khi bật Pancake: gắn /api/ton-kho vào trang sản phẩm (làm mờ size hết hàng); xác nhận 6 điểm trong docs/ban-giao/2DR-M5.md. Chế độ API tạm bỏ link payOS (dùng QR tĩnh).

## Còn thiếu từ chủ shop
Họ tên người bán · sản phẩm + ảnh/video · bảng size giày/dép (số đo chân theo phom) · tài khoản Pancake POS (API key, Shop ID) · ảnh chứng nhận da · giá khắc/tag + mức cọc · phí hỏa tốc · đơn vị vận chuyển + thời gian · link Shopee/TikTok/Fanpage · ngân hàng.
