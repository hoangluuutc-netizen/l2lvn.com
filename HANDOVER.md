# HANDOVER — L&L (l2lvn.com)

> Bàn giao của 2Dragon trước đây: xem lịch sử Git của tệp này.

- **Ngày:** 07/12/2026
- **Agent:** (trống — LL-M1 đã nghiệm thu)
- **Mã task:** LL-M1 — `D:\AI\_DIEU_PHOI\TASK_LL-M1.md`
- **Nhánh:** `task/LL-M1`
- **Trạng thái:** hoàn tất trên nhánh task

## Đã làm
- Nháp chỉ được ghi sau thao tác chỉnh; lưu kèm dấu vết cấu hình gốc. Nháp khác bản gốc hoặc nháp kiểu cũ được giữ nguyên và chờ chọn “Dùng nháp” / “Bỏ nháp”. Tải trang, lưu bản mới và khôi phục gốc không tự sinh nháp.
- Bảng chỉnh chỉ được import/render ở Astro dev; bỏ xác thực `?sua=<mã>`, giữ `?sua=1` trong dev. Build không chứa `ll-studio` hoặc `ll-xem-2026`.
- Cổng lưu kiểm tra Host loopback, Origin trùng Host, Content-Type JSON, cấu trúc cấu hình; ghi qua tệp tạm rồi đổi tên.
- Khi tắt chiến dịch Noel, giữ một section hidden rỗng; trang chủ vẫn có 8 section con trực tiếp. Hero điện thoại dùng 48px nhưng tôn trọng kích thước nhỏ hơn do chủ shop đặt. JSON nhúng escape `<`.
- Không sửa `web/src/data/giao-dien.json`.

## Kiểm tra
- `npm.cmd test`: đạt, 62/62.
- `npm.cmd run build`: đạt ở cấu hình thường.
- `PUBLIC_NOEL_BANNER=0 npm.cmd run build`: đạt; `main` có đủ 8 section con trực tiếp.
- Tìm `ll-studio` và `ll-xem-2026` trong `web/dist`: không có kết quả.
- Không chạy e2e theo yêu cầu của TASK. Lần gọi `npm test` đầu bị PowerShell chặn `npm.ps1`; chạy lại bằng `npm.cmd` thành công.
- `git diff --check`: đạt.

## Còn lại / rủi ro
- Chưa chạy kịch bản nghiệm thu thủ công trên trình duyệt; e2e bị TASK cấm vì có thể dùng Google Sheet thật.
- Chưa kiểm tra giao diện trực quan ở 390/1280px trong trình duyệt; cần nghiệm thu thủ công.
- Không commit được: hệ thống từ chối ghi `.git/index` (`index.lock: Permission denied`); Claude commit các thay đổi trên nhánh này.
