# Kết nối 2 chiều website LUXURY AND LIFESTYLE (`l2lvn.com`) ↔ Pancake POS (Gói B)

- **Pancake Shop mục tiêu:** `https://pos.pancake.vn/shop/101133660/overview` (**Shop ID: `101133660`**)
- **Nguyên tắc vận hành:**
  - **Website ↔ Pancake POS (2 chiều):** Đơn hàng từ cả **Landing Page** (`/mua/vi-da-nguyen-mieng`, `/lp/vi-da-nguyen-mieng`) lẫn **Giỏ hàng / Đặt hàng** (`/dat-hang`) đi qua `/api/create-order` để đẩy thẳng lên **Pancake POS (`101133660`)**. Chiều ngược lại, **Webhook Pancake** cập nhật trạng thái đơn và tồn kho thực tế về **Cloudflare KV (`DON_KV`)** để web tự cập nhật tồn kho & tra cứu đơn.
  - **Google Sheet (chỉ theo dõi 1 chiều):** Nhận bản sao mỗi đơn hàng để bạn dễ xem báo cáo/đối chiếu. Sửa, xóa hoặc thay đổi trên Google Sheet **tuyệt đối không tác động ngược** lên Website hay Pancake POS; ngay cả khi Google Sheet lỗi tạm thời, đơn đã lên Pancake POS vẫn hoàn tất bình thường.

---

## Bước 1 — Tạo gian hàng & 13 mẫu mã chuẩn trên Pancake Shop `101133660`

Để Pancake nhận đúng sản phẩm khi khách đặt, **Mã mẫu mã (`Custom ID`)** của từng biến thể màu phải khớp theo chuẩn `SKU|MÀU|MAC-DINH`.

### Danh sách 7 sản phẩm / 13 mẫu mã (từ `products/products.csv` & `products/mau-anh.csv`)
| Mã SP | Tên sản phẩm | Danh mục | Giá bán | Các mã mẫu mã (`Custom ID`) |
|---|---|---|---:|---|
| `VD-NM` | Ví Nguyên Miếng - Unibody Wallet - Da Bò Sáp, Da Navy | Ví da nam | 490.000đ | `VD-NM|Xanh Navy|MAC-DINH` · `VD-NM|Nâu bò|MAC-DINH` · `VD-NM|Đen|MAC-DINH` |
| `VD-SV` | Ví Đứng Slim Vertical - Da Nappa | Ví da nam | 490.000đ | `VD-SV|Xanh Navy|MAC-DINH` · `VD-SV|Nâu sẫm|MAC-DINH` · `VD-SV|Đen|MAC-DINH` |
| `VN-SB` | Ví Ngang Slim Bifold - Da Nappa | Ví da nam | 490.000đ | `VN-SB|Xanh Navy|MAC-DINH` · `VN-SB|Nâu sẫm|MAC-DINH` · `VN-SB|Đen|MAC-DINH` |
| `TD.D01` | Túi Da Nam - Da bò cao cấp - Túi đựng tài liệu | Túi đựng tài liệu | 1.499.000đ | `TD.D01|Đen|MAC-DINH` |
| `VNU.D01` | Ví Da Nữ - Có ngăn khóa riêng tiện lợi | Ví da nữ | 390.000đ | `VNU.D01|Đen|MAC-DINH` |
| `VNU.D02` | Ví Da Nữ - Ví thẳng ngăn dài | Ví da nữ | 390.000đ | `VNU.D02|Đen|MAC-DINH` |
| `VN.UW.N01` | Ví Nguyên Miếng - Unibody Wallet - Vân Da Cá Sấu | Ví da nam | 490.000đ | `VN.UW.N01|Nâu sẫm|MAC-DINH` |

Tồn kho website được lưu chung trong `DON_KV` tại khóa `ton:_tat_ca`; dữ liệu tồn cũ dạng `ton:<SKU>|<màu>|<size>` vẫn được đọc khi chưa có khóa gộp. Ảnh sản phẩm là tệp tĩnh nên vẫn tải được khi `BAO_TRI=1`; các trang HTML và API vẫn đi qua middleware bảo trì.

`/api/ton-kho?lamMoi=1` chỉ buộc đồng bộ khi `PANCAKE_WEBHOOK_SECRET` đã cấu hình và khóa gửi qua `X-API-KEY` hoặc `khoa` khớp. Nếu chưa cấu hình bí mật, tham số này không bỏ qua nhịp đồng bộ 60 giây.

### Cách tạo nhanh (chọn 1 trong 2)
- **Cách 1 (Khuyến nghị — Đẩy tự động qua Open API):**
  1. Lấy **Shop API Key** trong Pancake POS (`101133660`) → **Cài đặt → Ứng dụng → Webhook/API → API Key**.
  2. Chạy lệnh trên máy (tuyệt đối không lưu khóa vào Git):
     ```powershell
     $env:PANCAKE_API_KEY="DAN_SHOP_API_KEY_CUA_BAN_VAO_DAY"
     npm --prefix web run pancake:day-san-pham
     ```
     Lệnh sẽ tự tạo các sản phẩm chưa có trên Shop `101133660` (đủ thuộc tính `Màu sắc`, 13 `Custom ID`, giá bán, mô tả, ảnh `l2lvn.com` và tồn kho) và tự bỏ qua sản phẩm đã tồn tại.
- **Cách 2 (Xem bảng thống kê Excel):** Chạy `npm --prefix web run pancake:thong-ke` để xuất bảng `products/THONG-KE-GIAN-HANG-PANCAKE-L2LVN.xlsx` (3 sheet: `SanPham`, `MauMa_Variations`, `CauHinh_GoiB_2Chieu`).

---

## Bước 2 — Tạo Cloudflare KV (`DON_KV`) cho đồng bộ 2 chiều

1. Vào **Cloudflare Dashboard → Storage & Databases → KV** → bấm **Create a namespace** → đặt tên `l2l-don-kv`.
2. Mở dự án Cloudflare Pages của **`l2lvn.com`** → **Settings → Functions → KV namespace bindings** → bấm **Add binding**:
   - **Variable name:** `DON_KV` *(viết hoa chính xác)*
   - **KV namespace:** chọn `l2l-don-kv` → **Save**.

---

## Bước 3 — Khai báo biến môi trường trên Cloudflare Pages

Mở dự án Pages của **`l2lvn.com`** → **Settings → Variables and Secrets** (môi trường **Production**):

| Tên biến | Giá trị | Loại |
|---|---|---|
| `PANCAKE_SHOP_ID` | `101133660` | Text |
| `PANCAKE_API_KEY` | *(Shop API Key lấy ở Bước 1)* | **Secret (Encrypt)** |
| `PANCAKE_WEBHOOK_SECRET` | *(Chuỗi bí mật dài tự đặt, ví dụ 32 ký tự ngẫu nhiên)* | **Secret (Encrypt)** |
| `APPS_SCRIPT_SECRET` | *(Chuỗi bí mật dùng chung với thuộc tính `BI_MAT` trong Apps Script)* | **Secret (Encrypt)** |
| `PUBLIC_ORDER_ENDPOINT` | *(URL Web app Apps Script hiện đang nhận đơn website)* | Text |
| `PUBLIC_DUNG_API_DON` | `1` | Text |

- Giữ URL `PUBLIC_ORDER_ENDPOINT` hiện tại để đơn website tiếp tục gửi theo dõi sang Google Sheet và webhook Pancake cập nhật trạng thái đơn.
- Sau khi lưu đủ biến và binding `DON_KV`, vào tab **Deployments** → bấm **Retry deployment** ở bản mới nhất để biến `PUBLIC_DUNG_API_DON=1` có hiệu lực trên toàn bộ giao diện web.

---

## Bước 4 — Bật Webhook 2 chiều trên Pancake POS

### Cập nhật Apps Script để Sheet nhận trạng thái Pancake

1. Trong Apps Script đang nhận đơn website, dán bản mới nhất của `docs/apps-script/Code.gs` vào tệp `Code.gs` và `docs/apps-script/DongBo.gs` vào tệp `DongBo.gs`, rồi lưu.
2. Vào **Cài đặt dự án → Thuộc tính tập lệnh**. Đặt `BI_MAT` bằng đúng giá trị `APPS_SCRIPT_SECRET` đã lưu trong Cloudflare; không ghi bí mật vào mã nguồn.
3. Chọn **Triển khai → Quản lý bản triển khai**, bấm biểu tượng chỉnh sửa ở Web app hiện tại, chọn **Phiên bản mới**, rồi **Triển khai**. Giữ nguyên URL Web app đang dùng trong `PUBLIC_ORDER_ENDPOINT`.
4. Kiểm tra biến `APPS_SCRIPT_SECRET` đã có trong môi trường Production của Cloudflare. Webhook cập nhật Sheet không cần thêm thông tin khách; Apps Script tìm đơn theo mã đơn website.

Trong Pancake POS (`https://pos.pancake.vn/shop/101133660/overview`) → **Cài đặt → Ứng dụng → Webhook/API → Webhook URL**:
- **URL:**
  ```text
  https://l2lvn.com/api/pancake-webhook?khoa=<PANCAKE_WEBHOOK_SECRET>
  ```
- **Loại sự kiện cần chọn:**
  - `orders` (đồng bộ trạng thái về `/tra-cuu-don` và cập nhật cột Trạng thái/tiền trong tab `Don hang`)
  - `variations_warehouses` (đồng bộ tồn kho từng mẫu mã về `/api/ton-kho` để web cập nhật tự động)

---

## Bước 5 — Kiểm tra 1 đơn thử & tắt khẩn cấp

1. Vào `https://l2lvn.com/mua/vi-da-nguyen-mieng`, đặt 1 đơn thử (ghi chú `[DON THU]`), kiểm tra:
   - Đơn xuất hiện ngay trong **Pancake POS Shop `101133660` → Đơn hàng**, đủ tên, SĐT, địa chỉ 34 tỉnh/xã mới, mẫu màu, giảm combo/mã `LL838` (`total_discount`), `cod` và mã đơn `LL...`.
   - Đổi trạng thái đơn trên Pancake → kiểm tra tại `https://l2lvn.com/tra-cuu-don` thấy cập nhật trạng thái mới.
   - Đổi tồn kho thử 1 mẫu màu trên Pancake → kiểm tra `https://l2lvn.com/api/ton-kho` thấy số tồn kho mới.
2. **Tắt khẩn cấp:** Xóa `PANCAKE_API_KEY` nếu muốn ngừng đẩy POS ngay, hoặc xóa `PUBLIC_DUNG_API_DON` rồi redeploy để quay về chế độ cũ.

---

## Bước 6 — Bật dữ liệu Facebook cho Live Prestige Feed

Mặc định, nếu chưa khai báo biến Facebook thì Live Prestige Feed chỉ hiển thị đơn hàng thật từ Pancake POS và đặt phần đếm tương tác Facebook bằng `0`.

### Biến môi trường cần thêm trên Cloudflare Pages (Production)
| Tên biến | Giá trị | Loại |
|---|---|---|
| `FB_PAGE_ID` | ID số của Fanpage L&L | Text |
| `FB_PAGE_ACCESS_TOKEN` | Page Access Token dài hạn (Meta Graph API) | **Secret (Encrypt)** |
| `PANCAKE_PAGE_ID` | *(Tùy chọn)* ID trang trên Pancake Pages | Text |
| `PANCAKE_PAGE_ACCESS_TOKEN` | *(Tùy chọn)* Page Access Token trên Pancake Pages | **Secret (Encrypt)** |
| `PANCAKE_PAGE_TAG` | *(Tùy chọn)* Nhãn lọc khách tương tác trên Pancake Pages | Text |

- **Quyền token Meta Graph cần có:** `pages_read_engagement` và `pages_show_list` (dùng Page Access Token; không lưu token vào Git).
- **Cách kiểm tra sau khi lưu biến và redeploy:**
  1. Mở `https://l2lvn.com/api/don-thuc-te`.
  2. Xác nhận `danhSach` có trường `anh` dạng `/anh-sp/<tệp>.webp`, không có trường `thoiGian*`.
  3. Xác nhận `danhSachFanpage` có các mục `like` / `comment` (và `share` nếu nguồn Pancake Pages có thẻ) đã ẩn danh Kiểu 1, và `thongKe` trả đúng `{ tong, daMua, thich, binhLuan, chiaSe }`.
