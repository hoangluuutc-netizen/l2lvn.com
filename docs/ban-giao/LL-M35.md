# Bàn giao LL-M35 — Landing `/mua/*`: mở ở trang sản phẩm (chọn màu), bấm Đặt hàng mới cuộn xuống form

- **Ngày:** 25/12/2026
- **Nhánh:** `task/LL-M35`
- **Trạng thái:** Đã hoàn tất mã nguồn, build (`38 trang`), unit test (`196/196`) và E2E `mua-lp.mjs` (`vi-dung-slim-vertical` `39/39`, `vi-da-nguyen-mieng` `39/39`). Đã commit trên nhánh `task/LL-M35`, chưa push/merge.

## Đã làm

1. **Bỏ tự nhảy tới form khi mở trang (`web/src/pages/mua/[slug].astro`):**
   - Gỡ bỏ hoàn toàn script inline tự `scrollIntoView` tới `#dat-hang-ngay` và `history.scrollRestoration = 'manual'`.
   - Giữ nguyên `id="dat-hang-ngay"` cùng `scroll-mt-12 sm:scroll-mt-16` để liên kết có `#dat-hang-ngay` vẫn tự tới form bình thường.
   - Cập nhật chú thích sang quyết định ngày 25/12/2026 của chủ shop.
2. **Thêm hàng chọn màu ở đầu trang (`web/src/pages/mua/[slug].astro`):**
   - Đặt ngay dưới dòng kích thước, phía trên nút "Đặt hàng ngay" (`data-mua-hero-mau-khung`): nhãn `Màu: <tên màu>` (`data-mua-hero-mau-ten`) + các nút swatch tròn (`data-mua-hero-mau`) có vùng chạm tối thiểu `44×44px` (`min-h-11 min-w-11`), `aria-label`, `aria-pressed`, viền chọn rõ ràng.
   - Dữ liệu màu, mã màu, ảnh và tồn kho lấy từ `sp.bienThe` (`mau-anh.csv`), chọn sẵn theo `lp.mauMacDinh`. Màu hết hàng (`tonKho <= 0`) hiển thị mờ, gắn nhãn "Tạm hết" và vô hiệu hóa chọn.
   - Khi bấm màu ở đầu trang: đổi bộ ảnh slide đầu trang + ảnh nhỏ máy tính sang bộ ảnh của màu đó (giữ ảnh bìa riêng `lp.anhBia` khi chọn lại màu mặc định nếu có), cập nhật dải ảnh và tên màu trên form.
3. **Đồng bộ hai chiều đầu trang ↔ form (`web/src/pages/mua/[slug].astro`):**
   - Đổi màu ở đầu trang tự cập nhật `input[name="mau"]` trong form (và dòng tóm tắt đơn) mà không gây vòng lặp sự kiện nhờ cờ `dangDongBoMau`.
   - Đổi radio `name="mau"` trong form tự cập nhật lại swatch, nhãn màu và slide ảnh ở đầu trang. Đơn gửi đi vẫn chỉ lấy màu từ form.
4. **Nút "Đặt hàng ngay" & thanh dính đáy:**
   - Các nút `[data-mua-hero-cta]`, `[data-mua-sticky-cta]`, `[data-mua-toi-form]` cuộn mượt (`smooth`, hoặc `instant` khi `prefers-reduced-motion: reduce`) tới `#dat-hang-ngay`, giữ nguyên màu đã chọn trong form, không tự `focus` ô nhập, và tiếp tục bắn `AddToCart` kèm tên màu đang chọn.
   - Thanh dính đáy điện thoại giữ đúng quy tắc: ẩn ở đầu trang, hiện sau khi cuộn qua nút "Đặt hàng ngay" đầu trang, ẩn khi vào form và chân trang.
   - Giữ nguyên nhãn ưu đãi −800.000đ, "Tiết kiệm", Meta Pixel theo landing, LL838, ngày giao, COD/QR, mua kèm, FAQ và bố cục 2 cột trên máy tính.
5. **Cập nhật kiểm thử:**
   - `web/tests/landing-page.test.mts`: khẳng định không còn `scrollRestoration='manual'`, có khung chọn màu đầu trang đủ các màu từ CSV và đúng màu mặc định `aria-pressed="true"` trên cả 3 landing.
   - `web/tests/e2e/mua-lp.mjs`: bổ sung kiểm thử mở trang `scrollY ≈ 0`, bấm màu đầu trang đổi ảnh + radio form, bấm "Đặt hàng ngay" cuộn tới `#dat-hang-ngay` đúng màu và không focus ô nhập, đổi màu trong form đồng bộ ngược lên đầu trang, và mở link `#dat-hang-ngay` vào thẳng form.

## Tệp đã sửa

- `web/src/pages/mua/[slug].astro`
- `web/tests/landing-page.test.mts`
- `web/tests/e2e/mua-lp.mjs`
- `docs/ban-giao/LL-M35.md`

## Lệnh đã chạy và kết quả

- `$env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd --prefix web run build` → **Đạt** (`38 page(s) built`).
- `npm.cmd --prefix web test` → **Đạt 196/196** (`0 fail`, `0 skipped`).
- `node web/tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` → **Đạt 39/39**.
- `node web/tests/e2e/mua-lp.mjs` (`vi-da-nguyen-mieng`, `VD-NM`) → **Đạt 39/39**.
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.

## Lưu ý cho bước nghiệm thu

- Không đụng `web/src/data/giao-dien.json`, dữ liệu CSV (`products.csv`, `mau-anh.csv`), `package.json`, `HANDOVER.md`, nhật ký hay hiện trạng.
- Đề nghị Claude chạy trọn kịch bản nghiệm thu: `mua-lp.mjs` ×3 landing, `bien-the-mau.mjs`, `ma-giam-gia.mjs`, `giao-dien.mjs` và kiểm ảnh 390/1440px.
