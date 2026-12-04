# 2Dragon Leather — Website bán hàng & Fanpage

## Thẻ dự án
- Mục tiêu: website bán đồ da bò thật (ví, thắt lưng, giày, dép, túi tài liệu, cặp) + Fanpage, phong cách sang trọng – tinh tế – độc lạ. Mô tả: `docs/DU_AN.md`.
- Stack: Astro 7 + Tailwind 4 (`web/`, khung sao từ TomcaShop38), dữ liệu `products/products.csv`, Cloudflare Pages (`2dragon.pages.dev`), đơn/yêu cầu → Google Sheets (Apps Script), payOS bật sau.
- Lệnh (trong `web/`): `npm install` → `npm run sua-loi-windows` (máy Windows này) · `npm run dev` · `npm run build` · `npm test` · `npm run test:e2e` (390/1280px).
- Đầu phiên đọc: `docs/HIEN_TRANG.md`, phần cuối `docs/nhat-ky.md`; `brand/` khi làm nội dung/giao diện.
- Không đọc/không đụng: `.env`, `web/dist/`, `web/.astro/`, `node_modules`, dữ liệu khách; logo gốc `logo/` (chỉ dùng bản xuất trong `logo/xuat/`, không vẽ lại logo trừ khi được hỏi).
- Điểm dừng riêng: đăng bài/chạy quảng cáo thật; bật payOS; `git push`/deploy production; đổi giá hoặc thông tin sản phẩm ngoài `products.csv`.
- MCP/công cụ: Playwright (kiểm giao diện), trình duyệt trong app (khảo sát web), skill `kiem-duyet-quang-cao-vn` / agent `kiem-duyet-qc`.

## Về shop
- Thương hiệu **2Dragon Leather** — slogan "Đồ Da Chất Thật". Logo gốc: hai rồng xanh – nâu + trăng (`logo/xuat/`).
- Bán: ví da nam, ví da nữ, thắt lưng, giày, dép, túi đựng tài liệu, cặp da + bộ quà tặng. Da bò thật, có chứng nhận.
- Khách: nam 23–50, nữ 20–45; mua dùng và làm quà; bán sỉ + quà tặng doanh nghiệp; cửa hàng tại Hà Nội + giao toàn quốc.
- Dịch vụ: khắc tên / miếng da tạo hình / in tag (đặt cọc, tính thêm), hộp quà + thiệp, thiết kế theo yêu cầu.

## Quy tắc bắt buộc
- Giá, size, chất liệu, tồn kho CHỈ lấy từ `products/products.csv`. Thiếu thì hỏi chủ shop, không tự điền.
- Được ghi "da bò thật" (shop có chứng nhận). **Không** dùng: "100%", "tốt nhất", "số 1", "cao cấp nhất", "rẻ nhất", "bền vĩnh viễn"; không bịa đánh giá, số đã bán, chứng nhận, công dụng.
- Xưng hô: xen kẽ theo khối nội dung giữa "anh/chị" và "2Dragon kính chào quý khách"; 2Dragon tự xưng "2Dragon" hoặc "shop". Tiếng Việt có dấu.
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
