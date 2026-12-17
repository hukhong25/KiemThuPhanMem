# TÀI LIỆU PHÂN TÍCH YÊU CẦU HỆ THỐNG BOOK-STORE-SERVICE VÀ ĐẶC TẢ USE CASE

**Phiên bản:** 2.0  
**Ngày lập:** 07/12/2026  
**Trạng thái:** Bản nháp, yêu cầu mục tiêu được đối chiếu với mã nguồn hiện tại  
**Đối tượng:** Khách hàng, nhân viên, quản trị viên, nhóm phát triển và nhóm kiểm thử

> **Quy ước đọc tài liệu:** Mục 1 và 2 ghi nhận yêu cầu mục tiêu của hệ thống. Trong đặc tả UC, phần **Yêu cầu mục tiêu** mô tả hành vi mong muốn; phần **Hiện trạng/GAP** ghi rõ những gì mã nguồn đang làm hoặc chưa chứng minh được. Không coi một lỗ hổng hiện trạng là hành vi nghiệp vụ đúng.

## 1. Phân tích yêu cầu chức năng

### 1.1. Hiển thị nội dung và điều hướng

- **REQ-001:** Hệ thống cần cung cấp các khu vực/chức năng chính: trang chủ, danh mục sách (`LoaiSach`), tìm kiếm, danh sách và chi tiết sách (`Sach`), giỏ hàng (`GioHang`), đặt hàng (`DonHang`), đăng nhập, đăng ký (`Authentication`) và tài khoản cá nhân (`KhachHang`).
- **REQ-002:** Khi người dùng chọn liên kết hoặc nút chức năng, hệ thống cần điều hướng đến đúng trang hoặc giao diện tương ứng.
- **REQ-003:** Thông tin chi tiết sách cần thể hiện tên sách, tác giả (`TacGia`), thể loại (`LoaiSach`), hình ảnh, giá bán, mô tả, khuyến mãi/giảm giá (`GiamGia`, nếu có) và số lượng tồn kho.

### 1.2. Quản lý và tìm kiếm sách

- **REQ-004:** Người dùng có thể xem danh sách sách đang được bán.
- **REQ-005:** Sách có thể được tra cứu theo thể loại và tác giả.
- **REQ-006:** Người dùng có thể tìm kiếm sách theo tên hoặc từ khóa; kết quả phải phù hợp với tiêu chí tìm kiếm.
- **REQ-007:** Người dùng có thể mở thông tin chi tiết của một sách từ danh sách hoặc kết quả tìm kiếm.
- **REQ-008:** Khi không có sách phù hợp, hệ thống cần trả danh sách rỗng hoặc hiển thị thông báo không tìm thấy; không được trả dữ liệu không khớp bộ lọc.

### 1.3. Quản lý giỏ hàng

- **REQ-009:** Khách hàng đã đăng nhập có thể thêm sách vào giỏ hàng.
- **REQ-010:** Khách hàng có thể thay đổi số lượng của từng sản phẩm trong giỏ.
- **REQ-011:** Khách hàng có thể xóa từng sản phẩm khỏi giỏ.
- **REQ-012:** Hệ thống cần tính lại số lượng và tổng tiền giỏ hàng sau mỗi thay đổi; mã giảm giá chỉ được áp dụng khi đáp ứng điều kiện của mã.
- **REQ-013:** Trước khi xác nhận đặt hàng, hệ thống cần kiểm tra số lượng tồn kho và từ chối nếu số lượng cần mua vượt quá lượng có thể bán.

### 1.4. Đặt hàng

- **REQ-014:** Khách hàng chọn sản phẩm và số lượng từ giỏ hàng để tạo đơn.
- **REQ-015:** Khách hàng có thể nhập tên, số điện thoại, email, địa chỉ chi tiết, tỉnh/thành (`Tinh`) và quận/huyện (`QuanHuyen`) của người nhận.
- **REQ-016:** Hệ thống kiểm tra tính hợp lệ và tính đầy đủ của dữ liệu trước khi lưu đơn hàng (`DonHang`).
- **REQ-017:** Khách hàng phải xác nhận yêu cầu đặt hàng trước khi hệ thống ghi nhận giao dịch.
- **REQ-018:** Khi đặt hàng thành công, hệ thống lưu đơn và chi tiết đơn, tính tổng tiền, cập nhật tồn kho phù hợp và trả kết quả cho khách hàng.
- **REQ-019:** Khách hàng có thể xem chi tiết và trạng thái các đơn thuộc tài khoản của mình.

### 1.5. Đăng ký và đăng nhập

- **REQ-020:** Khách có thể đăng ký tài khoản khách hàng (`KhachHang`) bằng các trường thông tin được yêu cầu.
- **REQ-021:** Hệ thống kiểm tra dữ liệu đăng ký, không chấp nhận tên đăng nhập hoặc email đã được sử dụng và trả lỗi có thể hiểu được; số điện thoại cũng phải duy nhất nếu đó là quy tắc dữ liệu đã thống nhất.
- **REQ-022:** Người dùng đăng nhập bằng tài khoản đã đăng ký; thông tin hợp lệ thì nhận được thông tin xác thực/token và vai trò, thông tin sai thì bị từ chối.
- **REQ-023:** Người dùng có thể đăng xuất; token đã đăng xuất không được tiếp tục dùng cho chức năng cần xác thực.
- **REQ-024:** Hệ thống chặn truy cập chưa xác thực vào chức năng cần đăng nhập, bao gồm đặt hàng, giỏ hàng và hồ sơ cá nhân.

### 1.6. Quản lý tài khoản người dùng

- **REQ-025:** Khách hàng có thể xem hồ sơ cá nhân của chính mình.
- **REQ-026:** Khách hàng có thể cập nhật các trường thông tin cá nhân được cho phép.
- **REQ-027:** Khách hàng có thể xem lịch sử đơn hàng và trạng thái của các đơn thuộc chính mình.
- **REQ-028:** Mọi thao tác đọc/sửa/xóa hồ sơ hoặc đơn hàng của khách phải xác minh quyền sở hữu, ngăn truy cập trái phép theo IDOR.

### 1.7. Chức năng quản trị viên và nhân viên

- **REQ-029:** Nhân viên (`STAFF`) và quản trị viên (`ADMIN`) có thể đăng nhập vào khu vực nghiệp vụ tương ứng.
- **REQ-030:** Nhân viên/quản trị viên được cấp quyền có thể quản lý sách, thể loại, tác giả và chương trình giảm giá.
- **REQ-031:** Người có quyền có thể thêm, sửa, xóa hoặc cập nhật sách; thay đổi phải lưu đúng các liên kết dữ liệu liên quan.
- **REQ-032:** Nhân viên/quản trị viên có quyền có thể xem danh sách/chi tiết đơn hàng và cập nhật trạng thái theo quy trình được duyệt.
- **REQ-033:** Nhân viên/quản trị viên có quyền có thể xem báo cáo, thống kê kinh doanh.
- **REQ-034:** Hệ thống phải phân biệt vai trò `ADMIN`, `STAFF` và `USER`; tài khoản khách hàng không được thực hiện API dành riêng cho quản trị/nhân viên.

### 1.8. Kiểm thử API bằng Postman

- **REQ-035:** Bộ kiểm thử gửi request tới các endpoint của Book-Store-Service và lưu được request/response để tái chạy.
- **REQ-036:** Kiểm thử các phương thức HTTP được sử dụng: `GET`, `POST`, `PUT`, `DELETE`.
- **REQ-037:** Kiểm tra body, query parameter, path variable, header, token và cấu trúc response.
- **REQ-038:** Kiểm tra mã HTTP phù hợp: `200`, `201`, `400`, `401`, `403`, `404` và `500`.
- **REQ-039:** Bao phủ happy path, dữ liệu sai định dạng, thiếu/null, biên giá trị, bản ghi không tồn tại và dữ liệu trùng.
- **REQ-040:** Tập trung vào xác thực, sách, giỏ hàng, đơn hàng, hồ sơ và các API quản trị; kiểm tra cả quyền truy cập của User và Admin/Staff.

### 1.9. Kiểm thử bảo mật bằng Burp Suite

- **REQ-041:** Kiểm thử viên có thể chặn, xem và phát lại request/response giữa client và backend trong môi trường được phép kiểm thử.
- **REQ-042:** Kiểm tra xác thực đăng nhập của khách hàng, nhân viên và quản trị viên.
- **REQ-043:** Kiểm tra authorization/RBAC, bao gồm việc User không thể nâng quyền hoặc gọi chức năng quản trị.
- **REQ-044:** Kiểm tra vòng đời JWT/token, thời hạn, thu hồi, header Authorization và hành vi đăng xuất.
- **REQ-045:** Thử thay đổi ID người dùng/đơn hàng/sách, giá và số lượng để phát hiện IDOR hoặc sửa dữ liệu trái phép.
- **REQ-046:** Kiểm tra dữ liệu đầu vào trước các lỗ hổng injection/XSS và kiểm tra response không làm lộ mật khẩu, token, stack trace hoặc thông tin nội bộ.

## 2. Phân tích yêu cầu phi chức năng

### 2.1. Hiệu năng

- **NFR-001:** Các thao tác phổ biến như tìm kiếm sách, xem chi tiết, cập nhật giỏ và tạo đơn phải phản hồi ổn định trong điều kiện tải bình thường.
- **NFR-002:** API phải xử lý được nhiều request liên tiếp mà không treo, mất dữ liệu hoặc trả kết quả sai.
- **NFR-003:** Thời gian đáp ứng mục tiêu và mức tải đồng thời cần được thống nhất trước khi chạy kiểm thử hiệu năng; tài liệu hiện chưa có ngưỡng số liệu được phê duyệt.

### 2.2. Khả năng tương thích

- **NFR-004:** Giao diện cần hoạt động trên Chrome, Edge, Firefox và Safari ở các phiên bản còn được hỗ trợ.
- **NFR-005:** Giao diện cần hiển thị phù hợp trên máy tính, máy tính bảng và điện thoại.
- **NFR-006:** Các chức năng chính phải cho kết quả đồng nhất trên các trình duyệt/thiết bị trong phạm vi hỗ trợ.

### 2.3. Tính bảo mật

- **NFR-007:** Chức năng cần đăng nhập phải yêu cầu token hợp lệ; API nhạy cảm phải xác thực cả vai trò lẫn quyền sở hữu tài nguyên.
- **NFR-008:** Phân quyền giữa User, Staff và Admin phải được áp dụng tại server, không phụ thuộc việc ẩn nút trên giao diện.
- **NFR-009:** Mật khẩu không được lưu/trả về dưới dạng rõ; token và dữ liệu nhạy cảm phải được bảo vệ khi truyền và xử lý.
- **NFR-010:** Dữ liệu đầu vào phải được xác thực; lỗi không được làm lộ stack trace, khóa ký JWT hoặc thông tin nội bộ.
- **NFR-011:** Thao tác tạo/sửa/xóa phải kiểm tra quyền trước khi thay đổi dữ liệu.

### 2.4. Độ tin cậy

- **NFR-012:** Hệ thống trả kết quả nghiệp vụ nhất quán, đặc biệt với tổng tiền, chi tiết đơn và tồn kho.
- **NFR-013:** Tạo đơn phải lưu đơn, chi tiết và cập nhật giỏ/tồn kho theo một quy trình nguyên tử; lỗi giữa chừng không để lại dữ liệu dở dang.
- **NFR-014:** Khi lỗi xảy ra, response phải có mã HTTP và thông báo phù hợp, không trả thành công giả.

### 2.5. Khả năng sử dụng

- **NFR-015:** Giao diện cần rõ ràng, thân thiện và có điều hướng dễ hiểu.
- **NFR-016:** Tìm kiếm, xem sách, thêm giỏ và đặt hàng cần được bố trí trực quan.
- **NFR-017:** Hệ thống cần thông báo rõ khi thao tác thành công hoặc thất bại; form nêu được trường thiếu/sai và cách khắc phục.

### 2.6. Khả năng bảo trì

- **NFR-018:** API/chức năng có cấu trúc rõ theo các lớp Controller–Service–Repository, dễ kiểm tra và bảo trì.
- **NFR-019:** Lỗi kiểm thử được ghi nhận, mô tả, phân loại mức độ nghiêm trọng và có bước tái hiện.
- **NFR-020:** Kết quả Postman/Burp và bằng chứng kiểm thử được lưu để đánh giá, tái hiện và regression test.
- **NFR-021:** Sau khi sửa lỗi hoặc thay đổi API, phải chạy lại test liên quan và kiểm thử hồi quy để phát hiện lỗi phát sinh.

## 3. Phạm vi, giả định và đối chiếu hiện trạng

### 3.1. Phạm vi

- Đặc tả các luồng hiện có/được yêu cầu cho tài khoản, xác thực, tìm kiếm sách, giỏ hàng, đặt hàng, hồ sơ, quản trị danh mục, đánh giá, báo cáo và địa chỉ.
- Phần API được đối chiếu với controller, service, DTO, cấu hình bảo mật và README trong repository.
- Tài liệu yêu cầu giao diện responsive và kiểm thử trên trình duyệt; việc xác nhận đầy đủ giao diện thực tế cần kiểm thử UI riêng.

### 3.2. Khác biệt cần lưu ý khi dùng làm chuẩn kiểm thử

| Yêu cầu mục tiêu | Hiện trạng quan sát được | Ý nghĩa kiểm thử |
|---|---|---|
| Kiểm tra tồn kho trước khi đặt và trừ kho khi thành công | `Sach` có `soLuongCo`, nhưng luồng tạo đơn hiện không kiểm tra/trừ tồn kho | Đánh dấu GAP; không coi đặt vượt kho là hành vi đúng |
| Tính giảm giá trong giỏ | Giỏ hiện tính tổng theo giá × số lượng; mã giảm giá được xử lý trong luồng tạo đơn | Kiểm thử riêng tổng giỏ và tổng đơn |
| Tra cứu sách theo tác giả | Có API danh sách/chi tiết tác giả nhưng chưa thấy API lọc sách theo tác giả | Cần xác nhận có cần bổ sung endpoint/luồng lọc |
| Khách xem lịch sử đơn của mình | Endpoint có tên danh sách đơn khách; service lại giới hạn `ADMIN`/`STAFF` và tra khách theo danh tính đang xác thực | Có khả năng khách không gọi được; cần xử lý và xác nhận trước nghiệm thu |
| Khách chỉ sửa trạng thái đơn của mình | Luồng cập nhật trạng thái khách không kiểm tra đơn có thuộc khách đang đăng nhập | GAP bảo mật/IDOR cần được coi là lỗi, không phải quy tắc |
| Phân quyền quản trị | Một số service có `@PreAuthorize`, nhưng một số thao tác cập nhật trạng thái/sách hoặc hồ sơ chỉ được bảo vệ ở mức đăng nhập | Cần kiểm thử từng method và từng role; không suy ra quyền chỉ từ UI |
| Kiểm tra trùng thông tin đăng ký | Entity có unique cho username/số điện thoại; service đăng ký chưa kiểm tra trước khi lưu | Cần kiểm thử duplicate và response lỗi; không khẳng định email luôn unique |
| Tạo đơn và tồn kho | Đơn/chi tiết/giỏ có transaction; chưa thấy cập nhật tồn kho | Tính nguyên tử của tồn kho chưa được đáp ứng |
| Thanh toán | Có lưu phương thức thanh toán; không thấy tích hợp thu tiền | Không mô tả thanh toán trực tuyến như chức năng đã triển khai |
| Hình ảnh sách | Entity có danh sách ảnh; request tạo sách không nhận danh sách ảnh, request cập nhật có trường ảnh | Cần xác nhận luồng quản lý ảnh trước khi nghiệm thu |
| Bảo vệ thông tin khách hàng | Một số controller trả entity `KhachHang` trực tiếp cho đăng ký/tra cứu theo ID | Kiểm thử response phải xác minh không lộ hash mật khẩu hoặc dữ liệu không cần thiết |
| Mã HTTP | Một số controller không đặt status rõ; handler đang ánh xạ một số lỗi nghiệp vụ RuntimeException thành `400` | Đối chiếu theo response thực tế, không giả định POST luôn là `201` |

### 3.3. Quy ước xác định vai trò

- **Khách chưa đăng nhập:** chỉ gọi các endpoint được cấu hình công khai.
- **Khách hàng (`USER`):** tài khoản khách có role `USER`; mục tiêu là chỉ đọc/sửa dữ liệu của chính mình.
- **Nhân viên (`STAFF`):** tài khoản nhân viên được tạo với `STAFF` và `USER`.
- **Quản trị viên (`ADMIN`):** tài khoản có role `ADMIN`; cấu hình khởi tạo có thể tạo tài khoản quản trị mặc định.
- Endpoint chỉ yêu cầu đăng nhập không đồng nghĩa endpoint đã kiểm tra đúng vai trò hoặc quyền sở hữu.

## 4. Danh mục Use Case

| Mã | Use Case | Tác nhân chính | Ưu tiên |
|---|---|---|---|
| UC-01 | Đăng ký khách hàng | Khách chưa đăng nhập | P1 |
| UC-02 | Đăng nhập và nhận token | Khách hàng, nhân viên, quản trị viên | P1 |
| UC-03 | Kiểm tra token | Client đã có token | P1 |
| UC-04 | Làm mới token | Người dùng đã xác thực | P1 |
| UC-05 | Đăng xuất/thu hồi token | Người dùng đã xác thực | P1 |
| UC-06 | Xem danh mục và chi tiết sách | Khách, khách hàng | P1 |
| UC-07 | Tìm kiếm, gợi ý và lọc sách | Khách, khách hàng | P1 |
| UC-08 | Quản lý giỏ hàng | Khách hàng | P1 |
| UC-09 | Tạo đơn hàng | Khách hàng | P1 |
| UC-10 | Tra cứu và xử lý đơn hàng | Nhân viên, quản trị viên | P1 |
| UC-11 | Xem/cập nhật đơn hàng của khách | Khách hàng | P1 |
| UC-12 | Quản lý sách | Nhân viên, quản trị viên | P2 |
| UC-13 | Quản lý thể loại sách | Nhân viên, quản trị viên | P2 |
| UC-14 | Quản lý tác giả | Nhân viên, quản trị viên | P2 |
| UC-15 | Quản lý mã giảm giá | Nhân viên, quản trị viên | P2 |
| UC-16 | Quản lý hồ sơ khách hàng | Khách hàng; Nhân viên/Admin theo quyền | P2 |
| UC-17 | Quản lý tài khoản nhân viên | Quản trị viên | P2 |
| UC-18 | Gửi và kiểm duyệt đánh giá | Khách hàng; Nhân viên/Admin | P2 |
| UC-19 | Xem báo cáo kinh doanh | Nhân viên, quản trị viên | P2 |
| UC-20 | Tra cứu tỉnh/quận huyện | Khách, khách hàng, nhân viên | P2 |

## 5. Đặc tả Use Case

### UC-01 — Đăng ký khách hàng

- **Mục tiêu:** Tạo tài khoản khách hàng mới để sử dụng giỏ hàng, đặt hàng và hồ sơ cá nhân.
- **Tác nhân chính:** Khách chưa đăng nhập.
- **Kích hoạt:** Khách gửi form đăng ký.
- **Tiền điều kiện:** Khách chưa có tài khoản; mã quận/huyện cần gắn vào hồ sơ tồn tại.
- **Dữ liệu đầu vào:** `hoTen`, `userName`, `matKhau`, `email`, `soDT`, `diaChi`, `maQuanHuyen`.
- **Luồng chính:**
  1. Khách nhập thông tin tài khoản và địa chỉ.
  2. Client gửi `POST /kh` với JSON đăng ký.
  3. Hệ thống xác thực request bằng Bean Validation: username không rỗng, dài tối thiểu 3 ký tự và chỉ gồm chữ/số; password không rỗng, dài tối thiểu 8 ký tự, có ít nhất một chữ hoa và một chữ số; email nếu có phải đúng định dạng.
  4. Hệ thống tìm `maQuanHuyen`; nếu không tồn tại, không tạo tài khoản.
  5. Hệ thống mã hóa mật khẩu, gán role `USER`, lưu khách hàng và trả kết quả.
  6. Client thông báo đăng ký thành công và chuyển khách tới bước đăng nhập.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Thiếu hoặc sai username/password/email:** trả lỗi validation và không tạo tài khoản.
  - **A2 — `maQuanHuyen` không tồn tại:** từ chối lưu và nêu lỗi địa chỉ.
  - **A3 — Username/email/số điện thoại trùng:** từ chối do quy tắc duy nhất đã thống nhất; không tạo thêm tài khoản.
  - **A4 — JSON sai định dạng:** trả lỗi request, không thay đổi dữ liệu.
- **Hậu điều kiện:** Tài khoản được lưu với role `USER`; mật khẩu lưu dạng hash; không có token đăng nhập tự động trừ khi sản phẩm bổ sung quy tắc đó.
- **API:** `POST /kh`.
- **Hiện trạng/GAP:** Service mã hóa mật khẩu và gán role `USER`; entity có unique username/số điện thoại. Service chưa chủ động kiểm tra trùng trước khi lưu. Controller trả entity `KhachHang`, vì vậy cần xác minh response không làm lộ trường hash `matKhau`.

### UC-02 — Đăng nhập và nhận token

- **Mục tiêu:** Xác thực danh tính và cấp JWT có role phù hợp.
- **Tác nhân chính:** Khách hàng, nhân viên, quản trị viên.
- **Kích hoạt:** Người dùng gửi thông tin đăng nhập.
- **Tiền điều kiện:** Tài khoản tồn tại; người dùng có username và mật khẩu.
- **Dữ liệu đầu vào:** `userName`, `matKhau`.
- **Luồng chính:**
  1. Người dùng gửi `POST /auth/token`.
  2. Hệ thống tìm tài khoản khách theo username; nếu không có thì tìm tài khoản nhân viên theo tên đăng nhập.
  3. Hệ thống so sánh mật khẩu nhập với mật khẩu đã mã hóa.
  4. Nếu khớp, hệ thống tạo JWT ký HS512, có subject, thời điểm cấp, thời điểm hết hạn, JWT ID và scope/role.
  5. Hệ thống trả token, `authenticated=true` và danh sách role.
  6. Client lưu token an toàn và gửi `Authorization: Bearer <token>` ở các request cần xác thực.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Username không tồn tại:** từ chối, không cấp token.
  - **A2 — Mật khẩu sai:** trả lỗi xác thực; không tiết lộ trường nào sai.
  - **A3 — Lỗi tạo/ký token:** trả lỗi máy chủ phù hợp; không trả token rỗng.
- **Hậu điều kiện:** Token được cấp chỉ khi xác thực đúng; quyền trong token phản ánh role của tài khoản tại thời điểm cấp.
- **API:** `POST /auth/token`.
- **Hiện trạng/GAP:** `/auth/token` được cấu hình công khai để đăng nhập. Thời hạn token đọc từ `jwt.valid-duration`; bảo vệ token phía client và HTTPS cần được xác nhận ở môi trường triển khai.

### UC-03 — Kiểm tra token

- **Mục tiêu:** Xác định token còn hợp lệ trước khi client tiếp tục phiên.
- **Tác nhân chính:** Client có token.
- **Kích hoạt:** Client yêu cầu introspect token.
- **Tiền điều kiện:** Có chuỗi token cần kiểm tra.
- **Luồng chính:**
  1. Client gửi `POST /auth/introspect` với trường `token`.
  2. Hệ thống phân tích JWT và kiểm tra chữ ký.
  3. Hệ thống kiểm tra thời điểm hết hạn.
  4. Hệ thống trả `valid=true` khi chữ ký hợp lệ và token chưa hết hạn; ngược lại trả `valid=false`.
- **Ngoại lệ:** Token rỗng, sai cấu trúc hoặc không parse được thì response/error phải theo hợp đồng lỗi đã công bố.
- **Hậu điều kiện:** Không thay đổi tài khoản hoặc dữ liệu nghiệp vụ.
- **API:** `POST /auth/introspect`.
- **Hiện trạng/GAP:** Service kiểm tra chữ ký và expiry nhưng chưa kiểm tra danh sách token đã bị vô hiệu hóa; cần kiểm thử token đã logout.

### UC-04 — Làm mới token

- **Mục tiêu:** Cấp token mới trong khoảng thời gian làm mới cho phép.
- **Tác nhân chính:** Người dùng đã đăng nhập.
- **Kích hoạt:** Client gần hết thời hạn sử dụng token và gửi yêu cầu làm mới.
- **Tiền điều kiện:** Token còn trong `jwt.refreshable-duration` tính từ thời điểm cấp và chữ ký hợp lệ.
- **Luồng chính mục tiêu:**
  1. Client gửi `POST /auth/refresh` với token hiện tại.
  2. Hệ thống xác minh chữ ký và thời gian làm mới.
  3. Hệ thống xác minh tài khoản vẫn tồn tại và chưa bị khóa/thu hồi.
  4. Hệ thống cấp token mới và trả cho client; client thay token cũ.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Token không hợp lệ hoặc ngoài thời gian làm mới:** từ chối; yêu cầu đăng nhập lại.
  - **A2 — Tài khoản không tồn tại:** từ chối cấp token.
  - **A3 — Token đã bị thu hồi:** từ chối làm mới.
- **Hậu điều kiện:** Token mới hợp lệ; token cũ được xử lý theo chính sách rotation/thu hồi đã thống nhất.
- **API:** `POST /auth/refresh`.
- **Hiện trạng/GAP:** Service hiện truy vấn tài khoản khách hàng để làm mới, nên token nhân viên có thể không làm mới được; đối tượng token cũ tạo trong service chưa được lưu vào repository thu hồi. Cần xác định chính sách rotation trước nghiệm thu.

### UC-05 — Đăng xuất và thu hồi token

- **Mục tiêu:** Kết thúc phiên và ngăn sử dụng lại token.
- **Tác nhân chính:** Người dùng đã xác thực.
- **Kích hoạt:** Người dùng chọn đăng xuất.
- **Tiền điều kiện:** Client đang giữ token.
- **Luồng chính mục tiêu:**
  1. Client gửi `POST /auth/logout` với token cần thu hồi.
  2. Hệ thống xác minh token.
  3. Hệ thống ghi JWT ID và thời điểm hết hạn vào danh sách token vô hiệu.
  4. Hệ thống xác nhận đăng xuất; client xóa token cục bộ.
  5. Những request sau dùng token này bị từ chối.
- **Ngoại lệ:** Token sai cấu trúc/chữ ký phải trả lỗi phù hợp; token hết hạn có thể được coi là đã kết thúc phiên nhưng không được làm lộ thông tin.
- **Hậu điều kiện:** Token bị thu hồi hoặc đã hết hạn; dữ liệu nghiệp vụ không bị thay đổi.
- **API:** `POST /auth/logout`.
- **Hiện trạng/GAP:** Service lưu token ID khi xác minh thành công; trường hợp `AppException` được ghi log và bỏ qua. Cần kiểm thử riêng việc mọi điểm xác thực JWT có tra cứu token vô hiệu hóa hay không.

### UC-06 — Xem danh mục và chi tiết sách

- **Mục tiêu:** Cho phép khách khám phá sách và xem thông tin trước khi mua.
- **Tác nhân chính:** Khách chưa đăng nhập hoặc khách hàng.
- **Kích hoạt:** Mở danh sách, chọn thể loại hoặc mở một sách.
- **Tiền điều kiện:** Không cần đăng nhập cho các thao tác đọc được công khai; dữ liệu sách đã được lưu.
- **Luồng chính:**
  1. Khách gọi `GET /sach` để lấy danh sách.
  2. Khách có thể gọi `GET /sach/the-loai/{maLoai}` để lọc theo thể loại.
  3. Khách có thể lấy danh sách thể loại qua `GET /loai-sach` và tác giả qua `GET /tac-gia`.
  4. Khách chọn một sách và gọi `GET /sach/{maSach}`.
  5. Hệ thống trả thông tin sách: tên, giá, đơn vị tính, mô tả, thể loại, nhà xuất bản, tác giả và các trường response hiện có.
  6. Nếu có đánh giá, hệ thống cung cấp số lượt/điểm trung bình trong dữ liệu sách.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Danh sách rỗng:** trả danh sách rỗng và giao diện hiển thị trạng thái không có sản phẩm.
  - **A2 — Mã sách/thể loại không tồn tại:** trả lỗi hoặc danh sách rỗng theo hợp đồng thống nhất.
  - **A3 — Sách chưa có đánh giá:** trả thông tin sách mà không lỗi; điểm trung bình không được chia cho 0.
- **Hậu điều kiện:** Không thay đổi dữ liệu.
- **API:** `GET /sach`, `GET /sach/{maSach}`, `GET /sach/the-loai/{maLoai}`, `GET /loai-sach`, `GET /tac-gia`.
- **Hiện trạng/GAP:** Danh sách/chi tiết sách bổ sung số lượt và điểm trung bình đánh giá. Cần xác minh hình ảnh, khuyến mãi và số tồn được trả về đầy đủ trên response/giao diện.

### UC-07 — Tìm kiếm, gợi ý và lọc sách

- **Mục tiêu:** Tìm sản phẩm bằng từ khóa hoặc tiêu chí giá/sắp xếp.
- **Tác nhân chính:** Khách hoặc khách hàng.
- **Kích hoạt:** Người dùng nhập từ khóa hoặc chọn bộ lọc.
- **Tiền điều kiện:** Có dữ liệu sách; tìm kiếm toàn văn cần dịch vụ chỉ mục hoạt động.
- **Luồng chính:**
  1. Người dùng nhập từ khóa.
  2. Client gửi `GET /sach/search?term=...` để tìm kiếm hoặc `GET /sach/suggest?term=...` để nhận gợi ý.
  3. Để lọc giá/sắp xếp, client gửi `POST /sach/request-sach` với `minPrice`, `maxPrice`, `orderBy`, `order`.
  4. Hệ thống trả danh sách phù hợp; giao diện hiển thị tên, giá và liên kết tới chi tiết.
  5. Nếu không có kết quả, giao diện thông báo rõ và cho phép thay đổi từ khóa/bộ lọc.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Thiếu từ khóa hoặc từ khóa rỗng:** hiển thị hướng dẫn hoặc danh sách theo quy ước; không gửi request sai định dạng.
  - **A2 — Giá tối thiểu lớn hơn giá tối đa:** từ chối bộ lọc hoặc trả danh sách rỗng với thông báo.
  - **A3 — Elasticsearch/index không sẵn sàng:** trả lỗi dịch vụ rõ; không giả định kết quả tìm kiếm rỗng là không có sách.
- **Hậu điều kiện:** Không thay đổi dữ liệu.
- **API:** `GET /sach/search`, `GET /sach/suggest`, `POST /sach/request-sach`.
- **Hiện trạng/GAP:** `/sach/request-sach` là `POST` nhưng không nằm trong danh sách POST công khai, do đó yêu cầu token; cần kiểm tra đúng quyền truy cập. Kết quả tìm kiếm dựa trên service Elasticsearch.

### UC-08 — Quản lý giỏ hàng

- **Mục tiêu:** Lưu các sách khách dự định mua, chỉnh số lượng và xem tạm tính.
- **Tác nhân chính:** Khách hàng (`USER`).
- **Kích hoạt:** Khách bấm thêm vào giỏ, thay đổi số lượng hoặc mở giỏ.
- **Tiền điều kiện:** Khách đã đăng nhập; sách được chọn tồn tại.
- **Dữ liệu đầu vào:** Thêm: `maSach`, `soLuong` (có thể null); cập nhật: `maSach`, `action` (`INCREASE` để tăng, giá trị khác hiện bị xem như giảm); xóa: `maSach`.
- **Luồng chính:**
  1. Khách chọn một sách và gửi `POST /gh/addGH`.
  2. Hệ thống xác định khách hiện tại từ token, tìm sách và lấy/tạo giỏ của khách.
  3. Nếu sách chưa có trong giỏ, hệ thống thêm dòng với số lượng request hoặc mặc định 1.
  4. Khách xem `GET /gh/GH_of_user`; hệ thống trả từng sách, đơn giá, số lượng, thành tiền và tổng tiền.
  5. Khách gửi `PUT /gh/update-soluong` để tăng/giảm một đơn vị; khi giảm tại số lượng 1, dòng hàng bị xóa.
  6. Khách có thể gọi `DELETE /gh/delete-GH/{maSach}` để xóa dòng.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Không có token/khách không tìm thấy:** từ chối; không sửa giỏ của tài khoản khác.
  - **A2 — Sách hoặc dòng hàng không tồn tại:** trả lỗi và giữ nguyên các dòng khác.
  - **A3 — Giỏ chưa tạo hoặc rỗng:** giao diện hiển thị giỏ trống; API hiện có thể ném lỗi.
  - **A4 — `action` không phải `INCREASE`:** mục tiêu là từ chối input không hợp lệ; hiện trạng đang xử lý như giảm số lượng.
- **Hậu điều kiện:** Chỉ giỏ của khách hiện tại được thay đổi; tổng tiền tính lại từ đơn giá × số lượng.
- **API:** `POST /gh/addGH`, `GET /gh/GH_of_user`, `PUT /gh/update-soluong`, `DELETE /gh/delete-GH/{maSach}`.
- **Hiện trạng/GAP:** Nếu sách đã có trong giỏ, service tăng đúng 1 thay vì cộng `soLuong` được gửi. Chưa kiểm tra số lượng tồn và giảm giá không áp dụng trong tổng giỏ.

### UC-09 — Tạo đơn hàng

- **Mục tiêu:** Chuyển giỏ hàng thành đơn giao cho khách.
- **Tác nhân chính:** Khách hàng (`USER`).
- **Kích hoạt:** Khách xác nhận đặt hàng.
- **Tiền điều kiện:** Đã đăng nhập; giỏ có ít nhất một dòng; quận/huyện và phương thức thanh toán tồn tại.
- **Dữ liệu đầu vào:** `tenNguoiNhan`, `email`, `diaChiGiaoHang`, `soDTNguoiNhan`, `phiGiaoHang`, `maQuanHuyen`, `maPTTT`, tùy chọn `maGiamGia`. Request hiện có thêm `trangThai`, `ngayDat` nhưng service tự đặt lại các giá trị này.
- **Luồng chính mục tiêu:**
  1. Khách kiểm tra sản phẩm/số lượng và nhập thông tin nhận hàng.
  2. Client gửi `POST /don-hang/createDH`.
  3. Hệ thống lấy giỏ của khách từ danh tính xác thực, tính tổng tiền hàng.
  4. Nếu có mã giảm giá, hệ thống xác minh mã, ngày hiệu lực và mức tối thiểu; áp dụng phần trăm giảm.
  5. Hệ thống kiểm tra tồn kho, địa chỉ, phương thức thanh toán và tính phí giao hàng.
  6. Hệ thống lưu đơn với trạng thái ban đầu “Chờ xác nhận”, lưu các chi tiết sách/số lượng/giá tại thời điểm mua và cập nhật tồn kho.
  7. Khi toàn bộ lưu thành công, hệ thống làm rỗng giỏ và trả thông tin đơn.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Giỏ rỗng:** từ chối; không tạo đơn.
  - **A2 — Mã giảm giá không tồn tại, chưa hiệu lực, hết hạn hoặc đơn dưới mức tối thiểu:** từ chối áp dụng; theo yêu cầu mục tiêu, không tạo đơn nếu mã bắt buộc.
  - **A3 — Địa chỉ/phương thức thanh toán không tồn tại:** từ chối; giỏ không được xóa.
  - **A4 — Thiếu/âm phí giao hàng hoặc dữ liệu nhận hàng không hợp lệ:** từ chối trước khi lưu.
  - **A5 — Tồn kho không đủ:** thông báo mặt hàng/số lượng còn thiếu; không tạo đơn và không trừ một phần kho.
  - **A6 — Lỗi lưu chi tiết hoặc cập nhật tồn:** rollback toàn bộ giao dịch; không để đơn/giỏ ở trạng thái dở dang.
- **Hậu điều kiện:** Thành công: đơn, chi tiết, tổng tiền và tồn kho nhất quán; giỏ trống. Thất bại: không có đơn thành công và giỏ còn nguyên.
- **API:** `POST /don-hang/createDH`.
- **Quy tắc tính mục tiêu:** `tổng tiền = tổng(đơn giá × số lượng) × (100 − % giảm)/100 + phí giao hàng`.
- **Hiện trạng/GAP:** Service kiểm tra giỏ, ngày/giá trị tối thiểu của mã, địa chỉ và phương thức thanh toán; đặt trạng thái “Chờ xác nhận”, lưu chi tiết và xóa giỏ trong transaction. Chưa thấy kiểm tra/trừ tồn kho. Request chưa có validation đầy đủ; cần xác minh hành vi khi `phiGiaoHang` null/âm. Không có tích hợp thu tiền trực tuyến được xác nhận.

### UC-10 — Nhân viên tra cứu và xử lý đơn hàng

- **Mục tiêu:** Theo dõi đơn và cập nhật tiến trình xử lý.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên.
- **Kích hoạt:** Nhân viên mở danh sách đơn hoặc nhận yêu cầu xử lý đơn.
- **Tiền điều kiện:** Người dùng đã đăng nhập với role phù hợp; đơn tồn tại.
- **Luồng chính mục tiêu:**
  1. Nhân viên gọi `GET /don-hang/getALLDH`.
  2. Hệ thống trả danh sách đơn và thông tin cần thiết để xử lý.
  3. Nhân viên chọn đơn và gọi `GET /don-hang/getDH/{maDH}`.
  4. Nhân viên gửi trạng thái mới trong `PUT /don-hang/{maDonHang}/updateTT`.
  5. Hệ thống xác nhận đơn tồn tại, trạng thái thuộc tập cho phép và transition hợp lệ.
  6. Hệ thống lưu trạng thái và ghi nhận nhân viên xử lý; trả xác nhận.
- **Trạng thái nghiệp vụ:** `CHO_XAC_NHAN` (Chờ xác nhận), `DA_XAC_NHAN` (Đã xác nhận), `DANG_CHUAN_BI` (Đang chuẩn bị), `DANG_GIAO` (Đang giao), `DA_GIAO` (Đã giao), `DA_HUY` (Đã hủy), `TRA_HANG` (Trả hàng).
- **Luồng thay thế/ngoại lệ:**
  - **A1 — User không có role Staff/Admin:** trả `403`; không thay đổi đơn.
  - **A2 — Đơn không tồn tại:** trả lỗi không tìm thấy.
  - **A3 — Trạng thái không hợp lệ hoặc transition bị cấm:** từ chối và giữ nguyên trạng thái.
  - **A4 — Cập nhật đồng thời:** hệ thống không được ghi đè trạng thái mới hơn mà không phát hiện xung đột.
- **Hậu điều kiện:** Trạng thái mới và người xử lý được lưu nếu cập nhật thành công; lịch sử trạng thái nên được giữ nếu yêu cầu audit được phê duyệt.
- **API:** `GET /don-hang/getALLDH`, `GET /don-hang/getDH/{maDH}`, `PUT /don-hang/{maDonHang}/updateTT`.
- **Hiện trạng/GAP:** GET danh sách/chi tiết có guard `ADMIN`/`STAFF`; cập nhật trạng thái hiện không có `@PreAuthorize` ở service và chỉ yêu cầu đăng nhập ở HTTP layer. DTO lấy `maDonHang` từ body dù route có path variable; service chưa kiểm tra transition hợp lệ, chỉ parse enum.

### UC-11 — Khách xem và cập nhật đơn của mình

- **Mục tiêu:** Khách xem lịch sử đơn cá nhân và thao tác trong phạm vi đơn thuộc mình.
- **Tác nhân chính:** Khách hàng (`USER`).
- **Kích hoạt:** Khách mở lịch sử đơn hoặc chọn thao tác được phép.
- **Tiền điều kiện:** Khách đã đăng nhập; đơn cần thao tác thuộc khách đó.
- **Luồng chính mục tiêu:**
  1. Khách gọi `GET /don-hang/don_hang_of_KH`.
  2. Hệ thống lấy mã khách từ token, không nhận mã khách tùy ý từ client.
  3. Hệ thống chỉ trả các đơn của chính khách đang đăng nhập.
  4. Khách chọn đơn và chỉ gửi thao tác hợp lệ theo chính sách hủy/trả hàng.
  5. Hệ thống xác minh quan hệ sở hữu và trạng thái hiện tại trước khi cập nhật.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Chưa đăng nhập:** trả `401`.
  - **A2 — Không có đơn:** trả danh sách rỗng.
  - **A3 — ID đơn thuộc người khác:** trả `403` hoặc `404`, không để lộ dữ liệu người khác.
  - **A4 — Hủy/trả hàng không đúng trạng thái:** từ chối và giữ nguyên đơn.
- **Hậu điều kiện:** Khách chỉ xem dữ liệu của mình; mọi hành động có xác minh quyền sở hữu.
- **API dự kiến:** `GET /don-hang/don_hang_of_KH`, `PUT /don-hang/{maDonHang}/updateTTofKH`.
- **Hiện trạng/GAP nghiêm trọng:** Service danh sách gắn `ADMIN`/`STAFF` nhưng lại tìm đơn theo khách hiện tại; luồng khách có thể bị từ chối. Hàm cập nhật trạng thái khách lấy khách hiện tại nhưng không so sánh khách đó với chủ đơn. Phải kiểm thử IDOR và sửa authorization trước khi coi UC này đạt.

### UC-12 — Quản lý sách

- **Mục tiêu:** Nhân viên/quản trị viên tạo, xem, sửa và xóa dữ liệu sách.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên có quyền.
- **Tiền điều kiện:** Người thao tác đã xác thực; các ID thể loại, nhà xuất bản, tác giả tham chiếu tồn tại.
- **Dữ liệu sách:** Tên, đơn giá, đơn vị tính, số lượng có, kho hàng, mô tả, mã thể loại, mã nhà xuất bản, tập mã tác giả; cập nhật có thể nhận danh sách ảnh.
- **Luồng chính:**
  1. Nhân viên gửi `POST /sach` với dữ liệu sách.
  2. Hệ thống kiểm tra tên trùng và tra các dữ liệu liên kết.
  3. Hệ thống lưu sách, liên kết tác giả/thể loại/nhà xuất bản và đồng bộ chỉ mục tìm kiếm.
  4. Nhân viên xem sách qua `GET /sach/{maSach}`.
  5. Nhân viên cập nhật qua `PUT /sach/{maSach}`; hệ thống lưu thông tin và liên kết mới.
  6. Nhân viên xóa qua `DELETE /sach/{maSach}`; hệ thống xóa bản ghi và dữ liệu chỉ mục tương ứng.
- **Luồng thay thế/ngoại lệ:**
  - **A1 — Tên sách đã tồn tại khi tạo:** từ chối tạo.
  - **A2 — ID thể loại/nhà xuất bản không tồn tại:** từ chối và nêu trường tham chiếu lỗi.
  - **A3 — Một/vài tác giả không tồn tại:** không được âm thầm lưu liên kết thiếu; trả lỗi rõ.
  - **A4 — Sách không tồn tại khi xem/sửa/xóa:** trả lỗi không tìm thấy.
  - **A5 — Người dùng không có quyền:** trả `403`, không thay đổi dữ liệu hoặc index.
- **Hậu điều kiện:** Thông tin sách và chỉ mục tìm kiếm đồng bộ; không làm mất liên kết không liên quan.
- **API:** `POST /sach`, `GET /sach`, `GET /sach/{maSach}`, `PUT /sach/{maSach}`, `DELETE /sach/{maSach}`, `GET /sach/the-loai/{maLoai}`.
- **Hiện trạng/GAP:** Tạo/xóa có guard `ADMIN`/`STAFF`; update chưa thấy guard ở service. Tạo có kiểm tra trùng tên; update không thấy kiểm tra trùng. Request tạo chưa nhận ảnh; chưa thấy xử lý/validate tồn kho trong luồng đặt hàng. Tạo/xóa đồng bộ chỉ mục tìm kiếm; luồng update hiện chưa thấy gọi đồng bộ chỉ mục. Tập mã tác giả không được service xác minh là đã tìm đủ trước khi lưu.

### UC-13 — Quản lý thể loại sách

- **Mục tiêu:** Duy trì danh mục thể loại để phân loại và lọc sách.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên.
- **Tiền điều kiện:** Người thao tác có role phù hợp; thể loại cần sửa/xóa tồn tại.
- **Dữ liệu đầu vào:** `tenLoai`, `moTa`.
- **Luồng chính:**
  1. Người thao tác lấy danh sách bằng `GET /loai-sach` hoặc chi tiết bằng `GET /loai-sach/{id}`.
  2. Tạo thể loại qua `POST /loai-sach` với dữ liệu theo `LoaiSachRequest`.
  3. Sửa dữ liệu qua `PUT /loai-sach/{id}`.
  4. Xóa qua `DELETE /loai-sach/{id}`.
  5. Hệ thống xác nhận kết quả và đảm bảo các sách liên quan không bị mất dữ liệu ngoài quy tắc xóa đã thống nhất.
- **Ngoại lệ:** ID không tồn tại; dữ liệu request sai; xóa bị ràng buộc bởi sách tham chiếu; role không đủ.
- **Hậu điều kiện:** Danh mục được lưu; danh sách sách theo thể loại phản ánh dữ liệu mới.
- **API:** `GET/POST /loai-sach`, `GET/PUT/DELETE /loai-sach/{id}`.
- **Hiện trạng/GAP:** Đọc công khai; create/update/delete có guard `ADMIN`/`STAFF`. Quy tắc xử lý sách đang tham chiếu khi xóa cần xác nhận.

### UC-14 — Quản lý tác giả

- **Mục tiêu:** Duy trì dữ liệu tác giả và liên kết tác giả với sách.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên.
- **Tiền điều kiện:** Người thao tác có quyền; tác giả cần sửa/xóa tồn tại.
- **Dữ liệu đầu vào:** `tenTG`.
- **Luồng chính:**
  1. Người thao tác xem danh sách hoặc chi tiết tác giả.
  2. Tạo tác giả với `POST /tac-gia`.
  3. Hệ thống kiểm tra tên tác giả đã tồn tại; nếu chưa, lưu và trả thông tin.
  4. Cập nhật qua `PUT /tac-gia/{id}`.
  5. Xóa qua `DELETE /tac-gia/{id}`.
  6. Danh sách sách liên quan phản ánh liên kết tác giả sau khi cập nhật.
- **Ngoại lệ:** Tên trùng khi tạo; ID không tồn tại; tác giả đang được sách tham chiếu; role không đủ.
- **Hậu điều kiện:** Dữ liệu tác giả được cập nhật theo chính sách tham chiếu.
- **API:** `GET/POST /tac-gia`, `GET/PUT/DELETE /tac-gia/{id}`.
- **Hiện trạng/GAP:** Create/update/delete có guard `ADMIN`/`STAFF`; create kiểm tra trùng tên; quy tắc xóa tác giả đã liên kết cần xác nhận.

### UC-15 — Quản lý mã giảm giá

- **Mục tiêu:** Tạo và duy trì chương trình giảm giá có điều kiện.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên.
- **Dữ liệu:** `ngayBatDau`, `ngayKetThuc`, `chietKhau` (%), `donHangToiThieu`, `moTa`; luồng đặt hàng tham chiếu mã qua `maGiamGia`.
- **Luồng chính:**
  1. Nhân viên xem danh sách/chi tiết mã giảm giá.
  2. Tạo mã qua `POST /giam-gia`.
  3. Hệ thống kiểm tra ngày bắt đầu không sau ngày kết thúc và mức chiết khấu trong 0–100%.
  4. Nhân viên cập nhật qua `PUT /giam-gia/{id}` hoặc xóa qua `DELETE /giam-gia/{id}`.
  5. Khi đặt hàng, hệ thống xác minh mã tồn tại, ngày hiện tại thuộc khoảng hiệu lực và tổng hàng đạt mức tối thiểu.
  6. Nếu hợp lệ, áp dụng giảm theo phần trăm trước khi cộng phí giao hàng.
- **Luồng thay thế/ngoại lệ:** Mã không tồn tại; ngoài ngày hiệu lực; không đủ giá trị đơn; ngày sai; chiết khấu ngoài biên; role không đủ.
- **Hậu điều kiện:** Mã hợp lệ có thể được áp dụng; đơn không hợp lệ không được ghi nhận theo chính sách.
- **API:** `GET/POST /giam-gia`, `GET/PUT/DELETE /giam-gia/{id}`.
- **Hiện trạng/GAP:** Create validate ngày và phần trăm; update chỉ kiểm tra thứ tự ngày khi cả hai ngày cùng được gửi và chưa thấy validate phần trăm. GET công khai; ghi yêu cầu `ADMIN`/`STAFF`. Không thấy trường “mã coupon” dạng chuỗi riêng; luồng đặt hàng dùng ID.

### UC-16 — Quản lý hồ sơ khách hàng

- **Mục tiêu:** Khách xem/cập nhật hồ sơ và đổi mật khẩu an toàn.
- **Tác nhân chính:** Khách hàng.
- **Tiền điều kiện:** Khách đã đăng nhập; tài khoản hiện tại tồn tại.
- **Luồng chính — xem hồ sơ:**
  1. Khách gọi `GET /kh/myInfo`.
  2. Hệ thống xác định username từ token, không lấy ID người khác từ client.
  3. Hệ thống trả các trường hồ sơ được phép hiển thị, không trả mật khẩu/hash.
- **Luồng chính — cập nhật hồ sơ:**
  1. Khách cập nhật họ tên, email, số điện thoại, địa chỉ và mã quận/huyện.
  2. Client gửi `PUT /kh/{maKH}`.
  3. Hệ thống kiểm tra email và mã quận/huyện, xác minh `maKH` thuộc khách đang đăng nhập, rồi lưu.
- **Luồng chính — đổi mật khẩu:**
  1. Khách gửi mật khẩu hiện tại, mật khẩu mới và xác nhận mật khẩu mới qua `PUT /kh/password/{maKH}`.
  2. Hệ thống xác minh mật khẩu hiện tại, xác nhận mới trùng và mật khẩu mới đạt chính sách.
  3. Hệ thống hash và lưu mật khẩu mới.
- **Luồng quản trị khách hàng:**
  1. Nhân viên/Admin có quyền xem danh sách khách qua `GET /kh` hoặc chi tiết qua `GET /kh/{maKH}`.
  2. Nhân viên/Admin có quyền xóa tài khoản qua `DELETE /kh/{maKH}` theo chính sách lưu trữ dữ liệu.
- **Ngoại lệ:** Token sai/hết hạn; ID không thuộc người dùng; email sai; địa chỉ không tồn tại; mật khẩu hiện tại sai; xác nhận không trùng; mật khẩu mới không đạt điều kiện.
- **API:** `GET /kh/myInfo`, `PUT /kh/{maKH}`, `PUT /kh/password/{maKH}`, `GET /kh`, `GET /kh/{maKH}`, `DELETE /kh/{maKH}`.
- **Hiện trạng/GAP:** `myInfo` dùng danh tính token. Các update nhận ID trực tiếp và chỉ có kiểm tra role chung (`USER` cũng được); chưa thấy kiểm tra quyền sở hữu `maKH`, nên cần kiểm thử IDOR. DTO đổi mật khẩu validate mật khẩu mới nhưng cần kiểm thử xác nhận và nội dung response. GET danh sách/chi tiết và delete được giới hạn `ADMIN`/`STAFF`; đăng ký và một số endpoint trả entity khách trực tiếp, cần xác minh JSON không chứa hash mật khẩu.

### UC-17 — Quản lý tài khoản nhân viên

- **Mục tiêu:** Quản trị viên tạo và duy trì tài khoản nhân viên.
- **Tác nhân chính:** Quản trị viên.
- **Tiền điều kiện:** Người thao tác đã đăng nhập với role `ADMIN`.
- **Dữ liệu đầu vào:** Tạo: `tenDangNhap`, `matKhau`, `hoTen`, `soCCCD`; cập nhật: `tenDangNhap`, `matKhau`.
- **Luồng chính:**
  1. Quản trị viên tạo nhân viên qua `POST /nv` với thông tin đăng nhập và hồ sơ.
  2. Hệ thống từ chối tên đăng nhập đã tồn tại, hash mật khẩu và gán role `STAFF` cùng `USER`.
  3. Quản trị viên xem danh sách qua `GET /nv`.
  4. Quản trị viên cập nhật hoặc xóa nhân viên qua `PUT/DELETE /nv/{maNV}`.
  5. Nhân viên xem hồ sơ của mình qua `GET /nv/myInfo`.
- **Luồng thay thế/ngoại lệ:** Tên đăng nhập trùng; nhân viên không tồn tại; người gọi không phải Admin; nhân viên xem ID không phải của mình.
- **Hậu điều kiện:** Thông tin nhân viên được lưu; mật khẩu không lưu dạng rõ; quyền phản ánh đúng role.
- **API:** `POST/GET /nv`, `GET/PUT/DELETE /nv/{maNV}`, `GET /nv/myInfo`.
- **Hiện trạng/GAP:** Create/list/update/delete yêu cầu `ADMIN`; truy vấn theo ID dùng `PostAuthorize` so sánh tên đăng nhập với người gọi nên Admin có thể không xem/sửa hồ sơ nhân viên khác như mong đợi. Cần xác nhận chính sách trước khi kiểm thử chấp nhận.

### UC-18 — Gửi và kiểm duyệt đánh giá

- **Mục tiêu:** Khách gửi nhận xét sách; nhân viên/Admin kiểm duyệt.
- **Tác nhân chính:** Khách hàng; tác nhân hỗ trợ: Staff/Admin.
- **Dữ liệu đầu vào:** `maSach`, `soSao`, `binhLuan`.
- **Luồng chính khách hàng:**
  1. Khách đã đăng nhập mở sách và gửi đánh giá.
  2. Client gọi `POST /danh_gia`.
  3. Hệ thống xác định khách từ token, xác nhận sách tồn tại, ghi số sao, bình luận và thời điểm tạo.
  4. Đánh giá được gắn với khách và sách.
- **Luồng chính kiểm duyệt:**
  1. Staff/Admin lấy danh sách hoặc đánh giá của một sách.
  2. Nếu nội dung vi phạm chính sách, người có quyền xóa đánh giá qua `DELETE /danh_gia/{maDanhGia}`.
- **Ngoại lệ:** Chưa đăng nhập; sách không tồn tại; số sao ngoài miền quy định; đánh giá không tồn tại; người dùng không đủ quyền.
- **Hậu điều kiện:** Đánh giá chỉ gắn với tài khoản đang xác thực; điểm trung bình/số lượt sách được cập nhật khi đọc.
- **API:** `POST /danh_gia`, `GET /danh_gia`, `GET /danh_gia/{maSach}`, `DELETE /danh_gia/{maDanhGia}`.
- **Hiện trạng/GAP:** Gửi đánh giá yêu cầu authenticated và service yêu cầu tài khoản khách; chưa thấy validation miền `soSao`. GET được mở ở HTTP layer nhưng service giới hạn `ADMIN`/`STAFF`; cần kiểm thử quyền thật ở method layer.

### UC-19 — Xem báo cáo kinh doanh

- **Mục tiêu:** Theo dõi doanh thu, đơn hàng, khách hàng và sách bán.
- **Tác nhân chính:** Nhân viên hoặc quản trị viên.
- **Tiền điều kiện:** Người dùng đã đăng nhập với role `STAFF` hoặc `ADMIN`.
- **Luồng chính:**
  1. Người dùng mở màn hình báo cáo và gọi `GET /baocao_doanhthu`.
  2. Hệ thống tổng hợp doanh thu, tổng đơn, tổng khách, tổng số sách bán, sách bán chạy, thống kê theo sách và dữ liệu thống kê phụ trợ.
  3. Hệ thống trả kết quả tổng hợp.
  4. Khi chưa có dữ liệu bán, các chỉ số tổng có giá trị mặc định phù hợp (0 hoặc “Chưa có”), không gây lỗi.
- **Ngoại lệ:** Role không đủ; lỗi truy vấn/tổng hợp; cấu trúc response thiếu chỉ số.
- **Hậu điều kiện:** Không thay đổi dữ liệu nghiệp vụ.
- **API:** `GET /baocao_doanhthu`.
- **Hiện trạng/GAP:** Service giới hạn `ADMIN`/`STAFF`; có giá trị dự phòng cho một số chỉ số null. Cần kiểm thử số liệu với đơn hủy/trả hàng vì quy tắc có tính vào doanh thu chưa được mô tả rõ.

### UC-20 — Tra cứu tỉnh và quận/huyện

- **Mục tiêu:** Cung cấp lựa chọn địa chỉ dùng khi đăng ký, cập nhật hồ sơ và đặt hàng.
- **Tác nhân chính:** Khách, khách hàng; nhân viên/Admin quản lý dữ liệu nếu được phép.
- **Luồng chính:**
  1. Client gọi `GET /tinh` để lấy danh sách tỉnh.
  2. Client gọi `GET /quan-huyen` để lấy danh sách quận/huyện và tỉnh tương ứng.
  3. Người dùng chọn địa chỉ; client gửi mã quận/huyện trong đăng ký, cập nhật hồ sơ hoặc tạo đơn.
  4. Hệ thống xác minh mã tham chiếu tồn tại trước khi lưu nghiệp vụ.
- **Luồng thay thế/ngoại lệ:** Danh sách rỗng; dữ liệu địa chỉ chưa khởi tạo; mã quận/huyện không tồn tại; lỗi nguồn dữ liệu ngoài khi khởi tạo.
- **Hậu điều kiện:** Địa chỉ được lưu bằng tham chiếu hợp lệ; không tạo hồ sơ/đơn có mã địa chỉ mồ côi.
- **API:** `GET/POST /tinh`, `GET/POST /quan-huyen`.
- **Hiện trạng/GAP:** GET danh sách công khai; POST thêm địa giới hiện cũng được cấu hình công khai theo method matcher. `ProvinceDataInitService` lấy dữ liệu ngoài khi database chưa có dữ liệu. Cần xác nhận POST tạo địa giới có phải chỉ dành cho Admin và cách xử lý khi nguồn ngoài không sẵn sàng.

## 6. Quy tắc nghiệp vụ dùng chung

1. Tài khoản khách mới có role `USER`; nhân viên tạo bởi Admin có role `STAFF` và `USER`.
2. Mật khẩu đăng ký/mật khẩu mới theo validator hiện tại: tối thiểu 8 ký tự, có ít nhất một chữ hoa và một chữ số; username tối thiểu 3 ký tự và chỉ gồm chữ/số.
3. Tổng tiền hàng bằng tổng `đơn giá × số lượng`; mã giảm giá theo phần trăm được áp dụng trên tổng hàng khi đang hiệu lực và đạt giá trị đơn tối thiểu; phí giao hàng được cộng sau giảm.
4. Đơn mới khởi tạo trạng thái “Chờ xác nhận”; bộ trạng thái còn lại gồm “Đã xác nhận”, “Đang chuẩn bị”, “Đang giao”, “Đã giao”, “Đã hủy”, “Trả hàng”.
5. Hệ thống có lưu phương thức thanh toán nhưng chưa có bằng chứng về thu tiền trực tuyến.
6. Các trạng thái chuyển tiếp hợp lệ, chính sách hủy/trả, việc tính doanh thu của đơn hủy/trả và quy tắc tồn kho cần được chủ sản phẩm xác nhận.

## 7. Hướng dẫn kiểm thử chấp nhận

### 7.1. Ma trận kiểm thử chức năng/API

| Nhóm | Dữ liệu/điều kiện chính | Kết quả cần xác nhận |
|---|---|---|
| Đăng ký | Hợp lệ, username trùng, phone trùng, username/password sai định dạng, huyện không tồn tại | Tài khoản tạo đúng một lần; lỗi không tạo dữ liệu; không lộ mật khẩu |
| Xác thực | Đúng/sai mật khẩu, username không có, token sai chữ ký/hết hạn/đã logout | Cấp token đúng role hoặc từ chối; không bỏ qua token revoke |
| Sách | Danh sách rỗng, ID không tồn tại, giá ở biên, tìm kiếm không có kết quả | Kết quả đúng bộ lọc; lỗi/empty state nhất quán |
| Giỏ hàng | Thêm mới, thêm trùng với số lượng, tăng, giảm tại 1, xóa, giỏ rỗng | Tổng dòng/tổng tiền đúng; không truy cập giỏ người khác |
| Đơn hàng | Giỏ rỗng, mã giảm giá biên ngày, dưới mức tối thiểu, địa chỉ sai, tồn kho thiếu | Không phát sinh đơn lỗi; transaction rollback; tổng tiền chính xác |
| RBAC/IDOR | Thiếu token, User gọi Admin API, User thay `maKH`/`maDonHang`, Staff thử quản lý nhân viên | `401`/`403` hoặc `404` phù hợp; dữ liệu người khác không bị đọc/sửa |
| Báo cáo | Không có đơn, có đơn bán/đơn hủy/đơn trả | Chỉ số đầy đủ và quy tắc tổng hợp nhất quán |
| Lỗi API | JSON sai, field null, giá trị ngoài biên, bản ghi không tồn tại | Status HTTP và message theo hợp đồng; không có stack trace |

### 7.2. Mã trạng thái HTTP mục tiêu

- `200 OK`: đọc/cập nhật/xóa hoặc thao tác thành công theo hợp đồng hiện hành.
- `201 Created`: tạo mới thành công nếu API được chuẩn hóa để trả status tạo tài nguyên.
- `400 Bad Request`: request sai định dạng, validation thất bại hoặc vi phạm điều kiện nghiệp vụ.
- `401 Unauthorized`: thiếu token hoặc token không hợp lệ/hết hạn.
- `403 Forbidden`: đã xác thực nhưng không đủ vai trò/quyền.
- `404 Not Found`: tài nguyên không tồn tại; cân nhắc trả `404` thay vì tiết lộ quyền sở hữu.
- `500 Internal Server Error`: lỗi ngoài dự kiến; response không chứa stack trace hoặc bí mật.

> Mã nguồn hiện chưa đặt status `201` rõ cho tất cả endpoint tạo mới; `RuntimeException` hiện được ánh xạ thành `400`, kể cả một số lỗi không dự kiến. Bộ Postman cần ghi nhận hiện trạng và đánh dấu khác biệt so với hợp đồng mục tiêu.

### 7.3. Kiểm thử bảo mật Burp Suite

1. Kiểm tra request không token, token sai chữ ký, hết hạn, thu hồi và token có role khác.
2. Thay đổi ID trong path/body/query ở hồ sơ, đơn hàng, sách và đánh giá; xác minh quyền sở hữu/role ở server.
3. Sửa giá, số lượng, phí giao hàng, mã giảm giá và trạng thái đơn trong request; server phải tự xác minh/tính lại dữ liệu tin cậy.
4. Thử payload injection/XSS an toàn trong môi trường kiểm thử; xác minh dữ liệu được validate/encode và không thực thi.
5. Rà soát response đăng ký, hồ sơ, lỗi nghiệp vụ và lỗi máy chủ để phát hiện hash mật khẩu, JWT, khóa ký, stack trace hoặc dữ liệu cá nhân không cần thiết.
6. Lưu request/response đã ẩn thông tin bí mật; không lưu mật khẩu hoặc token thật trong tài liệu kiểm thử.

## 8. Điểm cần xác nhận trước nghiệm thu

- Quy trình chuyển trạng thái đơn; vai trò nào được hủy/trả và điều kiện theo từng trạng thái.
- Khách có được xem lịch sử đơn và endpoint/role nào áp dụng; xác nhận yêu cầu quyền sở hữu đơn.
- Phạm vi quản trị: Staff hay chỉ Admin được thêm/sửa/xóa sách, thể loại, tác giả, giảm giá và đánh giá.
- Ngưỡng thời gian phản hồi, tải đồng thời và số lượng dữ liệu mục tiêu cho kiểm thử hiệu năng.
- Danh sách trình duyệt/phiên bản và tiêu chí responsive tối thiểu.
- Quy tắc tồn kho khi thêm vào giỏ, lúc checkout, hủy đơn và trả hàng.
- Có cần thanh toán trực tuyến hay chỉ lưu phương thức thanh toán để xử lý ngoài hệ thống.
- Quy tắc đổi/trả hàng, lưu lịch sử trạng thái và cách tính doanh thu cho đơn hủy/trả.
- Mã HTTP chuẩn cho create/update/delete và cấu trúc chung của lỗi API.
- Việc tạo tài khoản trùng email có bị cấm hay hiện chỉ username/số điện thoại là duy nhất.

## 9. Truy vết yêu cầu — Use Case

| Use Case | Yêu cầu chức năng | Yêu cầu phi chức năng |
|---|---|---|
| UC-01 | REQ-020, REQ-021, REQ-015 | NFR-007, NFR-009, NFR-017 |
| UC-02 | REQ-022, REQ-024, REQ-029 | NFR-007, NFR-008, NFR-009 |
| UC-03 | REQ-022, REQ-023 | NFR-007, NFR-014 |
| UC-04 | REQ-022, REQ-024 | NFR-007, NFR-008 |
| UC-05 | REQ-023, REQ-024 | NFR-007, NFR-009 |
| UC-06 | REQ-001, REQ-003, REQ-004, REQ-005, REQ-007 | NFR-001, NFR-004, NFR-005, NFR-006 |
| UC-07 | REQ-006, REQ-008, REQ-036, REQ-037 | NFR-001, NFR-002, NFR-006 |
| UC-08 | REQ-009–REQ-013 | NFR-007, NFR-008, NFR-012 |
| UC-09 | REQ-014–REQ-019 | NFR-012, NFR-013, NFR-014 |
| UC-10 | REQ-032, REQ-034, REQ-036–REQ-040 | NFR-007, NFR-008, NFR-011 |
| UC-11 | REQ-019, REQ-027, REQ-028, REQ-043, REQ-045 | NFR-007, NFR-008, NFR-011 |
| UC-12 | REQ-003, REQ-030, REQ-031, REQ-034 | NFR-008, NFR-011, NFR-021 |
| UC-13 | REQ-005, REQ-030, REQ-034 | NFR-008, NFR-011 |
| UC-14 | REQ-005, REQ-030, REQ-034 | NFR-008, NFR-011 |
| UC-15 | REQ-003, REQ-012, REQ-030, REQ-034 | NFR-008, NFR-011, NFR-012 |
| UC-16 | REQ-025, REQ-026, REQ-028 | NFR-007–NFR-011 |
| UC-17 | REQ-029, REQ-034 | NFR-007, NFR-008, NFR-009 |
| UC-18 | REQ-003, REQ-040, REQ-046 | NFR-007, NFR-010, NFR-014 |
| UC-19 | REQ-033, REQ-040 | NFR-001, NFR-012, NFR-014 |
| UC-20 | REQ-015, REQ-016, REQ-024 | NFR-012, NFR-014 |
| Xuyên suốt | REQ-002, REQ-035–REQ-046 | NFR-003, NFR-015–NFR-021 |
