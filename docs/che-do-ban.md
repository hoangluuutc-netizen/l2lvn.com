# Cờ chế độ nhận đơn trực tuyến

- `PUBLIC_DAT_HANG` điều khiển giao diện bán hàng khi build; mặc định bật, đặt `0` để chỉ hiện kênh liên hệ.
- `DAT_HANG` là cờ phía Pages Functions; đặt `0` để API từ chối tạo đơn với HTTP 403.
- Khi triển khai Cloudflare Pages, đặt cả `PUBLIC_DAT_HANG=0` và `DAT_HANG=0` trong Environment variables.
- Sau khi đổi biến, chạy **Retry deployment** để áp dụng giao diện mới.
