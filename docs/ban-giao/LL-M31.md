# Bàn giao LL-M31 — Khôi phục hiệu ứng "Ưu đãi cuối năm −800.000đ" như cũ

- **Ngày:** 22/12/2026
- **Nhánh:** `task/LL-M31`
- **Trạng thái:** Đã hoàn tất mã nguồn, build (`33 trang`), unit test (`186/186`) và E2E `mua-lp.mjs` (`vi-dung-slim-vertical`, `29/29`). Giữ nguyên mọi thay đổi tinh gọn khác của LL-M29 và LL-M30.

## Đã làm

1. **Thẻ sản phẩm (`web/src/components/TheSanPham.astro`):**
   - Khôi phục `NhanUuDaiCuoiNam` (`gon`) đè trên ảnh cho sản phẩm có giảm giá (nhãn "Ưu đãi đặc quyền · Giảm Giá Cuối Năm -800.000đ").
   - Trả lại vị trí cắt ảnh `object-[50%_66%]` khi có ưu đãi (`object-[50%_54%]` khi không ưu đãi).
   - Khôi phục khối giá cũ ("Giá niêm yết" + giá gốc) và nút vàng `ll-btn-uu-dai-vang` "Đặt hàng với ưu đãi còn {giá} →".
   - Giữ nguyên tên ngắn `tenNgan` và thuộc tính `title={sp.ten}` từ LL-M29.
2. **Thẻ ví nổi bật ở Hero trang chủ (`web/src/pages/index.astro`):**
   - Khôi phục `NhanUuDaiCuoiNam` đè ảnh và căn ảnh `object-[50%_64%]` / `md:object-[50%_62%]` như bản cũ `e2a4398`.
   - Khôi phục cách hiển thị giá gốc ở góc phải và thanh nút vàng `ll-btn-uu-dai-vang` "Đặt hàng với ưu đãi còn {giá} →".
   - Giữ nguyên thứ tự ảnh trước chữ trên điện thoại (`order-1 md:order-2`), giữ tên ngắn `heroTenNgan` kèm `title={heroSp.ten}`, và giữ toàn bộ tinh gọn khác của LL-M29.
3. **Đầu trang landing (`web/src/pages/mua/[slug].astro`):**
   - Khôi phục `NhanUuDaiCuoiNam` đè trên khung ảnh chính.
   - Khôi phục khối giá đầu trang kèm thẻ "Tiết kiệm {giá}" như bản cũ `e2a4398`.
   - Giữ nguyên toàn bộ bố cục mới của LL-M30 (chọn màu/số lượng/hộp quà 1 chỗ trong form, 1 bảng thông số, bỏ bảng so sánh, 2 cột trên máy tính).
4. **Cập nhật unit test:**
   - `web/tests/nang-cap-luxury.test.mts`: khẳng định lại có `data-nhan-uu-dai-cuoi-nam`, "Ưu đãi đặc quyền", "Giảm Giá Cuối Năm", `-800.000đ`, "Giá niêm yết" và "Đặt hàng với ưu đãi còn", đồng thời giữ các kiểm tra tinh gọn của LL-M29 (bỏ `CamKet`, giữ 1 dòng thông báo đầu trang).
   - `web/tests/landing-page.test.mts`: khẳng định lại có `data-nhan-uu-dai-cuoi-nam` và dòng `Tiết kiệm {giá}` ở đầu trang `/mua/*`, giữ các kiểm tra tinh gọn của LL-M30.

## Tệp đã sửa

- `web/src/components/TheSanPham.astro`
- `web/src/pages/index.astro`
- `web/src/pages/mua/[slug].astro`
- `web/tests/nang-cap-luxury.test.mts`
- `web/tests/landing-page.test.mts`
- `docs/ban-giao/LL-M31.md`

## Lệnh đã chạy và kết quả

- `$env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd --prefix web run build` → **Đạt** (`33 page(s) built`).
- `npm.cmd --prefix web test` → **Đạt 186/186** (`0 fail`, `0 skipped`).
- `node tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` (trong `web/`) → **Đạt 29/29**.
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.

## Lưu ý cho bước nghiệm thu

- Không chỉnh sửa `web/src/data/giao-dien.json`, dữ liệu sản phẩm CSV, `HANDOVER.md`, `docs/nhat-ky.md`, `docs/HIEN_TRANG.md` hay `package.json`.
- Cần Claude chạy trọn bộ kịch bản nghiệm thu: `mua-lp.mjs` ×3 landing, `giao-dien.mjs`, `san-pham-di-dong.mjs` và kiểm ảnh thực tế `390/1440px` trang chủ + landing.
