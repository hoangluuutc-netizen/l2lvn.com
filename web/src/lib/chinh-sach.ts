// Nội dung trang chính sách — L&L LUXURY AND LIFESTYLE
import { SHOP } from './shop.ts';

export interface TrangChinhSach {
  slug: string;
  ten: string;
  tieuDe?: string;
  moTa: string;
  doan: { tieuDe?: string; y: string[] }[];
}

export const CHINH_SACH_TRANG: TrangChinhSach[] = [
  {
    slug: 'gia',
    ten: 'Chính sách giá',
    tieuDe: 'Chính sách giá',
    moTa: 'Giá bán đã bao gồm thuế và phí giao hàng tiêu chuẩn toàn quốc.',
    doan: [
      {
        tieuDe: 'Giá sản phẩm',
        y: [
          'Giá bán hiển thị bằng đồng Việt Nam (VNĐ) trên từng trang sản phẩm. "Giá niêm yết" là giá trước ưu đãi; "giá ưu đãi" là giá áp dụng khi đặt hàng.',
          'Giá hiển thị đã bao gồm thuế và phí giao hàng tiêu chuẩn toàn quốc.',
          'Phí giao hỏa tốc nội thành Hà Nội chưa gồm trong giá, do khách hàng tự thanh toán và được L&L báo trước khi giao.',
        ],
      },
      {
        tieuDe: 'Dịch vụ tùy chọn',
        y: [
          'Khắc tên (với sản phẩm có hỗ trợ): 50.000đ/sản phẩm khắc.',
          'Hộp quà: 30.000đ/hộp.',
          'Các khoản này chỉ tính khi quý khách chọn và được hiển thị trong tổng đơn.',
        ],
      },
      {
        tieuDe: 'Ưu đãi',
        y: [
          'Đơn có tổng số lượng từ 2 sản phẩm trở lên được giảm 50.000đ một lần cho cả đơn, áp dụng với sản phẩm cùng hoặc khác mã. Khoản giảm trừ vào tiền hàng trước phí khắc tên và hộp quà.',
          'Mã LL838 giảm 5% tiền hàng sau khi trừ khoản giảm 50.000đ (nếu có), không tính trên phí khắc tên và hộp quà; áp dụng từ 11/12/2026 đến hết 10/03/2027.',
        ],
      },
      {
        tieuDe: 'Thay đổi giá',
        y: [
          'Giá và chương trình ưu đãi áp dụng theo thông tin hiển thị trên website tại thời điểm đặt hàng. Đơn đã đặt thành công giữ nguyên giá.',
          'Website do L&L trực tiếp bán hàng, không thu phí dịch vụ của người bán khác.',
        ],
      },
    ],
  },
  {
    slug: 'dieu-kien-cung-cap',
    ten: 'Điều kiện & hạn chế cung cấp hàng hóa',
    tieuDe: 'Điều kiện & hạn chế cung cấp hàng hóa',
    moTa: 'Thời gian, khu vực, số lượng và các trường hợp hạn chế khi L&L cung cấp sản phẩm.',
    doan: [
      {
        tieuDe: 'Thời gian và khu vực',
        y: [
          `Website nhận đơn 24/7; L&L xác nhận và xử lý đơn trong khung giờ ${SHOP.gioLamViec}.`,
          'L&L giao hàng trong lãnh thổ Việt Nam. Giao hỏa tốc chỉ áp dụng trong nội thành Hà Nội.',
        ],
      },
      {
        tieuDe: 'Khách hàng và số lượng',
        y: [
          'Khách hàng từ đủ 18 tuổi được tự đặt hàng. Người dưới 18 tuổi đặt hàng khi có sự đồng ý của cha mẹ hoặc người giám hộ.',
          'Số lượng tối thiểu: 1 sản phẩm/đơn. Số lượng tối đa theo tồn kho tại thời điểm đặt.',
          'Đơn số lượng lớn hoặc dập logo doanh nghiệp: L&L xác nhận số lượng và thời gian trước khi nhận đơn.',
          'Sản phẩm khắc tên hoặc làm theo yêu cầu riêng: L&L chỉ thực hiện sau khi quý khách duyệt hình mô phỏng và đặt cọc theo chính sách thanh toán.',
        ],
      },
      {
        tieuDe: 'Trường hợp không cung cấp được hoặc gián đoạn',
        y: [
          'Nếu sản phẩm đã đặt không còn hàng, L&L liên hệ để quý khách đổi mẫu hoặc hủy đơn. Khi hủy đơn, L&L hoàn lại số tiền đã thanh toán trong 03 ngày làm việc kể từ khi xác nhận hủy.',
          'Việc nhận đơn hoặc giao hàng có thể tạm gián đoạn khi website bảo trì, gặp sự cố kỹ thuật hoặc có sự kiện bất khả kháng. L&L thông báo cho quý khách có đơn bị ảnh hưởng qua điện thoại hoặc Zalo.',
        ],
      },
    ],
  },
  {
    slug: 'quyen-nghia-vu',
    ten: 'Quyền & nghĩa vụ các bên',
    tieuDe: 'Quyền & nghĩa vụ các bên',
    moTa: 'Quyền và nghĩa vụ của L&L và khách hàng khi giao dịch trên website.',
    doan: [
      {
        tieuDe: 'L&L (chủ quản website, đồng thời là người bán)',
        y: [
          'Quyền: từ chối hoặc hủy đơn có thông tin sai hoặc có dấu hiệu gian lận; khi đó L&L báo cho quý khách và hoàn lại số tiền đã nhận trong 03 ngày làm việc kể từ khi xác nhận hủy.',
          'Nghĩa vụ với đơn hàng: cung cấp thông tin sản phẩm, giá và ưu đãi chính xác trước khi quý khách đặt; giao đúng hàng; bảo hành, đổi trả như đã công bố.',
          'Nghĩa vụ với website: duy trì website hoạt động ổn định; bảo vệ thông tin khách hàng; tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại; cung cấp thông tin cho cơ quan nhà nước có thẩm quyền theo quy định.',
        ],
      },
      {
        tieuDe: 'Khách hàng',
        y: [
          'Quyền: được cung cấp thông tin đầy đủ; kiểm tra hàng trước khi thanh toán khi nhận hàng (COD); được bảo vệ thông tin cá nhân; được đổi trả, bảo hành và khiếu nại theo chính sách và pháp luật.',
          'Nghĩa vụ: cung cấp thông tin nhận hàng chính xác; thanh toán đầy đủ; cung cấp ảnh hoặc video khi yêu cầu đổi trả, bảo hành; tuân thủ pháp luật và các chính sách công bố trên website.',
        ],
      },
    ],
  },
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
          'Đơn vị vận chuyển: VNPost (Bưu điện Việt Nam). Với đơn giao hỏa tốc nội thành Hà Nội, L&L báo đơn vị giao và mức phí cho quý khách trước khi giao.',
          'Phạm vi giao hàng: toàn quốc; giao hỏa tốc chỉ áp dụng trong nội thành Hà Nội.',
          'Đơn vị vận chuyển có trách nhiệm cung cấp thông tin tình trạng đơn hàng. Khi đơn giao chậm hoặc thất lạc, L&L làm việc với đơn vị vận chuyển và báo lại cho quý khách.',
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
          'Sau khi quý khách đã nhận hàng, L&L nhận đổi trả trong các trường hợp lỗi từ nhà sản xuất hoặc giao nhầm mẫu nêu trên. Sản phẩm khắc tên được đổi trả khi có lỗi, khắc sai nội dung đã duyệt hoặc giao nhầm.',
        ],
      },
      {
        tieuDe: 'Quy trình đổi trả',
        y: [
          '(1) Báo qua Zalo/điện thoại trong 3 ngày kể từ khi nhận hàng.',
          '(2) L&L xác nhận và hướng dẫn gửi trả.',
          `(3) Gửi sản phẩm về ${SHOP.diaChi}.`,
          '(4) L&L kiểm tra rồi đổi sản phẩm hoặc hoàn tiền theo thời hạn đã công bố.',
        ],
      },
      {
        tieuDe: 'Đổi ý khi nhận hàng',
        y: [
          'Quý khách đổi ý và không nhận hàng khi giao: L&L chịu phí giao tiêu chuẩn và phí hoàn hàng. Phí giao hỏa tốc quý khách đã chọn do quý khách thanh toán.',
          'Nếu đã thanh toán trước, L&L hoàn tiền trong 03 ngày làm việc kể từ khi nhận lại sản phẩm.',
          'Sản phẩm đã khắc tên theo nội dung quý khách duyệt: khi quý khách đổi ý, L&L không hoàn tiền đặt cọc. Nếu quý khách đã thanh toán toàn bộ, L&L hoàn phần còn lại sau khi trừ 200.000đ/sản phẩm khắc.',
        ],
      },
      {
        tieuDe: 'Hoàn tiền',
        y: [
          'Khi quý khách chọn trả hàng thay vì đổi sản phẩm khác, L&L hoàn tiền qua chuyển khoản ngân hàng trong vòng 03 ngày làm việc kể từ khi L&L nhận lại sản phẩm.',
          'Đơn hủy khi không có hàng gửi trả (hết hàng, thất lạc, L&L hủy đơn): hoàn tiền trong 03 ngày làm việc kể từ khi xác nhận hủy.',
          'Với sản phẩm lỗi hoặc giao nhầm mẫu, số tiền hoàn bằng số tiền quý khách đã thanh toán cho sản phẩm đó, bao gồm cả tiền đặt cọc (nếu có).',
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
          'Bảo hành 12 tháng đồng nhất cho tất cả các sản phẩm đồ da cao cấp của L&L, bao gồm ví da nam nguyên miếng, ví da nữ, túi đựng tài liệu và cặp da.',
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
          'Giá, phí dịch vụ tùy chọn và ưu đãi: xem Chính sách giá.',
          'Với đơn COD có khắc tên, quý khách đặt cọc 200.000đ/sản phẩm khắc qua mã QR; khoản cọc được trừ vào tổng đơn, phần còn lại thu khi nhận hàng. Với chuyển khoản toàn bộ, quý khách thanh toán tổng đơn qua mã QR, không thu cọc riêng.',
          'Khoản cọc được hoàn khi sản phẩm lỗi, khắc sai nội dung đã duyệt, giao nhầm hoặc L&L không cung cấp được hàng; không hoàn khi quý khách đổi ý sau khi sản phẩm đã khắc.',
          `L&L gửi hình mô phỏng vị trí và kiểu chữ qua Zalo ${SHOP.dienThoai} để quý khách duyệt trước khi thực hiện.`,
        ],
      },
      {
        tieuDe: 'Hoàn tiền',
        y: [
          'L&L hoàn tiền bằng chuyển khoản vào tài khoản quý khách cung cấp, trong 03 ngày làm việc kể từ khi nhận lại sản phẩm, hoặc kể từ khi xác nhận hủy đơn nếu không có hàng gửi trả. Tiền đặt cọc hoàn theo quy định đặt cọc ở trên.',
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
          'L&L thu thập họ tên, số điện thoại, địa chỉ nhận hàng, ghi chú và nội dung chữ khắc (nếu có) để giao hàng, liên hệ về đơn hàng và hỗ trợ bảo hành.',
          'Thông tin được lưu trong Google Sheets do chủ shop quản lý và trên hạ tầng Cloudflare phục vụ website, xử lý đơn hàng.',
          'L&L lưu thông tin đến khi hết thời hạn bảo hành của sản phẩm hoặc khi quý khách yêu cầu xóa, trừ phần thông tin pháp luật yêu cầu lưu giữ.',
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
      {
        tieuDe: 'Biện pháp bảo vệ & tiếp nhận yêu cầu',
        y: [
          'Website dùng kết nối mã hóa HTTPS. Tại L&L, chỉ chủ shop và người được giao xử lý đơn được truy cập dữ liệu đơn hàng; các bên nhận dữ liệu khác được nêu ở mục phạm vi chia sẻ.',
          'Quý khách có thể yêu cầu L&L ngừng sử dụng hoặc hạn chế xử lý thông tin của mình, ngoài phần pháp luật yêu cầu lưu giữ.',
          `Khiếu nại về thông tin cá nhân: gửi ${SHOP.phapLy.email}, tiêu đề "Bảo mật thông tin". L&L phản hồi trong ${SHOP.khieuNai.phanHoiTrong} và dự kiến giải quyết trong 7 ngày làm việc.`,
          'Trang chủ có thể hiển thị đơn hàng thực tế ở dạng ẩn danh, gồm cách xưng hô, chữ cái viết tắt của tên, tỉnh/thành, sản phẩm, trạng thái đơn và nhận xét đã được L&L duyệt (nếu có); không hiển thị họ tên đầy đủ, số điện thoại hay địa chỉ. Quý khách có thể yêu cầu L&L không hiển thị đơn của mình.',
        ],
      },
    ],
  },
  {
    slug: 'khieu-nai',
    ten: 'Tiếp nhận & giải quyết phản ánh, yêu cầu, khiếu nại',
    tieuDe: 'Tiếp nhận & giải quyết phản ánh, yêu cầu, khiếu nại',
    moTa: `Tiếp nhận phản ánh, yêu cầu, khiếu nại qua email ${SHOP.phapLy.email} (24/7), Zalo và điện thoại ${SHOP.dienThoai}; L&L phản hồi trong ${SHOP.khieuNai.phanHoiTrong}.`,
    doan: [
      {
        tieuDe: 'Kênh tiếp nhận & thông tin cần cung cấp',
        y: [
          `Email: ${SHOP.phapLy.email} (nhận 24/7); Zalo và điện thoại: ${SHOP.dienThoai} (${SHOP.gioLamViec}).`,
          `Khi gửi qua email ${SHOP.phapLy.email}, tiêu đề ghi "Khiếu nại – [mã đơn hàng]".`,
          'Nội dung email vui lòng ghi mã đơn hàng, số điện thoại đặt hàng, mô tả vấn đề và đính kèm ảnh hoặc video sản phẩm.',
        ],
      },
      {
        tieuDe: 'Các bước giải quyết',
        y: [
          '(1) Quý khách gửi thông tin.',
          '(2) L&L xác nhận đã nhận.',
          '(3) L&L kiểm tra và đề xuất cách xử lý.',
          '(4) Hai bên thống nhất, L&L thực hiện và báo kết quả.',
          'Nếu không đạt được thỏa thuận, quý khách có quyền yêu cầu hòa giải, gửi đề nghị đến cơ quan bảo vệ quyền lợi người tiêu dùng hoặc khởi kiện theo Luật Bảo vệ quyền lợi người tiêu dùng 2023.',
        ],
      },
      {
        tieuDe: 'Thời hạn',
        y: [
          `Phản hồi ban đầu cho mọi loại việc: trong ${SHOP.khieuNai.phanHoiTrong}. Dự kiến giải quyết:`,
          'Hỏi thông tin, tình trạng đơn: 2 ngày làm việc',
          'Giao chậm, thất lạc, giao nhầm: 5 ngày làm việc',
          'Sản phẩm lỗi cần đổi hoặc bảo hành: 7 ngày làm việc kể từ khi L&L nhận lại sản phẩm',
          'Hoàn tiền: 3 ngày làm việc kể từ khi L&L nhận lại sản phẩm, hoặc kể từ khi xác nhận hủy đơn nếu không có hàng gửi trả',
          'Yêu cầu về thông tin cá nhân: 7 ngày làm việc',
        ],
      },
      {
        tieuDe: 'Công cụ hỗ trợ',
        y: [
          'Trang Tra cứu đơn hàng; ảnh, video quý khách cung cấp; lịch sử trao đổi qua Zalo và email.',
        ],
      },
    ],
  },
];
