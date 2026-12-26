/**
 * BỘ HẰNG SỐ & QUY TẮC THIẾT KẾ TRUNG TÂM (SINGLE SOURCE OF TRUTH - KT-01).
 * Mọi mô-đun (Kết cấu, Kiến trúc, Cơ, Điện, Thiết bị vệ sinh, Nội thất, Kích thước)
 * đều tham chiếu động từ đây để đồng bộ tự động khi thay đổi thông số.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  // 1. Cao độ các tầng (m)
  var F1_H = 3.60;         // Mặt sàn T1 (0,00 m) -> Mặt sàn T2 (+3,60 m)
  var CEIL_T1_H = 3.00;    // Cao độ thông thủy trần thả thạch cao 600×600 Tầng 1 (+3,00 m từ sàn T1)
  var F2_H = 3.15;         // Mặt sàn T2 (+3,60 m) -> Đỉnh tường thu hồi / chân kèo mái tôn T2 (+6,75 m, che lọt Téc 1500L)
  var F3_FUTURE_H = 3.30;  // Chiều cao tầng 2 -> mặt trên Sàn BTCT Tầng 3 tương lai (+3,60 -> +6,90 m)
  var T3_BEAM_H = 0.44;    // Chiều cao dầm khung chính chu vi Sàn T3 tương lai (220×440 mm đồng bộ Sàn T2)
  var T2_COL_POUR_H = F3_FUTURE_H - T3_BEAM_H; // 2,86 m: Chiều cao đổ bê tông 9 cột T2 dừng đúng đáy dầm Sàn T3 (+6,46 m)
  var T2_TIE_BELT_H = 0.15;                    // Giằng BTCT khóa tường bao GT 110×150 mm (+6,31 -> +6,46 m, đồng phẳng đỉnh cột)
  var T2_DOWEL_LEN_FULL = 1.20;                // Râu chờ 4Ø18: 440 mm xuyên nút dầm-sàn T3 + 760 mm nối chồng (42d > 40d) trên sàn T3
  var CEIL_T2_H = 2.70;    // Cao độ thông thủy trần thả thạch cao 600×600 Tầng 2 (+2,70 m từ sàn T2)
  var Y_ROOF2 = F1_H + F2_H;

  var WC1_H = 2.28;        // Nâng tường khối WC P1 lên 2,28 m để lắp lọt cánh cửa gỗ sẵn có cao 2.205 mm mà vẫn thoáng dưới mái!
  var WC2_H = 2.48;        // Chiều cao khối WC Phòng 2 (lắp vừa khít cánh cửa gỗ sẵn có cao 2.205 mm)

  // 2. Thông số Cầu thang chữ U 21 bậc THU GỌN (rơi cung SINH: 4×5 + 1 = 21, né hoàn toàn cửa Phòng 2 Tầng 2!)
  // - Chiều rộng vế thang: ST_W = 0,90 m
  // - Chiều sâu chiếu nghỉ: ST_LZ - ST_Z0 = 1,04 - 0,14 = 0,90 m (BẰNG ĐÚNG CHIỀU RỘNG VẾ THANG 0,90 m!)
  // - Mặt bậc thẳng cốt 220 mm + mũi đá đua 20 mm = mặt bậc đặt chân 240 mm, cổ bậc cao 171,4 mm (2h+b = 58,3 cm).
  // - Chia nhịp cân đối 7 bậc Vế 1 + 6 bậc quạt chiếu nghỉ + 7 bậc Vế 2 + Bậc 21 (Sàn T2):
  //   => Chân thang Vế 1 lùi về z = 2,58 m (lối đi T1 từ chân thang tới tường 4,09 m thoáng tới 1,51 m!);
  //      Đỉnh thang Vế 2 tại z = 2,58 m; Cửa Phòng 2 dịch về z = 2,70..3,50 m (rộng 0,80 m, né trước mép thang 12 cm, không vướng cầu thang!).
  var ST_STEPS_TOTAL = 21;
  var ST_STEPS_F1 = 7;
  var ST_STEPS_WIND = 6;
  var ST_STEPS_F2 = 7;

  var ST_X0 = 4.34;
  var ST_W = 0.90;
  var ST_GAP = 0.06;
  var ST_CX = ST_X0 + ST_W + ST_GAP / 2;
  var ST_X1 = ST_X0 + 2 * ST_W + ST_GAP;
  var ST_Z0 = 0.14;
  var ST_LZ = ST_Z0 + ST_W;                      // 1,04 m -> Chiều sâu chiếu nghỉ = 0,90 m = ST_W!
  var ST_TREAD = 0.220;                          // 220 mm cốt (+20 mm mũi bậc đá = 240 mm mặt bước; 2h+b = 58,3 cm chuẩn vàng!)
  var ST_Z1_F1 = ST_LZ + ST_STEPS_F1 * ST_TREAD; // 2,58 m (lối đi T1 từ chân thang tới tường 4,09 m thoáng 1,51 m!)
  var ST_Z1 = ST_LZ + ST_STEPS_F2 * ST_TREAD;    // 2,58 m (đỉnh thang Vế 2 tại Sàn T2, lùi trước mép cửa Phòng 2 z=2,70 m đúng 12 cm!)
  var ST_HOLE_LEFT_Z = 1.26;                     // Lỗ thang trái z=1,26m đảm bảo tĩnh không Vế 1 cực thoáng (> 2,18m)!
  var RH = F1_H / ST_STEPS_TOTAL;                // ~0,1714 m (171,4 mm/bậc)
  var RAIL_H = 0.90;

  // Vị trí tâm cửa đi Phòng 1 (z = 2,42..3,22 m -> tâm 2,82 m, rộng 0,80 m đồng bộ cửa Phòng 2)
  var T2_SLIDE_DOOR_Z = 2.82;
  var T2_P1_DOOR_W = 0.80;
  // Vị trí cửa đi Phòng 2 điều chỉnh theo Vế 2 mới (z = 2,70..3,50 m -> tâm 3,10 m, rộng 0,80 m, né đỉnh thang z = 2,58 m tới 12 cm!)
  var T2_P2_DOOR_Z = 3.10;
  var T2_P2_DOOR_W = 0.80;

  ns.CONSTS = {
    F1_H: F1_H,
    CEIL_T1_H: CEIL_T1_H,
    F2_H: F2_H,
    F3_FUTURE_H: F3_FUTURE_H,
    T3_BEAM_H: T3_BEAM_H,
    T2_COL_POUR_H: T2_COL_POUR_H,
    T2_TIE_BELT_H: T2_TIE_BELT_H,
    T2_DOWEL_LEN_FULL: T2_DOWEL_LEN_FULL,
    CEIL_T2_H: CEIL_T2_H,
    Y_ROOF2: Y_ROOF2,
    WC1_H: WC1_H,
    WC2_H: WC2_H,
    ST_STEPS_TOTAL: ST_STEPS_TOTAL,
    ST_STEPS_F1: ST_STEPS_F1,
    ST_STEPS_WIND: ST_STEPS_WIND,
    ST_STEPS_F2: ST_STEPS_F2,
    ST_X0: ST_X0,
    ST_W: ST_W,
    ST_GAP: ST_GAP,
    ST_CX: ST_CX,
    ST_X1: ST_X1,
    ST_Z0: ST_Z0,
    ST_LZ: ST_LZ,
    ST_TREAD: ST_TREAD,
    ST_Z1_F1: ST_Z1_F1,
    ST_Z1: ST_Z1,
    ST_HOLE_LEFT_Z: ST_HOLE_LEFT_Z,
    RH: RH,
    RAIL_H: RAIL_H,
    T2_SLIDE_DOOR_Z: T2_SLIDE_DOOR_Z,
    T2_P1_DOOR_W: T2_P1_DOOR_W,
    T2_P2_DOOR_Z: T2_P2_DOOR_Z,
    T2_P2_DOOR_W: T2_P2_DOOR_W,
    XRAY_DEFAULT_OPACITY: 0.11,
    // Đa giác sàn Tầng 1 vuông vắn kín trọn chỉ giới đất (toàn bộ bậc tam cấp, dốc xe máy & bệ cây nằm ngoài ranh giới đất!)
    F1_FOOTPRINT: [
      [0, 0],
      [12.00, 0],
      [12.00, 0.30],
      [7.99, 4.31],
      [0, 4.31]
    ],
    AXES_X: [
      { id: '1', x: 0.11 },
      { id: '2', x: 4.23 },
      { id: '3', x: 7.18 },
      { id: '4', x: 11.17 }
    ],
    AXES_Z: [
      { id: 'B', z: 0.11 },
      { id: 'A', z: 4.20 }
    ]
  };
})(window.House3D);
