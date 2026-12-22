# Bàn giao — L&L (l2lvn.com)

- **Ngày:** 22/12/2026 · **Agent:** agy-chuan — LL-M31 · **Nhánh:** `task/LL-M31` (bàn giao ở `docs/ban-giao/LL-M31.md`)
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

## LL-M20 — Đồng bộ Google Sheet từ Pancake (15/12/2026)

- Thêm `docs/apps-script/DongBo.gs` đồng bộ theo trang, lưu checkpoint, cập nhật `Don hang`, upsert `Don Pancake`, dựng `Lịch sử mua` và `Dữ Liệu KH`; cột nhập tay ghép theo `Khóa KH`. Không gọi dịch vụ thật trong lượt này.
- `Code.gs` chống chuỗi bắt đầu `=`, `+`, `-`, `@`, tab hoặc CR khi ghi dòng đơn/yêu cầu. Cập nhật đúng ba câu mục bảo mật; thêm hướng dẫn cài đặt, đối chiếu, triển khai, giới hạn chia sẻ và bật/tắt lịch tại `docs/huong-dan-dong-bo-sheet.md`.
- Test giả `web/tests/dong-bo-sheet.test.mts`: chuẩn hóa/ghép khách, ngày bảo hành, hoàn một phần, nhóm khách, giữ cột nhập tay, tab lạ, chống công thức, không nhân dòng và API lỗi. `npm test`: **147/147**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. `git diff --check`: đạt. Không chạy E2E theo phiếu.
- Chưa xác minh hình dạng dữ liệu Pancake thật: đặc biệt tên nguồn, lịch sử trạng thái nhận, trường ngày sinh/bưu tá và quy tắc giá dòng hàng. Chủ shop cần chạy `kiemTraTruong`, đồng bộ thử, đối chiếu vài đơn trước khi bật lịch. Không commit/push.

### Vòng 1 — sửa lỗi sau rà soát (15/12/2026)

- Thêm coercion Google Sheets vào sheet giả; chạy test mới đỏ trước khi sửa. `DongBo.gs`: đặt định dạng chữ trước khi ghi mã/khóa/SĐT và các cột text; đọc lại ô ngày kiểu `Date` và phục hồi số 0 cho SĐT 9 chữ số cũ; cập nhật đúng ô khớp trong `Don hang`; loại đơn hủy/xóa/hoàn khỏi bảo hành và tổng số lượng/tiền; giữ ngày hết hạn gần nhất kể cả đã hết; phân tích timestamp không múi giờ theo UTC và chỉ lấy ngày sinh; không ghi lại tab khi batch không đổi; dọn trigger tiếp tục cũ; hiện lỗi đồng bộ trên toast; trừ `total_discount` khỏi tiền hàng; giữ SĐT nguyên dạng khi không bị che nhưng không chuẩn VN.
- `npm test`: **153/153**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. `git diff --check`: đạt (chỉ cảnh báo chuẩn hóa LF/CRLF). Không gọi dịch vụ thật, không chạy E2E, không commit/push.

### Vòng 2 — hoàn tất (15/12/2026)

- Chạy test đỏ trước khi sửa: lỗi HTTP/ghi Sheet vẫn tạo trigger; ghi vượt lưới ném lỗi; thiếu định dạng chữ cho cột ngày; `kiemTraTruong` chỉ lấy một đơn.
- `DongBo.gs`: chỉ tạo trigger tiếp tục khi hết thời gian mà còn trang; lỗi đồng bộ không tạo vòng lặp. Mở rộng hàng/cột tab trước khi ghi, định dạng `@` cho các cột ngày dạng chữ và kiểm tra giá trị sáu trường trên tối đa 20 đơn mà không ghi giá trị khách.
- Hướng dẫn thêm múi giờ `GMT+07:00` cho Apps Script và `GMT+7` cho Sheet. Test giả nới lưới để Apps Script ném lỗi khi range vượt giới hạn.
- `npm test`: **157/157**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. Không gọi dịch vụ thật, không chạy E2E, không commit/push.

### LL-M20 · đổi hướng 15/12 (thay các ghi chú trên nếu mâu thuẫn)
- Chỉ đọc Pancake, chỉ ghi 3 tab theo dõi. Bỏ cập nhật tab `Don hang`; hoàn tác sửa `Code.gs` và `chinh-sach.ts`; dùng `getUserLock` để không đụng khóa của đơn web.
- `npm test` 158/158.

## task/LL-M24

### LL-M24 — Pancake cập nhật trạng thái tab Don hang (21/12/2026)

- `Code.gs`: thêm thao tác có kiểm tra `BI_MAT`; cập nhật trạng thái và mã Pancake của đúng đơn; trạng thái 4/5/6/7 lưu JSON tiền gốc một lần rồi đặt các cột tiền về 0; trạng thái khác phục hồi và xóa bản gốc. Thêm hai cột mới cuối bảng, giữ nguyên thứ tự cột cũ.
- `DongBo.gs`: sau mỗi batch, dùng `ScriptLock` ngắn và một lượt đọc cột Mã đơn để cập nhật trạng thái đơn web đã có. Không tạo dòng mới.
- Webhook Pancake ghi KV trước rồi chuyển tiếp mã đơn/trạng thái tới Apps Script khi có đủ endpoint và secret; lỗi gọi Apps Script không làm webhook lỗi. Bổ sung hướng dẫn triển khai Apps Script phiên bản mới và cấu hình secret.
- `npm.cmd test`: đạt **179/179**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **32 trang**. `git diff --check`: đạt. Không commit/push.
- Chưa thử trên Apps Script, Cloudflare hoặc Pancake thật. Trước khi dùng cần dán hai tệp Apps Script, triển khai phiên bản mới giữ URL cũ, đồng bộ `APPS_SCRIPT_SECRET` với `BI_MAT` và bật sự kiện `orders` trong webhook Pancake.
