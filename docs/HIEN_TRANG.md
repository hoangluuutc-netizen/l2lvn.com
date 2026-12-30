# Hiện trạng — L&L (l2lvn.com)

> Cập nhật: 29/12/2026.

## Đang ở đâu
- **29/12: LL-M43**: Ví Nguyên Miếng `VD-NM` niêm yết 990.000đ (trước 1.090.000đ), bán 290.000đ. Ví Ngang `VN-SB` vẫn niêm yết 1.090.000đ.
- **29/12: LL-M42** (chủ shop duyệt đẩy 29/12): thắt lưng niêm yết 765.000đ, bán 390.000đ; video theo mẫu khai báo ở `web/src/data/video-theo-mau.json`; trang chủ hiện đủ sản phẩm, thứ tự ở `web/src/lib/tuyen-chon-trang-chu.ts` (sản phẩm mới tự nối cuối nhóm). Giá niêm yết chưa từng là giá bán, cần rà theo luật khuyến mại.
- **29/12: LL-M41** (chủ shop duyệt đẩy 29/12): webhook tồn kho Pancake chỉ nhận số thật (trống thì giữ tồn cũ), cộng đủ các kho; đơn thực tế lấy món đầu tiên có bán trên web. Chưa có mẫu webhook Pancake thật để đối chiếu.
- **29/12: LL-M40** (chủ shop duyệt đẩy 29/12): thêm thắt lưng nam khóa tự động `TL-KTD` 390.000đ theo Pancake, 2 mẫu; nối mã Pancake `TL-KV-XT`, `TL-KD-DE` ở `web/src/lib/ma-pancake.ts` (thêm sản phẩm có mã khác dạng `SKU|Màu|Size` thì thêm dòng ở đây); shop KHÔNG cắt dây. Ảnh chưa có logo, thay khi hàng dập logo về.
- **25/12: LL-M39** (nhánh `task/LL-M39`, chưa gộp/đẩy, chờ chủ shop duyệt): nút "Nhắn Messenger để được tư vấn" dưới nút vàng ở 2 landing ví ngang, ví đứng; link có ref riêng từng mẫu cho Botcake. Chỉ nên đẩy khi bot đã bật thật hoặc có người trực.
- **25/12: LL-M35 + LL-M36 + LL-M37** (đã đẩy 25/12): landing mở vào trang SP có chọn màu; khối thông tin theo trang SP; VD-SV niêm yết 1.290.000đ (chỉ trên web; Pancake giữ giá bán 590.000đ là đúng, chủ shop chốt 25/12); điện thoại màn đầu 1 khung + khung đặt hàng toàn màn.
- **23/12: LL-M34** (nhánh `task/LL-M34`, chưa gộp/đẩy): bổ sung 3 trang chính sách mới (`/chinh-sach/gia`, `/chinh-sach/dieu-kien-cung-cap`, `/chinh-sach/quyen-nghia-vu`), cập nhật 6 trang chính sách hiện có, đổi địa chỉ chủ sở hữu sang Hà Nội (`Căn hộ 1904, Tòa HH03A, Tổ dân phố Thanh Hà 1, Xã Bình Minh, Thành phố Hà Nội`), sửa lỗi ghi đè dòng chủ sở hữu trên chân trang Landing Page, thêm khối Hỗ trợ trực tuyến ở `/lien-he` và thông báo đồng ý khi đặt hàng. `npm test` 196/196, build 38 trang, E2E `giao-dien.mjs` 23/23, `mua-lp.mjs` 30/30; chụp 26 ảnh nghiệm thu 390/1280px. Chờ Claude nghiệm thu và trình chủ shop.
- **23/12: LL-M32 Vòng 2** (nhánh `task/LL-M32`, đã đẩy 23/12, main 0ac74b3; tệp Excel gốc đã thay bằng bản đúng giá 23/12): đồng bộ 8 SKU từ bản sao Excel đã sửa; VN-SB `390.000đ`, VD-SV `590.000đ`, thêm CD-LT `2.500.000đ` vào Cặp da. Đã chép 3 ảnh CD-LT sang thư mục SKU mới, sửa ánh xạ mô tả ảnh VD-NM và VN-SB, bỏ redirect danh mục Cặp da; `npm test` 195/195, build 35 trang. Không chạy lệnh Pancake, không sửa Excel gốc.
- **22/12: LL-M29 + LL-M30 + LL-M31** (đã gộp `main`, đã đẩy): trang chủ và 3 landing tinh gọn theo phương án A+B (giữ 2 cột chạy hai bên, thu nhỏ); nhãn ưu đãi cuối năm −800.000đ giữ như cũ. Chưa rà mức giảm 1.090.000→290.000đ (~73%) theo luật khuyến mại.
- **21/12: LL-M28** (đã gộp `main`, chủ shop duyệt đẩy): landing `/mua/vi-dung-slim-vertical` (VD-SV, Xanh Navy). Chờ chủ shop bổ sung độ dày, khối lượng, hộp quà mặc định.
- **21/12: LL-M25** (đã gộp `main`, chủ shop duyệt đẩy 21/12): Live Prestige Feed có ảnh SP theo màu, thanh chạy liên tục (dọc desktop, ngang điện thoại), bỏ thời gian, xen kẽ like/bình luận/chia sẻ Facebook **chỉ khi có dữ liệu thật**, bộ đếm số đã thay bằng đồ thị tượng trưng (LL-M27, API vẫn trả `thongKe`). Cloudflare chưa có `FB_PAGE_ID`/`FB_PAGE_ACCESS_TOKEN` → hiện chỉ đơn hàng (hướng dẫn: `docs/huong-dan-facebook-feed.md`). Hai bộ e2e đỏ đã sửa ở LL-M26.
- **19/12: Bố cục trang chủ Desktop 3 cột & Mobile Phương án A + Đơn thật & Fanpage ẩn danh Kiểu 1**: cột trái `Live Model Lookbook`, cột phải `Live Prestige Feed` trộn 2:1 đơn thật Pancake POS và người đã thích/theo dõi Fanpage Kiểu 1 (không hiển thị thời gian; hỗ trợ `npm run fanpage:an-danh` + Pancake Pages API + Meta Graph `fan_count`/`followers_count`). Unit 175/175, build 32/32, QA Playwright 390/1280/1440px đạt.
- **17/12: LL-M22** (đã gộp `main`, chủ shop duyệt đẩy 17/12): mở landing vào thẳng form nhận hàng.
- **17/12: LL-M21** (đã gộp `main`, chủ shop duyệt đẩy 17/12): tên "Da Nappa" + landing `/mua/vi-ngang-slim-bifold`. Ảnh `anh-goc/VD-NM/den/7.png` (người mẫu, có dấu Gemini, ví gập ba) chưa đưa lên web; chạy lại `CAP-NHAT-SAN-PHAM.bat` sẽ tự thêm ảnh này.
- **16/12: LL-M20 đã chạy thật trên Sheet** (nhánh `task/LL-M20`, chưa gộp main, không đổi web). Còn chờ chủ shop đối chiếu dữ liệu và xem Sheet tự cập nhật sau 15 phút. Bưu tá/ngày sinh để trống (Pancake không trả); kênh Shopee/TikTok/Facebook chỉ đúng khi gắn Nguồn đơn bên Pancake.
- Đợt 1–4 rà soát đã hoàn tất trên các nhánh task; LL-M19 đang được chuẩn bị nghiệm thu, chưa commit/push.
- Web dùng Astro 7 + Tailwind 4; nhận đơn qua Pages Functions → Pancake POS, lưu bản theo dõi Google Sheet và dùng KV.
- LL-M18 đã tối ưu landing `/mua/vi-da-nguyen-mieng`, rút gọn đầu trang điện thoại, xử lý lưới sản phẩm lẻ và chuyển `/lp/` sang `/mua/`.
- CI mới chạy unit test và build. `npm ci --offline` đạt trên bản sao; `npm audit`/`npm audit fix` chưa lấy được dữ liệu registry trong sandbox.

## Việc tiếp theo
- Khi có mạng, chạy `npm audit` và `npm audit fix` (không `--force`), rà lại `docs/bao-mat-thu-vien.md`, rồi chạy test/build và thử công cụ nhập Excel bằng dữ liệu mẫu ở chế độ `--thu` nếu lockfile đổi.
- Kiểm tra thực tế redirect `/lp/*` giữ query string sau deploy Cloudflare.
- Thay ảnh còn dùng Gemini bằng ảnh sản phẩm thật trước khi quảng cáo.

## Còn tồn đọng
- Ảnh thật cho sản phẩm VN.UW.N01.
- Đánh giá khách hàng thật; không tạo nội dung thay khách.
- Tách hoặc giảm tải font Cormorant trên landing để giảm dung lượng tải ban đầu.
- Xác nhận luồng nhận đơn thật trên môi trường chủ shop theo hướng dẫn, không dùng đơn thật khi chạy E2E.
