# Rà soát thư viện npm — LL-M19

## Kết quả kiểm tra

- Phiếu LL-M19 ghi nhận số liệu audit trước khi làm là **12 cảnh báo: 10 trung bình, 2 cao**. Trong lượt này, `npm audit --json` và `npm audit fix` đều lỗi khi gọi `https://registry.npmjs.org/-/npm/v1/security/advisories/bulk`; sandbox không có kết nối mạng.
- `npm audit --offline --json` và audit tự động trong bản sao `npm ci --offline` trả về 0 cảnh báo, nhưng cache cục bộ không có advisory mới để kiểm tra. Không coi số 0 này là kết quả audit đáng tin cậy và không dùng nó làm số liệu sau.
- `npm ci --offline` cài thành công 399 gói trên bản sao tạm của hai manifest. `package-lock.json` không đổi. `npm audit fix` không tải được advisory nên chưa thể xác định bản vá hoặc thêm override an toàn.

## Dependency tree và phạm vi chạy

`npm ls uuid glob rimraf unzipper css-what exceljs --all` cho các nhánh sau:

| Gói/phiên bản hiện có | Đường phụ thuộc | Chạy ở đâu và rủi ro thực tế |
| --- | --- | --- |
| `exceljs@4.4.0` | dependency trực tiếp dạng dev | Chỉ dùng trong công cụ nội bộ nhập bảng sản phẩm và đồng bộ Pancake (`web/tools/**`); không phải dependency production của web. Rủi ro chủ yếu là khi chạy công cụ với tệp Excel không tin cậy hoặc trong lúc cài dependency. |
| `unzipper@0.10.14` | `exceljs > unzipper` | Đọc gói XLSX trong công cụ nội bộ, không được import vào trang hay Pages Functions. Xử lý tệp XLSX đầu vào; chỉ dùng bảng mẫu/tệp shop quản lý. |
| `rimraf@2.7.1` | `exceljs > unzipper > fstream > rimraf` | Dependency của công cụ Excel, không chạy trong request web. |
| `glob@7.2.3` | `exceljs > archiver > archiver-utils > glob`; `exceljs > unzipper > fstream > rimraf > glob` | Dependency của công cụ Excel, không chạy trong request web. |
| `uuid@8.3.2` | `exceljs > uuid` | Dependency của công cụ Excel, không chạy trong request web. |
| `css-what@7.0.0` | `astro > svgo > css-select > css-what` | Dùng trong chuỗi xử lý SVG lúc cài/build. Không được import trực tiếp vào giao diện runtime hay Pages Functions; rủi ro chính là chuỗi build. |

Danh sách trên mô tả các gói được phiếu nêu và đường phụ thuộc quan sát được; do không lấy được advisory, chưa thể gắn từng cảnh báo/mức độ vào từng gói hoặc kết luận các gói này bao phủ đủ 12 cảnh báo. Không hạ `exceljs` xuống 1.7.0 và chưa thêm override đoán phiên bản.

## Kết quả kiểm có mạng (Claude, 14/12/2026)

- `npm audit`: **12 cảnh báo (10 trung bình, 2 cao)**, thuộc đúng các gói ở bảng trên: `unzipper`, `rimraf`, `glob`, `uuid` (qua `exceljs`) và `css-what` (qua `astro > svgo`). `npm audit --omit=dev`: 4 cảnh báo trung bình, đều là `css-what` chỉ chạy lúc build.
- Đã thử `npm audit fix` (không `--force`): chỉ giảm còn 11 cảnh báo nhưng nâng 68 gói của bộ dựng (Astro compiler, rolldown…). **Không giữ** thay đổi này: lợi ích nhỏ, rủi ro làm hỏng bản build trên Cloudflare. Lockfile giữ nguyên.
- Bản vá còn lại chỉ có qua `--force` (hạ `exceljs` xuống 1.7.0, phá vỡ công cụ nhập Excel) — không làm.
- Kết luận: không gói nào bị cảnh báo được tải về trình duyệt khách hoặc chạy trong Pages Functions. Rủi ro thực tế thấp nếu chỉ mở tệp Excel của shop bằng công cụ nhập. Kiểm lại khi nâng Astro/exceljs lần tới.
