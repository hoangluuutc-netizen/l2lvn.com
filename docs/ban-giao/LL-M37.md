# Bàn giao LL-M37 — Landing `/mua/*` trên điện thoại: màn đầu gọn 1 khung, khung đặt hàng toàn màn vừa 1 khung

- **Ngày:** 25/12/2026
- **Nhánh:** `task/LL-M37`
- **Trạng thái:** Đã hoàn tất mã nguồn cho 3 landing `/mua/*` (`vi-da-nguyen-mieng`, `vi-ngang-slim-bifold`, `vi-dung-slim-vertical`), build (`38 trang`), unit test (`196/196`) và E2E `mua-lp.mjs` (`vi-dung-slim-vertical`, `36/36`). Đã commit trên nhánh `task/LL-M37`, chưa push/merge.

## Đã làm

1. **Màn đầu gọn trong 1 khung trên điện thoại (`< 768px`) tại `web/src/pages/mua/[slug].astro`:**
   - Thu gọn dải cam kết chạy trên cùng xuống 1 dòng (`h-6 text-[11px]`), chiều cao ảnh slide theo `min(40svh, 340px)`, giữ nhãn `NhanUuDaiCuoiNam` gọn hơn trên điện thoại, ẩn hàng ảnh thumbnail (vẫn giữ vuốt ngang + chấm đổi ảnh).
   - Tiêu đề `h1[data-mua-h1]` cỡ `20px`, tối đa 2 dòng; dòng `"Giá niêm yết … + ✦ Ưu đãi đặc quyền …"` gọn trên 1 dòng không tràn ngang ở 360px/390px; hàng nút màu `.chip` trên 1 dòng (vùng chạm `≥ 40px`).
   - Dùng `flex-col` + `order-*` để đưa nút vàng `"Đặt hàng với ưu đãi còn …"` lên nằm trong khung đầu tiên (`360×640`: `bottom = 530px`, `390×700`: `bottom = 554px`, `390×844`: `bottom = 612px`) và đẩy mô tả ngắn, Chất liệu/Bảo hành, Dự kiến nhận, hộp ưu đãi LL838 xuống dưới nút vàng. Giao diện máy tính (`≥ 768px`) giữ nguyên như LL-M36.

2. **Khung đặt hàng toàn màn (`bottom sheet`) trên điện thoại (`< 768px`) dùng chính `#dat-hang-ngay` / `FormDatHangLP` (`web/src/pages/mua/[slug].astro`, `web/src/components/FormDatHangLP.astro`, `web/src/scripts/dat-hang-lp.ts`):**
   - Không nhân đôi form, không trùng `id`. Trên `< 768px`, `#dat-hang-ngay[data-mua-sheet]` không hiện inline mà trượt lên phủ toàn màn hình (`position: fixed; inset: 0; height: 100dvh`) khi bấm nút vàng đầu trang, thanh dính đáy, nút ở `#chon-goi` hoặc mở link có `#dat-hang-ngay`. Máy tính giữ nguyên inline.
   - Đầu khung ghim `"Thông tin nhận hàng"` (`id="lp-sheet-tieu-de"`) + nút đóng `✕` (`44×44px`). Dòng tóm tắt `[data-sheet-tom-tat]` gồm ảnh nhỏ, tên ngắn, màu đang chọn, nút `−/SL/+` (đồng bộ 2 chiều với `input[name="soLuong"]`) và giá.
   - Sắp xếp trường bằng CSS `order` trong khung mobile: Họ tên + SĐT (2 cột), Tỉnh + Phường/Xã (2 cột), Địa chỉ, hàng màu gọn (đồng bộ 2 chiều với nút màu đầu trang), COD / Chuyển khoản QR 1 hàng, Tổng thanh toán gọn, ô đồng ý điều khoản gọn, hai mục `"Thêm yêu cầu..."` và `"Mã quà tặng LL838"` thu gọn mặc định (bấm mới mở). Nút `"Đặt hàng · <tổng>"` ghim đáy khung.
   - Số đo thực tế khi chưa bật bàn phím: toàn bộ ô bắt buộc + nút Đặt hàng nằm gọn trong khung (`360×640`: `maxBottom = 632px ≤ 640px`; `390×700`: `maxBottom = 692px ≤ 700px`), cuộn được bên trong khi mở mục thu gọn hoặc bàn phím bật.
   - Accessibility & điều hướng: gắn `role="dialog" aria-modal="true" aria-labelledby="lp-sheet-tieu-de"` khi mở, khóa cuộn trang nền (`html.khoa-cuon`), không tự focus ô nhập, giữ focus trong khung (focus trap), hỗ trợ đóng bằng `✕`, `Esc` và nút Quay lại trình duyệt (`history.pushState` / `popstate`) mà không mất dữ liệu đã nhập, tôn trọng `prefers-reduced-motion`.
   - Thanh dính đáy (`[data-mua-sticky]`): hiện khi lướt qua nút vàng đầu trang, bấm mở khung đặt hàng, ẩn khi khung đang mở hoặc tới chân trang. Giữ nguyên `AddToCart`, Meta Pixel, logic gửi đơn/Pancake/LL838/combo/mua kèm/ngày giao.

3. **Cập nhật kiểm thử:**
   - `web/tests/e2e/mua-lp.mjs`: bổ sung kiểm tra 360×640, 390×700, 390×844 cho màn đầu 1 khung, mở khung `[role=dialog]` vừa 1 màn (mọi ô bắt buộc + nút Đặt hàng `bottom ≤ innerHeight`), đồng bộ màu 2 chiều, đóng bằng `✕` / Quay lại / `Esc` giữ nguyên dữ liệu, mở `#dat-hang-ngay` mở sẵn khung, gửi đơn giả lập 2 dòng thành công; giữ nguyên toàn bộ kiểm tra `1280×800`.
   - `web/tests/e2e/ma-giam-gia.mjs`: trên 390px bấm `[data-mua-hero-cta]` mở khung đặt hàng trước khi áp mã `LL838`.
   - `web/tests/landing-page.test.mts`: kiểm tra HTML build có `data-mua-sheet`, `data-mua-sheet-dong`, `id="lp-sheet-tieu-de"` và đúng 1 thẻ `<form data-lp-form>`.

## Tệp đã sửa / thêm

- `web/src/pages/mua/[slug].astro`
- `web/src/components/FormDatHangLP.astro`
- `web/src/scripts/dat-hang-lp.ts`
- `web/tests/e2e/mua-lp.mjs`
- `web/tests/e2e/ma-giam-gia.mjs`
- `web/tests/landing-page.test.mts`
- `docs/ban-giao/LL-M37.md`

## Lệnh đã chạy và kết quả

- `$env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd --prefix web run build` → **Đạt** (`38 page(s) built`).
- `npm.cmd --prefix web test` → **Đạt 196/196** (`0 fail`, `0 skipped`).
- `node web/tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` → **Đạt 36/36** (0 tràn ngang trên `360×640`, `390×700`, `390×844`, `1280×800`; 0 lỗi console/HTTP).
- `node web/tests/e2e/ma-giam-gia.mjs` → **Chưa xác minh** trong sandbox (do `astro preview` cần mở cổng local bị sandbox chặn).
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.

## Lưu ý cho bước nghiệm thu

- Không đụng `web/src/data/giao-dien.json`, giá/dữ liệu sản phẩm, payload gửi đơn, `/san-pham/*`, `/dat-hang`, `package.json`, nhật ký hay hiện trạng.
- Đề nghị Claude chạy trọn kịch bản nghiệm thu: `mua-lp.mjs` ×3 landing, `bien-the-mau.mjs`, `ma-giam-gia.mjs`, `giao-dien.mjs`, `san-pham-di-dong.mjs`, kiểm ảnh `390×700`, `360×640` và `1440px`.

## Vòng 2 (25/12/2026)

- **Nguyên nhân:** Ở bề rộng `< 768px`, form landing `[data-lp-form]` nằm trong khung đặt hàng toàn màn (`#dat-hang-ngay`) vốn ẩn cho tới khi bấm nút CTA, nên `web/tests/e2e/giao-dien.mjs` bị hết thời gian 30s tại `page.locator('[data-lp-form]').waitFor()`. Không có lỗi ở mã giao diện.
- **Đã sửa:** `web/tests/e2e/giao-dien.mjs` — ở bề rộng `< 768px`, chờ trang tải xong (`waitUntil: 'load'`), bấm `[data-mua-hero-cta]` và chờ `#dat-hang-ngay[role="dialog"]` + `[data-lp-form]` hiện trước khi kiểm tra đầy đủ các khẳng định cũ (đồng ý tích sẵn, nạp tỉnh/xã, bỏ tích đồng ý bị chặn và hiện lỗi, bẫy bot `website` ẩn/không tab được, gửi đơn giả lập thành công về `/cam-on` với `website === ''`). Bề rộng `1280px` và mã giao diện giữ nguyên.
- **Kiểm tra:**
  - `node web/tests/e2e/giao-dien.mjs` → **Đạt 23/23** (exit 0).
  - `npm.cmd --prefix web test` → **Đạt 196/196** (`0 fail`, `0 skipped`, exit 0).
