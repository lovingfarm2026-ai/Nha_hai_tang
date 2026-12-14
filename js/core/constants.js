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
  var F2_H = 3.15;         // Mặt sàn T2 (+3,60 m) -> Đỉnh tường T2 (+6,75 m)
  var Y_ROOF2 = F1_H + F2_H;

  var WC1_H = 2.28;        // Nâng tường khối WC P1 lên 2,28 m để lắp lọt cánh cửa gỗ sẵn có cao 2.205 mm mà vẫn thoáng dưới mái!
  var WC2_H = 2.48;        // Chiều cao khối WC Phòng 2 (lắp vừa khít cánh cửa gỗ sẵn có cao 2.205 mm)

  // 2. Thông số Cầu thang chữ U 21 bậc THU GỌN (rơi cung SINH: 4×5 + 1 = 21, không lấn Phòng khách!)
  // - Chiều rộng vế thang: ST_W = 0,90 m
  // - Chiều sâu chiếu nghỉ: ST_LZ - ST_Z0 = 1,04 - 0,14 = 0,90 m (BẰNG ĐÚNG CHIỀU RỘNG VẾ THANG 0,90 m!)
  // - Mặt bậc thẳng cốt 205 mm + mũi đá đua 25 mm = mặt bậc đặt chân 230 mm, cổ bậc cao 171,4 mm.
  // - Chia nhịp tối ưu gọn chân thang: 7 bậc Vế 1 + 6 bậc quạt chiếu nghỉ + 7 bậc Vế 2 + Bậc 21 (Sàn T2).
  //   => Chân thang T1 thu gọn về z = 2,475 m (ngắn hơn cả bản cũ 2,56 m, hoàn toàn không chiếm diện tích Phòng khách!).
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
  var ST_Z1_F1 = ST_LZ + ST_STEPS_F1 * ST_TREAD; // 2,58 m (giữ đúng kích thước gọn như thang cũ 2,56 m, góc dốc ~37,9° êm chân!)
  var ST_Z1 = ST_LZ + ST_STEPS_F2 * ST_TREAD;    // 2,58 m (đỉnh thang Vế 2 tại Sàn Tầng 2)
  var ST_HOLE_LEFT_Z = 1.04;                     // Mở rộng bản sàn BTCT chỗ Máy giặt lùi sát về z=1,04m (tĩnh không đỉnh Vế 1 đạt 2,14m > 2,0m không chạm đầu!)
  var RH = F1_H / ST_STEPS_TOTAL;                // ~0,1714 m (171,4 mm/bậc)
  var RAIL_H = 0.90;

  // Vị trí tâm cửa lùa Phòng 1 & Phòng 2 Tầng 2 (z = 2,37..3,27 m -> tâm 2,82 m, dành mảng tường đặc 0,90 m góc ban công lắp Bàn bếp + Chậu rửa!)
  var T2_SLIDE_DOOR_Z = 2.82;

  ns.CONSTS = {
    F1_H: F1_H,
    F2_H: F2_H,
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
    XRAY_DEFAULT_OPACITY: 0.11,
    // Đa giác sàn Tầng 1 đã khoét hốc bậc tam cấp cửa chính (3,60 × 0,84 m) phẳng phiu (Dốc dắt xe máy 25 cm làm LỒI thẳng hàng đỉnh mũi bậc đá, không khoét lõm vào sàn nhà!)
    F1_FOOTPRINT: [
      [0, 0],
      [12.00, 0],
      [12.00, 0.30],
      [11.268, 1.032],
      [10.674, 0.438],
      [8.128, 2.984],
      [8.722, 3.578],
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
