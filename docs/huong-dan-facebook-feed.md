# Bật dữ liệu Facebook cho Live Prestige Feed

> Tách từ hướng dẫn Pancake (LL-M25, 21/12/2026).

---

## Bật dữ liệu Facebook cho Live Prestige Feed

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
