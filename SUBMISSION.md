# Take Ownership – bài nộp

## Thành viên
- Đoàn Ngọc Mạnh (GitHub: ngocmanhnct)
- Huỳnh Gia Định (GitHub: hgdinh2k5)

## Chạy app
Cần Node.js 22.12 trở lên, uv và Google Chrome (cho test e2e).

    npm install
    npm run seed
    npm run dev

- Cửa hàng: http://localhost:5173
- Quản trị: http://localhost:5173/admin/products, /admin/orders, /admin/overview
- Tra cứu đơn: http://localhost:5173/lookup

## Test
`npm test` chạy Vitest, pytest (có test phí ship và tồn kho) và một test Playwright đặt đơn trên Google Chrome đã cài. Test e2e tự bật backend ở cổng 8001 và frontend ở cổng 5174 với database riêng `takeownership.test.db`, nên không đổi dữ liệu thật và chạy được cả khi `npm run dev` đang chạy.

## Phần làm thêm đã làm và cách thử
- Sắp xếp theo giá hoặc theo pin: ô sắp xếp ở trang chủ.
- Giỏ hàng còn sau khi refresh: thêm máy vào giỏ rồi tải lại trang.
- Báo lỗi số điện thoại (đúng 10 chữ số, bắt đầu bằng 0) và email sai lúc thanh toán: nhập 090123 hoặc email thiếu @.
- Xoá sản phẩm có hỏi xác nhận: /admin/products, bấm Xoá.
- Đổi trạng thái đơn, đơn chuyển sang Đã huỷ thì hoàn tồn kho: /admin/orders.
- Khách tra cứu đơn bằng số điện thoại: /lookup.
- Trang tổng quan: /admin/overview (doanh thu, số đơn, máy sắp hết hàng).

## Tính năng tự đề xuất
Lọc theo pin tối thiểu ở trang chủ (Tất cả, Từ 80%, Từ 90%); khi lọc thì ẩn phụ kiện vì không có pin. Cách thử: bấm "Từ 90%" ở hàng nút Pin trên trang chủ.

## Chưa xong
- `npx tsc -b` còn lỗi kiểu TypeScript (một phần do kiểu của react-router 7 chưa khớp @types/react 18). Bốn lệnh npm install, npm run dev, npm run seed, npm test không bị ảnh hưởng.

## Tài liệu AgentWorks
- agentworks-docs/define/requirements/requirements.md
- agentworks-docs/deliver/plans/execution-plan.md
- agentworks-docs/deliver/build-and-verify/
- agentworks-docs/audit.md