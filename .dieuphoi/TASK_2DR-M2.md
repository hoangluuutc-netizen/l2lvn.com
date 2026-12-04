# TASK — 2DR-M2 · Giao diện web 2Dragon theo Mẫu C (Antigravity)

- **Dự án:** 2Dragon Leather — `D:\AI\Web-face page\2dragon` (web ở `web/`)
- **Mục tiêu:** toàn bộ giao diện website theo **Mẫu C · Rồng & Trăng** (`docs/mau-giao-dien/mau-c-rong-trang.html` + ảnh `docs/mau-giao-dien/anh/`), sang trọng – tinh tế – độc lạ, đúng 390px và 1280px. Logic (giỏ, đặt hàng, form) đã có từ 2DR-M1 — chỉ làm giao diện, **không đổi logic/hàm**.
- **Agent phụ trách:** Antigravity
- **Loại việc:** UI
- **Điểm:** agy 9/10 · codex 4/10 — **Lý do chọn:** dựng giao diện theo mẫu + kiểm bằng ảnh chụp là sở trường Antigravity.
- **Nhánh Git:** `task/2DR-M2` (cắt từ `main` sau khi 2DR-M1 được gộp)
- **Trạng thái:** Đang làm — nhánh task/2DR-M2 tạo từ main (sau 2DR-M1, commit 6bf7740+), 03/12/2026

## Phạm vi
- **Được phép đọc:** toàn bộ dự án (trừ vùng cấm trong `AGENTS.md`).
- **Được phép sửa:** `web/src/components/**`, `web/src/layouts/Base.astro`, `web/src/pages/**/*.astro` (chỉ phần hiển thị/HTML/CSS lớp Tailwind), `web/src/styles/global.css`, `web/tools/og.html`, `web/public/og-mac-dinh.png` (xuất lại), `HANDOVER.md`. Trang mới: `web/src/pages/qua-tang.astro`, `huong-dan-size.astro`, `bao-quan-do-da.astro`.
- **Không được chạm:** `web/src/scripts/**`, `web/src/lib/**` (chỉ đọc; cần thêm chữ thì ghi đề xuất vào HANDOVER), `web/functions/**`, `web/lib-server/**`, `products/**`, `logo/**` (dùng ảnh trong `public/` hoặc `logo/xuat/`, không vẽ lại logo), `docs/apps-script/**`, `package.json`, `.env*`.
- **Ngoài phạm vi:** đổi dữ liệu/giá, thêm thư viện, push/deploy.

## Việc cần làm (kế hoạch đã duyệt)
1. **Chung:** `Header` (nền than `#1C1410`, logo `public/logo-160.webp` + chữ "2Dragon / LEATHER", menu: 7 danh mục gom gọn + Quà tặng · Khắc tên · Doanh nghiệp; ô tìm kiếm luôn hiện trên điện thoại; giỏ có số), thanh trên cùng "Miễn phí giao hàng toàn quốc · Hỏa tốc nội thành Hà Nội", `Footer` (người bán — nếu `SHOP.nguoiBan` null hiện "Đang cập nhật"; cửa hàng, giờ, chính sách), `NutNoi` (Zalo · Gọi · Messenger nếu có), `CamKet` → **dải chữ chạy** (`.chu-chay`, tắt khi reduced-motion), `TheSanPham` (thẻ trắng trên nền kem, chấm màu, `nhanSize`, nhãn "✦ Có thể khắc tên", giá xanh ngọc, giá gốc gạch chỉ khi có, "Tạm hết hàng").
2. **Trang chủ:** đúng bố cục Mẫu C — hero lệch (vân da + đường khâu, câu "Hai rồng. / Một chữ tín.", 2 nút), mảng xanh ngọc + vầng trăng + biểu tượng rồng; chữ chạy; "Tủ đồ da" 7 danh mục (thẻ lệch vân da/xanh/than, có viền đường khâu); "Món được rồng giữ" (sản phẩm nổi bật); **ô thử khắc tên** gõ là thấy (link tới `/ca-nhan-hoa`); Quà tặng + Doanh nghiệp; ghé cửa hàng Hà Nội.
3. **Danh mục / tìm kiếm / sản phẩm / giỏ / đặt hàng / cảm ơn / tra cứu đơn:** làm lại hiển thị theo Mẫu C (giữ nguyên `data-*` và id mà scripts dùng). Trang sản phẩm: gallery hoặc hình minh họa, chọn màu/size dạng chip vuông, khối giao hàng (miễn phí · hỏa tốc HN · kiểm tra khi nhận), tab Mô tả · Thông số · Giao hàng & Bảo hành, nút "Khắc tên cho món này".
4. **Cá nhân hóa `/ca-nhan-hoa`, Doanh nghiệp `/doanh-nghiep`:** trình bày đẹp (3 bước, xem trước chữ khắc trên nền vân da), giữ form + hàm của 2DR-M1.
5. **Trang mới:** `/qua-tang` (bộ sưu tập quà: Quà cho anh · cho chị · tri ân · sinh nhật — lọc từ sản phẩm có sẵn, hộp quà + thiệp), `/huong-dan-size` (khung bảng size giày/dép + cách đo thắt lưng; **số đo ghi "Đang cập nhật"**, không tự đặt số), `/bao-quan-do-da` (vệ sinh, bảo quản, dưỡng da — không hứa công dụng; nói rõ da thật đổi màu theo thời gian là tự nhiên). Thêm link vào menu/footer.
6. **Giới thiệu / Liên hệ / Chính sách / 404:** viết lại theo giọng 2Dragon (anh/chị · 2Dragon kính chào quý khách), có bản đồ Google Maps (link tìm kiếm địa chỉ), giờ làm việc.
7. **Ảnh chia sẻ** `og-mac-dinh.png` 1200×630 theo Mẫu C (biểu tượng rồng + "2Dragon Leather · Đồ Da Chất Thật").

## Tiêu chí nghiệm thu
- [ ] `cd web && npm run build` không lỗi; `npm test` đạt.
- [ ] Ảnh chụp 390px và 1280px các trang: chủ, danh mục, sản phẩm (ví + giày), giỏ, đặt hàng, cảm ơn, ca-nhan-hoa, doanh-nghiep, qua-tang, huong-dan-size → lưu `docs/kiem-thu/<ngày>/2DR-M2/` — không tràn ngang, nút ≥ 44px, chữ tiếng Việt đúng font.
- [ ] Không có chữ cấm ("100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất") và không có "TomcaShop", "bé", "bố mẹ", "Cá Baby".
- [ ] Commit trên `task/2DR-M2`, không push; `HANDOVER.md` cập nhật.

## Kịch bản nghiệm thu
Mở trang chủ 390px → so với ảnh `docs/mau-giao-dien/anh/mau-c-rong-trang-390.png` (cùng tinh thần, không cần giống từng pixel) → bấm danh mục Giày → sản phẩm → chọn size → thêm giỏ → đặt hàng (hỏa tốc + hộp quà) → cảm ơn; gõ tên ở ô thử khắc tên trang chủ thấy chữ đổi.

## Quyền
- Commit trên nhánh task: **đã duyệt**. Push, merge, deploy, thêm gói: **không**.

## Vòng sửa
(trống)
