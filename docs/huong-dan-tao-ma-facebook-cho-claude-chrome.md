# Hướng dẫn cho Claude in Chrome: lấy mã Fanpage L&L và gắn vào web l2lvn.com

> Người gửi: chủ shop L&L. Mục đích: để khung "Live Prestige Feed" trên trang chủ l2lvn.com hiện người đã thích / bình luận bài viết Fanpage và cộng vào con số tổng.
> Web đã lập trình xong, chỉ thiếu 2 biến trên Cloudflare: `FB_PAGE_ID` và `FB_PAGE_ACCESS_TOKEN`.

## Quy tắc khi làm (Claude in Chrome đọc trước)

- Làm trong Chrome của chủ shop, tài khoản Facebook của chủ shop (là quản trị viên Fanpage L&L).
- **Chủ shop tự làm** các bước: đăng nhập, nhập mật khẩu / mã xác minh, bấm "Tiếp tục với tư cách…" để cấp quyền, **sao chép và dán mã truy cập (token)**. Claude chỉ mở trang, chỉ chỗ bấm, đọc kết quả.
- **Không** đọc to, chép ra khung chat hay lưu token ở bất kỳ đâu ngoài ô Secret của Cloudflare. Khi màn hình hiện token, chỉ nói "mã đã hiện ở ô …, anh/chị bấm nút sao chép".
- Tạo ứng dụng Meta mới (bước 1) là tạo một mục mới trong tài khoản: hỏi chủ shop "Đồng ý tạo ứng dụng tên `L&L Web Feed` không?" trước khi bấm Tạo.
- Không bật quảng cáo, không thay đổi cài đặt Fanpage, không gửi ứng dụng đi xét duyệt (App Review). Ứng dụng để ở chế độ Development là đủ vì chủ shop là quản trị viên.
- Gặp màn hình lạ, yêu cầu thanh toán, hoặc bước khác hướng dẫn: dừng lại và hỏi chủ shop.

---

## Bước 1 — Tạo ứng dụng Meta (làm một lần)

1. Mở `https://developers.facebook.com/apps`. Nếu chưa có tài khoản nhà phát triển, trang sẽ mời đăng ký: chủ shop tự xác nhận.
2. Bấm **Tạo ứng dụng (Create app)** → hỏi chủ shop đồng ý → đặt tên `L&L Web Feed`.
3. Trường hợp sử dụng (use case): chọn mục liên quan **quản lý mọi thứ trên Trang (Manage everything on your Page)**. Nếu không có, chọn **Khác (Other)** → loại **Doanh nghiệp (Business)**.
4. Tạo xong, ghi lại **App ID** (số, không phải bí mật). Trong *Cài đặt ứng dụng → Cơ bản* có **App Secret**: **không** mở/hiện nó ra.

## Bước 2 — Lấy mã của Fanpage qua Graph API Explorer

1. Mở `https://developers.facebook.com/tools/explorer/`.
2. Bên phải, ô **Ứng dụng Meta (Meta App)**: chọn `L&L Web Feed`.
3. Ô **Người dùng hoặc Trang (User or Page)**: chọn **Lấy mã truy cập Trang (Get Page Access Token)**.
4. Ô **Quyền (Permissions)**: thêm đủ 3 quyền:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_read_user_content`
5. Bấm **Generate Access Token** → cửa sổ Facebook hiện ra → chủ shop chọn **Fanpage L&L**, bấm cho phép.
6. Quay lại ô **User or Page**, chọn lại đúng tên **Fanpage L&L** (để mã đổi thành mã của Trang, không phải mã cá nhân).

## Bước 3 — Đổi sang mã dài hạn (không hết hạn sau 1–2 giờ)

1. Bên cạnh ô Access Token bấm biểu tượng **(i)** → **Mở trong Công cụ gỡ lỗi mã (Open in Access Token Tool)**. Trang `https://developers.facebook.com/tools/debug/accesstoken/` mở ra.
2. Kéo xuống cuối, bấm **Gia hạn mã truy cập (Extend Access Token)** → chủ shop có thể phải nhập lại mật khẩu (chủ shop tự nhập).
3. Mã mới hiện ra (mã người dùng dài hạn). Chủ shop bấm sao chép.
4. Quay lại Graph API Explorer, dán mã này vào ô **Access Token** (chủ shop dán), ở ô truy vấn gõ:

   ```
   me/accounts?fields=id,name,access_token
   ```

   bấm **Submit**.
5. Kết quả có một mục `"name": "<tên Fanpage L&L>"`. Ghi lại:
   - `id` của mục đó → đây là **FB_PAGE_ID** (chỉ là số, được phép đọc ra).
   - `access_token` của mục đó → đây là **FB_PAGE_ACCESS_TOKEN** (mã Trang dài hạn). **Không đọc ra.** Chủ shop bôi đen và sao chép riêng.
6. Kiểm tra nhanh: dán mã Trang đó vào `https://developers.facebook.com/tools/debug/accesstoken/` → bấm Debug. Cần thấy:
   - Type: **Page**
   - Expires: **Never** (Không bao giờ)
   - Scopes có `pages_read_engagement`, `pages_read_user_content`.
   Nếu Expires không phải Never: làm lại Bước 3.

## Bước 4 — Gắn vào Cloudflare

1. Mở `https://dash.cloudflare.com` (chủ shop đăng nhập nếu cần).
2. Vào **Workers & Pages** → chọn dự án **l2lvn** → tab **Settings (Cài đặt)** → **Variables and Secrets (Biến và bí mật)**.
3. Chọn môi trường **Production**. Bấm **Add (Thêm)** hai lần:

   | Tên biến | Loại | Giá trị |
   |---|---|---|
   | `FB_PAGE_ID` | Text (Văn bản) | số `id` ở Bước 3.5 |
   | `FB_PAGE_ACCESS_TOKEN` | **Secret (Encrypt)** | mã Trang ở Bước 3.5 — **chủ shop tự dán** |

   Không sửa hay xóa các biến khác đang có (ví dụ `PANCAKE_API_KEY`…).
4. Bấm **Save (Lưu)**.
5. Vào tab **Deployments (Triển khai)** → dòng Production mới nhất → menu **⋯** → **Retry deployment (Triển khai lại)**. Chờ trạng thái **Success** (~2–3 phút).

## Bước 5 — Kiểm tra trên web

1. Chờ thêm khoảng 15 phút (web lưu đệm dữ liệu Facebook 15 phút).
2. Mở `https://l2lvn.com/api/don-thuc-te`. Tìm đoạn `"thongKe"`:
   - `"thich"` lớn hơn 0 → đã lấy được dữ liệu Facebook.
   - `"danhSachFanpage"` có các mục dạng `"hienThiKhach": "Anh N.V.A."`, `"hanhDong": "like"` hoặc `"comment"` → đã có người hiện xen kẽ.
3. Mở `https://l2lvn.com` trên máy tính: cột phải "Live Prestige Feed" có dòng "đã thích bài viết của L&L" xen giữa các đơn, con số trên cùng lớn hơn trước.

Báo lại cho chủ shop: đã làm đến bước nào, `thich` / `binhLuan` / `chiaSe` đang là bao nhiêu (các con số này được phép đọc ra), và có lỗi gì không.

## Nếu gặp lỗi

- **`thich` vẫn 0 sau 15 phút:** kiểm tra lại Bước 3.6 (đúng mã loại Page, không hết hạn); kiểm tra tên biến gõ đúng chữ hoa; đã Retry deployment chưa.
- **Có `thich` nhưng `danhSachFanpage` rỗng:** Facebook đôi khi không trả tên người thả cảm xúc. Con số tổng vẫn đúng; không cần làm gì thêm.
- **Người chia sẻ không hiện từng người:** bình thường — Facebook không cho biết tên người chia sẻ, chỉ cộng vào tổng.
- **Sau này đổi mật khẩu Facebook hoặc gỡ quyền ứng dụng:** mã sẽ mất hiệu lực → làm lại Bước 2–4.
