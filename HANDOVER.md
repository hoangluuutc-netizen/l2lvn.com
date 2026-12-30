# Bàn giao — L&L (l2lvn.com)

- **Ngày:** 29/12/2026 · **Agent:** Antigravity (agy-manh) — LL-M42 · **Nhánh:** `task/LL-M42`
- **30/12/2026, LL-M39 (Claude, nhánh `task/LL-M39`):** đã gộp `origin/main` 945eb56, giữ đủ ghi chép hai bên; test 231 đạt, build 40 trang, e2e đạt, chỉ 2 landing ví ngang, ví đứng khác web thật. Chưa đẩy, chờ chủ shop xem nút Messenger và bấm thử 2 liên kết `m.me`.
- **Trạng thái:** LL-M42 (kèm Vòng sửa 1): video và khối giới thiệu theo mẫu màu cho thắt lưng `TL-KTD` (chống đua bất đồng bộ `phienPhat` khi đổi mẫu lúc `play()` đang chờ, giữ nguyên chọn ảnh mặc định/`anhNauBo` cho SKU khác), thêm mục Thắt Lưng cuối Lookbook với `posterVideo` tổng quát, mục "Tuyển chọn mới nhất" trang chủ hiện đủ 10 thẻ thu gọn (SKU tách màu đổi tên màu CSV không khớp vẫn rơi về nhóm chưa khai báo, không mất thẻ). Build 40 trang, unit test 245/245 (0 fail khi chưa có `dist/`) và E2E `gioi-thieu-sp` 24/24, `bien-the-mau` 22/22 đều đạt.

## Kiến trúc và lệnh

- Astro 7 + Tailwind 4 trong `web/`; Pages Functions xử lý đơn, Pancake POS là hệ thống đơn/tồn chính, Google Sheet nhận bản theo dõi, KV (`DON_KV`) giữ trạng thái/giới hạn.
- Trong `web/`: `npm ci`, trên Windows `npm run sua-loi-windows`, `npm test`, `npm run build`.
- Chạy E2E: build với `PUBLIC_DUNG_API_DON=1` rồi chạy script tương ứng. E2E dùng API giả lập; không chạy thử đơn thật.
- Sáu E2E: `tests/e2e/bien-the-mau.mjs`, `giao-dien.mjs`, `gioi-thieu-sp.mjs`, `ma-giam-gia.mjs`, `mua-lp.mjs`, `san-pham-di-dong.mjs`. Cài Playwright lần đầu bằng `npm run test:e2e:cai`.
- CI GitHub Actions chạy unit test và build; không chạy E2E vì cần browser riêng và tốn thời gian. CI không dùng secret.

## Biến môi trường và cập nhật sản phẩm

- Chỉ tên biến: `SITE_URL`, `LL_PRODUCTS_DIR`, `PUBLIC_DUNG_API_DON`, `PUBLIC_DAT_HANG`, `DAT_HANG`, `PUBLIC_ORDER_ENDPOINT`, `PUBLIC_BANK_ID`, `PUBLIC_BANK_ACCOUNT`, `PUBLIC_BANK_ACCOUNT_NAME`, `PUBLIC_META_PIXEL_ID`, `PUBLIC_TIKTOK_PIXEL_ID`, `PANCAKE_API_KEY`, `PANCAKE_SHOP_ID`, `PANCAKE_WEBHOOK_SECRET`, `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `APPS_SCRIPT_SECRET`; binding `DON_KV`. Không ghi giá trị nhạy cảm vào Git.
- Cập nhật sản phẩm theo `docs/huong-dan-cap-nhat-san-pham.md`, dùng bảng V2 và `CAP-NHAT-SAN-PHAM.bat`; không sửa giá/tồn riêng ở giao diện. Chế độ thử: `npm.cmd --prefix web run nhap-san-pham -- --thu`.

## Những điểm dễ sai

- Nguồn giá/tồn tổng: `products/products.csv`; màu, ảnh và tồn theo màu: `products/mau-anh.csv`.
- Không ghi đè `web/src/data/giao-dien.json`; giữ nguyên các mã `data-ll-id` khi đổi bố cục.
- Không bật gửi đơn thật trong kiểm thử; build E2E với `PUBLIC_DUNG_API_DON=1`.
- `web/src/pages/lp/` đã gộp vào `/mua/`; redirect nằm trong `web/public/_redirects`.
- `web/functions/` và `web/lib-server/` chứa xử lý đơn; chỉ sửa theo phiếu yêu cầu.

## Tài liệu và lịch sử

- [Lịch sử bàn giao cũ](docs/ban-giao/HANDOVER-luu-tru-2026-12.md) · [Hiện trạng](docs/HIEN_TRANG.md) · [Nhật ký](docs/nhat-ky.md)
- [Hướng dẫn cập nhật sản phẩm](docs/huong-dan-cap-nhat-san-pham.md) · [Hướng dẫn Pancake](docs/huong-dan-pancake.md) · [Hướng dẫn Sheet](docs/huong-dan-sheet-ll.md)
- [Hướng dẫn triển khai](docs/huong-dan-len-mang.md) · [Chế độ bán](docs/che-do-ban.md) · [Rà soát thư viện](docs/bao-mat-thu-vien.md)

## LL-M19 — CI, bàn giao, audit (14/12/2026)

- Thêm `.github/workflows/kiem-tra.yml`: Node 22, `npm ci`, unit test, build; audit dependency chưa cập nhật do registry không truy cập được trong sandbox. Phân tích và lệnh cần chạy lại: `docs/bao-mat-thu-vien.md`.
- Claude kiểm có mạng: `npm audit` 12 cảnh báo (4 thuộc build, 8 thuộc công cụ Excel, không cái nào lên web). `npm audit fix` chỉ vá 1 nhưng nâng 68 gói bộ dựng nên không giữ; lockfile nguyên.
- `npm test`: đạt **142/142**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **31 trang**. Không chạy E2E vì lockfile không đổi.

## LL-M20 — Đồng bộ Google Sheet từ Pancake (15/12/2026)

- Thêm `docs/apps-script/DongBo.gs` đồng bộ theo trang, lưu checkpoint, cập nhật `Don hang`, upsert `Don Pancake`, dựng `Lịch sử mua` và `Dữ Liệu KH`; cột nhập tay ghép theo `Khóa KH`. Không gọi dịch vụ thật trong lượt này.
- `Code.gs` chống chuỗi bắt đầu `=`, `+`, `-`, `@`, tab hoặc CR khi ghi dòng đơn/yêu cầu. Cập nhật đúng ba câu mục bảo mật; thêm hướng dẫn cài đặt, đối chiếu, triển khai, giới hạn chia sẻ và bật/tắt lịch tại `docs/huong-dan-dong-bo-sheet.md`.
- Test giả `web/tests/dong-bo-sheet.test.mts`: chuẩn hóa/ghép khách, ngày bảo hành, hoàn một phần, nhóm khách, giữ cột nhập tay, tab lạ, chống công thức, không nhân dòng và API lỗi. `npm test`: **147/147**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. `git diff --check`: đạt. Không chạy E2E theo phiếu.
- Chưa xác minh hình dạng dữ liệu Pancake thật: đặc biệt tên nguồn, lịch sử trạng thái nhận, trường ngày sinh/bưu tá và quy tắc giá dòng hàng. Chủ shop cần chạy `kiemTraTruong`, đồng bộ thử, đối chiếu vài đơn trước khi bật lịch. Không commit/push.

### Vòng 1 — sửa lỗi sau rà soát (15/12/2026)

- Thêm coercion Google Sheets vào sheet giả; chạy test mới đỏ trước khi sửa. `DongBo.gs`: đặt định dạng chữ trước khi ghi mã/khóa/SĐT và các cột text; đọc lại ô ngày kiểu `Date` và phục hồi số 0 cho SĐT 9 chữ số cũ; cập nhật đúng ô khớp trong `Don hang`; loại đơn hủy/xóa/hoàn khỏi bảo hành và tổng số lượng/tiền; giữ ngày hết hạn gần nhất kể cả đã hết; phân tích timestamp không múi giờ theo UTC và chỉ lấy ngày sinh; không ghi lại tab khi batch không đổi; dọn trigger tiếp tục cũ; hiện lỗi đồng bộ trên toast; trừ `total_discount` khỏi tiền hàng; giữ SĐT nguyên dạng khi không bị che nhưng không chuẩn VN.
- `npm test`: **153/153**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. `git diff --check`: đạt (chỉ cảnh báo chuẩn hóa LF/CRLF). Không gọi dịch vụ thật, không chạy E2E, không commit/push.

### Vòng 2 — hoàn tất (15/12/2026)

- Chạy test đỏ trước khi sửa: lỗi HTTP/ghi Sheet vẫn tạo trigger; ghi vượt lưới ném lỗi; thiếu định dạng chữ cho cột ngày; `kiemTraTruong` chỉ lấy một đơn.
- `DongBo.gs`: chỉ tạo trigger tiếp tục khi hết thời gian mà còn trang; lỗi đồng bộ không tạo vòng lặp. Mở rộng hàng/cột tab trước khi ghi, định dạng `@` cho các cột ngày dạng chữ và kiểm tra giá trị sáu trường trên tối đa 20 đơn mà không ghi giá trị khách.
- Hướng dẫn thêm múi giờ `GMT+07:00` cho Apps Script và `GMT+7` cho Sheet. Test giả nới lưới để Apps Script ném lỗi khi range vượt giới hạn.
- `npm test`: **157/157**. `ASTRO_TELEMETRY_DISABLED=1 npm run build`: **31 trang**. Không gọi dịch vụ thật, không chạy E2E, không commit/push.

### LL-M20 · đổi hướng 15/12 (thay các ghi chú trên nếu mâu thuẫn)
- Chỉ đọc Pancake, chỉ ghi 3 tab theo dõi. Bỏ cập nhật tab `Don hang`; hoàn tác sửa `Code.gs` và `chinh-sach.ts`; dùng `getUserLock` để không đụng khóa của đơn web.
- `npm test` 158/158.

## task/LL-M24

### LL-M24 — Pancake cập nhật trạng thái tab Don hang (21/12/2026)

- `Code.gs`: thêm thao tác có kiểm tra `BI_MAT`; cập nhật trạng thái và mã Pancake của đúng đơn; trạng thái 4/5/6/7 lưu JSON tiền gốc một lần rồi đặt các cột tiền về 0; trạng thái khác phục hồi và xóa bản gốc. Thêm hai cột mới cuối bảng, giữ nguyên thứ tự cột cũ.
- `DongBo.gs`: sau mỗi batch, dùng `ScriptLock` ngắn và một lượt đọc cột Mã đơn để cập nhật trạng thái đơn web đã có. Không tạo dòng mới.
- Webhook Pancake ghi KV trước rồi chuyển tiếp mã đơn/trạng thái tới Apps Script khi có đủ endpoint và secret; lỗi gọi Apps Script không làm webhook lỗi. Bổ sung hướng dẫn triển khai Apps Script phiên bản mới và cấu hình secret.
- `npm.cmd test`: đạt **179/179**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **32 trang**. `git diff --check`: đạt. Không commit/push.
- Chưa thử trên Apps Script, Cloudflare hoặc Pancake thật. Trước khi dùng cần dán hai tệp Apps Script, triển khai phiên bản mới giữ URL cũ, đồng bộ `APPS_SCRIPT_SECRET` với `BI_MAT` và bật sự kiện `orders` trong webhook Pancake.

## task/LL-M32

### LL-M32 — Nhập sản phẩm và ảnh (23/12/2026)

- Bộ nhập nhận sản phẩm chỉ có 1 màu, áp dụng `products/bo-qua-anh.csv` trước giới hạn 12 ảnh, sắp ảnh trùng số theo JPG trước PNG, và dùng `products/anh-dau.csv` chọn ảnh đại diện. Không ghi trạng thái ngược vào Excel.
- Nhập thật: cập nhật 7 SKU; CLT-D bị loại vì thiếu dữ liệu màu/khắc tên. Ảnh mỗi màu: VD-NM (Xanh Navy 12, Nâu bò 12, Đen 12); VD-SV (Xanh Navy 12, Nâu sẫm 11, Đen 12); VN-SB (Xanh Navy 12, Nâu sẫm 11, Đen 11); VN.UW.N01, TD.D01, VNU.D01, VNU.D02 mỗi mẫu 1 màu × 4 ảnh.
- Giá bán/giá gốc 7 SKU giữ nguyên như `main`; VN-SB cập nhật kích thước 10,5 × 8,0 cm. Tổng `products/anh`: 48.198.838 → 66.152.480 byte. Báo cáo nhập ghi tên ảnh bị bỏ do cấu hình hoặc vượt 12 ảnh.
- `npm test`: **190/190**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: **33 trang**. Không chạy lệnh Pancake, không sửa Excel, không commit/push.

### LL-M32 — Vòng 2 (23/12/2026)

- Tạo `products/BANG-CAP-NHAT-SAN-PHAM-V2-da-sua.xlsx`; Excel gốc giữ nguyên. Bản sao đổi VN-SB `390.000đ`, VD-SV `590.000đ`, VD-NM `Cao 10,5 × Ngang 8,5 cm`, đổi CLT-D sang CD-LT và điền dữ liệu đã xác nhận; sheet HuongDan ghi ngưỡng 3 ảnh/màu. `nhap-bang.mjs` nhận `--bang <tệp>` và ghi giá/giá gốc theo bảng được chọn.
- Nhập thật 8 SKU. Giá bán/giá gốc: VD-NM `290.000/1.090.000đ`; VN-SB `390.000/1.090.000đ`; VD-SV `590.000/1.090.000đ`; VN.UW.N01 `490.000/đang cập nhật`; VNU.D01 `390.000/đang cập nhật`; VNU.D02 `390.000/đang cập nhật`; TD.D01 `1.499.000/đang cập nhật`; CD-LT `2.500.000/3.800.000đ`. CLT-D không còn trong products.csv.
- CD-LT dùng tên `Cặp Da Laptop L&L MILANO – Da Bò Hạt Đen`, danh mục Cặp da, màu Đen, tồn 1, không khắc tên, xuất xứ Việt Nam. Chỉ chép 1.jpg–3.jpg từ `anh-goc/cap-lap-top/den` sang `anh-goc/CD-LT/den`; ảnh gốc và thư mục cũ giữ nguyên.
- Số ảnh màu: VD-NM Xanh Navy 12, Nâu bò 12, Đen 12; VD-SV Xanh Navy 12, Nâu sẫm 11, Đen 12; VN-SB Xanh Navy 12, Nâu sẫm 11, Đen 11; VN.UW.N01 Nâu sẫm 4; TD.D01 Đen 4; VNU.D01 Đen 4; VNU.D02 Đen 4; CD-LT Đen 3.
- `bo-qua-anh.csv` bỏ VD-NM Đen `7.png` và `11.jpg`; ảnh WebP thứ 12 là `14.png` có nhãn kích thước 10,5 × 8,5 cm.
- Kiểm ảnh: `vd-nm-nau-bo-3.webp` là ảnh ghi kích thước 10,5 × 8,5 cm, trước đó bị gán cho mô tả ảnh khác; sửa ánh xạ khối giới thiệu và e2e. VN-SB: mô tả 2 ngăn + 6 ngăn thẻ chuyển sang ảnh ví mở `vn-sb-xanh-navy-5.webp`. `giao-dien.json` không có tham chiếu WebP; các ảnh CSV đều tồn tại. 17 WebP mồ côi chưa xóa: `td-d01-1..4.webp`, `vi-nguyen-mieng-doc.webp`, `vn-uw-n01-1..4.webp`, `vnu-d01-1..4.webp`, `vnu-d02-1..4.webp`.
- `npm test`: **195/195**. `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: **35 trang**, có `/san-pham/cd-lt` và `/danh-muc/cap-da`. Không chạy lệnh Pancake, không sửa Excel gốc, không commit/push.

## task/LL-M34

### LL-M34 — Bổ sung chính sách thông báo Bộ Công Thương (23/12/2026)

- **Mục 1:** Đổi địa chỉ chủ sở hữu sang `Căn hộ 1904, Tòa HH03A, Tổ dân phố Thanh Hà 1, Xã Bình Minh, Thành phố Hà Nội` tại `shop.ts`, `giao-dien.json` (`global::footer::div[1]>p[1]>span[2]`, giữ nguyên mọi khóa khác) và `nang-cap-luxury.test.mts`. Giữ nguyên địa chỉ kho B1.1 Thanh Hà B Cienco5 và test mẫu `trichTinhThanh`.
- **Mục 2–6:** Thêm trường tùy chọn `tieuDe?: string` vào `TrangChinhSach` và dùng trong `[slug].astro` để tránh lặp tiêu đề. Thêm 3 trang mới: `/chinh-sach/gia`, `/chinh-sach/dieu-kien-cung-cap`, `/chinh-sach/quyen-nghia-vu`. Đổi `SHOP.khieuNai.phanHoiTrong` thành `'48 giờ'`, cập nhật `/chinh-sach/khieu-nai` (kênh tiếp nhận, 4 bước, 5 thời hạn, công cụ hỗ trợ) và bổ sung đầy đủ 5 trang hiện có (`van-chuyen` có VNPost, `doi-tra` thêm quy trình + đổi ý khi nhận + hoàn tiền, `thanh-toan` dẫn sang Chính sách giá + quy định hoàn cọc/hoàn tiền, `bao-mat` thêm biện pháp bảo vệ & tiếp nhận yêu cầu, `bao-hanh` thêm cặp da).
- **Đối chiếu 6d (`don-thuc-te.ts` & `DonThucTeCotPhai.astro`):** Đơn hàng ẩn danh khớp đúng câu chữ mục 6d (xưng hô, chữ cái viết tắt, tỉnh/thành, sản phẩm, trạng thái đơn, nhận xét đã duyệt nếu có; không hiển thị họ tên đầy đủ, SĐT, địa chỉ, thời gian). Lưu ý báo Claude: `DonThucTeCotPhai.astro` còn có thể hiển thị tương tác Fanpage ẩn danh (xưng hô + chữ cái viết tắt + hành động thích/bình luận/chia sẻ/theo dõi), không tự sửa câu theo yêu cầu.
- **Mục 7:** Cập nhật `Footer.astro` và `LandingLayout.astro` (thêm 3 liên kết mới, đổi tên liên kết khiếu nại; `LandingLayout.astro` đổi `<p>` dòng chủ sở hữu thành `<div>` để tránh `giao-dien.json` ghi đè, đổi "gian hàng" → "sản phẩm"). Thêm khối "Hỗ trợ trực tuyến" sau khối cửa hàng trong `lien-he.astro`. Thêm đoạn đồng ý kèm 4 liên kết dưới nút Đặt hàng ở `dat-hang.astro` (giữ ô ẩn `dongY`) và gắn liên kết `/chinh-sach/quyen-nghia-vu` cho chữ "Điều khoản" ở `FormDatHangLP.astro`.
- **Kiểm tra (mục 8):** `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build` đạt **38 trang**; `npm test` đạt **196/196**; E2E `giao-dien.mjs` đạt **23/23** và `mua-lp.mjs` đạt **30/30** (chân trang LP giữ nguyên Chủ sở hữu, MST cá nhân, địa chỉ mới sau khi chữ tùy chỉnh chạy xong). Rà soát `web/dist`: `Đức Thọ` chỉ còn trong `web/dist/dvhc.json`; `sàn giao dịch`/`sàn thương mại`/`gian hàng`/`người bán khác` chỉ còn đúng câu cho phép ở `chinh-sach/gia.html`.
- **Ảnh nghiệm thu:** Đã chụp 26 ảnh (390px và 1280px) cho 9 trang chính sách, chân trang chính, chân trang `/mua/vi-da-nguyen-mieng` sau 3 giây, `/lien-he` và `/dat-hang` (có 1 SP trong giỏ) lưu tại `D:\AI\_DIEU_PHOI\ket-qua-agy\LL-M34\anh`. Không merge, không push, không deploy, không mở web thật.

## task/LL-M40

### LL-M40 — Thêm thắt lưng nam khóa tự động lên l2lvn.com (29/12/2026)

- **Việc 1 (Nối mã Pancake):** Thêm bảng nối dùng chung `web/src/lib/ma-pancake.ts` (`TL-KV-XT` ↔ `TL-KTD` · `Khóa vàng dây xanh thẫm`; `TL-KD-DE` ↔ `TL-KTD` · `Khóa đen dây đen`, không size; so mã không phân biệt hoa thường, bỏ khoảng trắng đầu cuối; mã cũ `SKU|Màu|Size` giữ nguyên; mã lạ như `XD-CN-KC-NA` bị bỏ qua). Áp dụng tại cả 4 chỗ: `web/lib-server/pancake.ts` (`phanTichMaBienThe`, `layTonKhoPancake` và `taoDonPancake` tìm `search` theo mã Pancake khi thuộc bảng nối, nhận cả `display_id`/`custom_id`), `web/functions/api/pancake-webhook.ts` (`skuTuMaBienThe`), `web/src/lib/don-thuc-te.ts` (`docDonPancakeTho`).
- **Việc 2 (Hiển thị & kiểm tra `giao-dien.json`):**
  - `web/src/lib/san-pham.ts`: thêm màu `'khóa vàng dây xanh thẫm': '#1B2A4A'`, `'khóa đen dây đen': '#1C1410'`; đổi mô tả danh mục Thắt lưng thành `Thắt lưng nam da bò, khóa tự động, dây không đục lỗ.`.
  - `web/src/components/Header.astro`: đổi mô tả mục con `"Xem tất cả thắt lưng"` thành `Khóa tự động, dây không đục lỗ`; tinh chỉnh khoảng đệm ngang thanh điều hướng desktop để 5–6 nhóm menu nằm gọn trên 1 hàng từ `1024px` đến `1440px`.
  - `web/public/_redirects`: gỡ dòng `/danh-muc/that-lung /tim-kiem 302`, giữ nguyên các dòng khác.
  - `web/src/pages/san-pham/[sku].astro`: ô tóm tắt `"Chất liệu"` hiển thị đúng `Dây da bò, khóa thép không gỉ` riêng danh mục Thắt lưng (sản phẩm khác giữ nguyên `Da bò cao cấp`); đổi dòng ghi chú đo dây sang `Dùng cho vòng bụng tối đa 105 cm; kéo tới nấc vừa eo.` kèm liên kết `Xem cách đo thắt lưng`; rút gọn vế kích thước trong mô tả SEO khi vượt 160 ký tự để giữ trọn cụm `miễn phí giao hàng toàn quốc.`.
  - `web/src/pages/huong-dan-size.astro`: chỉ sửa đúng 2 dòng mục 4c (đo vòng eo khóa tự động + nhãn `Vòng bụng tối đa`, giá trị `105 cm (dây dài 115 cm)`). `web/src/pages/index.astro`: khi cửa hàng chưa có sản phẩm giày/dép, đổi nhãn liên kết ở khối cửa hàng sang `Hướng dẫn đo vòng eo thắt lưng →`. Toàn bộ `web/src` không còn câu hứa cắt dây thắt lưng.
  - Không sửa `web/src/data/giao-dien.json`, giữ nguyên mọi `data-ll-id`. Kiểm tra thực tế các khóa định vị theo thứ tự phần tử trong `giao-dien.json` ở `390px` và `1440px`: **không bị lệch sang mục khác**.
  - Lưu ý báo Claude: giữ nguyên toàn bộ trang chính sách theo yêu cầu; do `coDanhMucCanHuongDanSize()` bật `true` khi có sản phẩm `that-lung`, trang `/chinh-sach/doi-tra` tự hiện lại mục `"Đổi size"` có sẵn trong `chinh-sach.ts`.
- **Việc 3 & Kiểm tra:**
  - Cập nhật số liệu sản phẩm trong test (`9 SP / 16 mẫu mã / tổng tồn 1.515`, `5` nhóm menu hover, sản phẩm cuối `TL-KTD`) và bổ sung unit test cho cả 4 điểm nối mã Pancake (giỏ 2 mẫu thắt lưng + 1 ví, mã thường/hoa + khoảng trắng, mã lạ `XD-CN-KC-NA` bị bỏ qua, thắt lưng hết tồn trên Pancake `remain_quantity = 0` bị chặn đặt dù CSV tồn 500).
  - `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **40 trang** (exit 0).
  - `npm test`: đạt **198/198** (`0 fail`, `0 skipped`, exit 0).
  - `NODE_PATH="D:/AI/Game-App chill chill/node_modules" node tests/e2e/san-pham-di-dong.mjs`: đạt **110/110** (exit 0).
  - `NODE_PATH="D:/AI/Game-App chill chill/node_modules" node tests/e2e/bien-the-mau.mjs`: đạt **22/22** (exit 0).
  - `tests/e2e/giao-dien.mjs` (qua máy chủ tĩnh nội bộ trên `web/dist` do `astro preview` bị sandbox chặn cổng con): đạt **23/23** (exit 0).
  - Kiểm tra giao diện Chromium ở `390px`, `1024px`, `1280px`, `1440px`: đạt **16/16** (menu 1 dòng không vỡ, 2 nút mẫu cao `44px` không tràn chữ, bấm đổi mẫu cập nhật đúng 11/9 ảnh & URL `?mau=`, 0 tràn ngang, 0 lỗi console). Không gọi Pancake thật, không tạo đơn thật, không push/merge.

## task/LL-M42

### LL-M42 — Video và ưu đãi cho thắt lưng, trang chủ hiện đủ sản phẩm (29/12/2026)

- **Việc 1 (Video & khối giới thiệu theo mẫu ở `/san-pham/tl-ktd`):**
  - Thêm `web/src/data/video-theo-mau.json` và hàm tra cứu `web/src/lib/video-theo-mau.ts` (`TL-KTD`: `Khóa vàng dây xanh thẫm` → `tl-ktd-khoa-vang-doc.mp4`, `Khóa đen dây đen` → `tl-ktd-khoa-den-doc.mp4`; `lookbook` → `tl-ktd-2-mau-doc.mp4`).
  - Cập nhật `web/tools/chep-anh.mjs`: thu thập và chép cả video từ `products.csv` lẫn `video-theo-mau.json` (tổng 5 video đang dùng); nếu thiếu bất kỳ tệp video nào trong `products/anh/` thì báo lỗi rõ tên tệp và dừng build (exit 1).
  - Bổ sung `GIOI_THIEU_SP['TL-KTD']` trong `web/src/lib/gioi-thieu-sp.ts` (nhãn `"Thắt Lưng Khóa Tự Động"`, chỉ số ảnh `0/8/7/6` cho khóa vàng và `0/7/6/5` cho khóa đen, đủ 4 điểm I–IV và dải 4 thông số, không hứa cắt dây, không từ cấm).
  - Cập nhật `GioiThieuSanPham.astro`, `scripts/gioi-thieu-sp.ts` và `pages/san-pham/[sku].astro`: khi đổi mẫu màu (hoặc mở trang qua `?mau=`, kể cả trước khi khối giới thiệu được cuộn tới tải lười), tự đổi video, poster `.webp` và 4 ảnh tròn theo đúng mẫu; nếu đang phát thì dừng ngay, trả về trạng thái chờ (`cho`), đặt thanh tiến độ về `0%`, giữ `preload="none"`. Các sản phẩm không khai báo video theo màu giữ nguyên hành vi.
- **Việc 2 (Lookbook trang chủ):**
  - Cập nhật `web/src/lib/lookbook.ts`: thêm mục `"Thắt Lưng"` (`TL-KTD`, video `tl-ktd-2-mau-doc.mp4`, ảnh bìa `tl-ktd-2-mau-doc.webp`) ở cuối danh sách (sau 6 mục ví); chuẩn hóa `posterVideo` tổng quát cho mọi tệp `-doc.mp4` có ảnh `.webp` cùng tên, bỏ so khớp cứng `vi-nguyen-mieng-doc`.
- **Việc 3 (Mục "Tuyển chọn mới nhất" trang chủ):**
  - Thêm hàm thuần `xepTuyenChonTrangChu` tại `web/src/lib/tuyen-chon-trang-chu.ts`: xuất đúng 10 thẻ theo thứ tự `VD-NM (Nâu bò)`, `VD-SV (Xanh Navy)`, `VN-SB (Đen)`, `VN.UW.N01`, `VNU.D01`, `VNU.D02`, `TL-KTD` khóa vàng, `TL-KTD` khóa đen, `TD.D01`, `CD-LT`; SKU mới chưa khai báo tự nối tiếp theo nhóm `ví nam → ví nữ → thắt lưng → còn lại`; SKU đã gỡ tự mất; hết hàng vẫn hiện kèm nhãn `"Tạm hết hàng"`; cấp `view-transition-name` duy nhất cho từng thẻ (2 thẻ `TL-KTD` không trùng).
  - Thêm prop biến thể `thuGon` / `tachMau` cho `TheSanPham.astro` (và `ratGon` cho `NhanUuDaiCuoiNam.astro`) chỉ bật tại trang chủ: từ `768px` trở lên lưới 4 cột khe `16px`, hàng cuối 2 thẻ tự canh giữa; trên điện thoại giữ 2 cột, khung ảnh vuông (`1:1`), chữ/nhãn ưu đãi/nút vàng (`min-h-11`) không tràn hoặc cắt chữ ở bề rộng thẻ `168–197px`; tất cả ảnh thẻ tải lười (`loading="lazy"`). Không đổi thẻ ở trang danh mục, tìm kiếm, sản phẩm liên quan; giữ nguyên 3 ví cho `DonThucTeCotPhai`, giữ nguyên thứ tự `<section>`, mọi `data-ll-id` và không sửa `giao-dien.json`.
- **Kiểm tra & Nghiệm thu:**
  - `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **40 trang** (exit 0).
  - `npm test`: đạt **244/244** (`0 fail`, `0 skipped`, exit 0).
  - E2E `tests/e2e/giao-dien.mjs`: đạt **23/23** (exit 0).
  - E2E `tests/e2e/gioi-thieu-sp.mjs` (kèm 2 ca mới đổi mẫu thắt lưng khi đang phát và trước khi tải lười / mở `?mau=`): đạt **23/23** (exit 0).
  - E2E `tests/e2e/bien-the-mau.mjs`: đạt **22/22** (exit 0).
  - Kiểm tra giao diện Chromium trên `/` và `/san-pham/tl-ktd` ở đủ 6 kích thước `390`, `768`, `1024`, `1280`, `1440`, `1920px`: đạt **14/14** (`overflow = 0`, 0 tràn chữ/nhãn/nút, hàng cuối 2 thẻ canh giữa chuẩn xác, hộp xem Lookbook mục Thắt Lưng phát đúng `tl-ktd-2-mau-doc.mp4`). Không push, không merge, không đụng secret.

#### Vòng sửa 1 — sau soát chéo (29/12/2026)

- **Điểm 1 (Chặn CI khi chạy `npm test` trước `npm run build`):** `web/tests/ll-m42-video-va-tuyen-chon.test.mts` gọi `t.skip('Chạy npm run build trước.')` khi chưa có `dist/index.html`; đã rà toàn bộ tệp không còn chỗ nào đọc `dist/` hoặc `public/anh-sp` khi chưa tạo. Đã kiểm chứng tạm đổi tên `web/dist` → chạy `npm test` → đạt **231 pass / 0 fail / 14 skipped** (exit 0) → trả `web/dist` lại.
- **Điểm 2 (Chống đua bất đồng bộ khi đổi mẫu lúc `v.play()` đang chờ):** Thêm biến phiên `phienPhat` trong `web/src/scripts/gioi-thieu-sp.ts` (tăng ở đầu `batDau` và trong `__gtDatLaiVideo`, bỏ qua `thuKhongTieng`, `.catch`, `henKiemTra` và hẹn giờ `250 ms` nếu phiên đã đổi). Bổ sung ca E2E mới vào `web/tests/e2e/gioi-thieu-sp.mjs` (giữ chậm phản hồi `tl-ktd-khoa-vang-doc.mp4`, rê chuột, đổi sang `Khóa đen dây đen`, đợi `> 1 s`: đã xác nhận đỏ trước khi sửa và xanh sau khi sửa — video mẫu mới đứng yên ở trạng thái `cho`, không tự tải/phát).
- **Điểm 3 (Giữ nguyên hành vi ảnh mặc định cho SKU không có `bangVideoTheoMau`):** `web/src/components/GioiThieuSanPham.astro` chỉ lấy `bienThe[0]` khi SKU có `bangVideoTheoMau`; các SKU khác giữ đúng `anhBiaMacDinh = sp.anh[0]` và truyền `undefined` cho tên màu vào `chonChiSoAnhDiem` để chọn `anhNauBo` theo tên tệp ảnh đầu (kể cả trên `/mua/*`).
- **Điểm 4 (Không làm mất SKU tách màu khi đổi tên màu trong CSV):** `web/src/lib/tuyen-chon-trang-chu.ts` lọc nhóm chưa khai báo theo `skuDaXuat` (chỉ đánh dấu SKU đã thực sự xuất thẻ); thêm 1 ca unit test (xác nhận đỏ trước khi sửa, xanh sau khi sửa). Không sửa lỗi 1 và lỗi 5 theo đúng yêu cầu phiếu.
- **Kiểm tra Vòng sửa 1:**
  - `ASTRO_TELEMETRY_DISABLED=1 PUBLIC_DUNG_API_DON=1 npm run build`: đạt **40 trang** (exit 0).
  - `npm test` (sau build): đạt **245/245** (`0 fail`, `0 skipped`, exit 0).
  - E2E `tests/e2e/gioi-thieu-sp.mjs` (qua máy chủ tĩnh nội bộ trên `web/dist`): đạt **24/24** (exit 0).
  - E2E `tests/e2e/bien-the-mau.mjs`: đạt **22/22** (exit 0).
  - `git diff --check`: đạt. Không push, không merge, không đụng secret.
