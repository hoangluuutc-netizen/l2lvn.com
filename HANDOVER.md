# HANDOVER — 2Dragon Leather

> Bàn giao kết quả TASK 2DR-F1 trên nhánh `task/2DR-F1`.

- **Ngày giờ:** 03/12/2026
- **Agent:** (trống — 2DR-M4, 2DR-M5 đã gộp main)
- **Mã task:** 2DR-F1 — `.dieuphoi/TASK_2DR-F1.md`
- **Nhánh:** `task/2DR-F1`
- **Trạng thái:** Hoàn thành trọn vẹn phạm vi TASK 2DR-F1 (ảnh đại diện, 2 phương án ảnh bìa Mẫu C + ảnh xem trước điện thoại/máy tính, thiết lập Trang, kịch bản Messenger, lịch + 8 bài + 3 kịch bản video 2 tuần đầu, 3 mẫu quảng cáo). Đã tự kiểm tra kích thước ảnh, đọc trực quan trên giả lập 390px/máy tính và rà soát QC 0 vi phạm. Chưa commit được vì sandbox chặn ghi `.git` (`Unable to create '.git/index.lock': Permission denied`); Claude hoặc chủ shop commit trên nhánh `task/2DR-F1`. Chưa push, chưa merge, không đăng bài/quảng cáo thật.

## Đã làm (TASK 2DR-F1 — toàn bộ trong `fanpage/`)

1. **Ảnh đại diện (`fanpage/anh/anh-dai-dien.png`, 720×720):**
   - Xuất trực tiếp từ ảnh gốc `logo/xuat/avatar-bieu-tuong-1024.png` (không vẽ lại logo), nguồn xuất `fanpage/anh/nguon/anh-dai-dien.html`.
   - **Lý do chọn bản biểu tượng thay vì `avatar-co-chu-1024.png`:** khi Facebook cắt tròn và thu nhỏ còn 36–40px trên bảng tin, bình luận và Messenger, bản biểu tượng giữ hai rồng xanh – nâu và vầng trăng sắc nét, dễ nhận diện ngay; bản có chữ khiến biểu tượng nhỏ lại và dòng chữ sát mép tròn dưới dễ mờ, trong khi tên Trang luôn hiện cạnh ảnh đại diện.
2. **Hai phương án ảnh bìa Facebook 1640×624 & ảnh xem trước (`fanpage/anh/`):**
   - Đồng bộ tuyệt đối **Mẫu C · Rồng & Trăng** (`#1C1410`, `#5A3A20`, `#1E6B3A`, `#DCD66A`, `#F6EEDC`, font `Cormorant Garamond` + `Be Vietnam Pro`, đường khâu nét đứt, dùng biểu tượng gốc `logo/xuat/2dragon-bieu-tuong-nen-trong-suot.png`). Toàn bộ chữ chính & logo đặt gọn trong vùng an toàn giữa (`x: 295..1345`, `y: 30..412`), chừa trống góc dưới trái cho ảnh đại diện tròn.
   - **Phương án A (`fanpage/anh/anh-bia-a.png` · nguồn `anh-bia-a.html`):** *Rồng & Trăng · Hai mảng đối xứng* — cùng bố cục đầu trang web (vân da nâu + đường khâu bên trái, mảng xanh ngọc + vầng trăng khuyết SVG + hai rồng bên phải).
   - **Phương án B (`fanpage/anh/anh-bia-b.png` · nguồn `anh-bia-b.html`):** *Đêm Than & Đường Khâu Vàng* — phong cách tối giản sang trọng, cân giữa trên nền than ánh xanh ngọc nhẹ, dễ đọc ở mọi kích thước điện thoại.
   - **Xem trước giả lập (`fanpage/anh/nguon/xem-truoc.html` & `fanpage/anh/xem-truoc/`):** `bia-a-may-tinh.png`, `bia-a-dien-thoai.png` (390px), `bia-b-may-tinh.png`, `bia-b-dien-thoai.png` (390px). Kèm script xuất lại `fanpage/anh/nguon/xuat-anh.mjs`.
3. **Hướng dẫn thiết lập Trang (`fanpage/thiet-lap-trang.md`):**
   - Tên Trang, 4 phương án username, hạng mục chính/phụ, nút hành động (Gửi tin nhắn), Tiểu sử ngắn ≤ 101 ký tự (95 & 94 ký tự), mục Giới thiệu ≤ 255 ký tự (238 ký tự), mô tả chi tiết, địa chỉ/SĐT/giờ mở cửa, tab nên bật, câu chào Messenger và 8 bước tạo Trang dành cho người không rành kỹ thuật.
4. **Kịch bản Messenger (`fanpage/messenger/kich-ban.md`):**
   - Lời chào tự động (Instant reply), 7 câu hỏi thường gặp (giao hàng & kiểm hàng, đổi size, bảo hành & đổi trả, khắc tên & đặt cọc, quà doanh nghiệp, xem cửa hàng Hà Nội, thanh toán), 14 mẫu trả lời nhanh (`/gia`, `/ship`, `/kiemhang`, `/doisize`, `/doitra`, `/baohanh`, `/khacten`, `/hopqua`, `/doanhnghiep`, `/cuahang`, `/thanhtoan`, `/chuyenkhoan`, `/chotdon`, `/camon`) và tin nhắn vắng mặt ngoài giờ 18h00 – 8h00.
5. **Kế hoạch nội dung 2 tuần đầu (`fanpage/posts/2026-12/`):**
   - `lich.csv`: 11 tuyến nội dung (8 bài + 3 video ngắn), đủ cột ngày, thứ, giờ đăng, trụ cột, loại bài, chủ đề, ảnh cần chụp, tệp nội dung.
   - **8 bài đăng:** `01-gioi-thieu-thuong-hieu.md`, `02-vi-da-va-that-lung.md`, `03-giay-dep-tui-cap-da.md`, `04-khac-ten-ca-nhan-hoa.md`, `05-hop-qua-va-thiep.md`, `06-bao-quan-do-da.md`, `07-ghe-cua-hang-ha-noi.md`, `08-qua-tang-doanh-nghiep.md` — mỗi bài đều có mô tả `[ẢNH: ...]` chi tiết và lời mời nhắn tin/ghé cửa hàng.
   - **3 kịch bản video ngắn (Reels/TikTok 9:16):** `video-1-cham-vao-da-bo-that.md`, `video-2-khac-ten-len-da.md`, `video-3-ghe-cua-hang-thu-form.md` — mỗi kịch bản có 3 phương án Hook A/B/C, bảng phân cảnh, lời thoại, chữ trên màn hình và caption.
6. **Mẫu quảng cáo (`fanpage/ads/mau-quang-cao.md`):**
   - 3 mẫu (Nhận tin nhắn Messenger · Vào website · Quà tặng cá nhân hóa & doanh nghiệp), mỗi mẫu có 2 phương án văn bản chính, gợi ý tệp khách theo `docs/DU_AN.md` (nam 23–50, nữ 20–45, nhánh doanh nghiệp 26–50), điều kiện tiên quyết trước khi chạy và lưu ý kiểm duyệt. Chỉ là mẫu, không bật chạy.

## Chưa xong / Chờ chủ shop bổ sung

- Chủ shop tự chọn 1 trong 2 phương án ảnh bìa (`anh-bia-a.png` hoặc `anh-bia-b.png`) khi tạo Trang.
- Các vị trí đã đánh dấu `[CHỜ CHỦ SHOP]` trong tài liệu (chỉ điền khi có thông tin thật): họ tên người bán, link website chính thức (tạm `https://2dragon.pages.dev` chưa lên mạng), bảng giá & mức cọc khắc tên/cá nhân hóa, phí giao hỏa tốc nội thành Hà Nội, đơn vị vận chuyển & thời gian giao, tài khoản ngân hàng chuyển khoản, link Shopee/TikTok Shop, email liên hệ.
- Chụp ảnh/quay video sản phẩm thật thay cho các chỗ `[ẢNH: ...]` trước khi đăng bài hoặc bật quảng cáo.

## Lệnh kiểm tra đã chạy & kết quả

- `node fanpage/anh/nguon/xuat-anh.mjs` (Playwright Chrome cục bộ + HTTP nội bộ) → **Đạt**, xuất đủ 7 tệp PNG đúng kích thước: `anh-dai-dien.png` (720×720), `anh-bia-a.png` & `anh-bia-b.png` (1640×624), 4 ảnh xem trước (`1200×640` máy tính, `390×460` điện thoại).
- Mở kiểm tra trực quan toàn bộ 7 ảnh PNG → **Đạt**: font tiếng Việt rõ dấu, biểu tượng rồng gốc sắc nét, toàn bộ chữ chính và dải thông tin nằm gọn trong vùng an toàn điện thoại 390px và không bị ảnh đại diện tròn che khuất.
- Kiểm tra độ dài ký tự mục Tiểu sử / Giới thiệu trong `fanpage/thiet-lap-trang.md` → **Đạt**: Tiểu sử 95 và 94 ký tự (≤ 101), Giới thiệu ngắn 238 ký tự (≤ 255).
- Kiểm tra ánh xạ `fanpage/posts/2026-12/lich.csv` → **Đạt**: 11/11 dòng khớp tệp tồn tại và đều có mô tả `[ẢNH...]`.
- Rà soát QC tự động trên toàn bộ 15 tệp `.md`/`.csv` và 4 tệp `.html` trong `fanpage/` (từ cấm tuyệt đối, từ "xưởng", giá tiền cụ thể, thời gian giao bịa, thương hiệu cũ `TomcaShop`/`Cá Baby`/`bố mẹ`/`0948 999 433`, thông tin bịa) → **Đạt (0 vi phạm)**.
- `git add fanpage HANDOVER.md; git commit -m "2DR-F1: Hoàn thiện bộ ảnh và tài liệu Fanpage 2Dragon Leather"` → **Bị sandbox chặn** (`fatal: Unable to create 'D:/AI/Web-face page/2dragon/.git/index.lock': Permission denied`). Toàn bộ tệp đã sẵn sàng để commit trên nhánh `task/2DR-F1`.

## Rủi ro & lưu ý cho bước nghiệm thu

1. **Không đăng bài hoặc bật quảng cáo khi còn `[CHỜ CHỦ SHOP]` và dữ liệu mẫu:** cần chờ chủ shop bổ sung thông tin thật và ảnh/video sản phẩm thật.
2. **Link website tạm:** tài liệu giữ đúng quy tắc ghi chú `https://2dragon.pages.dev` là bản tạm chưa lên mạng; khi website lên mạng chính thức và có đường dẫn `m.me/<username>`, cần cập nhật đồng bộ cả hai phía (Fanpage và `web/src/lib/shop.ts`).
3. **Chưa commit do sandbox chặn ghi `.git`:** toàn bộ tệp thuộc `fanpage/` và `HANDOVER.md` đang nằm gọn trên nhánh `task/2DR-F1` (không chạm `web/`, `logo/`, `products/`, `brand/`, `.env*`). Gợi ý lệnh commit khi nghiệm thu: `git add fanpage HANDOVER.md && git commit -m "2DR-F1: Hoàn thiện bộ ảnh và tài liệu Fanpage 2Dragon Leather"`. Không push, không merge.
