# Bàn giao TASK 2DR-M4 — Sửa khung bộ lọc + gợi ý size theo chiều dài bàn chân

- **Ngày giờ:** 03/12/2026
- **Agent:** Antigravity
- **Mã task:** `2DR-M4` — `.dieuphoi/TASK_2DR-M4.md`
- **Nhánh:** `task/2DR-M4`
- **Ghi chú khóa song song (ROUTING 8c):** Không chỉnh sửa `HANDOVER.md`, `docs/HIEN_TRANG.md`, `docs/nhat-ky.md`, `package.json`, `web/tests/e2e/**`. Toàn bộ nội dung bàn giao được ghi tại tệp này.
- **Trạng thái:** Hoàn thành trọn vẹn Việc 1 và Việc 2 trong đúng phạm vi được phép. Chưa commit được vì sandbox chặn ghi `.git` (`Unable to create '.git/index.lock': Permission denied`); Claude hoặc chủ shop commit trên nhánh `task/2DR-M4`. Không push, không merge.

## Đã làm

### 1. Sửa khung bộ lọc (`web/src/components/DanhSachLoc.astro`)
- **Điện thoại (`< 768px`):**
  - Chuyển `<aside data-bo-loc>` từ phủ kín màn hình sang **ngăn kéo từ dưới lên (bottom sheet)** cao tối đa `85dvh`, kèm lớp nền mờ `data-nen-loc` (`z-[45]`) phía sau; bấm vào nền mờ sẽ đóng ngăn kéo, vẫn nhìn thấy phần đầu trang/banner phía trên.
  - Chia cấu trúc 3 phần `flex-col`: tiêu đề "Bộ lọc" + nút `×` (`h-11 w-11`) cố định trên đỉnh; vùng danh sách chip (`data-noi-dung-loc`) cuộn độc lập bên trong (`min-h-0 flex-1 overflow-y-auto overflow-x-hidden`); hàng nút **Xóa lọc / Xem (n)** dính đáy ngăn kéo.
  - Chống tràn ngang ở 375px và 390px: thêm `min-w-0 max-w-full` cho `fieldset`, `max-w-full whitespace-normal break-words` cho `.chip` và `shrink-0` cho chấm màu.
  - Khóa cuộn nền (`html` + `body`) khi mở ngăn kéo, mở lại cuộn khi đóng hoặc khi chuyển lên `>= 768px`; hỗ trợ đóng bằng phím `Esc`, trả focus về nút mở lọc; hiệu ứng trượt tôn trọng `prefers-reduced-motion: reduce`.
- **Máy tính (`>= 768px`):**
  - Đặt `md:items-start` cho lưới cha và `md:sticky md:top-20 md:z-10 md:max-h-[calc(100dvh-6rem)]` cho `<aside data-bo-loc>`. Vì header `sticky top-0 z-30` cao `65px`, cột bộ lọc dính ở `top: 80px` nên không bao giờ chui dưới hay đè lên header/banner; khi nội dung dài (như `/tim-kiem`), chỉ cuộn bên trong cột bộ lọc.
- Giữ nguyên toàn bộ logic lọc, đồng bộ URL, sắp xếp và mọi thuộc tính `data-*` đang có.

### 2. Gợi ý size theo chiều dài bàn chân
- **Tạo mới `web/src/lib/goi-y-size.ts`:**
  - Một bảng cấu hình duy nhất `BANG_SIZE_CHAN` (38→240, 39→245, 40→250, 41→255, 42→260, 43→265, 44→270 mm) kèm ghi chú đầu tệp chờ chủ shop xác nhận theo phom từng mẫu.
  - Hàm `chuyenSangMm` hỗ trợ nhập theo cm hoặc mm (`< 100` hiểu là cm, chấp nhận dấu phẩy/chấm và đơn vị `cm`/`mm`), kiểm tra hợp lệ trong khoảng `200–320 mm`.
  - Hàm thuần `goiYSize(mm, dsSizeCoSan?)` trả `{ size, ghiChu }`: chọn size nhỏ nhất có chiều dài ≥ số đo; nằm giữa 2 cỡ (chênh ≤ 2 mm so với cỡ dưới) → gợi ý cỡ lớn hơn và nhắc nếu chân bè/mu dày nhắn Zalo; ngoài khoảng của mẫu → `size: null`, mời nhắn Zalo `0353 458 838`; chỉ gợi ý size mẫu đó có.
- **Cập nhật `web/src/pages/san-pham/[sku].astro`:**
  - Trong khối "Chọn size" (chỉ hiện với giày/dép — `sp.danhMuc.coSize`), bổ sung ô "Chiều dài bàn chân (cm)" (`data-goi-y-size="nhap"`), nút "Gợi ý size" (`data-goi-y-size="nut"`, hỗ trợ nhấn `Enter`) và vùng kết quả (`data-goi-y-size="ket-qua"`).
  - Khi có gợi ý hợp lệ: tự chọn đúng chip `input[name="size"]`, ẩn lỗi thiếu size, hiện câu `2Dragon gợi ý size <X> cho bàn chân <Y> cm`, ghi chú (nếu có), dòng `Bảng tham khảo — có thể khác theo phom từng mẫu` và liên kết `Cách đo bàn chân` (`/huong-dan-size`).
  - Giữ nguyên hành vi chip đầu tiên `checked` sẵn để thêm vào giỏ bình thường; chỉ đổi chip khi khách dùng công cụ gợi ý và có kết quả trong khoảng của mẫu.
- **Cập nhật `web/src/pages/huong-dan-size.astro`:**
  - Cột "Chiều dài bàn chân" đọc trực tiếp từ `BANG_SIZE_CHAN` (`24,0 cm` → `27,0 cm`); giữ nguyên cột "Chiều rộng bàn chân" là `Đang cập nhật`.
  - Câu dẫn nêu rõ đây là bảng tham khảo chung.
  - Bổ sung cùng công cụ gợi ý size dùng chung hàm từ `web/src/lib/goi-y-size.ts` (không chép code), kèm làm nổi bật hàng size tương ứng trong bảng.
- **Tạo mới `web/tests/goi-y-size.test.mts`:**
  - Unit test `node:test` kiểm tra đủ các trường hợp: 24 cm → 38, 25,5 cm → 41, 25,6 cm (chênh ≤ 2 mm → 42 + nhắc chân bè/mu dày), 255 mm = 25,5 cm, ngoài khoảng, số sai / ngoài 200–320 mm, size mẫu không có (cả giới hạn hai đầu lẫn khuyết cỡ giữa), và không chứa từ cấm / không hứa "vừa chân chắc chắn".

## Chưa xong / Chờ bước tiếp theo

- Bảng `BANG_SIZE_CHAN` là bảng tham khảo chung; **CHỜ CHỦ SHOP** xác nhận hoặc điều chỉnh lại số đo theo phom từng mẫu (chỉ cần sửa tại `web/src/lib/goi-y-size.ts`).
- Bộ e2e toàn trang (`npm run test:e2e`) chưa chạy trong M4 theo đúng điều kiện chạy song song ROUTING 8c — để Claude chạy khi nghiệm thu.

## Lệnh kiểm tra đã chạy & kết quả

1. `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm run build` → **Đạt** (build sạch 47 trang trong 3,99s, 0 lỗi).
2. `Set-Location web; npm test` → **Đạt** (`35/35` unit test pass, `0` lỗi, trong đó có 12 test mới ở `web/tests/goi-y-size.test.mts`).
3. Kiểm tra trực quan bằng Playwright trên dev server cổng `4354` (khác 4321) ở 375px, 390px và 1280px → **Đạt** (0 lỗi console/JS, 0 tràn ngang):
   - `/danh-muc/giay` (390px & 375px): bottom sheet `top: 251px`, thấy rõ header & banner phía trên; nút `×` và hàng nút `Xóa lọc / Xem` luôn nằm trong khung; chip không bị cắt; đóng bằng `Esc` và bấm nền mờ đều mở lại cuộn nền; URL cập nhật `?size=41`.
   - `/tim-kiem` (390px): ngăn kéo dừng ở `717px` (85vh), cuộn độc lập bên trong ngăn kéo; (1280px cuộn 600px): cột bộ lọc dính ở `top: 80px` > `headerBottom: 65px`, không đè header, cuộn gọn trong cột.
   - `/san-pham/mau-gi01`: nhập `25,5` hoặc `255` + Enter → tự chọn chip `41`, bấm "Thêm vào giỏ" lưu đúng size `41` vào `localStorage`.
   - `/san-pham/mau-gi03` (size 39–43): nhập `24` → báo ngoài khoảng + Zalo, giữ nguyên chip đang chọn (`39`).
   - `/san-pham/mau-vn01` (ví): không hiển thị công cụ gợi ý size.
   - `/huong-dan-size` (390px & 1280px): hiển thị đủ `24,0 cm` – `27,0 cm`, chiều rộng `Đang cập nhật`, công cụ gợi ý hoạt động và làm nổi bật đúng hàng size.
4. Ảnh chụp trước/sau đã lưu tại `docs/kiem-thu/2026-12-03-M4/` (14 tệp PNG `truoc-*` và `sau-*`, nằm trong `.gitignore`).
5. `git add ...; git commit -m "2DR-M4: ..."` → **Bị sandbox chặn** (`fatal: Unable to create 'D:/AI/Web-face page/2dragon/.git/index.lock': Permission denied`). Toàn bộ 6 tệp trong phạm vi đã sẵn sàng để commit trên nhánh `task/2DR-M4`.

## Rủi ro & lưu ý cho bước nghiệm thu

1. **Chưa commit do sandbox chặn ghi `.git`:** 6 tệp thuộc phạm vi đang nằm gọn trên nhánh `task/2DR-M4`. Gợi ý lệnh commit khi nghiệm thu:
   `git add web/src/components/DanhSachLoc.astro web/src/pages/san-pham/[sku].astro web/src/pages/huong-dan-size.astro web/src/lib/goi-y-size.ts web/tests/goi-y-size.test.mts docs/ban-giao/2DR-M4.md && git commit -m "2DR-M4: Sửa khung bộ lọc và thêm gợi ý size theo chiều dài bàn chân"` (không push, không merge).
2. **Không sửa `HANDOVER.md`:** giữ nguyên theo điều kiện khóa ROUTING 8c để tránh xung đột khi gộp song song với `2DR-M5`.
3. **Dữ liệu số đo tham khảo:** cần nhắc chủ shop đối chiếu `BANG_SIZE_CHAN` trong `web/src/lib/goi-y-size.ts` khi cập nhật hàng thật.
4. **E2E nghiệm thu:** đã giữ nguyên toàn bộ thuộc tính `data-*` trên `DanhSachLoc.astro` và cấu trúc `h1 + div + p` trên `[sku].astro` (phục vụ kiểm tra nút nổi); bổ sung `data-goi-y-size="nhap" | "nut" | "ket-qua"` sẵn sàng cho kịch bản e2e mới.
