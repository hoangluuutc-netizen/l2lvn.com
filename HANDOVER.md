# Bàn giao — L&L (l2lvn.com)

> Tối đa 40 dòng, viết đè. Bản đầy đủ tới 30/12/2026 (LL-M19 đến LL-M42): `docs/ban-giao/HANDOVER-luu-tru-2026-12-30.md`. Việc cũ hơn: `docs/ban-giao/HANDOVER-luu-tru-2026-12.md`.

- **Cập nhật:** 30/12/2026 · **Nhánh:** `main` · **Agent:** chưa giao
- **Trên web thật:** LL-M39 (nút Messenger ở landing ví ngang, ví đứng), LL-M40 đến LL-M43 (thắt lưng `TL-KTD`, webhook tồn kho, video theo mẫu, giá niêm yết ví nguyên miếng). Mới nhất: `1ded686` (30/12 16:19), 4 ảnh mô tả đổi theo màu ví đang chọn ở trang sản phẩm và landing; build 40 trang, test 245/245, đã đẩy.
- **Đang dở:** không có phiếu đang mở.

## Việc tiếp theo
- Kiểm `/lp/*` chuyển sang `/mua/*` trên web thật có giữ tham số quảng cáo (`utm_…`) không.
- Chờ chủ shop: ảnh thật `VN.UW.N01`; hồ sơ Bộ Công Thương.
- Giá niêm yết: giữ nguyên, không tự sửa, không đề xuất lại tới khi chủ shop nhắc (30/12).
- LL-M20 (Google Sheet lấy từ Pancake) nằm ở nhánh riêng, chờ chủ shop đối chiếu.

## Lệnh (trong `web/`)
- `npm ci` → trên Windows thêm `npm run sua-loi-windows` → `npm test` → `npm run build`.
- Trước khi đẩy: bấm đúp `D:\AI\_DIEU_PHOI\cong-cu-web\Kiem-web-nhu-GitHub.bat` (test, build đúng thứ tự GitHub, so ảnh với web đang chạy).
- E2E: build với `PUBLIC_DUNG_API_DON=1` rồi chạy tệp trong `tests/e2e/`: `bien-the-mau`, `giao-dien`, `gioi-thieu-sp`, `ma-giam-gia`, `mua-lp`, `san-pham-di-dong`. Lần đầu: `npm run test:e2e:cai`. Dùng API giả lập, không tạo đơn thật.
- CI GitHub chạy test rồi build, không chạy E2E. Test cần `dist/` phải tự bỏ qua khi chưa build.

## Điểm dễ sai
- Đẩy `main` là Cloudflare đưa lên web thật ngay: luôn hỏi chủ shop trước.
- Giá, tồn tổng: `products/products.csv`; màu, ảnh, tồn theo màu: `products/mau-anh.csv`. Cập nhật qua bảng V2 và `CAP-NHAT-SAN-PHAM.bat`; thử trước: `npm.cmd --prefix web run nhap-san-pham -- --thu`.
- Không ghi đè `web/src/data/giao-dien.json`; giữ nguyên mã `data-ll-id` khi đổi bố cục.
- Mã Pancake khác dạng `SKU|Màu|Size`: thêm dòng ở `web/src/lib/ma-pancake.ts`. Video theo màu: `web/src/data/video-theo-mau.json`. Thứ tự trang chủ: `web/src/lib/tuyen-chon-trang-chu.ts`.
- `web/functions/`, `web/lib-server/` xử lý đơn: chỉ sửa theo phiếu. `/lp/` đã gộp vào `/mua/`, chuyển hướng ở `web/public/_redirects`.
- Tên biến môi trường: xem bản lưu trữ 30/12, không ghi giá trị vào Git.

## Tài liệu
[Hiện trạng](docs/HIEN_TRANG.md) · [Nhật ký](docs/nhat-ky.md) · [Sản phẩm](docs/huong-dan-cap-nhat-san-pham.md) · [Pancake](docs/huong-dan-pancake.md) · [Sheet](docs/huong-dan-sheet-ll.md) · [Triển khai](docs/huong-dan-len-mang.md) · [Chế độ bán](docs/che-do-ban.md) · [Thư viện](docs/bao-mat-thu-vien.md)
