# Dự án: Website + Fanpage 2Dragon Leather — "Đồ Da Chất Thật"

> Bản mô tả 1 trang, viết 02/12/2026 từ `docs/cau-hoi-website.md`. **Chờ chủ shop duyệt** trước khi dựng.

## Mục tiêu
Website bán đồ da bò thật mang phong cách **sang trọng, tinh tế, độc lạ**, để: (1) khách lẻ từ sàn TMĐT/quảng cáo đặt mua trên điện thoại,
(2) khách mua quà và doanh nghiệp đặt số lượng/khắc tên, (3) khách Hà Nội ghé cửa hàng. Kèm bộ nhận diện Fanpage cùng phong cách.

## MVP (7 tính năng) — tiêu chí nghiệm thu
1. **Trang chủ thương hiệu** (câu chuyện xưởng, rồng 2Dragon, 8 danh mục, sản phẩm nổi bật) — Lighthouse điện thoại ≥ 90, đúng 390/1280px.
2. **Danh mục + trang sản phẩm**: biến thể màu (ví/thắt lưng/cặp 3 biến thể), **size giày/dép** + bảng size, giá gốc gạch & giá sau giảm, ảnh + video — mọi giá/size lấy từ `products.csv`.
3. **Giỏ hàng + đặt hàng 3 bước**: miễn phí ship mặc định, tùy chọn **giao hỏa tốc (phí riêng)**, thêm **hộp quà + thiệp**, COD/chuyển khoản QR — đơn về Google Sheets, trang cảm ơn + tra cứu đơn.
4. **Cá nhân hóa**: chọn khắc tên / miếng da tạo hình / in tag + ghi nội dung → báo giá & **đặt cọc** qua Zalo (không thu COD phần này) — yêu cầu về Sheets riêng.
5. **Doanh nghiệp & sỉ**: trang giới thiệu quà tặng doanh nghiệp + form báo giá (số lượng, ngân sách, in logo, hạn giao) — về Sheets, báo Zalo/email.
6. **Niềm tin & chính sách**: chứng nhận da bò thật, cửa hàng + bản đồ, kiểm tra hàng khi nhận, đổi size (khách chịu ship), đổi trả 3 ngày lỗi NSX, bảo hành 3 tháng, bảo mật — đủ thông tin người bán theo luật TMĐT.
7. **Nội dung & SEO**: hướng dẫn chọn size, cách bảo quản đồ da, nút "Mua trên Shopee/TikTok", đánh giá thật từ sàn (khi có quyền dùng), Meta Pixel, sitemap, schema Product.

Kèm: **Fanpage** (ảnh bìa, ảnh đại diện từ logo gốc, giới thiệu Trang, kịch bản Messenger, lịch nội dung + bài mẫu, mẫu quảng cáo) — kiểm duyệt QC trước khi giao.

## Ngoài phạm vi (giai đoạn này)
Tài khoản khách, mã giảm giá, đánh giá do khách tự viết trên web, bảng giá sỉ công khai, kết nối API vận chuyển, đa ngôn ngữ. payOS: viết sẵn (như TomcaShop38), bật khi có khóa.

## Stack (1 dòng lý do)
Astro 7 + Tailwind 4, web tĩnh trên **Cloudflare Pages** (chung tài khoản, kho GitHub mới `2dragon`) — tái dùng nền TomcaShop38 đã chạy ổn, nhanh trên 4G, miễn phí.
Đơn/yêu cầu → Google Sheets qua Apps Script; payOS qua Pages Functions khi bật. Tạm chạy ở `2dragon.pages.dev`.

## Dữ liệu chính
| Bảng | Cột chính |
| --- | --- |
| `products/products.csv` | sku, tên, danh mục, giá bán, giá gốc, biến thể (màu \| size), chất liệu, tồn kho theo biến thể, ảnh, video, mô tả |
| Sheet **Đơn hàng** | mã đơn, khách, địa chỉ, sản phẩm, hỏa tốc, hộp quà, thanh toán, trạng thái |
| Sheet **Cá nhân hóa** | mã yêu cầu, sản phẩm, kiểu (khắc/tag/tạo hình), nội dung, tiền cọc, trạng thái |
| Sheet **Doanh nghiệp** | công ty, người liên hệ, SL, ngân sách, in logo, hạn, trạng thái |

## Màn hình
Trang chủ · Danh mục (8) · Sản phẩm · Giỏ hàng · Đặt hàng · Cảm ơn · Tra cứu đơn · Cá nhân hóa · Quà tặng doanh nghiệp · Cửa hàng & liên hệ · Câu chuyện thương hiệu · Hướng dẫn chọn size · Bảo quản đồ da · Chính sách (5) · 404.

## Giả định của Claude (chủ shop sửa nếu sai)
- "Quà tặng da" làm thành **bộ sưu tập quà** (gom sản phẩm có hộp quà) chứ không phải danh mục riêng → tổng 7 danh mục + 1 bộ quà.
- Câu chữ dùng "da bò thật" vì shop có chứng nhận; **không** dùng "100%", "tốt nhất", "cao cấp nhất". Lưu bản chụp chứng nhận để hiện trên web.
- Xưng hô: thay phiên "anh/chị" và "2Dragon kính chào quý khách" theo từng khối nội dung (không đổi ngẫu nhiên khi tải trang — tránh rối và khó kiểm duyệt).
- Thiết kế: khảo sát **2 thương hiệu quốc tế + 2 thương hiệu Việt Nam** về đồ da, rồi làm **3 mẫu trang chủ** theo logo hai rồng (xanh rêu – nâu da – ánh trăng) để chọn; làm bản nguyên bản, không sao chép.

## Còn thiếu (cần chủ shop gửi trước khi lên mạng thật)
Họ tên người bán (cá nhân) · danh sách sản phẩm + ảnh/video · bảng size giày/dép · ảnh chứng nhận da · bảng giá khắc/tag + mức cọc · phí giao hỏa tốc · đơn vị vận chuyển + thời gian giao · link Shopee/TikTok/Fanpage · ngân hàng nhận chuyển khoản.

## Lộ trình
1. Khởi tạo kho + khung (sao từ TomcaShop38) → 2. khảo sát 4 thương hiệu + 3 mẫu giao diện → 3. dựng web (dữ liệu mẫu) → 4. Fanpage → 5. lên `2dragon.pages.dev` + kiểm thử → 6. thay dữ liệu thật, bật Sheets/Pixel/payOS.
