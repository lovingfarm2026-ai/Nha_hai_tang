---
trigger: always_on
---

# BỘ QUY TẮC THIẾT KẾ & DỰNG MÔ HÌNH 3D KẾT CẤU THEO TCVN (v2.0)
**Áp dụng cho:** Nhà ở kết hợp kinh doanh 2 tầng (sàn BTCT đổ toàn khối)
**Tiêu chuẩn tham chiếu:**
- **TCVN 5574:2018** – Thiết kế kết cấu bê tông và bê tông cốt thép
- **TCVN 2737:2023** – Tải trọng và tác động
- **TCVN 4453:1995** – Kết cấu BT & BTCT toàn khối – Quy phạm thi công và nghiệm thu

---

## 1. THÔNG SỐ HÌNH HỌC CỐ ĐỊNH CỦA CÔNG TRÌNH (KHÔNG TỰ Ý THAY ĐỔI)
- **Diện tích sàn tầng 1:** ~41–43 m², lô góc 2 mặt tiền, có góc vát chéo 45° tại mặt tiền chính.
- **Hệ lưới trục cơ bản:**
  - Phương ngang (Trục A–B): rộng ~4,31 m.
  - Phương dọc (Trục 1–2–3–mặt vát): tổng chiều dài tường hậu ~12,00 m (Khoang 1–2 ~4,09 m; Khoang 2–3 ~2,84 m; Khoang đầu vát ~5,00 m).
  - Tuyến mặt tiền vát 45°: nối từ điểm (0,00; 7,69) đến (4,31; 12,00). Khi lập trình 3D (Three.js hệ tay phải), khóa góc xoay mặt vát là `-Math.PI / 4` (-45°), tuyệt đối không làm vuông hóa lô đất.
- **Chiều cao tầng 1 (mặt sàn T1 đến mặt sàn T2):** 3,60 m (từ cốt +0,45 m lên +4,05 m).
- **Các khu vực kết cấu nhạy cảm bắt buộc thể hiện rõ:**
  1. Dầm giao góc vát chéo 45° (chịu uốn + xoắn).
  2. Dải ban công công-xôn đua tổng **1,10 m** dọc 2 mặt tiền (không xây tường gạch đè lên mép ngoài), tách làm 2 vùng:
     - **Vùng đi lại bên trong lan can:** rộng **0,85–0,90 m**.
     - **Vùng đặt chậu cây phía ngoài lan can (không đi lại):** rộng **0,20–0,25 m** (đã tính gờ bê tông mép ngoài dày 50–60 mm để lọt lòng đặt chậu đạt tối thiểu 150–190 mm).
  3. Ô khoét lỗ cầu thang tại trần tầng 2.
  4. Bản sàn bê tông nóc WC Tầng 2 (cao độ +2,50 m so với sàn T2, dày 120–140 mm) đỡ téc nước inox 1500L.

---

## 2. VẬT LIỆU & LỚP BÊ TÔNG BẢO VỆ (TCVN 5574:2018)
### 2.1. Thông số vật liệu mặc định
- **Bê tông:** Cấp độ bền **B20** (tương đương Mác 250):
  - Cường độ chịu nén tính toán: $R_b = 11.5\text{ MPa}$
  - Cường độ chịu kéo tính toán: $R_{bt} = 0.90\text{ MPa}$
  - Mô-đun đàn hồi: $E_b = 27.5 \times 10^3\text{ MPa}$
- **Cốt thép dọc chịu lực (thép vằn):**
  - Ưu tiên **CB400-V** ($R_s = 350\text{ MPa}$, $R_{sw} = 280\text{ MPa}$) hoặc **CB300-V** ($R_s = 260\text{ MPa}$, $R_{sw} = 210\text{ MPa}$).
- **Cốt thép đai / thép cấu tạo (thép trơn $\phi 6, \phi 8$):**
  - **CB240-T** ($R_s = 210\text{ MPa}$, $R_{sw} = 170\text{ MPa}$).

### 2.2. Chiều dày lớp bê tông bảo vệ cốt thép $a_0$ (TCVN 5574:2018 – Điều 10.3.1, Bảng 19)
- Lớp bê tông bảo vệ không nhỏ hơn đường kính thanh thép lớn nhất $d$ và tuân thủ giá trị tối thiểu:
  - **Sàn và tường trong nhà (độ ẩm bình thường):** 20 mm (tối thiểu 15–20 mm với bản sàn mỏng).
  - **Dầm và cột trong nhà:** 25–30 mm.
  - **Cấu kiện ngoài trời / vùng ẩm ướt (ban công đua 1,10 m, sàn WC, sàn nóc đặt téc nước):** 25–30 mm.
  - **Móng (có lớp bê tông lót):** $\ge 40\text{ mm}$.

---

## 3. QUY TẮC CẤU TẠO DẦM BTCT (TCVN 5574:2018)
### 3.1. Sơ bộ tiết diện dầm
- Chiều cao dầm chính: $h \approx (1/12 \text{ đến } 1/10) L$. Với nhịp ngang $L \approx 4,31\text{ m}$, tiết diện sơ bộ dầm chính tham khảo $220 \times 350\text{ mm}$ hoặc $220 \times 400\text{ mm}$.
- Chiều cao dầm phụ: $h \approx (1/16 \text{ đến } 1/12) L$.
- **Dầm công-xôn đỡ ban công 1,10 m:** Tại các vị trí đầu cột chịu lực, ưu tiên vươn dầm công-xôn (có thể vát đáy dầm gọn thẩm mỹ) đỡ bản sàn ban công để giảm võng và chống nứt đầu mút khi đặt chậu cây chạy dài.

### 3.2. Bố trí, neo và nối cốt thép dọc (Điều 10.3.2 & 10.3.3 – TCVN 5574:2018)
- **Nguyên tắc chịu lực:**
  - Giữa nhịp dầm: chịu mô-men dương $\rightarrow$ **thép lớp dưới** chịu lực chính.
  - Gần gối tựa (đầu cột) & dầm công-xôn ban công: chịu mô-men âm $\rightarrow$ **thép lớp trên** (và thép gia cường mũ dầm) chịu lực chính.
- **Vị trí nối chồng (nếu phải nối thanh):**
  - **Thép lớp dưới:** Cấm nối ở giữa nhịp; chỉ nối ở vùng gần gối tựa ($1/4$ đến $1/3$ nhịp tính từ mép cột).
  - **Thép lớp trên:** Cấm nối ở sát cột hoặc sát gốc ban công; chỉ nối ở vùng giữa nhịp ($1/3$ khoảng giữa nhịp trong nhà).
  - **Tỷ lệ nối tại 1 mặt cắt:** Không nối quá 50% tổng diện tích cốt thép gân trên cùng một mặt cắt ngang.
- **Chiều dài neo & nối chồng tham khảo (B20 + CB300-V/CB400-V):**
  - Chiều dài neo thép dầm vào lõi cột: $l_{an} \approx 30d - 40d$ (có bẻ mỏ neo khi tiết diện cột không đủ chiều dài neo thẳng).
  - Chiều dài nối chồng vùng kéo: $l_{lap} \approx 35d - 45d$ (không nhỏ hơn 250 mm).

### 3.3. Bố trí thép đai & nút giao dầm (Điều 10.3.4 – TCVN 5574:2018)
- **Đường kính đai:** $\phi 6$ hoặc $\phi 8$ (móc đai uốn $135^\circ$ neo vào lõi bê tông).
- **Vùng gần gối tựa & đoạn dầm công-xôn:** Bước đai dày $s \le \min(h/2;\; 150\text{ mm})$, thường bố trí `a100` – `a150`.
- **Vùng giữa nhịp:** Bước đai thưa hơn $s \le \min(3h/4;\; 300\text{ mm})$, thường bố trí `a150` – `a200`.
- **Nút giao dầm phụ gác lên dầm chính:** Bắt buộc đặt thêm **thép đai treo (đặt dày 2 bên mép dầm phụ)** hoặc **thép vai bò** để chống nứt xé bê tông tại nút giao.

---

## 4. QUY TẮC CẤU TẠO SÀN, BAN CÔNG ĐUA 1,10 M & LỖ CẦU THANG (TCVN 5574:2018)
### 4.1. Sàn trần Tầng 2 (Sàn 2 lớp thép)
- **Chiều dày sàn sơ bộ:** Trong nhà 100–120 mm; **riêng bản sàn ban công đua 1,10 m tối thiểu 120 mm**.
- **Đường kính & bước thép:** Trong nhà $\phi 8$ hoặc $\phi 10$ (`a150` – `a200`); riêng **thép lớp trên ban công đua 1,10 m ưu tiên $\phi 10$–$\phi 12$ `a150`** (không lớn hơn 200 mm và $1.5 h_s$).
- **Thứ tự đan thép bắt buộc:**
  - **Lớp dưới:** Thép phương cạnh **ngắn** đặt dưới cùng; thép phương cạnh **dài** đặt chồng lên trên.
  - **Lớp trên (thép mũ/lớp trên toàn phần):** Thép phương chịu lực chính (vuông góc dầm biên với ban công / phương cạnh ngắn với sàn trong nhà) đặt **trên cùng**; thép phân bố đặt ngay dưới nó.
- **Giữ khoảng cách 2 lớp:** Bắt buộc thể hiện con kê bê tông dưới đáy và **thép chân chó (kê lớp trên)** cách nhau ~800–1000 mm để lớp thép trên không bị giẫm bẹp khi đổ bê tông.

### 4.2. Ban công công-xôn đua tổng 1,10 m (0,85–0,90 m lối đi + 0,20–0,25 m dải cây ngoài lan can)
- **Cơ chế chịu lực ngược:** Đầu ngoài vươn 1,10 m cộng tải gờ bê tông và chậu cây đặt ở đầu mút tạo mô-men âm lớn tại gối biên $\rightarrow$ **thép lớp trên (thép mũ)** là thép chịu lực chính.
- **Chiều dài neo đối trọng:** Toàn bộ thép chịu lực lớp trên của bản ban công (và dầm công-xôn) phải kéo neo liên tục vào sâu trong sàn Tầng 2 tối thiểu bằng **$1.5 \times L_{\text{đua}}$** (đua 1,10 m $\rightarrow$ neo vào trong **$\ge 1,65\text{ m}$**, lấy tròn **1,70 m**).
- **Cấu tạo gờ chắn, chống thấm & thoát nước ngược vào trong (KHÔNG nhỏ giọt xuống ngõ):**
  - **Hạ cốt liền khối:** Hạ mặt sàn ban công thấp hơn sàn trong nhà **50–70 mm**.
  - **Gờ bê tông mép ngoài đổ liền khối:** Dọc mép ngoài cùng ở mốc 1,10 m, đổ liền khối gờ bê tông **cao 100–120 mm, dày 50–60 mm** (có râu thép $\phi 6$ neo xuống sàn) để chặn rơi chậu và chắn nước tuyệt đối; không xây gạch hàng đơn.
  - **Khe thoát nước chân lan can:** Các trụ đứng lan can cắm xuống sàn (xử lý chống thấm kín cổ bu-lông/bản mã), **thanh ngang đáy lan can nâng hở 50–70 mm** so với mặt gạch để nước từ dải chậu cây chảy thông vào trong.
  - **Độ dốc & thu nước:** Chống thấm liền mạch từ chân cửa tràn lên đỉnh gờ mép ngoài; cán vữa lát gạch tạo độ dốc **1,5–2% ngược từ gờ ngoài hướng vào trong** về tối thiểu 2 phễu thu Ø76 nối ống trục đứng. Mặt dưới đáy sàn cách mép ngoài 20–30 mm cắt **rãnh chỉ ngắt nước** (rộng 15 mm, sâu 10 mm).

### 4.3. Ô khoét lỗ cầu thang & Sàn téc nước 1500L
- **Quanh ô lỗ cầu thang:** Bố trí dầm bo lỗ thang hoặc tăng cường thép gia cường (thép dọc bo mép + thép xiên chống nứt góc 45° tại 4 góc lỗ mở).
- **Sàn nóc WC Tầng 2 đặt téc nước 1500L:** Bản sàn dày 120–140 mm, đan thép 2 lớp $\phi 10$ (hoặc theo tính toán kiểm tra), đảm bảo truyền tải tập trung từ chân đế téc xuống trực tiếp hệ tường/dầm đỡ bên dưới.

---

## 5. TẢI TRỌNG ĐẦU VÀO SƠ BỘ (TCVN 2737:2023)
- **Tĩnh tải (Hệ số độ tin cậy $\gamma_f = 1.1$ cho BTCT & tường xây, $1.2 - 1.3$ cho lớp hoàn thiện & đất trồng):**
  - Trọng lượng riêng BTCT: $25\text{ kN/m}^3$.
  - Trọng lượng riêng tường gạch xây có trát: $\sim 18\text{ kN/m}^3$.
  - Lớp vữa láng, gạch lát, trần thạch cao & MEP: sơ bộ $1.2 - 1.5\text{ kN/m}^2$.
  - **Tải đầu mút ban công (dải 0,20–0,25 m ngoài lan can – không đi lại):** Tính cộng thêm tải gờ bê tông mép ngoài ($0.06 \times 0.12 \times 25 \approx 0.18\text{ kN/m}$) + tải dải chậu composite & đất ẩm bão hòa nước sơ bộ **$0.8 - 1.5\text{ kN/m}$ dài** đặt sát mép ngoài cùng (cánh tay đòn $\approx 1.00\text{ m}$ tính từ dầm biên).
- **Hoạt tải tiêu chuẩn $q_k$ (Hệ số độ tin cậy $\gamma_f = 1.3$ – Bảng 4, TCVN 2737:2023):**
  - Phòng ở / phòng ngủ: $1.5\text{ kN/m}^2$.
  - Văn phòng làm việc: $2.0\text{ kN/m}^2$.
  - Quán cà phê / không gian kinh doanh, phục vụ công cộng: $2.0 - 3.0\text{ kN/m}^2$ (lấy thiên về an toàn $3.0\text{ kN/m}^2$ cho tầng kinh doanh).
  - Cầu thang & hành lang chung: $3.0\text{ kN/m}^2$.
  - **Ban công đua (chỉ đặt trên vùng đi lại 0,85–0,90 m bên trong lan can, lấy giá trị bất lợi hơn):** $2.0\text{ kN/m}^2$ đều trên vùng đi lại HOẶC $4.0\text{ kN/m}^2$ trên dải rộng $0.8\text{ m}$ sát mặt trong lan can.
  - Tải cục bộ téc nước 1500L (đầy nước + vỏ + khung đỡ): $\approx 16.5 - 17.0\text{ kN}$ (khoảng 1,7 tấn).

---

## 6. QUY TẮC THI CÔNG & NGHIỆM THU NGOÀI CÔNG TRƯỜNG (TCVN 4453:1995)
- **Vị trí mạch ngừng đổ bê tông (nếu phải dừng đổ):** Đặt tại vùng có lực cắt nhỏ (khoảng $1/3$ giữa nhịp dầm/sàn), tuyệt đối không dừng ở sát gối cột hoặc gốc ban công công-xôn.
- **Bảo dưỡng bê tông:** Che phủ giữ ẩm liên tục tối thiểu 7 ngày đầu sau khi đổ.
- **Thời gian tháo cốp pha chịu lực:**
  - Dầm và sàn nhịp thông thường (2–8 m): Chỉ tháo khi bê tông đạt tối thiểu **70%** cường độ thiết kế (thường 14–21 ngày ở điều kiện thường).
  - **Ban công công-xôn đua 1,10 m:** Chỉ tháo chống khi bê tông đạt **100%** cường độ thiết kế (thường đủ 28 ngày).

---

## 7. QUY TẮC BẮT BUỘC CHO AI (GOOGLE ANTIGRAVITY) KHI THỰC THI
1. **Tách riêng bước tính và bước vẽ:** Khi được yêu cầu thiết kế hoặc dựng 3D kết cấu, luôn xuất ra bảng tóm tắt thông số (tiết diện, đường kính thép, khoảng cách đai, chiều dài neo) trước khi sinh mã vẽ 3D.
2. **Bắt buộc giải trình nguồn TCVN:** Cạnh mỗi chi tiết cấu kiện (dầm chính, dầm phụ, sàn, ban công, lỗ thang), phải ghi chú rõ đang áp dụng theo điều/mục nào của `TCVN 5574:2018`, `TCVN 2737:2023` hoặc `TCVN 4453:1995` để chủ nhà tự đối chiếu.
3. **Đánh dấu cảnh báo kiểm tra chéo cho kỹ sư:** Tự động gắn nhãn `[CẦN KỸ SƯ KIỂM TRA CHÉO]` tại 4 vị trí phức tạp:
   - Nút giao dầm đầu vát chéo 45° (mô-men xoắn).
   - Chi tiết bản sàn / dầm công-xôn ban công đua **1,10 m** (thép mũ, chiều dài neo $\ge 1,70\text{ m}$, kiểm tra **độ võng đầu mút** và nứt mặt trên khi đặt tải chậu cây ẩm ngoài lan can).
   - Dầm/thép gia cường quanh ô khoét cầu thang.
   - Bản sàn và dầm đỡ téc nước 1500L trên nóc WC Tầng 2.
4. **Không tự bịa số liệu chịu lực:** Nếu thiếu thông số hiện trạng (sức chịu tải đất nền, kích thước móng/cột tầng 1 đã đổ hoặc kế hoạch nâng tầng 3), phải báo rõ phần giả định thay vì tự mặc định là an toàn.
