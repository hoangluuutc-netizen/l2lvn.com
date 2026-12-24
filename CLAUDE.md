@AGENTS.md

# L&L LUXURY AND LIFESTYLE — phần thêm cho Claude Code

> Stack, lệnh, vùng cấm, luật chung nằm ở `AGENTS.md` (nạp ở dòng đầu). Tệp này chỉ giữ thương hiệu, điểm dừng riêng và phần dành cho Claude.
> Tách từ bản nền 2Dragon Leather (04/12/2026), nay là thương hiệu riêng. Không đưa tên, logo, màu 2Dragon vào nội dung cho khách, kể cả khẩu hiệu "Sự kết hợp… La Pelle" (chủ shop bỏ 11/12/2026). Chủ shop chốt 11/12: các dòng chữ nhỏ ghi "LUXURY AND LIFESTYLE" (không lặp "L&L" vì logo đã có); tiêu đề trang, SEO, mục pháp lý vẫn ghi đủ "L&L LUXURY AND LIFESTYLE".

## Thẻ dự án (phần thêm)
- Phong cách Luxury Editorial tối giản. `docs/DU_AN.md` là bản mô tả cũ của 2Dragon, chỉ tham khảo tính năng.
- Web thật: Cloudflare Pages dự án `l2lvn` (https://l2lvn.com), **đã mở cho khách từ 10/12/2026** (`BAO_TRI=0`). payOS bật sau.
- Đầu phiên đọc: `docs/HIEN_TRANG.md`, phần cuối `docs/nhat-ky.md`; `brand/` khi làm nội dung/giao diện.
- Logo L&L ở `logo/ll/`: không vẽ lại trừ khi được hỏi.
- Điểm dừng riêng: đăng bài/chạy quảng cáo thật; bật payOS; `git push`/deploy production (đẩy `main` là Cloudflare tự build); đổi `BAO_TRI`; đổi giá hoặc thông tin sản phẩm ngoài `products.csv`.
- MCP/công cụ: Playwright (kiểm giao diện), trình duyệt trong app (khảo sát web), skill `kiem-duyet-quang-cao-vn` / agent `kiem-duyet-qc`.

## Về shop
- Thương hiệu **L&L LUXURY AND LIFESTYLE**. Slogan, thông báo, màu: `web/src/lib/shop.ts` và `web/src/data/giao-dien.json`.
- Bán: theo `products/products.csv` (8 mã lúc 24/12/2026: 3 ví nam, 3 ví nữ, 1 túi tài liệu, 1 cặp laptop).
- Khách: nam 23–50, nữ 20–45; mua dùng và làm quà; bán sỉ + quà tặng doanh nghiệp; cửa hàng tại Hà Nội + giao toàn quốc.
- Dịch vụ: khắc tên / miếng da tạo hình / in tag (đặt cọc, tính thêm), hộp quà + thiệp, thiết kế theo yêu cầu.

## Quy tắc bắt buộc (ngoài `AGENTS.md`)
- Giá, size, chất liệu, tồn tổng CHỈ lấy từ `products/products.csv`; màu, ảnh và tồn theo màu lấy từ `products/mau-anh.csv`. Thiếu thì hỏi chủ shop, không tự điền.
- Cập nhật dữ liệu sản phẩm qua bảng V2 và `CAP-NHAT-SAN-PHAM.bat`.
- Được ghi "da bò thật" (shop có chứng nhận). Không bịa công dụng.
- Tự xưng "L&L" hoặc "chúng tôi".
- Không đưa lên Git: `.env`, khóa API, số tài khoản, dữ liệu khách hàng.

## Website (`web/`)
- Font hỗ trợ tiếng Việt.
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
