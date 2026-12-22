# Bàn giao LL-M29 — Trang chủ tinh gọn

- **Ngày:** 22/12/2026
- **Nhánh:** `task/LL-M29`
- **Trạng thái:** Đã hoàn tất mã nguồn, build và unit test đạt 186/186; chưa chạy E2E (theo phiếu giao Claude nghiệm thu).

## Đã làm

1. **Thu nhỏ 2 cột chạy hai bên trên Desktop (`>= 1280px`):**
   - Giảm bề rộng 2 cột bên từ `218px / 228px` (1280px) và `260px / 280px` (1440px) xuống `200px / 204px` (1280px) và `214px / 220px` (1440px), đồng bộ lại vị trí cụm nút nổi Zalo/Gọi và nút "Thu gọn 2 cột bên".
   - Thu gọn ảnh, đệm thẻ và giữ cỡ chữ tối thiểu `11px` dễ đọc trên `LookbookCotTrai.astro` và `DonThucTeCotPhai.astro`. Giữ nguyên cơ chế cuộn liên tục, dừng khi rê chuột/focus, `prefers-reduced-motion` và nút thu gọn 2 cột.
2. **Bỏ dải chữ chạy dưới Hero:**
   - Gỡ `<CamKet />` khỏi `web/src/pages/index.astro`.
3. **Đầu trang chỉ còn 1 dải thông báo đứng yên:**
   - Bỏ dòng `thongBaoVe1` ("Uy tín và chất lượng…") và dấu ngăn cách trong `Header.astro`, chỉ giữ duy nhất `thongBaoVe2` ("Miễn phí giao hàng CPN Toàn Quốc") đứng yên cho cả điện thoại và máy tính.
4. **Dải "khách vừa đặt" (`LookbookDiDong viTri="ticker"`) chỉ hiện trên điện thoại:**
   - Đổi lớp ẩn từ `xl:hidden` sang `md:hidden` để không hiện ở màn hình máy tính/máy tính bảng.
5. **Tinh gọn Hero:**
   - Đưa khối ảnh ví nổi bật lên trước khối chữ trên điện thoại (`order-1 md:order-2` và `order-2 md:order-1`) để màn đầu điện thoại thấy ngay ví + giá + nút đặt hàng.
   - Rút đoạn giới thiệu còn 1 câu: *"Ví và túi da bò thật, chế tác thủ công, phom gọn và đường may tinh giản."* (giữ `data-sua-chu="moTaHero"`, không sửa `giao-dien.json`).
   - Bỏ 3 ô `01 · Chất liệu / 02 · Bảo hành / 03 · Giao nhận` (bỏ kèm `data-ll-id="home.hero.giao-nhan"`).
   - Giữ 2 nút "Xem bộ sưu tập →" và "Cam kết bảo hành".
6. **Lookbook trên điện thoại chỉ 1 lần:**
   - Giữ hàng ảnh tròn `viTri="story-bar"` đầu trang, bỏ dải "Cận cảnh trên tay" (`viTri="carousel"`) khỏi trang chủ.
7. **Mục Tuyên ngôn & cam kết (`#bao-hanh-tron-doi`):**
   - Giữ câu tuyên ngôn, 3 dòng cam kết và nút "Xem chi tiết bảo hành →"; bỏ nút "Hỗ trợ qua Zalo · …".
8. **Thẻ sản phẩm (`TheSanPham.astro`) và thẻ ví nổi bật ở Hero:**
   - Tên hiển thị lấy phần trước dấu `" - "` đầu tiên của tên trong CSV, hiển thị tối đa 2 dòng không cắt `"..."`; tên đầy đủ giữ trong `title`, `alt` và JSON-LD. Không sửa `products.csv`.
   - Giá rút gọn còn 2 phần: giá ưu đãi nổi bật + giá gốc gạch ngang nhỏ (`<del>`); bỏ nhãn `NhanUuDaiCuoiNam` đè lên ảnh và bỏ chữ "Giá niêm yết". Nút CTA ngắn gọn: "Đặt hàng" (`min-h-11`, tĩnh, không chạy hiệu ứng nhấp nháy).
9. **Giữ nguyên mục "Địa chỉ kho hàng và trưng bày"** và không chạm `web/src/data/giao-dien.json`, `HANDOVER.md`, `/mua/*`, `FormDatHangLP.astro`.

## Tệp đã sửa

- `web/src/styles/global.css`
- `web/src/components/LookbookCotTrai.astro`
- `web/src/components/DonThucTeCotPhai.astro`
- `web/src/components/Header.astro`
- `web/src/components/LookbookDiDong.astro`
- `web/src/components/TheSanPham.astro`
- `web/src/pages/index.astro`
- `web/tests/don-thuc-te-va-bo-cuc-3cot.test.mts` *(cập nhật kiểm tra `data-mobile-carousel` đã bị bỏ khỏi trang chủ)*
- `web/tests/nang-cap-luxury.test.mts` *(cập nhật kiểm tra giá 2 phần + nút "Đặt hàng", bỏ nhãn đè ảnh `data-nhan-uu-dai-cuoi-nam`, bỏ `CamKet` và `thongBaoVe1`)*
- `web/tests/giao-dien.test.mts` *(bỏ qua `id::home.hero.giao-nhan` do phần tử 3 ô Hero đã bị gỡ theo TASK nhưng không được sửa `giao-dien.json`)*
- `docs/ban-giao/LL-M29.md`

## Lệnh đã chạy và kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd run build` → **Đạt** (`33 page(s) built in 3.18s`).
- `Set-Location web; npm.cmd test` → **Đạt 186/186** (`0 fail`, `0 skipped`).
- `git checkout -- web/src/data/anh-sp-kich-thuoc.json` → Hoàn nguyên tệp phát sinh khi build.
- `git diff --check` → Đạt.
- Không chạy E2E và dev server theo yêu cầu phiếu.

## Rủi ro / Lưu ý cho bước nghiệm thu

- `web/src/data/giao-dien.json` vẫn còn khóa cũ `id::home.hero.giao-nhan` và `noiDung.moTaHero` / `noiDung.thongBaoVe1` (không được sửa theo ràng buộc). Do đó nếu chủ shop mở trình chỉnh trực quan cũ và bấm sửa lại `moTaHero`, giá trị mới lưu vào `giao-dien.json` sẽ áp đè câu 1 dòng qua `data-sua-chu="moTaHero"`; hiện tại `vanBanTuyChinh` không ghi đè nên trang hiển thị đúng 1 câu mới.
- Thay đổi trong `TheSanPham.astro` áp dụng chung cho trang danh mục, tìm kiếm và quà tặng (đúng như phiếu đã chấp thuận).
- Cần Claude chạy bộ E2E (`giao-dien`, `san-pham-di-dong`, `gioi-thieu-sp`) và kiểm ảnh thực tế 390/1280/1440px để xác nhận màn đầu điện thoại thấy ví + giá + nút đặt và không tràn ngang.
