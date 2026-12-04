# TASK — 2DR-M4 · Sửa khung bộ lọc + gợi ý size theo chiều dài bàn chân (Antigravity)

- **Dự án:** 2Dragon Leather — `D:\AI\Web-face page\2dragon` (web ở `web/`), làm ngay trong thư mục này (thư mục chính)
- **Agent phụ trách:** Antigravity
- **Loại việc:** GIAO DIỆN
- **Điểm:** agy 9/10 · codex 5/10 — **Lý do chọn:** lỗi bố cục + công cụ tương tác trên trang, cần xem tận mắt ở 390/1280px; cả hai còn hạn mức.
- **Nhánh Git:** `task/2DR-M4`
- **Chạy song song với 2DR-M5 (Codex, worktree riêng):** đạt đủ 6 điều kiện ROUTING 8c — (1) tệp không giao nhau (danh sách dưới, đã dò bằng rg); (2) `HANDOVER.md`/nhật ký/`package.json` khóa: M4 **không** sửa, ghi bàn giao vào `docs/ban-giao/2DR-M4.md`; (3) M4 không chạy e2e, chỉ dev server cổng ngẫu nhiên (`npm run dev -- --port 0` hoặc cổng ≠ 4321) — e2e Claude chạy khi nghiệm thu; (4) không phụ thuộc nhau; (5) công cụ hỗ trợ; (6) RAM trống 18,5 GB.
- **Trạng thái:** Đang làm

## Việc 1 — Khung bộ lọc che mất phần đầu trang
Tệp: `web/src/components/DanhSachLoc.astro` (bộ lọc dùng ở `/danh-muc/<slug>` và `/tim-kiem`).
Hiện trạng Claude thấy ở 375px: bấm "Bộ lọc" thì `<aside data-bo-loc>` là `fixed inset-0 z-50` phủ kín cả header + banner danh mục; nút × đóng bị đẩy ra ngoài mép phải (chip "Nâu sẫm" bị cắt → có tràn ngang); hàng nút "Xóa lọc / Xem (n)" không thấy khi chưa cuộn. Chủ shop mô tả: "khung bộ lọc bị cuộn lên trượt và che mất phần banner phía trên". Tự kiểm thêm ở 1280px khi cuộn trang (header `sticky top-0 z-30`) xem bộ lọc có trượt đè lên banner/đầu trang không.
Yêu cầu:
- Điện thoại: bộ lọc mở dạng **ngăn kéo từ dưới lên** (bottom sheet) cao tối đa ~85vh, có lớp nền mờ phía sau bấm vào để đóng; phần đầu trang/banner vẫn nhìn thấy phía trên; tiêu đề + nút × luôn hiện; hàng nút "Xóa lọc / Xem (n)" dính đáy ngăn kéo; chỉ cuộn bên trong ngăn kéo; **không tràn ngang** (chip xuống dòng); khóa cuộn trang khi mở, mở lại cuộn khi đóng; phím Esc đóng; tôn trọng `prefers-reduced-motion`.
- Máy tính: cột bộ lọc dính khi cuộn (`md:sticky`) với `top` lớn hơn chiều cao header để **không bao giờ chui dưới/đè lên header hay banner**; nếu cao hơn màn hình thì tự cuộn trong cột (`max-h` + `overflow-y-auto`).
- Giữ nguyên logic lọc/URL/sắp xếp đang chạy và các thuộc tính `data-*` (e2e dựa vào chúng).

## Việc 2 — Gợi ý size theo chiều dài bàn chân
Tệp: `web/src/pages/san-pham/[sku].astro` (khối "Chọn size", chỉ hiện với giày/dép — `sp.danhMuc.coSize`), `web/src/pages/huong-dan-size.astro`, tạo mới `web/src/lib/goi-y-size.ts`.
- `goi-y-size.ts`: một bảng cấu hình duy nhất `BANG_SIZE_CHAN` (size → chiều dài bàn chân mm) + hàm thuần `goiYSize(mm, dsSizeCoSan)` trả `{ size, ghiChu }`:
  - Bảng tham khảo chung (chưa phải số đo của shop): 38→240, 39→245, 40→250, 41→255, 42→260, 43→265, 44→270 (mm). Ghi chú đầu tệp: "Bảng tham khảo chung — CHỜ CHỦ SHOP xác nhận theo phom từng mẫu; sửa số ở đây là cả web đổi theo".
  - Quy tắc: chọn size nhỏ nhất có chiều dài ≥ số đo; nằm giữa 2 cỡ (chênh ≤ 2 mm so với cỡ dưới) → gợi ý cỡ lớn hơn và ghi "nếu chân bè/mu dày, nhắn Zalo để 2Dragon tư vấn"; ngoài khoảng (nhỏ hơn cỡ nhỏ nhất hoặc lớn hơn cỡ lớn nhất của mẫu) → không gợi ý, báo "ngoài khoảng size của mẫu này, nhắn Zalo 0353 458 838"; chỉ gợi ý size **mẫu đó có** (`sp.size`).
  - Nhận số đo theo **cm hoặc mm** (VD "25", "25,5", "255"): < 100 coi là cm; kiểm tra hợp lệ 200–320 mm, sai thì báo lỗi dưới ô.
- Trang sản phẩm giày/dép: dưới hàng chip size thêm ô "Chiều dài bàn chân (cm)" + nút "Gợi ý size" (Enter cũng chạy). Có gợi ý → **tự chọn chip size đó**, hiện câu "2Dragon gợi ý size 41 cho bàn chân 25,5 cm" + dòng nhỏ "Bảng tham khảo — có thể khác theo phom từng mẫu" + link "Cách đo bàn chân" (`/huong-dan-size`). Thêm `data-goi-y-size` cho ô nhập, nút và vùng kết quả (để e2e dùng).
- Lưu ý: hiện chip đầu tiên đang `checked` sẵn → giữ nguyên hành vi thêm giỏ; chỉ đổi chip được chọn khi khách dùng gợi ý.
- `huong-dan-size.astro`: cột "Chiều dài bàn chân" lấy từ `BANG_SIZE_CHAN` (hiện "24,0 cm"…) thay "Đang cập nhật"; cột chiều rộng giữ "Đang cập nhật"; thêm cùng công cụ gợi ý (dùng chung hàm, không chép code); câu dẫn ghi rõ là bảng tham khảo.
- Unit test: `web/tests/goi-y-size.test.mts` (node:test như các tệp khác) cho các trường hợp: 24 cm→38, 25,5→41, 25,6→41 hoặc 42 theo quy tắc chênh, 255 mm = 25,5 cm, ngoài khoảng, số sai, size mẫu không có.

## Phạm vi
- **Được sửa/tạo:** `web/src/components/DanhSachLoc.astro`, `web/src/pages/san-pham/[sku].astro`, `web/src/pages/huong-dan-size.astro`, `web/src/lib/goi-y-size.ts` (mới), `web/tests/goi-y-size.test.mts` (mới), `docs/ban-giao/2DR-M4.md` (mới).
- **Không chạm:** `web/functions/**`, `web/src/scripts/**`, `web/src/pages/dat-hang.astro`, `tra-cuu-don.astro`, `gio-hang.astro`, `web/src/lib/san-pham.ts`, `web/src/lib/shop.ts`, `web/tests/e2e/**`, `package.json`/lockfile, `HANDOVER.md`, `docs/HIEN_TRANG.md`, `docs/nhat-ky.md`, `products/`, `logo/`, `.env*`.
- Chữ: tiếng Việt có dấu; không dùng "100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất", "bền vĩnh viễn"; không hứa "vừa chân chắc chắn".

## Kiểm tra trước khi bàn giao (không chạy e2e)
`cd web && npm run build && npm test` đạt. Mở dev server cổng ≠ 4321, xem tận mắt ở 390px và 1280px: `/danh-muc/giay` (mở/đóng bộ lọc, cuộn trang, cuộn trong ngăn kéo, không tràn ngang), `/san-pham/<sku giày>` (gợi ý size tự chọn chip, rồi thêm giỏ được), `/huong-dan-size`. Chụp ảnh trước/sau vào `docs/kiem-thu/2026-12-03-M4/`.
Commit trên `task/2DR-M4` (sandbox chặn `.git` thì ghi rõ trong `docs/ban-giao/2DR-M4.md`, Claude commit).

## Kịch bản nghiệm thu (Claude)
build + `npm test` + `npm run test:e2e` cả bộ; xem 390/1280 các trang trên.

## Làm tiếp
(trống)
