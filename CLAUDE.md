# L&L LUXURY AND LIFESTYLE — Website l2lvn.com

> Tách từ bản nền 2Dragon Leather (04/12/2026), nay là thương hiệu riêng. Không đưa tên, logo, màu 2Dragon vào nội dung cho khách, kể cả khẩu hiệu "Sự kết hợp… La Pelle" (chủ shop bỏ 11/12/2026). Chủ shop chốt 11/12: các dòng chữ nhỏ ghi "LUXURY AND LIFESTYLE" (không lặp "L&L" vì logo đã có); tiêu đề trang, SEO, mục pháp lý vẫn ghi đủ "L&L LUXURY AND LIFESTYLE".

## Thẻ dự án
- Mục tiêu: website bán đồ da L&L (ví da nam, ví da nữ, túi đựng tài liệu), phong cách Luxury Editorial tối giản. `docs/DU_AN.md` là bản mô tả cũ của 2Dragon, chỉ tham khảo tính năng.
- Stack: Astro 7 + Tailwind 4 (`web/`, khung sao từ TomcaShop38), dữ liệu `products/products.csv`, Cloudflare Pages dự án `l2lvn` (https://l2lvn.com, đang khóa `BAO_TRI=1`), đơn/yêu cầu → Google Sheets (Apps Script), payOS bật sau.
- Lệnh (trong `web/`): `npm install` → `npm run sua-loi-windows` (máy Windows này) · `npm run dev` · `npm run build` · `npm test` · `npm run test:e2e` (390/1280px).
- Đầu phiên đọc: `docs/HIEN_TRANG.md`, phần cuối `docs/nhat-ky.md`; `brand/` khi làm nội dung/giao diện.
- Không đọc/không đụng: `.env`, `web/dist/`, `web/.astro/`, `node_modules`, dữ liệu khách; logo L&L ở `logo/ll/` (chỉ dùng, không vẽ lại trừ khi được hỏi); `logo/xuat/` và `fanpage/` là của 2Dragon, không dùng cho L&L.
- Điểm dừng riêng: đăng bài/chạy quảng cáo thật; bật payOS; `git push`/deploy production (đẩy `main` là Cloudflare tự build); tắt `BAO_TRI`; đổi giá hoặc thông tin sản phẩm ngoài `products.csv`.
- MCP/công cụ: Playwright (kiểm giao diện), trình duyệt trong app (khảo sát web), skill `kiem-duyet-quang-cao-vn` / agent `kiem-duyet-qc`.

## Về shop
- Thương hiệu **L&L LUXURY AND LIFESTYLE**. Slogan, thông báo, màu: `web/src/lib/shop.ts` và `web/src/data/giao-dien.json`.
- Bán: 4 sản phẩm thật trong `products/products.csv` (1 ví nam nguyên khối, 2 ví nữ, 1 túi tài liệu).
- Khách: nam 23–50, nữ 20–45; mua dùng và làm quà; bán sỉ + quà tặng doanh nghiệp; cửa hàng tại Hà Nội + giao toàn quốc.
- Dịch vụ: khắc tên / miếng da tạo hình / in tag (đặt cọc, tính thêm), hộp quà + thiệp, thiết kế theo yêu cầu.

## Quy tắc bắt buộc
- **Bảng chỉnh trực quan:** chủ shop tự chỉnh qua `MO-TRINH-CHINH-SUA.bat`, lưu vào `web/src/data/giao-dien.json`. Đây là dữ liệu của chủ shop: **không ghi đè, không đặt lại**. Trang chủ và menu dùng mã cố định `data-ll-id` (khóa `id::…`): giữ nguyên mã khi đổi bố cục. Trang khác vẫn có thể lưu khóa theo thứ tự thẻ, đổi bố cục thì phải chuyển khóa theo.
- Giá, size, chất liệu, tồn tổng CHỈ lấy từ `products/products.csv`; màu, ảnh và tồn theo màu lấy từ `products/mau-anh.csv`. Thiếu thì hỏi chủ shop, không tự điền.
- Cập nhật dữ liệu sản phẩm qua bảng V2 và `CAP-NHAT-SAN-PHAM.bat`.
- Được ghi "da bò thật" (shop có chứng nhận). **Không** dùng: "100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất", "bền vĩnh viễn"; không bịa đánh giá, số đã bán, chứng nhận, công dụng.
- Xưng hô: gọi khách là "quý khách" hoặc "anh/chị"; tự xưng "L&L" hoặc "chúng tôi". Tiếng Việt có dấu.
- Giá: 1.290.000đ. Ngày: dd/mm/yyyy. Điện thoại: 0353 458 838.
- Không đưa lên Git: `.env`, khóa API, số tài khoản, dữ liệu khách hàng.

## Website (`web/`)
- Mobile-first (390px trước), kiểm cả 1280px. Font hỗ trợ tiếng Việt.
- Luôn có: nút Zalo + Messenger + Gọi nổi; COD (mặc định) + chuyển khoản QR; miễn phí ship, hỏa tốc tính phí riêng.
- Form địa chỉ dùng danh mục tỉnh/thành – phường/xã hiện hành (34 tỉnh).
- Trước khi báo xong: `npm run build` không lỗi + `npm test` + kiểm tra Playwright ở 390px và 1280px.

## Fanpage (`fanpage/`)
- Giọng văn sang trọng, tinh tế, kể chuyện nghề da; kết thúc bằng lời mời nhắn tin/ghé cửa hàng.
- Trước khi giao: chạy kiểm duyệt QC (agent `kiem-duyet-qc` hoặc skill `kiem-duyet-quang-cao-vn`).

## Cách làm việc
- Việc lớn: lập kế hoạch trước, chờ chủ shop duyệt.
- Commit theo mốc (xong trọn 1 tính năng/giai đoạn hoặc trước khi đổi công cụ), mô tả tiếng Việt, ghi 1 dòng `docs/nhat-ky.md`, cập nhật `docs/HIEN_TRANG.md`.
- Trả lời bằng tiếng Việt, ngắn gọn, giải thích thuật ngữ khi cần.
