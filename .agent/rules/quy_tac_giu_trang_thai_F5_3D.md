# QUY TẮC BẮT BUỘC: GIỮ NGUYÊN GÓC NHÌN 3D & TRẠNG THÁI CÁC THẺ ẨN/HIỆN KHI NHẤN F5 TRÊN CHROME

Quy tắc này áp dụng bắt buộc cho **mọi thao tác chỉnh sửa mã nguồn mô hình 3D, giao diện hoặc đóng gói HTML** trong dự án `/home/duph/Du/Nha_hai_tang`:

## 1. Bảo toàn tuyệt đối trạng thái người dùng khi nhấn F5 (`nha2tang_view_state_v1`)
- Mô hình 3D đã được tích hợp bộ lưu & khôi phục trạng thái tự động `window.House3D.viewState` (lưu trong `localStorage` với khóa `nha2tang_view_state_v1`, kèm cơ chế dự phòng `window.parent.localStorage` & `window.top.name`, và tự động ghi đồng bộ tại sự kiện `beforeunload` / `pagehide`).
- **TUYỆT ĐỐI KHÔNG** xóa, vô hiệu hóa, đổi tên khóa `nha2tang_view_state_v1`, hoặc viết mã ép đặt lại (hard-reset) góc nhìn camera (`camState.target`, `camState.spherical`) hay trạng thái bật/tắt các thẻ/checkbox khi trang tải lại (nhấn F5).
- Trạng thái mặc định ban đầu (`onlyT1` + cắt thấp tường `1,15 m`) **chỉ áp dụng khi người dùng mở lần đầu tiên (chưa có dữ liệu lưu trong `localStorage`) hoặc khi người dùng chủ động bấm nút `↺ Mặc định gốc` (`#btn-reset-default-view` / `#btn-sidebar-reset-view`)**.

## 2. Quy tắc khi thêm thẻ / nút ẩn hiện / lớp 3D mới
- Khi thêm công tắc lớp mới vào `#sidebar-3d`, ưu tiên dùng thẻ `<input type="checkbox" id="toggle-...">` hoặc `<input type="range" id="range-...">` có `id` cố định để bộ `viewState` tự động quét, lưu và khôi phục khi nhấn F5 (các công tắc đã có từ trước vẫn giữ nguyên trạng thái người dùng đang bật/tắt; chỉ công tắc mới chưa từng có trong bản lưu mới nhận giá trị mặc định của nó).
- Nếu thêm biến trạng thái riêng không dùng `<input>` (ví dụ nút bật/tắt độc lập trên `#top-bar`), bắt buộc bổ sung trường đó vào `collectors.panel` và khối khôi phục `savedSnap.panel` trong `js/ui/panel-controls.js`, đồng thời gọi `ns.viewState.scheduleSave()` khi giá trị thay đổi.

## 3. Bắt buộc đóng gói & làm mới mã chống cache sau MỌI thay đổi 3D
Sau bất kỳ thay đổi nào trong `index.html`, `css/` hoặc `js/`, AI **bắt buộc chạy đủ 2 lệnh sau** trước khi báo hoàn tất cho người dùng:
1. `python3 build_single_html.py` — Tự động cập nhật mã băm `?v=<hash>` cho các tệp `.css`/`.js` trong `index.html` (để nhấn F5 thường trên Chrome nạp ngay mã mới, không bị dính cache cũ) và đóng gói lại `Nha_2_Tang_3D_Chia_Se.html`.
2. `python3 build_web_portal.py` — Đồng bộ ngay bản mới nhất sang `Trang_Web_Xem_Truc_Tuyen_Khong_Tai_File.html` và `web_publish/index.html`.
