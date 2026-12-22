# Bàn giao LL-M30 — Landing /mua/* tinh gọn: chọn 1 chỗ, thông số 1 bảng, 2 cột trên máy tính

- **Ngày:** 22/12/2026
- **Nhánh:** `task/LL-M30`
- **Trạng thái:** Đã hoàn tất mã nguồn, build (`33 trang`), unit test (`186/186`) và E2E `mua-lp.mjs` (`vi-dung-slim-vertical`, `29/29`). Áp chung cho cả 3 landing (`/mua/vi-da-nguyen-mieng`, `/mua/vi-ngang-slim-bifold`, `/mua/vi-dung-slim-vertical`).

## Đã làm

1. **Chọn màu / số lượng / hộp quà chỉ ở form (`FormDatHangLP.astro`):**
   - Ở `#chon-goi`: bỏ dòng chọn màu, các nút chọn số lượng (`data-mua-goi-sl`), ô khắc tên và ô tick hộp quà (`data-mua-hop-qua`). Giữ phần giới thiệu ngắn về ưu đãi (mã `LL838` giảm 5%, mua từ 2 sản phẩm giảm thêm `50.000đ`/đơn, miễn phí giao toàn quốc) và một nút **Đặt hàng** (`data-mua-toi-form`) cuộn tới `#dat-hang-ngay`.
   - Gỡ các đoạn script đồng bộ phần tử ngoài form (`dsGoiNgoai`, `oKhacNgoai`, `hopQuaNgoai`) trong `web/src/pages/mua/[slug].astro` để không còn tham chiếu thừa; giữ nguyên đồng bộ ảnh/màu khi khách chọn màu trong form và sự kiện Pixel `AddToCart`.
2. **Thông số chỉ 1 bảng:**
   - Thêm thuộc tính tùy chọn `anThongSoDiem` cho `GioiThieuSanPham.astro` và bật trên `/mua/[slug].astro` để ẩn khối `<ul data-gt-ct-ts>` lặp chất liệu/màu sắc trong phần "Điểm I…" (giữ trọn phần câu chuyện, 4 vòng tròn ảnh và video cùng 1 bảng thông số tối `data-gt-dai`: Kích thước / Cấu trúc ngăn / Chất liệu / Màu sắc).
   - Cập nhật `web/src/scripts/gioi-thieu-sp.ts` cho phép `ctTs` rỗng mà không làm gián đoạn tương tác chọn điểm I–IV.
   - Rút gọn dòng dưới tiêu đề đầu trang (`#dau-trang`) còn 1 dòng kích thước duy nhất.
3. **Bỏ bảng so sánh `.mua-cv-so-sanh`:**
   - Gỡ hoàn toàn khối bảng so sánh (bản điện thoại + bản máy tính) và CSS `content-visibility` của `.mua-cv-so-sanh` khỏi `web/src/pages/mua/[slug].astro`.
4. **Giá đầu trang 2 phần (đồng bộ sau LL-M29):**
   - Hiển thị giá ưu đãi (`#6E0E14`) + giá gốc gạch ngang (`<del>`).
   - Bỏ nhãn `NhanUuDaiCuoiNam` đè ảnh và bỏ dòng "Tiết kiệm …".
5. **Thứ tự trang mới và rút gọn chiều cao:**
   - Thứ tự từ trên xuống: đầu trang (`#dau-trang`) → form đặt hàng (`#dat-hang-ngay`) → ảnh/video giới thiệu + 1 bảng thông số (`GioiThieuSanPham`) → dải ưu đãi gọn (`#chon-goi`) → cam kết & kho hàng trưng bày → mua kèm (`KhoiMuaKemLP`) → hỏi đáp → chân trang.
   - Giữ nguyên hành vi tự cuộn tới `#dat-hang-ngay` khi vào trang quảng cáo (LL-M22), Meta Pixel theo từng landing, mã `LL838`, ngày giao dự kiến, COD/QR, mua kèm, FAQ và thanh "Đặt hàng ngay" dính đáy trên điện thoại.
   - Chiều cao trang `/mua/vi-dung-slim-vertical` ở `390px` giảm từ ~`6.560px` xuống **`4.810px`** (giảm ~`1.750px`, vẫn giữ toàn bộ nút/ô nhập ≥ `44px` và cỡ chữ ≥ `16px`).
6. **Bố cục 2 cột trên máy tính (`≥ 1024px`) & sửa khoảng trống khi nhảy tới form:**
   - Khu `#dat-hang-ngay` chia 2 cột (`lg:grid-cols-[0.9fr_1.1fr]`): cột trái (`[data-mua-dai-sp]`) dính `lg:sticky lg:top-20`, hiển thị ảnh ví lớn kèm nút chuyển ảnh trước/sau, bộ đếm và dải ảnh nhỏ 4 góc tự đổi theo màu đang chọn trong form; cột phải là `FormDatHangLP`.
   - Căn `scroll-mt-12 sm:scroll-mt-16` khớp chiều cao header dính và đặt `#dat-hang-ngay` ngay sau `#dau-trang` (không còn các khối `content-visibility: auto` chen phía trên), giúp khi tự nhảy tới form trên `1280×800` đỉnh form nằm gọn ngay dưới header (`form.top = 88px`, `header.bottom = 65px`).

## Tệp đã sửa

- `web/src/components/GioiThieuSanPham.astro`
- `web/src/scripts/gioi-thieu-sp.ts`
- `web/src/pages/mua/[slug].astro`
- `web/tests/landing-page.test.mts` *(cập nhật kiểm tra bỏ dòng "Tiết kiệm", bỏ `.mua-cv-so-sanh`, bỏ `[data-mua-hop-qua]` / `[data-mua-goi-sl]`, bỏ `data-gt-ct-ts` và giữ 1 bảng `data-gt-dai`)*
- `web/tests/e2e/mua-lp.mjs` *(cập nhật kiểm tra 2 cột ảnh trái / form phải trên `1280px`, chọn SL và hộp quà tại form, kiểm thanh dính đáy sau form)*
- `docs/ban-giao/LL-M30.md`

## Lệnh đã chạy và kết quả

- `$env:ASTRO_TELEMETRY_DISABLED="1"; $env:PUBLIC_DUNG_API_DON="1"; npm.cmd --prefix web run build` → **Đạt** (`33 page(s) built`).
- `npm.cmd --prefix web test` → **Đạt 186/186** (`0 fail`, `0 skipped`).
- `node web/tests/e2e/mua-lp.mjs --slug=vi-dung-slim-vertical --sku=VD-SV` → **Đạt 29/29** (`375px`, `390px`, `1280px`: không tràn ngang, không lỗi console/HTTP, 2 cột máy tính đạt, đổi màu cập nhật ảnh, gửi đơn giả lập thành công).
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.

## Rủi ro / Lưu ý cho bước nghiệm thu

- Chiều cao thực tế ở `390px` của `/mua/vi-dung-slim-vertical` hiện là `4.810px` (rút ~1.750px so với `6.560px`, hơi cao hơn mốc tham khảo `~4.500px` khoảng `310px` do giữ nguyên chân trang `LandingLayout.astro`, khối video + 4 vòng tròn và đủ 6 thẻ mua kèm/FAQ; không cắt nội dung hay giảm cỡ chạm dưới `44px`).
- Cần Claude chạy trọn bộ kịch bản nghiệm thu: `mua-lp.mjs` cho cả 3 landing (`vi-da-nguyen-mieng`, `vi-ngang-slim-bifold`, `vi-dung-slim-vertical`), `ma-giam-gia.mjs`, `bien-the-mau.mjs` và kiểm ảnh thực tế `390/1280/1440px`.
