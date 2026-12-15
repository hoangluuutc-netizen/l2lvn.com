// Nội dung trang chính sách — L&L LUXURY AND LIFESTYLE
import { SHOP } from './shop.ts';

export interface TrangChinhSach {
  slug: string;
  ten: string;
  moTa: string;
  doan: { tieuDe?: string; y: string[] }[];
}

export const CHINH_SACH_TRANG: TrangChinhSach[] = [
  {
    slug: 'van-chuyen',
    ten: 'Giao hàng & kiểm tra hàng',
    moTa: 'Giao hàng hỏa tốc Hà Nội, miễn phí giao hàng toàn quốc, được kiểm tra hàng khi nhận.',
    doan: [
      {
        tieuDe: 'Giao hàng',
        y: [
          'LUXURY AND LIFESTYLE miễn phí giao hàng toàn quốc cho mọi đơn hàng.',
          'Giao hàng hỏa tốc nội thành Hà Nội: phí hỏa tốc do khách hàng tự thanh toán.',
          'Thời gian giao hàng dự kiến: nội thành Hà Nội 1–2 ngày; các tỉnh, thành khác 2–5 ngày; giao hỏa tốc nội thành Hà Nội trong ngày.',
          'Đơn vị vận chuyển và thời gian giao cụ thể của từng đơn được L&L xác nhận qua Zalo ngay khi lên đơn.',
        ],
      },
      {
        tieuDe: 'Kiểm tra hàng khi nhận',
        y: [
          'Quý khách được mở hộp kiểm tra đúng mẫu, đúng màu sắc và chất liệu đồ da cao cấp trước khi thanh toán.',
          'Anh/chị vui lòng quay video hoặc chụp ảnh lúc mở hộp để L&L hỗ trợ nhanh nhất nếu phát sinh vấn đề vận chuyển.',
        ],
      },
    ],
  },
  {
    slug: 'doi-tra',
    ten: 'Đổi trả & hoàn tiền',
    moTa: 'Đổi trả trong 3 ngày nếu lỗi nhà sản xuất hoặc giao nhầm mẫu; hoàn tiền qua chuyển khoản trong 3 ngày làm việc.',
    doan: [
      {
        tieuDe: 'Đổi trả sản phẩm lỗi',
        y: [
          'Đổi trả trong vòng 03 ngày kể từ khi nhận hàng nếu sản phẩm có lỗi từ nhà sản xuất hoặc giao nhầm mẫu.',
          `Cách yêu cầu: gọi hoặc nhắn Zalo ${SHOP.dienThoai} kèm mã đơn và ảnh/video lúc mở hộp.`,
          'Phí gửi trả sản phẩm lỗi hoặc giao nhầm mẫu do L&L chịu.',
        ],
      },
      {
        tieuDe: 'Hoàn tiền',
        y: [
          'Khi quý khách chọn trả hàng thay vì đổi sản phẩm khác, L&L hoàn tiền qua chuyển khoản ngân hàng trong vòng 03 ngày làm việc kể từ khi L&L nhận lại sản phẩm.',
          'Số tiền hoàn bằng số tiền quý khách đã thanh toán cho sản phẩm đó, bao gồm cả tiền đặt cọc (nếu có).',
        ],
      },
      {
        tieuDe: 'Đổi size',
        y: [
          'Giày, dép và thắt lưng được hỗ trợ đổi size trong tình trạng chưa qua sử dụng; quý khách chịu thêm phí vận chuyển phát sinh.',
          'Quý khách có thể tham khảo công thức đo chân chuẩn tỷ lệ người Việt tại trang Hướng dẫn chọn size trước khi đặt.',
        ],
      },
    ],
  },
  {
    slug: 'bao-hanh',
    ten: 'Bảo hành đồ da chất lượng cao',
    moTa: 'Bảo hành 12 tháng đồng nhất cho tất cả các sản phẩm đồ da cao cấp; không áp dụng đối với hư hỏng do tác động từ phía khách hàng.',
    doan: [
      {
        tieuDe: 'Chính sách bảo hành 12 tháng',
        y: [
          SHOP.sloganTruongTon,
          'Bảo hành 12 tháng đồng nhất cho tất cả các sản phẩm đồ da cao cấp của L&L, bao gồm ví da nam nguyên miếng, ví da nữ và túi đựng tài liệu.',
          'Phạm vi bảo hành bao gồm: lỗi kỹ thuật từ nhà sản xuất, đường chỉ may, kết cấu sản phẩm, khóa kéo và các lỗi bề mặt da phát sinh trong quá trình sử dụng thông thường.',
        ],
      },
      {
        tieuDe: 'Điều kiện loại trừ & tiếp nhận bảo hành',
        y: [
          'Điều kiện loại trừ — KHÔNG áp dụng bảo hành đối với các hư hỏng phát sinh do tác động từ phía khách hàng, bao gồm: làm trầy xước, cắt rách, đâm thủng bằng vật sắc nhọn; cố ý kéo giật hoặc dùng lực mạnh gây biến dạng/rách da; làm cháy hoặc để gần nguồn nhiệt cao; ngâm nước, để ẩm mốc kéo dài hoặc tiếp xúc hóa chất, mực, dung môi, chất tẩy ăn mòn; sử dụng sai mục đích, nhồi nhét quá tải; hoặc tự ý tháo sửa, can thiệp làm thay đổi kết cấu nguyên bản của sản phẩm.',
          'Da cao cấp có thể lên độ bóng và trầm màu tự nhiên theo hơi tay (patina) trong quá trình sử dụng — đây là đặc tính tự nhiên của chất liệu da, không phải lỗi sản phẩm.',
          `Khi cần hỗ trợ bảo hành trong thời hạn 12 tháng, quý khách chỉ cần gọi hoặc nhắn Zalo ${SHOP.dienThoai} kèm mã đơn hoặc hình ảnh sản phẩm.`,
        ],
      },
    ],
  },
  {
    slug: 'thanh-toan',
    ten: 'Thanh toán & đặt cọc',
    moTa: 'Chấp nhận chuyển khoản ngân hàng, tiền mặt khi nhận hàng (COD) hoặc thanh toán cọc trả trước qua mã QR.',
    doan: [
      {
        tieuDe: 'Các phương thức thanh toán được chấp nhận',
        y: [
          'Tiền mặt khi nhận hàng (COD) — quý khách kiểm tra sản phẩm trước khi thanh toán cho bưu tá.',
          'Chuyển khoản ngân hàng trực tiếp hoặc quét mã QR hiển thị sau khi hoàn tất đặt hàng.',
          'Thanh toán cọc trả trước qua mã QR — áp dụng cho sản phẩm khắc chữ cá nhân hóa hoặc đặt làm theo yêu cầu riêng.',
        ],
      },
      {
        tieuDe: 'Quy định đặt cọc đối với yêu cầu khắc chữ',
        y: [
          'Đơn có tổng số lượng từ 2 sản phẩm trở lên được giảm 50.000đ một lần cho cả đơn, áp dụng với sản phẩm cùng hoặc khác mã. Khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
          'Phí khắc tên là 50.000đ/sản phẩm khắc; hộp quà là 30.000đ/hộp. Với đơn COD có khắc tên, quý khách đặt cọc 200.000đ/sản phẩm khắc qua mã QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Với chuyển khoản toàn bộ, quý khách thanh toán tổng đơn qua mã QR, không thu cọc riêng.',
          'Khoản cọc hoàn theo chính sách đổi trả hiện hành của L&L.',
          `L&L gửi hình mô phỏng vị trí và kiểu chữ qua Zalo ${SHOP.dienThoai} để quý khách duyệt trước khi thực hiện.`,
        ],
      },
    ],
  },
  {
    slug: 'bao-mat',
    ten: 'Bảo mật thông tin',
    moTa: 'Cách LUXURY AND LIFESTYLE thu thập, lưu trữ và bảo vệ thông tin khách hàng.',
    doan: [
      {
        tieuDe: 'Thông tin thu thập & mục đích sử dụng',
        y: [
          'L&L thu thập họ tên, số điện thoại, địa chỉ nhận hàng, ghi chú, nội dung chữ khắc (nếu có) và ngày sinh (nếu quý khách cung cấp) để giao hàng, liên hệ về đơn hàng, hỗ trợ bảo hành, chăm sóc sau bán và gửi lời chúc, quà tặng.',
          'Thông tin được lưu trong Google Sheets do chủ shop quản lý và trên hạ tầng Cloudflare phục vụ website, xử lý đơn hàng.',
          'L&L lưu thông tin để hỗ trợ bảo hành và chăm sóc khách hàng cho đến khi quý khách yêu cầu xóa, trừ phần thông tin pháp luật yêu cầu lưu giữ.',
          'L&L chỉ gửi tin nhắn chúc mừng, ưu đãi cho quý khách đã đồng ý nhận; quý khách có thể từ chối bất cứ lúc nào.',
        ],
      },
      {
        tieuDe: 'Quyền của quý khách & phạm vi chia sẻ',
        y: [
          'Quý khách có thể yêu cầu xem, sửa thông tin, rút lại sự đồng ý hoặc yêu cầu xóa thông tin cá nhân.',
          `Để thực hiện yêu cầu, quý khách vui lòng gọi hoặc nhắn Zalo ${SHOP.dienThoai}, hoặc gửi yêu cầu tại cửa hàng: ${SHOP.phapLy.diaChiDayDu}.`,
          'L&L không bán thông tin cá nhân. L&L chia sẻ thông tin cần thiết với Meta qua Pixel để đo hiệu quả quảng cáo; với Pancake POS để xử lý đơn hàng và kho; với Google Sheets và email thông báo do chủ shop quản lý để tiếp nhận, theo dõi đơn; với Cloudflare để vận hành website; và với đơn vị vận chuyển để giao hàng.',
          'Meta Pixel ghi nhận lượt xem trang và thao tác mua như xem sản phẩm, thêm vào giỏ và bắt đầu thanh toán, cùng mã và tên sản phẩm hoặc giá trị đơn hàng. Pixel có thể sử dụng cookie của Meta. L&L không gửi tên người mua, số điện thoại hoặc địa chỉ cho Meta.',
          'Quý khách có thể hạn chế cookie bên thứ ba hoặc dùng trình chặn quảng cáo trong trình duyệt, đồng thời điều chỉnh cài đặt quảng cáo của Facebook.',
          'Thông tin đơn hàng gồm họ tên, số điện thoại, địa chỉ, sản phẩm và ghi chú được chuyển tới Pancake POS để xử lý đơn và kho.',
        ],
      },
    ],
  },
  {
    slug: 'khieu-nai',
    ten: 'Tiếp nhận & giải quyết khiếu nại',
    moTa: `Khiếu nại gửi qua email ${SHOP.phapLy.email}; L&L phản hồi trong ${SHOP.khieuNai.phanHoiTrong}.`,
    doan: [
      {
        tieuDe: 'Kênh tiếp nhận & thông tin cần cung cấp',
        y: [
          `Quý khách gửi khiếu nại qua email ${SHOP.phapLy.email}, tiêu đề ghi "Khiếu nại – [mã đơn hàng]".`,
          'Nội dung email vui lòng ghi mã đơn hàng, số điện thoại đặt hàng, mô tả vấn đề và đính kèm ảnh hoặc video sản phẩm.',
          `L&L dự kiến phản hồi trong ${SHOP.khieuNai.phanHoiTrong}.`,
        ],
      },
      {
        tieuDe: 'Các bước giải quyết',
        y: [
          'L&L tiếp nhận thông tin, kiểm tra đơn hàng và tình trạng sản phẩm, sau đó đề xuất hướng xử lý phù hợp như sửa, đổi hoặc hoàn tiền theo chính sách đổi trả và bảo hành.',
          'Hai bên trao đổi để thống nhất cách giải quyết. Nếu không đạt được thỏa thuận, quý khách có quyền yêu cầu hòa giải, gửi đề nghị đến cơ quan bảo vệ quyền lợi người tiêu dùng hoặc khởi kiện theo Luật Bảo vệ quyền lợi người tiêu dùng 2023.',
        ],
      },
    ],
  },
];
