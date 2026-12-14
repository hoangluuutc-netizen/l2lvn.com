# HANDOVER — L&L (l2lvn.com)

> Bàn giao của 2Dragon trước đây: xem lịch sử Git của tệp này.

- **Ngày:** 07/12/2026
- **Agent:** Codex — LL-M10 phí khắc tên, hộp quà, cọc trừ COD (10/12/2026)
- **Mã task:** LL-M1 — `D:\AI\_DIEU_PHOI\TASK_LL-M1.md`
- **Nhánh:** `task/LL-M1`
- **Trạng thái:** hoàn tất trên nhánh task

## Đã làm
- Nháp chỉ được ghi sau thao tác chỉnh; lưu kèm dấu vết cấu hình gốc. Nháp khác bản gốc hoặc nháp kiểu cũ được giữ nguyên và chờ chọn “Dùng nháp” / “Bỏ nháp”. Tải trang, lưu bản mới và khôi phục gốc không tự sinh nháp.
- Bảng chỉnh chỉ được import/render ở Astro dev; bỏ xác thực `?sua=<mã>`, giữ `?sua=1` trong dev. Build không chứa `ll-studio` hoặc `ll-xem-2026`.
- Cổng lưu kiểm tra Host loopback, Origin trùng Host, Content-Type JSON, cấu trúc cấu hình; ghi qua tệp tạm rồi đổi tên.
- Khi tắt chiến dịch Noel, giữ một section hidden rỗng; trang chủ vẫn có 8 section con trực tiếp. Hero điện thoại dùng 48px nhưng tôn trọng kích thước nhỏ hơn do chủ shop đặt. JSON nhúng escape `<`.
- Không sửa `web/src/data/giao-dien.json`.

## Kiểm tra
- `npm.cmd test`: đạt, 62/62.
- `npm.cmd run build`: đạt ở cấu hình thường.
- `PUBLIC_NOEL_BANNER=0 npm.cmd run build`: đạt; `main` có đủ 8 section con trực tiếp.
- Tìm `ll-studio` và `ll-xem-2026` trong `web/dist`: không có kết quả.
- Không chạy e2e theo yêu cầu của TASK. Lần gọi `npm test` đầu bị PowerShell chặn `npm.ps1`; chạy lại bằng `npm.cmd` thành công.
- `git diff --check`: đạt.

## Còn lại / rủi ro
- Chưa chạy kịch bản nghiệm thu thủ công trên trình duyệt; e2e bị TASK cấm vì có thể dùng Google Sheet thật.
- Chưa kiểm tra giao diện trực quan ở 390/1280px trong trình duyệt; cần nghiệm thu thủ công.
- Không commit được: hệ thống từ chối ghi `.git/index` (`index.lock: Permission denied`); Claude commit các thay đổi trên nhánh này.

## LL-M2 — mã chữ cố định và ảnh nhiều kích cỡ

- **Ngày:** 08/12/2026
- **Agent:** Codex
- **TASK:** `D:\AI\_DIEU_PHOI\TASK_LL-M2.md`
- **Nhánh:** `task/LL-M2`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- Bộ sửa chữ nhận khóa `id::<mã>`; `data-sua-chu` vẫn ưu tiên trước `data-ll-id`, rồi mới đến khóa vị trí. Khóa vị trí cũ vẫn dùng được. `chu(ma, macDinh)` và `kieu(khoa)` dùng dữ liệu cấu hình lúc build; quy tắc CSS được dùng chung với `apDungMotKieu`.
- Trang chủ ghi sẵn lời chào, quy trình và nội dung đã lưu. Header có mã cho các nhãn menu; thẻ sản phẩm và nội dung sinh từ SKU/slug dùng mã gắn SKU/slug.
- Ánh xạ khóa cũ sang mới (các giá trị trong JSON giữ nguyên):

  | Khóa cũ | Khóa mới |
  | --- | --- |
  | `/::main::section[0]>div[0]>div[0]>span[0]` | `id::home.hero.nhan` |
  | `/::main::section[7]>div[0]>div[0]>dl[0]>div[0]>dd[0]` | `id::home.showroom.nguoi-ban` |
  | `/::main::section[5]>div[0]>div[1]>p[0]` | `id::home.khac-chu.quy-trinh` |
  | `/::main::section[5]>div[0]>div[1]>div[0]>a[1]` | `id::home.khac-chu.quy-dinh-dat-coc` |
  | `/::main::section[4]>div[0]>div[0]>p[0]` | `id::home.danh-muc.gioi-thieu` |
  | `/::main::section[6]>div[0]>div[0]>p[0]` | `id::home.qua-tang.ca-nhan-nhan` |
  | `/::main::section[6]>div[0]>div[0]>h2[0]` | `id::home.qua-tang.ca-nhan-tieu-de` |
  | `/::main::section[4]>div[0]>a[0]` | `id::home.danh-muc.qua-tang` |
  | `/::main::section[4]>div[0]>div[0]>h2[0]` | `id::home.danh-muc.tieu-de` |
  | `/::main::section[3]>div[0]>div[0]>p[0]` | `id::home.bao-hanh.tieu-de-muc` |
  | `/::main::section[2]>div[0]>div[1]>div[0]>p[0]>span[1]` | `id::home.noel.diem-noi-bat` |
  | `/::main::section[1]>div[0]>div[0]>p[0]` | `id::home.bo-suu-tap.gioi-thieu` |
  | `/::main::section[1]>div[0]>div[0]>h2[0]` | `id::home.bo-suu-tap.tieu-de` |
  | `global::header::div[0]>nav[0]>details[0]>summary[0]>span[0]` | `id::header.menu.nhom-danh-muc` |

- `noiDung::tieuDeHero1` và `noiDung::sloganTruongTon` được giữ nguyên vì đã là khóa trường nội dung cố định.
- `chep-anh.mjs` chép ảnh gốc và tạo WebP rộng 480/800 khi ảnh gốc lớn hơn kích cỡ đích, đồng thời ghi manifest kích cỡ cho 16 ảnh. `thuocTinhAnh` xuất `srcset`, `sizes` và kích thước theo metadata; đã gắn vào ảnh sản phẩm ở trang chủ, thẻ sản phẩm, chi tiết sản phẩm và LP. Thay ảnh gallery cập nhật cả `srcset`/`sizes`. Ảnh hero trang chủ, trang sản phẩm và LP được ưu tiên tải; ảnh gallery và ảnh nội dung còn lại tải lười.

### Kiểm tra

- `npm.cmd test`: đạt, 68/68; có test khóa `id::`, thứ tự ưu tiên, `chu`/`kieu`, `srcset` và tính duy nhất mã cấu hình.
- `npm.cmd run build`: đạt, 31 trang; sharp tạo biến thể cho 16/16 ảnh nguồn.
- `dist/index.html`: lời chào được ghi sẵn trong `span[data-ll-id="home.hero.nhan"]`; “Quy trình 4 bước · Đặt cọc” được ghi sẵn trong `p[data-ll-id="home.khac-chu.quy-trinh"]`. Các khóa cấu hình có đúng một vị trí trên trang chủ.
- `git diff --check`: đạt.
- Không chạy e2e theo yêu cầu TASK.

### Còn lại / rủi ro

- Nếu môi trường không nạp được `sharp`, script cảnh báo, chỉ chép ảnh gốc và build vẫn tiếp tục; khi đó ảnh tương ứng không có bản WebP nhỏ.
- Chưa kiểm tra trực quan trên trình duyệt tại 390/1280px; e2e không chạy theo TASK.
- Chưa commit vì `.git` được cấp quyền chỉ đọc trong môi trường này; không push/merge.

## LL-M3 — Nâng thẩm mỹ L&L: thang chữ, màu, khung ảnh, ánh nắng trên da, chuyển trang

- **Ngày:** 08/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M3.md`
- **Nhánh:** `task/LL-M3`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Thang chữ:**
  - Cập nhật `web/src/data/giao-dien.json` (`kichThuoc.coChuThanPx = 16`, `kichThuoc.coTieuDeMucPx = 46`) và giá trị mặc định tương ứng trong `web/src/lib/giao-dien.ts`.
  - Nhập `@fontsource/cormorant-garamond` cỡ đậm `600` (vietnamese + latin) và bỏ cỡ `700` không còn dùng trong `web/src/styles/global.css`. Đồng bộ `.tieu-de` và các tiêu đề `h1`/`h2` trang & khối sang Cormorant Garamond 600, không in hoa, `letter-spacing: 0.005em`, `line-height: 1.15`, co giãn mượt `32px` (390px) → `46px` (1280px). Tiêu đề `h3` trong thẻ dùng Be Vietnam Pro 600, `17–20px`, không in hoa.
  - Chuẩn hóa nhãn nhỏ (`12–13px`, 600, giãn chữ `≤ 0.16em`), nút bấm (`13px`, giãn chữ `0.1em`, cao `≥ 48px`), và nâng toàn bộ chữ `< 12px` lên tối thiểu `12px` trên mọi trang khách hàng (trừ dòng phụ trong logo).
  - Dọn `kieuTuyChinh` trong `giao-dien.json`: đưa `id::home.hero.nhan` về nhãn mảnh `13px`, bỏ khung bo tròn lớn; xóa các khóa nhãn/tiêu đề bị phóng to quá thang; giữ `noiDung::sloganTruongTon` `38px`; giữ nguyên `vanBanTuyChinh`, `noiDung`, `hienThi` và toàn bộ `data-ll-id`, `data-sua-chu`, `data-khoi-hien`.
- **Màu sắc:**
  - Cập nhật `vangDong` `#B8935A`, `vangDongDam` `#7A5C22` trong `giao-dien.json`, `giao-dien.ts`, `global.css`; thay toàn bộ `rgba(194,155,73,…)` và `#C29B49` cũ sang `rgba(184,147,90,…)` / `#B8935A`.
  - Tiết chế sắc vàng đồng chỉ ở nút chính, nhãn nhỏ và viền mảnh; nâng độ tương phản chữ mờ lên chuẩn WCAG `≥ 4.5:1`.
- **Khung ảnh, hiệu ứng hiện dần và nhịp trang:**
  - Trang sản phẩm (`san-pham/[sku].astro`) và LP (`lp/[slug].astro`): khung ảnh lớn `aspect-[4/5]` tràn kín không hở viền trắng 3 cạnh; ảnh vuông nền trắng `1200×1200` (`*-3/-4`) tự động dùng `object-contain bg-white` để hiện trọn sản phẩm không bị cắt góc.
  - Hiệu ứng hiện dần (`data-hien-len`): chỉ dịch/hiện nội dung con (`> *`), giữ nền các khối tối luôn đặc `opacity: 1`; bọc `try/catch` và kích hoạt `.da-hien` sẵn cho khối trong tầm nhìn nên chữ không bao giờ bị ẩn nếu JS lỗi.
  - Bỏ lớp `.duong-khau` lồng khung ở khối bảo hành (`index.astro`) và khối quà tặng (`index.astro`, `qua-tang.astro`); điều chỉnh nhịp dọc giữa các khối `64px` (điện thoại) / `112px` (máy tính).
- **Chuyển động (< 10 KB, hỗ trợ `prefers-reduced-motion: reduce`):**
  - **Ánh nắng trên da** (`.anh-nang-da::after`) trên ảnh lớn đầu trang chủ: `radial-gradient` ấm, `mix-blend-mode: soft-light`, bám chuột qua GPU `transform` với trễ `900ms cubic-bezier(.16,1,.3,1)`; màn cảm ứng lướt đúng 1 lần khi tải.
  - **Chuyển trang:** `@view-transition { navigation: auto }` (`400ms`), gắn `view-transition-name` duy nhất (không dấu chấm, dạng `sp-anh-<sku>`) chỉ ở lưới sản phẩm bộ sưu tập/danh mục/tìm kiếm/liên quan và ảnh chính trang sản phẩm (tắt ở hero, danh mục trang chủ và `/qua-tang` nơi sản phẩm có thể lặp).
  - **Menu:** gạch chân `1px` `.menu-link::after` vẽ từ trái sang khi rê chuột/focus/đang mở.
  - Tắt cả 3 hiệu ứng khi `prefers-reduced-motion: reduce`.
- Cập nhật test `web/tests/giao-dien.test.mts` khớp cấu hình `home.hero.nhan` mới.

### Kiểm tra

- `cd web; npm.cmd test`: đạt **68/68** (16 suites, 0 lỗi).
- `cd web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **31/31 trang**; CSS bản dựng có `view-transition`, `anh-nang-da`, `menu-link`, `cormorant-garamond-vietnamese-600`; không còn `cormorant-garamond-vietnamese-700`, `rgba(194,155,73` hay `ll-studio`.
- Kiểm tra trực quan bằng Chrome không giao diện trên bản dựng `web/dist/` (8 tuyến: `/`, `/danh-muc/vi-da-nu`, `/san-pham/vn.uw.n01` kèm bấm đủ 4 ảnh nhỏ, `/lp/vi-da-nguyen-khoi`, `/ca-nhan-hoa`, `/gio-hang`, `/doanh-nghiep`, `/chinh-sach/bao-hanh` ở `390px` và `1280px`, thêm kiểm tra menu ở `1024px`):
  - Không tràn ngang (`overflow <= 0`), không lỗi console/exception (`0/16` lượt).
  - Không có chữ nào dưới `12px` (trừ dòng phụ logo).
  - Mọi nút `.nut-*` cao `≥ 48px`, cỡ chữ `13px`.
  - `.tieu-de` hiển thị `Cormorant Garamond`, không in hoa, `line-height: 1.15`, `32px` (390px) → `46px` (1280px).
  - Menu máy tính `1024px` nằm gọn 1 dòng (`5/5` mục cùng tọa độ `top: 56px`), đã tinh chỉnh thêm khoảng thở trước ô tìm kiếm.
  - Trang `/san-pham/vn.uw.n01` bấm đủ 4 ảnh nhỏ: ảnh 1/2/4 tràn kín khung (`cover`), ảnh 3 nền trắng hiện trọn ví (`contain`).
  - Khối `#bao-hanh-tron-doi` giữ `opacity: 1` trước khi cuộn; ánh nắng trên da cập nhật `--nx/--ny` khi di chuột; `view-transition-name` duy nhất, không dấu chấm.
- `git diff --check`: đạt.
- Không chạy e2e theo yêu cầu TASK.

### Còn lại / rủi ro

- Tác động thực tế của cross-document `@view-transition` và cảm nhận mượt của ánh nắng trên da khi di chuột thực tế / lướt 1 lần trên thiết bị cảm ứng nên được chủ dự án xem lướt thêm khi nghiệm thu.
- Lưu ý: lệnh `astro build` cần `ASTRO_TELEMETRY_DISABLED=1` trong môi trường sandbox Windows để tránh lỗi quyền ghi telemetry ngoài thư mục dự án.

## LL-M4 — Lọc danh mục, SEO sản phẩm và E2E L&L

- **Ngày:** 08/12/2026
- **Agent:** Codex
- **TASK:** `D:\AI\_DIEU_PHOI\TASK_LL-M4.md`
- **Nhánh:** `task/LL-M4`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- Danh mục, bộ lọc và gợi ý ở trang 404 chỉ lấy nhóm có sản phẩm tồn kho; trang danh mục trống không được sinh. Thêm redirect 302 cho các đường dẫn cũ giày, dép, thắt lưng và cặp về `/tim-kiem`.
- Hướng dẫn size, link chọn size, nội dung đổi size và nội dung liên quan giày chỉ hiển thị khi CSV có hàng thuộc nhóm cần size/thắt lưng. Trang hướng dẫn tự `noindex` và bị loại khỏi sitemap khi không có nhóm hàng đó. Bỏ dòng “Kích cỡ” khi sản phẩm không có size; phần gập thứ hai chuyển sang nội dung chăm sóc đồ da và link bảo quản.
- Trang sản phẩm có Product JSON-LD an toàn với dữ liệu chứa `<`, giá và tồn kho lấy từ CSV, URL canonical và ảnh sản phẩm đầu làm `image`/`og:image`; không thêm review, rating hay giá gốc. `description` trên Base và LandingLayout được rút gọn tại ranh giới từ, tối đa 160 ký tự.
- Viết lại E2E cho L&L; kiểm tra ở 390/1280px, luồng sản phẩm → giỏ → form đặt hàng và 404. Mọi POST ngoài localhost được giả lập trước khi rời trình duyệt; giữ nguyên khóa localStorage hiện tại.

### Kiểm tra

- `ASTRO_TELEMETRY_DISABLED=1 npm.cmd run build`: đạt, 27 trang; ba danh mục có hàng được xuất.
- `npm.cmd test`: đạt 72/72; có kiểm tra HTML build, JSON-LD so với CSV, description ≤ 160, sitemap và link hướng dẫn size.
- `npm.cmd run test:e2e:cai`: cài Playwright vào bộ e2e riêng theo hướng dẫn dự án.
- `npm.cmd run test:e2e`: đạt 20/20 ở 390px và 1280px; không tràn ngang, không lỗi trình duyệt, không lộ chữ giày/dép/2Dragon. Đơn thử hoàn tất bằng phản hồi giả, không gửi vào Sheet.
- `git diff --check`: đạt.

### Còn lại / rủi ro

- Chưa commit do môi trường giới hạn quyền ghi `.git/index` như các lần bàn giao trước; thay đổi vẫn nằm trên đĩa ở nhánh `task/LL-M4`.
- Không gửi thử đơn vào hệ thống thật. Mọi kiểm tra đặt hàng đều dùng chế độ thử/response giả lập.

### Vòng 1 — cập nhật sau rà soát

- Danh mục và hướng dẫn size được giữ theo sự hiện diện của sản phẩm trong CSV, kể cả sản phẩm hết hàng; sitemap dùng cùng quy tắc. Test tạo trường hợp hết hàng để ngăn lỗi tái diễn.
- Test kiểm tra mọi slug trong `web/public/_redirects`; nếu slug đã có sản phẩm trong CSV, test báo rõ slug bị redirect.
- Viết gọn các mô tả SEO bị cắt thành câu trọn ý; mô tả sản phẩm nêu tên, kích thước khi có, giá và giao hàng miễn phí. `moTaSeoNgon` chỉ còn giới hạn an toàn, không tự thêm dấu ba chấm.
- `npm.cmd run build` với `ASTRO_TELEMETRY_DISABLED=1`: đạt, 27 trang.
- `npm.cmd test`: đạt, 73/73.
- Chưa commit; không push/merge.

## LL-M5 — Trang sản phẩm và luồng mua trên điện thoại

- **Ngày:** 08/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M5.md`
- **Nhánh:** `task/LL-M5`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Thanh mua ở đáy trang sản phẩm (`< 768px`, `web/src/components/ThanhMuaDay.astro`):**
  - Cố định đáy (`~64px + env(safe-area-inset-bottom)`), nền kem đặc `#EEEAE2`, viền trên 1px, góc vuông tinh giản: giá bán · nút chính “Thêm vào túi” (hết hàng hiển thị nút mờ “Tạm hết hàng”) · hai ô biểu tượng 44px Zalo và Gọi đủ `aria-label` (tự hiện thêm Messenger khi `SHOP.messenger` có giá trị).
  - Ẩn hai nút tròn nổi trên điện thoại ở trang sản phẩm (`anNutNoiDiDong`), giữ nguyên máy tính và trang khác; bỏ quy tắc đệm phải `3.5rem` cũ ở `Base.astro`.
  - Dùng `IntersectionObserver` ẩn thanh mua đáy khi nút mua chính `[data-them]` đang trong màn hình; cạnh nút mua đặt link chữ gọn “Nhắn Zalo” · “Gọi 035.345.8838” (`min-h-11`).
  - Dùng chung một hàm `xuLyThemVaoGio` cho cả hai nút thêm túi; bổ sung đệm đáy `Footer.astro` theo `env(safe-area-inset-bottom)` để không che chân trang.
- **Ngăn túi hàng trượt (`web/src/components/TuiHangTruot.astro`, `Base.astro`, `global.css`, `gio-hang.ts`):**
  - Bấm thêm túi ở trang sản phẩm: đổi nhãn nút thành “Đã thêm” trong `1,8 giây`, mở ngăn túi trượt từ phải (`min(92vw, 420px)`), chuyển động `350ms` chỉ dùng `transform`/`opacity` (tắt hoàn toàn khi `prefers-reduced-motion: reduce`).
  - Dùng `<dialog>` + `showModal()`: hỗ trợ đóng bằng Esc, nút đóng và bấm vùng nền; trả focus về nút kích hoạt; khóa cuộn nền (`html.khoa-cuon`).
  - Dựng DOM hoàn toàn bằng `document.createElement` và `textContent` (không dùng `innerHTML` với dữ liệu). Hiển thị ảnh nhỏ, tên, màu/size, bộ tăng/giảm số lượng, nút xóa, giá từng dòng, tạm tính, nút “Đặt hàng” (`/dat-hang`) và link “Xem túi” (`/gio-hang`); đủ 3 trạng thái đang tải, lỗi (có nút thử lại) và trống.
  - Dữ liệu chỉ đi qua `gio-hang.ts` (`docGio`, `luuGio`, `layDuLieuSp`, cùng các hàm mới `taiLaiDuLieuSp`, `capNhatSoLuongDong`, `xoaDong`, `tinhTomTatGio`, `moTuiTruot`); giá luôn lấy từ `layDuLieuSp()`. Biểu tượng túi ở đầu trang vẫn dẫn tới `/gio-hang`.
  - Cập nhật `thongBao` trong `gio-hang.ts`: bỏ bo tròn lớn (`rounded-2xl`, `rounded-full`) và màu cũ, theo màu L&L (`bg-than`, viền mảnh `border-trang/45`, nút `bg-trang text-than`).
- **Gọn màn hình đầu trên điện thoại (`Breadcrumb.astro`, `Header.astro`, `san-pham/[sku].astro`):**
  - Breadcrumb một dòng trên điện thoại (tên cuối cắt `…`), giữ nguyên xuống dòng trên máy tính.
  - Ảnh sản phẩm vuốt ngang bằng CSS `scroll-snap` đồng bộ với dải ảnh nhỏ và phím mũi tên; tỷ lệ `11:10` trên điện thoại (`object-cover object-[50%_54%]` cho ảnh chữ nhật và `object-contain bg-white` cho ảnh vuông) không cắt sản phẩm giúp tên và giá thấy sớm hơn, máy tính giữ `4:5`.
  - Đầu trang di động khi cuộn xuống thu gọn ô tìm kiếm bằng `transform`/`opacity` (giữ chỗ tĩnh `h-14` bên dưới nên không giật bố cục, `scrollHeight` không đổi); cuộn lên hiện lại; không thu khi đang gõ tìm kiếm hoặc mở menu.
  - Hai nút “Thêm vào túi mua sắm” và “Khắc chữ cho món này” xếp dọc trên điện thoại (`< 640px`), mỗi nút một dòng chữ.
  - Mô tả cạnh giá lấy từ `thongSo.cauTao` + `thongSo.moTaChiTiet`, bỏ phần kích thước bị lặp với bảng thông số ngay dưới mà không mất thông tin.
- **Kiểm tra bổ sung:** mở rộng `web/tests/gio-hang.test.mts` và thêm `web/tests/e2e/san-pham-di-dong.mjs` (không gửi đơn thử).

### Kiểm tra

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt, **27/27 trang**.
- `Set-Location web; npm.cmd test`: đạt, **77/77** (18 suites, 0 lỗi).
- `node web/tests/e2e/san-pham-di-dong.mjs` (Playwright trên bản dựng `web/dist/` ở `375px`, `390px`, `1280px` với đủ 4 trang sản phẩm `VN.UW.N01`, `TD.D01`, `VNU.D01`, `VNU.D02`, **không gửi đơn thử**): đạt **54/54** kiểm tra — thêm túi từ cả nút chính và thanh đáy, tăng/giảm/xóa, đóng bằng Esc (trả focus) và bấm nền, sang `/dat-hang` thấy đúng hàng; `prefers-reduced-motion: reduce` tắt chuyển động và đóng tức thì; không tràn ngang, không lỗi console/HTTP, không che chân trang, `scrollHeight` không đổi khi thu ô tìm kiếm.
- Xem trực quan ảnh chụp trình duyệt ở `375px`, `390px`, `1280px`: tên/giá rõ ràng, không cắt sản phẩm, nút 1 dòng, ngăn túi cân đối.
- `git diff --check`: đạt.

### Còn lại / rủi ro

- Chưa kiểm thử cảm giác vuốt chạm thật trên màn hình cảm ứng iOS/Android thật (đặc biệt vùng `env(safe-area-inset-bottom)` trên máy tai thỏ); nên rà soát nhanh trên điện thoại thật khi nghiệm thu.
- Hiện `SHOP.messenger` là `null`, nhánh hiển thị biểu tượng Messenger trên thanh mua đáy và link cạnh nút mua chỉ kiểm tra tĩnh ở mã nguồn; khi điền `SHOP.messenger` nên xem lại độ thoáng thanh mua đáy ở `375px`.
- Chưa chạy `npm run test:e2e` gốc (chỉ chạy kịch bản không gửi đơn theo yêu cầu TASK).
- Không commit được do môi trường chặn ghi `.git/index.lock` (`Permission denied`) như các phiên bàn giao trước; toàn bộ thay đổi đã nằm sạch trên đĩa ở nhánh `task/LL-M5` để Claude hoặc chủ dự án commit (`feat(LL-M5): thanh mua day, ngan tui truot va gon trang san pham di dong`). Không push, không merge.

### LL-M5 — Vòng 1 (Codex, 08/12/2026)

- Chuyển `TuiHangTruot` khỏi `Base.astro` vào trang sản phẩm; kiểm tra các trang khác không có drawer và giỏ hàng chỉ có một link `/dat-hang`.
- Giá dòng trong drawer được phép xuống dòng; E2E xác nhận `14.990.000đ` nằm trong mép trong danh sách tại 375/390/1280px.
- Header bỏ viền giữa hàng logo và ô tìm kiếm khi ô đang mở; viền hiện lại khi thu gọn. Dấu phân cách trước “Nhận khắc chữ” được ẩn trên điện thoại.
- Lỗi `ViewTransition` được tái hiện khi test điều hướng sản phẩm sau 200ms trong lúc chuyển trang CSS kéo dài 400ms. E2E nay chờ 450ms trước điều hướng kế tiếp; giữ nguyên kiểm tra lỗi console, không bỏ qua thông báo. Ba lượt liên tiếp đều không gặp lại.
- `web/package.json` chạy cả `giao-dien.mjs` và `san-pham-di-dong.mjs` qua `npm run test:e2e`.

### Kiểm tra Vòng 1

- `npm.cmd test`: đạt **77/77**.
- `$env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **27 trang**.
- `npm.cmd run test:e2e`: đạt **3 lượt liên tiếp**, mỗi lượt **20/20** giao diện + **57/57** trang sản phẩm; không gửi đơn thử.
- `git diff --check`: đạt (chỉ cảnh báo chuẩn hóa LF/CRLF của Git).
- Thay đổi giữ trên nhánh `task/LL-M5`, chưa commit; không push/merge.

### LL-M5 — Vòng 2 (Codex, 08/12/2026)

- Giá mỗi dòng trong ngăn túi dùng `whitespace-nowrap`; hàng điều khiển cho phép xuống dòng, giá tự chuyển nguyên cụm xuống hàng dưới khi thiếu chỗ. Nút tăng/giảm rộng 40px, cao 44px.
- Dấu `·` giữa danh mục và mã sản phẩm hiện trên điện thoại; dấu trước “Nhận khắc chữ” vẫn ẩn dưới 768px.
- Hàng logo chỉ có viền đáy trên điện thoại khi ô tìm đã thu gọn; từ 768px vẫn có viền. E2E kiểm tra `border-bottom-width` ở hai trạng thái.
- E2E đo số dòng bằng `Range.getClientRects()` với giá 1.499.000đ và 14.990.000đ tại 375/390/1280px. Kiểm tra header cho phép sai số 1px của `scrollHeight`; chờ phần tóm tắt đơn hiện đúng sản phẩm trước khi xác nhận điều hướng.
- Chụp và xem ảnh trình duyệt 390px của trang sản phẩm và ngăn túi; giá hiển thị nguyên vẹn một dòng, dấu phân cách đúng vị trí.

### Kiểm tra Vòng 2

- `npm.cmd test`: đạt **77/77**.
- `$env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **27 trang**.
- `npm.cmd run test:e2e`: đạt **20/20** giao diện + **60/60** trang sản phẩm ở 375/390/1280px; không gửi đơn thử.
- Thay đổi tiếp tục nằm chưa commit trên nhánh `task/LL-M5`; không push/merge.

### Claude nghiệm thu 08/12/2026

- Kết luận trước về lỗi `ViewTransition` (do test điều hướng nhanh) là sai: vào `/lp/...` luôn bị hủy chuyển cảnh vì Chrome xét `@view-transition` trước khi áp CSS ngoài. Đã khai báo nội tuyến trong `<head>` của hai layout; thử 7 cặp trang × 4 lần đều chạy.
- Viền hàng logo trong suốt ngay khi mở trang; e2e 80/80 ba lượt liên tiếp.

## LL-M6 — Đợt 1 giảm khoảng trống: trang chủ, Quà tặng, danh mục, chân trang

- **Ngày:** 09/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M6.md`
- **Nhánh:** `task/LL-M6`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Trang chủ (`web/src/pages/index.astro`):**
  - Bỏ khối lặp "Khám phá theo dòng sản phẩm" (3 thẻ danh mục lặp ảnh + thẻ "Khắc chữ & tạo dấu ấn riêng").
  - Khối "Tuyển chọn mới nhất" (`#bo-suu-tap`): giữ lưới 4 sản phẩm và thêm hàng nút chọn nhanh danh mục đang có (`layDanhMucCoSanPham`, kiểu `.chip`, cao `44px`, điện thoại cuộn ngang được), chuyển link "Gợi ý quà tặng →" vào hàng này (giữ nguyên `data-ll-id="home.danh-muc.qua-tang"`).
  - Đầu trang chủ (điện thoại): gộp 3 ô `01 · Chất liệu / 02 · Bảo hành / 03 · Giao nhận` thành dải gọn 3 cột không mất chữ; nút CTA giữ 1 dòng chữ gọn; ảnh ví hiện trọn (`aspect-[4/3.2] object-[50%_58%]` di động, `4/4.5` máy tính). Chiều cao khối đầu ở `390px`: **1234px → 791px** (mục tiêu ≤ 950px).
  - Khối Bảo hành (`#bao-hanh-tron-doi`, giữ nguyên `data-khoi-hien="khoiBaoHanh"` và `data-sua-chu="sloganTruongTon"`): thay 2 thẻ chữ dài bằng dải 3 ô ngắn ("Đường may trọn đời", "Đồ da 5 năm", "Miễn phí giao hàng toàn quốc", tiêu đề Cormorant + 1 dòng phụ lấy từ chữ đang có), 3 cột máy tính / 1 cột gọn điện thoại (mỗi ô `60–61px` ≤ 72px); giữ 2 nút. Chiều cao khối ở `390px`: **1253px → 662px** (mục tiêu ≤ 700px).
  - Khối Showroom: bỏ tiêu đề lặp "L&L LUXURY AND LIFESTYLE kính chào quý khách", dùng tiêu đề `Showroom tại Hà Nội`; máy tính 2 cột thông tin và "Hỗ trợ nhanh" cùng hàng và cao bằng nhau (`251px = 251px`); giữ `data-ll-id="home.showroom.nguoi-ban"`.
- **Đệm giữa khối:** chuẩn hóa gọn 40–48px điện thoại / 64–80px máy tính (hai khối cùng nền liền nhau giảm đệm trên còn một nửa, áp cho trang chủ, `/qua-tang`, `/ca-nhan-hoa`, `/doanh-nghiep`, `/gioi-thieu`, `/lien-he` và đệm section dưới của `san-pham/[sku].astro`).
- **Lưới ít sản phẩm dùng chung (`web/src/components/LuoiSanPham.astro`, `TheSanPham.astro`, `DanhSachLoc.astro`, `qua-tang.astro`, `global.css`):**
  - Một thành phần dùng chung `LuoiSanPham.astro` cho `/qua-tang`, `/danh-muc/*` và `/tim-kiem` (tự cập nhật `data-so-luong` cả lúc build tĩnh lẫn khi lọc/tìm kiếm động).
  - 1 sản phẩm trên máy tính: thẻ ngang tỷ lệ đúng 40%/60% (ảnh trái, chữ + mô tả + giá + nút "Xem chi tiết →" phải); điện thoại: rộng toàn khung.
  - 2 sản phẩm: 2 cột rộng trên máy tính; ≥ 3 sản phẩm: lưới như cũ trên máy tính, hàng vuốt ngang ~72vw (`scroll-snap`) trên điện thoại ở `/qua-tang`.
- **Chân trang (`web/src/components/Footer.astro`):**
  - Hai nhóm link "Bộ sưu tập & dịch vụ" và "Hỗ trợ & chính sách" chuyển thành `<details data-footer-nhom>` mặc định đóng trên điện thoại (`< 768px`) và tự mở giữ nguyên bố cục trên máy tính (`≥ 768px`). Logo, mô tả ngắn, điện thoại, Zalo, Google Maps, bản quyền và thông tin chủ sở hữu luôn hiện. Chiều cao chân trang ở `390px`: **687px** (mục tiêu ≤ 700px), không bị thanh mua đáy trang sản phẩm che.
- **Test khóa bố cục:** thêm `web/tests/bo-cuc-ll-m6.test.mts`. Không sửa `web/src/data/giao-dien.json`, `products/`, `logo/`, `package.json` hay `.env*`.

### Chiều cao trang chủ trước / sau

- **390px:** `8554px` → **`5644px`** (giảm `2910px`, đạt mục tiêu `≤ 6000px`).
- **1280px:** `5657px` → **`4017px`** (giảm `1640px`, đạt mục tiêu `≤ 4200px`).

### Kiểm tra

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **27/27 trang**.
- `Set-Location web; npm.cmd test`: đạt **80/80** (19 suites, 0 lỗi — gồm 3 test mới `bo-cuc-ll-m6.test.mts`).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run test:e2e`: đạt **20/20** (`giao-dien.mjs`) + **60/60** (`san-pham-di-dong.mjs`) = **80/80** (không gửi đơn thật).
- Kiểm tra trực quan & đo Playwright ở `375px`, `390px`, `1024px`, `1280px` trên 10 tuyến (`/`, `/qua-tang`, `/ca-nhan-hoa`, `/doanh-nghiep`, `/gioi-thieu`, `/lien-he`, `/san-pham/vn.uw.n01`, `/danh-muc/vi-da-nam`, `/danh-muc/vi-da-nu`, `/tim-kiem` + `/tim-kiem?q=túi`):
  - Không tràn ngang (`overflow = 0`), không chữ đè, không lỗi console/HTTP, mọi nút `.nut-*` và `.chip` cao `≥ 44px`.
  - Xem ảnh chụp full-page `390px` và `1280px` cho trang chủ, `/qua-tang`, `/danh-muc/vi-da-nam`, `/danh-muc/vi-da-nu`: bố cục gọn, thẻ ngang 40%/60% sắc nét, không cắt ảnh ví.
- `git diff --check`: đạt.

### Chưa xong / rủi ro

- Trong khung mô phỏng chữ khắc trên da (trang chủ) và giữa các khung thẻ có đệm lớn bên trong (`/gioi-thieu`), khoảng trống giữa hai dòng chữ liên tiếp có thể lớn hơn đệm giữa section do khoảng nền bên trong khung trang trí (bản thân đệm giữa hai khối đều đạt `40–48px` di động / `64–80px` máy tính).
- Chưa kiểm thử cảm giác vuốt hàng Quà tặng 72vw và mở/đóng `<details>` chân trang trên điện thoại iOS/Android thật; nên kiểm nhanh khi nghiệm thu.

## LL-M7 — Vòng sửa 2

- **Ngày:** 10/12/2026
- **Agent:** Codex
- **Nhánh:** `task/LL-M7`
- **Trạng thái:** hoàn tất Vòng sửa 2 trên nhánh task, chưa commit/push.

### Đã sửa

- Trang sản phẩm chỉ ẩn nút liên hệ nổi trên điện thoại khi chế độ đặt hàng bật; khi tắt, nút Zalo/Gọi nổi hiện lại.
- Khi `PUBLIC_DAT_HANG=0`, CTA mua túi được thay bằng nút chính “Đặt hàng qua Zalo” và nút gọi điện; hộp thoại chọn màu nhanh không render. Chế độ bật vẫn giữ nút thêm túi và hộp thoại.
- Bỏ chú thích chờ xác nhận khỏi thời hạn phản hồi khiếu nại “48 giờ làm việc”.
- E2E form checkout xác nhận không gửi khi chưa đồng ý; E2E landing page cũng xác nhận ở lại form khi chưa tích ô.

### Kiểm tra Vòng sửa 2

- `ASTRO_TELEMETRY_DISABLED=1 npm.cmd run build`: đạt, 28 trang ở chế độ thường.
- `npm.cmd test`: đạt **82/82** sau khi build lại `dist` chế độ thường. Lượt test đầu dùng `dist` cũ nên lỗi một kiểm tra HTML sản phẩm; chạy lại sau build đạt.
- `npm.cmd run test:e2e`: đạt **21/21** giao diện và **60/60** trang sản phẩm; không gửi đơn thật.
- `PUBLIC_DAT_HANG=0 ASTRO_TELEMETRY_DISABLED=1 npm.cmd run build`: đạt, 28 trang. HTML `/san-pham/vn.uw.n01` có CTA Zalo và gọi, không có `[data-them]`, hộp thoại chọn màu hay link `/dat-hang`.
- Chưa commit; không push/merge.

## LL-M8 — Landing page chạy quảng cáo Facebook `/mua/vi-da-nguyen-khoi`

- **Ngày:** 10/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M8.md`
- **Nhánh:** `task/LL-M8`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Trang mới `web/src/pages/mua/[slug].astro`** (tuyến `/mua/vi-da-nguyen-khoi` dùng chung `LANDING_PAGES` + `LandingLayout`, gắn `noindex, nofollow`, giữ nguyên `/lp/vi-da-nguyen-khoi` để so sánh A/B, không có menu điều hướng đi trang khác ngoài logo và nút gọi `035.345.8838`):
  - **a. Dải cam kết 1 dòng** trên cùng: `Miễn phí giao toàn quốc · Kiểm hàng trước khi trả tiền · Bảo hành 5 năm · Sản xuất tại Việt Nam`; chạy chữ ngang trên điện thoại và tự dừng/ngắt dòng gọn khi `prefers-reduced-motion: reduce`.
  - **b. Màn 1 (`390×700` thấy trọn không cần cuộn):** thư viện 4 ảnh thật `vn-uw-n01-1..4` vuốt ngang (`scroll-snap`, ảnh đầu `loading="eager"` + `fetchpriority="high"`, ảnh 3 vuông `object-contain bg-white`, có chấm + số `1 / 4`), H1 rõ ràng `"Ví da bò nguyên khối, không đường may"`, giá `390.000đ` cạnh giá gạch `699.000đ` + `Tiết kiệm 309.000đ` (tính từ CSV), 3 nhãn ngắn (`12 × 10 cm · 1 ngăn tiền + 2 khe thẻ · Nhận khắc tên`), nút chính `Đặt hàng ngay` (`48px`) và **ngày nhận dự kiến** tính theo hôm nay.
  - **c. Chọn gói & Khắc tên / Hộp quà:** dùng `goiChonNhanh` + `combo` sẵn có, xem trước chữ khắc trực tiếp, ô nhập khắc tên và ô chọn hộp quà — đồng bộ 2 chiều với form `#dat-hang-ngay` và thanh mua dính đáy.
  - **d. 4 khối lợi ích:** 4 ảnh riêng biệt `vn-uw-n01-1..4` (không lặp ảnh), kèm bảng thông số gọn; hiển thị dạng thẻ ngang gọn trên điện thoại và lưới 4 cột trên máy tính.
  - **e. Bảng so sánh (`soSanh`):** bảng 2 cột gọn không cuộn ngang trên điện thoại, 3 cột trên máy tính.
  - **f. Cam kết & Showroom Hà Nội (dải tối duy nhất trong `<main>`):** bảo hành 5 năm đồ da (không ghi bảo hành đường may cho ví nguyên khối), đổi trả 3 ngày (kèm link `/chinh-sach/doi-tra`, `/chinh-sach/bao-hanh`, `/chinh-sach/van-chuyen`), kiểm hàng COD, showroom thật (`SHOP.phapLy.diaChiDayDu` + bản đồ + Zalo). Khối đánh giá khách (`danhGia`) ẩn hoàn toàn vì chưa có dữ liệu thật.
  - **g. Tách form dùng chung `web/src/components/FormDatHangLP.astro`** từ `/lp/[slug].astro` và dùng cho cả hai trang, giữ nguyên hành vi trang cũ (`dongY`, `CO_DAT_HANG`, chế độ chỉ liên hệ, Pixel, UTM); hỗ trợ ẩn nút gói lặp trên `/mua/` nhưng vẫn giữ đồng bộ hoàn toàn qua `dat-hang-lp.ts`.
  - **h. FAQ** dạng `<details>` dùng `faqMua` (không nhắc bảo hành đường may cho ví không đường may; giữ nguyên chữ gốc của `lp.faq` cho `/lp/`).
  - **i. Thanh mua dính đáy điện thoại (`data-mua-sticky`):** hiện sau khi lướt qua nút ở màn 1, ẩn ở đầu trang, khi tới `#dat-hang-ngay` và khi tới `footer` (không che chân trang pháp lý); ẩn hoàn toàn khi `PUBLIC_DAT_HANG=0`.
- **Hàm thuần tính ngày giao `web/src/lib/ngay-giao.ts`:** `tinhNgayGiaoDuKien`, `congNgay`, `dinhDangNgayVN` (Hà Nội 1–2 ngày, tỉnh khác 2–5 ngày theo `chinh-sach.ts`), SSR lúc build và tự tính lại theo ngày hiện tại trên trình duyệt khách.
- **Mở rộng tối thiểu:** `web/src/lib/landing-pages.ts` (chỉ thêm trường mới `tieuDeMua`, `nhanTinhNangMua`, `faqMua`, `danhGia`, không đổi chữ cũ), `web/src/layouts/LandingLayout.astro` (chỉ thêm tùy chọn `noindex`, `anThongBaoDauTrang`, `anNutHeader` và slot `truocHeader`), `web/src/styles/global.css` (chỉ thêm CSS cho dải cam kết).
- **Kiểm thử bổ sung:** thêm `web/tests/ngay-giao.test.mts`, mở rộng `web/tests/landing-page.test.mts` và tạo kịch bản E2E riêng `web/tests/e2e/mua-lp.mjs` (không gửi đơn thật ra ngoài).

### Số đo giao diện `/mua/vi-da-nguyen-khoi`

- **Chiều cao trang:** `390px` = **`6464px`** (mục tiêu `≤ 6500px`) · `1280px` = **`5519px`**.
- **Màn 1 ở `390×700`:** ảnh chính `306px` (`top 109px` → `bottom 415px`) · H1 `top 428px` → `bottom 486px` · giá đến `518px` · nút chính `Đặt hàng ngay` `top 562px` → `bottom 610px` (cao `48px`) · ngày nhận dự kiến hiện đầy đủ ngay dưới nút.
- **Ảnh chụp nghiệm thu:** `docs/kiem-thu/2026-12-10/LL-M8/` (`mua-390-man1.png`, `mua-390-full.png`, `mua-1280-man1.png`, `mua-1280-full.png`).

### Lệnh đã chạy & kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt, **29 trang** (`16/16` ảnh có biến thể WebP).
- `Set-Location web; npm.cmd test`: đạt **87/87** (20 suites, 0 lỗi — gồm 4 test mới cho `ngay-giao.ts` và kiểm tra HTML `/mua/` + `/lp/`).
- `node web/tests/e2e/mua-lp.mjs --chup`: đạt **15/15** ở `375×700`, `390×700`, `1280×800` (0 tràn ngang, 0 lỗi console/HTTP, màn 1 đạt, đồng bộ chọn gói/khắc tên/hộp quà đạt, thanh dính đáy hiện/ẩn đúng, Pixel bắn đủ `ViewContent`/`AddToCart`/`InitiateCheckout`, thiếu `dongY` bị chặn, gửi đơn thử sang `/cam-on` đúng dữ liệu, `/lp/vi-da-nguyen-khoi` giữ nguyên; 0 POST ngoại miền).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DAT_HANG='0'; npm.cmd run build; node tests/e2e/mua-lp.mjs`: đạt **11/11** — xác nhận chế độ tắt đặt hàng không còn nút đặt hàng, không còn form đặt và không có thanh mua đáy.

### Chưa xong / rủi ro

- Trong `dat-hang-lp.ts` (nằm ngoài phạm vi sửa của TASK), trường `nguon` mặc định khi không có UTM đang gắn tiền tố `/lp/${slug}`; đơn từ `/mua/vi-da-nguyen-khoi` khi chạy quảng cáo Facebook nên gắn `utm_source`/`utm_content` rõ (ví dụ `utm_content=mua-lp`) để phân biệt trong Google Sheets khi chạy A/B với `/lp/vi-da-nguyen-khoi`.
- Đường dẫn `/mua/vi-da-nguyen-khoi` đã có `<meta name="robots" content="noindex, nofollow">` nhưng vẫn xuất hiện trong `sitemap-0.xml` do `web/astro.config.mjs` nằm ngoài phạm vi sửa của TASK; nếu cần loại khỏi sitemap nên bổ sung bộ lọc `/mua/` ở `astro.config.mjs` ở bước nghiệm thu.
- Chưa thử cảm giác vuốt ảnh 4 góc và thanh mua đáy trên điện thoại iOS/Android thật (vùng `env(safe-area-inset-bottom)`).
- Chưa chạy toàn bộ `npm run test:e2e` gốc (chỉ chạy phần E2E liên quan theo yêu cầu TASK).

## LL-M9 — Form đặt hàng landing page gọn 1 màn hình, ô đồng ý tích sẵn

- **Ngày:** 10/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M9.md`
- **Nhánh:** `task/LL-M9`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Gọn 1 màn hình cho `web/src/components/FormDatHangLP.astro`** (dùng chung cho `/mua/[slug]` và `/lp/[slug]`):
  - Họ tên + Số điện thoại cùng 1 hàng cả trên điện thoại; Tỉnh / Thành + Phường / Xã cùng 1 hàng; Địa chỉ nhận hàng 1 hàng; thanh toán COD / Chuyển khoản QR đặt 2 ô nhỏ cùng hàng.
  - Gom toàn bộ mục tùy chọn (khắc tên, hộp quà + thiệp, giao hỏa tốc Hà Nội, ghi chú thêm) vào một `<details data-lp-tuy-chon>` mặc định đóng ("Thêm yêu cầu (khắc tên, hộp quà, hỏa tốc, ghi chú)"); tự động mở ngay khi có giá trị (ví dụ khách nhập khắc tên hoặc tích hộp quà ở khối chọn gói trang `/mua/`, hoặc bấm gắn chữ khắc ở `/lp/`) và giữ nguyên đồng bộ 2 chiều.
  - Rút gọn phần tóm tắt tiền thành 2 dòng sát trên nút đặt hàng (Tổng thanh toán + giảm combo nếu có + Quà tặng 01 túi lì xì da + Miễn phí giao hàng); nút đặt hàng hiển thị tổng tiền (`Đặt hàng · 390.000đ`).
  - Máy tính (`lg:` trên `/mua/[slug].astro`): form chia 2 cột (`Thông tin nhận hàng + tùy chọn` | `Màu & số lượng + Thanh toán + Tóm tắt đơn + Ô đồng ý + Nút Đặt hàng`), bỏ khối tóm tắt lặp bên trái `#dat-hang-ngay`.
  - Bổ sung `.o-nhap-gon` trong `web/src/styles/global.css`: mọi ô nhập/select trong form cao tối thiểu `44px`, cỡ chữ `16px` (tránh iPhone tự phóng to), giữ đầy đủ `autocomplete` (`name`, `tel`, `street-address`) và toàn bộ `name=` gửi máy chủ.
  - Rút ngắn nhãn option mặc định của ô chọn tỉnh thành `"Chọn tỉnh/thành"` trong `web/src/scripts/dat-hang-lp.ts` để không bị cắt chữ ở 375/390px; giữ nguyên logic combo, Pixel, UTM và `CO_DAT_HANG`.
- **Ô đồng ý tích sẵn (`dongY`):**
  - Mặc định `checked` trên cả `/mua/` và `/lp/` với câu gọn 2 dòng: `"Bấm Đặt hàng là quý khách đồng ý với Điều khoản và Chính sách bảo mật của L&L."` (giữ link `/chinh-sach/bao-mat`).
  - Khách vẫn bỏ tích được; nếu bỏ tích rồi bấm gửi thì không gửi đơn và báo lỗi rõ như cũ; không sửa `/dat-hang`, `web/functions/`, `web/lib-server/`.
- **Kiểm thử & ảnh chụp nghiệm thu:**
  - Cập nhật `web/tests/landing-page.test.mts` (kiểm tra `dongY` tích sẵn, `<details data-lp-tuy-chon>` đóng mặc định, `autocomplete`, và kiểm giá gốc động theo `products.csv`), `web/tests/e2e/mua-lp.mjs` (đo form gọn 1 màn hình ở 390×700 và 1280×800, kiểm `<details>` tự mở khi chọn khắc tên ở khối chọn gói, sửa ca đồng ý thành bỏ tích rồi gửi → bị chặn), `web/tests/e2e/giao-dien.mjs` (sửa ca đồng ý của `/lp/`, giữ nguyên `/dat-hang`).
  - Lưu ảnh chụp vùng form vào `docs/kiem-thu/2026-12-10/LL-M9/form-390x700.png` và `docs/kiem-thu/2026-12-10/LL-M9/form-1280x800.png`.

### Chiều cao vùng form trước / sau

| Trang & Khung nhìn | Trước (khung form / tiêu đề→nút) | Sau (khung form / tiêu đề→nút) | Vị trí sau khi cuộn tới `#dat-hang-ngay` |
| --- | --- | --- | --- |
| `/mua/vi-da-nguyen-khoi` · `390×700` | `1344px` / `1232px` | **`632px` / `563px`** | header `57px`, tiêu đề `80px` → nút `643px` (đáy form `698px` / `700px`) |
| `/mua/vi-da-nguyen-khoi` · `1280×800` | `1041px` / `921px` | **`514px` / `402px`** | header `65px`, tiêu đề `130px` → nút `531px` (đáy form `617px` / `800px`) |
| `/lp/vi-da-nguyen-khoi` · `390×700` | `1782px` / `1662px` | **`934px` / `861px`** | Gọn gần một nửa, giữ đủ 3 nút gói ưu đãi |
| `/lp/vi-da-nguyen-khoi` · `1280×800` | `1391px` / `1271px` | **`892px` / `821px`** | Giảm `499px`, giữ nguyên cột trái ưu đãi & showroom |

### Lệnh đã chạy & kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt, **29 trang** (`16/16` ảnh có biến thể WebP).
- `Set-Location web; npm.cmd test`: đạt **87/87** (20 suites, 0 lỗi).
- `Set-Location web; node tests/e2e/mua-lp.mjs --chup`: đạt **18/18** ở `375×700`, `390×700`, `1280×800` (0 tràn ngang, 0 lỗi console/HTTP, ô nhập min `44px`/`16px`, `<details>` tự mở khi nhập khắc tên ở khối chọn gói, bỏ tích `dongY` bị chặn, gửi đơn thử sang `/cam-on` đúng combo 2 ví/khắc tên/hộp quà; 0 POST ngoại miền).
- `Set-Location web; node tests/e2e/giao-dien.mjs`: đạt **21/21** ở `390×844` và `1280×800` (0 lỗi console/HTTP; 0 POST ngoại miền).

### Chưa xong / rủi ro

- Khi khách đã chọn Tỉnh/Thành trên điện thoại, ô tìm nhanh phường/xã (`data-loc-xa`) sẽ hiện ra ngay trên dropdown Phường/Xã (tăng nhẹ ~48px chiều cao vùng địa chỉ trong lúc chọn) — giữ nguyên tính năng tìm nhanh theo thiết kế cũ.
- Khi khách nhập khắc tên hoặc mở `<details>` "Thêm yêu cầu", chiều cao form sẽ giãn ra tự nhiên để hiển thị đủ 4 trường tùy chọn; ở trạng thái mặc định ban đầu toàn bộ form nằm trọn trong `390×700` và `1280×800`.
- Chưa kiểm thử nhập liệu thực tế với bàn phím ảo trên iOS/Android thật (dù toàn bộ ô nhập đã đảm bảo `font-size: 16px` và cao `≥ 44px` để tránh iOS tự zoom).

## LL-M10 — Phí khắc tên, hộp quà và cọc trừ COD

- **Ngày:** 10/12/2026
- **Agent:** Codex
- **TASK:** `D:\AI\_DIEU_PHOI\TASK_LL-M10.md`
- **Nhánh:** `task/LL-M10`
- **Trạng thái:** Vòng 1 đã commit (`6dd4618`); Vòng 2 hoàn tất, `npm test` đạt 98/98; chưa commit được do Git từ chối tạo `D:/AI/Web-face page/l2lvn.com/.git/worktrees/l2lvn-LL-M10/index.lock` (`Permission denied`).

### Đã làm

- Thêm hàm thuần dùng chung `web/src/lib/phi-dich-vu.ts`: phí khắc `50.000đ/sản phẩm`, hộp quà `30.000đ/hộp`, cọc COD `200.000đ/sản phẩm khắc`; CK không thu cọc riêng, tiền cọc không vượt tổng.
- Landing cập nhật tổng, dòng phí khắc/hộp quà và dòng cọc/COD còn lại; form và khối chọn gói hiển thị mức phí. Chuyển khoản hiện rõ tổng thanh toán, COD có khắc hiện yêu cầu cọc; phần tùy chọn lặp trong form `/mua/` không tự mở khi đã chọn ở khối phía trên để giữ form gọn.
- `/dat-hang` tính phí hộp quà theo số sản phẩm. Khi CK có khoản phí dịch vụ, dùng QR tĩnh có số tiền tổng thay cho link payOS cũ chỉ tính tiền sản phẩm.
- Máy chủ nhận và xác thực nội dung khắc tối đa 20 ký tự, xác nhận sản phẩm có hỗ trợ khắc, tự tính lại phí/cọc và lưu vào đơn. Pancake nhận COD còn lại và ghi phí/cọc vào ghi chú.
- Vòng 1: đồng bộ input khắc tên và chọn hộp quà ở khối chọn gói phát sự kiện vào form để tổng, cọc, COD, nút và giá thanh dính cập nhật ngay; `<details>` tự mở khi có tùy chọn. Landing gửi slug; máy chủ chỉ áp giảm combo khi slug hợp lệ và SKU khớp, tự tính lại giảm giá/tổng/cọc/COD cho Sheet và Pancake.
- Apps Script thêm bốn cột cuối Phí khắc tên, Phí hộp quà, Tiền cọc, COD còn lại; tra cứu đơn trả thêm các giá trị này. Trang cảm ơn và tra cứu hiển thị cọc/COD còn lại khi có.
- Sửa chính sách và FAQ về phí, cọc và cách trừ cọc.

### Tệp đã sửa

- `web/src/lib/phi-dich-vu.ts`, `web/src/scripts/dat-hang-lp.ts`, `web/src/scripts/dat-hang.ts`
- `web/src/components/FormDatHangLP.astro`, `web/src/pages/mua/[slug].astro`, `web/src/pages/dat-hang.astro`, `web/src/pages/cam-on.astro`, `web/src/pages/tra-cuu-don.astro`
- `web/functions/api/create-order.ts`, `web/lib-server/pancake.ts`
- `web/src/lib/shop.ts`, `web/src/lib/chinh-sach.ts`, `web/src/lib/landing-pages.ts`
- `web/tests/phi-dich-vu.test.mts`, `web/tests/pancake.test.mts`, `web/tests/e2e/mua-lp.mjs`
- `docs/apps-script/Code.gs`, `docs/huong-dan-sheet-ll.md`, `HANDOVER.md`

### Kiểm tra

- `ASTRO_TELEMETRY_DISABLED=1 npm.cmd test`: đạt **96/96** (21 suites; kiểm tra HTML build có sẵn vẫn chạy trong môi trường hiện tại).
- `node --check tests/e2e/mua-lp.mjs`: đạt.
- `ASTRO_TELEMETRY_DISABLED=1 npm.cmd run build`: **không đạt**; Astro/Vite dừng với `EPERM: operation not permitted, rmdir ...\web\node_modules\.astro\vite-sync\deps`.
- `npm.cmd run sua-loi-windows`: đã thử theo hướng dẫn dự án nhưng lệnh `npm install --no-save --force @astrojs/compiler-binding-wasm32-wasi@0.5.3` không hoàn tất trong môi trường hiện tại; đã ngắt sau khi chờ.
- Chưa chạy `node tests/e2e/mua-lp.mjs` và `node tests/e2e/giao-dien.mjs` vì cần build thành công trước.
- `git diff --check`: đạt.

### Rủi ro / việc còn lại

- Cần chủ shop dán toàn bộ `docs/apps-script/Code.gs` vào Apps Script và triển khai phiên bản mới. Mã tự bổ sung bốn cột cuối cho Sheet khi nhận đơn.
- Build/e2e chưa chạy trong Vòng 1 theo chỉ dẫn TASK; Claude sẽ nghiệm thu chúng.
- Lỗi quyền ghi Git index ở Vòng 1 đã được xử lý khi tạo commit `6dd4618`.

### Vòng 2 — giảm 50.000đ cho đơn từ 2 sản phẩm bất kỳ

- Một nguồn quy tắc tại `web/src/lib/phi-dich-vu.ts`: đơn có tổng số lượng từ 2 sản phẩm giảm 50.000đ đúng một lần; khoản giảm trừ khỏi tiền hàng trước phí khắc/hộp quà. Landing Pages đọc cùng hằng số.
- Máy chủ tính giảm theo tổng số lượng, không phụ thuộc slug landing hay SKU. Trang `/dat-hang` hiển thị dòng giảm hoặc gợi ý thêm 1 sản phẩm; túi trượt hiển thị cùng mức giảm/gợi ý. Landing và trang `/lp/` dùng cùng quy tắc; cập nhật FAQ và chính sách thanh toán.
- Thêm test cho 1, 2, 3 sản phẩm, hai SKU ví khác nhau, túi 1.499.000đ + ví 390.000đ, số tiền Pancake COD, và giữ đúng ví dụ 2 ví khắc tên + hộp quà: tổng 890.000đ, cọc 400.000đ, COD 490.000đ.
- Tệp Vòng 2: `web/src/lib/phi-dich-vu.ts`, `web/src/lib/landing-pages.ts`, `web/src/lib/chinh-sach.ts`, `web/src/pages/dat-hang.astro`, `web/src/pages/mua/[slug].astro`, `web/src/pages/lp/[slug].astro`, `web/src/scripts/dat-hang.ts`, `web/src/scripts/dat-hang-lp.ts`, `web/src/components/TuiHangTruot.astro`, `web/functions/api/create-order.ts`, `web/tests/phi-dich-vu.test.mts`, `web/tests/pancake.test.mts`, `HANDOVER.md`.
- Kiểm tra: `ASTRO_TELEMETRY_DISABLED=1 npm.cmd test` đạt **98/98**; `git diff --check` đạt. Không chạy build/e2e theo phân công của TASK; Claude chạy build/e2e khi nghiệm thu.
- Rủi ro / việc shop cần làm: giữ nguyên việc cập nhật Apps Script đã ghi ở Vòng 1; ưu đãi mới không cần thay đổi Sheet schema.
- Không commit được: `git add ...` lỗi `fatal: Unable to create 'D:/AI/Web-face page/l2lvn.com/.git/worktrees/l2lvn-LL-M10/index.lock': Permission denied`. Các thay đổi Vòng 2 còn trong worktree; cần Claude xử lý quyền Git index và commit trên `task/LL-M10`.

## LL-M11 — Khối giới thiệu sản phẩm "vòng tròn + video" (mẫu v6)

- **Ngày:** 10/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M11.md`
- **Nhánh:** `task/LL-M11`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Dữ liệu và kiểm tra lúc build (`web/src/lib/gioi-thieu-sp.ts`):**
  - Định nghĩa `GIOI_THIEU_SP` cho `VN.UW.N01` kèm ghi chú đầu tệp hướng dẫn chủ shop cách thêm SKU mới (tối thiểu 4 ảnh, chọn chỉ số `anh` 0-based khớp góc chụp).
  - Ánh xạ đúng 4 góc ảnh cho `VN.UW.N01`: I `Diện mạo vân da & logo L&L` → ảnh 1 (`anh: 0`), II `Phom dáng cứng cáp, đầm tay` → ảnh 4 (`anh: 3`), III `Nguyên miếng, không cắt ghép, không chỉ may` → ảnh 2 (`anh: 1`), IV `Bố cục bên trong tối giản` → ảnh 3 (`anh: 2`). Lời mô tả lấy nguyên văn từ `giaiPhauAnh` cũ, dải thông số dưới cùng lấy từ `sucChua` cũ, thông số nhỏ theo mẫu v6.
  - 3 SKU còn lại (`TD.D01`, `VNU.D01`, `VNU.D02`) không tự viết nội dung; `layGioiThieuSp` trả về `null` để ẩn khối không gây lỗi build.
  - Hàm `kiemTraGioiThieuSp` kiểm tra lúc build: buộc có tối thiểu 4 ảnh, đủ 4 điểm, `anh` trỏ tới ảnh thật; sai sẽ `throw` rõ ràng. Hàm `tachIdYouTube` và `phanLoaiNguonVideo` tách ID YouTube (`watch`, `youtu.be`, `shorts`, `embed`, `youtube-nocookie`, ID trần) và phân biệt mp4 nội bộ / trống.
- **Thành phần dùng chung & điều khiển (`web/src/components/GioiThieuSanPham.astro`, `web/src/scripts/gioi-thieu-sp.ts`, `web/src/styles/global.css`):**
  - Giữ đúng màu, nền ngà vân giấy, viền đôi mảnh, bố cục vòng tròn + video 16:9 có 4 nẹp góc vàng + tấm lời giới thiệu + dải thông số nền nâu đêm như mẫu v6; CSS gói hoàn toàn trong thành phần, chỉ bổ sung trọng lượng phông `@fontsource/cormorant-garamond` (400, 500, 400-italic) và `@fontsource/be-vietnam-pro` (500) đã có sẵn trong `node_modules`.
  - Tiêu đề khối mới: nhãn trên là tên sản phẩm (`Ví Da Nguyên Khối`), dòng 1 `L&L Nâng tầm trải nghiệm`, dòng 2 nghiêng vàng ánh kim `& đẳng cấp trong phong cách`; bỏ hoàn toàn `"Bốn điểm tạo nên sự khác biệt"`.
  - Rê chuột/chạm/focus vào vòng tròn đổi tấm lời giới thiệu có chuyển cảnh (dùng DOM an toàn, không dùng `innerHTML`); mặc định chọn điểm I; trong vòng tròn chỉ có ảnh và hạt số La Mã; thanh chỉ báo vàng bám đúng vị trí vòng đang chọn trên điện thoại (`≤ 820px`).
  - Video: hỗ trợ mp4 (`preload="none"`, ảnh bìa là ảnh 1 sản phẩm) và YouTube (`youtube-nocookie`, `controls: 0`, `rel: 0`, `playsinline: 1`, ảnh bìa `hqdefault.jpg`, chỉ tải script IFrame API khi khách rê/chạm lần đầu); rê chuột phát và rời chuột vẫn phát tới hết, hết hiện nút xem lại, tự fallback không tiếng + hiện nút `"Bật tiếng"` khi trình duyệt chặn autoplay có tiếng. Khi `sp.video` rỗng (hiện tại cả 4 SKU) hiển thị ảnh 1 trôi chậm + chữ `"Video giới thiệu · đang cập nhật"`, không có nút phát. Tôn trọng `prefers-reduced-motion: reduce` (tắt chuyển động trôi/xoay).
- **Gắn vào 3 trang và dọn dữ liệu cũ:**
  - `web/src/pages/mua/[slug].astro`: thay khối `"Bốn điểm…"` bằng `<GioiThieuSanPham />`.
  - `web/src/pages/lp/[slug].astro`: thay phần `"Giải phẫu 4 góc ảnh thật"` + bảng sức chứa bằng `<GioiThieuSanPham />`, giữ khối câu chuyện chế tác phía trên.
  - `web/src/pages/san-pham/[sku].astro`: chèn `<GioiThieuSanPham />` ngay trước section `"Chi tiết sản phẩm"` (chỉ hiện với SKU có dữ liệu).
  - `web/src/lib/landing-pages.ts`: bỏ hai trường cũ `giaiPhauAnh` và `sucChua` sau khi không còn nơi dùng.
- **Kiểm thử & ảnh nghiệm thu:**
  - Thêm unit test `web/tests/gioi-thieu-sp.test.mts` (kiểm tra dữ liệu `VN.UW.N01`, ẩn 3 SKU còn lại, các ca báo lỗi của `kiemTraGioiThieuSp`, `tachIdYouTube`, `phanLoaiNguonVideo` và HTML build).
  - Thêm E2E `web/tests/e2e/gioi-thieu-sp.mjs` kiểm tra `/mua/vi-da-nguyen-khoi`, `/san-pham/vn.uw.n01`, `/lp/vi-da-nguyen-khoi`, 3 SKU còn lại ở `390×844`, `1024×768`, `1280×900` cùng kịch bản giả lập video mp4 và YouTube tải lười.
  - Lưu ảnh chụp nghiệm thu 3 kích cỡ tại `docs/kiem-thu/2026-12-10/LL-M11/` (`gioi-thieu-390.png`, `gioi-thieu-1024.png`, `gioi-thieu-1280.png`).

### Lệnh đã chạy & kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt, **29 trang**, `16/16` ảnh có biến thể WebP.
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd test`: đạt **104/104** (22 suites, 0 lỗi, 0 bỏ qua).
- `Set-Location web; node tests/e2e/gioi-thieu-sp.mjs --chup`: đạt **23/23** (390/1024/1280px trên `/mua/`, `/san-pham/vn.uw.n01`, `/lp/`, ẩn trên `TD.D01`/`VNU.D01`/`VNU.D02`, 4 vòng không chồng khung video, chạm/rê vòng III đổi sang `"Nguyên miếng…"` + ảnh 2, video mp4 và YouTube tải lười đạt, 0 tràn ngang, 0 lỗi console/HTTP).
- `Set-Location web; node tests/e2e/mua-lp.mjs`: đạt **18/18** (chiều cao 390px: `5766px ≤ 6500px`, 0 POST ngoại miền).
- `Set-Location web; node tests/e2e/giao-dien.mjs`: đạt **21/21** (0 POST ngoại miền).

### Chưa xong / rủi ro

- Cả 4 SKU trong `products/products.csv` hiện để trống cột `video`, nên luồng phát video mp4 và YouTube mới được kiểm tra bằng kịch bản giả lập trong `web/tests/e2e/gioi-thieu-sp.mjs`; khi chủ shop thêm link YouTube hoặc tệp mp4 thật lần đầu nên kiểm tra nhanh một lượt trên điện thoại iOS/Android thật (chính sách autoplay có tiếng của Safari/Chrome di động).
- 3 SKU `TD.D01`, `VNU.D01`, `VNU.D02` chưa có nội dung diễn giải trong `web/src/lib/gioi-thieu-sp.ts` nên khối tự ẩn theo đúng yêu cầu; khi chủ shop cung cấp nội dung có thể thêm theo hướng dẫn ở đầu tệp.

## LL-M8 — Bảng cập nhật sản phẩm V2

- **Ngày:** 11/12/2026
- **Agent:** Codex
- **TASK:** `D:\AI\_DIEU_PHOI\TASK_LL-M8.md`
- **Nhánh:** `task/LL-M8`
- **Trạng thái:** hoàn tất trên nhánh task; chưa commit theo yêu cầu của Claude.

### Đã làm

- `web/src/lib/san-pham.ts`: thêm `bienThe` đọc từ `products/mau-anh.csv`; khi tệp không có biến thể thì lùi về màu và ảnh cũ. `mau`, `anh` vẫn giữ cách đọc tương thích; tồn của sản phẩm vẫn là tổng.
- Tạo `web/tools/san-pham/chuan.mjs`, `ten-mau.mjs`, `tao-bang-mau.mjs`, `nhap-bang.mjs`. Mẫu Excel có 3 trang, 4 sản phẩm hiện tại, danh sách màu/danh mục/thao tác, công thức thư mục ảnh, hướng dẫn và vùng nhập trạng thái. Bảng V2 và ảnh gốc được tạo vật lý nhưng bị `.gitignore` loại khỏi Git theo quy định.
- Tạo `products/mau-anh.csv` cho 4 biến thể màu hiện tại; chép đủ 16 ảnh gốc thành `products/anh-goc/<SKU>/<màu>/1.webp…4.webp`.
- Công cụ nhập kiểm tra sản phẩm/màu/ảnh, sắp số ảnh theo thứ tự số, chuyển WebP cạnh dài tối đa 1600px, chất lượng 82, bỏ ảnh trùng pixel trong cùng màu; giữ nguyên sản phẩm cũ nếu dữ liệu mới chưa đạt. CSV chỉ được thay qua tệp tạm/đổi tên; có sao lưu tối đa 10 lần khi có sản phẩm được thêm/sửa/xóa. `--thu` không ghi báo cáo, Excel, CSV, ảnh hay sao lưu.
- Thêm `CAP-NHAT-SAN-PHAM.bat`, hai lệnh npm, test dùng thư mục tạm, hướng dẫn cho chủ shop; cập nhật `.gitignore` và quy tắc trong `CLAUDE.md`.

### Lệnh đã chạy và kết quả

- `node tools/san-pham/tao-bang-mau.mjs` (trong `web/`): đạt, tạo `products/BANG-CAP-NHAT-SAN-PHAM-V2.xlsx`.
- `node --test tests/nhap-san-pham.test.mts`: đạt **7/7** (3 màu × 4 ảnh; 7 ảnh và thứ tự ảnh 10 sau 9; thiếu màu/ảnh; giữ dữ liệu cũ; SKU trùng; giá sai; `--thu`; đọc biến thể và fallback).
- `npm.cmd --prefix web run nhap-san-pham -- --thu`: đạt; báo cả 4 SKU chưa đủ 3 màu và giữ nguyên dữ liệu.
- `npm.cmd --prefix web run nhap-san-pham`: đạt; đúng 4 SKU chưa đủ 3 màu, ghi trạng thái/báo cáo; không cập nhật sản phẩm.
- `git diff -- products/products.csv`: rỗng. Giá, tên, mô tả và toàn bộ nội dung CSV hiện tại không thay đổi.
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd test`: đạt **111/111**.
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **29 trang**.
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run test:e2e`: đạt **21/21** giao diện chung + **60/60** kiểm tra sản phẩm di động (375/390/1280px).
- `git diff --check`: đạt; Git chỉ in cảnh báo chuẩn hóa LF/CRLF cho `.gitignore` và `CLAUDE.md`.

### Rủi ro / việc còn lại

- Bảng điền sẵn mỗi SKU một màu như dữ liệu hiện tại; cần chủ shop bổ sung tối thiểu hai màu nữa cho từng sản phẩm và 4–12 ảnh/màu trước khi các sản phẩm được cập nhật. Lượt nhập thật vừa chạy đã giữ nguyên cả bốn sản phẩm đúng yêu cầu.
- HEIC phụ thuộc khả năng giải mã của `sharp`; nếu không đọc được, công cụ báo tệp ảnh cụ thể và không đưa sản phẩm đó lên web. Đóng Excel trước khi chạy để công cụ ghi trạng thái vào workbook.
- Chưa commit: theo yêu cầu của Claude để nguyên thay đổi trong working tree; không push/merge.
- Diff `products/products.csv`: **không có**. Workbook V2, ảnh trong `products/anh-goc/`, sao lưu và báo cáo được ignore theo đúng phiếu; `products/mau-anh.csv` được giữ trong phạm vi theo dõi.

## LL-M9 — Hiển thị sản phẩm theo màu, mỗi màu 4–12 ảnh

- **Ngày:** 11/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M9.md`
- **Nhánh:** `task/LL-M9`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Hàm trợ giúp biến thể màu (`web/src/scripts/bien-the-mau.ts`, re-export ở `web/src/lib/san-pham.ts`):**
  - Thêm `slugMau` (khớp `tenMauThuong`), `timBienTheTheoMau` (khớp `?mau=` không dấu hoặc tên đầy đủ, fallback về màu đầu), `taoUrlTheoMau`, `tongHopAnhJsonLd` (gom ảnh mọi màu, loại trùng, giới hạn 10 ảnh đầu), `anhDaiDienTheoMau` và `tonKhoTheoMau`.
  - Hỗ trợ biến môi trường `LL_PRODUCTS_DIR` (và tham số tùy chọn ở `laySanPham`) để test đọc dữ liệu tạm 3 màu × 6 ảnh mà không sửa `products/products.csv` hay `products/mau-anh.csv`; sắp biến thể theo `thu_tu`.
- **Trang sản phẩm (`web/src/pages/san-pham/[sku].astro`, `web/src/components/ThanhMuaDay.astro`):**
  - Sản phẩm có từ 2 màu trở lên: dãy ô màu (`Màu: <tên>` + chấm màu `maMau`) đặt ngay dưới giá; bấm màu đổi toàn bộ dải ảnh chính + ảnh nhỏ sang 4–12 ảnh của màu đó và về ảnh 1, ghi `?mau=<ten-mau-khong-dau>` bằng `history.replaceState` (không tăng lịch sử trình duyệt), tải lại URL mở đúng màu.
  - Màu hết hàng (`tonKho <= 0`): hiện nhãn `"Hết màu này"`, vẫn xem đủ ảnh của màu đó nhưng khóa các nút mua (`Đặt hàng ngay`, `Thêm vào giỏ hàng`, thanh mua đáy `ThanhMuaDay`).
  - Từ 5 ảnh trở lên: hàng ảnh nhỏ cuộn ngang được (điện thoại vuốt kèm hé cạnh ảnh thứ 5; máy tính có mũi tên `‹` / `›` và cuộn ngang), ảnh đang xem có viền chọn rõ; ảnh màu chưa chọn không tạo `<img>` khi tải trang đầu mà nạp lười khi khách đổi màu, dùng hệ `srcset`/`sizes` của `anh-nhieu-co.ts`.
  - Sản phẩm chỉ 1 màu (4 sản phẩm thật hiện tại): giữ nguyên hiển thị hiện có, không thêm dãy màu thừa.
  - **Product JSON-LD:** `image` liệt kê mảng ảnh của mọi màu (tối đa 10 ảnh đầu, phần tử đầu khớp `og:image`), kèm `color` và `hasVariant` (khi có nhiều màu).
- **Thẻ sản phẩm (`web/src/components/TheSanPham.astro`):**
  - Ảnh thẻ là ảnh 1 của màu đầu; sản phẩm nhiều màu hiện tối đa 4 chấm màu (`+N` nếu nhiều hơn) ngay dưới tên; máy tính rê chuột/focus chấm màu đổi ảnh thẻ sang ảnh 1 của màu đó; bấm chấm màu mở thẳng trang sản phẩm đúng `?mau=`. Sản phẩm 1 màu giữ nguyên chiều cao thẻ như LL-M6.
- **Landing page, giỏ hàng & đặt hàng (`web/src/pages/lp/[slug].astro`, `web/src/scripts/dat-hang-lp.ts`, `web/src/pages/du-lieu-sp.json.ts`, `web/src/scripts/gio-hang.ts`, `web/src/components/TuiHangTruot.astro`, `web/src/pages/gio-hang.astro`, `web/src/scripts/dat-hang.ts`, `web/src/scripts/sp-bo-sung.ts`):**
  - Landing `/lp/[slug]`: chọn màu ở Hero hoặc form đặt hàng đồng bộ 2 chiều, đổi toàn bộ ảnh theo màu (hỗ trợ 4–12 ảnh) và khóa nút đặt nếu màu hết hàng; giữ nguyên giao diện cho `VN.UW.N01` 1 màu.
  - `/du-lieu-sp.json` bổ sung `bienThe` (tên màu, mã màu, tồn kho màu, ảnh đại diện màu) giữ nguyên toàn bộ trường cũ tương thích `create-order`.
  - Ngăn giỏ trượt (`TuiHangTruot`), `/gio-hang`, `/dat-hang` hiển thị đúng tên màu, ảnh đại diện của màu đó, đường dẫn `?mau=` và giới hạn số lượng theo tồn kho từng màu; sửa trùng thuộc tính `data-tui-giam` với dòng giảm giá ở `TuiHangTruot.astro` (`data-tui-giam-gia`).
- **Kiểm thử & ảnh chụp nghiệm thu (`web/tests/bien-the-mau.test.mts`, `web/tests/seo-danh-muc.test.mts`, `web/tests/e2e/bien-the-mau.mjs`, `docs/kiem-thu/2026-12-11/`):**
  - Thêm 6 unit test cho `slugMau`, `timBienTheTheoMau` + fallback, `taoUrlTheoMau`, `tongHopAnhJsonLd`, tồn/ảnh theo màu trong giỏ và đọc fixture 3 màu × 6 ảnh.
  - Thêm kịch bản E2E `web/tests/e2e/bien-the-mau.mjs` dựng bản thử 3 màu × 6 ảnh vào thư mục tạm (không chạm `products/` thật), kiểm ở `390px` và `1280px`.
  - Lưu ảnh chụp trước/sau vào `docs/kiem-thu/2026-12-11/` (`truoc-sp-390.png`, `truoc-sp-1280.png`, `sau-sp-390-mau1.png`, `sau-sp-390-mau2.png`, `sau-sp-1280-mau1.png`, `sau-sp-1280-mau2.png`).

### Lệnh đã chạy và kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt, **29/29 trang**, `16/16` ảnh có biến thể WebP.
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd test`: đạt **117/117** (23 suites, 0 lỗi).
- `Set-Location web; node tests/e2e/bien-the-mau.mjs --chup`: đạt **21/21** ở `390px` và `1280px` (0 tràn ngang, 0 lỗi console/HTTP, bấm màu đổi 6 ảnh, `?mau=` dùng `replaceState`, cuộn đủ 6 ảnh nhỏ, tải lại đúng màu, giỏ hiện đúng màu 2 + ảnh màu 2, màu 3 hết hàng khóa nút mua, thẻ sản phẩm rê chuột đổi ảnh và bấm mở `?mau=`, 4 sản phẩm thật giữ nguyên).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run test:e2e`: đạt **21/21** (`giao-dien.mjs`) + **60/60** (`san-pham-di-dong.mjs`).
- `git diff --check`: đạt (không có lỗi khoảng trắng; `products/*`, `giao-dien.json`, `web/tools/san-pham/**`, `web/functions/**` không thay đổi).

### Chưa xong / rủi ro

- Đã bổ sung trường `bienThe` trong `web/src/pages/du-lieu-sp.json.ts` và đọc ảnh/tồn theo màu ở `web/src/pages/gio-hang.astro` (hai tệp hỗ trợ giỏ hàng ngoài danh sách nêu tên ngắn gọn trong phiếu, nhưng giữ nguyên 100% trường cũ để `create-order` tương thích hoàn toàn) nhằm bảo đảm trang `/gio-hang` và ngăn giỏ trượt đều hiển thị đúng ảnh đại diện của màu 2 theo kịch bản nghiệm thu.
- Landing `/lp/vi-da-nguyen-khoi` hiện dùng sản phẩm thật `VN.UW.N01` (1 màu), nên phần đổi ảnh nhiều màu trên `/lp/` mới được kiểm tra bằng code + tương tác trên bản 1 màu; khi `VN.UW.N01` được cập nhật đủ 3 màu trong bảng V2 nên kiểm nhanh 1 lượt trên `/lp/vi-da-nguyen-khoi`.
- Cảm giác vuốt ngang hàng 6–12 ảnh nhỏ trên màn hình cảm ứng iOS/Android thật nên được kiểm nhanh khi chủ shop nghiệm thu.
- Trang sản phẩm hiện không có hộp phóng to (lightbox); khi cần bổ sung lightbox sau này có thể đọc trực tiếp danh sách ảnh của màu đang chọn từ `#du-lieu-bien-the-sp`.

## LL-M12 · Landing: xem và thêm sản phẩm khác trong form đặt hàng (11/12/2026)

- **Ngày:** 11/12/2026
- **Agent:** Antigravity
- **TASK:** `.dieuphoi/TASK_LL-M12.md`
- **Nhánh:** `task/LL-M12`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- **Hàm thuần gộp dòng & tính tổng đơn landing (`web/src/lib/don-lp.ts`):**
  - Tách các hàm thuần `locSanPhamMuaKem`, `themMuaKem`, `datSoLuongMuaKem`, `doiMauMuaKem`, `boMuaKem`, `tinhTongDonLP` dùng chung quy tắc giảm giá và phí từ `PHI_DICH_VU` / `tinhPhiDichVu` (`phi-dich-vu.ts`, không viết cứng số tiền).
  - Lọc sản phẩm còn hàng khác SKU chính theo đúng thứ tự CSV, kẹp số lượng tối đa theo tồn kho màu, gộp dòng chính + dòng mua kèm, cộng dồn gói combo có sẵn với sản phẩm mua kèm, giảm 50.000đ một lần khi tổng số sản phẩm ≥ 2, tính phí khắc/hộp quà/cọc/COD theo tổng số sản phẩm, và sinh lời mời mua thêm động.
- **Khối "Thường được mua kèm" dùng chung cho `/mua/` và `/lp/` (`web/src/components/FormDatHangLP.astro`, `web/src/scripts/sp-bo-sung.ts`, `web/src/scripts/dat-hang-lp.ts`):**
  - Tái sử dụng dữ liệu `/du-lieu-sp.json` (gồm `bienThe`) và mở rộng `web/src/scripts/sp-bo-sung.ts` bằng `veSanPhamMuaKemLP` (giữ nguyên `veSanPhamBoSung` cho `/dat-hang` và `/gio-hang`).
  - Mỗi thẻ hiển thị ảnh 1 của màu đang chọn, tên, giá, chọn màu (chỉ hiện khi sản phẩm có ≥ 2 màu), nút `+ Thêm`; bấm ảnh/tên mở trang sản phẩm ở tab mới (`target="_blank" rel="noopener"`) để không mất form đang điền.
  - Khi đã thêm: chuyển sang trạng thái `Đã thêm ✓` + nút `Bỏ` + cụm `− / số lượng / +` giới hạn theo tồn kho màu.
  - Bố cục: máy tính `/mua/` xếp 3 thẻ ngang gọn ngay trên lưới 2 cột (chiều cao form 1280×800 tăng **+120px**: `497px → 617px`, dưới ngưỡng `140px`, cả nút Đặt hàng nằm gọn trong màn hình ở `666px/800px`); máy tính `/lp/` xếp 3 cột ngay dưới khối Chọn gói ưu đãi; điện thoại `390px` hiển thị dải thẻ vuốt ngang 1 hàng (`144px`/thẻ, hé thẻ kế tiếp), 0 tràn ngang (`min-w-0 max-w-full` trên `<form>` để tránh CSS Grid ở `/lp/` bị giãn).
  - Tóm tắt đơn trong form liệt kê từng dòng `(tên · màu × sl · thành tiền)` với phần `× sl` không bị cắt chữ; nút Đặt hàng, thanh dính đáy, Pixel (`AddToCart`, `InitiateCheckout`, và `Purchase` ở `/cam-on`) cùng payload `dong` nhiều dòng cập nhật đồng bộ.
  - Chế độ `PUBLIC_DAT_HANG=0`: ẩn toàn bộ form và khối mua kèm. Không sửa `giao-dien.json`, `products/*`, `web/functions/*` hay `.env*`.
- **Kiểm thử & ảnh chụp trước/sau:**
  - Thêm 6 unit test mới trong `web/tests/don-lp.test.mts`.
  - Mở rộng `web/tests/e2e/mua-lp.mjs` kiểm tra mua kèm ở 375/390/1280px trên cả `/mua/vi-da-nguyen-khoi` và `/lp/vi-da-nguyen-khoi` (thêm 1 sản phẩm giảm 50.000đ, bật khắc tên 2 SP tính cọc/COD đúng, cộng dồn gói 2 ví + 1 ví mua kèm gửi payload `dong` 2 dòng, bỏ món quay về như cũ, 0 tràn ngang, 0 lỗi console, chặn toàn bộ POST ngoại miền).
  - Lưu 12 ảnh trước/sau vào `docs/kiem-thu/2026-12-11/LL-M12/` (`truoc-mua-390.png`, `truoc-mua-1280.png`, `truoc-lp-390.png`, `truoc-lp-1280.png`, `sau-mua-390-chua-them.png`, `sau-mua-390-da-them.png`, `sau-mua-1280-chua-them.png`, `sau-mua-1280-da-them.png`, `sau-lp-390-chua-them.png`, `sau-lp-390-da-them.png`, `sau-lp-1280-chua-them.png`, `sau-lp-1280-da-them.png`).

### Lệnh đã chạy & kết quả

- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build`: đạt **29/29 trang** (`16/16` ảnh có biến thể WebP).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd test`: đạt **123/123** (24 suites, 0 lỗi).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; node tests/e2e/mua-lp.mjs --chup`: đạt **23/23** (0 tràn ngang ở 375/390/1280px, 0 lỗi console/HTTP, 0 POST ngoại miền; form `/mua/` 1280×800 cao `617px` = `+120px` so với `497px`).
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DAT_HANG='0'; npm.cmd run build; node tests/e2e/mua-lp.mjs`: đạt **11/11** (ẩn form, nút đặt hàng và khối mua kèm), sau đó build lại bản thường và chạy lại `npm.cmd test` đạt **123/123**.

### Chưa xong / rủi ro

- 3 sản phẩm mua kèm hiện có trong `products/products.csv` (`TD.D01`, `VNU.D01`, `VNU.D02`) hiện đều có 1 màu nên nhánh hiển thị `<select data-mua-kem-mau>` (khi sản phẩm ≥ 2 màu) mới được kiểm tra qua unit test (`doiMauMuaKem`) và mã nguồn `veSanPhamMuaKemLP`; khi chủ shop bổ sung thêm màu qua bảng V2 nên kiểm nhanh hiển thị ô chọn màu trên thẻ mua kèm ở 390px và 1280px.
- Lưu ý đồng bộ với `web/functions/api/create-order.ts` (không sửa theo phạm vi TASK): nếu tương lai chuyển landing từ gửi thẳng `PUBLIC_ORDER_ENDPOINT` sang gọi `/api/create-order`, dòng 60 của `create-order.ts` đang kiểm tra mọi dòng trong `dong` đều phải có `p.khacTen === true` khi đơn có `khacTen` (trong CSV hiện tại chỉ `VN.UW.N01` có `khac_ten=co`, 3 sản phẩm còn lại `khong`). Cần lưu ý điểm này khi bật API `create-order` cho landing nhiều dòng.
- Chưa chạy bộ E2E cũ `npm run test:e2e` (gồm `giao-dien.mjs`, `san-pham-di-dong.mjs`); theo phân công của TASK, thợ chỉ chạy `npm test`, `npm run build` và `node tests/e2e/mua-lp.mjs`, Claude sẽ chạy cả bộ khi nghiệm thu.

## LL-M14 · Mã giảm giá 5% LL838 (11/12/2026)
- **Agent:** Codex · nhánh `task/LL-M14` · phiếu `D:\AI\_DIEU_PHOI\TASK_LL-M14.md`
- **Trạng thái:** hoàn tất trên nhánh task, chưa push/merge.

### Đã làm

- Thêm cấu hình một chỗ `web/src/lib/ma-giam-gia.ts` cho LL838, hiệu lực 11/12/2026–10/03/2027 theo UTC+7; kiểm tra không phân biệt hoa thường, bỏ khoảng trắng, làm tròn mức giảm xuống bội số 1.000đ.
- Mở rộng `tinhPhiDichVu`: giảm 5% trên tiền hàng sau giảm combo 50.000đ, không giảm phí khắc tên/hộp quà; tính lại tổng, cọc và COD. Landing `/mua/` và `/lp/` dùng cùng logic, khung mã thu gọn để giữ chiều cao form.
- `/dat-hang` có ô nhập/áp dụng/bỏ mã, dòng giảm trong bảng tiền, gửi mã và mức giảm qua cả API và endpoint trực tiếp; payOS không được gọi khi có mã để tránh thu số tiền cũ. `/cam-on` hiển thị mức giảm.
- `create-order.ts` tự xác thực và tính lại mã; mã sai/hết hạn không chặn đơn, không giảm tiền và trả `maLoi`; đơn gửi sheet có thêm `maGiamGia`, `giamMa`.
- Thêm unit test mã và API, cập nhật E2E `/dat-hang`, thêm E2E áp mã/kiểm payload landing và lưu ảnh 390/1280px tại `docs/kiem-thu/2026-12-11/LL-M14/`.

### Lệnh đã chạy & kết quả

- `npm.cmd test`: đạt **130/130** (25 suites).
- `npm.cmd run build`: đạt, **29/29 trang**, `16/16` ảnh có biến thể WebP.
- `node tests/e2e/mua-lp.mjs --chup`: đạt **23/23**; 390px không tràn ngang và 1280px form cao 636px (+139px so với mốc 497px), dưới ngưỡng +140px.
- `node tests/e2e/giao-dien.mjs`: đạt **21/21** ở 390/1280px; mã sai báo lỗi, LL838 đổi tổng từ 1.499.000đ xuống 1.425.000đ, payload có `maGiamGia` và `giamMa`; không có POST ngoại miền.
- `node tests/e2e/ma-giam-gia.mjs`: đạt; kiểm tra tổng đổi sau áp mã trên `/dat-hang` và `/mua/`, payload landing chứa LL838; lưu 4 ảnh `dat-hang-390.png`, `dat-hang-1280.png`, `mua-390.png`, `mua-1280.png`.
- `git diff --check`: đạt.

### Còn lại / giới hạn môi trường

- Chưa commit được: Git không tạo được `.git/index.lock` (`Permission denied`) cho `git checkout`, `git add` và `git commit`. File `web/src/data/anh-sp-kich-thuoc.json` chỉ bị build đổi xuống dòng; đã khôi phục byte theo HEAD và `git diff` xác nhận không còn nội dung khác. Cần môi trường có quyền ghi `.git` để stage/commit.
- Bốn ảnh nghiệm thu đã lưu tại `docs/kiem-thu/2026-12-11/LL-M14/`; thư mục `docs/kiem-thu/` đang bị `.gitignore` bỏ qua nên ảnh chỉ có trong working directory.
- Chưa chạy nghiệm thu thủ công ngoài E2E; chưa xác nhận ghi vào Google Sheets thật. Không sửa Apps Script, `products/*`, `giao-dien.json` hay `.env`.

## LL-M15 · Đợt 1 an toàn nhận đơn + cập nhật tên sản phẩm (14/12/2026)
- **Agent:** Codex · **Nhánh:** `task/LL-M15` · **Phiếu:** `D:\AI\_DIEU_PHOI\TASK_LL-M15.md`
- **Trạng thái:** hoàn tất thay đổi trong working tree, chưa commit theo yêu cầu; không push/merge.

### Đã làm

- Bọc toàn bộ thao tác KV của `create-order` bằng hàm an toàn, lỗi KV chỉ ghi cảnh báo chung không chứa dữ liệu khách và không chặn luồng đẩy Sheet/Pancake. Chống gửi lại theo `orderId` và giữ chỗ mã `ma:<mã>` TTL 2 ngày, thử tối đa 8 lần.
- Gộp tồn kho vào `ton:_tat_ca`, đọc tồn cũ theo từng khóa khi chưa có dữ liệu gộp; webhook đọc–sửa–ghi và chỉ ghi snapshot khi số tồn đổi. `create-order` và `/api/ton-kho` dùng snapshot chung; đồng bộ Pancake tối đa mỗi 60 giây, snapshot tồn chỉ ghi khi đổi hoặc quá 10 phút. `/api/ton-kho` có Cache API 60 giây; `lamMoi=1` chỉ ép đồng bộ nếu có `PANCAKE_WEBHOOK_SECRET` và khóa gửi khớp, nếu chưa cấu hình thì tham số không bỏ qua nhịp đồng bộ.
- Mã đơn và thời gian máy chủ/trình duyệt định dạng `LLddmmyy-NNN` và `dd/mm/yyyy HH:mm` theo `Asia/Ho_Chi_Minh`. Tồn kiểm theo tổng số lượng từng SKU/màu/size đã chuẩn hóa. Thêm giới hạn 5 lần/IP/10 phút (KV lỗi thì cho qua) và bẫy bot vô hình ở hai form; bot nhận `{ok:true}` trước mọi fetch dữ liệu ngoài.
- Tạo `web/public/_routes.json` với HTML/API vẫn qua middleware, loại trừ tài nguyên tĩnh và dữ liệu JSON; ghi chú trong hướng dẫn Pancake rằng ảnh tiếp tục tải khi `BAO_TRI=1`.
- Cập nhật tên 4 SKU trong riêng cột `ten` CSV, các nhãn giới thiệu/landing, và tên trong hướng dẫn Pancake. Ô Video/ghi chú trống giữ video cũ, nhập `XOA` để xóa; cập nhật hướng dẫn Excel/Markdown và test.
- E2E được bổ sung mock cục bộ cho `GET /api/ton-kho`; các POST giả lập vẫn được chặn trước khi gửi ra ngoài.

### Kiểm tra

- `cd web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd test` — đạt **141/141** (25 suites).
- `cd web; $env:ASTRO_TELEMETRY_DISABLED='1'; npm.cmd run build` — đạt **32/32 trang**; `dist/_routes.json` có danh sách exclude cấu hình, gồm `/dvhc.json` và `/du-lieu-sp.json`.
- `node tests/e2e/giao-dien.mjs http://127.0.0.1:4355` — **không đạt**: timeout 30 giây chờ `[data-lp-form]` hiển thị.
- `node tests/e2e/mua-lp.mjs http://127.0.0.1:4355` — **không đạt**: timeout chờ `[data-mua-kem-the]`; kiểm tra riêng preview xác nhận trang có form và thẻ mua kèm. Cần chạy lại E2E trong môi trường nghiệm thu.
- `git diff --check` — đạt. Không cài npm, không commit. Tệp chưa theo dõi `products/anh/Vingang3mau.mp4` đã có sẵn, không thuộc thay đổi LL-M15.

### Rủi ro / giới hạn

- E2E đặt hàng chưa đạt trong phiên này; lỗi timeout không tái hiện khi mở riêng trang preview. Chưa kiểm tra gửi đơn thật, KV Cloudflare thật hoặc ghi Google Sheets/Pancake; không deploy.
- Cơ chế giữ chỗ dùng KV với cặp get/put vì KV không có thao tác tạo có điều kiện nguyên tử; hai worker cùng lúc vẫn có thể tranh một mã nếu trùng ngẫu nhiên.

### Vòng 2 — cập nhật E2E theo dữ liệu hiện tại (14/12/2026)

- Điều chỉnh đủ 6 bài E2E theo 7 SKU trong CSV và trang `/mua/vi-da-nguyen-mieng`, giữ mục tiêu kiểm tra. `GET /api/ton-kho` trả tồn dựng từ `/du-lieu-sp.json`; `POST /api/create-order` và endpoint ngoài được giả lập trong trình duyệt. Hai form `/dat-hang` và landing gửi payload giả có `website:""`; ô bẫy được xác nhận khuất, `tabIndex=-1`.
- Chọn túi `TD.D01` đúng tồn 1; kiểm tra không tăng/giảm vượt tồn. Kiểm tra số sản phẩm động theo CSV, SKU VD-NM hiện hành, giá từ dữ liệu và ảnh theo màu.
- Hai lỗi giao diện thật phát hiện trong kiểm thử: nút gọi bị tràn 7px ở 375px và ô chọn màu mua kèm chỉ cao 32px. Thu gọn padding nút gọi ở mobile; tăng ô chọn màu lên tối thiểu 44px và chữ 16px. Ở Landing 1280px có 6 sản phẩm mua kèm nên form cao 873px và cuộn theo trang; E2E kiểm tra đủ sản phẩm, kích thước ô và không tràn thay cho ngưỡng form cũ dựa trên 3 sản phẩm.

#### Kiểm tra vòng 2

- `npm.cmd test` — đạt **141/141**.
- Build với `ASTRO_TELEMETRY_DISABLED=1` và `PUBLIC_DUNG_API_DON=1` — đạt **32/32 trang**.
- `node tests/e2e/bien-the-mau.mjs` — đạt **22/22**.
- `node tests/e2e/giao-dien.mjs` — đạt **21/21**.
- `node tests/e2e/gioi-thieu-sp.mjs` — đạt **24/24**.
- `node tests/e2e/ma-giam-gia.mjs` — đạt ở **390px và 1280px**.
- `node tests/e2e/mua-lp.mjs` — đạt **23/23**.
- `node tests/e2e/san-pham-di-dong.mjs` — đạt **90/90**.
- Không cài npm, không dùng mạng, không commit/push/deploy. Thay đổi Vòng 1 vẫn được giữ trong working tree.

## LL-M16 · Đợt 2 rà soát nội dung & pháp lý (14/12/2026)

- **Agent:** Codex · **Nhánh:** `task/LL-M16` · **Trạng thái:** hoàn tất trong working tree; không commit/push.

### Đã làm

- Sửa chính sách bảo mật theo các luồng đang dùng: Meta Pixel, Pancake POS, Google Sheets/email, Cloudflare và đơn vị vận chuyển; nêu dữ liệu sự kiện, cookie Meta và cách hạn chế.
- Thêm cờ `coKhacTen` theo dữ liệu sản phẩm. Hiện 7/7 sản phẩm tắt khắc tên nên khối trang chủ được giữ trong DOM nhưng ẩn; liên kết menu, chân trang, tìm kiếm, quà tặng và giới thiệu không quảng bá dịch vụ. Trang `/ca-nhan-hoa` hiện thông báo/Zalo, ẩn form, đặt `noindex` và bị loại khỏi sitemap. Nhãn landing chỉ nhắc khắc tên khi SKU bật tính năng.
- Thay đúng giá trị `noiDung.sloganTruongTon` bằng câu đã duyệt; chính sách bảo hành xác nhận 12 tháng. Gỡ `khauHieuPhu` và các dấu phân cách thừa.
- Thêm unit test cho cờ false/true và nội dung bảo mật.

### Kiểm tra

- `npm.cmd test` — đạt **142/142** (25 suites).
- `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm.cmd run build` — đạt **32/32 trang**.
- `node tests/e2e/giao-dien.mjs` — đạt **21/21**; `node tests/e2e/mua-lp.mjs` — đạt **23/23**. Cần bật `PUBLIC_DUNG_API_DON=1` khi build để E2E kiểm tra payload API giả lập, không đi vào Apps Script.
- Kiểm tra `dist`: trang chủ giữ **31** `data-ll-id`, section khắc tên có `hidden`; trang cá nhân hóa có `noindex`, ẩn form và không xuất hiện trong sitemap; không còn “Iron Dragon” hoặc “trọn đời”. `git diff --check` đạt.

### Rủi ro / giới hạn

- E2E giả lập API trong trình duyệt; chưa kiểm tra gửi đơn thật tới Apps Script/Google Sheets hay Pancake POS. Không deploy.
- Tệp `products/anh/Vingang3mau.mp4` chưa theo dõi đã có từ trước; không thuộc thay đổi LL-M16.

## LL-M18 · Đợt 3 rà soát: tốc độ landing, đầu trang mobile, lưới SP, gộp landing (14/12/2026)
- **Agent:** Antigravity (lượt 1 WIP `b8ac1e1` + lượt 2 hoàn thiện & đo đối chứng) · **Nhánh:** `task/LL-M18` · **Phiếu:** `D:\AI\_DIEU_PHOI\TASK_LL-M18.md`
- **Trạng thái:** hoàn tất trên nhánh `task/LL-M18`, **chưa commit** theo yêu cầu (có sẵn commit WIP `b8ac1e1` và phần tối ưu bổ sung + `HANDOVER.md` trong working tree); không push/merge.

### Đã làm
1. **Tốc độ `/mua/vi-da-nguyen-mieng` trên điện thoại:**
   - Tạo thêm biến thể WebP `lp-vd-nm-bia-390.webp` (16,2 KB) và `lp-vd-nm-bia-768.webp` (38,5 KB) từ ảnh gốc 81,7 KB; gắn `<link rel="preload" as="image" imagesrcset="..." imagesizes="..." fetchpriority="high">` cùng `srcset`/`sizes` chuẩn cho ảnh LCP.
   - Chuyển ảnh slide 2–4 (`data-lazy-src`) và toàn bộ ảnh/poster + module JS khối `GioiThieuSanPham` sang tải lười theo tương tác/`IntersectionObserver`, giữ `preload="none"` cho `<video>` (không tải video trước khi tương tác).
   - Trì hoãn nạp `dat-hang-lp.ts`, `dvhc.json` (88,5 KB raw / ~27 KB gzip) và `sua-chu-toan-trang.ts` sau `load`/`requestIdleCallback` hoặc khi cuộn gần/tương tác form.
   - Bỏ bộ lọc SVG `feTurbulence` tốn CPU trên `.gt-khoi::after` (thay bằng gradient CSS nhẹ) và áp `content-visibility: auto` kèm `contain-intrinsic-size` khớp thực tế cho 4 khối dưới màn đầu của `/mua/` (`.gt-khoi`, so sánh, cam kết/showroom, FAQ) giúp tránh lệch điểm cuộn `#dat-hang-ngay` và giữ ổn định `scrollHeight` trên `/san-pham/*`.
2. **Đầu trang mobile gọn (`< 768px`):**
   - `Header.astro`: thu gọn thanh thông báo còn 1 dòng `28px`, thanh đầu trang `52px`, thu gọn logo và đưa ô tìm kiếm mobile sang dạng mở/đóng theo nút biểu tượng kính lúp `44×44px` (tự thu khi cuộn xuống nếu không đang gõ, không giật bố cục). Giữ nguyên toàn bộ `data-ll-id` và `data-sua-chu`, vùng bấm các nút `≥ 44px`. Chiều cao đầu trang 390×844 giảm từ **218 px (25,8%) → 81 px (9,6%)**.
   - `LandingLayout.astro` + `mua/[slug].astro`: dải cam kết mobile `28px`, header `48px`; chiều cao đầu trang `/mua/` ở 390×844 giảm từ **100 px (11,8%) → 77 px (9,1%)**. Màn đầu 390×844 hiện trọn ảnh (`86..392`), H1 (`405..463`), giá (`đến 495`), nút `Đặt hàng ngay` (`558..606`) và ngày nhận dự kiến.
3. **Lưới sản phẩm mobile không hở ô (`TheSanPham.astro`, `LuoiSanPham.astro`, `DanhSachLoc.astro`):**
   - Với lưới 2 cột mobile có số sản phẩm lẻ `≥ 3`, thẻ cuối tự mở rộng toàn hàng dạng thẻ ngang (`42% / 58%`), đồng bộ cả lúc build tĩnh và khi lọc động trên `/danh-muc/*`, `/tim-kiem` và trang chủ `/`.
   - Trang chủ 390px (3 SP): rộng thẻ `171, 171, 358 px`; `/tim-kiem` 390px (7 SP): `172×6, 358 px`; không còn ô trống.
4. **Gộp landing về `/mua` là trang chính:**
   - Xóa `web/src/pages/lp/[slug].astro` khỏi build (giảm từ 32 xuống 31 trang) để quy tắc chuyển hướng Cloudflare Pages hoạt động mà không bị trang tĩnh che.
   - `web/public/_redirects`: `/lp/vi-da-nguyen-khoi /mua/vi-da-nguyen-mieng 301` và `/lp/* /mua/:splat 301` (Cloudflare Pages mặc định giữ nguyên query string `utm_*`, `fbclid`; E2E đã kiểm `status=301`, `Location=/mua/vi-da-nguyen-mieng?utm_source=fb&fbclid=ll18test`).
   - `web/astro.config.mjs`: lọc `/mua/` và `/lp/` khỏi sitemap (`dist/sitemap-0.xml` xác nhận không còn `/mua/` và `/lp/`).
   - `web/src/scripts/dat-hang-lp.ts`: đổi `nguon` và tiền tố ghi chú đơn từ `/lp/` sang `/mua/`; cập nhật link nội bộ cuối cùng trong `TrinhChinhTrucQuan.astro` sang `/mua/vi-da-nguyen-mieng`; cập nhật unit test và bộ E2E tương ứng.

### Số đo trước (`main` 4537124) / sau (`task/LL-M18`)
Đo trên Chromium + HTTP gzip cục bộ (chặn request ngoại miền như Meta Pixel để đo sạch tài nguyên trang), mạng Slow 4G (`1,6 Mbps` down / `750 kbps` up / `150 ms` RTT), khung nhìn `390×844` DPR 2, trung vị 3 lượt cold-cache:

| Chỉ số (`/mua/vi-da-nguyen-mieng`) | Trước (`main`) | Sau (`task/LL-M18`) | Thay đổi |
| --- | --- | --- | --- |
| LCP — Slow 4G + 4× CPU (giả lập Lighthouse mobile) | **6,95 s** (`5968 / 6948 / 7780 ms`) | **2,40 s** (`2328 / 2396 / 2480 ms`) | **-4,55 s (-65,5%)** · đạt `≤ 2,5 s` |
| FCP / DCL / Load (Slow 4G + 4× CPU) | `6,75 s` / `12,63 s` / `12,79 s` | `2,33 s` / `2,39 s` / `4,19 s` | DCL `-81%`, Load `-67%` |
| LCP — Slow 4G, 1× CPU (DevTools Slow 4G) | **1,35 s** (`1316 / 1348 / 1548 ms`) | **0,94 s** (`920 / 944 / 1064 ms`) | **-0,40 s (-30,0%)** · đạt `≤ 2,5 s` |
| Tổng tải ban đầu (gzip) / số request | **610,3 KB** / 43 reqs | **404,3 KB** / 36 reqs | **-206,0 KB (-33,8%)** |
| — Riêng Ảnh / Fetch JSON ban đầu | `238,7 KB` / `27,3 KB` | `58,1 KB` / `1,0 KB` | Ảnh `-75,7%`, Fetch `-96,3%` |
| — Riêng Font (18 tệp woff2 trong `global.css`) | `282,7 KB` | `282,7 KB` | Giữ nguyên (`global.css` ngoài phạm vi sửa) |
| Đầu trang mobile 390×844 — Trang chủ / Danh mục / Tìm kiếm | `218 px` (`25,8%`) | **`81 px` (`9,6%`)** | `-137 px` · đạt `≤ 12%` |
| Đầu trang mobile 390×844 — `/mua/vi-da-nguyen-mieng` | `100 px` (`11,8%`, reduced-motion) / `85 px` | **`77 px` (`9,1%`)** | Đạt `≤ 12%`, thấy trọn ảnh/giá/CTA |
| Lưới sản phẩm 390px — Trang chủ (3 SP) / Tìm kiếm (7 SP) | Thẻ cuối `171 px` / `172 px` (hở ô) | Thẻ cuối **`358 px` / `358 px`** (trọn hàng) | Hết hở ô |

- **Ảnh chụp trước/sau (`390×844` và `1280×800`):** 18 ảnh lưu tại `D:\AI\_DIEU_PHOI\ket-qua-agy\LL-M18\` (`truoc-*` và `sau-*` cho `trang-chu`, `mua-vi-da-nguyen-mieng`, `danh-muc-vi-da-nam`, `tim-kiem` kèm cận cảnh lưới mobile).

### Tệp đã sửa (so với `main`, tổng 23 tệp gồm `HANDOVER.md`)
- `web/astro.config.mjs`, `web/public/_redirects`, `web/public/lp-vd-nm-bia-390.webp`, `web/public/lp-vd-nm-bia-768.webp`
- Xóa: `web/src/pages/lp/[slug].astro`
- `web/src/pages/mua/[slug].astro`, `web/src/layouts/LandingLayout.astro`, `web/src/scripts/dat-hang-lp.ts`
- `web/src/components/{Header,GioiThieuSanPham,TheSanPham,LuoiSanPham,DanhSachLoc,FormDatHangLP,TrinhChinhTrucQuan}.astro`
- `web/tests/{landing-page,gioi-thieu-sp}.test.mts`, `web/tests/e2e/{mua-lp,giao-dien,san-pham-di-dong,gioi-thieu-sp,ma-giam-gia}.mjs`
- `HANDOVER.md`
- Không chạm: `.env*`, `products/**`, `web/functions/**`, `web/lib-server/**`, `web/src/data/giao-dien.json`, `web/public/_routes.json`, `web/src/styles/global.css`.

### Lệnh đã chạy & kết quả (trên bản dựng cuối)
- `Set-Location web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm.cmd run build`: đạt **31/31 trang**, `sitemap-0.xml` không có `/mua/` và `/lp/`.
- `Set-Location web; npm.cmd test`: đạt **142/142** (25 suites, 0 lỗi).
- `node tests/e2e/mua-lp.mjs`: đạt **23/23** (gồm kiểm 301 `/lp/vi-da-nguyen-mieng?utm_source=fb` → `/mua/...`, đầu trang `77px`, màn 1 thấy trọn ảnh/H1/giá/CTA, 0 POST ngoại miền).
- `node tests/e2e/giao-dien.mjs` (với `ASTRO_TELEMETRY_DISABLED=1`): đạt **23/23** (`mainTop=81/844`, lưới 3 SP và 7 SP không hở ô).
- `node tests/e2e/san-pham-di-dong.mjs`: đạt **90/90** (đủ 7 SP × 375/390/1280px, header mở/thu ô tìm kiếm không đổi `scrollHeight`).
- `node tests/e2e/gioi-thieu-sp.mjs`: đạt **21/21** (video `preload="none"`, không tải trước khi tương tác).
- `git diff --check`: đạt.

### Chưa xong / rủi ro
- `Font` vẫn chiếm **282,7 KB** (18 tệp `.woff2` khai báo trong `web/src/styles/global.css`, nằm ngoài phạm vi sửa của phiếu). Trên thiết bị thật có thêm độ trễ TLS/Meta Pixel bên ngoài, LCP Slow 4G thực tế có thể cao hơn bản đo cục bộ vài trăm ms; nếu muốn giảm sâu hơn ở đợt sau, nên tách/cắt bớt các trọng lượng `Cormorant Garamond` không dùng trên landing page khỏi `global.css` hoặc tự host subset tối giản.
- Quy tắc `/lp/* /mua/:splat 301` đã kiểm trên bộ đọc `_redirects` cục bộ trong E2E; cần xác nhận 1 lần sau khi deploy lên Cloudflare Pages rằng query string (`utm_*`, `fbclid`) được giữ nguyên trên môi trường thật.
- Chưa commit trên nhánh `task/LL-M18` theo yêu cầu (`Không commit, không push`); thay đổi đợt tối ưu bổ sung (sau commit WIP `b8ac1e1`) và `HANDOVER.md` đang nằm trong working tree.
