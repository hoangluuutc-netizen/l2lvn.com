# Kết nối website 2Dragon với Pancake POS

> Hướng dẫn dành cho chủ shop. Chỉ bật sau khi đã xác nhận các mục **CẦN XÁC NHẬN** ở cuối.

## 1. Lấy API key và Shop ID

1. Trong Pancake POS, mở **Cài đặt → Ứng dụng → Webhook/API → API Key**.
2. Tạo **Shop API key** dành riêng cho website, sao chép và cất an toàn. Không gửi khóa qua chat, không dán vào mã nguồn hoặc nơi khách có thể xem.
3. Shop ID là mã số shop trong Open API. Tài liệu Pancake xác nhận có thể gọi `GET https://pos.pages.fm/api/v1/shops?api_key=<API_KEY>` để lấy danh sách shop và ID. Nhờ người phụ trách kỹ thuật thực hiện bước này; không đăng API key công khai.

## 2. Đặt mã sản phẩm và mẫu mã

Website lấy SKU, màu, size, giá và tồn kho gốc từ `products/products.csv`. Để nối đúng từng lựa chọn, trong Pancake tạo các mẫu mã (variation) tương ứng và điền **Custom ID** của từng mẫu theo mẫu:

```text
SKU|MÀU|SIZE
```

Ví dụ: `VIBO01|Nâu bò|MAC-DINH` cho sản phẩm không chọn size, hoặc `GIAY01|Đen|40` cho giày. Nếu sản phẩm không có màu hay size, dùng `MAC-DINH` ở vị trí đó, ví dụ `VIBO02|MAC-DINH|MAC-DINH`. Giữ nguyên chữ hoa/thường, dấu tiếng Việt, khoảng trắng và dấu `|` như SKU, màu, size trong CSV.

Mỗi tổ hợp SKU + màu + size phải có đúng một variation Custom ID. Giá bán variation trong Pancake cần trùng giá website; API tạo đơn tham chiếu variation ID và số lượng, còn giá dòng hàng lấy từ cấu hình variation POS. Ghi chú đơn cũng kèm giá website để shop đối chiếu.

## 3. Khai báo biến trên Cloudflare Pages

Trong Cloudflare, mở dự án Pages → **Settings → Variables and Secrets**. Thêm các biến ở môi trường Production (và Preview nếu cần kiểm tra riêng):

| Tên | Giá trị |
|---|---|
| `PANCAKE_API_KEY` | Shop API key vừa tạo, loại Secret |
| `PANCAKE_SHOP_ID` | ID số của shop |
| `PANCAKE_WEBHOOK_SECRET` | Chuỗi bí mật tự tạo dài, khó đoán |
| `PUBLIC_DUNG_API_DON` | Đặt `1` để bật luồng API; để trống để tắt |

Giữ `PUBLIC_ORDER_ENDPOINT` hiện tại để đơn tiếp tục được ghi vào Google Sheets. Sau khi sửa biến, chạy lại build/deploy Pages để biến `PUBLIC_` được đưa vào giao diện. Tắt khẩn cấp: xóa hoặc để trống `PUBLIC_DUNG_API_DON`, sau đó build/deploy lại. Khi chưa có `PANCAKE_API_KEY` hoặc `PANCAKE_SHOP_ID`, API vẫn ghi Google Sheets và không gửi Pancake.

## 4. Tạo KV cho chống trùng, tra cứu và tồn kho

1. Trong Cloudflare, mở **Workers & Pages → KV** và tạo namespace, ví dụ `2dragon-don`.
2. Mở dự án Pages → **Settings → Functions → KV namespace bindings**.
3. Thêm binding có tên chính xác `DON_KV`, chọn namespace vừa tạo và lưu.
4. Build/deploy lại Pages để binding có hiệu lực.

Không có binding này, API vẫn xử lý đơn và ghi Sheet/Pancake, nhưng chống trùng phía máy chủ, tra cứu trạng thái và tồn kho từ webhook sẽ không hoạt động. KV có thể phát sinh chi phí theo hạn mức/sử dụng Cloudflare; chủ shop kiểm tra bảng giá Cloudflare trước khi dùng.

## 5. Bật webhook Pancake

Trong Pancake POS mở **Cài đặt → Ứng dụng → Webhook/API → Webhook URL**. Khai báo URL:

```text
https://2dragon.pages.dev/api/pancake-webhook?khoa=<PANCAKE_WEBHOOK_SECRET>
```

Thêm request header `X-API-KEY` cùng giá trị bí mật nếu giao diện hỗ trợ; máy chủ chấp nhận bí mật ở tham số `khoa` hoặc header này. Chọn loại dữ liệu `orders` và `variations_warehouses`. Website lưu trạng thái đơn theo mã đơn ngoài `custom_id` và tồn kho theo mã mẫu mã.

## 6. Kiểm tra và tắt khẩn cấp

- Trước khi bật cho khách, cần một đơn thử được chủ shop cho phép, xác nhận Pancake nhận đúng người nhận, địa chỉ, variation, số lượng, giá, thanh toán, ghi chú và mã đơn ngoài.
- Nếu POS báo lỗi, API vẫn gửi đơn tới Google Sheets, đánh dấu `Chưa đẩy POS` trong dữ liệu gửi đi và trả kết quả thành công cho khách. Shop cần lên đơn Pancake thủ công từ Sheet.
- Để ngừng đẩy POS ngay, xóa `PANCAKE_API_KEY` hoặc `PANCAKE_SHOP_ID`; để tắt toàn bộ API mới, xóa `PUBLIC_DUNG_API_DON` rồi build/deploy lại.
- Pancake POS có thể tính phí theo gói; chủ shop tự kiểm tra gói và chi phí hiện hành với Pancake.

## CẦN XÁC NHẬN với Pancake trước khi bật

1. Shop API key có quyền tạo đơn và đọc danh sách sản phẩm/variation; Shop ID đã xác định đúng.
2. Custom ID của variation có thể dùng ổn định làm mã nối `SKU|MÀU|SIZE` và mã được trả trong webhook dữ liệu tồn kho.
3. Tạo đơn API có chấp nhận `shipping_address` chỉ có tên, SĐT, địa chỉ và `full_address` không có `province_id`/`commune_id` không. Website dùng địa giới mới cấp phường/xã, còn tài liệu mẫu Pancake minh họa ID riêng; không tự ánh xạ ID.
4. Ý nghĩa chính xác của `cod` và `cash` khi tạo đơn trực tiếp qua API; cần xác nhận phép gán COD/CK đang dùng.
5. `custom_id` ở đơn tạo bởi API có được gửi lại ở webhook `orders` để gắn trạng thái với mã đơn web không.
6. Giao diện webhook cho phép URL có query `khoa` và header `X-API-KEY` như hướng dẫn.

Tài liệu chính thức: [Authentication](https://pos.pancake.vn/developers/api/en/authentication), [Orders](https://pos.pancake.vn/developers/api/en/order), [Products & inventory](https://pos.pancake.vn/developers/api/en/product), [Receiving webhooks](https://pos.pancake.vn/developers/api/en/webhooks).
