# Hiện trạng — L&L (l2lvn.com)

> Cập nhật: 07/12/2026. Giữ ≤ 40 dòng, viết đè phần cũ.

## Đang ở đâu
- Web L&L đã đẩy GitHub `l2lvn.com` (`main` = 31f6a46), đang giữ khóa "Sắp ra mắt" `BAO_TRI=1` cho tới khi nộp Bộ Công Thương.
- 4 sản phẩm thật; landing page `/lp/vi-da-nguyen-khoi`; khắc chữ 4 bước; banner + thiệp Noel (`PUBLIC_NOEL_BANNER=0` để tắt).
- Bảng chỉnh trực quan (Antigravity, 07/12): chủ shop đã chỉnh màu, chữ, cỡ chữ; lưu ở `web/src/data/giao-dien.json`.
- **LL-M1 (Codex) đã gộp `main` trên máy, CHƯA đẩy GitHub**: nháp không còn đè bản đã lưu, bảng chỉnh chỉ có ở `npm run dev`, chặn trang lạ ghi tệp, tắt Noel không lệch khối, hero 48px trên điện thoại. Test 62/62, build 31 trang, xem thật 375/1280px đạt; chưa chạy e2e.

## Việc tiếp theo
1. Chủ shop chốt thời hạn bảo hành (trang chủ ghi "10 Năm" ở ô đường may, phần còn lại ghi "trọn đời").
2. Sửa e2e `web/tests/e2e/giao-dien.mjs`: còn viết cho 2Dragon (có danh mục giày). Chạy e2e khi có `PUBLIC_ORDER_ENDPOINT` sẽ ghi đơn thử vào Sheet thật.
3. Kiểm Google Sheet nhận đơn theo `docs/huong-dan-sheet-ll.md`.

4. Cỡ chữ chủ shop chỉnh trên máy tính (24–38px) quá to ở điện thoại: cần tự thu nhỏ dưới 768px (chờ duyệt).

## Còn thiếu từ chủ shop
Thông tin pháp lý cuối trang (chủ sở hữu, mã số thuế, email) · quà Noel cụ thể là gì · link Shopee/TikTok/Fanpage · ngân hàng · phí hỏa tốc · mức cọc khắc chữ.
