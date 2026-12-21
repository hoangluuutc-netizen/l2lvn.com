# Bàn giao LL-M26 — sửa E2E mua LP và giao diện

- Ngày: 21/12/2026
- Nhánh: `task/LL-M26`

## Nguyên nhân gốc

1. `mua-lp.mjs` có nhiều kỳ vọng tổng/COD gắn với giá SKU chính cũ 490.000đ. Giá đã cập nhật xuống 290.000đ trong dữ liệu sản phẩm, khiến các kiểm tra gói, combo, hộp quà và COD thất bại. Test hiện lấy giá SKU chính và VNU.D01 từ `/du-lieu-sp.json` của build, rồi tính các tổng cần kiểm tra theo số lượng và phí hiện hành.
2. `giao-dien.mjs` tìm tên sản phẩm ở toàn trang và chọn kết quả đầu tiên. Kết quả đó có thể là tên trong menu Header ẩn, làm Playwright chờ locator không hiển thị dù sản phẩm đã được lưu và render trong giỏ. Locator hiện giới hạn vùng `[data-ds] [data-ten]`; trang giỏ hàng không cần sửa.

## Tệp sửa

- `web/tests/e2e/mua-lp.mjs` — lấy giá sản phẩm từ dữ liệu build và tính kỳ vọng cho combo, hộp quà, tổng đơn và COD.
- `web/tests/e2e/giao-dien.mjs` — giới hạn locator tên sản phẩm trong danh sách giỏ hàng.
- `docs/ban-giao/LL-M26.md` — ghi nguyên nhân và kết quả kiểm tra.

## Kiểm tra

- `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build` — đạt, tạo 32 trang.
- `npm test` — đạt 185/185.
- `node tests/e2e/mua-lp.mjs` — đạt 29/29.
- `node tests/e2e/mua-lp.mjs --slug=vi-ngang-slim-bifold --sku=VN-SB` — đạt 29/29.
- `node tests/e2e/giao-dien.mjs` — đạt 23/23.
- `git diff --check` — đạt.

Không sửa dữ liệu giá hay mã nguồn giao diện; không gọi đơn hàng thật. Chưa push.
