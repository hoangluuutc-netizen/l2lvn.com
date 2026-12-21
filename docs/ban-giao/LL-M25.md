# Bàn giao LL-M25 — Live Prestige Feed

- **Ngày:** 21/12/2026 · **Nhánh:** `task/LL-M25` (worktree `l2lvn.com-LL-M25`)
- **Trạng thái:** Hoàn tất theo phiếu `.dieuphoi/TASK_LL-M25.md`, đã kiểm unit test và build.

## Đã làm

1. **Sửa lỗi gốc ảnh sản phẩm `"/"`:**
   - Nguyên nhân gốc: `/du-lieu-sp.json` xuất `bienThe[i].anh` là **chuỗi** (`string | null`), nhưng `web/functions/api/don-thuc-te.ts` giữ nguyên `bienThe` mà không chuẩn hóa thành mảng; khi `anDanhDonHangKieu1` đọc `bienThe.anh[0]` đã lấy ký tự đầu `'/'` của đường dẫn `/anh-sp/...`.
   - Đã chuẩn hóa mảng ảnh trong `web/functions/api/don-thuc-te.ts` và bổ sung `layAnhHopLe()` trong `web/src/lib/don-thuc-te.ts` (khớp màu biến thể không dấu, thiếu ảnh màu thì fallback về ảnh đầu sản phẩm, không bao giờ trả `'/'`).
   - Dùng `thuocTinhAnh` cỡ nhỏ cho ảnh đơn ở SSR (`DonThucTeCotPhai.astro`, `LookbookDiDong.astro`, `HopThoaiLookbookVaDon.astro`) và kiểm tra đường dẫn hợp lệ ở script client.

2. **Tương tác Facebook thật (ẩn danh Kiểu 1, không thời gian, không nội dung bình luận/link/ảnh đại diện):**
   - Mở rộng `web/lib-server/facebook-feed.ts`: gọi Meta Graph `/{FB_PAGE_ID}/posts?fields=reactions.summary(total_count).limit(25){name},comments.summary(total_count).filter(stream).limit(25){from},shares&limit=10` lấy danh sách người `like` / `comment` và tổng `reactions` / `comments` / `shares`, bỏ qua chính Fanpage. Giữ nhánh Pancake Pages (nhận diện hội thoại `COMMENT` → `comment`, thẻ/loại `share` → `share`).
   - Mở rộng `anDanhNguoiTheoDoiFbKieu1` và `chuanHoaHanhDongFb` hỗ trợ 4 loại hành động (`like`, `comment`, `share`, `follow`) với nhãn: `"đã thích bài viết của L&L"`, `"đã bình luận trên Fanpage"`, `"đã chia sẻ bài viết"`, `"đã theo dõi Fanpage"`.
   - Đổi khóa KV cache sang phiên bản mới (`feed:don_thuc_te_k1_v2`, `feed:fb_tuong_tac_k1_v2`, `feed:fb_thong_ke_v2`, `feed:tong_nguoi_mua_v1`) và Edge Cache `?cache=k1-v3`.

3. **Trộn xen kẽ & bỏ thời gian:**
   - `tronXenKeDonVaFanpage` trộn tỷ lệ **2 đơn : 1 tương tác** và luân phiên loại hành động (`like` → `comment` → `share` → `follow`). Không có dữ liệu Facebook thì chỉ trả đơn, không chèn mục giả.
   - Bỏ hoàn toàn `thoiGianIso` và `thoiGianHienThi` khỏi `MucDonThucTe`, JSON trả ra từ `/api/don-thuc-te` và toàn bộ giao diện (desktop, ticker, bottom sheet).

4. **Thanh chạy liên tục như Live Model Lookbook:**
   - Desktop (`DonThucTeCotPhai.astro` + `global.css`): dải cuộn dọc vô tận (`.ll-feed-track`, nhân đôi danh sách, `translate3d(0, -50%, 0)`), dừng khi rê chuột / focus, `prefers-reduced-motion` đứng yên và cuộn tay được.
   - Điện thoại (`LookbookDiDong.astro` + `global.css`): ticker chạy ngang liên tục (`.ll-ticker-track`, không nhảy từng mục bằng `setInterval`), có ảnh nhỏ sản phẩm, bấm vẫn mở bottom sheet.
   - Script nạp `/api/don-thuc-te` trong `HopThoaiLookbookVaDon.astro` cập nhật vào dải qua `requestAnimationFrame` và bỏ qua vẽ lại khi danh sách không đổi để tránh giật.

5. **Bộ đếm tổng (`thongKe: { tong, daMua, thich, binhLuan, chiaSe }`):**
   - Tạo mới `web/lib-server/thong-ke-feed.ts` (không sửa `lib-server/pancake.ts`): `demSoNguoiDaMuaPancake` phân trang tối đa 10 trang (`page_size=100`), loại trạng thái `4, 5, 6, 7, 15`, gộp trùng theo SĐT chuẩn hóa trong bộ nhớ (không lưu/trả SĐT), cache KV 30 phút (lưu dự phòng 24 giờ); lỗi thì dùng cache cũ, không có thì bằng `danhSach.length`.
   - Cách tính `thongKe`:
     - `thich` = `fan_count` của Fanpage + tổng `reactions.summary.total_count` của tối đa 10 bài viết gần đây.
     - `binhLuan` = tổng `comments.summary.total_count` của các bài gần đây.
     - `chiaSe` = tổng `shares.count` của các bài gần đây.
     - `tong` = `daMua + thich + binhLuan + chiaSe`.
   - Giao diện hiển thị số nguyên chính xác + dòng phụ `"người đã mua & tương tác"` (bỏ chữ `"đang hoạt động"`, không làm tròn, không thêm `"+"`).

6. **Test & tài liệu:**
   - Mở rộng `web/tests/don-thuc-te-va-bo-cuc-3cot.test.mts` kiểm ảnh thật (không `'/'` và tồn tại trong `public/anh-sp`), không có `thoiGian*` trong JSON, trộn 2:1 luân phiên hành động, không có FB thì không có mục fanpage, tổng = cộng 4 thành phần, ẩn danh và lọc chính Fanpage, HTML build có thanh chạy liên tục và không có `"đang hoạt động"`.
   - Bổ sung mục **"Bước 6 — Bật dữ liệu Facebook cho Live Prestige Feed"** trong `docs/huong-dan-pancake.md`.

## Tệp đã sửa / thêm mới

- Thêm mới: `web/lib-server/thong-ke-feed.ts`, `docs/ban-giao/LL-M25.md`
- Sửa:
  - `web/src/lib/don-thuc-te.ts`
  - `web/lib-server/facebook-feed.ts`
  - `web/functions/api/don-thuc-te.ts`
  - `web/src/components/DonThucTeCotPhai.astro`
  - `web/src/components/LookbookDiDong.astro`
  - `web/src/components/HopThoaiLookbookVaDon.astro`
  - `web/src/styles/global.css`
  - `web/tests/don-thuc-te-va-bo-cuc-3cot.test.mts`
  - `docs/huong-dan-pancake.md`

## Lệnh đã chạy & kết quả

- `cd web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm run build`: **đạt** (32 trang build thành công).
- `cd web; npm test`: **đạt 178/178** (29 suites, 0 lỗi, 0 bỏ qua).
- Không chạy e2e/dev server theo quy định phiếu.

## Rủi ro & lưu ý cho nghiệm thu

- **Dữ liệu Facebook thật trên Cloudflare Pages:** Hiện chưa có `FB_PAGE_ID` / `FB_PAGE_ACCESS_TOKEN` trên môi trường live nên `danhSachFanpage` sẽ rỗng và phần đếm tương tác Facebook bằng `0` cho đến khi chủ shop khai báo biến theo `docs/huong-dan-pancake.md` (Bước 6).
- **Giới hạn phân trang `soNguoiDaMua`:** `demSoNguoiDaMuaPancake` đọc tối đa 10 trang × 100 đơn = 1.000 đơn gần nhất để tránh vượt giới hạn thời gian/subrequest của Cloudflare Functions. Nếu shop vượt 1.000 đơn, số đếm sẽ phản ánh tập khách trong 1.000 đơn gần nhất (có thể mở rộng thành đồng bộ cộng dồn KV ở đợt sau nếu cần).
- **Số lượt thích (`thich`):** Đang cộng `fan_count` (lượt thích trang) + tổng reactions của 10 bài gần đây; nếu một người vừa thích trang vừa thả cảm xúc bài viết sẽ được tính ở cả hai tổng theo đúng mô tả phiếu.

## Vòng 2 — sửa theo rà soát Codex (21/12/2026)

### Đã làm

1. **Không tạo tương tác giả (`web/lib-server/facebook-feed.ts`):** Bỏ hành động mặc định `follow` / `PANCAKE_PAGE_ACTION` trong `layTuongTacPancakePages`. Chỉ tạo mục khi có bằng chứng rõ: hội thoại loại `COMMENT` hoặc thẻ chứa `comment`/`bình luận`/`cmt` → `comment`; thẻ chứa `share`/`chia sẻ` → `share`; thẻ chứa `like`/`thích` → `like`; thẻ chứa `follow`/`theo dõi` → `follow`. Hội thoại `INBOX` hoặc không xác định không có thẻ phù hợp bị bỏ qua.
2. **Token Meta Graph qua header (`web/lib-server/facebook-feed.ts`, `web/lib-server/thong-ke-feed.ts`):** Chuyển `layThongKeFanpageMeta` và `layTuongTacBaiVietMeta` sang gửi header `Authorization: Bearer <token>`, bỏ `access_token` khỏi URL. Giữ query string cho Pancake (`api_key`, `page_access_token`) theo giới hạn API kèm chú thích không log URL.
3. **Bộ đếm người mua an toàn (`web/lib-server/thong-ke-feed.ts`, `web/functions/api/don-thuc-te.ts`):** `demSoNguoiDaMuaPancake` trả `{ ok: false }` nếu trang 2+ lỗi hoặc chạm giới hạn trang mà vẫn còn dữ liệu (không trả/cache số thiếu; API dùng cache cũ đầy đủ nếu có). Tăng giới hạn mặc định lên 20 trang (trần 25 trang) để tổng subrequest của `/api/don-thuc-te` luôn ≤ 40.
4. **Cache Facebook (`web/functions/api/don-thuc-te.ts`):** Chỉ ghi KV `feed:fb_tuong_tac_k1_v2` và `feed:fb_thong_ke_v2` khi upstream thành công; khi fallback giữ nguyên `luc` cũ trong KV (không kéo dài TTL dữ liệu lỗi/cũ).
5. **Timeout upstream (`web/lib-server/facebook-feed.ts`, `web/lib-server/thong-ke-feed.ts`):** Gắn `AbortSignal.timeout(4000)` cho mọi `fetch` tới Meta Graph, Pancake Pages và Pancake POS đếm người mua; khi timeout trả `{ ok: false }` để dùng cache cũ.
6. **Số đếm SSR trung tính (`web/src/components/DonThucTeCotPhai.astro`, `web/src/components/HopThoaiLookbookVaDon.astro`):** Bỏ fallback `feedHopNhat.length` làm số đếm ở SSR và client; mặc định hiển thị `—` và `Đang cập nhật`, chỉ cập nhật số khi API trả `thongKe.tong` hợp lệ (API lỗi giữ `—`).
7. **Marquee mượt & truy cập (`web/src/components/DonThucTeCotPhai.astro`, `web/src/components/LookbookDiDong.astro`, `web/src/components/HopThoaiLookbookVaDon.astro`, `web/src/styles/global.css`):** Bản sao thứ hai gắn `aria-hidden="true"` và `inert` (cùng `tabindex="-1"` cho liên kết bên trong); bỏ `gap` trên `.ll-feed-track` và chuyển thành `pb-2.5` trên từng bản sao để `translate3d(0, -50%, 0)` khớp tuyệt đối không giật; bổ sung `:focus-within` dừng ticker ngang.

### Tệp sửa Vòng 2

- `web/lib-server/facebook-feed.ts`
- `web/lib-server/thong-ke-feed.ts`
- `web/functions/api/don-thuc-te.ts`
- `web/src/components/DonThucTeCotPhai.astro`
- `web/src/components/LookbookDiDong.astro`
- `web/src/components/HopThoaiLookbookVaDon.astro`
- `web/src/styles/global.css`
- `web/tests/don-thuc-te-va-bo-cuc-3cot.test.mts`
- `docs/ban-giao/LL-M25.md`

### Lệnh đã chạy & kết quả (Vòng 2)

- `cd web; $env:ASTRO_TELEMETRY_DISABLED='1'; $env:PUBLIC_DUNG_API_DON='1'; npm run build`: **đạt** (32 trang).
- `cd web; npm test`: **đạt 185/185** (29 suites, 0 lỗi, 0 bỏ qua).
- Không chạy e2e/dev server theo quy định phiếu.
