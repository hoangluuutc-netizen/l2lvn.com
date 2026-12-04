# Bàn giao TASK 2DR-M5 — kết nối Pancake POS

- **Ngày:** 03/12/2026
- **Worktree/nhánh:** `D:\AI\Web-face page\2dragon-wt-M5` · `task/2DR-M5`
- **Trạng thái:** Đã hoàn thành phần mã trong phạm vi; chưa kết nối tài khoản POS, chưa deploy.

## Đã làm

- Thêm `web/lib-server/pancake.ts`: gọi Open API chính thức để tìm variation bằng `custom_id`, tạo đơn, gắn mã đơn web vào `custom_id` và ghi thông tin lựa chọn/giá/ghi chú vào note.
- Thêm `POST /api/create-order`: kiểm UUID, thông tin người nhận, địa giới từ `/dvhc.json`, SKU/màu/size/số lượng; tính lại giá từ `/du-lieu-sp.json`; dùng KV chống gửi trùng, giữ kết quả 7 ngày, retry ghi Sheet mà không tạo lại đơn POS. Mã `2D` sinh tại máy chủ.
- Thêm `POST /api/pancake-webhook`, `GET /api/ton-kho`, `POST /api/tra-cuu-don`: bí mật webhook so sánh không phụ thuộc thời gian, giới hạn body, lưu trạng thái/tồn kho, cache tồn kho 60 giây, tra cứu có giới hạn 10 lượt/IP/10 phút khi có KV và rơi về Apps Script.
- Cập nhật `dat-hang.ts` và trang tra cứu: cờ `PUBLIC_DUNG_API_DON=1` chuyển sang API; giữ UUID trong `sessionStorage` tới khi lưu kết quả; tắt cờ giữ luồng Apps Script cũ. Sửa câu lỗi cũ về 2Dragon và SĐT chuẩn.
- Bổ sung biến rỗng trong `web/.env.example`, hướng dẫn chủ shop ở `docs/huong-dan-pancake.md`, test giả lập API/KV mới ở `web/tests/pancake.test.mts`.
- Cập nhật `docs/apps-script/Code.gs`: thêm cột Mã Pancake/Đẩy POS và bỏ qua mã đơn đã có để chống ghi Sheet trùng khi Apps Script nhận lại sau timeout.

## CẦN XÁC NHẬN với Pancake/chủ shop

1. Chủ shop cung cấp Shop API key và Shop ID; xác nhận key có quyền đọc variation và tạo đơn. Tài liệu Pancake hướng dẫn tạo Shop API key tại **Settings → Apps → Webhook/API → API Key**; Shop ID có thể lấy từ `GET /shops`.
2. Chủ shop đặt `Custom ID` cho mỗi variation theo `SKU|MÀU|SIZE` (dùng `MAC-DINH` ở phần trống), giá variation Pancake khớp giá từ CSV. Xác nhận Custom ID xuất hiện ổn định trong danh sách variation và webhook tồn kho.
3. Pancake xác nhận `shipping_address` có thể nhận tên/SĐT/địa chỉ chữ đầy đủ mà không cần `province_id`/`commune_id`. Không tự chuyển ID địa giới web sang ID Pancake vì hai danh mục khác nhau.
4. Pancake xác nhận cách dùng `cod`/`cash` khi tạo đơn API. Bản hiện tại đặt COD bằng số tiền cần thu, CK để `cash=0` để không báo đã nhận tiền trước; phương thức vẫn ghi trong ghi chú.
5. Xác nhận webhook `orders` trả `custom_id` của đơn để nối trạng thái với mã web, và giao diện cấu hình cho phép secret qua URL `?khoa=` hoặc header `X-API-KEY`.
6. Chủ shop xác nhận dữ liệu trong `products.csv` là SKU/giá/tồn đang bán trước khi bật cờ. Không có biến Pancake thì gửi Apps Script theo luồng API mới; lỗi POS vẫn ghi Sheet và hiện `Chưa đẩy POS`.

Tài liệu tham chiếu chính thức đã đọc: [Authentication](https://pos.pancake.vn/developers/api/en/authentication), [Orders](https://pos.pancake.vn/developers/api/en/order), [Products & inventory](https://pos.pancake.vn/developers/api/en/product), [Receiving webhooks](https://pos.pancake.vn/developers/api/en/webhooks).

## Lệnh đã chạy và kết quả

- `Get-Content ... TASK_2DR-M5.md`, `HANDOVER.md`, `CLAUDE.md` (UTF-8) — đã đọc; xác nhận `HANDOVER.md` bị khóa theo TASK.
- `npm test` — PowerShell chặn `npm.ps1` do Execution Policy; không chạy được qua shim PowerShell.
- `npm.cmd test` — **đạt 30/30**, gồm test cũ và test mới (kiểm dữ liệu, tính giá, gửi trùng/đang xử lý, Pancake lỗi, webhook, tồn kho, tra cứu và giới hạn dò).
- `npm.cmd run build` — **đạt**, Astro tạo 47 trang; không có lỗi build.
- `git diff --check` — không có lỗi khoảng trắng.
- Không chạy e2e/dev server, không gọi Pancake thật, không deploy hoặc push.
- `git add ...` — **bị sandbox chặn**: `Unable to create .../.git/worktrees/2dragon-wt-M5/index.lock: Permission denied`. Các thay đổi chưa được stage/commit; Claude cần commit trên nhánh `task/2DR-M5`.

## Rủi ro và giới hạn

- Pancake POS chưa có thông tin tài khoản trong phiên này; chưa xác minh request thật, địa chỉ/ID địa giới, hình dạng webhook thực tế hay mapping `cash`/`cod`. Đừng bật cờ trước các xác nhận trên và một đơn kiểm tra do chủ shop cho phép.
- `DON_KV` là binding tùy chọn. Khi chưa gắn KV, API vẫn có thể ghi đơn nhưng không có idempotency phía máy chủ, tra cứu trạng thái/tồn kho Pancake, hoặc giới hạn dò theo IP.
- Khóa gửi webhook bằng query string theo phiếu; Pancake cũng hỗ trợ secret header theo tài liệu. Nên bật cả header `X-API-KEY` nếu giao diện tài khoản cho phép.
- KV dùng bước đọc/ghi khóa thường, không phải thao tác nguyên tử; hai request đồng thời gần như đúng cùng lúc vẫn có khả năng vượt qua nhau. Apps Script đã có khóa ghi và chống trùng theo mã đơn; Pancake cần xác nhận `custom_id` có kiểm soát trùng không.
- Khi `PUBLIC_DUNG_API_DON=1`, tạo link payOS chưa chạy trong API mới để tránh gắn mã thanh toán vào mã đơn cũ ở trình duyệt. Khách CK dùng QR tĩnh hiện có; payOS giữ nguyên ở luồng cũ khi cờ tắt. Cần hoàn thiện nối payOS sau nếu muốn bật đồng thời hai luồng.
