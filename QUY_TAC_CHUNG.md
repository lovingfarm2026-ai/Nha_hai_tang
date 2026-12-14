# BỘ QUY TẮC CHUNG — MÔ HÌNH 3D & HỒ SƠ THI CÔNG 2D NHÀ 2 TẦNG LÔ GÓC 45°

Tài liệu này là bộ chuẩn thống nhất lưu trực tiếp trong thư mục dự án trên máy (`/home/duph/Du/Nha_hai_tang/QUY_TAC_CHUNG.md`), đồng bộ với mã nguồn `js/core/constants.js`, 7 mô-đun 3D, tệp chia sẻ `Nha_2_Tang_3D_Chia_Se.html` và hồ sơ bản vẽ thi công `Ban_Ve_Thi_Cong_2D_Tang_1.pdf`.

---

## 1. Quy tắc Trạng thái Mặc định khi Mở trang / Nhấn F5 & Xuất PDF
- **Mặc định khi nhấn F5:** Hiển thị **Tầng 1 (`onlyT1`)** ở chế độ **✂️ Cắt thấp tường `1,15 m`** để quan sát trọn vẹn toàn bộ thiết bị bếp, chậu rửa đôi lõm sâu, thiết bị vệ sinh, nội thất, cầu thang 21 bậc và hệ thống điện mà không bị tường che khuất (đồng thời ẩn gọn hộp lô cuốn cửa cuốn trên cao khi đang cắt thấp tường).
- **Xuất 4 Bản vẽ Thi công 2D Chuẩn Khung Giấy A4 Ngang (`297 × 210 mm`) & Vector Không Mờ Khi Zoom (`Ban_Ve_Thi_Cong_2D_Tang_1.pdf` / `.html`):**
  - Toàn bộ 4 tờ bản vẽ Tầng 1 (`KT-KC-01`, `CN-01`, `ĐN-01`, `MC-01`) thiết kế trực tiếp trên **khung giấy ISO A4 Ngang thật (`297 × 210 mm`)**, ghi rõ `NGÀY XUẤT` ở góc trên bên trái; tờ `KT-KC-01` có **Dấu mặt cắt đứng `A–A` kèm mũi tên hướng nhìn**, dim chi tiết tường & cửa WC1 (`280 + Cửa 680 + 200`), ký hiệu CAD hình dáng thật của bồn cầu/lavabo/chậu rửa; tờ `MC-01` thể hiện rõ **tường gạch xây gạch chéo `45°`** và dim đầy đủ kích thước mọi cửa sổ & cửa ra vào.
  - Trình xem `Ban_Ve_Thi_Cong_2D_Tang_1.html` phóng to bằng kích thước layout Vector trực tiếp (không dùng CSS `transform: scale`), sắc nét 100% tới mức zoom `800%`.
  - Toàn bộ mô hình 3D đóng gói gọn vào **1 tệp HTML độc lập duy nhất**: `Nha_2_Tang_3D_Chia_Se.html`.

---

## 2. Quy tắc Kết cấu Đã Tính Toán An Toàn (TCVN 5574:2018) & Hệ Khung Mái Tôn – Trần Thả T2
- **Phần Đã đổ (Màu xám):** 7 Đài cọc ép âm `DC1–DC4`, Giằng móng BTCT `220×400 mm` (`-0,45 m`) và 7 Cột chính `C1–C7` (`220×220 mm`).
- **Phần Chưa thi công (Màu vàng cam — Hệ Dầm Sàn T2 `+3,60 m` & 6 Trụ T2 `CB1–CB6`):**
  - Dầm khung chính Trục `1, 2, 3, B`: **`220 × 380 mm`**; Dầm chính Trục `A` (đỡ cột cấy `CB1`, nối thẳng ra dầm bo ban công): **`220 × 400 mm`**.
  - Dầm chính mặt vát `45°` (nhịp xiên `5,58 m`): **`220 × 450 mm`** chống võng nứt tường.
  - Dầm phụ `DP-T2A` (`x = 6,26 m` đỡ tường Phòng 2): **`220 × 350 mm`**; `DP-WC1` (`x = 3,05 m` thông suốt Trục B→A): **`200 × 350 mm`**; Dầm khóa ngang (`z = 2,06 m` từ `CB4` sang Trục 2): **`200 × 320 mm`**; `DP-T2B` khóa lỗ thang: **`180 × 300 mm`**.
  - **Ban công Tầng 2 đua `0,90 m` (`900 mm`):** Dầm công-xôn **`220 × 300 mm`** + Dầm bo viền ngoài **`150 × 250 mm`**.
  - **Khung đỡ Téc nước Inox 1500L trên nóc WC P1:** 3 trụ `CB4, CB5, CB6` (**`180 × 180 mm`**) cùng Cột `C3 (2-B)` và 4 dầm bo khép kín **`180 × 250 mm`** đỡ bản sàn BTCT dày `120 mm`.
- **Hệ Trần thả thạch cao `600×600 mm` & Khung sắt Mái tôn Tầng 2 (`roof-ceiling.js`):**
  - Trần thả tấm thạch cao `600×600×9 mm` ở cao độ thông thủy **`+2,82 m`** chỉ lắp cho Phòng 1, Phòng 2 và Sảnh Giữa (**không lắp trần giả trong 3 phòng WC**, vì trần WC đã đổ bê tông cốt thép); có nắp thăm trần `600×600` tại đỉnh thang leo.
  - Khung mái tôn 2 mặt vát lô góc đặt **100% gác lên trên đỉnh tường** (`y = +3,24 m`, đỉnh nóc `+4,36 m`, **không có thanh chống xiên cắm xuống tường/trần**), khoảng hở trên đỉnh Téc 1500L thoáng **`37–58 cm`**, có nút **`🔩 Chỉ Khung sắt mái`** để ẩn riêng tôn kiểm tra kèo xà gồ.
  - **Cửa nắp thăm lên mái `600 × 600 mm` chống dột tuyệt đối:** Khung cổ be thành cao `12 cm` + máng tạt nước thượng lưu, nắp đẩy bản lề + 2 ty chống; **bỏ hoàn toàn bậc thang lộ trên mái tôn** (tránh dột chân vít), thay bằng **Khuyên móc dây bảo hiểm an toàn chữ D hàn trực tiếp vào thân kèo thép trong miệng cửa thăm** (0 lỗ khoan xuyên tôn).

---

## 3. Quy tắc Cầu thang Chữ U 21 Bậc Cung Sinh Thu Gọn (`constants.js`, `architecture.js`)
- **Số bậc & Cao độ:** Cao tầng `3,60 m` chia **`21` bậc** (cung **SINH**), cao bậc `171,4 mm`.
- **Chiếu nghỉ rộng rãi & Chân thang thu gọn không lấn Phòng khách:**
  - Chiều sâu chiếu nghỉ = Chiều rộng vế thang = **`0,90 m`** (`z = 0,14 → 1,04 m`), đã bỏ hoàn toàn chi tiết dầm bê tông thừa dưới gầm bậc quạt.
  - Chia nhịp **`7` bậc Vế 1 + `6` bậc quạt `30°` + `7` bậc Vế 2 + Bậc `21` (Sàn T2)** với mặt bậc cốt `205 mm` + mũi đá `25 mm` = mặt bước chân `230 mm`, thu gọn chân thang T1 về **`z = 2,475 m`** (tách thoáng khỏi Sofa & Bàn trà `> 1,10 m`).

---

## 4. Quy tắc Hệ Cửa, Tam cấp Trong Đất, Cửa Cuốn Tự Động, Rèm 3D & Tủ Bếp Chậu Lõm
- **Bậc tam cấp & Cửa cuốn tự động cửa chính (`3,60 × 2,65 m`):** 3 bậc tam cấp đá Granite xây âm lùi `0,84 m` **nằm gọn 100% trong chỉ giới đất**; cửa cuốn tự động có nan sọc ngang khe thoáng 3D, 2 ray dẫn hướng `U80×60`, lô cuốn, mô-tơ + UPS.
- **Cửa sổ Phòng khách T1:** Mở rộng gấp rưỡi chiều rộng thành **`1,80 × 1,30 m`** (`1.800 × 1.300 mm`, 3 cánh cân đối, bệ `0,90 m → đỉnh 2,20 m`) kèm **rèm vải xếp ly sóng 3D** kéo tách 2 bên như thật.
- **Cửa sổ Bếp T1:** Kích thước **`1,00 × 0,50 m`** (`1.000 × 500 mm`, bệ `0,92 m`), thiết kế **cửa kính kéo ngang 2 cánh** dùng **kính phản quang 1 chiều** (trong bếp nhìn ra thoáng sáng, ngoài ngõ nhìn vào tráng gương kín đáo) kết hợp **khung song sắt hộp an toàn** bên trong.
- **Tủ bếp chữ L (`3,00 × 1,96 m`) & Chậu rửa đôi lõm sâu thật `22 cm`:** Mặt đá Marble cao `0,81 m` đục lỗ âm thực tế cho **2 hố chậu Inox 304 sâu `220 mm`** + bầu rốn lọc rác + vòi cổ ngỗng nóng lạnh, gạch bông hoa văn Đông Dương ốp bếp, kệ gỗ gia vị & bộ tranh trang trí bàn ăn.
- **Tận dụng 2 cánh cửa gỗ thịt hiện có (`2.205 × 605 mm` & `2.205 × 592 mm`) & 3 bộ cửa nhôm kính NVS hiện có (`650–680 × 1.980–2.000 mm`):**
  - 2 cánh cửa gỗ ghép nguyên bộ cửa đôi **`1.197 × 2.205 mm`** lắp tại mặt tiền vát `45°` Phòng 2 Tầng 2 (thẳng trục cửa chính T1), hai bên là 2 cửa sổ cân đối.
  - 3 bộ cửa nhôm kính `NVS` hiện có lắp vừa khít cho cả 3 phòng vệ sinh (`WC T1`, `WC P1`, `WC P2` — phào nẹp `2,5 cm` 3 cạnh trên + trái + phải, không có nẹp đáy), kết hợp **Gờ đá Granite chắn nước cao `4,5 cm`** tại toàn bộ ngưỡng cửa WC.
- **Sàn Ban công Tầng 2 hạ cốt chống tràn `5,5 cm` & Nội thất Phòng 1 – Phòng 2 T2:**
  - Cốt mặt gạch đặc `400×400 mm` ngoài Ban công T2 thấp hơn mặt sàn trong nhà **`5,5 cm`**, có rãnh thu Inox sát chân lan can và **mành phơi tách thành nút bật/tắt riêng `🎋 Mành phơi` (mặc định tắt)**.
  - Phòng 1 & Phòng 2 T2 đều có cửa đi ra ban công ở giữa + 2 cửa sổ 2 bên, kệ bếp mini + chậu rửa đơn + bếp ga/từ + **giá treo bát đĩa 2 tầng `78×48 cm` gắn gọn trong lòng tường**, bàn làm việc, giường góc cạnh WC, tủ áo, tủ lạnh mini, và **2 bộ điều hòa treo mặt tiền** (dàn nóng treo giá chữ L góc khuất ban công).
  - Máy giặt cửa ngang đặt trên mặt sàn đặc Sảnh chung T2 (`rotation.y = 0`, cửa lồng quay ra ngoài), thang sắt kiểm tra nâng chân lên `1,20 m` không vướng máy giặt.

---

## 5. Quy tắc Cấp Thoát Nước Âm Tường 100%, Téc 1500L Có Gờ Chắn Tràn, Phao Điện Nổi & Điện Nước Cho Thuê
- **Téc nước Inox 1500L Ngang chuẩn Sơn Hà (`Ø1.140 × 1.470 × 1.380 mm`, tách vào nhóm Kiến trúc – Kết cấu) + Gờ chắn tràn 4 phía:**
  - Sàn bê tông nóc WC P1 xây **gờ be chắn nước 4 phía cao `8 cm`** kèm phễu thu sàn tràn khẩn cấp `Ø60` (tắc phao không bao giờ tràn nước xuống trần T2).
  - Bơm đẩy bể ngầm được điều khiển tự động bằng **Phao điện nổi chống tràn Radar `ST-70AB`** trên đỉnh Téc; **Bơm tăng áp điện tử `200W`** đặt gọn dưới gầm bụng Téc 1500L.
- **Bể nước ngầm (`4,6 m³`) & Bể phốt 3 ngăn tách vào nhóm Kết cấu** (tắt đường ống nước vẫn thấy rõ két nước & 2 bể ngầm); khi bật `🚰 Phần Cơ`, tường tự động chuyển bán trong suốt `52%` để nhìn xuyên toàn bộ ống âm tường.
- **100% Đường ống cấp nước PPR đi âm vuông góc trong lõi tường & đấu tận chân thiết bị:** Đấu đủ đầu chờ Nóng/Lạnh trực tiếp vào cả **3 Bình nóng lạnh**, 3 Bồn cầu 1 khối, 3 Lavabo, **3 bộ Vòi sen cầm tay treo tường đơn giản**, **3 Vòi giặt thấp `0,48 m`**, 3 Chậu rửa bếp và Máy giặt chung.
- **3 Công tơ nước đủ 2 van khóa + 2 rắc co ở cả 2 đầu & 3 Vòi nước ngoài Ban công:**
  - `ĐHN-P1` và `ĐHN-P2` đặt gọn trong **Hộp tủ kỹ thuật cửa kính âm tường Sảnh Giữa T2** (ngay cạnh `HKT1`, tiết kiệm ống tối đa mà không lộ ống); mỗi đồng hồ đều có **van bi khóa ở cả 2 đầu** chống chảy ngược khi tháo bảo trì.
  - **3 Vòi nước rửa sân/tưới cây ngoài Ban công T2** (`2` vòi mặt dài `8 m` + `1` vòi mặt tiền vát `4 m`) trích trực tiếp từ **đường nước tổng chung trước đồng hồ** (không qua công tơ các phòng).
- **Thoát nước mưa mái (3 lỗ mặt 8m), Thoát chậu bếp T2 & Quạt hút mùi đi thẳng sát tường:**
  - Mặt dài `8 m` bố trí **3 lỗ thoát máng xối (`x = 0,24 m; 4,10 m; 8,02 m`)**, ống quặt gọn vào dưới gầm mái để **ôm sát mặt tường** dẫn xuống Hố ga ngõ (tuyệt đối không đi vòng ra ngoài ban công).
  - Chậu rửa bếp Phòng 1 (`x = 0,32 m`) và Phòng 2 (`x = 7,86 m` sát cột `CB1`) đi ống thoát đứng `Ø60` thả thẳng trực tiếp xuống tuyến ống gom ngầm về Hố ga ngõ.
  - 3 phòng WC lắp **quạt hút mùi đồng trục chuyên nối ống tròn `Ø110` (`Hon&Guan HF-100P / Tico nối ống cổ tròn Ø110`, tích hợp sẵn van bướm 1 chiều trong lòng ống, `~290.000–350.000 đ`)** đút khít trực tiếp vào ống nhựa `uPVC Ø110` (thay cho quạt gắn tường vuông có cửa chớp đẩy sau vốn không nối được ống âm tường); WC Phòng 2 lắp âm trần bê tông giấu kín 100% ống trên trần giả.
- **Ổ cắm – Công tắc thuộc lớp Kiến trúc & Theo dõi Tiến độ Chuột phải 3D:**
  - Toàn bộ ổ cắm, công tắc và Tủ điện tổng `MSB-B4` (`4` công tơ tại Góc Trục B–4, cao `1,04 m`) gắn trực tiếp vào lớp **Kiến trúc** (ẩn dây dẫn điện vẫn thấy rõ vị trí từng ổ cắm, công tắc).
  - **Nhấp chuột phải vào bất kỳ hạng mục 3D nào** để đánh dấu **`✅ Đã thi công xong`** (đổi màu xanh lá), **`🚧 Đang thi công`** (vàng cam), trả màu gốc hoặc ẩn tạm (tự lưu vào `localStorage`), và tra cứu bảng mua vật tư tại `Bang_Boc_Tach_Vat_Tu_Mua_Sam.html`.
