# Requirements Quality Checklist

Đối chiếu với [Đặc tả chức năng và Use Case — FBC Bookstore](./Đặc_tả_chức_năng_Use_Case.md).

## Phạm vi và cấu trúc

- [x] Phạm vi được giới hạn theo 13 REST controller hiện có.
- [x] Có tác nhân, mức ưu tiên, tiền/hậu điều kiện và luồng chính/ngoại lệ cho use case.
- [x] Có bảng truy vết từ use case tới yêu cầu.
- [x] Phân biệt chức năng hiện có, giả định và ngoài phạm vi.

## Chất lượng yêu cầu

- [x] Mỗi yêu cầu chức năng có mã `REQ-XXX`.
- [x] Mã yêu cầu duy nhất và tuần tự từ `REQ-001` đến `REQ-025`.
- [x] Yêu cầu dùng ngôn ngữ có thể kiểm thử, tập trung vào hành vi hệ thống.
- [x] Các luồng trọng yếu có điều kiện chấp nhận/ngoại lệ cụ thể.
- [x] Có tiêu chí thành công đo lường được và không phụ thuộc công nghệ triển khai.

## Rủi ro và xác nhận

- [x] Quy tắc giảm giá, tổng tiền và trạng thái đơn được ghi theo bằng chứng trong mã.
- [x] Không giả định có xử lý thanh toán trực tuyến.
- [x] Mâu thuẫn về quyền xem/cập nhật đơn hàng và chuyển trạng thái được đánh dấu cần xác nhận.
- [x] Không tìm thấy constitution trong workspace; chưa thể đánh giá đối chiếu nguyên tắc dự án.
