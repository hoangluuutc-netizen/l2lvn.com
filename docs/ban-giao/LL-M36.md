# Bàn giao LL-M36 — Landing `/mua/*`: khối thông tin bên phải theo mẫu trang sản phẩm + giá niêm yết VD-SV 1.290.000đ

- **Ngày:** 25/12/2026
- **Nhánh:** `task/LL-M36`
- **Trạng thái:** Đã hoàn tất mã nguồn, cập nhật dữ liệu giá niêm yết `VD-SV`, build (`38 trang`), unit test (`196/196`) và E2E `mua-lp.mjs` cho `vi-dung-slim-vertical` (`39/39`). Đã commit trên nhánh `task/LL-M36`, chưa push/merge.

## Đã làm

1. **Cập nhật giá niêm yết `VD-SV` lên `1.290.000đ`:**
   - `products/products.csv`: đổi cột `gia_goc` của dòng `VD-SV` từ `1090000` sang `1290000`, giữ nguyên `gia_ban` (`590000`) và các dòng khác.
   - Sao lưu `products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx` sang `products/sao-luu/BANG-CAP-NHAT-SAN-PHAM-V2-truoc-LL-M36.xlsx`, sau đó dùng `exceljs` cập nhật duy nhất ô `G7` (cột `Giá gốc` của dòng `VD-SV`, sheet `SanPham`) sang `1290000`, giữ nguyên định dạng `#,##0"đ"` và các ô khác.
   - Đã kiểm tra sau build: `web/dist/du-lieu-sp.json` có `VD-SV` với `gia: 590000`, `giaGoc: 1290000`; trang `web/dist/san-pham/vd-sv.html` hiển thị `1.290.000đ` và `-700.000đ`.

2. **Cập nhật khối thông tin bên phải đầu trang `#dau-trang` của 3 landing `/mua/*` (`web/src/pages/mua/[slug].astro`):**
   - Áp chung cho cả 3 landing: `vi-da-nguyen-mieng`, `vi-ngang-slim-bifold`, `vi-dung-slim-vertical` (không đụng `web/src/pages/san-pham/[sku].astro`, không đổi giao diện `/san-pham/*`).
   - Trình bày đúng thứ tự và kiểu dáng khối thông tin trang sản phẩm:
     1. Dòng nhỏ: `<Danh mục> · Mã <SKU>` (ví dụ `VÍ DA NAM · MÃ VD-SV`).
     2. Tiêu đề `h1.tieu-de` dùng trực tiếp tên sản phẩm từ CSV (`sp.ten`), bỏ tiêu đề quảng cáo cũ ở vị trí này (giữ `lp.tieuDeSeo` cho SEO).
     3. Dòng `Giá niêm yết:` + giá gốc lớn + nhãn đỏ viền vàng `✦ Ưu đãi đặc quyền -<mức giảm>` (với `VD-SV` là `1.290.000đ` và `✦ Ưu đãi đặc quyền -700.000đ`).
     4. Hàng chọn màu `Màu: <màu đang chọn>` + các nút màu dạng thẻ chữ nhật `.chip` có chấm màu và tên màu (nút đang chọn nền tối chữ sáng qua `.chip[aria-pressed="true"]`, vùng chạm `≥ 44px`). Giữ toàn bộ hành vi LL-M35: đổi ảnh slide theo màu, đồng bộ 2 chiều với radio `name="mau"` trong form, chọn sẵn `lp.mauMacDinh`, vô hiệu hóa màu hết hàng.
     5. Đoạn mô tả ngắn (`sp.moTaNgan`) gồm kích thước, ngăn và chất liệu; bỏ dòng `Kích thước:` và nhãn `Tiết kiệm ...` lặp lại.
     6. Hàng 2 cột `Chất liệu — Da bò cao cấp` · `Bảo hành — 12 tháng đồ da` có đường kẻ trên/dưới.
     7. Nút vàng `.ll-btn-uu-dai-vang` `"Đặt hàng với ưu đãi còn <giá bán> →"` giữ `data-mua-hero-cta` cuộn mượt tới `#dat-hang-ngay` và bắn `AddToCart`; không thêm nút `"Thêm vào giỏ hàng"`.
     8. Giữ dưới nút dòng `"Dự kiến nhận..."`, hộp `"Ưu đãi chào đón sản phẩm mới"` (`LL838`…) và nhãn `NhanUuDaiCuoiNam` đè ảnh slide.

3. **Cập nhật kiểm thử:**
   - `web/tests/landing-page.test.mts`: cập nhật giá gốc `VD-SV` (`1290000`), kiểm tra H1 theo `sp.ten`, `Mã <SKU>`, `Giá niêm yết:`, `✦ Ưu đãi đặc quyền -...`, nút màu `.chip`, nút vàng `ll-btn-uu-dai-vang` và không có nút `"Thêm vào giỏ hàng"`.
   - `web/tests/e2e/mua-lp.mjs`: bổ sung kiểm tra `"Giá niêm yết:"`, nhãn `"Ưu đãi đặc quyền"`, nút màu dạng thẻ `.chip` `≥ 44px`, nút vàng `ll-btn-uu-dai-vang` cuộn tới `#dat-hang-ngay` đúng màu và không có `"Thêm vào giỏ hàng"`.

## Tệp đã sửa / thêm

- `products/products.csv`
- `products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx`
- `products/sao-luu/BANG-CAP-NHAT-SAN-PHAM-V2-truoc-LL-M36.xlsx` (bản sao lưu)
- `web/src/pages/mua/[slug].astro`
- `web/tests/landing-page.test.mts`
- `web/tests/e2e/mua-lp.mjs`
- `docs/ban-giao/LL-M36.md`

## Lệnh đã chạy và kết quả

- `$env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd --prefix web run build` → **Đạt** (`38 page(s) built`).
- `npm.cmd --prefix web test` → **Đạt 196/196** (`0 fail`, `0 skipped`).
- Kiểm tra `web/dist/du-lieu-sp.json` và `web/dist/san-pham/vd-sv.html` → **Đạt** (`VD-SV`: `gia: 590000`, `giaGoc: 1290000`; trang SP có `1.290.000đ` và `-700.000đ`).
- `node web/tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` → **Đạt 39/39** (không tràn ngang trên 375/390/1280px, 0 lỗi console/HTTP).
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.

## Lưu ý cho bước nghiệm thu

- Không đụng `web/src/data/giao-dien.json`, `web/src/pages/san-pham/[sku].astro`, logic gửi đơn/Pancake/mã giảm giá, `package.json`, nhật ký hay hiện trạng.
- Đề nghị Claude chạy trọn kịch bản nghiệm thu: `mua-lp.mjs` ×3 landing, `bien-the-mau.mjs`, `ma-giam-gia.mjs`, `giao-dien.mjs`, kiểm ảnh 390/1440px và đối chiếu `/san-pham/vd-sv`.
