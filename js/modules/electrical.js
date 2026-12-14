/**
 * MÔ-ĐUN PHẦN ĐIỆN — CHIẾU SÁNG, THIẾT BỊ ĐIỆN, TỦ ĐIỆN TỔNG TRỤC B4 & 4 CÔNG TƠ ĐỘC LẬP (ELECTRICAL):
 * 1. Hệ thống chiếu sáng không gian 3D chống lóa (3 chế độ: Dịu rõ / Nắng ấm / Sáng rõ).
 * 2. Các thiết bị điện cố định công trình (Tủ lạnh SBS, Lò nướng/VS, Bếp từ đôi, Hút mùi, 3 Bình nóng lạnh, Máy giặt).
 * 3. Hệ thống phân phối điện hoàn chỉnh cho mô hình CHO THUÊ ĐỘC LẬP:
 *    - TỦ ĐIỆN TỔNG & BẢNG 4 CÔNG TƠ ĐIỆN TẠI GÓC TRỤC B–4 (sát Cột C7: x=10,45..11,00; z=0,18):
 *      + Công tơ / Lộ ĐIỆN CHUNG CHỦ NHÀ (Ống xanh/vàng): Cấp riêng cho Bơm đẩy bể ngầm, Bơm tăng áp trên Téc 1500L,
 *        Cửa cuốn tự động cửa chính (+UPS), Đèn cầu thang & Sảnh chung T2 (tách biệt hoàn toàn khỏi điện khách thuê!).
 *      + Công tơ CTĐ-T1 (Cho thuê Tầng 1) -> Tủ Aptomat Tầng 1 (DB-T1): Tách riêng 1 LỘ ĐIỆN CÔNG SUẤT KHU BẾP (ống tím 32A)
 *        và 1 lộ Chiếu sáng + Ổ cắm mặt bằng Phòng khách Tầng 1.
 *      + Công tơ CTĐ-P1 (Cho thuê Phòng 1 Tầng 2) -> Tủ Aptomat riêng Phòng 1 (DB-P1): Đèn trần 600×600, ổ cắm, ĐH, Bình NL P1.
 *      + Công tơ CTĐ-P2 (Cho thuê Phòng 2 Tầng 2) -> Tủ Aptomat riêng Phòng 2 (DB-P2): Đèn trần 600×600, ổ cắm, ĐH, Bình NL P2.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  var LIGHT_CONFIGS = {
    balanced: { label: '🌤️ Dịu rõ', bg: 0xeef3f9, amb: 0.44, hemi: 0.48, sun: 0.68, sunColor: 0xfffdf5, exp: 1.02 },
    warm: { label: '☀️ Nắng ấm', bg: 0xf6efe6, amb: 0.40, hemi: 0.44, sun: 0.80, sunColor: 0xffedd5, exp: 1.06 },
    studio: { label: '💡 Sáng rõ', bg: 0xf4f7fb, amb: 0.56, hemi: 0.58, sun: 0.62, sunColor: 0xffffff, exp: 1.12 }
  };

  ns.modules.electrical = {
    LIGHT_CONFIGS: LIGHT_CONFIGS,

    build: function (ctx) {
      var C = ns.CONSTS;
      var F1_H = C.F1_H;
      var WC1_H = C.WC1_H;
      var scene = ctx.scene;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var elecT1Group = ctx.groups.elecT1Group;
      var elecT2Group = ctx.groups.elecT2Group;
      var elecRoutesGroup = ctx.groups.elecRoutesGroup;
      var elecNetT1Group = ctx.groups.elecNetT1Group || elecRoutesGroup;
      var elecNetT2Group = ctx.groups.elecNetT2Group || elecRoutesGroup;
      var kitchenAppGroup = ctx.groups.kitchenAppGroup || elecT1Group;

      // =====================================================================
      // 1. HỆ NGUỒN SÁNG 3 CHẾ ĐỘ CHỐNG LÓA
      // =====================================================================
      var ambientLight = new THREE.AmbientLight(0xffffff, 0.44);
      scene.add(ambientLight);

      var hemiLight = new THREE.HemisphereLight(0xf8fbff, 0xcbd5e1, 0.48);
      hemiLight.position.set(0, 20, 0);
      scene.add(hemiLight);

      var sunLight = new THREE.DirectionalLight(0xfffdf5, 0.68);
      sunLight.position.set(14, 22, 16);
      scene.add(sunLight);

      var fillLight = new THREE.DirectionalLight(0xe0f2fe, 0.36);
      fillLight.position.set(-14, 14, -12);
      scene.add(fillLight);

      ctx.refs.lights = {
        ambientLight: ambientLight,
        hemiLight: hemiLight,
        sunLight: sunLight,
        fillLight: fillLight,
        configs: LIGHT_CONFIGS
      };

      // =====================================================================
      // 2. THIẾT BỊ BẾP TẦNG 1 (Đặt trong kitchenAppGroup đồng bộ ẩn/hiện cùng Hệ Tủ bếp!)
      // =====================================================================
      // Tủ lạnh Side-by-Side 2 cánh tách khe + tay nắm đứng + hộc lấy đá ngoài (z = 1.54..2.42)
      kitchenAppGroup.add(h.createBox(0.58, 1.78, 0.86, 0.45, 0.89, 1.98, mats.steel));
      kitchenAppGroup.add(h.createBox(0.04, 1.76, 0.42, 0.755, 0.89, 1.76, mats.fridgeSteel)); // Cánh trái
      kitchenAppGroup.add(h.createBox(0.04, 1.76, 0.42, 0.755, 0.89, 2.20, mats.fridgeSteel)); // Cánh phải
      kitchenAppGroup.add(h.createBox(0.025, 0.92, 0.022, 0.79, 1.02, 1.93, mats.stainless, false)); // Tay nắm trái
      kitchenAppGroup.add(h.createBox(0.025, 0.92, 0.022, 0.79, 1.02, 2.03, mats.stainless, false)); // Tay nắm phải
      kitchenAppGroup.add(h.createBox(0.015, 0.26, 0.16, 0.778, 1.12, 1.75, mats.screenDark)); // Hộc lấy nước/đá

      // Lò nướng âm tủ & Lò vi sóng âm tủ (khung inox, mặt kính đen, tay nắm & bảng điều khiển)
      kitchenAppGroup.add(h.createBox(0.03, 0.54, 0.56, 0.748, 0.96, 2.73, mats.stainless));
      kitchenAppGroup.add(h.createBox(0.025, 0.40, 0.48, 0.76, 0.93, 2.73, mats.screenDark));
      kitchenAppGroup.add(h.createBox(0.035, 0.022, 0.44, 0.785, 1.16, 2.73, mats.stainless, false)); // Tay nắm lò nướng
      kitchenAppGroup.add(h.createCyl(0.014, 0.014, 0.025, 10, 0.775, 1.19, 2.55, mats.screenDark));
      kitchenAppGroup.add(h.createCyl(0.014, 0.014, 0.025, 10, 0.775, 1.19, 2.91, mats.screenDark));

      kitchenAppGroup.add(h.createBox(0.03, 0.36, 0.56, 0.748, 1.44, 2.73, mats.stainless));
      kitchenAppGroup.add(h.createBox(0.025, 0.26, 0.38, 0.76, 1.44, 2.67, mats.screenDark));
      kitchenAppGroup.add(h.createBox(0.025, 0.26, 0.10, 0.76, 1.44, 2.94, mats.screenDark)); // Bảng cảm ứng vi sóng

      // Bếp từ đôi âm mặt bàn đá (mặt kính đen vát viền + 2 vòng mâm từ rõ nét)
      kitchenAppGroup.add(h.createBox(0.72, 0.022, 0.42, 2.46, 0.816, 3.79, mats.screenDark, true));
      var zone1 = new THREE.Mesh(new THREE.RingGeometry(0.075, 0.095, 24), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }));
      zone1.rotation.x = -Math.PI / 2;
      zone1.position.set(2.28, 0.829, 3.78);
      kitchenAppGroup.add(zone1);
      var zone2 = new THREE.Mesh(new THREE.RingGeometry(0.085, 0.105, 24), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }));
      zone2.rotation.x = -Math.PI / 2;
      zone2.position.set(2.64, 0.829, 3.78);
      kitchenAppGroup.add(zone2);
      kitchenAppGroup.add(h.createBox(0.28, 0.005, 0.035, 2.46, 0.828, 3.94, mats.stainless, false)); // Thanh cảm ứng bếp

      // Máy hút mùi chữ T Inox + bảng điều khiển kính đen & hộp kỹ thuật hút mùi
      kitchenAppGroup.add(h.createBox(0.76, 0.06, 0.46, 2.46, 1.48, 3.86, mats.stainless, true));
      kitchenAppGroup.add(h.createBox(0.74, 0.045, 0.015, 2.46, 1.48, 3.625, mats.screenDark, false)); // Mặt điều khiển trước
      kitchenAppGroup.add(h.createBox(0.32, 0.70, 0.28, 2.46, 1.86, 3.92, mats.stainless, true)); // Thân ống tum inox

      // =====================================================================
      // 3. BÌNH NÓNG LẠNH GIÁN TIẾP 20L–30L TẠI CẢ 3 PHÒNG WC & MÁY GIẶT T2
      // =====================================================================
      // Hàm dựng Bình nóng lạnh ngang Slim (thân trắng sứ, ốp đầu ghi, mặt hiển thị LED nhiệt độ & 2 dây cấp xanh/đỏ)
      function buildWaterHeater(parent, x, y, z, rotY) {
        var wh = new THREE.Group();
        wh.position.set(x, y, z);
        wh.rotation.y = rotY || 0;
        // Thân bình ngang 58×26×26 cm + 2 đầu bo ghi đậm
        wh.add(h.createBox(0.54, 0.26, 0.25, 0, 0, 0, mats.ceramic, true));
        wh.add(h.createBox(0.03, 0.24, 0.23, -0.28, 0, 0, mats.steel, false));
        wh.add(h.createBox(0.03, 0.24, 0.23, 0.28, 0, 0, mats.steel, false));
        // Mặt điều khiển điện tử LED đen & đèn báo nhiệt độ cam đỏ
        wh.add(h.createBox(0.18, 0.08, 0.016, 0.08, -0.02, 0.13, mats.screenDark, false));
        wh.add(h.createBox(0.035, 0.018, 0.02, 0.12, -0.02, 0.134, mats.pipeHotOrange, false));
        // 2 Cút dây cấp nước lạnh (Xanh) & nước nóng (Cam đỏ) dưới đáy bình
        wh.add(h.createCyl(0.014, 0.014, 0.09, 8, 0.06, -0.16, -0.04, mats.pipeSupplyBlue));
        wh.add(h.createCyl(0.014, 0.014, 0.09, 8, -0.06, -0.16, -0.04, mats.pipeHotOrange));
        parent.add(wh);
      }

      // - WC Tầng 1: Bình nóng lạnh 20L treo trên mảng tường hậu đặc z = 0.29 (x = 0.92, y = 2.18 m)
      buildWaterHeater(elecT1Group, 0.92, 2.18, 0.29, 0);

      // - WC Phòng 1 (T2): Treo áp vách trái đặc (x = 3.24, cao y = 2.00 m dưới trần BTCT 2.28m, z = 0.72, không vướng cửa NVS mặt trước!)
      buildWaterHeater(elecT2Group, 3.24, 2.00, 0.72, Math.PI / 2);

      // - WC Phòng 2 (T2): Treo áp vách phải đặc ôm Cột 3-B (x = 7.14, cao y = 2.12 m dưới trần BTCT 2.48m, z = 1.12, thoáng đầu & khô ráo)
      buildWaterHeater(elecT2Group, 7.14, 2.12, 1.12, -Math.PI / 2);

      // Hàm dựng Ổ cắm chống nước IP44 có hộp nắp che cạnh Bình nóng lạnh + Dây nguồn vào bình & Công tắc/Aptomat 20A chống giật ngoài cửa WC
      function buildHeaterOutletAndBreaker(targetGroup, outX, outY, outZ, outRotY, cordPts, cbX, cbY, cbZ, cbRotY) {
        // 1) Hộp ổ cắm chống nước IP44 có nắp chụp bảo vệ gắn sát cạnh Bình nóng lạnh trong WC
        var ipBox = new THREE.Group();
        ipBox.userData.partName = 'Ổ cắm chống nước IP44 cấp nguồn Bình nóng lạnh';
        ipBox.position.set(outX, outY, outZ);
        ipBox.rotation.y = outRotY || 0;
        ipBox.add(h.createBox(0.095, 0.115, 0.036, 0, 0, 0.018, mats.ceramic, true));
        ipBox.add(h.createBox(0.082, 0.096, 0.018, 0, -0.004, 0.042, mats.glass, true)); // Nắp chụp nhựa trong chống bắn nước IP44
        ipBox.add(h.createBox(0.028, 0.028, 0.014, 0, -0.010, 0.034, mats.pipeHotOrange, false)); // Phích cắm nguồn chống giật ELCB
        targetGroup.add(ipBox);

        // Dây nguồn mềm ELCB nối từ ổ cắm chống nước IP44 vào Bình nóng lạnh (luôn hiển thị cùng thiết bị điện)
        for (var ci = 0; ci < cordPts.length - 1; ci++) {
          var cp1 = new THREE.Vector3(cordPts[ci][0], cordPts[ci][1], cordPts[ci][2]);
          var cp2 = new THREE.Vector3(cordPts[ci + 1][0], cordPts[ci + 1][1], cordPts[ci + 1][2]);
          targetGroup.add(h.createSegmentTube(cp1, cp2, 0.0075, mats.pipeSoilRed));
        }

        // 2) Aptomat / Công tắc 2 cực 20A riêng cho Bình nóng lạnh (có cần gạt đỏ & đèn báo) đặt ngoài cửa WC
        var cbG = new THREE.Group();
        cbG.userData.partName = 'Aptomat 20A chống giật riêng cho Bình nóng lạnh (Ngoài cửa WC)';
        cbG.position.set(cbX, cbY, cbZ);
        cbG.rotation.y = cbRotY || 0;
        cbG.add(h.createBox(0.086, 0.125, 0.032, 0, 0, 0, mats.elecPanelMat, true));
        cbG.add(h.createBox(0.026, 0.042, 0.016, 0, 0.006, 0.020, mats.pipeSoilRed, true)); // Cần gạt 20A màu đỏ
        cbG.add(h.createBox(0.018, 0.010, 0.014, 0, 0.042, 0.019, mats.warmLamp, false));   // Đèn báo đang cấp điện đun nước
        targetGroup.add(cbG);
      }

      // Lắp đặt trọn bộ Ổ cắm IP44 + Dây nguồn ELCB + Aptomat 20A ngoài cửa cho cả 3 phòng WC (WC T1, WC Phòng 1 T2, WC Phòng 2 T2):
      buildHeaterOutletAndBreaker(
        elecT1Group,
        1.32, 2.16, 0.155, 0,
        [[1.32, 2.12, 0.19], [1.26, 2.04, 0.24], [1.18, 2.08, 0.26]],
        1.65, 1.28, 1.26, Math.PI / 2
      );
      buildHeaterOutletAndBreaker(
        elecT2Group,
        3.115, 1.98, 1.14, Math.PI / 2,
        [[3.15, 1.94, 1.14], [3.18, 1.87, 1.06], [3.22, 1.91, 0.98]],
        4.04, 1.26, 2.125, 0
      );
      buildHeaterOutletAndBreaker(
        elecT2Group,
        7.275, 2.10, 1.54, -Math.PI / 2,
        [[7.24, 2.06, 1.54], [7.21, 1.99, 1.46], [7.16, 2.03, 1.38]],
        6.58, 1.16, 2.10, 0
      );
      // (Máy giặt cửa ngang Sảnh Giữa T2 đã được chuyển sang furnT2Group thuộc mục Nội thất để luôn thấy rõ vị trí!)

      // =====================================================================
      // 4. HỆ THỐNG MẠNG LƯỚI ĐIỆN HOÀN CHỈNH: TỦ TỔNG GÓC TRỤC B–4, 4 CÔNG TƠ & TOÀN BỘ LỘ DÂY T1–T2
      // =====================================================================
      function addWireRoute(parentG, pts, radius, mat) {
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          parentG.add(h.createSegmentTube(p1, p2, radius, mat));
        }
      }

      // Hàm dựng CÔNG TƠ ĐIỆN TỬ THÔNG MINH KẾT NỐI WI-FI 1 PHA 63A (Smart Wi-Fi IoT Electric Meter: Màn LCD xanh + Đèn Wi-Fi + Chốt kWh & Đóng ngắt từ xa qua App)
      function buildElectricMeter(parentG, x, y, z, accentMat, meterLabel) {
        var em = new THREE.Group();
        em.userData.partName = meterLabel || 'Công tơ điện tử thông minh kết nối Wi-Fi 1 pha 63A (Đọc kWh & quản lý từ xa trên điện thoại)';
        em.position.set(x, y, z);
        em.add(h.createBox(0.12, 0.185, 0.066, 0, 0, 0, mats.elecPanelMat, true));
        em.add(h.createBox(0.088, 0.052, 0.012, 0, 0.034, 0.034, mats.waterSurfaceMat, false));    // Màn hình LCD đo kWh / V / A
        em.add(h.createBox(0.014, 0.012, 0.014, -0.028, -0.016, 0.034, mats.pipeSoilRed, false));  // Đèn xung kWh
        em.add(h.createBox(0.014, 0.012, 0.014, 0.028, -0.016, 0.034, mats.pipeWasteGreen, false));// Đèn LED xanh báo Wi-Fi Online
        em.add(h.createCyl(0.0035, 0.0045, 0.042, 8, 0.042, 0.11, 0.015, mats.screenDark));        // Ăng-ten thu phát Wi-Fi IoT
        em.add(h.createBox(0.096, 0.026, 0.014, 0, -0.056, 0.034, accentMat, false));              // Nhãn màu phân biệt lộ phòng
        parentG.add(em);
      }

      // Hàm dựng Tủ Aptomat nhánh CÓ CÁNH CỬA BẢN LỀ MỞ RỘNG 105° ĐỂ SOI RÕ APTOMAT TỔNG, RCBO CHỐNG GIẬT (CÓ NÚT TEST VÀNG) & THANH CÁI ĐỒNG N-PE BÊN TRONG!
      var cabDoors = ctx.refs.cabinetDoors = ctx.refs.cabinetDoors || [];
      function buildSubBreakerBox(parentG, x, y, z, rotY, wBox, boxTitle) {
        var bx = new THREE.Group();
        bx.userData.partName = boxTitle || 'Tủ điện Aptomat nhánh (MCB + RCBO chống giật · Nhấp đúp chuột hoặc bấm nút Mở Tủ để đóng/mở cánh tủ xem chi tiết bên trong)';
        bx.position.set(x, y, z);
        bx.rotation.y = rotY || 0;
        var w = wBox || 0.30;
        var hB = 0.24, dB = 0.085;
        // Thân vỏ hộp âm/nổi rỗng mặt trước (Lưng + 4 thành bao) để mở cánh ra thấy rõ ruột tủ điện
        bx.add(h.createBox(w, hB, 0.012, 0, 0, -dB / 2 + 0.006, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, hB / 2 - 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, -hB / 2 + 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, -w / 2 + 0.007, 0, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, w / 2 - 0.007, 0, 0, mats.elecPanelMat, true));
        // Ruột tủ điện chi tiết: Thanh ray DIN mạ kẽm + Dàn MCB/RCBO phân màu lộ dây + Nút TEST vàng chống giật + 2 Cầu đồng N (Xanh) & PE (Đồng)
        bx.add(h.createBox(w - 0.04, 0.032, 0.010, 0, 0.018, -0.015, mats.purlinGalv, false)); // DIN Rail
        bx.add(h.createBox(w - 0.08, 0.014, 0.014, 0, 0.082, -0.012, mats.pipeSupplyBlue, false)); // Thanh đồng Trung tính N
        bx.add(h.createBox(w - 0.08, 0.014, 0.014, 0, -0.082, -0.012, mats.braceRod, false));      // Thanh đồng Tiếp địa PE
        var nSlots = Math.max(5, Math.round((w - 0.06) / 0.042));
        for (var k = 0; k < nSlots; k++) {
          var sx = -(nSlots - 1) * 0.021 + k * 0.042;
          var bodyMat = (k === 0) ? mats.ceramic : mats.kDoorWhite;
          bx.add(h.createBox(0.036, 0.078, 0.038, sx, 0.018, 0.002, bodyMat, true)); // Thân Aptomat
          var leverMat = (k === 0) ? mats.pipeSoilRed : (k <= 2 ? mats.elecPowerPurple : mats.pipeSupplyBlue);
          bx.add(h.createBox(0.022, 0.018, 0.016, sx, 0.022, 0.024, leverMat, false)); // Cần gạt ON/OFF
          if (k === 1 || k === 2) {
            bx.add(h.createBox(0.010, 0.010, 0.008, sx + 0.008, 0.042, 0.022, mats.elecLightWireGold, false)); // Nút TEST chống giật RCBO
          }
        }
        // Cánh cửa tủ điện kim loại có ô kính trong suốt & khóa tay nắm xoay — gắn bản lề bên trái mở rộng 105°
        var doorPiv = new THREE.Group();
        doorPiv.position.set(-w / 2 + 0.008, 0, dB / 2);
        doorPiv.add(h.createBox(w - 0.012, hB - 0.012, 0.012, (w - 0.012) / 2, 0, 0, mats.elecPanelMat, true));
        doorPiv.add(h.createBox(w * 0.62, hB * 0.48, 0.015, (w - 0.012) / 2, 0.01, 0, mats.glass, false));
        doorPiv.add(h.createBox(0.014, 0.048, 0.022, w - 0.036, 0, 0.012, mats.screenDark, false)); // Tay khóa tủ điện
        bx.add(doorPiv);
        cabDoors.push({ pivot: doorPiv, closedRotY: 0, openDeltaY: -Math.PI * 0.58, boxNode: bx });
        parentG.add(bx);
        return bx;
      }

      var archT1Group = ctx.groups.archT1Group || elecT1Group;
      var archT2Group = ctx.groups.archT2Group || elecT2Group;

      // Hàm dựng Ổ cắm đôi âm tường / Công tắc đèn rõ nét & Đèn LED âm trần (Ổ cắm & Công tắc gắn trực tiếp vào archT1Group/archT2Group thuộc Phần Kiến trúc!)
      function addWallSocketOrSwitch(parentG, x, y, z, rotY, isSwitch) {
        var targetArchG = (parentG === elecT2Group || parentG === elecNetT2Group) ? archT2Group : archT1Group;
        var sg = new THREE.Group();
        sg.position.set(x, y, z);
        sg.rotation.y = rotY || 0;
        sg.add(h.createBox(0.14, 0.088, 0.022, 0, 0, 0, mats.ceramic, true)); // Mặt đế ổ cắm/công tắc Sino/Panasonic rõ nét
        sg.add(h.createBox(0.10, 0.052, 0.026, 0, 0, 0.005, isSwitch ? mats.elecLightWireGold : mats.elecConduitOrange, true));
        if (!isSwitch) {
          // 4 Lỗ chân phích cắm đôi đen tương phản rõ trên tường sáng!
          [-0.026, -0.010, 0.012, 0.028].forEach(function (hx) {
            sg.add(h.createBox(0.007, 0.014, 0.030, hx, 0, 0.006, mats.screenDark, false));
          });
        }
        targetArchG.add(sg);
      }

      function addCeilingLedLight(parentG, x, y, z, isPanel600) {
        if (isPanel600) {
          parentG.add(h.createBox(0.56, 0.018, 0.56, x, y, z, mats.warmLamp, true));
        } else {
          parentG.add(h.createCyl(0.11, 0.11, 0.024, 16, x, y, z, mats.warmLamp));
        }
      }

      var hvacT2Group = ctx.groups.hvacT2Group || elecT2Group;

      // Hàm dựng BỘ ĐIỀU HÒA 2 CỤC (Dàn lạnh + Cục nóng + Ống đồng bảo ôn — Xếp chung vào nhóm 🌬️ Thông gió & Điều hòa hvacT2Group cùng hệ ống hút mùi WC!)
      function buildSplitACUnit(inX, inY, inZ, inRotY, outX, outY, outZ, outRotY, pipePts) {
        var inG = new THREE.Group();
        inG.userData.partName = 'Dàn lạnh Điều hòa Inverter 9000 BTU (Nhóm 🌬️ Thông gió & Điều hòa)';
        inG.position.set(inX, inY, inZ);
        inG.rotation.y = inRotY || 0;
        inG.add(h.createBox(0.78, 0.24, 0.19, 0, 0, 0, mats.cabinetWhite, true));
        inG.add(h.createBox(0.74, 0.022, 0.025, 0, -0.10, 0.092, mats.steel, false));
        inG.add(h.createBox(0.05, 0.022, 0.012, 0.28, 0.03, 0.095, mats.waterSurfaceMat, false));
        hvacT2Group.add(inG);

        var outG = new THREE.Group();
        outG.userData.partName = 'Cục nóng Điều hòa & Giá chữ L ngoài ban công (Nhóm 🌬️ Thông gió & Điều hòa · Bắt trên tường gạch đặc 0% che cửa sổ)';
        outG.position.set(outX, outY, outZ);
        outG.rotation.y = outRotY || 0;
        outG.add(h.createBox(0.72, 0.52, 0.27, 0, 0, 0, mats.elecPanelMat, true));
        var fanGrille = h.createCyl(0.19, 0.19, 0.022, 20, -0.09, 0, 0.138, mats.screenDark);
        fanGrille.rotation.x = Math.PI / 2;
        outG.add(fanGrille);
        var fanHub = h.createCyl(0.045, 0.045, 0.028, 12, -0.09, 0, 0.142, mats.stainless);
        fanHub.rotation.x = Math.PI / 2;
        outG.add(fanHub);
        [-0.26, 0.26].forEach(function (bx) {
          outG.add(h.createBox(0.035, 0.035, 0.31, bx, -0.275, -0.01, mats.trussSteel, false));
          outG.add(h.createBox(0.035, 0.28, 0.025, bx, -0.38, -0.145, mats.trussSteel, false));
        });
        hvacT2Group.add(outG);

        if (pipePts && pipePts.length > 1) {
          addWireRoute(hvacT2Group, pipePts, 0.015, mats.braceRod);
        }
      }

      // ---------------------------------------------------------------------
      // A. TỦ ĐIỆN TỔNG MSB & CỤM 4 CÔNG TƠ ĐIỆN TẠI GÓC TRỤC B–4 (x = 10,18..11,04; cao y = 1,02m ngay tầm mắt & dưới mức cắt tường 1,15m để F5 thấy ngay!)
      //    LƯU Ý: Toàn bộ Tủ điện, 4 Công tơ, Ổ cắm, Công tắc, Đèn gắn vào elecT1Group / elecT2Group (TẮT DÂY DẪN VẪN GIỮ NGUYÊN VỊ TRÍ Ổ CẮM & CÔNG TƠ!)
      // ---------------------------------------------------------------------
      addWireRoute(elecNetT1Group, [[11.95, 2.75, 0.25], [10.92, 2.75, 0.18], [10.92, 1.28, 0.18]], 0.018, mats.pipeSoilRed);
      // Vỏ Tủ điện tổng MSB-B4 đặt gọn trong nhà tại Góc Trục B–4 — CÓ CÁNH CỬA KÍNH KHUNG THÉP MỞ BẢN LỀ 2 CÁNH XEM RÕ 4 CÔNG TƠ & MCCB TỔNG BÊN TRONG!
      var msbGroup = new THREE.Group();
      msbGroup.userData.partName = 'Tủ điện tổng MSB-B4 & 4 Công tơ điện tử Wi-Fi (Nhấp đúp chuột hoặc bấm nút Mở Tủ để đóng/mở 2 cánh tủ xem chi tiết)';
      msbGroup.position.set(10.56, 1.04, 0.19);
      msbGroup.add(h.createBox(0.92, 0.56, 0.016, 0, 0, -0.052, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.92, 0.018, 0.12, 0, 0.271, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.92, 0.018, 0.12, 0, -0.271, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.018, 0.56, 0.12, -0.451, 0, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.018, 0.56, 0.12, 0.451, 0, 0, mats.elecPanelMat, true));
      // Cánh trái & Cánh phải Tủ điện tổng MSB-B4 mở 105° sang 2 bên
      var msbDoorL = new THREE.Group();
      msbDoorL.position.set(-0.445, 0, 0.062);
      msbDoorL.add(h.createBox(0.44, 0.53, 0.014, 0.22, 0, 0, mats.glass, true));
      msbDoorL.add(h.createBox(0.014, 0.08, 0.024, 0.42, 0, 0.012, mats.screenDark, false));
      var msbDoorR = new THREE.Group();
      msbDoorR.position.set(0.445, 0, 0.062);
      msbDoorR.add(h.createBox(0.44, 0.53, 0.014, -0.22, 0, 0, mats.glass, true));
      msbDoorR.add(h.createBox(0.014, 0.08, 0.024, -0.42, 0, 0.012, mats.screenDark, false));
      msbGroup.add(msbDoorL, msbDoorR);
      cabDoors.push({ pivot: msbDoorL, closedRotY: 0, openDeltaY: -Math.PI * 0.58, boxNode: msbGroup });
      cabDoors.push({ pivot: msbDoorR, closedRotY: 0, openDeltaY: Math.PI * 0.58, boxNode: msbGroup });
      elecT1Group.add(msbGroup);
      elecT1Group.add(h.createBox(0.18, 0.38, 0.04, 10.88, 1.04, 0.20, mats.screenDark, true)); // Khoang MCCB Tổng 63A & Chống sét SPD
      elecT1Group.add(h.createBox(0.07, 0.11, 0.048, 10.88, 1.09, 0.21, mats.pipeSoilRed, false));
      // Bộ phát Router Wi-Fi trung tâm 2 râu lắp ngay cạnh Tủ MSB-B4 (ăn nguồn Điện Chung + UPS) phủ sóng cho 4 Công tơ điện Wi-Fi & 3 Đồng hồ nước Wi-Fi 24/7!
      var wifiRouter = new THREE.Group();
      wifiRouter.userData.partName = 'Router Wi-Fi trung tâm (Nguồn Điện Chung + UPS) kết nối 4 Công tơ điện Wi-Fi & 3 Đồng hồ nước Wi-Fi';
      wifiRouter.position.set(10.02, 1.16, 0.19);
      wifiRouter.add(h.createBox(0.16, 0.036, 0.11, 0, 0, 0, mats.kDoorWhite, true));
      wifiRouter.add(h.createCyl(0.004, 0.005, 0.13, 8, -0.055, 0.075, -0.035, mats.screenDark));
      wifiRouter.add(h.createCyl(0.004, 0.005, 0.13, 8, 0.055, 0.075, -0.035, mats.screenDark));
      wifiRouter.add(h.createBox(0.06, 0.008, 0.012, 0, 0, 0.056, mats.pipeWasteGreen, false));
      elecT1Group.add(wifiRouter);
      // 4 Công tơ điện tử thông minh Wi-Fi độc lập lắp ngang rõ nét trong Tủ tổng Góc Trục B–4:
      buildElectricMeter(elecT1Group, 10.68, 1.04, 0.23, mats.pipeMainFeedCyan, 'Công tơ Wi-Fi 1 (CT-CHUNG): Bơm nước, Cửa cuốn, Đèn thang, Camera & Router Wi-Fi');
      buildElectricMeter(elecT1Group, 10.52, 1.04, 0.23, mats.elecConduitOrange, 'Công tơ Wi-Fi 2 (CTĐ-T1): Cho thuê Mặt bằng & Bếp Tầng 1 (Xem kWh qua App)');
      buildElectricMeter(elecT1Group, 10.36, 1.04, 0.23, mats.pipeWasteGreen, 'Công tơ Wi-Fi 3 (CTĐ-P1): Cho thuê Phòng 1 Tầng 2 (Xem kWh qua App)');
      buildElectricMeter(elecT1Group, 10.20, 1.04, 0.23, mats.elecPowerPurple, 'Công tơ Wi-Fi 4 (CTĐ-P2): Cho thuê Phòng 2 Tầng 2 (Xem kWh qua App)');

      // ---------------------------------------------------------------------
      // B. LỘ ĐIỆN CHUNG CHỦ NHÀ + DÂY TÍN HIỆU PHAO ĐIỆN NỔI TRÊN ĐỈNH TÉC 1500L ĐIỀU KHIỂN TỰ ĐỘNG BƠM HÚT BỂ NGẦM
      // ---------------------------------------------------------------------
      addWireRoute(elecNetT1Group, [[10.68, 1.28, 0.18], [11.20, 2.55, 0.65], [11.35, 2.65, 0.90]], 0.011, mats.pipeMainFeedCyan);
      addWallSocketOrSwitch(elecT1Group, 10.98, 1.02, 0.22, 0, true); // Nút bấm lên/xuống Cửa cuốn cạnh góc B–4
      // Cấp nguồn Máy bơm đẩy trong Hộp bơm dưới gầm thấp Vế 1 cầu thang (4.80, 0.22, 0.52)
      addWireRoute(elecNetT1Group, [[10.68, 1.28, 0.18], [10.68, 3.38, 0.18], [4.80, 3.38, 0.18], [4.80, 0.28, 0.24]], 0.012, mats.pipeMainFeedCyan);
      // CẤP NGUỒN ĐIỆN TRỰC TIẾP TỪ NGUỒN TỔNG CHUNG (CT-CHUNG) CHO CẢ 3 ĐỒNG HỒ NƯỚC ĐIỆN TỬ WI-FI (ĐHN-T1, ĐHN-P1 & ĐHN-P2 — TUYỆT ĐỐI KHÔNG LẤY ĐIỆN TỪ CÁC PHÒNG THUÊ!):
      addWireRoute(elecNetT1Group, [
        [4.80, 3.38, 0.18], [3.79, 3.38, 0.18], [3.79, 1.24, 0.19]
      ], 0.010, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesGroup, [
        [4.10, 3.38, 0.20], [4.24, F1_H + 2.86, 0.20], [4.24, F1_H + 2.86, 1.94], [4.25, F1_H + 1.58, 1.94]
      ], 0.010, mats.pipeMainFeedCyan);
      // Trục đứng Điện Chung cấp Bơm tăng áp dưới bụng Téc 1500L + Dây điều khiển Phao điện nổi Radar trên đỉnh Téc 1500L về Hộp bơm bể ngầm!
      addWireRoute(elecRoutesGroup, [
        [4.80, 3.38, 0.18], [4.10, 3.38, 0.20], [4.10, F1_H + 2.55, 0.20],
        [3.96, F1_H + 2.55, 1.46]
      ], 0.012, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesGroup, [
        [4.80, 0.28, 0.24], [4.06, 0.28, 0.22], [4.06, F1_H + 3.86, 0.22], [3.76, F1_H + 3.86, 0.72]
      ], 0.009, mats.pipeHotOrange);

      // ---------------------------------------------------------------------
      // C. HỆ THỐNG ĐIỆN TẦNG 1 NÂNG CẤP CHỊU TẢI LỚN (CÁP TỔNG 2×10.0mm² · 63A -> TỦ NHÁNH DB-T1 CÓ CÁNH MỞ, TÁCH 2 LỘ CÁP BẾP 2×6.0mm² + 5 Ổ CẮM BẾP TỪ PHỤ)
      // ---------------------------------------------------------------------
      buildSubBreakerBox(
        elecT1Group, 2.82, 1.10, 0.20, 0, 0.34,
        'Tủ điện Aptomat Tầng 1 (DB-T1 · Tổng 63A + 2 Lộ Bếp độc lập 40A dây 2×6.0mm² + RCBO Bình NL 20A · Cánh mở xem rõ bên trong)'
      );
      addWireRoute(elecNetT1Group, [[10.52, 1.28, 0.18], [10.52, 3.44, 0.18], [2.82, 3.44, 0.18], [2.82, 1.22, 0.18]], 0.016, mats.elecConduitOrange);

      // C1) 2 LỘ ĐIỆN CÔNG SUẤT LỚN KHU BẾP ĐỘC LẬP (2 tuyến cáp đồng 2×6.0+E4.0mm², chịu tải liên tục tới 14–15 kW vượt xa công suất bình thường khi đông khách!):
      addWireRoute(elecNetT1Group, [
        [2.72, 1.22, 0.18], [2.72, 3.30, 0.18], [0.92, 3.30, 0.18], [0.92, 2.25, 0.22]
      ], 0.012, mats.elecPowerPurple);
      // - Lộ Bếp Chính #1 (MCB 40A - Cáp 2×6.0mm² ống Tím): Bếp từ đôi âm bàn, Cột Lò nướng/VS, Tủ lạnh SBS & Hút mùi
      addWireRoute(elecNetT1Group, [
        [2.76, 1.22, 0.18], [2.76, 3.34, 0.18], [0.20, 3.34, 0.18], [0.20, 3.34, 4.06], [2.84, 3.34, 4.06], [2.84, 1.06, 4.06]
      ], 0.015, mats.elecPowerPurple);
      // - Lộ Bếp Tăng Cường #2 (RCBO 40A - Cáp 2×6.0mm² ống Đỏ chạy song song): Cấp riêng 5 Cụm Ổ cắm đôi chịu tải cao 20A cắm thêm 3–4 Bếp từ đơn khi đông khách!
      addWireRoute(elecNetT1Group, [
        [2.88, 1.22, 0.18], [2.88, 3.26, 0.18], [0.24, 3.26, 0.18], [0.24, 3.26, 4.04], [3.02, 3.26, 4.04], [3.02, 1.06, 4.04]
      ], 0.015, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 1.98], [0.20, 0.65, 1.98]], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 2.73], [0.20, 1.18, 2.73]], 0.012, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 3.16], [0.20, 1.06, 3.16]], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.24, 3.26, 3.38], [0.24, 1.04, 3.38]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[0.64, 3.26, 4.04], [0.64, 1.06, 4.04]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[2.02, 3.26, 4.04], [2.02, 1.06, 4.04]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[2.72, 3.34, 4.06], [2.72, 1.95, 4.06]], 0.011, mats.elecPowerPurple);
      addWallSocketOrSwitch(elecT1Group, 0.20, 0.65, 1.98, Math.PI / 2, false);  // Ổ cắm sau Tủ lạnh SBS
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.18, 2.73, Math.PI / 2, false);  // Ổ cắm sau Lò âm
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.06, 3.16, Math.PI / 2, true);   // Aptomat 25A nổi tắt/bật Lò
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.04, 3.38, Math.PI / 2, false);  // [BỔ SUNG #1] Ổ cắm đôi 20A Bàn góc chữ L (cắm Bếp từ phụ 1)
      addWallSocketOrSwitch(elecT1Group, 0.64, 1.06, 4.07, Math.PI, false);      // [BỔ SUNG #2] Ổ cắm đôi 20A Bàn đá trái Chậu rửa (cắm Bếp từ phụ 2)
      addWallSocketOrSwitch(elecT1Group, 2.02, 1.06, 4.07, Math.PI, false);      // [BỔ SUNG #3] Ổ cắm đôi 20A khu sơ chế giữa Chậu & Bếp từ (cách thoáng Van đỏ 1,85m)
      addWallSocketOrSwitch(elecT1Group, 2.84, 1.06, 4.07, Math.PI, true);       // Aptomat 40A Bếp từ đôi âm bàn
      addWallSocketOrSwitch(elecT1Group, 3.02, 1.06, 4.07, Math.PI, false);      // [BỔ SUNG #4] Ổ cắm đôi 20A đầu phải bàn đá bếp (cắm Bếp từ phụ 3)
      addWallSocketOrSwitch(elecT1Group, 2.72, 1.95, 4.07, Math.PI, false);      // Ổ cắm Hút mùi
      addWallSocketOrSwitch(elecT1Group, 1.65, 1.08, 1.26, Math.PI / 2, true);   // Công tắc đèn + Quạt hút mùi WC1

      // C2) ĐƯỜNG ĐIỆN & Ổ CẮM ĐA CÔNG NĂNG TẦNG 1 + Ổ CẮM CÔNG SUẤT CAO KHU BÀN SOẠN PHỤ:
      addWireRoute(elecNetT1Group, [
        [2.88, 1.10, 0.10], [2.46, 0.86, 0.10], [3.18, 0.96, 0.10], [9.55, 0.65, 0.10]
      ], 0.012, mats.elecConduitOrange);
      addWireRoute(elecNetT1Group, [
        [2.88, 1.10, 0.10], [2.88, 3.46, 0.10], [5.18, 3.46, 4.22], [5.18, 0.65, 4.22], [7.44, 0.65, 4.22]
      ], 0.011, mats.elecConduitOrange);
      addWallSocketOrSwitch(elecT1Group, 2.46, 0.86, 0.225, 0, false);      // Ổ cắm Bàn ăn / Quầy Cafe (ngoài vùng mở cửa WC1)
      addWallSocketOrSwitch(elecT1Group, 3.18, 0.96, 0.225, 0, false);      // [BỔ SUNG #5] Ổ cắm đôi 20A khu bàn soạn tiệc (cắm Bếp từ phụ thứ 4 khi đông khách!)
      addWallSocketOrSwitch(elecT1Group, 7.45, 0.54, 0.225, 0, false);      // Ổ cắm Kệ TV & Wifi
      addWallSocketOrSwitch(elecT1Group, 9.55, 0.65, 0.225, 0, false);      // Ổ cắm Khu để xe / Máy in
      addWallSocketOrSwitch(elecT1Group, 5.18, 0.65, 4.085, Math.PI, false);// Ổ cắm ngoài mép trái Sofa
      addWallSocketOrSwitch(elecT1Group, 7.44, 0.65, 4.085, Math.PI, false);// Ổ cắm ngoài mép phải Sofa

      // Hệ đèn LED trần & Tuyến dây chiếu sáng Tầng 1
      addWallSocketOrSwitch(elecT1Group, 8.22, 1.08, 3.85, -Math.PI * 0.75, true);
      addWallSocketOrSwitch(elecT1Group, 3.12, 1.28, 4.07, Math.PI, true);
      addWireRoute(elecNetT1Group, [
        [2.82, 1.22, 0.18], [2.82, 3.52, 0.18], [3.16, 3.52, 2.20], [8.40, 3.52, 2.20]
      ], 0.010, mats.elecLightWireGold);
      addWireRoute(elecNetT1Group, [[1.85, 3.52, 1.35], [1.85, 3.52, 3.35], [3.16, 3.52, 2.20]], 0.010, mats.elecLightWireGold);
      [
        [5.35, 1.30], [7.35, 1.30], [9.15, 1.30],
        [5.35, 3.10], [7.35, 3.10], [8.35, 2.65],
        [1.85, 1.35], [1.85, 3.35], [0.85, 0.72]
      ].forEach(function (pt) {
        addCeilingLedLight(elecT1Group, pt[0], F1_H - 0.02, pt[1], false);
      });

      // ---------------------------------------------------------------------
      // D. HỆ THỐNG ĐIỆN TẦNG 2: 2 ĐƯỜNG ĐIỆN ĐỘC LẬP CHO PHÒNG 1 (CTĐ-P1) & PHÒNG 2 (CTĐ-P2) + SẢNH CHUNG
      //    (Tủ nhánh, Công tắc, Ổ cắm bàn làm việc / bếp / tủ lạnh mini gắn vào elecT2Group để tắt dây vẫn thấy rõ vị trí ổ cắm!)
      // ---------------------------------------------------------------------
      var yWireT2 = 2.88;
      addWireRoute(elecRoutesGroup, [
        [10.36, 1.28, 0.18], [10.36, 3.48, 0.18], [4.16, 3.48, 0.18],
        [4.16, F1_H + yWireT2, 0.18], [4.16, F1_H + yWireT2, 2.22], [4.12, F1_H + 1.05, 2.22]
      ], 0.013, mats.pipeWasteGreen);
      addWireRoute(elecRoutesGroup, [
        [10.20, 1.28, 0.18], [10.20, 3.52, 0.18], [6.32, 3.52, 0.18],
        [6.32, F1_H + yWireT2, 0.18], [6.32, F1_H + yWireT2, 2.22], [6.32, F1_H + 1.05, 2.22]
      ], 0.013, mats.elecPowerPurple);

      // D1) PHÒNG 1 TẦNG 2 (Đặt Tủ DB-P1 & Công tắc đèn tại mảng tường đặc z=3.52 ngoài cửa lùa z=2.37..3.27 — tuyệt đối không bị lồi ra khỏi mép cửa!)
      buildSubBreakerBox(elecT2Group, 4.11, 1.34, 3.54, -Math.PI / 2, 0.24);
      addWallSocketOrSwitch(elecT2Group, 4.11, 1.02, 3.54, -Math.PI / 2, true); // Công tắc đèn Phòng 1 nằm gọn giữa mảng tường đặc (z=3.27..4.16)!
      addWallSocketOrSwitch(elecT2Group, 4.04, 1.02, 2.125, 0, true);           // Công tắc WC P1 nằm gọn bên tay nắm mở cửa (x=4.04, cánh cửa mở về trái x=3.31 nên 0% va cấn!)
      addWireRoute(elecNetT2Group, [
        [4.11, yWireT2, 2.22], [2.10, yWireT2, 2.22], [2.10, yWireT2, 1.20], [2.10, yWireT2, 3.30], [3.60, yWireT2, 1.10]
      ], 0.010, mats.elecLightWireGold);
      [[1.50, 1.20], [1.50, 3.10], [2.95, 3.10]].forEach(function (lp) {
        addCeilingLedLight(elecT2Group, lp[0], 2.815, lp[1], true);
      });
      addCeilingLedLight(elecT2Group, 3.60, WC1_H - 0.02, 1.10, false); // Đèn ốp trần bê tông WC P1 (không dùng trần giả)
      addWireRoute(elecNetT2Group, [
        [4.18, 1.05, 2.22], [4.18, 0.86, 4.22], [1.12, 0.86, 4.22], [0.09, 0.86, 4.22], [0.09, 0.86, 1.75], [0.09, 0.65, 0.09], [1.02, 0.65, 0.09]
      ], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [
        [4.11, 1.05, 2.06], [3.00, 1.05, 2.06], [3.00, 0.68, 1.55]
      ], 0.010, mats.elecConduitOrange);
      // Tuyến dây nguồn Bình nóng lạnh WC P1 đi âm tường từ Tủ DB-P1 -> Aptomat 20A ngoài cửa WC P1 -> Ổ cắm chống nước IP44 cạnh Bình NL P1 (không đâm xuyên sàn Téc!)
      addWireRoute(elecNetT2Group, [
        [4.11, 1.34, 3.54], [4.11, 2.32, 3.54], [4.11, 2.32, 2.06], [4.04, 2.32, 2.06], [4.04, 1.26, 2.06],
        [4.04, 2.18, 2.06], [3.08, 2.18, 2.06], [3.08, 1.98, 1.14], [3.12, 1.98, 1.14]
      ], 0.011, mats.pipeWasteGreen);
      addWireRoute(elecNetT2Group, [[2.10, yWireT2, 3.30], [2.13, yWireT2, 4.20], [2.13, 2.52, 4.20]], 0.011, mats.pipeWasteGreen);
      // HỆ Ổ CẮM PHÒNG 1 T2 ĐÃ TÍNH TOÁN TRÁNH 100% ĐẦU GIƯỜNG (x=1.35..2.95) & TỦ ÁO (x=0.16..0.66), DÙNG TỐT CHO CẢ NHÀ Ở · VĂN PHÒNG (BÀN HỌP 4 CHỖ) · CÀ PHÊ (BOOTH):
      addWallSocketOrSwitch(elecT2Group, 1.02, 0.65, 0.155, 0, false);            // 1) Ổ cắm đầu giường trái P1 (giữa khe Tủ áo 0.66 & Giường 1.35 — 0% bị giường đè!)
      addWallSocketOrSwitch(elecT2Group, 2.98, 0.68, 1.55, -Math.PI / 2, false);  // 2) Ổ cắm sườn phải Giường P1 & đầu Bàn họp Văn phòng P1 (trên vách WC P1, không bị đầu giường che!)
      addWallSocketOrSwitch(elecT2Group, 0.155, 0.86, 1.75, Math.PI / 2, false);  // 3) Ổ cắm đôi Bàn họp 4 chỗ Văn phòng P1 / Ghế băng Booth Cafe P1 (cao 0,86m trên mặt bàn & tựa sofa!)
      addWallSocketOrSwitch(elecT2Group, 0.155, 0.86, 2.74, Math.PI / 2, false);  // 4) Ổ cắm lộ thoáng cạnh Tủ lạnh mini P1 (ngoài sườn tủ z=2.14..2.62, cắm rút dễ dàng!)
      addWallSocketOrSwitch(elecT2Group, 1.12, 1.02, 4.155, Math.PI, false);      // 5) Ổ cắm đôi cao 1,02m trên Bàn bếp góc trong P1
      addWallSocketOrSwitch(elecT2Group, 3.42, 0.86, 4.155, Math.PI, false);      // 6) Ổ cắm đôi trên Bàn làm việc ngoài cửa P1 / Bàn trà Cafe P1
      // ĐIỀU HÒA PHÒNG 1: Dàn lạnh treo phía mặt tiền (trên cửa đi ban công P1: x=2.13, y=2.50, z=4.08)
      // + CỤC NÓNG DỜI XUỐNG MẢNG TƯỜNG GẠCH ĐẶC DƯỚI BỆ CỬA SỔ PHẢI (x=3.38, y=0.46m, z=4.48 -> đỉnh cục nóng 0,72m thấp hơn bệ cửa sổ 0,85m tới 13cm, 0% ĂN VÀO CỬA SỔ & dễ bảo trì!)
      buildSplitACUnit(
        2.13, 2.50, 4.08, Math.PI,
        3.38, 0.46, 4.48, 0,
        [[2.13, 2.50, 4.22], [3.92, 2.50, 4.22], [3.92, 0.52, 4.22], [3.38, 0.52, 4.38]]
      );

      // D2) PHÒNG 2 TẦNG 2 (Đặt Tủ DB-P2 & Công tắc đèn gọn trên trụ tường đặc trước WC P2 x=6.47, z=2.10 — không bao giờ lồi ra mép cửa lùa!)
      buildSubBreakerBox(elecT2Group, 6.47, 1.36, 2.10, 0, 0.22);
      addWallSocketOrSwitch(elecT2Group, 6.47, 1.02, 2.10, 0, true);            // Công tắc đèn Phòng 2 + WC P2 gọn chính giữa mảng tường đặc (x=6.32..6.62)!
      addWireRoute(elecNetT2Group, [
        [6.33, yWireT2, 2.22], [8.20, yWireT2, 2.22], [8.80, yWireT2, 1.20], [7.60, yWireT2, 3.20], [6.82, yWireT2, 1.10]
      ], 0.010, mats.elecLightWireGold);
      [[8.70, 1.20], [7.50, 3.00], [9.30, 2.10]].forEach(function (lp) {
        addCeilingLedLight(elecT2Group, lp[0], 2.815, lp[1], true);
      });
      addCeilingLedLight(elecT2Group, 6.82, C.WC2_H - 0.02, 1.10, false); // Đèn ốp trần bê tông WC P2
      addWireRoute(elecNetT2Group, [
        [6.26, 1.05, 2.22], [6.26, 0.86, 4.22], [7.94, 0.86, 4.22], [11.92, 0.86, 0.24], [11.92, 0.86, 0.09], [9.17, 0.86, 0.09]
      ], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [
        [6.47, 1.05, 2.06], [7.31, 1.05, 2.06], [7.31, 0.68, 1.52]
      ], 0.010, mats.elecConduitOrange);
      // Tuyến dây nguồn Bình nóng lạnh WC P2 đi âm tường từ Tủ DB-P2 -> Aptomat 20A ngoài cửa WC P2 -> Ổ cắm chống nước IP44 cạnh Bình NL P2
      addWireRoute(elecNetT2Group, [
        [6.47, 1.36, 2.06], [6.58, 1.16, 2.06], [6.58, 2.26, 2.06],
        [7.31, 2.26, 2.03], [7.31, 2.10, 1.54], [7.27, 2.10, 1.54]
      ], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT2Group, [[7.60, yWireT2, 3.20], [9.85, yWireT2, 2.25], [9.85, 2.52, 2.25]], 0.011, mats.elecPowerPurple);
      // HỆ Ổ CẮM PHÒNG 2 T2 ĐÃ TÍNH TOÁN TRÁNH 100% ĐẦU GIƯỜNG (x=7.42..9.02) & TỦ ÁO (x=9.32..10.44), PHỤC VỤ TỐT CẢ NHÀ Ở · VĂN PHÒNG (5 CHỖ) · CÀ PHÊ:
      addWallSocketOrSwitch(elecT2Group, 7.36, 0.68, 1.52, Math.PI / 2, false);        // 1) Ổ cắm sườn trái Giường P2 & Bàn giữa Văn phòng P2 (trên vách phải WC P2 — bỏ ổ 7.50 bị đầu giường đè!)
      addWallSocketOrSwitch(elecT2Group, 9.17, 0.86, 0.155, 0, false);                 // 2) Ổ cắm khe giữa Giường (9.02) & Tủ áo (9.32), cao 0,86m nổi trên Bàn dài Văn phòng 0,74m & Sofa Cafe 0,80m!
      addWallSocketOrSwitch(elecT2Group, 10.78, 0.86, 0.155, 0, false);                // 3) Ổ cắm đôi đầu phải Bàn dài 3 chỗ Văn phòng P2 / Thiết bị góc mũi vát (ngoài Tủ áo 10.44!)
      addWallSocketOrSwitch(elecT2Group, 7.12, 0.86, 4.155, Math.PI, false);           // 4) Ổ cắm lộ thoáng cạnh Tủ lạnh mini P2 & Bàn trà tròn Cafe P2 (ngoài lưng tủ lạnh 7.38..7.86!)
      addWallSocketOrSwitch(elecT2Group, 9.00, 1.02, 3.08, -Math.PI * 0.75, false);    // 5) Ổ cắm đôi trên Bàn bếp trái P2 (áp mặt trong tường vát)
      addWallSocketOrSwitch(elecT2Group, 10.89, 0.86, 1.19, -Math.PI * 0.75, false);   // 6) Ổ cắm đôi trên Bàn làm việc mặt tiền P2
      // ĐIỀU HÒA PHÒNG 2: Dàn lạnh treo phía mặt tiền vát 45° (ngay trên Cửa gỗ đôi P2: 9.85, y=2.50, 2.16)
      // + CỤC NÓNG DỜI SANG MẢNG TƯỜNG GẠCH ĐẶC RỘNG 1,04M BÊN PHẢI CỬA SỔ MẶT TIỀN VÁT (lx = +2,32m -> x=11.75, y=2.16m, z=0.81 — cách xa mép cửa sổ phải 16cm, 0% ĂN VÀO CỬA SỔ!)
      buildSplitACUnit(
        9.85, 2.50, 2.16, -Math.PI * 0.75,
        11.75, 2.16, 0.81, Math.PI / 4,
        [[9.98, 2.48, 2.28], [11.62, 2.24, 0.68], [11.71, 2.16, 0.77]]
      );

      // D3) HỆ THỐNG ĐÈN CẦU THANG MẠCH CÔNG TẮC ĐẢO CHIỀU (2 CHIỀU T1 ⇄ T2), ĐÈN SẢNH CHUNG T2 & Ổ CẮM MÁY GIẶT CHUNG (Đấu 100% vào Lộ Điện Chung chủ nhà CT-CHUNG)
      function addTwoWayStairSwitch(targetArchGroup, x, y, z, rotY, labelName) {
        var sw = new THREE.Group();
        sw.userData.partName = labelName;
        sw.position.set(x, y, z);
        sw.rotation.y = rotY || 0;
        // Mặt đế công tắc đôi đảo chiều (3 cực C-1-2) viền xanh Cyan ký hiệu lộ Điện Chung + 2 phím bập bênh 2 chiều rõ nét
        sw.add(h.createBox(0.14, 0.092, 0.024, 0, 0, 0, mats.ceramic, true));
        sw.add(h.createBox(0.116, 0.068, 0.026, 0, 0, 0.003, mats.pipeMainFeedCyan, false));
        sw.add(h.createBox(0.044, 0.050, 0.030, -0.026, 0, 0.006, mats.elecLightWireGold, true)); // Hạt công tắc 2 chiều Cầu thang
        sw.add(h.createBox(0.044, 0.050, 0.030, 0.026, 0, 0.006, mats.kDoorWhite, true));         // Hạt phụ (Đèn sảnh / Đèn hiên)
        sw.add(h.createBox(0.016, 0.006, 0.034, -0.026, 0.012, 0.008, mats.pipeSoilRed, false));  // Chấm dạ quang định vị ban đêm
        targetArchGroup.add(sw);
      }

      // 1) Công tắc 2 chiều Cầu thang dưới Tầng 1 (CT-THANG-T1): Gắn trên mảng tường đặc đối diện ngay chân Vế 1 cầu thang (x=4.46, cao 1,08m, z=4.085)
      addTwoWayStairSwitch(archT1Group, 4.46, 1.08, 4.085, Math.PI, 'Công tắc 2 chiều Cầu thang dưới Tầng 1 (Bật dưới T1 ⇄ Tắt trên T2 · Nguồn Điện Chung)');
      // 2) Công tắc 2 chiều Cầu thang trên Sảnh Tầng 2 (CT-THANG-T2): Gắn trên mảng tường đặc ngay lối bước ra khỏi đỉnh Vế 2 & cửa Phòng 2 (x=6.20, cao 1,08m, z=3.46)
      addTwoWayStairSwitch(archT2Group, 6.20, 1.08, 3.46, -Math.PI / 2, 'Công tắc 2 chiều Cầu thang trên Tầng 2 (Tắt/Bật liên động với Tầng 1 · Nguồn Điện Chung)');

      // 3) Đèn LED gắn tường chiếu nghỉ bậc quạt chữ U (x=5.27, cao 2,68m trên tường hậu Trục B chiếu sáng trọn 21 bậc) + Đèn trần ô cầu thang & Đèn Panel Sảnh chung T2
      var stairSconce = new THREE.Group();
      stairSconce.userData.partName = 'Đèn LED gắn tường chiếu nghỉ Cầu thang (Điều khiển bởi cặp Công tắc 2 chiều T1 ⇄ T2)';
      stairSconce.position.set(5.27, 2.68, 0.17);
      stairSconce.add(h.createBox(0.28, 0.11, 0.065, 0, 0, 0, mats.kDoorWhite, true));
      stairSconce.add(h.createBox(0.24, 0.075, 0.072, 0, 0, 0.005, mats.warmLamp, false));
      elecT1Group.add(stairSconce);

      addCeilingLedLight(elecT2Group, 5.10, 2.815, 3.30, true);  // Đèn Panel Sảnh chung T2
      addCeilingLedLight(elecT2Group, 5.27, 2.815, 1.20, false); // Đèn trần giếng thang T2

      // 4) Tuyến ống gen luồn dây nguồn Lộ Điện Chung (CT-CHUNG) + Cặp 2 dây liên động đảo chiều (L1-L2) nối giữa Công tắc 2 chiều T1 ⇄ Công tắc 2 chiều T2 ⇄ Đèn cầu thang:
      addWireRoute(elecNetT1Group, [
        [5.18, 3.38, 0.18], [4.46, 3.38, 0.18], [4.46, 3.38, 4.14], [4.46, 1.08, 4.14]
      ], 0.010, mats.pipeMainFeedCyan); // Nguồn lửa L từ Điện Chung cấp vào cực C của Công tắc 2 chiều T1
      addWireRoute(elecRoutesGroup, [
        [4.46, 1.08, 4.14], [4.46, 3.42, 4.14], [6.22, 3.42, 4.14],
        [6.22, F1_H + 1.08, 4.14], [6.22, F1_H + 1.08, 3.46]
      ], 0.011, mats.elecLightWireGold); // Cặp 2 dây đảo chiều liên động (2×1.5mm²) nối cực 1-2 giữa CT-THANG-T1 và CT-THANG-T2
      addWireRoute(elecRoutesGroup, [
        [6.22, F1_H + 1.08, 3.46], [6.22, F1_H + yWireT2, 3.46], [5.27, F1_H + yWireT2, 3.30],
        [5.27, F1_H + yWireT2, 1.20], [5.27, F1_H + yWireT2, 0.18], [5.27, 2.68, 0.18]
      ], 0.010, mats.pipeMainFeedCyan); // Dây khiển từ cực C của CT-THANG-T2 ra Đèn trần thang & Đèn chiếu nghỉ cầu thang

      // Ổ cắm chống nước Máy giặt Sảnh chung T2 (x=4.26, y=1.08, z=1.22 theo vị trí máy giặt mới trên bản sàn mở rộng) — ĐẤU TRỰC TIẾP VÀO CÔNG TƠ ĐIỆN CHUNG CHỦ NHÀ (CT-CHUNG)!
      var wmCommonSock = addWallSocketOrSwitch(elecT2Group, 4.26, 1.08, 1.22, Math.PI / 2, false);
      if (wmCommonSock) wmCommonSock.userData.partName = 'Ổ cắm Máy giặt Sảnh chung T2 (Đấu trực tiếp từ Công tơ Điện Chung CT-CHUNG — Không tính vào phòng thuê nào!)';
      addWireRoute(elecRoutesGroup, [
        [4.24, F1_H + 2.86, 1.28], [4.25, F1_H + 1.08, 1.22]
      ], 0.010, mats.elecLightWireGold);

      // Ổ cắm đôi âm dưới gầm khoang Chậu rửa Tủ bếp T1 cấp nguồn riêng cho Máy lọc nước RO 24V (x=1.18, y=0.42m, z=4.07m)
      addWallSocketOrSwitch(elecT1Group, 1.18, 0.42, 4.07, Math.PI, false);
      addWireRoute(elecNetT1Group, [[0.64, 1.06, 4.04], [1.18, 1.06, 4.04], [1.18, 0.42, 4.04]], 0.010, mats.pipeSoilRed);

      // D4) HỆ 3 Ổ CẮM ĐÔI NGOÀI TRỜI CÓ NẮP CHE CHỐNG MƯA HẮT IP66 NGOÀI BAN CÔNG TẦNG 2 (ĐỦ CẢ 2 MẶT BAN CÔNG: MẶT 8M & MẶT TIỀN VÁT HƯỚNG TÂY!):
      function buildWeatherproofBalconyOutlet(x, y, z, rotY, accentMat, labelDesc) {
        var wp = new THREE.Group();
        wp.userData.partName = labelDesc;
        wp.position.set(x, y, z);
        wp.rotation.y = rotY || 0;
        // Đế hộp nhựa ABS chống nước IP66 + Gioăng cao su đen kín nước sát mặt tường ngoài
        wp.add(h.createBox(0.145, 0.125, 0.012, 0, 0, 0.006, mats.screenDark, false));
        wp.add(h.createBox(0.136, 0.116, 0.036, 0, 0, 0.024, mats.elecPanelMat, true));
        // Mặt ổ cắm đôi 3 chấu chịu tải bên trong + viền màu phân lộ điện
        wp.add(h.createBox(0.106, 0.068, 0.010, 0, -0.006, 0.042, mats.ceramic, true));
        wp.add(h.createBox(0.118, 0.012, 0.012, 0, 0.044, 0.042, accentMat, false));
        [-0.028, -0.012, 0.012, 0.028].forEach(function (hx) {
          wp.add(h.createBox(0.007, 0.014, 0.014, hx, -0.006, 0.045, mats.screenDark, false));
        });
        // Nắp chụp mũ che mưa hắt IP66 trong mờ mở bản lề trên nghiêng che mưa tạt từ trên xuống!
        var hoodCover = h.createBox(0.142, 0.122, 0.024, 0, 0.016, 0.056, mats.glass, true);
        hoodCover.rotation.x = -0.36;
        wp.add(hoodCover);
        archT2Group.add(wp);
      }
      // 1) Ổ cắm chống mưa Ban công #1 (Mặt 8m khu Phòng 1: x=1,48m, cao 0,94m trên vòi nước 0,52m -> ăn theo lộ Phòng 1 CTĐ-P1 có RCBO chống giật)
      buildWeatherproofBalconyOutlet(1.48, 0.94, 4.315, 0, mats.pipeWasteGreen, 'Ổ cắm đôi ngoài trời có nắp che chống mưa hắt IP66 — Ban công Phòng 1 (Có RCBO chống giật)');
      addWireRoute(elecNetT2Group, [[1.48, 0.86, 4.22], [1.48, 0.94, 4.22], [1.48, 0.94, 4.32]], 0.010, mats.elecConduitOrange);
      // 2) Ổ cắm chống mưa Ban công #2 (Mặt 8m khu Sảnh chung: x=6,08m, cao 0,94m -> ăn theo Điện Chung CT-CHUNG cắm máy xịt rửa sân, đèn giàn cây)
      buildWeatherproofBalconyOutlet(6.08, 0.94, 4.315, 0, mats.pipeMainFeedCyan, 'Ổ cắm đôi ngoài trời có nắp che chống mưa hắt IP66 — Ban công Sảnh chung (Nguồn Điện Chung)');
      addWireRoute(elecNetT2Group, [[5.95, yWireT2, 3.46], [6.08, yWireT2, 4.22], [6.08, 0.94, 4.22], [6.08, 0.94, 4.32]], 0.010, mats.pipeMainFeedCyan);
      // 3) Ổ cắm chống mưa Ban công #3 (Mặt tiền vát 45° hướng Tây khu bàn trà Phòng 2: 9.36, cao 0,94m, 2.94 -> ăn theo lộ Phòng 2 CTĐ-P2)
      buildWeatherproofBalconyOutlet(9.36, 0.94, 2.94, Math.PI / 4, mats.elecPowerPurple, 'Ổ cắm đôi ngoài trời có nắp che chống mưa hắt IP66 — Ban công Mặt tiền vát hướng Tây (Phòng 2)');
      addWireRoute(elecNetT2Group, [[9.00, 1.02, 3.08], [9.30, 0.94, 2.88], [9.36, 0.94, 2.94]], 0.010, mats.elecConduitOrange);

      // =====================================================================
      // 5. HỆ THỐNG CAMERA AN NINH 6 GÓC + TỦ ĐẦU GHI NVR-PoE TẠI GÓC TRỤC B–4 (LẤY NGUỒN TỪ ĐIỆN TỔNG CHUNG CT-CHUNG) + ỐNG GEN Ø20 LUỒN CÁP CAT6 PoE
      // =====================================================================
      var cctvGroup = ctx.groups.cctvGroup || elecT1Group;
      var cctvConesGroup = ctx.groups.cctvConesGroup || cctvGroup;
      // Dây tín hiệu & nguồn PoE điều khiển Camera dùng TÔNG MÀU NÓNG (Đỏ hồng Hổ phách #e11d48 / #f59e0b) tách biệt 100% với màu lạnh của đường ống Nước!
      var matCctvConduit = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.34, metalness: 0.16 });
      var matCctvCone = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false });
      var matIrRing = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.55, roughness: 0.3 });

      function addCctvConduit(pts, radius) {
        var r = radius || 0.010;
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          cctvGroup.add(h.createSegmentTube(p1, p2, r, matCctvConduit));
        }
      }

      // 5a) TỦ ĐIỀU KHIỂN TRUNG TÂM CAMERA (Đầu ghi NVR 8 kênh tích hợp Switch PoE 48V + Ổ cứng 2TB + Màn hình giám sát 6 kênh)
      //     Đặt ngay trên Tủ điện tổng MSB-B4 tại Góc Trục B–4 (x=10.58, y=1.64, z=0.20), lấy nguồn trực tiếp từ Công tơ Điện Chung CT-CHUNG & UPS Cửa cuốn!
      var nvrBox = new THREE.Group();
      nvrBox.userData.partName = 'Tủ Đầu ghi Camera NVR 8 kênh PoE + Switch PoE 48V (Lấy nguồn Điện Chung CT-CHUNG)';
      nvrBox.position.set(10.58, 1.60, 0.20);
      nvrBox.add(h.createBox(0.46, 0.30, 0.13, 0, 0, 0, mats.elecPanelMat, true));             // Vỏ tủ khóa bảo vệ đầu ghi NVR & ổ cứng
      nvrBox.add(h.createBox(0.38, 0.065, 0.02, 0, -0.06, 0.062, mats.screenDark, true));      // Đầu ghi hình NVR 4K + HDD 2TB
      nvrBox.add(h.createBox(0.38, 0.052, 0.02, 0, 0.04, 0.062, mats.trussSteel, true));       // Switch PoE 8 cổng cấp nguồn 48V + Data qua 1 sợi cáp Cat6
      for (var pi = -3; pi <= 2; pi++) {
        nvrBox.add(h.createBox(0.016, 0.014, 0.012, pi * 0.045, 0.04, 0.072, mats.pipeWasteGreen, false)); // 6 Đèn LED cổng RJ45 PoE đang sáng xanh
      }
      // Màn hình LCD 14" chia 6 ô hình trực tiếp treo ngay trên Tủ NVR Góc B–4 để chủ nhà kiểm tra nhanh tại chỗ
      nvrBox.add(h.createBox(0.36, 0.22, 0.022, 0, 0.30, -0.01, mats.screenDark, true));
      [-0.11, 0.0, 0.11].forEach(function (mx) {
        [-0.048, 0.048].forEach(function (my) {
          nvrBox.add(h.createBox(0.098, 0.082, 0.008, mx, 0.30 + my, 0.004, mats.waterSurfaceMat, false));
        });
      });
      cctvGroup.add(nvrBox);

      // Tuyến cấp nguồn 220V từ Công tơ Điện Chung CT-CHUNG (10.68, 1.04, 0.23) + nhánh dự phòng từ UPS Cửa cuốn về Tủ Đầu ghi NVR-PoE!
      addCctvConduit([[10.68, 1.13, 0.22], [10.68, 1.45, 0.20]], 0.012);
      addCctvConduit([[11.35, 2.48, 0.85], [11.02, 2.48, 0.18], [10.76, 2.48, 0.18], [10.76, 1.75, 0.18]], 0.009); // Nhánh nguồn lưu điện UPS dự phòng mất điện

      // 5b) Hàm dựng Camera Thân Trụ Ngoài Trời IP67 (Bullet PoE Camera) & Camera Bán Cầu Trong Nhà (Dome PoE Camera) kèm hộp đế nối dây & nón góc quét
      function buildSecurityCamera(codeName, camX, camY, camZ, lookX, lookY, lookZ, isDome, coneLen) {
        var cg = new THREE.Group();
        cg.userData.partName = codeName;
        cg.position.set(camX, camY, camZ);

        // Hộp kỹ thuật đế tròn chống nước IP67 bắt vào tường/trần (giấu kín hạt mạng RJ45 PoE bên trong hộp!)
        var jBox = h.createCyl(0.056, 0.056, 0.036, 18, 0, 0, 0, mats.kDoorWhite);
        if (!isDome) jBox.rotation.x = Math.PI / 2;
        h.addEdges(jBox, 26);
        cg.add(jBox);

        var aimPivot = new THREE.Group();
        cg.add(aimPivot);
        var localTarget = new THREE.Vector3(lookX - camX, lookY - camY, lookZ - camZ);
        aimPivot.lookAt(localTarget);

        if (isDome) {
          // Camera Bán cầu Dome góc rộng ốp trần (cho Sảnh cầu thang chung T2 & Khu để xe/Tủ công tơ T1)
          var domeBase = h.createCyl(0.062, 0.068, 0.042, 20, 0, 0, 0.022, mats.kDoorWhite);
          domeBase.rotation.x = Math.PI / 2;
          aimPivot.add(domeBase);
          var glassBubble = new THREE.Mesh(new THREE.SphereGeometry(0.048, 18, 14), mats.screenDark);
          glassBubble.position.set(0, 0, 0.045);
          aimPivot.add(glassBubble);
          var irDot = h.createCyl(0.014, 0.014, 0.010, 12, 0, 0, 0.088, matIrRing);
          irDot.rotation.x = Math.PI / 2;
          aimPivot.add(irDot);
        } else {
          // Camera Thân trụ Bullet chống mưa nắng IP67 ngoài trời (Chân tay đòn + Mái che nắng + Ống kính đen + Vòng hồng ngoại đêm)
          aimPivot.add(h.createCyl(0.014, 0.014, 0.09, 10, 0, 0, 0.045, mats.stainless));
          var arm = h.createBox(0.026, 0.026, 0.09, 0, 0, 0.045, mats.kDoorWhite, true);
          aimPivot.add(arm);
          aimPivot.add(h.createBox(0.086, 0.078, 0.16, 0, 0, 0.14, mats.kDoorWhite, true));     // Thân camera nhôm đúc trắng
          aimPivot.add(h.createBox(0.096, 0.014, 0.18, 0, 0.044, 0.145, mats.ceramic, true));  // Mái che mưa nắng trên lưng
          var lensFace = h.createCyl(0.034, 0.034, 0.016, 18, 0, -0.002, 0.222, mats.screenDark);
          lensFace.rotation.x = Math.PI / 2;
          aimPivot.add(lensFace);
          var irLed = h.createCyl(0.018, 0.018, 0.020, 14, 0, -0.002, 0.224, matIrRing);
          irLed.rotation.x = Math.PI / 2;
          aimPivot.add(irLed);
        }

        // Nón biểu diễn vùng phủ góc nhìn Camera (FOV Sight Cone bán trong suốt nhẹ để kiểm tra không còn góc chết!)
        var cLen = coneLen || 2.4;
        var coneGeo = new THREE.ConeGeometry(cLen * 0.44, cLen, 16, 1, true);
        coneGeo.translate(0, -cLen * 0.5, 0);
        coneGeo.rotateX(-Math.PI / 2);
        var coneMesh = new THREE.Mesh(coneGeo, matCctvCone);
        coneMesh.position.set(camX, camY, camZ);
        coneMesh.lookAt(new THREE.Vector3(lookX, lookY, lookZ));
        cctvConesGroup.add(coneMesh);

        cctvGroup.add(cg);
      }

      // LẮP ĐẶT 6 CAMERA KHÉP KÍN 100% GÓC NHÌN NGOÀI NHÀ & KHU VỰC CHUNG:
      // 1) CAM-01 NÂNG CẤP THÀNH CAMERA PTZ QUAY QUÉT 360° TOÀN CẢNH NGOÀI TRỜI IP67 + KHE THẺ NHỚ MICROSD 256GB GẮN TRỰC TIẾP & KẾT NỐI KÉP PoE/Wi-Fi:
      //    Treo chính diện phía trên Cửa cuốn chính 3,60m (x=10.12, y=2.98, z=2.43 dưới gầm ban công T2), quay quét 360° nhìn thẳng xuống trọn Cửa cuốn, Dốc xe máy 25cm & Ngã ba!
      function buildPtz360ShutterCamera(camX, camY, camZ) {
        var ptzG = new THREE.Group();
        ptzG.userData.partName = 'CAM-01: Camera PTZ Quay Quét 360° Toàn cảnh nhìn thẳng xuống Cửa cuốn chính (Có khe thẻ nhớ MicroSD 256GB gắn liền + Lưu kép NVR PoE/Wi-Fi xem nhanh không giật)';
        ptzG.position.set(camX, camY, camZ);
        // Tay đòn chữ L treo từ gầm dầm ban công T2 / lanh-tô cửa chính
        ptzG.add(h.createBox(0.08, 0.08, 0.18, 0, 0.14, -0.07, mats.kDoorWhite, true));
        ptzG.add(h.createCyl(0.022, 0.022, 0.14, 14, 0, 0.09, 0.0, mats.kDoorWhite));
        // Vòm chụp chắn mưa PTZ + Khối cầu xoay ngang 360° / gật dọc 90° + Ống kính mắt thần + Khe nắp cao su thẻ nhớ MicroSD
        var hood = new THREE.Mesh(new THREE.SphereGeometry(0.088, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), mats.pipeSoilRed);
        hood.position.set(0, 0.01, 0);
        ptzG.add(hood);
        var ball = new THREE.Mesh(new THREE.SphereGeometry(0.072, 22, 18), mats.kDoorWhite);
        ball.position.set(0, -0.02, 0);
        ptzG.add(ball);
        var lens = h.createCyl(0.030, 0.030, 0.022, 16, 0, -0.045, 0.055, mats.screenDark);
        lens.rotation.x = Math.PI * 0.34;
        ptzG.add(lens);
        var irRing = h.createCyl(0.016, 0.016, 0.024, 14, 0, -0.045, 0.057, matIrRing);
        irRing.rotation.x = Math.PI * 0.34;
        ptzG.add(irRing);
        // 2 Râu ăng-ten Wi-Fi thu phát nhanh + Nắp khe thẻ nhớ MicroSD gắn trực tiếp trên thân Camera
        [-0.075, 0.075].forEach(function (ax) {
          ptzG.add(h.createCyl(0.004, 0.005, 0.13, 8, ax, 0.08, 0.01, mats.screenDark));
        });
        // Nón phủ góc quét 360° rộng bao trùm 100% toàn bộ Cửa cuốn 3,60m, Tam cấp, Dốc xe máy 25cm & Ngã ba trước nhà
        var cone360 = new THREE.Mesh(new THREE.ConeGeometry(2.35, 2.95, 28, 1, true), matCctvCone);
        cone360.position.set(0, -1.48, 0.32);
        ptzG.add(cone360);
        cctvGroup.add(ptzG);
      }
      buildPtz360ShutterCamera(10.12, 2.98, 2.43);
      // 2) CAM-02 (Ngoài trời — Góc gãy Giao Mặt tiền vát & Mặt ngõ 8m tại trụ CB1 · Có thẻ nhớ MicroSD gắn liền + PoE): Quét dọc suốt ngõ 8m & Cửa ngách
      buildSecurityCamera('CAM-02: Mũi góc gãy quét dọc Mặt ngõ 8m & Cửa ngách (Có thẻ nhớ MicroSD + PoE IP67)', 7.82, 2.92, 4.34, 1.80, 1.10, 4.95, false, 3.6);
      // 3) CAM-03 (Ngoài trời — Đầu hồi trái Trục 1 Mặt ngõ 8m · Có thẻ nhớ MicroSD gắn liền + PoE): Quét ngược lại khóa chéo góc chết 100% với CAM-02
      buildSecurityCamera('CAM-03: Đầu hồi Trục 1 khóa chéo Mặt ngõ 8m (Có thẻ nhớ MicroSD + PoE IP67)', 0.42, 2.92, 4.34, 6.80, 1.10, 4.95, false, 3.4);
      // 4) CAM-04 (Trong nhà T1 — Dome góc rộng 360° góc Trục B–4 · Có thẻ nhớ MicroSD + PoE): Giám sát Khu để xe máy, mặt trong Cửa cuốn & Bảng 4 Công tơ
      buildSecurityCamera('CAM-04: Dome góc rộng giám sát Khu để xe T1 & Tủ 4 Công tơ (Có thẻ nhớ MicroSD + PoE)', 10.92, 3.16, 0.30, 8.10, 1.00, 2.30, true, 2.6);
      // 5) CAM-05 (Không gian chung T2 — Dome ốp trần giả Sảnh Giữa · Có thẻ nhớ MicroSD + PoE)
      buildSecurityCamera('CAM-05: Dome Sảnh chung T2, Cầu thang & Đồng hồ nước (Có thẻ nhớ MicroSD + PoE)', 5.88, F1_H + 2.80, 0.42, 5.05, F1_H + 1.00, 3.10, true, 2.4);
      // 6) CAM-06 (Ngoài trời T2 — Góc gãy Ban công Tầng 2 · Có thẻ nhớ MicroSD + PoE)
      buildSecurityCamera('CAM-06: Góc gãy Ban công & Khu phơi Tầng 2 (Có thẻ nhớ MicroSD + PoE IP67)', 7.96, F1_H + 2.74, 4.34, 2.60, F1_H + 1.05, 4.85, false, 3.2);

      // 5c) HỆ THỐNG ỐNG GEN uPVC Ø20 LUỒN CÁP MẠNG ĐỒNG CAT6 PoE (CẤP CẢ NGUỒN 48V + TÍN HIỆU TỪ TỦ NVR GÓC B–4 ĐẾN 6 CAMERA):
      addCctvConduit([[10.58, 1.75, 0.18], [10.58, 3.16, 0.18], [10.92, 3.16, 0.18], [10.92, 3.16, 0.30]]);
      addCctvConduit([[10.92, 3.16, 0.18], [11.52, 3.16, 0.18], [11.52, 3.04, 1.02], [10.12, 3.04, 2.42]]);
      // - Tuyến dọc tường hậu Trục B -> rẽ vuông góc dọc sườn dầm ra góc CB1 cấp CAM-02 -> chạy thẳng dọc mặt trong tường Trục A cấp CAM-03:
      addCctvConduit([
        [10.58, 3.16, 0.18], [7.82, 3.16, 0.18], [7.82, 3.16, 4.18], [7.82, 2.92, 4.18], [7.82, 2.92, 4.34]
      ]);
      addCctvConduit([
        [7.82, 3.16, 4.18], [0.42, 3.16, 4.18], [0.42, 2.92, 4.18], [0.42, 2.92, 4.34]
      ]);
      // - Tuyến trục đứng lên trên trần giả Sảnh chung Tầng 2 (y = F1_H + 2.88 m) -> cấp CAM-05 & chạy trên trần giả ra góc CB1 cấp CAM-06:
      addCctvConduit([
        [7.82, 3.16, 0.18], [5.88, 3.16, 0.18], [5.88, F1_H + 2.88, 0.18],
        [5.88, F1_H + 2.88, 0.42], [5.88, F1_H + 2.80, 0.42]
      ]);
      addCctvConduit([
        [5.88, F1_H + 2.88, 0.18], [6.18, F1_H + 2.88, 0.18], [6.18, F1_H + 2.88, 4.18],
        [7.96, F1_H + 2.88, 4.18], [7.96, F1_H + 2.74, 4.18], [7.96, F1_H + 2.74, 4.34]
      ]);
    }
  };
})(window.House3D);
