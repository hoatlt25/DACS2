CÁCH CHẠY
1. Mở thư mục này bằng VS Code.
2. Cài extension "Live Server" (của Ritwick Dey).
3. Chuột phải vào index.html -> "Open with Live Server".
(Không bấm đúp mở thẳng file được, vì trình duyệt chặn việc đọc các file .js riêng khi mở kiểu file://)

CÁCH THÊM TRANG MỚI (ví dụ trang "Ưu đãi")
1. Tạo js/pages/UuDai.js:   function UuDai() { return <div className="trang">...</div>; }
2. Tạo css/uudai.css và thêm <link> vào index.html (nếu cần CSS riêng).
3. Thêm <script type="text/babel" src="js/pages/UuDai.js"></script> vào index.html (trước App.js).
4. Thêm 1 dòng vào DANH_SACH_TRANG trong js/App.js.

CÁCH BỚT TRANG: xóa dòng trong DANH_SACH_TRANG, xóa <script> và file tương ứng.
