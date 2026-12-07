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

## LL-M2 — mã chữ cố định và ảnh nhiều kích cỡ

- **Ngày:** 08/12/2026
- **Agent:** Codex
- **TASK:** `D:\AI\_DIEU_PHOI\TASK_LL-M2.md`
- **Nhánh:** `task/LL-M2`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- Bộ sửa chữ nhận khóa `id::<mã>`; `data-sua-chu` vẫn ưu tiên trước `data-ll-id`, rồi mới đến khóa vị trí. Khóa vị trí cũ vẫn dùng được. `chu(ma, macDinh)` và `kieu(khoa)` dùng dữ liệu cấu hình lúc build; quy tắc CSS được dùng chung với `apDungMotKieu`.
- Trang chủ ghi sẵn lời chào, quy trình và nội dung đã lưu. Header có mã cho các nhãn menu; thẻ sản phẩm và nội dung sinh từ SKU/slug dùng mã gắn SKU/slug.
- Ánh xạ khóa cũ sang mới (các giá trị trong JSON giữ nguyên):

  | Khóa cũ | Khóa mới |
  | --- | --- |
  | `/::main::section[0]>div[0]>div[0]>span[0]` | `id::home.hero.nhan` |
  | `/::main::section[7]>div[0]>div[0]>dl[0]>div[0]>dd[0]` | `id::home.showroom.nguoi-ban` |
  | `/::main::section[5]>div[0]>div[1]>p[0]` | `id::home.khac-chu.quy-trinh` |
  | `/::main::section[5]>div[0]>div[1]>div[0]>a[1]` | `id::home.khac-chu.quy-dinh-dat-coc` |
  | `/::main::section[4]>div[0]>div[0]>p[0]` | `id::home.danh-muc.gioi-thieu` |
  | `/::main::section[6]>div[0]>div[0]>p[0]` | `id::home.qua-tang.ca-nhan-nhan` |
  | `/::main::section[6]>div[0]>div[0]>h2[0]` | `id::home.qua-tang.ca-nhan-tieu-de` |
  | `/::main::section[4]>div[0]>a[0]` | `id::home.danh-muc.qua-tang` |
  | `/::main::section[4]>div[0]>div[0]>h2[0]` | `id::home.danh-muc.tieu-de` |
  | `/::main::section[3]>div[0]>div[0]>p[0]` | `id::home.bao-hanh.tieu-de-muc` |
  | `/::main::section[2]>div[0]>div[1]>div[0]>p[0]>span[1]` | `id::home.noel.diem-noi-bat` |
  | `/::main::section[1]>div[0]>div[0]>p[0]` | `id::home.bo-suu-tap.gioi-thieu` |
  | `/::main::section[1]>div[0]>div[0]>h2[0]` | `id::home.bo-suu-tap.tieu-de` |
  | `global::header::div[0]>nav[0]>details[0]>summary[0]>span[0]` | `id::header.menu.nhom-danh-muc` |

- `noiDung::tieuDeHero1` và `noiDung::sloganTruongTon` được giữ nguyên vì đã là khóa trường nội dung cố định.
- `chep-anh.mjs` chép ảnh gốc và tạo WebP rộng 480/800 khi ảnh gốc lớn hơn kích cỡ đích, đồng thời ghi manifest kích cỡ cho 16 ảnh. `thuocTinhAnh` xuất `srcset`, `sizes` và kích thước theo metadata; đã gắn vào ảnh sản phẩm ở trang chủ, thẻ sản phẩm, chi tiết sản phẩm và LP. Thay ảnh gallery cập nhật cả `srcset`/`sizes`. Ảnh hero trang chủ, trang sản phẩm và LP được ưu tiên tải; ảnh gallery và ảnh nội dung còn lại tải lười.

### Kiểm tra

- `npm.cmd test`: đạt, 68/68; có test khóa `id::`, thứ tự ưu tiên, `chu`/`kieu`, `srcset` và tính duy nhất mã cấu hình.
- `npm.cmd run build`: đạt, 31 trang; sharp tạo biến thể cho 16/16 ảnh nguồn.
- `dist/index.html`: lời chào được ghi sẵn trong `span[data-ll-id="home.hero.nhan"]`; “Quy trình 4 bước · Đặt cọc” được ghi sẵn trong `p[data-ll-id="home.khac-chu.quy-trinh"]`. Các khóa cấu hình có đúng một vị trí trên trang chủ.
- `git diff --check`: đạt.
- Không chạy e2e theo yêu cầu TASK.

### Còn lại / rủi ro

- Nếu môi trường không nạp được `sharp`, script cảnh báo, chỉ chép ảnh gốc và build vẫn tiếp tục; khi đó ảnh tương ứng không có bản WebP nhỏ.
- Chưa kiểm tra trực quan trên trình duyệt tại 390/1280px; e2e không chạy theo TASK.
- Chưa commit vì `.git` được cấp quyền chỉ đọc trong môi trường này; không push/merge.
