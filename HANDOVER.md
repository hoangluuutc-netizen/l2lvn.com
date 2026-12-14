# Bàn giao — L&L (l2lvn.com)

- **Ngày:** 14/12/2026 · **Agent:** Codex — LL-M19 · **Nhánh:** `task/LL-M19`
- **Trạng thái:** Đợt 1–4 rà soát 12/12 đã xong. Audit đã kiểm có mạng: giữ nguyên lockfile (xem `docs/bao-mat-thu-vien.md`).

## Kiến trúc và lệnh

- Astro 7 + Tailwind 4 trong `web/`; Pages Functions xử lý đơn, Pancake POS là hệ thống đơn/tồn chính, Google Sheet nhận bản theo dõi, KV (`DON_KV`) giữ trạng thái/giới hạn.
- Trong `web/`: `npm ci`, trên Windows `npm run sua-loi-windows`, `npm test`, `npm run build`.
- Chạy E2E: build với `PUBLIC_DUNG_API_DON=1` rồi chạy script tương ứng. E2E dùng API giả lập; không chạy thử đơn thật.
- Sáu E2E: `tests/e2e/bien-the-mau.mjs`, `giao-dien.mjs`, `gioi-thieu-sp.mjs`, `ma-giam-gia.mjs`, `mua-lp.mjs`, `san-pham-di-dong.mjs`. Cài Playwright lần đầu bằng `npm run test:e2e:cai`.
- CI GitHub Actions chạy unit test và build; không chạy E2E vì cần browser riêng và tốn thời gian. CI không dùng secret.

## Biến môi trường và cập nhật sản phẩm

- Chỉ tên biến: `SITE_URL`, `LL_PRODUCTS_DIR`, `PUBLIC_DUNG_API_DON`, `PUBLIC_DAT_HANG`, `DAT_HANG`, `PUBLIC_ORDER_ENDPOINT`, `PUBLIC_BANK_ID`, `PUBLIC_BANK_ACCOUNT`, `PUBLIC_BANK_ACCOUNT_NAME`, `PUBLIC_META_PIXEL_ID`, `PUBLIC_TIKTOK_PIXEL_ID`, `PANCAKE_API_KEY`, `PANCAKE_SHOP_ID`, `PANCAKE_WEBHOOK_SECRET`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `APPS_SCRIPT_SECRET`; binding `DON_KV`. Không ghi giá trị nhạy cảm vào Git.
- Cập nhật sản phẩm theo `docs/huong-dan-cap-nhat-san-pham.md`, dùng bảng V2 và `CAP-NHAT-SAN-PHAM.bat`; không sửa giá/tồn riêng ở giao diện. Chế độ thử: `npm.cmd --prefix web run nhap-san-pham -- --thu`.

## Những điểm dễ sai

- Nguồn giá/tồn tổng: `products/products.csv`; màu, ảnh và tồn theo màu: `products/mau-anh.csv`.
- Không ghi đè `web/src/data/giao-dien.json`; giữ nguyên các mã `data-ll-id` khi đổi bố cục.
- Không bật gửi đơn thật trong kiểm thử; build E2E với `PUBLIC_DUNG_API_DON=1`.
- `web/src/pages/lp/` đã gộp vào `/mua/`; redirect nằm trong `web/public/_redirects`.
- `web/functions/` và `web/lib-server/` chứa xử lý đơn; chỉ sửa theo phiếu yêu cầu.

## Tài liệu và lịch sử

- [Lịch sử bàn giao cũ](docs/ban-giao/HANDOVER-luu-tru-2026-12.md) · [Hiện trạng](docs/HIEN_TRANG.md) · [Nhật ký](docs/nhat-ky.md)
- [Hướng dẫn cập nhật sản phẩm](docs/huong-dan-cap-nhat-san-pham.md) · [Hướng dẫn Pancake](docs/huong-dan-pancake.md) · [Hướng dẫn Sheet](docs/huong-dan-sheet-ll.md)
- [Hướng dẫn triển khai](docs/huong-dan-len-mang.md) · [Chế độ bán](docs/che-do-ban.md) · [Rà soát thư viện](docs/bao-mat-thu-vien.md)

## LL-M19 — CI, bàn giao, audit (14/12/2026)

- Thêm `.github/workflows/kiem-tra.yml`: Node 22, `npm ci`, unit test, build; audit dependency chưa cập nhật do registry không truy cập được trong sandbox. Phân tích và lệnh cần chạy lại: `docs/bao-mat-thu-vien.md`.
- Claude kiểm có mạng: `npm audit` 12 cảnh báo (4 thuộc build, 8 thuộc công cụ Excel, không cái nào lên web). `npm audit fix` chỉ vá 1 nhưng nâng 68 gói bộ dựng nên không giữ; lockfile nguyên.
- `npm test`: đạt **142/142**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **31 trang**. Không chạy E2E vì lockfile không đổi.
