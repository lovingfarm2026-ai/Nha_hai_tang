/**
 * MÔ-ĐUN PHẦN ĐIỆN — CHIẾU SÁNG, THIẾT BỊ ĐIỆN, TỦ ĐIỆN TỔNG TRỤC B4 & 4 CÔNG TƠ ĐỘC LẬP (ELECTRICAL):
 * 1. Hệ thống chiếu sáng không gian 3D chống lóa (3 chế độ: Dịu rõ / Nắng ấm / Sáng rõ).
 * 2. Các thiết bị điện cố định công trình (Tủ lạnh SBS, Lò nướng/VS, Bếp từ đôi, Hút mùi, 3 Bình nóng lạnh, Máy giặt).
 * 3. Hệ thống phân phối điện hoàn chỉnh cho mô hình CHO THUÊ ĐỘC LẬP:
 *    - NGUỒN ĐẦU VÀO: Công tơ tổng nhà cung cấp (CT-EVN) -> Cáp trục 2×16mm² -> TỦ ĐIỆN TỔNG ĐỨNG MSB-T1 tại khoang cột C6–CB1 Trục A (x=7,56; y=1,46; z=4,14):
 *      + Hàng 1: Cầu dao tổng / MCCB Tổng M0 (80A-2P), MCB bảo vệ nhánh SPD (F-SPD 32A-2P), Chống sét lan truyền M1 (SPD Type 2 40kA 1P+N),
 *        02 Át trục T2 (M-P1, M-P2: MCB 40A-2P) & Công tơ điện tử Wi-Fi CT-T1 (63A) riêng cho Khu Tầng 1 & Khu Bếp.
 *      + Tách độc lập 2 bãi tiếp địa: Bãi #1 ngoài ngõ 8m (chuyên chống sét trực tiếp mái, Rđ1≤10Ω) & Bãi #2 mạch vòng tam giác âm nền khu vát Phòng khách (cọc thép mạ đồng D16×2,4m + cáp đồng trần M50 + hàn hóa nhiệt, chuyên PE & SPD, Rđ2≈3,2Ω≤4Ω) -> HKT-TĐ2 (+0,30m) dưới MSB-T1.
 *      + Hàng 2: Toàn bộ 07 Aptomat Khu Tầng 1 & Bếp (T1-00..T1-06 · Đã gộp trọn tủ nhánh DB-T1 cũ vào MSB-T1).
 *      + Hàng 3: 06 Aptomat Điện dùng chung (CH-01..CH-06: Sạc xe điện, Máy giặt chung, 2 Bơm, Cửa cuốn, CS chung/MT/BC, Camera NVR & Wi-Fi).
 *      + Công thức đối soát điện chung: Điện chung = CT-EVN − (CT-T1 + CT-P1 + CT-P2).
 *    - TỦ PHÒNG 1 (DB-P1 · Tích hợp Công tơ Wi-Fi CT-P1): P1-00..P1-04 đặt tại Phòng 1 Tầng 2.
 *    - TỦ PHÒNG 2 (DB-P2 · Tích hợp Công tơ Wi-Fi CT-P2): P2-00..P2-04 đặt tại Phòng 2 Tầng 2.
 *    - GÓC TRỤC B–4: Giữ nguyên Tủ Đầu ghi Camera NVR-PoE + Màn hình LCD + Router Wi-Fi trung tâm (kéo nguồn CH-06 từ MSB-T1 sang).
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  var LIGHT_CONFIGS = {
    balanced: { label: '🌤️ Dịu rõ', bg: 0xeef3f9, amb: 0.44, hemi: 0.48, hemiSky: 0xf8fbff, hemiGround: 0xcbd5e1, sun: 0.68, sunColor: 0xfffdf5, fill: 0.36, exp: 1.02, isNight: false },
    warm: { label: '☀️ Nắng ấm', bg: 0xf6efe6, amb: 0.40, hemi: 0.44, hemiSky: 0xfff7ed, hemiGround: 0xd6c7b2, sun: 0.80, sunColor: 0xffedd5, fill: 0.32, exp: 1.06, isNight: false },
    studio: { label: '💡 Sáng rõ', bg: 0xf4f7fb, amb: 0.56, hemi: 0.58, hemiSky: 0xffffff, hemiGround: 0xdbe4ee, sun: 0.62, sunColor: 0xffffff, fill: 0.40, exp: 1.12, isNight: false },
    night: { label: '🌙 Buổi tối', bg: 0x0b1324, amb: 0.12, hemi: 0.15, hemiSky: 0x3b5378, hemiGround: 0x0f172a, sun: 0.13, sunColor: 0x93c5fd, fill: 0.06, exp: 1.00, isNight: true }
  };

  ns.modules.electrical = {
    LIGHT_CONFIGS: LIGHT_CONFIGS,

    build: function (ctx) {
      var C = ns.CONSTS;
      var F1_H = C.F1_H;
      var CEIL_T1_H = C.CEIL_T1_H || 3.00;
      var WC1_H = C.WC1_H;
      var scene = ctx.scene;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var elecT1Group = ctx.groups.elecT1Group;
      var elecT2Group = ctx.groups.elecT2Group;
      var elecRoofLightningGroup = ctx.groups.elecRoofLightningGroup || elecT2Group;
      var elecRoutesGroup = ctx.groups.elecRoutesGroup;
      var elecRoutesT1Group = ctx.groups.elecRoutesT1Group || elecRoutesGroup;
      var elecRoutesT2Group = ctx.groups.elecRoutesT2Group || elecRoutesGroup;
      var elecNetT1Group = ctx.groups.elecNetT1Group || elecRoutesT1Group;
      var elecNetT2Group = ctx.groups.elecNetT2Group || elecRoutesT2Group;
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

      // Máy hút mùi chữ T Inox + bảng điều khiển kính đen + 02 đèn LED âm gầm chiếu thẳng bếp từ đôi & hộp kỹ thuật hút mùi
      kitchenAppGroup.add(h.createBox(0.76, 0.06, 0.46, 2.46, 1.48, 3.86, mats.stainless, true));
      kitchenAppGroup.add(h.createBox(0.74, 0.045, 0.015, 2.46, 1.48, 3.625, mats.screenDark, false)); // Mặt điều khiển trước
      kitchenAppGroup.add(h.createBox(0.32, 0.70, 0.28, 2.46, 1.86, 3.92, mats.stainless, true)); // Thân ống tum inox
      var hoodLampMat = mats.warmLamp.clone();
      ctx.refs.hoodLampMat = hoodLampMat;
      var hoodLightPartName = '02 Đèn LED âm gầm Máy hút mùi chữ T (2×3W 4000K · Chiếu thẳng mặt Bếp từ đôi)';
      [-0.20, 0.20].forEach(function (hxOff) {
        var rim = h.createCyl(0.032, 0.032, 0.008, 16, 2.46 + hxOff, 1.449, 3.72, mats.stainless);
        var lens = h.createCyl(0.025, 0.025, 0.010, 16, 2.46 + hxOff, 1.447, 3.72, hoodLampMat);
        rim.userData.partName = hoodLightPartName;
        lens.userData.partName = hoodLightPartName;
        kitchenAppGroup.add(rim, lens);
      });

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

      // - WC Phòng 1 (T2): Treo áp vách trái đặc (x = 3.04, cao y = 2.00 m dưới trần BTCT 2.28m, z = 0.72, không vướng cửa NVS mặt trước!)
      buildWaterHeater(elecT2Group, 3.04, 2.00, 0.72, Math.PI / 2);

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
        2.915, 1.98, 1.14, Math.PI / 2,
        [[2.95, 1.94, 1.14], [2.98, 1.87, 1.06], [3.02, 1.91, 0.98]],
        4.04, 1.26, 2.125, 0
      );
      buildHeaterOutletAndBreaker(
        elecT2Group,
        7.275, 2.10, 1.54, -Math.PI / 2,
        [[7.24, 2.06, 1.54], [7.21, 1.99, 1.46], [7.16, 2.03, 1.38]],
        6.42, 1.16, 2.10, 0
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

      // Hàm dựng Tủ Aptomat nhánh CÓ CÁNH CỬA BẢN LỀ MỞ RỘNG 105° ĐỂ SOI RÕ TỪNG APTOMAT (MCB/RCBO + NÚT TEST VÀNG) & THANH CÁI ĐỒNG N-PE BÊN TRONG!
      var cabDoors = ctx.refs.cabinetDoors = ctx.refs.cabinetDoors || [];
      function buildSubBreakerBox(parentG, x, y, z, rotY, wBox, boxTitle, slotSpecs) {
        var bx = new THREE.Group();
        bx.userData.partName = boxTitle || 'Tủ điện Aptomat nhánh (MCB + RCBO chống giật · Nhấp đúp chuột hoặc bấm nút Mở Tủ để đóng/mở cánh tủ xem chi tiết bên trong)';
        bx.position.set(x, y, z);
        bx.rotation.y = rotY || 0;
        var w = wBox || 0.32;
        var hB = 0.25, dB = 0.088;
        // Thân vỏ hộp âm/nổi rỗng mặt trước (Lưng + 4 thành bao) để mở cánh ra thấy rõ ruột tủ điện
        bx.add(h.createBox(w, hB, 0.012, 0, 0, -dB / 2 + 0.006, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, hB / 2 - 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, -hB / 2 + 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, -w / 2 + 0.007, 0, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, w / 2 - 0.007, 0, 0, mats.elecPanelMat, true));
        // Ruột tủ điện chi tiết: Thanh ray DIN mạ kẽm + Dàn MCB/RCBO phân màu lộ dây + Nút TEST vàng chống giật + 2 Cầu đồng N (Xanh) & PE (Đồng)
        bx.add(h.createBox(w - 0.04, 0.032, 0.010, 0, 0.018, -0.015, mats.purlinGalv, false)); // DIN Rail
        bx.add(h.createBox(w - 0.08, 0.014, 0.014, 0, 0.086, -0.012, mats.pipeSupplyBlue, false)); // Thanh đồng Trung tính N
        bx.add(h.createBox(w - 0.08, 0.014, 0.014, 0, -0.086, -0.012, mats.braceRod, false));      // Thanh đồng Tiếp địa PE
        var specs = slotSpecs || [];
        var nSlots = specs.length || Math.max(5, Math.round((w - 0.06) / 0.042));
        var pitch = Math.min(0.042, (w - 0.044) / Math.max(1, nSlots));
        var bw = Math.min(0.036, pitch - 0.004);
        for (var k = 0; k < nSlots; k++) {
          var sx = -(nSlots - 1) * (pitch * 0.5) + k * pitch;
          var sp = specs[k] || { label: 'Át #' + (k + 1), leverMat: (k === 0 ? mats.pipeSoilRed : mats.pipeSupplyBlue), isRcbo: (k === 1 || k === 2) };
          var cbUnit = new THREE.Group();
          cbUnit.userData.partName = sp.label;
          cbUnit.position.set(sx, 0.018, 0.002);
          cbUnit.add(h.createBox(bw, 0.078, 0.038, 0, 0, 0, (k === 0) ? mats.ceramic : mats.kDoorWhite, true));
          cbUnit.add(h.createBox(bw * 0.62, 0.018, 0.016, 0, 0.004, 0.022, sp.leverMat || mats.pipeSupplyBlue, false));
          if (sp.isRcbo) {
            cbUnit.add(h.createBox(0.009, 0.009, 0.008, bw * 0.22, 0.024, 0.020, mats.elecLightWireGold, false)); // Nút TEST vàng RCBO
          }
          bx.add(cbUnit);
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

      // Hàm dựng TỦ ĐIỆN PHÒNG TẦNG 2 TÍCH HỢP CÔNG TƠ ĐIỆN TỬ WI-FI 63A (2 hàng DIN · Cánh kính mở 105°):
      // Hàng 1: Công tơ Wi-Fi CT-P1/P2 bên trái + Át tổng 40A bên phải · Hàng 2: 04 Át nhánh + Cầu đồng N/PE
      function buildRoomMeterBreakerBox(parentG, x, y, z, rotY, wBox, boxTitle, meterCfg, mainSpec, branchSpecs) {
        var bx = new THREE.Group();
        bx.userData.partName = boxTitle;
        bx.position.set(x, y, z);
        bx.rotation.y = rotY || 0;
        var w = wBox || 0.28;
        var hB = 0.38, dB = 0.092;
        bx.add(h.createBox(w, hB, 0.012, 0, 0, -dB / 2 + 0.006, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, hB / 2 - 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(w, 0.014, dB, 0, -hB / 2 + 0.007, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, -w / 2 + 0.007, 0, 0, mats.elecPanelMat, true));
        bx.add(h.createBox(0.014, hB, dB, w / 2 - 0.007, 0, 0, mats.elecPanelMat, true));
        // Hàng 1 (y = +0.088): Thanh DIN + Công tơ Wi-Fi thu gọn theo chiều rộng tủ + Át tổng 40A
        bx.add(h.createBox(w - 0.036, 0.026, 0.010, 0, 0.088, -0.016, mats.purlinGalv, false));
        var mScale = (w < 0.24) ? 0.66 : 0.82;
        var mX = -w * 0.16;
        var em = new THREE.Group();
        em.userData.partName = meterCfg.label;
        em.position.set(mX, 0.088, 0.008);
        em.scale.set(mScale, mScale, 0.78);
        em.add(h.createBox(0.115, 0.168, 0.060, 0, 0, 0, mats.elecPanelMat, true));
        em.add(h.createBox(0.084, 0.048, 0.012, 0, 0.030, 0.031, mats.waterSurfaceMat, false));
        em.add(h.createBox(0.013, 0.011, 0.013, -0.026, -0.014, 0.031, mats.pipeSoilRed, false));
        em.add(h.createBox(0.013, 0.011, 0.013, 0.026, -0.014, 0.031, mats.pipeWasteGreen, false));
        em.add(h.createCyl(0.0032, 0.0040, 0.036, 8, 0.038, 0.098, 0.012, mats.screenDark));
        em.add(h.createBox(0.090, 0.024, 0.014, 0, -0.050, 0.031, meterCfg.accentMat, false));
        bx.add(em);

        var mainW = (w < 0.24) ? 0.038 : 0.044;
        var mainUnit = new THREE.Group();
        mainUnit.userData.partName = mainSpec.label;
        mainUnit.position.set(w * 0.28, 0.088, 0.004);
        mainUnit.add(h.createBox(mainW, 0.082, 0.038, 0, 0, 0, mats.ceramic, true));
        mainUnit.add(h.createBox(mainW * 0.62, 0.020, 0.016, 0, 0.004, 0.022, mainSpec.leverMat || mats.pipeSoilRed, false));
        bx.add(mainUnit);

        // Hàng 2 (y = -0.068): Thanh DIN + 04 Át nhánh + Cầu đồng N/PE (y = -0.150)
        bx.add(h.createBox(w - 0.036, 0.026, 0.010, 0, -0.068, -0.016, mats.purlinGalv, false));
        bx.add(h.createBox(w * 0.40, 0.012, 0.014, -w * 0.23, -0.150, -0.012, mats.pipeSupplyBlue, false));
        bx.add(h.createBox(w * 0.40, 0.012, 0.014, w * 0.23, -0.150, -0.012, mats.pipeWasteGreen, false));
        var specs = branchSpecs || [];
        var nSlots = specs.length || 4;
        var pitch = Math.min(0.044, (w - 0.038) / Math.max(1, nSlots));
        var bw = Math.min(0.036, pitch - 0.004);
        for (var k = 0; k < nSlots; k++) {
          var sx = -(nSlots - 1) * (pitch * 0.5) + k * pitch;
          var sp = specs[k];
          var cbUnit = new THREE.Group();
          cbUnit.userData.partName = sp.label;
          cbUnit.position.set(sx, -0.068, 0.004);
          cbUnit.add(h.createBox(bw, 0.076, 0.036, 0, 0, 0, mats.kDoorWhite, true));
          cbUnit.add(h.createBox(bw * 0.62, 0.018, 0.015, 0, 0.004, 0.021, sp.leverMat || mats.pipeSupplyBlue, false));
          if (sp.isRcbo) {
            cbUnit.add(h.createBox(0.008, 0.008, 0.008, bw * 0.22, 0.023, 0.019, mats.elecLightWireGold, false));
          }
          bx.add(cbUnit);
        }

        // Cánh kính trong suốt có tay khóa mở 105°
        var doorPiv = new THREE.Group();
        doorPiv.position.set(-w / 2 + 0.008, 0, dB / 2);
        doorPiv.add(h.createBox(w - 0.012, hB - 0.012, 0.012, (w - 0.012) / 2, 0, 0, mats.glass, true));
        doorPiv.add(h.createBox(0.012, 0.052, 0.020, w - 0.032, 0, 0.012, mats.screenDark, false));
        bx.add(doorPiv);
        cabDoors.push({ pivot: doorPiv, closedRotY: 0, openDeltaY: -Math.PI * 0.58, boxNode: bx });
        parentG.add(bx);
        return bx;
      }

      var archT1Group = ctx.groups.archT1Group || elecT1Group;
      var archT2Group = ctx.groups.archT2Group || elecT2Group;

      // Hệ thống lưu trữ Công tắc – Đèn – Quạt hút – PointLight phục vụ Chế độ Buổi tối tương tác
      var lightingSystem = ctx.refs.lightingSystem = {
        switches: [],
        switchesByCode: {},
        lightsByCode: {},
        pointLights: [],
        circuitsMeta: {}
      };
      var noRaycast = function () {};

      // Hàm dựng Ổ cắm đôi âm tường / Aptomat cục bộ & Nút bấm cửa cuốn (gắn trực tiếp vào archT1Group/archT2Group thuộc Phần Kiến trúc!)
      function addWallSocketOrSwitch(parentG, x, y, z, rotY, isSwitch, partLabel) {
        var targetArchG = (parentG === elecT2Group || parentG === elecNetT2Group) ? archT2Group : archT1Group;
        var sg = new THREE.Group();
        if (partLabel) sg.userData.partName = partLabel;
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
        return sg;
      }

      // Hàm dựng CÔNG TẮC ĐÔI 2 HẠT BẬP BÊNH TƯƠNG TÁC 3D (Mặt gọn 92×88×16 mm, 2 phím rời xoay vật lý + đèn LED định vị ban đêm)
      function buildInteractiveTwoGangSwitch(targetArchG, x, y, z, rotY, accentMat, meta) {
        var sw = new THREE.Group();
        sw.position.set(x, y, z);
        sw.rotation.y = rotY || 0;
        sw.userData.partName = meta.partName || (meta.code + ': ' + meta.title);
        sw.userData.switchMeta = meta;
        sw.userData.switchCode = meta.code;

        var plate = h.createBox(0.092, 0.088, 0.016, 0, 0, 0, mats.ceramic, true);
        plate.userData.switchCode = meta.code;
        sw.add(plate);

        var trim = h.createBox(0.080, 0.074, 0.018, 0, 0, 0.002, accentMat, false);
        trim.userData.switchCode = meta.code;
        sw.add(trim);

        var gangRefs = [];
        var isSingleGang = (meta.gangs.length === 1);
        var gangOffsets = isSingleGang ? [0] : [-0.019, 0.019];
        var rockerW = isSingleGang ? 0.052 : 0.032;
        var hitW = isSingleGang ? 0.068 : 0.042;
        gangOffsets.forEach(function (gx, idx) {
          var gangNum = idx + 1;
          var gInfo = meta.gangs[idx] || {};
          var pivot = new THREE.Group();
          pivot.position.set(gx, 0, 0.012);
          pivot.rotation.x = 0.14; // Tắt mặc định nghiêng nhẹ

          var rockerMat = new THREE.MeshStandardMaterial({
            color: meta.isTwoWay && gangNum === 1 ? 0xfef3c7 : 0xf8fafc,
            roughness: 0.34,
            metalness: 0.06
          });
          var rocker = h.createBox(rockerW, 0.056, 0.014, 0, 0, 0.004, rockerMat, true);
          rocker.userData.switchCode = meta.code;
          rocker.userData.switchGang = gangNum;
          pivot.add(rocker);

          var ledMat = new THREE.MeshStandardMaterial({
            color: 0xef4444,
            emissive: 0xdc2626,
            emissiveIntensity: 0.4,
            roughness: 0.25
          });
          var ledBar = h.createBox(0.016, 0.006, 0.006, 0, 0.017, 0.011, ledMat, false);
          ledBar.userData.switchCode = meta.code;
          ledBar.userData.switchGang = gangNum;
          pivot.add(ledBar);

          // Vùng bấm vô hình hơi nhô nhẹ cho mỗi hạt giúp click dễ dàng trên 3D
          var hitBox = new THREE.Mesh(
            new THREE.BoxGeometry(hitW, 0.072, 0.032),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          hitBox.position.set(0, 0, 0.006);
          hitBox.userData.switchCode = meta.code;
          hitBox.userData.switchGang = gangNum;
          pivot.add(hitBox);

          sw.add(pivot);
          gangRefs.push({
            gang: gangNum,
            circuitId: gInfo.circuitId,
            pivot: pivot,
            rockerMat: rockerMat,
            ledMat: ledMat,
            currentRotX: 0.14
          });

          if (gInfo.circuitId) {
            lightingSystem.circuitsMeta[gInfo.circuitId] = {
              circuitId: gInfo.circuitId,
              label: gInfo.label,
              desc: gInfo.desc,
              targetCodes: gInfo.targetCodes || [],
              switchCode: meta.code,
              gang: gangNum,
              breaker: meta.breaker,
              meter: meta.meter,
              isTwoWay: !!gInfo.isTwoWay
            };
          }
        });

        var record = {
          code: meta.code,
          meta: meta,
          node: sw,
          gangs: gangRefs
        };
        lightingSystem.switches.push(record);
        lightingSystem.switchesByCode[meta.code] = record;
        targetArchG.add(sw);
        return sw;
      }

      // Hàm tạo nón ánh sáng & quầng sáng dịu bên dưới đèn (tắt raycast để không bao giờ chặn click!)
      function createLightHalo(parentG, x, y, z, radiusTop, radiusBot, heightCone, coneRotX, coneRotZ) {
        var haloG = new THREE.Group();
        haloG.position.set(x, y, z);
        haloG.visible = false;

        var glowMat = new THREE.MeshBasicMaterial({
          color: 0xfef08a,
          transparent: true,
          opacity: 0.42,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        var glowDisc = new THREE.Mesh(
          radiusTop >= 0.2 ? new THREE.PlaneGeometry(radiusTop * 2.15, radiusTop * 2.15) : new THREE.CircleGeometry(radiusTop * 1.4, 20),
          glowMat
        );
        if (!coneRotX && !coneRotZ) {
          glowDisc.rotation.x = Math.PI / 2;
          glowDisc.position.y = -0.015;
        } else {
          glowDisc.position.z = 0.042;
        }
        glowDisc.raycast = noRaycast;
        haloG.add(glowDisc);

        var coneMat = new THREE.MeshBasicMaterial({
          color: 0xfde68a,
          transparent: true,
          opacity: 0.11,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        var coneGeo = new THREE.CylinderGeometry(radiusTop * 0.72, radiusBot, heightCone, 20, 1, true);
        var coneMesh = new THREE.Mesh(coneGeo, coneMat);
        if (coneRotX) {
          coneMesh.rotation.x = coneRotX;
          coneMesh.position.set(0, -heightCone * 0.22, heightCone * 0.36);
        } else if (coneRotZ) {
          coneMesh.rotation.z = coneRotZ;
        } else {
          coneMesh.position.y = -heightCone * 0.5 - 0.016;
        }
        coneMesh.raycast = noRaycast;
        haloG.add(coneMesh);

        parentG.add(haloG);
        return haloG;
      }

      // Hàm tạo nguồn sáng PointLight gắn cố định vào scene (intensity = 0 mặc định, chỉ đổi intensity để 0ms không recompile shader!)
      function addCircuitPointLight(circuitId, floorKey, wx, wy, wz, colorHex, maxIntensity, distanceM) {
        var pl = new THREE.PointLight(colorHex || 0xffefc2, 0, distanceM || 7.2, 1.6);
        pl.position.set(wx, wy, wz);
        pl.visible = true;
        scene.add(pl);
        lightingSystem.pointLights.push({
          light: pl,
          circuitId: circuitId,
          floor: floorKey,
          maxIntensity: maxIntensity || 1.75
        });
        return pl;
      }

      function registerLightEntry(node, lampMat, haloGroup, lightMeta, subTargets) {
        node.userData.lightMeta = lightMeta;
        node.userData.lightCode = lightMeta.code;
        lightingSystem.lightsByCode[lightMeta.code] = {
          code: lightMeta.code,
          meta: lightMeta,
          node: node,
          lampMat: lampMat,
          haloGroup: haloGroup,
          subTargets: subTargets || null
        };
      }

      function addCeilingLedLight(parentG, x, y, z, isPanel600, partLabel, lightMeta) {
        var lampMat = mats.warmLamp.clone();
        // Với Panel 600×600: đặt dày 26mm tâm y+0.012 để mặt dưới nhô dưới đáy trần thả & mặt trên nhô 4mm trên lưng trần (0% Z-fighting, nhìn thấy rõ từ cả 2 phía!)
        var mesh = isPanel600
          ? h.createBox(0.56, 0.026, 0.56, x, y + 0.012, z, lampMat, true)
          : h.createCyl(0.11, 0.11, 0.024, 16, x, y, z, lampMat);
        if (partLabel) mesh.userData.partName = partLabel;
        parentG.add(mesh);
        var halo = createLightHalo(
          parentG, x, isPanel600 ? y : y - 0.004, z,
          isPanel600 ? 0.28 : 0.11,
          isPanel600 ? 1.28 : 0.85,
          isPanel600 ? 2.15 : 1.75,
          0, 0
        );
        if (lightMeta) registerLightEntry(mesh, lampMat, halo, lightMeta);
        return mesh;
      }

      // Hàm dựng Đèn LED gắn tường Ban công ngoài trời chống nước IP65 (15W) — +Z cục bộ hướng thẳng từ tường ra ngoài ban công
      function buildBalconyWallLight(parentG, x, y, z, rotY, partLabel, lightMeta) {
        var bg = new THREE.Group();
        bg.position.set(x, y, z);
        bg.rotation.y = rotY || 0;
        bg.userData.partName = partLabel;

        var lampMat = mats.warmLamp.clone();
        bg.add(h.createBox(0.26, 0.105, 0.022, 0, 0, 0.011, mats.screenDark, true)); // Đế nhôm đúc áp tường
        var cap = h.createBox(0.28, 0.016, 0.088, 0, 0.052, 0.042, mats.aluminum, true); // Mũ che mưa nghiêng
        cap.rotation.x = 0.20;
        bg.add(cap);
        bg.add(h.createBox(0.22, 0.072, 0.056, 0, -0.004, 0.042, lampMat, false)); // Chao đèn Polycarbonate tán quang
        bg.add(h.createBox(0.23, 0.007, 0.008, 0, 0.018, 0.072, mats.screenDark, false));
        bg.add(h.createBox(0.23, 0.007, 0.008, 0, -0.018, 0.072, mats.screenDark, false));

        var halo = createLightHalo(bg, 0, -0.01, 0.05, 0.13, 0.95, 1.65, -Math.PI / 3.3, 0);
        if (lightMeta) registerLightEntry(bg, lampMat, halo, lightMeta);
        parentG.add(bg);
        return bg;
      }

      // Khởi tạo cố định 19 PointLight thực tế cho toàn bộ 2 tầng & Ban công 3 khu (intensity=0 ban ngày, chỉ đổi intensity khi bật Buổi tối)
      addCircuitPointLight('T1_PK_H1', 'T1', 6.90, 2.72, 2.40, 0xfff0c4, 1.95, 7.2);
      addCircuitPointLight('T1_PK_H2', 'T1', 8.85, 2.72, 1.75, 0xfff0c4, 1.95, 7.4);
      addCircuitPointLight('T1_BEP_H1', 'T1', 2.35, 2.72, 2.85, 0xffeed0, 1.95, 6.8);
      addCircuitPointLight('T1_BEP_H1', 'T1', 2.46, 1.38, 3.76, 0xfff0c4, 1.25, 2.8);
      addCircuitPointLight('T1_BEP_H2', 'T1', 3.65, 2.65, 1.95, 0xffdfa8, 1.95, 7.2);
      addCircuitPointLight('T1_WC_H1', 'T1', 0.85, 2.85, 0.75, 0xe8f4ff, 1.45, 4.2);
      addCircuitPointLight('CH_STAIR_2WAY', 'T1', 5.27, 2.95, 0.65, 0xffe4b5, 1.55, 6.0);
      addCircuitPointLight('CH_STAIR_2WAY', 'T2', 5.27, F1_H + 2.45, 1.25, 0xffe4b5, 1.55, 5.8);
      addCircuitPointLight('CH_EV_H2', 'T1', 5.85, 1.55, 0.65, 0xdbeafe, 1.35, 5.0);
      addCircuitPointLight('CH_SANH_H2', 'T2', 5.15, F1_H + 2.45, 3.25, 0xfff0c4, 1.75, 6.2);
      addCircuitPointLight('P1_MAIN_H1', 'T2', 1.55, F1_H + 2.42, 1.30, 0xfff0c4, 1.75, 6.2);
      addCircuitPointLight('P1_MAIN_H2', 'T2', 2.25, F1_H + 2.42, 3.10, 0xfff0c4, 1.90, 6.5);
      addCircuitPointLight('P1_WC_H1', 'T2', 3.50, F1_H + 2.05, 1.15, 0xe8f4ff, 1.35, 3.8);
      addCircuitPointLight('P2_MAIN_H1', 'T2', 8.70, F1_H + 2.42, 1.20, 0xfff0c4, 1.75, 6.2);
      addCircuitPointLight('P2_MAIN_H2', 'T2', 8.40, F1_H + 2.42, 2.55, 0xfff0c4, 1.95, 6.6);
      addCircuitPointLight('P2_WC_H1', 'T2', 6.82, F1_H + 2.22, 1.15, 0xe8f4ff, 1.35, 3.8);
      addCircuitPointLight('P1_BC_H1', 'T2', 2.13, F1_H + 2.28, 4.78, 0xffdfa8, 1.85, 5.8);
      addCircuitPointLight('CH_BC_H1', 'T2', 5.27, F1_H + 2.32, 4.78, 0xfff0c4, 1.75, 4.8);
      addCircuitPointLight('P2_BC_H1', 'T2', 10.36, F1_H + 2.32, 2.67, 0xffdfa8, 1.85, 5.8);
      addCircuitPointLight('P2_BC_H2', 'T2', 7.36, F1_H + 2.28, 4.78, 0xffdfa8, 1.65, 4.6);
      // PointLight cho 4 nhóm đèn trang trí ngoại thất T1 & dải LED viền Ban công T2 (3000K vàng ấm)
      addCircuitPointLight('CH_EXT_FRONT_H1', 'T1', 8.58, 1.72, 4.06, 0xffcf75, 1.75, 5.6);
      addCircuitPointLight('CH_EXT_FRONT_H1', 'T1', 11.75, 1.72, 0.89, 0xffcf75, 1.75, 5.6);
      addCircuitPointLight('CH_EXT_ALLEY_H1', 'T1', 3.32, 2.05, 4.72, 0xffd27d, 1.65, 5.2);
      addCircuitPointLight('CH_EXT_LAND_H2', 'T1', 2.95, 0.35, 4.75, 0xffc966, 1.25, 4.0);
      addCircuitPointLight('CH_EXT_LAND_H2', 'T1', 8.85, 0.55, 3.85, 0xffc966, 1.35, 4.2);
      addCircuitPointLight('CH_EXT_LAND_H2', 'T1', 11.35, 0.55, 1.35, 0xffc966, 1.35, 4.2);
      addCircuitPointLight('CH_BC_STRIP_2WAY', 'T2', 2.60, F1_H - 0.12, 5.55, 0xffca62, 1.80, 6.8);
      addCircuitPointLight('CH_BC_STRIP_2WAY', 'T2', 8.45, F1_H - 0.12, 5.45, 0xffca62, 1.90, 7.0);
      addCircuitPointLight('CH_BC_STRIP_2WAY', 'T2', 10.55, F1_H - 0.12, 3.35, 0xffca62, 1.80, 6.8);

      var hvacT1Group = ctx.groups.hvacT1Group || elecT1Group;
      var hvacT2Group = ctx.groups.hvacT2Group || elecT2Group;

      // Hàm dựng BỘ ĐIỀU HÒA 2 CỤC (Dàn lạnh + Cục nóng + Ống đồng bảo ôn + Ống thoát nước ngưng — Xếp chung vào nhóm 🌬️ Thông gió & Điều hòa!)
      function buildSplitACUnit(inX, inY, inZ, inRotY, outX, outY, outZ, outRotY, pipePts, opts) {
        opts = opts || {};
        var targetG = opts.targetGroup || hvacT2Group;
        var inW = opts.inW || 0.78, inH = opts.inH || 0.24, inD = opts.inD || 0.19;
        var outW = opts.outW || 0.72, outH = opts.outH || 0.52, outD = opts.outD || 0.27;
        var bOffsets = opts.bracketOffsets || [-0.26, 0.26];
        var isLarge = !!opts.isLarge;

        var inG = new THREE.Group();
        inG.userData.partName = opts.inLabel || 'Dàn lạnh Điều hòa Inverter 9000 BTU (Nhóm 🌬️ Thông gió & Điều hòa)';
        inG.position.set(inX, inY, inZ);
        inG.rotation.y = inRotY || 0;
        inG.add(h.createBox(inW, inH, inD, 0, 0, 0, mats.cabinetWhite, true));
        if (isLarge) {
          // Cánh vẫy gió kép, khe cửa gió đen & màn hình LED nhiệt độ cho máy 18.000 BTU
          inG.add(h.createBox(inW - 0.06, 0.046, 0.020, 0, -inH * 0.5 + 0.032, inD * 0.5 - 0.004, mats.screenDark, false));
          var flap1 = h.createBox(inW - 0.05, 0.022, 0.012, 0, -inH * 0.5 + 0.020, inD * 0.5 + 0.010, mats.kDoorWhite, true);
          flap1.rotation.x = 0.52;
          inG.add(flap1);
          var flap2 = h.createBox(inW - 0.05, 0.014, 0.010, 0, -inH * 0.5 + 0.042, inD * 0.5 + 0.006, mats.steel, false);
          flap2.rotation.x = 0.35;
          inG.add(flap2);
          // Màn LED hiển thị nhiệt độ & đường viền crom thẩm mỹ mặt trước
          inG.add(h.createBox(inW - 0.04, 0.008, 0.008, 0, 0.045, inD * 0.5 + 0.002, mats.stainless, false));
          inG.add(h.createBox(0.088, 0.034, 0.008, inW * 0.30, 0.012, inD * 0.5 + 0.002, mats.screenDark, false));
          inG.add(h.createBox(0.048, 0.018, 0.010, inW * 0.30, 0.012, inD * 0.5 + 0.003, mats.waterSurfaceMat, false));
        } else {
          inG.add(h.createBox(0.74, 0.022, 0.025, 0, -0.10, 0.092, mats.steel, false));
          inG.add(h.createBox(0.05, 0.022, 0.012, 0.28, 0.03, 0.095, mats.waterSurfaceMat, false));
        }
        targetG.add(inG);

        var outG = new THREE.Group();
        outG.userData.partName = opts.outLabel || 'Cục nóng Điều hòa & Giá chữ L ngoài ban công (Nhóm 🌬️ Thông gió & Điều hòa · Bắt trên tường gạch đặc 0% che cửa sổ)';
        outG.position.set(outX, outY, outZ);
        outG.rotation.y = outRotY || 0;
        outG.add(h.createBox(outW, outH, outD, 0, 0, 0, mats.elecPanelMat, true));
        var fanR = isLarge ? 0.21 : 0.19;
        var fanX = isLarge ? -0.11 : -0.09;
        var fanGrille = h.createCyl(fanR, fanR, 0.022, 22, fanX, 0, outD * 0.5 + 0.003, mats.screenDark);
        fanGrille.rotation.x = Math.PI / 2;
        outG.add(fanGrille);
        var fanHub = h.createCyl(0.045, 0.045, 0.028, 12, fanX, 0, outD * 0.5 + 0.007, mats.stainless);
        fanHub.rotation.x = Math.PI / 2;
        outG.add(fanHub);
        if (isLarge) {
          // Vòng nan lưới bảo vệ quạt Ø420 mm & hộp che van đồng ống gas bên hông trái
          var ring = new THREE.Mesh(new THREE.TorusGeometry(fanR, 0.008, 8, 28), mats.steel);
          ring.position.set(fanX, 0, outD * 0.5 + 0.012);
          outG.add(ring);
          [0, Math.PI / 3, (2 * Math.PI) / 3].forEach(function (ang) {
            var spoke = h.createBox(fanR * 1.92, 0.008, 0.008, fanX, 0, outD * 0.5 + 0.014, mats.steel, false);
            spoke.rotation.z = ang;
            outG.add(spoke);
          });
          // Hộp che cụm van khóa gas ống đồng bên hông trái máy (phía gần lỗ xuyên tường)
          outG.add(h.createBox(0.055, 0.16, 0.12, -outW * 0.5 - 0.022, -outH * 0.24, -0.02, mats.trussSteel, true));
        }
        var zBack = -outD * 0.5 - 0.06; // Lưng máy hở tường 6 cm
        var zArmLen = outD + 0.08;
        var zArmMid = (zBack + outD * 0.5 + 0.02) * 0.5;
        bOffsets.forEach(function (bx) {
          outG.add(h.createBox(0.038, 0.038, zArmLen, bx, -outH * 0.5 - 0.02, zArmMid, mats.trussSteel, false));
          if (opts.bracketUp) {
            var upH = outH + 0.04;
            outG.add(h.createBox(0.038, upH, 0.028, bx, -outH * 0.5 - 0.039 + upH * 0.5, zBack + 0.014, mats.trussSteel, false));
          } else {
            outG.add(h.createBox(0.038, 0.30, 0.028, bx, -outH * 0.5 - 0.145, zBack + 0.014, mats.trussSteel, false));
          }
          if (isLarge) {
            // 4 đệm cao su giảm chấn giữa chân máy và tay giá chữ L
            outG.add(h.createBox(0.056, 0.016, 0.056, bx, -outH * 0.5 - 0.002, -outD * 0.32, mats.screenDark, false));
            outG.add(h.createBox(0.056, 0.016, 0.056, bx, -outH * 0.5 - 0.002, outD * 0.32, mats.screenDark, false));
          }
        });
        targetG.add(outG);

        if (pipePts && pipePts.length > 1) {
          var pipeWrap = new THREE.Group();
          if (opts.pipeLabel) pipeWrap.userData.partName = opts.pipeLabel;
          addWireRoute(pipeWrap, pipePts, isLarge ? 0.018 : 0.015, mats.braceRod);
          targetG.add(pipeWrap);
        }
        if (opts.drainPts && opts.drainPts.length > 1) {
          var drainWrap = new THREE.Group();
          drainWrap.userData.partName = opts.drainLabel || 'Ống thoát nước ngưng điều hòa uPVC Ø27 (Dốc i ≥ 2% đấu Tê Y 45° vào ống thoát mưa đứng — 0% nhỏ giọt ra ngõ)';
          addWireRoute(drainWrap, opts.drainPts, 0.011, mats.pipeWasteGreen);
          if (opts.drainTrayPts && opts.drainTrayPts.length > 1) {
            addWireRoute(drainWrap, opts.drainTrayPts, 0.009, mats.pipeWasteGreen);
          }
          if (opts.drainWyePt) {
            var wye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.pipeRainTeal);
            wye.position.set(opts.drainWyePt[0], opts.drainWyePt[1], opts.drainWyePt[2]);
            wye.userData.partName = opts.drainWyeLabel || 'Khớp Tê Y 45° đấu thoát nước ngưng ĐH Phòng khách';
            drainWrap.add(wye);
          }
          if (opts.drainWyePt2) {
            var wye2 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), mats.pipeRainTeal);
            wye2.position.set(opts.drainWyePt2[0], opts.drainWyePt2[1], opts.drainWyePt2[2]);
            wye2.userData.partName = opts.drainWyeLabel2 || 'Khớp Tê Y 45° Ø90/27 đấu thoát khay đáy cục nóng ĐH PK vào ống thoát mưa đứng #3 (7,96; 4,33)';
            drainWrap.add(wye2);
          }
          targetG.add(drainWrap);
        }
      }

      // ---------------------------------------------------------------------
      // A. TỦ ĐIỆN TỔNG ĐỨNG MSB-T1 (KHOANG HỐC CỘT C6–CB1 TRỤC A: x=7,56; y=1,46; z=4,14 · 460×740×115 mm · 3 HÀNG DIN · GỘP TRỌN DB-T1!)
      //    Nguồn vào từ Công tơ tổng nhà cung cấp (CT-EVN) -> Cáp trục 2×16mm² vào Cầu dao tổng M0.
      //    Công tơ riêng đặt tại từng phòng (CT-T1 chung trong MSB-T1 · CT-P1 trong DB-P1 · CT-P2 trong DB-P2).
      //    Điện chung = CT-EVN − (CT-T1 + CT-P1 + CT-P2).
      // ---------------------------------------------------------------------
      addWireRoute(elecNetT1Group, [[7.92, 2.95, 4.32], [7.68, 2.95, 4.16], [7.68, 1.83, 4.16]], 0.018, mats.pipeSoilRed);
      // Vỏ Tủ điện tổng đứng MSB-T1 (460×740×115 mm, rotY=Math.PI -> mặt kính z=4,0825 phẳng khít cột C6/CB1, lưng z=4,1975 sát tường 4,200)
      var msbGroup = new THREE.Group();
      msbGroup.userData.partName = 'Tủ điện tổng MSB-T1 (460×740×115 mm · H=+1.460 · Khoang C6–CB1 · M0: CD tổng 80A, F-SPD 32A, M1: SPD 40kA, M-P1/P2, CT-T1, T1-00..06 & CH-01..06 · Cánh mở 105°)';
      msbGroup.position.set(7.56, 1.46, 4.140);
      msbGroup.rotation.y = Math.PI;
      msbGroup.add(h.createBox(0.46, 0.74, 0.014, 0, 0, -0.0505, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.46, 0.016, 0.115, 0, 0.362, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.46, 0.016, 0.115, 0, -0.362, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.016, 0.74, 0.115, -0.222, 0, 0, mats.elecPanelMat, true));
      msbGroup.add(h.createBox(0.016, 0.74, 0.115, 0.222, 0, 0, mats.elecPanelMat, true));

      // Thanh ray DIN 3 hàng & 2 Cầu đồng Trung tính (N) / Tiếp địa (PE) dưới đáy tủ
      msbGroup.add(h.createBox(0.41, 0.026, 0.010, 0, 0.205, -0.024, mats.purlinGalv, false));
      msbGroup.add(h.createBox(0.41, 0.026, 0.010, 0, -0.015, -0.024, mats.purlinGalv, false));
      msbGroup.add(h.createBox(0.41, 0.026, 0.010, 0, -0.185, -0.024, mats.purlinGalv, false));
      msbGroup.add(h.createBox(0.16, 0.016, 0.016, -0.11, -0.305, -0.014, mats.pipeSupplyBlue, false)); // Thanh đồng N
      msbGroup.add(h.createBox(0.16, 0.016, 0.016, 0.11, -0.305, -0.014, mats.pipeWasteGreen, false));  // Thanh đồng PE

      // HÀNG 1 (y = +0.205): M0 (Cầu dao tổng MCCB 80A-2P), F-SPD (MCB 32A-2P), M1 (SPD 40kA), M-P1 (MCB 40A), M-P2 (MCB 40A) & Công tơ Wi-Fi CT-T1
      var m0G = new THREE.Group();
      m0G.userData.partName = 'M0 (CD-TỔNG): Cầu dao tổng / MCCB 80A-2P (hoặc 63A EVN) sau Công tơ tổng nhà cung cấp CT-EVN';
      m0G.position.set(-0.162, 0.205, 0.004);
      m0G.add(h.createBox(0.056, 0.128, 0.044, 0, 0, 0, mats.screenDark, true));
      m0G.add(h.createBox(0.034, 0.044, 0.020, 0, 0.010, 0.026, mats.pipeSoilRed, false));
      msbGroup.add(m0G);

      var fSpdG = new THREE.Group();
      fSpdG.userData.partName = 'F-SPD: MCB bảo vệ nhánh SPD 32A-2P (Icu 10kA · Cô lập an toàn khi SPD hết tuổi thọ, không làm sập điện tổng M0 · IEC 60364-5-534)';
      fSpdG.position.set(-0.108, 0.205, 0.004);
      fSpdG.add(h.createBox(0.040, 0.090, 0.040, 0, 0, 0, mats.kDoorWhite, true));
      fSpdG.add(h.createBox(0.024, 0.020, 0.016, 0, 0.004, 0.022, mats.pipeSoilRed, false));
      msbGroup.add(fSpdG);

      var m1G = new THREE.Group();
      m1G.userData.partName = 'M1: Chống sét lan truyền SPD Type 2 (1P+N, Imax 40kA 8/20µs, In 20kA, Uc 275VAC, Up ≤ 1,3kV · Đấu a+b ≤ 0,5m · Thả PE 1×16mm² xuống HKT-TĐ2 & Bãi #2 Tam giác PK)';
      m1G.position.set(-0.064, 0.205, 0.004);
      m1G.add(h.createBox(0.040, 0.094, 0.040, 0, 0, 0, mats.kDoorWhite, true));
      m1G.add(h.createBox(0.026, 0.024, 0.016, 0, 0.006, 0.022, mats.pipeHotOrange, false));
      m1G.add(h.createBox(0.012, 0.008, 0.010, 0, 0.032, 0.021, mats.pipeWasteGreen, false)); // Cửa sổ chỉ thị trạng thái Xanh (OK) / Đỏ (Thay)
      msbGroup.add(m1G);

      // Dây nhảy PE 1×16mm² Xanh-Vàng đi thẳng đứng bên trong tủ từ cực PE của M1 xuống Thanh đồng PE đáy tủ (a+b ≤ 0,50 m)
      var spdPeJumper = h.createCyl(0.0045, 0.0045, 0.46, 8, -0.064, -0.072, -0.008, mats.pipeWasteGreen);
      spdPeJumper.userData.partName = 'Dây đồng mềm thoát xung SPD (Cu/PVC 1×16mm² · Xanh–Vàng) từ cực PE của M1 xuống thẳng Thanh đồng PE đáy tủ MSB-T1';
      msbGroup.add(spdPeJumper);

      [
        { x: -0.018, leverMat: mats.pipeWasteGreen, label: 'M-P1: MCB 40A-2P — Cấp cáp trục 2×6,0+PE 4,0mm² lên Tủ & Công tơ Phòng 1 (DB-P1)' },
        { x: 0.028, leverMat: mats.elecPowerPurple, label: 'M-P2: MCB 40A-2P — Cấp cáp trục 2×6,0+PE 4,0mm² lên Tủ & Công tơ Phòng 2 (DB-P2)' }
      ].forEach(function (mp) {
        var mg = new THREE.Group();
        mg.userData.partName = mp.label;
        mg.position.set(mp.x, 0.205, 0.004);
        mg.add(h.createBox(0.042, 0.088, 0.040, 0, 0, 0, mats.kDoorWhite, true));
        mg.add(h.createBox(0.026, 0.020, 0.016, 0, 0.004, 0.022, mp.leverMat, false));
        msbGroup.add(mg);
      });

      var ctT1G = new THREE.Group();
      ctT1G.userData.partName = 'CT-T1 (Wi-Fi 63A): Công tơ điện tử riêng Khu Tầng 1 & Khu Bếp (Đặt chung trong MSB-T1 · Cấp thẳng ra Hàng 2 T1-00..06)';
      ctT1G.position.set(0.132, 0.205, 0.010);
      ctT1G.scale.set(0.84, 0.84, 0.80);
      ctT1G.add(h.createBox(0.12, 0.185, 0.064, 0, 0, 0, mats.elecPanelMat, true));
      ctT1G.add(h.createBox(0.088, 0.052, 0.012, 0, 0.034, 0.033, mats.waterSurfaceMat, false));
      ctT1G.add(h.createBox(0.014, 0.012, 0.014, -0.028, -0.016, 0.033, mats.pipeSoilRed, false));
      ctT1G.add(h.createBox(0.014, 0.012, 0.014, 0.028, -0.016, 0.033, mats.pipeWasteGreen, false));
      ctT1G.add(h.createCyl(0.0035, 0.0045, 0.040, 8, 0.042, 0.108, 0.015, mats.screenDark));
      ctT1G.add(h.createBox(0.096, 0.026, 0.014, 0, -0.056, 0.033, mats.elecConduitOrange, false));
      msbGroup.add(ctT1G);

      // HÀNG 2 (y = -0.015): 07 Aptomat Khu Tầng 1 & Khu Bếp (T1-00..T1-06 · Đã gộp trọn tủ phụ DB-T1 cũ vào MSB-T1!)
      [
        { label: 'T1-00: MCB Tổng 63A-2P — Cắt tổng Tầng 1 & Khu Bếp (Sau Công tơ CT-T1)', leverMat: mats.pipeSoilRed, isRcbo: false },
        { label: 'T1-01: MCB 40A-2P — Lộ Bếp #1 (AT-B1, AT-B2, OC-B01, B02, B03 · Dây Tím 2×6,0+PE4)', leverMat: mats.elecPowerPurple, isRcbo: false },
        { label: 'T1-02: RCBO 40A 30mA — Lộ Bếp #2 (05 Ổ 20A OC-B04..B08 + RO B09 · Dây Đỏ 2×6,0+PE4)', leverMat: mats.pipeSoilRed, isRcbo: true },
        { label: 'T1-03: RCBO 20A 30mA — Bình nóng lạnh WC1 (AT-NL-T1 -> OC-NL-T1)', leverMat: mats.pipeSoilRed, isRcbo: true },
        { label: 'T1-04: MCB 20A-2P — Điều hòa Phòng khách T1 18.000 BTU (AT-ĐH-T1)', leverMat: mats.pipeSupplyBlue, isRcbo: false },
        { label: 'T1-05: RCBO 20A 30mA — Ổ cắm PK, Để xe & Bàn ăn (OC-T1-01..05)', leverMat: mats.elecConduitOrange, isRcbo: true },
        { label: 'T1-06: MCB 10A-1P — Chiếu sáng T1 (Đ-T1-01..09) & Quạt hút QH-WC1', leverMat: mats.elecLightWireGold, isRcbo: false }
      ].forEach(function (t1s, idx) {
        var cg = new THREE.Group();
        cg.userData.partName = t1s.label;
        cg.position.set(-0.165 + idx * 0.055, -0.015, 0.004);
        cg.add(h.createBox(0.044, 0.084, 0.038, 0, 0, 0, (idx === 0) ? mats.ceramic : mats.kDoorWhite, true));
        cg.add(h.createBox(0.026, 0.018, 0.015, 0, 0.004, 0.022, t1s.leverMat, false));
        if (t1s.isRcbo) {
          cg.add(h.createBox(0.009, 0.009, 0.008, 0.010, 0.025, 0.020, mats.elecLightWireGold, false));
        }
        msbGroup.add(cg);
      });

      // HÀNG 3 (y = -0.185): 06 Aptomat nhánh Điện dùng chung (CH-01..CH-06 · Đấu sau Cầu dao tổng M0)
      var chSpecs = [
        { x: -0.155, leverMat: mats.pipeMainFeedCyan, isRcbo: true, label: 'CH-01: RCBO 25A Type A — Sạc xe máy điện gầm thang (OC-XE-01, OC-XE-02 · Dây 2×4,0+PE 2,5mm²)' },
        { x: -0.093, leverMat: mats.pipeSupplyBlue, isRcbo: true, label: 'CH-02: RCBO 20A — Máy giặt Sảnh T2 (OC-CH-01) & Ổ Ban công chung IP66 (OC-CH-02)' },
        { x: -0.031, leverMat: mats.pipeSoilRed, isRcbo: true, label: 'CH-03: RCBO 20A — Bơm đẩy bể ngầm 370W + Bơm tăng áp 200W + Phao ST-70AB' },
        { x: 0.031, leverMat: mats.pipeSupplyBlue, isRcbo: false, label: 'CH-04: MCB 16A — Cửa cuốn tự động 400kg + UPS + CT-CC' },
        { x: 0.093, leverMat: mats.elecLightWireGold, isRcbo: true, label: 'CH-05: RCBO 10A 30mA — Chiếu sáng chung, Viền LED Ban công & Trang trí Mặt tiền T1 (Đ-CH-01..09) + 3 ĐHN Wi-Fi' },
        { x: 0.155, leverMat: mats.elecPowerPurple, isRcbo: false, label: 'CH-06: MCB 10A — Tủ Đầu ghi Camera NVR PoE (6 Cam) & Router Wi-Fi góc Trục B–4 (Dây 2×1,5+PE 1,5mm² nối đất vỏ tủ)' }
      ];
      chSpecs.forEach(function (ch) {
        var cg = new THREE.Group();
        cg.userData.partName = ch.label;
        cg.position.set(ch.x, -0.185, 0.004);
        cg.add(h.createBox(0.044, 0.084, 0.038, 0, 0, 0, mats.kDoorWhite, true));
        cg.add(h.createBox(0.026, 0.018, 0.015, 0, 0.004, 0.022, ch.leverMat, false));
        if (ch.isRcbo) {
          cg.add(h.createBox(0.009, 0.009, 0.008, 0.010, 0.025, 0.020, mats.elecLightWireGold, false));
        }
        msbGroup.add(cg);
      });

      // Cánh trái & Cánh phải Tủ điện tổng đứng MSB-T1 mở 105° sang 2 bên
      var msbDoorL = new THREE.Group();
      msbDoorL.position.set(-0.220, 0, 0.060);
      msbDoorL.add(h.createBox(0.216, 0.71, 0.012, 0.108, 0, 0, mats.glass, true));
      msbDoorL.add(h.createBox(0.012, 0.08, 0.022, 0.198, 0, 0.011, mats.screenDark, false));
      var msbDoorR = new THREE.Group();
      msbDoorR.position.set(0.220, 0, 0.060);
      msbDoorR.add(h.createBox(0.216, 0.71, 0.012, -0.108, 0, 0, mats.glass, true));
      msbDoorR.add(h.createBox(0.012, 0.08, 0.022, -0.198, 0, 0.011, mats.screenDark, false));
      msbGroup.add(msbDoorL, msbDoorR);
      cabDoors.push({ pivot: msbDoorL, closedRotY: 0, openDeltaY: -Math.PI * 0.58, boxNode: msbGroup });
      cabDoors.push({ pivot: msbDoorR, closedRotY: 0, openDeltaY: Math.PI * 0.58, boxNode: msbGroup });
      elecT1Group.add(msbGroup);

      // Bộ phát Router Wi-Fi trung tâm 2 râu giữ nguyên tại góc Trục B–4 (cạnh Tủ Đầu ghi Camera NVR-PoE, ăn nguồn CH-06 + UPS)
      var wifiRouter = new THREE.Group();
      wifiRouter.userData.partName = 'Router Wi-Fi trung tâm (Lộ CH-06 + UPS · Góc Trục B–4) kết nối 3 Công tơ điện Wi-Fi (CT-T1/P1/P2) & 3 Đồng hồ nước Wi-Fi';
      wifiRouter.position.set(10.08, 1.48, 0.19);
      wifiRouter.add(h.createBox(0.16, 0.036, 0.11, 0, 0, 0, mats.kDoorWhite, true));
      wifiRouter.add(h.createCyl(0.004, 0.005, 0.13, 8, -0.055, 0.075, -0.035, mats.screenDark));
      wifiRouter.add(h.createCyl(0.004, 0.005, 0.13, 8, 0.055, 0.075, -0.035, mats.screenDark));
      wifiRouter.add(h.createBox(0.06, 0.008, 0.012, 0, 0, 0.056, mats.pipeWasteGreen, false));
      elecT1Group.add(wifiRouter);

      // ---------------------------------------------------------------------
      // B. LỘ ĐIỆN CHUNG CHỦ NHÀ + SẠC XE MÁY ĐIỆN GẦM CẦU THANG (CH-01) + PHAO ĐIỆN NỔI (TỪ ĐỈNH TỦ TỔNG MSB-T1 x=7,56; z=4,14)
      // ---------------------------------------------------------------------
      addWireRoute(elecNetT1Group, [[7.56, 1.83, 4.14], [7.56, 3.12, 4.14], [11.26, 3.12, 0.78], [11.26, 2.83, 0.78], [11.32, 2.83, 1.14]], 0.011, mats.pipeMainFeedCyan);
      // Tuyến nguồn CH-06 từ MSB-T1 đi trên trần thả sang cấp Tủ Đầu ghi Camera NVR-PoE & Router Wi-Fi tại góc Trục B–4
      addWireRoute(elecNetT1Group, [[7.60, 1.83, 4.14], [7.60, 3.12, 4.14], [10.58, 3.12, 0.18], [10.58, 1.62, 0.18]], 0.010, mats.elecPowerPurple);
      addWallSocketOrSwitch(elecT1Group, 10.98, 1.02, 0.22, 0, true, 'CT-CC: Hộp nút bấm LÊN/DỪNG/XUỐNG Cửa cuốn (Lộ CH-04 · H=+1.250)');
      // Tuyến dây riêng Lộ SẠC XE MÁY ĐIỆN GẦM CẦU THANG (CH-01: RCBO 25A Type A · Cáp 2×4,0+PE 2,5mm²) -> OC-XE-01 & OC-XE-02
      addWireRoute(elecNetT1Group, [
        [7.52, 1.83, 4.14], [7.52, 3.08, 4.14], [7.02, 3.08, 4.14], [7.02, 3.08, 0.18], [6.10, 3.08, 0.18], [6.10, 1.05, 0.18], [5.60, 1.05, 0.18]
      ], 0.014, mats.pipeMainFeedCyan);
      function buildEvChargerOutlet(x, y, z, partLabel) {
        var ev = new THREE.Group();
        ev.userData.partName = partLabel;
        ev.position.set(x, y, z);
        ev.add(h.createBox(0.145, 0.125, 0.014, 0, 0, 0.004, mats.screenDark, false));
        ev.add(h.createBox(0.136, 0.116, 0.036, 0, 0, 0.022, mats.elecPanelMat, true));
        ev.add(h.createBox(0.106, 0.068, 0.010, 0, -0.006, 0.040, mats.ceramic, true));
        ev.add(h.createBox(0.118, 0.014, 0.012, 0, 0.042, 0.040, mats.pipeMainFeedCyan, false));
        [-0.028, -0.012, 0.012, 0.028].forEach(function (hx) {
          ev.add(h.createBox(0.007, 0.014, 0.014, hx, -0.006, 0.043, mats.screenDark, false));
        });
        var hood = h.createBox(0.142, 0.118, 0.022, 0, 0.014, 0.052, mats.glass, true);
        hood.rotation.x = -0.32;
        ev.add(hood);
        archT1Group.add(ev);
      }
      buildEvChargerOutlet(5.60, 1.05, 0.225, 'OC-XE-01: Ổ cắm đôi 3 chấu IP44 Sạc xe máy điện #1 dưới gầm cầu thang (Lộ CH-01 · RCBO 25A Type A · Dây 2×4,0+PE 2,5mm²)');
      buildEvChargerOutlet(6.10, 1.05, 0.225, 'OC-XE-02: Ổ cắm đôi 3 chấu IP44 Sạc xe máy điện #2 dưới gầm cầu thang (Lộ CH-01 · RCBO 25A Type A · Dây 2×4,0+PE 2,5mm²)');
      // Cấp nguồn Máy bơm đẩy trong Hộp bơm dưới chân cầu thang Vế 1 (4.60, 0.26, 1.38) từ MSB-T1
      addWireRoute(elecNetT1Group, [[7.48, 1.83, 4.14], [7.48, 3.10, 4.14], [4.10, 3.10, 4.14], [4.10, 3.10, 0.18], [4.10, -0.18, 0.24], [4.60, -0.18, 1.38], [4.60, 0.26, 1.38]], 0.012, mats.pipeMainFeedCyan);
      // CẤP NGUỒN ĐIỆN TRỰC TIẾP TỪ NGUỒN TỔNG CHUNG (CT-CHUNG) CHO CẢ 3 ĐỒNG HỒ NƯỚC ĐIỆN TỬ WI-FI (ĐHN-T1, ĐHN-P1 & ĐHN-P2 — TUYỆT ĐỐI KHÔNG LẤY ĐIỆN TỪ CÁC PHÒNG THUÊ!):
      addWireRoute(elecNetT1Group, [
        [4.10, 3.38, 0.18], [3.79, 3.38, 0.18], [3.79, 1.24, 0.19]
      ], 0.010, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesT1Group, [
        [4.10, 3.38, 0.20], [4.106, F1_H - 0.08, 0.20]
      ], 0.010, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesT2Group, [
        [4.106, F1_H - 0.08, 0.20], [4.24, F1_H + 2.86, 0.20], [4.24, F1_H + 2.86, 1.56], [4.25, F1_H + 1.58, 1.56]
      ], 0.010, mats.pipeMainFeedCyan);
      // Trục đứng Điện Chung cấp Bơm tăng áp phía trước Bồn ngang 1500L + Dây điều khiển Phao điện nổi Radar trên đỉnh Bồn ngang 1500L về Hộp bơm bể ngầm!
      addWireRoute(elecRoutesT1Group, [
        [4.10, 3.38, 0.18], [4.10, 3.38, 0.20], [4.10, F1_H - 0.08, 0.20]
      ], 0.012, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesT2Group, [
        [4.10, F1_H - 0.08, 0.20], [4.10, F1_H + 2.52, 0.20],
        [4.20, F1_H + 2.52, 0.20], [4.20, F1_H + 2.52, 1.84], [3.98, F1_H + 2.52, 1.84]
      ], 0.012, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesT1Group, [
        [4.60, 0.26, 1.38], [4.60, -0.16, 1.38], [4.06, -0.16, 0.22],
        [4.06, F1_H - 0.08, 0.22]
      ], 0.009, mats.pipeHotOrange);
      addWireRoute(elecRoutesT2Group, [
        [4.06, F1_H - 0.08, 0.22], [4.06, F1_H + 3.60, 0.22]
      ], 0.009, mats.pipeHotOrange);
      var elecFloat1500Group = new THREE.Group();
      addWireRoute(elecFloat1500Group, [
        [4.06, F1_H + 3.60, 0.22], [4.06, F1_H + 3.76, 0.22], [4.06, F1_H + 3.76, 1.38], [3.60, F1_H + 3.76, 1.38]
      ], 0.009, mats.pipeHotOrange);
      var elecFloat1200Group = new THREE.Group();
      elecFloat1200Group.visible = false;
      addWireRoute(elecFloat1200Group, [
        [4.06, F1_H + 3.60, 0.22], [4.06, F1_H + 3.60, 1.32], [3.52, F1_H + 3.60, 1.32]
      ], 0.009, mats.pipeHotOrange);
      elecRoutesT2Group.add(elecFloat1500Group, elecFloat1200Group);
      ctx.refs.tankOptions = ctx.refs.tankOptions || {};
      ctx.refs.tankOptions.elecFloat1500Group = elecFloat1500Group;
      ctx.refs.tankOptions.elecFloat1200Group = elecFloat1200Group;

      // ---------------------------------------------------------------------
      // C. HỆ THỐNG ĐIỆN TẦNG 1 & KHU BẾP (ĐÃ GỘP TRỌN TỦ NHÁNH DB-T1 VÀO HÀNG 2 TỦ ĐIỆN TỔNG MSB-T1 TẠI KHOANG C6–CB1)
      // ---------------------------------------------------------------------
      // C1) 2 LỘ ĐIỆN CÔNG SUẤT LỚN KHU BẾP ĐỘC LẬP (xuất phát thẳng từ Hàng 2 MSB-T1 dọc tường Trục A ở trần thả y=3,12/3,06m về Khu Bếp!):
      addWireRoute(elecNetT1Group, [
        [7.44, 1.83, 4.14], [7.44, 3.12, 4.14], [0.20, 3.12, 4.06], [0.20, 3.12, 0.18], [0.92, 3.12, 0.18], [0.92, 2.25, 0.22]
      ], 0.012, mats.elecPowerPurple);
      // - Lộ Bếp Chính #1 (MCB 40A - Cáp 2×6.0mm² ống Tím): Bếp từ đôi âm bàn, Cột Lò nướng/VS, Tủ lạnh SBS & Hút mùi
      addWireRoute(elecNetT1Group, [
        [7.46, 1.83, 4.14], [7.46, 3.12, 4.14], [2.84, 3.12, 4.06], [2.84, 1.06, 4.06]
      ], 0.015, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[2.84, 3.12, 4.06], [0.20, 3.12, 4.06]], 0.015, mats.elecPowerPurple);
      // - Lộ Bếp Tăng Cường #2 (RCBO 40A - Cáp 2×6.0mm² ống Đỏ chạy song song): Cấp riêng 5 Cụm Ổ cắm đôi chịu tải cao 20A cắm thêm 3–4 Bếp từ đơn khi đông khách!
      addWireRoute(elecNetT1Group, [
        [7.42, 1.83, 4.14], [7.42, 3.06, 4.14], [3.02, 3.06, 4.04], [3.02, 1.06, 4.04]
      ], 0.015, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[3.02, 3.06, 4.04], [0.24, 3.06, 4.04], [0.24, 3.06, 0.18], [3.18, 3.06, 0.18], [3.18, 0.96, 0.18]], 0.015, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 1.98], [0.20, 0.65, 1.98]], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 2.73], [0.20, 1.18, 2.73]], 0.012, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.20, 3.34, 3.16], [0.20, 1.06, 3.16]], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT1Group, [[0.24, 3.26, 3.38], [0.24, 1.04, 3.38]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[0.64, 3.26, 4.04], [0.64, 1.06, 4.04]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[2.02, 3.26, 4.04], [2.02, 1.06, 4.04]], 0.012, mats.pipeSoilRed);
      addWireRoute(elecNetT1Group, [[2.72, 3.34, 4.06], [2.72, 1.95, 4.06]], 0.011, mats.elecPowerPurple);
      addWallSocketOrSwitch(elecT1Group, 0.20, 0.65, 1.98, Math.PI / 2, false, 'OC-B01: Ổ cắm sau Tủ lạnh Side-by-Side (Lộ T1-01 · 2×6,0mm²)');
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.18, 2.73, Math.PI / 2, false, 'OC-B02: Ổ cắm Lò nướng & Vi sóng âm tủ (Qua AT-B2 · Lộ T1-01)');
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.06, 3.16, Math.PI / 2, true, 'AT-B2: Aptomat 25A-2P đóng/cắt Lò nướng & Vi sóng (Lộ T1-01)');
      addWallSocketOrSwitch(elecT1Group, 0.20, 1.04, 3.38, Math.PI / 2, false, 'OC-B04: Ổ cắm đôi 20A Bếp từ phụ #1 — Bàn góc chữ L (Lộ T1-02 · RCBO 40A)');
      addWallSocketOrSwitch(elecT1Group, 0.64, 1.06, 4.07, Math.PI, false, 'OC-B05: Ổ cắm đôi 20A Bếp từ phụ #2 — Trái Chậu rửa (Lộ T1-02 · RCBO 40A)');
      addWallSocketOrSwitch(elecT1Group, 2.02, 1.06, 4.07, Math.PI, false, 'OC-B06: Ổ cắm đôi 20A Bếp từ phụ #3 — Giữa Chậu & Bếp (Lộ T1-02 · RCBO 40A)');
      addWallSocketOrSwitch(elecT1Group, 2.84, 1.06, 4.07, Math.PI, true, 'AT-B1: Aptomat 40A-2P đóng/cắt Bếp từ đôi âm bàn (Lộ T1-01)');
      addWallSocketOrSwitch(elecT1Group, 3.02, 1.06, 4.07, Math.PI, false, 'OC-B07: Ổ cắm đôi 20A Bếp từ phụ #4 — Đầu phải bàn đá (Lộ T1-02 · RCBO 40A)');
      addWallSocketOrSwitch(elecT1Group, 2.72, 1.95, 4.07, Math.PI, false, 'OC-B03: Ổ cắm Máy hút mùi chữ T Inox (Lộ T1-01)');
      buildInteractiveTwoGangSwitch(archT1Group, 1.65, 1.08, 1.26, Math.PI / 2, mats.elecLightWireGold, {
        code: 'CT-T1-03',
        shortName: 'Ngoài WC T1',
        title: 'Công tắc 2 hạt WC Tầng 1',
        floor: 'T1',
        posDesc: 'Ngoài cửa WC T1 (1,65; 1,26; H1.080)',
        breaker: 'T1-06 (MCB 10A)',
        meter: 'CT-T1 (Tầng 1)',
        isTwoWay: false,
        partName: 'CT-T1-03: Công tắc 2 hạt WC1 (Hạt 1: Đ-T1-09 · Hạt 2: Quạt hút QH-WC1 · Lộ T1-06)',
        gangs: [
          { gang: 1, circuitId: 'T1_WC_H1', label: 'Đèn WC T1', targetCodes: ['Đ-T1-09'], desc: 'Đ-T1-09 (LED ốp trần 12W IP44 + LED gương Lavabo)' },
          { gang: 2, circuitId: 'T1_WC_H2', label: 'Quạt hút WC1', targetCodes: ['QH-WC1'], desc: 'QH-WC1 (Quạt hút mùi đồng trục Ø110)' }
        ]
      });

      // C2) ĐƯỜNG ĐIỆN & Ổ CẮM ĐA CÔNG NĂNG TẦNG 1 + ĐẦU CHỜ ĐIỀU HÒA PK (từ MSB-T1):
      addWireRoute(elecNetT1Group, [
        [7.56, 1.83, 4.14], [7.56, 3.10, 4.14], [7.56, 3.10, 0.10], [2.46, 3.10, 0.10], [2.46, 0.86, 0.10], [3.18, 0.96, 0.10], [7.44, 0.96, 0.10], [7.44, 1.04, 0.10], [7.44, 0.65, 0.10], [9.55, 0.65, 0.10]
      ], 0.012, mats.elecConduitOrange);
      addWireRoute(elecNetT1Group, [
        [7.56, 1.09, 4.14], [7.56, 0.65, 4.20], [5.18, 0.65, 4.22]
      ], 0.011, mats.elecConduitOrange);
      addWallSocketOrSwitch(elecT1Group, 2.46, 0.86, 0.225, 0, false, 'OC-T1-01: Ổ cắm đôi Bàn ăn / Quầy Cafe (Lộ T1-05 · RCBO 20A)');
      addWallSocketOrSwitch(elecT1Group, 3.18, 0.96, 0.225, 0, false, 'OC-B08: Ổ cắm đôi 20A Bếp từ phụ #5 — Bàn soạn tiệc Trục B (Lộ T1-02 · RCBO 40A)');
      addWallSocketOrSwitch(elecT1Group, 7.44, 1.04, 0.122, 0, false, 'OC-T1-04: Ổ cắm đôi âm tường sau lưng Tivi treo Cột C5 & Đầu thu (Trục B x=7,44m, H=+1,04m · Cách cột C5 15cm không đục cột · Lộ T1-05 · RCBO 20A)');
      addWallSocketOrSwitch(elecT1Group, 9.55, 0.65, 0.225, 0, false, 'OC-T1-05: Ổ cắm đôi Khu để xe / Máy in (Lộ T1-05 · RCBO 20A)');
      addWallSocketOrSwitch(elecT1Group, 5.18, 0.65, 4.085, Math.PI, false, 'OC-T1-02: Ổ cắm đôi Mép trái Sofa Phòng khách (Lộ T1-05 · RCBO 20A)');
      addWallSocketOrSwitch(elecT1Group, 7.56, 0.65, 4.188, Math.PI, false, 'OC-T1-03: Ổ cắm đôi Dưới Tủ tổng MSB-T1 khoang C6–CB1 (Lộ T1-05 · RCBO 20A)');
      // ĐIỀU HÒA PHÒNG KHÁCH T1 18.000 BTU INVERTER (Giàn lạnh tường hậu Trục B x=9,05m · Cục nóng ngoài mặt tiền 8m dưới gầm BC T2 · AT-ĐH-T1 lộ T1-04)
      addWallSocketOrSwitch(elecT1Group, 8.45, 2.58, 0.122, 0, true, 'AT-ĐH-T1: Đầu chờ Điều hòa Phòng khách T1 18.000 BTU (Cạnh trái giàn lạnh tường Trục B · Lộ T1-04 · MCB 20A)');
      addWireRoute(elecNetT1Group, [
        [7.56, 1.83, 4.14], [7.56, 3.10, 4.14], [8.45, 3.10, 0.24], [8.45, 2.58, 0.14]
      ], 0.011, mats.pipeSupplyBlue);
      addWireRoute(elecNetT1Group, [[8.45, 2.58, 0.14], [8.65, 2.58, 0.14]], 0.010, mats.pipeSupplyBlue);
      buildSplitACUnit(
        9.05, 2.65, 0.22, 0,
        7.13, 2.68, 4.525, 0,
        [
          [8.65, 2.60, 0.14], [8.65, 3.10, 0.14], [8.65, 3.10, 0.26],
          [6.68, 3.10, 0.26], [6.68, 3.10, 4.06], [6.68, 2.95, 4.18],
          [6.68, 2.93, 4.345], [6.68, 2.54, 4.345], [6.68, 2.54, 4.48], [6.71, 2.54, 4.48]
        ],
        {
          targetGroup: hvacT1Group,
          isLarge: true,
          inW: 0.96, inH: 0.29, inD: 0.215,
          outW: 0.84, outH: 0.58, outD: 0.31,
          bracketOffsets: [-0.29, 0.29],
          inLabel: 'ĐH-PK-T1: Dàn lạnh Điều hòa Inverter 18.000 BTU Phòng khách (960×290×215 mm · Tường hậu Trục B x=9,05m · Lệch phải cách TV treo Cột C5 (x=7,18m) tới 85cm chống nhỏ nước · Hở trần 20,5cm · Lộ T1-04)',
          outLabel: 'CN-ĐH-T1: Cục nóng Điều hòa 18.000 BTU mặt tiền 8m (840×580×310 mm · Dưới BC T2 · Giá chữ L bắt tường gạch x=6,84 & 7,42 né cột C6 · Đáy giá cao +2,80m / Đáy máy +2,84m so ngõ · Hở dầm CX-3 27,5cm)',
          pipeLabel: 'Cặp ống đồng bảo ôn ĐH Phòng khách 18.000 BTU (~7,2m giấu kín trên trần thả +3,10m từ Trục B x=8,65 băng ra mặt tiền 8m x=6,68)',
          drainPts: [
            [8.61, 2.51, 0.14], [8.61, 2.49, 0.09], [8.61, -0.26, 0.09],
            [8.50, -0.28, 0.36], [6.46, -0.34, 0.36], [6.46, -0.40, 0.36],
            [6.40, -0.40, 0.36], [6.40, -0.35, 0.36], [6.36, -0.36, 0.36]
          ],
          drainTrayPts: [[7.13, 2.38, 4.48], [7.13, 2.33, 4.33], [7.96, 2.30, 4.33]],
          drainWyePt: [6.36, -0.36, 0.36],
          drainWyeLabel: 'Khớp Tê Y 45° + Bẫy nước chữ U ngăn mùi đấu thoát nước ngưng giàn lạnh ĐH PK vào trục nước xám HKT2 (6,36; -0,36; 0,36)',
          drainWyePt2: [7.96, 2.30, 4.33],
          drainWyeLabel2: 'Khớp Tê Y 45° Ø90/27 đấu thoát khay đáy cục nóng ĐH PK vào ống thoát mưa đứng #3 (7,96; 2,30; 4,33)',
          drainLabel: 'Ống thoát nước ngưng uPVC Ø27 ĐH PK T1 (Tự chảy âm tường Trục B xuống nền dốc i≈2,8% + bẫy U ngăn mùi về HKT2 · Nhánh đáy cục nóng vào ống mưa #3)'
        }
      );

      // Hệ đèn LED Panel 600×600 âm trần thả (+3,00 m) & Tuyến dây chiếu sáng trong hộp trần Tầng 1 (y = 3,28 m)
      buildInteractiveTwoGangSwitch(archT1Group, 8.22, 1.08, 3.85, -Math.PI * 0.75, mats.elecLightWireGold, {
        code: 'CT-T1-01',
        shortName: 'Phòng khách T1',
        title: 'Công tắc 2 hạt Phòng khách & Để xe',
        floor: 'T1',
        posDesc: 'Cạnh cửa chính T1 (8,22; 3,85; H1.080)',
        breaker: 'T1-06 (MCB 10A)',
        meter: 'CT-T1 (Tầng 1)',
        isTwoWay: false,
        partName: 'CT-T1-01: Công tắc 2 hạt Phòng khách (H1: Đ-T1-05, Đ-T1-06 · H2: Đ-T1-07, Đ-T1-08 · Lộ T1-06)',
        gangs: [
          { gang: 1, circuitId: 'T1_PK_H1', label: 'PK trong & Sofa', targetCodes: ['Đ-T1-05', 'Đ-T1-06'], desc: 'Đ-T1-05 (PK giữa), Đ-T1-06 (Khu Sofa)' },
          { gang: 2, circuitId: 'T1_PK_H2', label: 'Cửa chính & Để xe', targetCodes: ['Đ-T1-07', 'Đ-T1-08'], desc: 'Đ-T1-07 (Cửa chính), Đ-T1-08 (Khu để xe)' }
        ]
      });
      buildInteractiveTwoGangSwitch(archT1Group, 3.12, 1.28, 4.07, Math.PI, mats.elecLightWireGold, {
        code: 'CT-T1-02',
        shortName: 'Bếp & Bàn ăn T1',
        title: 'Công tắc 2 hạt Khu Bếp & Bàn ăn',
        floor: 'T1',
        posDesc: 'Cạnh cửa ngách T1 (3,12; 4,07; H1.280)',
        breaker: 'T1-06 (MCB 10A)',
        meter: 'CT-T1 (Tầng 1)',
        isTwoWay: false,
        partName: 'CT-T1-02: Công tắc 2 hạt Khu Bếp & Bàn ăn (H1: Đ-T1-01, Đ-T1-02 · H2: Đ-T1-03, Đ-T1-04 · Lộ T1-06)',
        gangs: [
          { gang: 1, circuitId: 'T1_BEP_H1', label: 'Khu nấu Bếp', targetCodes: ['Đ-T1-01', 'Đ-T1-02'], desc: 'Đ-T1-01 (Góc chậu), Đ-T1-02 (Cạnh lò) + LED đáy tủ bếp & gầm hút mùi' },
          { gang: 2, circuitId: 'T1_BEP_H2', label: 'Bàn ăn & Lối đi', targetCodes: ['Đ-T1-03', 'Đ-T1-04'], desc: 'Đ-T1-03 (Khu Bàn ăn), Đ-T1-04 (Lối đi thang)' }
        ]
      });
      addWireRoute(elecNetT1Group, [
        [7.56, 1.83, 4.14], [7.56, 3.12, 4.14], [7.56, 3.12, 2.20], [3.16, 3.12, 2.20], [8.40, 3.12, 2.20]
      ], 0.010, mats.elecLightWireGold);
      addWireRoute(elecNetT1Group, [[1.85, 3.28, 1.35], [1.85, 3.28, 3.35], [3.16, 3.28, 2.20]], 0.010, mats.elecLightWireGold);
      [
        [1.50, 2.70, 'Đ-T1-01: LED Panel 600×600 Bếp góc chậu (CT-T1-02 Hạt 1 · Lộ T1-06)', 'Đ-T1-01', 'Bếp góc chậu', 'T1_BEP_H1', ['CT-T1-02'], 'Hạt 1'],
        [3.30, 2.70, 'Đ-T1-02: LED Panel 600×600 Bếp cạnh lò (CT-T1-02 Hạt 1 · Lộ T1-06)', 'Đ-T1-02', 'Bếp cạnh lò', 'T1_BEP_H1', ['CT-T1-02'], 'Hạt 1'],
        [2.70, 0.90, 'Đ-T1-03: LED Panel 600×600 Khu Bàn ăn (CT-T1-02 Hạt 2 · Lộ T1-06)', 'Đ-T1-03', 'Khu Bàn ăn', 'T1_BEP_H2', ['CT-T1-02'], 'Hạt 2'],
        [5.10, 3.30, 'Đ-T1-04: LED Panel 600×600 Lối đi thang T1 (CT-T1-02 Hạt 2 · Lộ T1-06)', 'Đ-T1-04', 'Lối đi thang', 'T1_BEP_H2', ['CT-T1-02'], 'Hạt 2'],
        [6.90, 1.50, 'Đ-T1-05: LED Panel 600×600 PK giữa trái (CT-T1-01 Hạt 1 · Lộ T1-06)', 'Đ-T1-05', 'PK giữa trái', 'T1_PK_H1', ['CT-T1-01'], 'Hạt 1'],
        [6.90, 3.30, 'Đ-T1-06: LED Panel 600×600 PK khu Sofa (CT-T1-01 Hạt 1 · Lộ T1-06)', 'Đ-T1-06', 'PK khu Sofa', 'T1_PK_H1', ['CT-T1-01'], 'Hạt 1'],
        [8.10, 2.70, 'Đ-T1-07: LED Panel 600×600 PK cửa chính (CT-T1-01 Hạt 2 · Lộ T1-06)', 'Đ-T1-07', 'PK cửa chính', 'T1_PK_H2', ['CT-T1-01'], 'Hạt 2'],
        [9.30, 0.90, 'Đ-T1-08: LED Panel 600×600 Khu để xe trước (CT-T1-01 Hạt 2 · Lộ T1-06)', 'Đ-T1-08', 'Khu để xe', 'T1_PK_H2', ['CT-T1-01'], 'Hạt 2']
      ].forEach(function (pt) {
        addCeilingLedLight(elecT1Group, pt[0], CEIL_T1_H - 0.005, pt[1], true, pt[2], {
          code: pt[3], title: pt[4], type: 'LED Panel 600×600 (40W)', floor: 'T1',
          circuitId: pt[5], switchCodes: pt[6], gangLabel: pt[7], breaker: 'T1-06 (CT-T1)'
        });
      });
      // Đèn LED ốp trần bê tông WC Tầng 1 (không lắp trần giả trong WC T1)
      addCeilingLedLight(elecT1Group, 0.85, F1_H - 0.18, 0.72, false, 'Đ-T1-09: Đèn LED ốp trần 12W IP44 WC T1 (CT-T1-03 Hạt 1 · Lộ T1-06)', {
        code: 'Đ-T1-09', title: 'Đèn WC T1', type: 'LED Ốp trần 12W IP44', floor: 'T1',
        circuitId: 'T1_WC_H1', switchCodes: ['CT-T1-03'], gangLabel: 'Hạt 1', breaker: 'T1-06 (CT-T1)'
      });

      // ---------------------------------------------------------------------
      // D. HỆ THỐNG ĐIỆN TẦNG 2: 2 ĐƯỜNG CÁP TRỤC ĐỘC LẬP TỪ MSB-T1 (M-P1 & M-P2) LÊN TỦ & CÔNG TƠ RIÊNG TỪNG PHÒNG (DB-P1/CT-P1 & DB-P2/CT-P2)
      // ---------------------------------------------------------------------
      var yWireT2 = 2.76;
      addWireRoute(elecRoutesT1Group, [
        [7.60, 1.83, 4.14], [7.60, 3.12, 4.14], [4.16, 3.12, 3.54], [4.16, F1_H - 0.08, 3.54]
      ], 0.013, mats.pipeWasteGreen);
      addWireRoute(elecRoutesT2Group, [
        [4.16, F1_H - 0.08, 3.54], [4.11, F1_H + 1.42, 3.54]
      ], 0.013, mats.pipeWasteGreen);
      addWireRoute(elecRoutesT1Group, [
        [7.64, 1.83, 4.14], [7.64, 3.12, 4.14], [6.36, 3.12, 2.10], [6.36, F1_H - 0.08, 2.10]
      ], 0.013, mats.elecPowerPurple);
      addWireRoute(elecRoutesT2Group, [
        [6.36, F1_H - 0.08, 2.10], [6.42, F1_H + 1.48, 2.10]
      ], 0.013, mats.elecPowerPurple);

      // D1) PHÒNG 1 TẦNG 2 (Tủ DB-P1 2 hàng 280×380 tích hợp Công tơ Wi-Fi CT-P1 & P1-00..P1-04 tại x=4.11, z=3.54)
      buildRoomMeterBreakerBox(
        elecT2Group, 4.11, 1.42, 3.54, -Math.PI / 2, 0.28,
        'Tủ điện Phòng 1 T2 (DB-P1 · 280×380 mm · Tích hợp Công tơ Wi-Fi CT-P1 63A & P1-00..P1-04 · Cánh mở 105°)',
        { label: 'CT-P1 (Wi-Fi 63A): Công tơ điện tử riêng Phòng 1 Tầng 2 (Từ M-P1 tủ MSB-T1)', accentMat: mats.pipeWasteGreen },
        { label: 'P1-00: MCB Tổng 40A-2P — Cắt tổng Phòng 1 T2 (Sau CT-P1)', leverMat: mats.pipeSoilRed },
        [
          { label: 'P1-01: RCBO 20A 30mA — Bình nóng lạnh WC P1 (AT-NL-P1 -> OC-NL-P1)', leverMat: mats.pipeSoilRed, isRcbo: true },
          { label: 'P1-02: MCB 20A-2P — Điều hòa Phòng 1 (AT-ĐH-P1)', leverMat: mats.pipeSupplyBlue, isRcbo: false },
          { label: 'P1-03: RCBO 20A 30mA — Ổ cắm P1 & Ban công IP66 (OC-P1-01..06, OC-BC-01)', leverMat: mats.elecConduitOrange, isRcbo: true },
          { label: 'P1-04: MCB 10A-1P — Chiếu sáng P1 + Đèn Ban công P1 (Đ-P1-01..05) & Quạt hút QH-P1', leverMat: mats.elecLightWireGold, isRcbo: false }
        ]
      );
      buildInteractiveTwoGangSwitch(archT2Group, 4.11, 1.02, 3.54, -Math.PI / 2, mats.pipeWasteGreen, {
        code: 'CT-P1-01',
        shortName: 'Phòng 1 T2',
        title: 'Công tắc 2 hạt Phòng 1 Tầng 2',
        floor: 'T2',
        posDesc: 'Dưới tủ DB-P1 (4,11; 3,54; H1.020)',
        breaker: 'P1-04 (MCB 10A)',
        meter: 'CT-P1 (Phòng 1)',
        isTwoWay: false,
        partName: 'CT-P1-01: Công tắc 2 hạt Phòng 1 (H1: Đ-P1-01 · H2: Đ-P1-02, Đ-P1-03 · Lộ P1-04)',
        gangs: [
          { gang: 1, circuitId: 'P1_MAIN_H1', label: 'Khu Giường P1', targetCodes: ['Đ-P1-01'], desc: 'Đ-P1-01 (P1 khu Giường)' },
          { gang: 2, circuitId: 'P1_MAIN_H2', label: 'Bếp mini & Bàn LV', targetCodes: ['Đ-P1-02', 'Đ-P1-03'], desc: 'Đ-P1-02 (Bếp mini), Đ-P1-03 (Bàn làm việc)' }
        ]
      });
      buildInteractiveTwoGangSwitch(archT2Group, 4.04, 1.02, 2.125, 0, mats.pipeWasteGreen, {
        code: 'CT-P1-02',
        shortName: 'Ngoài WC P1',
        title: 'Công tắc 2 hạt WC Phòng 1 T2',
        floor: 'T2',
        posDesc: 'Ngoài cửa WC P1 (4,04; 2,125; H1.020)',
        breaker: 'P1-04 (MCB 10A)',
        meter: 'CT-P1 (Phòng 1)',
        isTwoWay: false,
        partName: 'CT-P1-02: Công tắc 2 hạt WC P1 (H1: Đ-P1-04 · H2: Quạt hút QH-P1 · Lộ P1-04)',
        gangs: [
          { gang: 1, circuitId: 'P1_WC_H1', label: 'Đèn WC P1', targetCodes: ['Đ-P1-04'], desc: 'Đ-P1-04 (LED ốp trần 12W IP44 + LED gương Lavabo)' },
          { gang: 2, circuitId: 'P1_WC_H2', label: 'Quạt hút WC P1', targetCodes: ['QH-P1'], desc: 'QH-P1 (Quạt hút mùi đồng trục Ø110)' }
        ]
      });
      addWireRoute(elecNetT2Group, [
        [4.11, yWireT2, 2.22], [2.10, yWireT2, 2.22], [2.10, yWireT2, 1.20], [2.10, yWireT2, 3.30], [3.515, yWireT2, 1.10]
      ], 0.010, mats.elecLightWireGold);
      [
        [1.50, 1.20, 'Đ-P1-01: LED Panel 600×600 P1 khu Giường (CT-P1-01 Hạt 1 · Lộ P1-04)', 'Đ-P1-01', 'P1 khu Giường', 'P1_MAIN_H1', ['CT-P1-01'], 'Hạt 1'],
        [1.50, 3.10, 'Đ-P1-02: LED Panel 600×600 P1 khu Bếp mini (CT-P1-01 Hạt 2 · Lộ P1-04)', 'Đ-P1-02', 'P1 Bếp mini', 'P1_MAIN_H2', ['CT-P1-01'], 'Hạt 2'],
        [2.95, 3.10, 'Đ-P1-03: LED Panel 600×600 P1 khu Bàn LV (CT-P1-01 Hạt 2 · Lộ P1-04)', 'Đ-P1-03', 'P1 Bàn LV', 'P1_MAIN_H2', ['CT-P1-01'], 'Hạt 2']
      ].forEach(function (lp) {
        addCeilingLedLight(elecT2Group, lp[0], 2.695, lp[1], true, lp[2], {
          code: lp[3], title: lp[4], type: 'LED Panel 600×600 (40W)', floor: 'T2',
          circuitId: lp[5], switchCodes: lp[6], gangLabel: lp[7], breaker: 'P1-04 (CT-P1)'
        });
      });
      addCeilingLedLight(elecT2Group, 3.515, WC1_H - 0.02, 1.10, false, 'Đ-P1-04: Đèn LED ốp trần 12W IP44 WC P1 (CT-P1-02 Hạt 1 · Lộ P1-04)', {
        code: 'Đ-P1-04', title: 'Đèn WC P1', type: 'LED Ốp trần 12W IP44', floor: 'T2',
        circuitId: 'P1_WC_H1', switchCodes: ['CT-P1-02'], gangLabel: 'Hạt 1', breaker: 'P1-04 (CT-P1)'
      });
      addWireRoute(elecNetT2Group, [
        [4.18, 1.34, 3.54], [4.18, 0.72, 3.54], [4.18, 0.72, 4.22],
        [2.80, 0.72, 4.22], [2.80, 0.05, 4.22], [1.46, 0.05, 4.22], [1.46, 0.72, 4.22],
        [0.09, 0.72, 4.22], [0.09, 0.86, 4.22], [0.09, 0.86, 1.75], [0.09, 0.65, 0.09], [0.90, 0.65, 0.09]
      ], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [[1.46, 0.72, 4.22], [1.46, 1.02, 4.22]], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [[2.80, 0.72, 4.22], [2.80, 0.86, 4.22]], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [
        [4.11, 1.05, 2.06], [2.80, 1.05, 2.06], [2.80, 0.68, 1.55]
      ], 0.010, mats.elecConduitOrange);
      // Tuyến dây nguồn Bình nóng lạnh WC P1 đi âm tường từ Tủ DB-P1 -> Aptomat 20A ngoài cửa WC P1 -> Ổ cắm chống nước IP44 cạnh Bình NL P1 (không đâm xuyên sàn Téc!)
      addWireRoute(elecNetT2Group, [
        [4.11, 1.34, 3.54], [4.11, 2.32, 3.54], [4.11, 2.32, 2.06], [4.04, 2.32, 2.06], [4.04, 1.26, 2.06],
        [4.04, 2.18, 2.06], [2.88, 2.18, 2.06], [2.88, 1.98, 1.14], [2.92, 1.98, 1.14]
      ], 0.011, mats.pipeWasteGreen);
      addWireRoute(elecNetT2Group, [[2.10, yWireT2, 3.30], [2.13, yWireT2, 4.20], [2.13, 2.52, 4.20]], 0.011, mats.pipeWasteGreen);
      // HỆ Ổ CẮM PHÒNG 1 T2:
      addWallSocketOrSwitch(elecT2Group, 0.90, 0.65, 0.155, 0, false, 'OC-P1-01: Ổ cắm đầu giường trái P1 (Lộ P1-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 2.78, 0.68, 1.55, -Math.PI / 2, false, 'OC-P1-02: Ổ cắm sườn phải Giường P1 / Vách WC (Lộ P1-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 0.155, 0.86, 1.75, Math.PI / 2, false, 'OC-P1-03: Ổ cắm đôi Bàn họp / Booth Cafe P1 (Lộ P1-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 0.155, 0.86, 2.74, Math.PI / 2, false, 'OC-P1-04: Ổ cắm Tủ lạnh mini 90L P1 (Lộ P1-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 1.46, 1.02, 4.155, Math.PI, false, 'OC-P1-05: Ổ cắm đôi Bếp mini P1 (Lộ P1-03 · RCBO 20A · H=+1.020)');
      addWallSocketOrSwitch(elecT2Group, 2.80, 0.86, 4.155, Math.PI, false, 'OC-P1-06: Ổ cắm đôi Bàn làm việc P1 (Lộ P1-03 · RCBO 20A · H=+0.860)');
      // ĐIỀU HÒA PHÒNG 1: Dàn lạnh treo phía mặt tiền (AT-ĐH-P1 · Lộ P1-02)
      buildSplitACUnit(
        2.13, 2.50, 4.08, Math.PI,
        3.38, 2.58, 4.505, 0,
        [[2.13, 2.50, 4.22], [3.38, 2.50, 4.22], [3.38, 2.46, 4.41]],
        {
          bracketUp: true,
          inLabel: 'ĐH-P1: Dàn lạnh Điều hòa Inverter 9.000 BTU Phòng 1 T2 (Trên cửa BC P1 · x=2,13m; H=+2,50m · Lộ P1-02)',
          outLabel: 'CN-ĐH-P1: Cục nóng Điều hòa 9.000 BTU Phòng 1 T2 (720×520×270 mm · Treo cao trên CS2-P1 x=3,38m · Giá chữ L ngược bắt dầm giằng GT-A · Thông thủy lối đi BC +2,32m · 0% vướng hành lang & 0% che kính)',
          pipeLabel: 'Cặp ống đồng bảo ôn ĐH Phòng 1 T2 đi ngang âm tường trên CS2-P1 (+2,50m, dưới giằng GT-A) ra thẳng cục nóng'
        }
      );

      // D2) PHÒNG 2 TẦNG 2 (Tủ DB-P2 2 hàng 200×380 tích hợp Công tơ Wi-Fi CT-P2 & P2-00..P2-04 trên đố tường đặc trước WC P2)
      buildRoomMeterBreakerBox(
        elecT2Group, 6.42, 1.48, 2.10, 0, 0.20,
        'Tủ điện Phòng 2 T2 (DB-P2 · 200×380 mm · Tích hợp Công tơ Wi-Fi CT-P2 63A & P2-00..P2-04 · Cánh mở 105°)',
        { label: 'CT-P2 (Wi-Fi 63A): Công tơ điện tử riêng Phòng 2 Tầng 2 (Từ M-P2 tủ MSB-T1)', accentMat: mats.elecPowerPurple },
        { label: 'P2-00: MCB Tổng 40A-2P — Cắt tổng Phòng 2 T2 (Sau CT-P2)', leverMat: mats.pipeSoilRed },
        [
          { label: 'P2-01: RCBO 20A 30mA — Bình nóng lạnh WC P2 (AT-NL-P2 -> OC-NL-P2)', leverMat: mats.pipeSoilRed, isRcbo: true },
          { label: 'P2-02: MCB 20A-2P — Điều hòa Phòng 2 (AT-ĐH-P2)', leverMat: mats.pipeSupplyBlue, isRcbo: false },
          { label: 'P2-03: RCBO 20A 30mA — Ổ cắm P2 & Ban công IP66 (OC-P2-01..06, OC-BC-03)', leverMat: mats.elecConduitOrange, isRcbo: true },
          { label: 'P2-04: MCB 10A-1P — Chiếu sáng P2 + 2 Đèn Ban công P2 (Đ-P2-01..06) & Quạt hút QH-P2', leverMat: mats.elecLightWireGold, isRcbo: false }
        ]
      );
      buildInteractiveTwoGangSwitch(archT2Group, 6.37, 0.98, 2.10, 0, mats.elecPowerPurple, {
        code: 'CT-P2-01',
        shortName: 'Phòng 2 T2',
        title: 'Công tắc 2 hạt Phòng 2 Tầng 2',
        floor: 'T2',
        posDesc: 'Dưới tủ DB-P2 (6,37; 2,10; H0.980)',
        breaker: 'P2-04 (MCB 10A)',
        meter: 'CT-P2 (Phòng 2)',
        isTwoWay: false,
        partName: 'CT-P2-01: Công tắc 2 hạt Phòng 2 (H1: Đ-P2-01 · H2: Đ-P2-02, Đ-P2-03 · Lộ P2-04)',
        gangs: [
          { gang: 1, circuitId: 'P2_MAIN_H1', label: 'Khu Giường P2', targetCodes: ['Đ-P2-01'], desc: 'Đ-P2-01 (P2 khu Giường)' },
          { gang: 2, circuitId: 'P2_MAIN_H2', label: 'Bếp mini & Mũi vát', targetCodes: ['Đ-P2-02', 'Đ-P2-03'], desc: 'Đ-P2-02 (Bếp mini), Đ-P2-03 (Mũi vát 45°)' }
        ]
      });
      buildInteractiveTwoGangSwitch(archT2Group, 6.47, 0.98, 2.10, 0, mats.elecPowerPurple, {
        code: 'CT-P2-02',
        shortName: 'Ngoài WC P2',
        title: 'Công tắc 2 hạt WC Phòng 2 T2',
        floor: 'T2',
        posDesc: 'Ngoài cửa WC P2 (6,47; 2,10; H0.980)',
        breaker: 'P2-04 (MCB 10A)',
        meter: 'CT-P2 (Phòng 2)',
        isTwoWay: false,
        partName: 'CT-P2-02: Công tắc 2 hạt WC P2 (H1: Đ-P2-04 · H2: Quạt hút QH-P2 · Lộ P2-04)',
        gangs: [
          { gang: 1, circuitId: 'P2_WC_H1', label: 'Đèn WC P2', targetCodes: ['Đ-P2-04'], desc: 'Đ-P2-04 (LED ốp trần 12W IP44 + LED gương Lavabo)' },
          { gang: 2, circuitId: 'P2_WC_H2', label: 'Quạt hút WC P2', targetCodes: ['QH-P2'], desc: 'QH-P2 (Quạt hút mùi đồng trục Ø110)' }
        ]
      });
      addWireRoute(elecNetT2Group, [
        [6.33, yWireT2, 2.22], [8.20, yWireT2, 2.22], [8.80, yWireT2, 1.20], [7.60, yWireT2, 3.20], [6.82, yWireT2, 1.10]
      ], 0.010, mats.elecLightWireGold);
      [
        [8.70, 1.20, 'Đ-P2-01: LED Panel 600×600 P2 khu Giường (CT-P2-01 Hạt 1 · Lộ P2-04)', 'Đ-P2-01', 'P2 khu Giường', 'P2_MAIN_H1', ['CT-P2-01'], 'Hạt 1'],
        [7.50, 3.00, 'Đ-P2-02: LED Panel 600×600 P2 khu Bếp mini (CT-P2-01 Hạt 2 · Lộ P2-04)', 'Đ-P2-02', 'P2 Bếp mini', 'P2_MAIN_H2', ['CT-P2-01'], 'Hạt 2'],
        [9.30, 2.10, 'Đ-P2-03: LED Panel 600×600 P2 khu Mũi vát (CT-P2-01 Hạt 2 · Lộ P2-04)', 'Đ-P2-03', 'P2 Mũi vát', 'P2_MAIN_H2', ['CT-P2-01'], 'Hạt 2']
      ].forEach(function (lp) {
        addCeilingLedLight(elecT2Group, lp[0], 2.695, lp[1], true, lp[2], {
          code: lp[3], title: lp[4], type: 'LED Panel 600×600 (40W)', floor: 'T2',
          circuitId: lp[5], switchCodes: lp[6], gangLabel: lp[7], breaker: 'P2-04 (CT-P2)'
        });
      });
      addCeilingLedLight(elecT2Group, 6.82, C.WC2_H - 0.02, 1.10, false, 'Đ-P2-04: Đèn LED ốp trần 12W IP44 WC P2 (CT-P2-02 Hạt 1 · Lộ P2-04)', {
        code: 'Đ-P2-04', title: 'Đèn WC P2', type: 'LED Ốp trần 12W IP44', floor: 'T2',
        circuitId: 'P2_WC_H1', switchCodes: ['CT-P2-02'], gangLabel: 'Hạt 1', breaker: 'P2-04 (CT-P2)'
      });
      addWireRoute(elecNetT2Group, [
        [6.42, 1.40, 2.06], [6.26, 1.40, 2.06], [6.26, 0.05, 2.06], [6.26, 0.05, 3.60], [6.26, 0.68, 3.60],
        [6.26, 0.68, 4.24], [7.94, 0.68, 4.24],
        [9.38, 0.68, 2.821], [9.38, 0.05, 2.821], [10.511, 0.05, 1.69], [10.511, 0.68, 1.69],
        [11.93, 0.68, 0.25], [11.93, 0.86, 0.09], [9.17, 0.86, 0.09]
      ], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [[9.38, 0.68, 2.821], [9.38, 1.02, 2.821]], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [[10.511, 0.68, 1.69], [10.511, 0.86, 1.69]], 0.011, mats.elecConduitOrange);
      addWireRoute(elecNetT2Group, [
        [6.42, 1.05, 2.06], [7.31, 1.05, 2.06], [7.31, 0.68, 1.52]
      ], 0.010, mats.elecConduitOrange);
      // Tuyến dây nguồn Bình nóng lạnh WC P2 đi âm tường từ Tủ DB-P2 -> Aptomat 20A ngoài cửa WC P2 -> Ổ cắm chống nước IP44 cạnh Bình NL P2
      addWireRoute(elecNetT2Group, [
        [6.42, 1.40, 2.06], [6.42, 1.16, 2.06], [6.42, 2.26, 2.06],
        [7.31, 2.26, 2.03], [7.31, 2.10, 1.54], [7.27, 2.10, 1.54]
      ], 0.011, mats.elecPowerPurple);
      addWireRoute(elecNetT2Group, [[7.60, yWireT2, 3.20], [9.85, yWireT2, 2.25], [9.85, 2.52, 2.25]], 0.011, mats.elecPowerPurple);
      // HỆ Ổ CẮM PHÒNG 2 T2:
      addWallSocketOrSwitch(elecT2Group, 7.36, 0.68, 1.52, Math.PI / 2, false, 'OC-P2-01: Ổ cắm sườn trái Giường P2 / Vách WC (Lộ P2-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 9.17, 0.86, 0.155, 0, false, 'OC-P2-02: Ổ cắm khe Giường-Tủ áo P2 (Lộ P2-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 10.78, 0.86, 0.155, 0, false, 'OC-P2-03: Ổ cắm đôi Góc mũi vát P2 (Lộ P2-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 6.72, 0.68, 4.155, Math.PI, false, 'OC-P2-04: Ổ cắm Bàn làm việc P2 né Cột C6 (Lộ P2-03 · RCBO 20A)');
      addWallSocketOrSwitch(elecT2Group, 9.320, 1.02, 2.761, -Math.PI * 0.75, false, 'OC-P2-05: Ổ cắm đôi Bếp mini P2 (Lộ P2-03 · RCBO 20A · H=+1.020)');
      addWallSocketOrSwitch(elecT2Group, 10.451, 0.86, 1.630, -Math.PI * 0.75, false, 'OC-P2-06: Ổ cắm đôi Tủ lạnh mini / Bàn LV P2 (Lộ P2-03 · RCBO 20A · H=+0.860)');
      // ĐIỀU HÒA PHÒNG 2: Dàn lạnh treo phía mặt tiền vát 45° (AT-ĐH-P2 · Lộ P2-02)
      buildSplitACUnit(
        9.85, 2.50, 2.16, -Math.PI * 0.75,
        11.75, 2.16, 0.81, Math.PI / 4,
        [[9.98, 2.48, 2.28], [11.62, 2.24, 0.68], [11.71, 2.16, 0.77]]
      );

      // D3) HỆ THỐNG ĐÈN CẦU THANG MẠCH CÔNG TẮC ĐẢO CHIỀU (2 CHIỀU T1 ⇄ T2), ĐÈN GẦM THANG SẠC XE, ĐÈN SẢNH CHUNG T2 & Ổ CẮM MÁY GIẶT CHUNG (ĐIỆN CHUNG)
      // 1) CT-CH-01: Công tắc 2 hạt chân thang T1 (Hạt 1 đảo chiều 2C ⇄ CT-CH-02: Đ-CH-01,02 · Hạt 2: Đ-CH-04 Đèn gầm thang)
      buildInteractiveTwoGangSwitch(archT1Group, 4.46, 1.08, 4.085, Math.PI, mats.pipeMainFeedCyan, {
        code: 'CT-CH-01',
        shortName: 'Chân thang T1 (2C)',
        title: 'Công tắc 2 chiều Cầu thang T1 & Gầm thang',
        floor: 'T1',
        posDesc: 'Chân cầu thang T1 (4,46; 4,085; H1.080)',
        breaker: 'CH-05 (RCBO 10A)',
        meter: 'Điện chung (sau CD Tổng M0)',
        isTwoWay: true,
        partnerCode: 'CT-CH-02',
        partName: 'CT-CH-01: Công tắc 2 hạt chân thang T1 (H1 2 chiều ⇄ CT-CH-02: Đ-CH-01,02 · H2: Đèn gầm thang Đ-CH-04 · Lộ CH-05)',
        gangs: [
          { gang: 1, circuitId: 'CH_STAIR_2WAY', isTwoWay: true, label: 'Cầu thang (2C ⇄ T2)', targetCodes: ['Đ-CH-01', 'Đ-CH-02'], desc: 'Đ-CH-01 (Chiếu nghỉ), Đ-CH-02 (Giếng thang T2)' },
          { gang: 2, circuitId: 'CH_EV_H2', label: 'Gầm thang sạc xe', targetCodes: ['Đ-CH-04'], desc: 'Đ-CH-04 (LED tường 12W khu sạc xe điện)' }
        ]
      });
      // 2) CT-CH-02: Công tắc 2 hạt Sảnh T2 (Hạt 1 đảo chiều 2C ⇄ CT-CH-01: Đ-CH-01,02 · Hạt 2: Đ-CH-03 Panel Sảnh T2)
      buildInteractiveTwoGangSwitch(archT2Group, 6.20, 1.08, 3.62, -Math.PI / 2, mats.pipeMainFeedCyan, {
        code: 'CT-CH-02',
        shortName: 'Sảnh chung T2 (2C)',
        title: 'Công tắc 2 chiều Cầu thang T2 & Sảnh T2',
        floor: 'T2',
        posDesc: 'Sảnh chung T2 (6,20; 3,62; H1.080)',
        breaker: 'CH-05 (RCBO 10A)',
        meter: 'Điện chung (sau CD Tổng M0)',
        isTwoWay: true,
        partnerCode: 'CT-CH-01',
        partName: 'CT-CH-02: Công tắc 2 hạt Sảnh T2 (H1 2 chiều ⇄ CT-CH-01: Đ-CH-01,02 · H2: Đèn Panel Sảnh Đ-CH-03 · Lộ CH-05)',
        gangs: [
          { gang: 1, circuitId: 'CH_STAIR_2WAY', isTwoWay: true, label: 'Cầu thang (2C ⇄ T1)', targetCodes: ['Đ-CH-01', 'Đ-CH-02'], desc: 'Đ-CH-01 (Chiếu nghỉ), Đ-CH-02 (Giếng thang T2)' },
          { gang: 2, circuitId: 'CH_SANH_H2', label: 'Sảnh chung T2', targetCodes: ['Đ-CH-03'], desc: 'Đ-CH-03 (LED Panel 600×600 Sảnh T2)' }
        ]
      });

      // 3) Đèn LED gắn tường chiếu nghỉ Đ-CH-01 + Đèn LED gắn tường gầm cầu thang khu sạc xe điện Đ-CH-04 + Đèn Sảnh T2 Đ-CH-03 + Đèn giếng thang Đ-CH-02
      var stairSconce = new THREE.Group();
      stairSconce.userData.partName = 'Đ-CH-01: Đèn LED gắn tường chiếu nghỉ Cầu thang (CT-CH-01 ⇄ CT-CH-02 Hạt 1 · Lộ CH-05)';
      stairSconce.position.set(5.27, 3.15, 0.17);
      stairSconce.add(h.createBox(0.28, 0.11, 0.065, 0, 0, 0, mats.kDoorWhite, true));
      var stairSconceMat = mats.warmLamp.clone();
      stairSconce.add(h.createBox(0.24, 0.075, 0.072, 0, 0, 0.005, stairSconceMat, false));
      var stairSconceHalo = createLightHalo(stairSconce, 0, 0, 0.03, 0.13, 0.85, 1.35, -Math.PI / 3.2, 0);
      registerLightEntry(stairSconce, stairSconceMat, stairSconceHalo, {
        code: 'Đ-CH-01', title: 'Đèn chiếu nghỉ thang', type: 'LED Gắn tường 12W', floor: 'T1',
        circuitId: 'CH_STAIR_2WAY', switchCodes: ['CT-CH-01', 'CT-CH-02'], gangLabel: 'Hạt 1 (2 chiều)', breaker: 'CH-05 (Điện chung)'
      });
      elecT1Group.add(stairSconce);

      var underStairLight = new THREE.Group();
      underStairLight.userData.partName = 'Đ-CH-04: Đèn LED gắn tường gầm cao cầu thang soi khu sạc xe điện (CT-CH-01 Hạt 2 · Lộ CH-05)';
      underStairLight.position.set(5.85, 1.70, 0.18);
      underStairLight.add(h.createBox(0.24, 0.09, 0.055, 0, 0, 0, mats.kDoorWhite, true));
      var underStairMat = mats.warmLamp.clone();
      underStairLight.add(h.createBox(0.20, 0.06, 0.062, 0, 0, 0.004, underStairMat, false));
      var underStairHalo = createLightHalo(underStairLight, 0, 0, 0.025, 0.11, 0.72, 1.15, -Math.PI / 3.4, 0);
      registerLightEntry(underStairLight, underStairMat, underStairHalo, {
        code: 'Đ-CH-04', title: 'Đèn gầm thang sạc xe', type: 'LED Gắn tường 12W', floor: 'T1',
        circuitId: 'CH_EV_H2', switchCodes: ['CT-CH-01'], gangLabel: 'Hạt 2', breaker: 'CH-05 (Điện chung)'
      });
      elecT1Group.add(underStairLight);

      addCeilingLedLight(elecT2Group, 5.10, 2.695, 3.30, true, 'Đ-CH-03: Đèn LED Panel 600×600 Sảnh chung T2 (CT-CH-02 Hạt 2 · Lộ CH-05)', {
        code: 'Đ-CH-03', title: 'Sảnh chung T2', type: 'LED Panel 600×600 (40W)', floor: 'T2',
        circuitId: 'CH_SANH_H2', switchCodes: ['CT-CH-02'], gangLabel: 'Hạt 2', breaker: 'CH-05 (Điện chung)'
      });
      addCeilingLedLight(elecT2Group, 5.27, 2.695, 1.20, false, 'Đ-CH-02: Đèn LED ốp trần 12W giếng thang T2 (CT-CH-01 ⇄ CT-CH-02 Hạt 1 · Lộ CH-05)', {
        code: 'Đ-CH-02', title: 'Giếng thang T2', type: 'LED Ốp trần 12W', floor: 'T2',
        circuitId: 'CH_STAIR_2WAY', switchCodes: ['CT-CH-01', 'CT-CH-02'], gangLabel: 'Hạt 1 (2 chiều)', breaker: 'CH-05 (Điện chung)'
      });

      // 4) Tuyến ống gen luồn dây nguồn Lộ Điện Chung (CT-CHUNG) + Cặp 2 dây liên động đảo chiều (L1-L2) nối giữa Công tắc 2 chiều T1 ⇄ Công tắc 2 chiều T2 ⇄ Đèn cầu thang:
      addWireRoute(elecNetT1Group, [
        [5.18, 3.38, 0.18], [4.46, 3.38, 0.18], [4.46, 3.38, 4.14], [4.46, 1.08, 4.14]
      ], 0.010, mats.pipeMainFeedCyan); // Nguồn lửa L từ Điện Chung cấp vào cực C của Công tắc 2 chiều T1
      addWireRoute(elecRoutesT1Group, [
        [4.46, 1.08, 4.14], [4.46, 3.42, 4.14], [6.22, 3.42, 4.14],
        [6.22, F1_H - 0.08, 4.14]
      ], 0.011, mats.elecLightWireGold); // Cặp 2 dây đảo chiều liên động (2×1.5mm²) — đoạn T1
      addWireRoute(elecRoutesT2Group, [
        [6.22, F1_H - 0.08, 4.14],
        [6.22, F1_H + 1.08, 4.14], [6.22, F1_H + 1.08, 3.46]
      ], 0.011, mats.elecLightWireGold); // Cặp 2 dây đảo chiều liên động (2×1.5mm²) — đoạn T2
      addWireRoute(elecRoutesT2Group, [
        [6.22, F1_H + 1.08, 3.46], [6.22, F1_H + yWireT2, 3.46], [5.27, F1_H + yWireT2, 3.30],
        [5.27, F1_H + yWireT2, 1.20], [5.27, F1_H + yWireT2, 0.18], [5.27, F1_H - 0.08, 0.18]
      ], 0.010, mats.pipeMainFeedCyan); // Dây khiển từ cực C của CT-CH-02 ra Đèn trần thang T2
      addWireRoute(elecRoutesT1Group, [
        [5.27, F1_H - 0.08, 0.18], [5.27, 3.15, 0.18]
      ], 0.010, mats.pipeMainFeedCyan); // Dây khiển xuống Đèn chiếu nghỉ cầu thang T1

      // OC-CH-01: Ổ cắm chống nước Máy giặt Sảnh chung T2 (Lộ CH-02 · RCBO 20A)
      addWallSocketOrSwitch(elecT2Group, 4.26, 1.08, 1.44, Math.PI / 2, false, 'OC-CH-01: Ổ cắm Máy giặt Sảnh chung T2 (Lộ CH-02 · RCBO 20A · Điện Chung)');
      addWireRoute(elecRoutesT2Group, [
        [4.24, F1_H + 2.86, 1.44], [4.25, F1_H + 1.08, 1.44]
      ], 0.010, mats.elecLightWireGold);

      // OC-B09: Ổ cắm đôi âm dưới gầm khoang Chậu rửa Tủ bếp T1 cấp nguồn riêng cho Máy lọc nước RO 24V (x=1.18, y=0.42m, z=4.07m)
      addWallSocketOrSwitch(elecT1Group, 1.18, 0.42, 4.07, Math.PI, false, 'OC-B09: Ổ cắm Máy lọc nước RO 24V dưới chậu bếp T1 (Lộ T1-02 · RCBO 40A)');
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
      // 1) OC-BC-01: Ổ cắm chống mưa Ban công #1 (Mặt 8m bên trái CS1-P1 khu Phòng 1 · Lộ P1-03 · RCBO 20A)
      buildWeatherproofBalconyOutlet(0.33, 0.94, 4.315, 0, mats.pipeWasteGreen, 'OC-BC-01: Ổ cắm đôi IP66 ngoài trời Ban công Phòng 1 (x=0,33m · Lộ P1-03 · RCBO 20A)');
      addWireRoute(elecNetT2Group, [[0.33, 0.72, 4.22], [0.33, 0.94, 4.22], [0.33, 0.94, 4.32]], 0.010, mats.elecConduitOrange);
      // 2) OC-CH-02 (OC-BC-02): Ổ cắm chống mưa Ban công #2 (Dời sang x=7,42m mặt 8m né cửa trượt Sảnh & Cột C6 · Lộ CH-02 · RCBO 20A)
      buildWeatherproofBalconyOutlet(7.42, 0.94, 4.315, 0, mats.pipeMainFeedCyan, 'OC-CH-02: Ổ cắm đôi IP66 ngoài trời Ban công mặt 8m (x=7,42m · Lộ CH-02 · RCBO 20A Điện Chung · Đã dời né cửa trượt Sảnh)');
      addWireRoute(elecNetT2Group, [[5.95, yWireT2, 3.46], [5.95, yWireT2, 4.04], [7.42, yWireT2, 4.04], [7.42, 0.94, 4.22], [7.42, 0.94, 4.32]], 0.010, mats.pipeMainFeedCyan);
      // 3) OC-BC-03: Ổ cắm chống mưa Ban công #3 (chuyển sang cạnh bồn tam giác BH3 góc nhọn P2, cách V-BC3 33 cm ngang & cao hơn 44 cm đảm bảo an toàn!)
      buildWeatherproofBalconyOutlet(11.565, 1.18, 0.735, Math.PI / 4, mats.elecPowerPurple, 'OC-BC-03: Ổ cắm đôi IP66 ngoài trời Ban công P2 cạnh bồn tam giác BH3 (H=+1.180 · Cách V-BC3 55 cm · Lộ P2-03 · RCBO 20A)');
      addWireRoute(elecNetT2Group, [[10.511, 0.68, 1.69], [11.48, 0.68, 0.72], [11.48, 1.18, 0.72], [11.565, 1.18, 0.735]], 0.010, mats.elecConduitOrange);

      // D5) HỆ THỐNG ĐÈN & CÔNG TẮC BAN CÔNG TẦNG 2 — TÁCH NGUỒN ĐIỆN ĐỘC LẬP THEO ĐÚNG 3 KHU VỰC:
      //     (1) Ban công Phòng 1 -> CT-P1 · DB-P1 · P1-04   (2) Ban công Khu giữa -> Điện chung · MSB-T1 · CH-05   (3) Ban công Phòng 2 (2 mặt) -> CT-P2 · DB-P2 · P2-04
      // 1) Khu Ban công Phòng 1 (mặt ngõ 8m, x = 0,00..4,18 m) — Nguồn Phòng 1 (CT-P1 · P1-04)
      buildInteractiveTwoGangSwitch(archT2Group, 2.80, 1.18, 4.185, Math.PI, mats.pipeWasteGreen, {
        code: 'CT-P1-03',
        shortName: 'Ban công Phòng 1',
        title: 'Công tắc đơn Đèn Ban công Phòng 1',
        floor: 'T2',
        isBalcony: true,
        posDesc: 'Cạnh cửa Ban công P1 (2,80; 4,185; H1.180)',
        breaker: 'P1-04 (MCB 10A)',
        meter: 'CT-P1 (Điện Phòng 1)',
        isTwoWay: false,
        partName: 'CT-P1-03: Công tắc đơn Đèn Ban công Phòng 1 (Đ-P1-05 · Nguồn CT-P1 Phòng 1 · Lộ P1-04)',
        gangs: [
          { gang: 1, circuitId: 'P1_BC_H1', label: 'Đèn Ban công P1', targetCodes: ['Đ-P1-05'], desc: 'Đ-P1-05 (LED tường IP65 hành lang BC Phòng 1 · Nguồn P1)' }
        ]
      });
      buildBalconyWallLight(
        elecT2Group, 2.13, 2.44, 4.325, 0,
        'Đ-P1-05: Đèn LED gắn tường 15W IP65 Ban công Phòng 1 (CT-P1-03 · Lộ P1-04 · Nguồn CT-P1 Phòng 1)',
        {
          code: 'Đ-P1-05', title: 'Ban công Phòng 1', type: 'LED Gắn tường 15W IP65', floor: 'T2',
          circuitId: 'P1_BC_H1', switchCodes: ['CT-P1-03'], gangLabel: 'Phím đơn', breaker: 'P1-04 (CT-P1 · Điện Phòng 1)'
        }
      );
      addWireRoute(elecNetT2Group, [
        [2.10, yWireT2, 3.30], [2.80, yWireT2, 3.30], [2.80, yWireT2, 4.20],
        [2.80, 1.18, 4.20], [2.80, 2.44, 4.22], [2.13, 2.44, 4.22], [2.13, 2.44, 4.32]
      ], 0.0095, mats.pipeWasteGreen);

      // 2) Khu Giữa Ban công Sảnh Chung (mặt ngõ 8m, x = 4,18..6,26 m) — Nguồn Chung (sau CD Tổng M0 · CH-05 RCBO 10A)
      //    Nâng cấp lên Công tắc 2 hạt: Hạt 1 đèn tường Đ-CH-05 · Hạt 2 đảo chiều 2 chiều (⇄ CT-CH-04 Hạt 2 T1) bật dải LED viền Ban công Đ-CH-09
      buildInteractiveTwoGangSwitch(archT2Group, 6.08, 1.08, 4.185, Math.PI, mats.pipeMainFeedCyan, {
        code: 'CT-CH-03',
        shortName: 'BC Khu giữa & Viền (2C)',
        title: 'Công tắc 2 hạt Đèn BC Khu Giữa & Viền LED (2C ⇄ T1)',
        floor: 'T2',
        isBalcony: true,
        isTwoWay: true,
        partnerCode: 'CT-CH-04',
        posDesc: 'Cạnh cửa trượt BC Sảnh (6,08; 4,185; H1.080)',
        breaker: 'CH-05 (RCBO 10A)',
        meter: 'Điện chung (sau CD Tổng M0)',
        partName: 'CT-CH-03: Công tắc 2 hạt Sảnh BC (H1: Đ-CH-05 Đèn tường IP65 · H2 2C ⇄ CT-CH-04: Dải LED viền BC Đ-CH-09 · Lộ CH-05)',
        gangs: [
          { gang: 1, circuitId: 'CH_BC_H1', label: 'Đèn BC Khu giữa', targetCodes: ['Đ-CH-05'], desc: 'Đ-CH-05 (LED tường IP65 Ban công Khu giữa · Nguồn Chung)' },
          { gang: 2, circuitId: 'CH_BC_STRIP_2WAY', isTwoWay: true, label: 'Viền LED BC (2C ⇄ T1)', targetCodes: ['Đ-CH-09'], desc: 'Đ-CH-09 (Dải LED thanh nhôm 13,5m viền sàn BC T2 · 24VDC IP67)' }
        ]
      });
      buildBalconyWallLight(
        elecT2Group, 5.27, 2.48, 4.325, 0,
        'Đ-CH-05: Đèn LED gắn tường 15W IP65 Ban công Khu giữa (CT-CH-03 Hạt 1 · Lộ CH-05 · Nguồn Điện Chung MSB-T1)',
        {
          code: 'Đ-CH-05', title: 'Ban công Khu giữa', type: 'LED Gắn tường 15W IP65', floor: 'T2',
          circuitId: 'CH_BC_H1', switchCodes: ['CT-CH-03'], gangLabel: 'Hạt 1', breaker: 'CH-05 (Điện chung)'
        }
      );
      addWireRoute(elecNetT2Group, [
        [6.22, yWireT2, 3.46], [6.08, yWireT2, 4.20], [6.08, 1.08, 4.20],
        [6.08, 2.48, 4.22], [5.27, 2.48, 4.22], [5.27, 2.48, 4.32]
      ], 0.0095, mats.pipeMainFeedCyan);

      // 3) Khu Ban công Phòng 2 (2 mặt: mặt tiền vát 45° + hành lang mặt ngõ 8m x = 6,26..8,32 m) — Nguồn Phòng 2 (CT-P2 · P2-04)
      buildInteractiveTwoGangSwitch(archT2Group, 10.472, 1.18, 1.651, -Math.PI * 0.75, mats.elecPowerPurple, {
        code: 'CT-P2-03',
        shortName: 'Ban công Phòng 2',
        title: 'Công tắc 2 hạt Đèn Ban công Phòng 2 (2 mặt)',
        floor: 'T2',
        isBalcony: true,
        posDesc: 'Cạnh cửa gỗ đôi BC P2 (10,47; 1,65; H1.180)',
        breaker: 'P2-04 (MCB 10A)',
        meter: 'CT-P2 (Điện Phòng 2)',
        isTwoWay: false,
        partName: 'CT-P2-03: Công tắc 2 hạt Đèn Ban công Phòng 2 (H1: Đ-P2-05 Mặt tiền vát · H2: Đ-P2-06 Hành lang 8m · Nguồn CT-P2 Phòng 2)',
        gangs: [
          { gang: 1, circuitId: 'P2_BC_H1', label: 'BC Mặt tiền vát P2', targetCodes: ['Đ-P2-05'], desc: 'Đ-P2-05 (LED tường IP65 Ban công mặt vát 45° · Nguồn P2)' },
          { gang: 2, circuitId: 'P2_BC_H2', label: 'Hành lang BC 8m P2', targetCodes: ['Đ-P2-06'], desc: 'Đ-P2-06 (LED tường IP65 Hành lang BC mặt 8m · Nguồn P2)' }
        ]
      });
      buildBalconyWallLight(
        elecT2Group, 10.01, 2.48, 2.32, Math.PI / 4,
        'Đ-P2-05: Đèn LED gắn tường 15W IP65 Ban công mặt vát Phòng 2 (CT-P2-03 Hạt 1 · Lộ P2-04 · Nguồn CT-P2 Phòng 2)',
        {
          code: 'Đ-P2-05', title: 'BC Mặt vát P2', type: 'LED Gắn tường 15W IP65', floor: 'T2',
          circuitId: 'P2_BC_H1', switchCodes: ['CT-P2-03'], gangLabel: 'Hạt 1', breaker: 'P2-04 (CT-P2 · Điện Phòng 2)'
        }
      );
      buildBalconyWallLight(
        elecT2Group, 7.36, 2.44, 4.325, 0,
        'Đ-P2-06: Đèn LED gắn tường 15W IP65 Hành lang Ban công mặt 8m Phòng 2 (CT-P2-03 Hạt 2 · Lộ P2-04 · Nguồn CT-P2 Phòng 2)',
        {
          code: 'Đ-P2-06', title: 'Hành lang BC 8m P2', type: 'LED Gắn tường 15W IP65', floor: 'T2',
          circuitId: 'P2_BC_H2', switchCodes: ['CT-P2-03'], gangLabel: 'Hạt 2', breaker: 'P2-04 (CT-P2 · Điện Phòng 2)'
        }
      );
      addWireRoute(elecNetT2Group, [
        [9.85, yWireT2, 2.25], [10.48, yWireT2, 1.66], [10.48, 1.18, 1.66],
        [10.48, 2.48, 1.66], [10.01, 2.48, 2.31]
      ], 0.0095, mats.elecPowerPurple);
      addWireRoute(elecNetT2Group, [
        [7.60, yWireT2, 3.20], [7.36, yWireT2, 4.22], [7.36, 2.44, 4.22], [7.36, 2.44, 4.32]
      ], 0.0095, mats.elecPowerPurple);

      // D6) HỆ THỐNG ĐÈN TRANG TRÍ NGOẠI THẤT MẶT TIỀN TẦNG 1 & VIỀN LED SÀN BAN CÔNG TẦNG 2 (3000K VÀNG ẤM · NGUỒN CHUNG · LỘ CH-05 RCBO 10A)
      var extGlowMat = new THREE.MeshBasicMaterial({
        color: 0xfde088,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      var extSoftBeamMat = new THREE.MeshBasicMaterial({
        color: 0xffd166,
        transparent: true,
        opacity: 0.14,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      function addExteriorHaloMesh(haloParent, mesh) {
        mesh.raycast = noRaycast;
        haloParent.add(mesh);
        return mesh;
      }

      // Hàm dựng Đèn tường 2 đầu hắt Lên–Xuống vỏ nhôm đúc đen mờ IP65 (Up-Down Sconce 10W 3000K)
      function buildUpDownExteriorSconce(parentG, haloRoot, wx, wy, wz, rotY, lampMat, partLabel) {
        var sg = new THREE.Group();
        sg.position.set(wx, wy, wz);
        sg.rotation.y = rotY || 0;
        sg.userData.partName = partLabel;
        // Đế áp tường + thân hộp trụ đứng đen mờ Matte Black (90×185×95 mm)
        sg.add(h.createBox(0.088, 0.165, 0.022, 0, 0, 0.011, mats.screenDark, true));
        sg.add(h.createBox(0.090, 0.185, 0.078, 0, 0, 0.056, mats.screenDark, true));
        // 2 thấu kính phát sáng đỉnh & đáy + viền chỉ nhôm mỏng
        sg.add(h.createBox(0.076, 0.016, 0.062, 0, 0.094, 0.056, lampMat, false));
        sg.add(h.createBox(0.076, 0.016, 0.062, 0, -0.094, 0.056, lampMat, false));
        parentG.add(sg);

        // Nón sáng đôi hắt Lên & hắt Xuống + vệt sáng ấm áp sát tường trong haloRoot
        var hLocal = new THREE.Group();
        hLocal.position.set(wx, wy, wz);
        hLocal.rotation.y = rotY || 0;
        var coneUp = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.045, 0.88, 18, 1, true), extSoftBeamMat);
        coneUp.position.set(0, 0.54, 0.065);
        var coneDn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.34, 0.96, 18, 1, true), extSoftBeamMat);
        coneDn.position.set(0, -0.58, 0.065);
        var washUp = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.92), extGlowMat);
        washUp.position.set(0, 0.54, 0.018);
        var washDn = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.98), extGlowMat);
        washDn.position.set(0, -0.58, 0.018);
        addExteriorHaloMesh(hLocal, coneUp);
        addExteriorHaloMesh(hLocal, coneDn);
        addExteriorHaloMesh(hLocal, washUp);
        addExteriorHaloMesh(hLocal, washDn);
        haloRoot.add(hLocal);
        return sg;
      }

      // Hàm dựng Đèn LED thanh ngang ốp lanh-tô trên cửa ngách (12W IP65 3000K · rộng 480 mm)
      function buildDoorLintelBarLight(parentG, haloRoot, wx, wy, wz, rotY, lampMat, partLabel) {
        var bg = new THREE.Group();
        bg.position.set(wx, wy, wz);
        bg.rotation.y = rotY || 0;
        bg.userData.partName = partLabel;
        bg.add(h.createBox(0.48, 0.065, 0.075, 0, 0, 0.037, mats.screenDark, true));
        bg.add(h.createBox(0.44, 0.036, 0.056, 0, -0.020, 0.042, lampMat, false));
        parentG.add(bg);

        var hLocal = new THREE.Group();
        hLocal.position.set(wx, wy, wz);
        hLocal.rotation.y = rotY || 0;
        var coneDn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.62, 1.45, 20, 1, true), extSoftBeamMat);
        coneDn.position.set(0, -0.76, 0.14);
        var wash = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.34), extGlowMat);
        wash.position.set(0, -0.16, 0.018);
        addExteriorHaloMesh(hLocal, coneDn);
        addExteriorHaloMesh(hLocal, wash);
        haloRoot.add(hLocal);
        return bg;
      }

      // 1) CÔNG TẮC CT-CH-04 (Mặt tiền Cửa chính & Viền LED Ban công 2C ⇄ CT-CH-03 Hạt 2)
      buildInteractiveTwoGangSwitch(archT1Group, 11.48, 1.08, 0.65, -Math.PI * 0.75, mats.pipeMainFeedCyan, {
        code: 'CT-CH-04',
        shortName: 'Mặt tiền & Viền BC (2C)',
        title: 'Công tắc 2 hạt Đèn Mặt tiền Cửa cuốn & Viền LED Ban công (2C ⇄ T2)',
        floor: 'T1',
        isExterior: true,
        isTwoWay: true,
        partnerCode: 'CT-CH-03',
        posDesc: 'Cạnh phải Cửa cuốn T1 (11,48; 0,65; H1.080)',
        breaker: 'CH-05 (RCBO 10A)',
        meter: 'Điện chung (sau CD Tổng M0)',
        partName: 'CT-CH-04: Công tắc 2 hạt Mặt tiền T1 (H1: Đ-CH-06 Cặp Up-Down Cửa cuốn · H2 2C ⇄ CT-CH-03: Dải LED viền BC Đ-CH-09 · Lộ CH-05)',
        gangs: [
          { gang: 1, circuitId: 'CH_EXT_FRONT_H1', label: 'Đèn 2 bên Cửa cuốn', targetCodes: ['Đ-CH-06'], desc: 'Đ-CH-06 (02 Đèn tường 2 đầu Up-Down IP65 hai bên cửa cuốn)' },
          { gang: 2, circuitId: 'CH_BC_STRIP_2WAY', isTwoWay: true, label: 'Viền LED BC (2C ⇄ T2)', targetCodes: ['Đ-CH-09'], desc: 'Đ-CH-09 (Dải LED thanh nhôm 13,5m viền sàn BC T2 · 24VDC IP67)' }
        ]
      });

      // 2) CÔNG TẮC CT-CH-05 (Ngoài Cửa ngách Ngõ 8m & Hệ đèn Cảnh quan rọi cây/hắt cột T1)
      buildInteractiveTwoGangSwitch(archT1Group, 2.96, 1.28, 4.07, Math.PI, mats.pipeMainFeedCyan, {
        code: 'CT-CH-05',
        shortName: 'Cửa ngách & Cảnh quan',
        title: 'Công tắc 2 hạt Đèn Cửa ngách & Rọi cây/Cột mặt ngoài T1',
        floor: 'T1',
        isExterior: true,
        posDesc: 'Sát trái CT-T1-02 cạnh tay nắm Cửa ngách (2,96; 4,07; H1.280)',
        breaker: 'CH-05 (RCBO 10A)',
        meter: 'Điện chung (sau CD Tổng M0)',
        partName: 'CT-CH-05: Công tắc 2 hạt Ngoại thất Ngõ 8m (H1: Đ-CH-07 Đèn Cửa ngách · H2: Đ-CH-08 Rọi chậu cây & hắt chân cột 24VDC · Lộ CH-05)',
        gangs: [
          { gang: 1, circuitId: 'CH_EXT_ALLEY_H1', label: 'Đèn Cửa ngách', targetCodes: ['Đ-CH-07'], desc: 'Đ-CH-07 (Đèn thanh lanh-tô 12W + Đèn tường Up-Down 10W cửa ngách)' },
          { gang: 2, circuitId: 'CH_EXT_LAND_H2', label: 'Rọi cây & Chân cột', targetCodes: ['Đ-CH-08'], desc: 'Đ-CH-08 (03 đèn ghim chậu cây + 04 đèn âm nền hắt chân cột 24VDC)' }
        ]
      });

      // 3) Đ-CH-06: Cặp 02 đèn gắn tường 2 đầu Up-Down hai bên Cửa cuốn mặt tiền vát 45° (lx = ±2.24, y = 1.72, lz = 0.008)
      var dch06Mat = mats.warmLamp.clone();
      var dch06Halo = new THREE.Group();
      dch06Halo.visible = false;
      elecT1Group.add(dch06Halo);
      var dch06Part = 'Đ-CH-06: Cặp 02 Đèn tường 2 đầu Up-Down nhôm đen mờ IP65 (2×10W · 3000K · CT-CH-04 Hạt 1 · Lộ CH-05 RCBO 10A)';
      var s45 = Math.SQRT1_2;
      var dch06L = buildUpDownExteriorSconce(
        elecT1Group, dch06Halo,
        9.995 + (-2.24 + 0.008) * s45, 1.72, 2.305 + (2.24 + 0.008) * s45,
        Math.PI / 4, dch06Mat, dch06Part
      );
      var dch06R = buildUpDownExteriorSconce(
        elecT1Group, dch06Halo,
        9.995 + (2.24 + 0.008) * s45, 1.72, 2.305 + (-2.24 + 0.008) * s45,
        Math.PI / 4, dch06Mat, dch06Part
      );
      dch06R.userData.lightCode = 'Đ-CH-06';
      dch06R.userData.lightMeta = null;
      var dch06Meta = {
        code: 'Đ-CH-06', title: 'Cặp Up-Down Cửa cuốn', type: '02 Đèn Up-Down 10W IP65 (3000K)', floor: 'T1',
        circuitId: 'CH_EXT_FRONT_H1', switchCodes: ['CT-CH-04'], gangLabel: 'Hạt 1', breaker: 'CH-05 (Điện chung · RCBO 10A)'
      };
      registerLightEntry(dch06L, dch06Mat, dch06Halo, dch06Meta, [dch06L, dch06R]);
      dch06R.userData.lightMeta = dch06Meta;

      // 4) Đ-CH-07: Cụm đèn ngoài Cửa ngách mặt ngõ 8m (Đèn thanh ngang lanh-tô 12W + Đèn Up-Down 10W né ống mưa x=2,76)
      var dch07Mat = mats.warmLamp.clone();
      var dch07Halo = new THREE.Group();
      dch07Halo.visible = false;
      elecT1Group.add(dch07Halo);
      var dch07Part = 'Đ-CH-07: Cụm Đèn Cửa ngách mặt ngõ 8m (Đèn thanh lanh-tô 12W + Đèn tường Up-Down 10W IP65 · CT-CH-05 Hạt 1 · Lộ CH-05 RCBO 10A)';
      var dch07Bar = buildDoorLintelBarLight(elecT1Group, dch07Halo, 3.60, 2.34, 4.325, 0, dch07Mat, dch07Part);
      var dch07Sconce = buildUpDownExteriorSconce(elecT1Group, dch07Halo, 2.98, 1.72, 4.320, 0, dch07Mat, dch07Part);
      var dch07Meta = {
        code: 'Đ-CH-07', title: 'Cụm Đèn Cửa ngách', type: 'Thanh 12W + Up-Down 10W IP65', floor: 'T1',
        circuitId: 'CH_EXT_ALLEY_H1', switchCodes: ['CT-CH-05'], gangLabel: 'Hạt 1', breaker: 'CH-05 (Điện chung · RCBO 10A)'
      };
      registerLightEntry(dch07Bar, dch07Mat, dch07Halo, dch07Meta, [dch07Bar, dch07Sconce]);
      dch07Sconce.userData.lightMeta = dch07Meta;
      dch07Sconce.userData.lightCode = 'Đ-CH-07';

      // 5) Đ-CH-08: Hệ đèn cảnh quan hạ áp 24VDC IP67 (03 đèn ghim rọi chậu cây + 04 đèn âm nền hắt dọc chân cột + 02 đèn mắt cua bậc cửa)
      var dch08Mat = mats.warmLamp.clone();
      var dch08Halo = new THREE.Group();
      dch08Halo.visible = false;
      elecT1Group.add(dch08Halo);
      var dch08Part = 'Đ-CH-08: Hệ đèn cảnh quan 24VDC IP67 (03 ghim rọi chậu cây + 04 âm nền hắt chân cột + 02 mắt cua bậc · CT-CH-05 Hạt 2 · Lộ CH-05 RCBO 10A)';
      var dch08Meta = {
        code: 'Đ-CH-08', title: 'Rọi cây & Chân cột T1', type: '3 Ghim 5W + 4 Âm nền 3W (24VDC)', floor: 'T1',
        circuitId: 'CH_EXT_LAND_H2', switchCodes: ['CT-CH-05'], gangLabel: 'Hạt 2', breaker: 'CH-05 (Điện chung · Nguồn 24V)'
      };
      var dch08Targets = [];
      // 3 Đèn ghim chậu rọi cây (2 chậu bậc tam cấp mặt tiền vát + 1 chậu chữ nhật cửa ngách)
      [
        [9.995 + (-1.555 + 0.24) * s45, 0.44, 2.305 + (1.555 + 0.24) * s45, Math.PI / 4],
        [9.995 + (1.555 + 0.24) * s45, 0.44, 2.305 + (-1.555 + 0.24) * s45, Math.PI / 4],
        [3.03, -0.10, 4.45, 0]
      ].forEach(function (sp) {
        var pg = new THREE.Group();
        pg.position.set(sp[0], sp[1], sp[2]);
        pg.rotation.y = sp[3];
        pg.userData.partName = dch08Part;
        pg.userData.lightMeta = dch08Meta;
        pg.userData.lightCode = 'Đ-CH-08';
        pg.add(h.createCyl(0.010, 0.008, 0.09, 8, 0, -0.02, 0.02, mats.screenDark));
        var head = new THREE.Group();
        head.position.set(0, 0.03, 0.02);
        head.rotation.x = -0.58;
        head.add(h.createCyl(0.026, 0.020, 0.075, 12, 0, 0.02, 0, mats.screenDark));
        head.add(h.createCyl(0.022, 0.022, 0.010, 12, 0, 0.060, 0, dch08Mat));
        pg.add(head);
        elecT1Group.add(pg);
        dch08Targets.push(pg);

        var hl = new THREE.Group();
        hl.position.set(sp[0], sp[1] + 0.10, sp[2]);
        hl.rotation.y = sp[3];
        var orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 10), extGlowMat);
        var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.04, 0.92, 16, 1, true), extSoftBeamMat);
        beam.position.set(0, 0.42, -0.04);
        addExteriorHaloMesh(hl, orb);
        addExteriorHaloMesh(hl, beam);
        dch08Halo.add(hl);
      });

      // 4 Đèn LED âm nền hắt sáng thẳng đứng dọc thân cột ngoài T1 (1-A, 2-A, CB1, CB2)
      [
        [0.52, -0.43, 4.36, 0],
        [4.34, -0.43, 4.36, 0],
        [7.72, -0.43, 4.36, 0],
        [11.78, -0.43, 0.56, Math.PI / 4]
      ].forEach(function (ug) {
        var ugNode = new THREE.Group();
        ugNode.position.set(ug[0], ug[1], ug[2]);
        ugNode.rotation.y = ug[3];
        ugNode.userData.partName = dch08Part;
        ugNode.userData.lightMeta = dch08Meta;
        ugNode.userData.lightCode = 'Đ-CH-08';
        ugNode.add(h.createCyl(0.052, 0.052, 0.016, 16, 0, 0, 0, mats.stainless));
        ugNode.add(h.createCyl(0.036, 0.036, 0.018, 16, 0, 0.002, 0, dch08Mat));
        elecT1Group.add(ugNode);
        dch08Targets.push(ugNode);

        // Vệt sáng vàng đứng hắt dọc cột / tường từ -0,42 m lên +2,10 m
        var hCol = new THREE.Group();
        hCol.position.set(ug[0], ug[1] + 0.02, ug[2]);
        hCol.rotation.y = ug[3];
        var colCone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.05, 2.52, 18, 1, true), extSoftBeamMat);
        colCone.position.set(0, 1.26, -0.02);
        var colWash = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 2.48), extGlowMat);
        colWash.position.set(0, 1.24, -0.032);
        addExteriorHaloMesh(hCol, colCone);
        addExteriorHaloMesh(hCol, colWash);
        dch08Halo.add(hCol);
      });

      // 2 Đèn mắt cua nhỏ hai bên bậc cửa ngách (lx = 3,24 & 3,96, y = -0,38, z = 4,60)
      [3.24, 3.96].forEach(function (mx) {
        var mNode = new THREE.Group();
        mNode.position.set(mx, -0.43, 4.60);
        mNode.userData.partName = dch08Part;
        mNode.add(h.createBox(0.06, 0.014, 0.06, 0, 0, 0, mats.screenDark, false));
        mNode.add(h.createBox(0.038, 0.016, 0.038, 0, 0.002, 0, dch08Mat, false));
        elecT1Group.add(mNode);
        var dotGlow = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), extGlowMat);
        dotGlow.position.set(mx, -0.40, 4.60);
        addExteriorHaloMesh(dch08Halo, dotGlow);
      });
      registerLightEntry(dch08Targets[2], dch08Mat, dch08Halo, dch08Meta, dch08Targets);

      // 6) Đ-CH-09: Dải đèn LED thanh nhôm định hình viền diềm ngoài sàn Ban công Tầng 2 (13,51 m · 24VDC IP67 · 120W · 3000K)
      var dch09Mat = mats.warmLamp.clone();
      var dch09Halo = new THREE.Group();
      dch09Halo.visible = false;
      elecT2Group.add(dch09Halo);
      var dch09Part = 'Đ-CH-09: Dải đèn LED thanh nhôm định hình viền ngoài Ban công T2 (13,51m · 24VDC IP67 · 120W · 3000K · CT-CH-03 ⇄ CT-CH-04 Hạt 2 · Lộ CH-05 RCBO 10A)';
      var dch09Meta = {
        code: 'Đ-CH-09', title: 'LED Viền sàn Ban công T2', type: 'Thanh nhôm LED 13,5m (24VDC IP67)', floor: 'T2',
        circuitId: 'CH_BC_STRIP_2WAY', switchCodes: ['CT-CH-04', 'CT-CH-03'], gangLabel: 'Hạt 2 (2 chiều)', breaker: 'CH-05 (Điện chung · Nguồn 24V)'
      };
      var dch09Segs = [];
      function addFasciaLedSegment(x1, z1, x2, z2) {
        var len = Math.hypot(x2 - x1, z2 - z1);
        var ang = Math.atan2(x2 - x1, z2 - z1);
        var cx = (x1 + x2) * 0.5;
        var cz = (z1 + z2) * 0.5;
        var yStrip = -0.095;
        var segG = new THREE.Group();
        segG.position.set(cx, yStrip, cz);
        segG.rotation.y = ang - Math.PI / 2;
        segG.userData.partName = dch09Part;
        segG.userData.lightMeta = dch09Meta;
        segG.userData.lightCode = 'Đ-CH-09';
        // Thanh nhôm U-profile + mặt tán quang phát sáng vàng ấm liền mạch
        segG.add(h.createBox(len, 0.044, 0.022, 0, 0, 0.004, mats.aluminum, true));
        segG.add(h.createBox(len, 0.028, 0.026, 0, 0, 0.012, dch09Mat, false));
        elecT2Group.add(segG);
        dch09Segs.push(segG);

        // Hào quang phát sáng chạy dọc mặt diềm & hắt ấm xuống gầm ban công T2
        var hl = new THREE.Group();
        hl.position.set(cx, yStrip, cz);
        hl.rotation.y = ang - Math.PI / 2;
        var auraBand = new THREE.Mesh(new THREE.BoxGeometry(len + 0.06, 0.14, 0.08), extGlowMat);
        auraBand.position.set(0, 0, 0.03);
        var soffitWash = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.56), extSoftBeamMat);
        soffitWash.rotation.x = Math.PI / 2;
        soffitWash.position.set(0, -0.09, -0.24);
        var downGlow = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.42), extSoftBeamMat);
        downGlow.position.set(0, -0.22, 0.03);
        addExteriorHaloMesh(hl, auraBand);
        addExteriorHaloMesh(hl, soffitWash);
        addExteriorHaloMesh(hl, downGlow);
        dch09Halo.add(hl);
      }
      addFasciaLedSegment(0.02, 5.218, 8.365, 5.218);      // Tuyến 1: Mặt ngõ 8m (dài 8,35 m)
      addFasciaLedSegment(8.365, 5.218, 12.005, 1.578);   // Tuyến 2: Mặt tiền vát 45° (dài 5,15 m)
      // Khối góc nối vát 45° liền mạch tại mũi góc (8.365; -0.095; 5.218)
      var cornerCap = h.createBox(0.045, 0.032, 0.045, 8.365, -0.095, 5.218, dch09Mat, false);
      cornerCap.rotation.y = Math.PI / 8;
      cornerCap.userData.partName = dch09Part;
      elecT2Group.add(cornerCap);
      registerLightEntry(dch09Segs[0], dch09Mat, dch09Halo, dch09Meta, dch09Segs);

      // Đi tuyến ống gen dây điện âm tường cho CT-CH-04, CT-CH-05, Đ-CH-06..09 (nguồn chung MSB-T1 · CH-05 RCBO 10A)
      addWireRoute(elecNetT1Group, [
        [7.56, 1.83, 4.14], [7.56, 3.12, 4.14], [11.48, 3.12, 0.65], [11.48, 1.08, 0.65],
        [11.58, 1.72, 0.73], [11.58, 3.12, 0.73], [8.42, 3.12, 3.89], [8.42, 1.72, 3.89]
      ], 0.0095, mats.pipeMainFeedCyan);
      addWireRoute(elecNetT1Group, [
        [4.46, 3.38, 4.14], [2.96, 3.38, 4.14], [2.96, 1.28, 4.14], [2.98, 1.72, 4.32],
        [3.60, 2.34, 4.18], [3.60, 2.34, 4.32]
      ], 0.0095, mats.pipeMainFeedCyan);
      addWireRoute(elecRoutesT1Group, [
        [11.48, 1.08, 0.65], [11.48, F1_H - 0.10, 0.65]
      ], 0.0095, mats.elecLightWireGold);
      addWireRoute(elecRoutesT2Group, [
        [11.48, F1_H - 0.10, 0.65], [11.98, F1_H - 0.10, 1.58], [8.365, F1_H - 0.10, 5.21]
      ], 0.0095, mats.elecLightWireGold);
      addWireRoute(elecNetT2Group, [
        [6.08, 1.08, 4.20], [6.08, -0.095, 4.20], [6.08, -0.095, 5.21]
      ], 0.0095, mats.elecLightWireGold);

      // =====================================================================
      // 5. HỆ THỐNG CAMERA AN NINH 6 GÓC + TỦ ĐẦU GHI NVR-PoE TẠI GÓC TRỤC B–4 (LẤY NGUỒN TỪ ĐIỆN TỔNG CHUNG CT-CHUNG) + ỐNG GEN Ø20 LUỒN CÁP CAT6 PoE
      // =====================================================================
      var cctvGroup = ctx.groups.cctvGroup || elecT1Group;
      var cctvT1Group = ctx.groups.cctvT1Group || cctvGroup;
      var cctvT2Group = ctx.groups.cctvT2Group || cctvGroup;
      var cctvConesT1Group = ctx.groups.cctvConesT1Group || cctvT1Group;
      var cctvConesT2Group = ctx.groups.cctvConesT2Group || cctvT2Group;
      // Dây tín hiệu & nguồn PoE điều khiển Camera dùng TÔNG MÀU NÓNG (Đỏ hồng Hổ phách #e11d48 / #f59e0b) tách biệt 100% với màu lạnh của đường ống Nước!
      var matCctvConduit = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.34, metalness: 0.16 });
      var matCctvCone = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.10, side: THREE.DoubleSide, depthWrite: false });
      var matIrRing = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.55, roughness: 0.3 });

      function addCctvConduit(targetG, pts, radius) {
        var r = radius || 0.010;
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          targetG.add(h.createSegmentTube(p1, p2, r, matCctvConduit));
        }
      }

      // 5a) TỦ ĐIỀU KHIỂN TRUNG TÂM CAMERA (Giữ nguyên góc Trục B–4: x=10.58, y=1.48, z=0.20, kéo nguồn CH-06 từ Tủ tổng MSB-T1 & dự phòng UPS Cửa cuốn!)
      var nvrBox = new THREE.Group();
      nvrBox.userData.partName = 'Tủ Đầu ghi Camera NVR 8 kênh PoE + Switch PoE 48V (Góc Trục B–4 · Nguồn CH-06 từ MSB-T1 + UPS)';
      nvrBox.position.set(10.58, 1.48, 0.20);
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
      cctvT1Group.add(nvrBox);

      // Nhánh nguồn lưu điện UPS Cửa cuốn dự phòng mất điện về Tủ Đầu ghi NVR-PoE!
      addCctvConduit(cctvT1Group, [[11.35, 2.48, 0.85], [11.02, 2.48, 0.18], [10.76, 2.48, 0.18], [10.76, 1.63, 0.18]], 0.009);

      // 5b) Hàm dựng Camera Thân Trụ Ngoài Trời IP67 (Bullet PoE Camera) & Camera Bán Cầu Trong Nhà (Dome PoE Camera) kèm hộp đế nối dây & nón góc quét
      function buildSecurityCamera(targetCamG, targetConeG, codeName, camX, camY, camZ, lookX, lookY, lookZ, isDome, coneLen) {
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
        coneMesh.raycast = noRaycast;
        targetConeG.add(coneMesh);

        targetCamG.add(cg);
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
        cone360.raycast = noRaycast;
        ptzG.add(cone360);
        cctvT1Group.add(ptzG);
      }
      buildPtz360ShutterCamera(10.32, 3.06, 2.63);
      // 2) CAM-02 (Ngoài trời — Treo gầm Ban công T2 mũi góc gãy tại x=7,86; y=3,28; z=4,86 · Có thẻ nhớ MicroSD gắn liền + PoE): Quét dọc suốt ngõ 8m & Cửa ngách, 0% vướng CN-ĐH-T1 đã nâng cao
      buildSecurityCamera(cctvT1Group, cctvConesT1Group, 'CAM-02: Gầm BC T2 mũi góc gãy quét dọc Mặt ngõ 8m & Cửa ngách — 0% vướng cục nóng ĐH (Có thẻ nhớ MicroSD + PoE IP67)', 7.86, 3.28, 4.86, 1.80, 1.10, 4.95, false, 3.6);
      // Ty treo + bản mã bắt gầm sàn Ban công T2 (+3,430 m) giữ cố định CAM-02
      var cam02Mount = new THREE.Group();
      cam02Mount.userData.partName = 'Giá treo trần CAM-02 bắt gầm sàn Ban công T2 (+3,430 m)';
      cam02Mount.add(h.createBox(0.11, 0.016, 0.11, 7.86, 3.422, 4.86, mats.kDoorWhite, true));
      cam02Mount.add(h.createCyl(0.013, 0.013, 0.15, 10, 7.86, 3.355, 4.86, mats.stainless));
      cctvT1Group.add(cam02Mount);
      // 3) CAM-03 (Ngoài trời — Đầu hồi trái Trục 1 Mặt ngõ 8m · Có thẻ nhớ MicroSD gắn liền + PoE): Quét ngược lại khóa chéo góc chết 100% với CAM-02
      buildSecurityCamera(cctvT1Group, cctvConesT1Group, 'CAM-03: Đầu hồi Trục 1 khóa chéo Mặt ngõ 8m (Có thẻ nhớ MicroSD + PoE IP67)', 0.42, 2.92, 4.34, 6.80, 1.10, 4.95, false, 3.4);
      // 4) CAM-04 (Trong nhà T1 — Dome góc rộng 360° ốp dưới trần thả 600×600 tại +2,98 m góc Trục B–4 · Có thẻ nhớ MicroSD + PoE): Giám sát Khu để xe máy, mặt trong Cửa cuốn & Bảng 4 Công tơ
      buildSecurityCamera(cctvT1Group, cctvConesT1Group, 'CAM-04: Dome góc rộng ốp trần T1 (+2,98m) giám sát Khu để xe & Tủ NVR (Có thẻ nhớ MicroSD + PoE)', 10.92, CEIL_T1_H - 0.02, 0.30, 8.10, 1.00, 2.30, true, 2.6);
      // 5) CAM-05 (Không gian chung T2 — Dome ốp trần giả Sảnh Giữa · Có thẻ nhớ MicroSD + PoE)
      buildSecurityCamera(cctvT2Group, cctvConesT2Group, 'CAM-05: Dome Sảnh chung T2, Cầu thang & Đồng hồ nước (Có thẻ nhớ MicroSD + PoE)', 5.88, F1_H + 2.80, 0.42, 5.05, F1_H + 1.00, 3.10, true, 2.4);
      // 6) CAM-06 (Ngoài trời T2 — Góc gãy Ban công Tầng 2 · Có thẻ nhớ MicroSD + PoE)
      buildSecurityCamera(cctvT2Group, cctvConesT2Group, 'CAM-06: Góc gãy Ban công & Khu phơi Tầng 2 (Có thẻ nhớ MicroSD + PoE IP67)', 7.96, F1_H + 2.74, 4.34, 2.60, F1_H + 1.05, 4.85, false, 3.2);

      // 5c) HỆ THỐNG ỐNG GEN uPVC Ø20 LUỒN CÁP MẠNG ĐỒNG CAT6 PoE (CẤP CẢ NGUỒN 48V + TÍN HIỆU TỪ TỦ NVR GÓC B–4 ĐẾN 6 CAMERA):
      addCctvConduit(cctvT1Group, [[10.58, 1.75, 0.18], [10.58, 3.16, 0.18], [10.92, 3.16, 0.18], [10.92, 3.16, 0.30], [10.92, CEIL_T1_H - 0.02, 0.30]]);
      addCctvConduit(cctvT1Group, [[10.92, 3.16, 0.18], [11.52, 3.16, 0.18], [11.52, 3.14, 1.02], [10.32, 3.14, 2.62]]);
      // - Tuyến dọc tường hậu Trục B -> rẽ vuông góc dọc sườn dầm ra góc CB1 cấp CAM-02 -> chạy thẳng dọc mặt trong tường Trục A cấp CAM-03:
      addCctvConduit(cctvT1Group, [
        [10.58, 3.16, 0.18], [7.82, 3.16, 0.18], [7.82, 3.16, 4.18], [7.86, 3.38, 4.32], [7.86, 3.38, 4.86], [7.86, 3.28, 4.86]
      ]);
      addCctvConduit(cctvT1Group, [
        [7.82, 3.16, 4.18], [0.42, 3.16, 4.18], [0.42, 2.92, 4.18], [0.42, 2.92, 4.34]
      ]);
      // - Tuyến trục đứng lên trên trần giả Sảnh chung Tầng 2 (y = F1_H + 2.88 m) -> cắt tại F1_H - 0.08 tách rõ T1 & T2:
      addCctvConduit(cctvT1Group, [
        [7.82, 3.16, 0.18], [5.88, 3.16, 0.18], [5.88, F1_H - 0.08, 0.18]
      ]);
      addCctvConduit(cctvT2Group, [
        [5.88, F1_H - 0.08, 0.18], [5.88, F1_H + 2.88, 0.18],
        [5.88, F1_H + 2.88, 0.42], [5.88, F1_H + 2.80, 0.42]
      ]);
      addCctvConduit(cctvT2Group, [
        [5.88, F1_H + 2.88, 0.18], [6.18, F1_H + 2.88, 0.18], [6.18, F1_H + 2.88, 4.18],
        [7.96, F1_H + 2.88, 4.18], [7.96, F1_H + 2.74, 4.18], [7.96, F1_H + 2.74, 4.34]
      ]);

      // 6. HỆ THỐNG CHỐNG SÉT TRỰC TIẾP & TIẾP ĐỊA THÉP MẠ KẼM NHÚNG NÓNG (TCVN 9385:2012 · TCVN 5408:2007 ≥80µm · Rđ ≤ 10 Ω):
      var matGalvSteel = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.82 });
      var matBitumen = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75, metalness: 0.10 });
      var matLightningPipe = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.25 });
      var matTestBox = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.2 });

      // 6a) Tính chính xác bề mặt tôn 3 lớp & sống úp nóc (đồng bộ 100% với roof-ceiling.js, 0% đi ẩn dưới tôn, 0% đi chơ vơ):
      var Y_EAVE_TRUSS = 3.15 + 0.09; // 3.24 m
      var Z_EAVE_ROOF = 5.21;
      var SLOPE_M1 = 0.215;
      var X_HIP_APEX = 7.18;
      var CHAMFER_SUM = 13.57;
      var Y_RIDGE_TRUSS = Y_EAVE_TRUSS + Z_EAVE_ROOF * SLOPE_M1; // 4.36015 m
      var H_SHEET_OFF = 0.095;
      function yRoofPlane1(z) {
        return Y_EAVE_TRUSS + (Z_EAVE_ROOF - z) * SLOPE_M1;
      }
      function yRoofPlane2(x, z) {
        return Y_EAVE_TRUSS + (Y_RIDGE_TRUSS - Y_EAVE_TRUSS) * ((CHAMFER_SUM - (x + z)) / (CHAMFER_SUM - X_HIP_APEX));
      }
      function yBackRidgeCapTop(x) {
        if (x <= X_HIP_APEX) {
          return yRoofPlane1(0.02) + H_SHEET_OFF + 0.06 + 0.045; // ~4.556 m (ngang trên sống úp nóc Mặt mái 1)
        }
        return yRoofPlane2(x, 0.02) + H_SHEET_OFF + 0.06 + 0.0457; // Dốc bám sát sống úp nóc Mặt mái 2 (~3.818 m tại x=11.40)
      }
      function yLeftRibTop(z) {
        return yRoofPlane1(z) + H_SHEET_OFF + 0.068; // Đỉnh gân sóng dương đầu tiên hồi trái (rx=0.16)
      }

      function addRodPath(parentG, pts, radius, mat, partName) {
        var cg = new THREE.Group();
        if (partName) cg.userData.partName = partName;
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          cg.add(h.createSegmentTube(p1, p2, radius, mat));
          if (i > 0) {
            var jt = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.18, 10, 8), mat);
            jt.position.copy(p1);
            cg.add(jt);
          }
        }
        parentG.add(cg);
        return cg;
      }

      // 3 Kim thu sét Franklin bằng thép tròn đặc mạ kẽm nhúng nóng D16 dài 1,0m dọc đỉnh sống úp nóc Trục B (z=0.02):
      var chamferRidgeTiltZ = -Math.atan((Y_RIDGE_TRUSS - Y_EAVE_TRUSS) / (CHAMFER_SUM - X_HIP_APEX));
      var rodXs = [
        { x: 0.30, tiltZ: 0, label: 'Kim thu sét #1 (Đầu hồi trái Trục 1-B · Đặt trên sống úp nóc · Thép D16×1,0m · TCVN 9385:2012)' },
        { x: 7.18, tiltZ: 0, label: 'Kim thu sét #2 (Đỉnh sống nóc chéo Trục 3-B · Thép D16×1,0m · TCVN 9385:2012)' },
        { x: 11.40, tiltZ: chamferRidgeTiltZ, label: 'Kim thu sét #3 (Đầu phải Trục 4-B · Ôm sát sống nóc mái vát · Thép D16×1,0m · TCVN 9385:2012)' }
      ];
      rodXs.forEach(function (r) {
        var rg = new THREE.Group();
        rg.userData.partName = r.label;
        rg.position.set(r.x, yBackRidgeCapTop(r.x), 0.02);
        // Đế kẹp Inox + đệm EPDM ôm khít sống úp nóc (xoay theo độ dốc mái vát đối với Kim #3)
        var saddle = h.createBox(0.12, 0.048, 0.12, 0, 0.016, 0, mats.stainless, true);
        saddle.rotation.z = r.tiltZ;
        rg.add(saddle);
        // Trụ đỡ + Kim thu sét thép tròn đặc mạ kẽm D16 dựng thẳng đứng 1,0m
        rg.add(h.createCyl(0.012, 0.016, 0.92, 12, 0, 0.48, 0, matGalvSteel));
        // Đầu mũi nhọn thu sét
        var tip = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.12, 12), matGalvSteel);
        tip.position.set(0, 1.00, 0);
        rg.add(tip);
        elecRoofLightningGroup.add(rg);
      });

      // 6b) Dây thu sét đỉnh nóc (Thép tròn mạ kẽm D12 đi nổi +80mm trên sống úp nóc, gãy khúc tại Kim #2 x=7.18 bám sát mái vát xuống Kim #3) + Chân đỡ Inox:
      addRodPath(
        elecRoofLightningGroup,
        [
          [0.30, yBackRidgeCapTop(0.30) + 0.08, 0.02],
          [7.18, yBackRidgeCapTop(7.18) + 0.08, 0.02],
          [11.40, yBackRidgeCapTop(11.40) + 0.08, 0.02]
        ],
        0.008,
        matGalvSteel,
        'Dây thu sét đỉnh nóc (Thép mạ kẽm D12 đi nổi +80mm trên sống úp nóc, gãy khúc bám sát mái chéo nối 3 kim)'
      );
      [1.65, 3.05, 4.45, 5.85, 8.24, 9.30, 10.35].forEach(function (cx) {
        var yCap = yBackRidgeCapTop(cx);
        var postGroup = new THREE.Group();
        postGroup.userData.partName = 'Chân đỡ Inox 304 + đệm EPDM cao 80mm kẹp dây D12 trên sống úp nóc';
        postGroup.add(h.createBox(0.044, 0.010, 0.044, cx, yCap + 0.005, 0.02, matBitumen, false));
        postGroup.add(h.createCyl(0.006, 0.008, 0.080, 8, cx, yCap + 0.042, 0.02, mats.stainless));
        postGroup.add(h.createBox(0.032, 0.024, 0.028, cx, yCap + 0.080, 0.02, mats.stainless, false));
        elecRoofLightningGroup.add(postGroup);
      });
      // Thanh liên kết đẳng thế ngắn nối hệ thu sét vào khung vì kèo thép mái K1 (TCVN 9385:2012):
      addRodPath(
        elecRoofLightningGroup,
        [
          [0.16, yBackRidgeCapTop(0.30) + 0.02, 0.05],
          [0.11, yRoofPlane1(0.07), 0.07]
        ],
        0.007,
        matGalvSteel,
        'Dây liên kết đẳng thế hệ thu sét với khung thép vì kèo mái K1 (TCVN 9385:2012)'
      );

      // 6c) Tuyến dây thoát sét đi NỔI TRÊN MẶT MÁI TÔN (+85mm trên gân sóng dương đầu tiên x=0.16) -> vòng mép diềm (0% đục tôn PU) -> ống cứng uPVC Ø32 góc 1-A:
      addRodPath(
        elecRoofLightningGroup,
        [
          [0.30, yBackRidgeCapTop(0.30) + 0.08, 0.02],
          [0.16, yBackRidgeCapTop(0.30) + 0.08, 0.02],
          [0.16, yLeftRibTop(0.18) + 0.085, 0.18],
          [0.16, yLeftRibTop(4.34) + 0.085, 4.34],
          [-0.028, yLeftRibTop(4.34) + 0.085, 4.34],
          [-0.028, yRoofPlane1(4.34) + H_SHEET_OFF - 0.055, 4.34],
          [0.068, yRoofPlane1(4.34) + H_SHEET_OFF - 0.055, 4.34],
          [0.08, 3.28, 4.34]
        ],
        0.008,
        matGalvSteel,
        'Dây dẫn sét thép tròn mạ kẽm D12 đi NỔI +85mm trên sóng dương mái tôn -> vòng mép diềm (0% đục tôn PU) vào ống uPVC Ø32 góc 1-A'
      );
      [0.65, 1.56, 2.48, 3.40, 4.26].forEach(function (cz) {
        var yRib = yLeftRibTop(cz);
        var stand = new THREE.Group();
        stand.userData.partName = 'Chân đỡ Inox cao 85mm + đệm cao su EPDM chống dột bắt sóng dương mái tôn';
        stand.add(h.createBox(0.044, 0.010, 0.044, 0.16, yRib + 0.005, cz, matBitumen, false));
        stand.add(h.createCyl(0.006, 0.008, 0.082, 8, 0.16, yRib + 0.044, cz, mats.stainless));
        stand.add(h.createBox(0.032, 0.024, 0.032, 0.16, yRib + 0.085, cz, mats.stainless, false));
        elecRoofLightningGroup.add(stand);
      });
      elecRoofLightningGroup.add(h.createBox(0.036, 0.024, 0.034, 0.04, yLeftRibTop(4.34) + 0.04, 4.34, mats.stainless, false));

      var downUpper = h.createCyl(0.018, 0.018, 3.30, 10, 0.08, 1.65, 4.34, matLightningPipe);
      downUpper.userData.partName = 'Dây thoát sét Tầng 2 (Ống cứng uPVC Ø32×2mm luồn thép tròn mạ kẽm D12 góc Trục 1-A mặt ngõ 8m · Đai Inox a=1,0m)';
      elecT2Group.add(downUpper);
      [1.00, 2.20].forEach(function (cy) {
        elecT2Group.add(h.createBox(0.060, 0.026, 0.045, 0.08, cy, 4.325, mats.stainless, false));
      });

      // 6d) Dây thoát sét Tầng 1 + Hộp kiểm tra tiếp địa IP65 (+1,40m từ nền ngõ) + Bãi 3 cọc thép góc mạ kẽm V63×63×6×2,5m sát chân tường 19cm (gắn vào elecT1Group):
      var downLower = h.createCyl(0.018, 0.018, F1_H + 0.44, 10, 0.08, (F1_H - 0.44) / 2, 4.34, matLightningPipe);
      downLower.userData.partName = 'Dây thoát sét Tầng 1 góc 1-A mặt ngõ 8m (Ống cứng uPVC Ø32×2mm luồn thép tròn mạ kẽm D12 xuống bãi cọc)';
      elecT1Group.add(downLower);
      [0.30, 2.10, 3.10].forEach(function (cy) {
        elecT1Group.add(h.createBox(0.060, 0.026, 0.045, 0.08, cy, 4.325, mats.stainless, false));
      });

      var testBox = h.createBox(0.16, 0.21, 0.10, 0.09, 0.95, 4.36, matTestBox, true);
      testBox.userData.partName = 'Hộp kiểm tra tiếp địa #1 IP65 góc 1-A (+1,40m nền ngõ · BÃI #1 ĐỘC LẬP chuyên thoát sét trực tiếp mái · Cầu lập là mạ kẽm 40×4 + 2 bu-lông Inox M10 · Cách ly 100% khỏi PE nhà)';
      elecT1Group.add(testBox);

      var earthGroup = new THREE.Group();
      earthGroup.userData.partName = 'Bãi Tiếp địa #1 Độc lập — Chống sét trực tiếp mái (Thép mạ kẽm sát chân tường 19cm · z=4,50m · 0% lấn vỉa hè · 3 Cọc V63×63×6×2,5m tại x=1,35; 4,40; 7,45 · a=3,05m · Lập là 40×4 · Rđ1≈6,8Ω ≤ 10 Ω · Cách ly hoàn toàn khỏi PE/SPD trong nhà)';
      // Thanh lập là thép dẹt mạ kẽm 40×4mm chôn sâu -0,70m từ nền ngõ (y = -1,15m) cách tường 19cm tại z = 4,50m (lọt trong Hố ga & né Đài DC1–DC3)
      earthGroup.add(h.createBox(0.012, 0.040, 0.18, 0.08, -0.44, 4.41, matGalvSteel, true));
      earthGroup.add(h.createBox(0.010, 0.71, 0.040, 0.08, -0.795, 4.50, matGalvSteel, true));
      earthGroup.add(h.createBox(7.42, 0.040, 0.010, 3.76, -1.15, 4.50, matGalvSteel, true));
      // 3 Cọc tiếp địa thép góc chữ V mạ kẽm nhúng nóng V63×63×6mm dài 2,50m đóng âm đất (z = 4,50m; y = -1,15 -> -3,65m) + bọc Bitum nóng mối hàn
      [1.35, 4.40, 7.45].forEach(function (cx) {
        earthGroup.add(h.createBox(0.063, 2.50, 0.008, cx, -2.40, 4.50 - 0.0275, matGalvSteel, true));
        earthGroup.add(h.createBox(0.008, 2.50, 0.063, cx - 0.0275, -2.40, 4.50, matGalvSteel, true));
        earthGroup.add(h.createBox(0.10, 0.075, 0.075, cx, -1.15, 4.50, matBitumen, true));
      });
      elecT1Group.add(earthGroup);

      // 6e) BÃI TIẾP ĐỊA #2 ĐỘC LẬP — AN TOÀN ĐIỆN (PE) & CHỐNG SÉT LAN TRUYỀN (SPD) ÂM NỀN KHU VÁT TAM GIÁC PHÒNG KHÁCH
      //     (CỌC THÉP MẠ ĐỒNG ẤN ĐỘ D16×2,4M ≥254µm + CÁP ĐỒNG TRẦN M50 + 04 MỐI HÀN HÓA NHIỆT · TCVN 7447-5-54:2015 · IEC 60364-5-534 · Rđ2 ≈ 3,2 Ω ≤ 4,0 Ω)
      //     Đã NGẮT BỎ hoàn toàn tuyến dây PE 1×16mm² dài 7,8m từ góc 1-A về MSB-T1 để không bị sét mái dội ngược vào thiết bị điện trong nhà!
      var matPeWire = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.45, metalness: 0.15 });
      var matGemSoil = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88, metalness: 0.05, transparent: true, opacity: 0.45 });
      var matCopperClad = new THREE.MeshStandardMaterial({ color: 0xc26a32, roughness: 0.30, metalness: 0.85 });
      var matCadweld = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.40, metalness: 0.72 });

      var earth2Group = new THREE.Group();
      earth2Group.userData.partName = 'Bãi Tiếp địa #2 Độc lập — An toàn điện PE & SPD (Cọc thép mạ đồng D16×2,4m ≥254µm · Âm nền Khu vát tam giác PK · 3 cọc D16×2,4m + Cáp đồng trần M50 + 4 mối hàn hóa nhiệt + 50kg GEM · Rđ2≈3,2Ω ≤ 4,0 Ω · Cách Bãi #1: 2,17m)';
      var tdPts = [
        { code: 'TĐ-1', x: 8.30, z: 2.50 },
        { code: 'TĐ-2', x: 8.20, z: 0.78 },
        { code: 'TĐ-3', x: 10.05, z: 0.78 }
      ];
      // 3 Cọc thép mạ đồng D16×2,40m đóng từ cốt rãnh y=-1,05m xuống -3,45m + bầu vữa hóa chất GEM Ø180mm + mối hàn hóa nhiệt
      tdPts.forEach(function (tp) {
        var gemCol = h.createCyl(0.09, 0.09, 2.40, 12, tp.x, -2.25, tp.z, matGemSoil);
        gemCol.userData.partName = tp.code + ': Cọc thép mạ đồng Ấn Độ D16×2,4m (≥254µm) + Hàn hóa nhiệt + Khoan mồi GEM Ø180mm (Cốt -1,05 → -3,45 m · Bãi #2 Tam giác PK)';
        earth2Group.add(gemCol);
        earth2Group.add(h.createCyl(0.012, 0.012, 2.40, 12, tp.x, -2.25, tp.z, matCopperClad));
        earth2Group.add(h.createCyl(0.028, 0.028, 0.06, 10, tp.x, -1.05, tp.z, matCadweld));
      });
      // Mạch vòng tam giác khép kín bằng cáp đồng trần M50 ở cốt y=-1,05m (chu vi 6,05 m)
      addRodPath(
        earth2Group,
        [
          [8.30, -1.05, 2.50],
          [8.20, -1.05, 0.78],
          [10.05, -1.05, 0.78],
          [8.30, -1.05, 2.50]
        ],
        0.014,
        matCopperClad,
        'Mạch vòng tam giác khép kín Bãi #2 (Cáp đồng trần M50 · Cốt -1,05m · 04 Mối hàn hóa nhiệt + 50kg GEM)'
      );
      elecT1Group.add(earth2Group);

      // Tuyến cáp đồng trần M50 dẫn lên từ TĐ-1 âm lớp cát tôn nền (y=-0,32m > đỉnh GM-Vát -0,45m) -> xuyên Sleeve uPVC Ø42 lên HKT-TĐ2 (7,56; +0,30; 4,145)
      addRodPath(
        elecT1Group,
        [
          [8.30, -1.05, 2.50],
          [8.30, -0.32, 2.50],
          [7.56, -0.32, 3.24],
          [7.56, -0.32, 4.145],
          [7.56, 0.24, 4.145]
        ],
        0.012,
        matCopperClad,
        'Tuyến cáp đồng trần M50 luồn ống uPVC từ cọc TĐ-1 âm lớp cát tôn nền (-0,32m, né 100% GM-Vát) xuyên Sleeve uPVC Ø42 lên HKT-TĐ2'
      );
      // Ống lồng chờ xuyên bê tông lót nền T1 (Sleeve uPVC Ø42) tại chân tường dưới MSB-T1
      var peSleeve = h.createCyl(0.022, 0.022, 0.28, 12, 7.56, -0.08, 4.145, matLightningPipe);
      peSleeve.userData.partName = 'Ống lồng chờ Sleeve uPVC Ø42 bảo vệ cáp đồng trần M50 xuyên sàn lót nền T1 lên HKT-TĐ2';
      elecT1Group.add(peSleeve);

      // Hộp kiểm tra tiếp địa & Cầu đồng nối đất chính MET HKT-TĐ2 (180×220×90 mm · Âm tường tại x=7,56; y=+0,30; z=4,145 dưới thẳng MSB-T1)
      var hktTd2 = new THREE.Group();
      hktTd2.userData.partName = 'HKT-TĐ2: Hộp kiểm tra tiếp địa & Cầu đồng nối đất chính MET (180×220×90 mm · H=+0,30m dưới MSB-T1 · Khớp Test Link 2 bu-lông Inox M10 & Cốt đồng M50/M16 đồng chất không ăn mòn)';
      hktTd2.position.set(7.56, 0.30, 4.145);
      hktTd2.rotation.y = Math.PI;
      hktTd2.add(h.createBox(0.18, 0.22, 0.072, 0, 0, 0, matTestBox, true));
      hktTd2.add(h.createBox(0.145, 0.185, 0.012, 0, 0, 0.035, mats.glass, false));
      hktTd2.add(h.createBox(0.042, 0.068, 0.010, 0, -0.042, 0.022, matCopperClad, false)); // Đầu cốt cáp đồng M50 phía dưới
      hktTd2.add(h.createBox(0.105, 0.030, 0.012, 0, 0.028, 0.022, matCopperClad, false));  // Cầu đồng nối đất chính MET đặt trên sứ cách điện
      hktTd2.add(h.createCyl(0.012, 0.012, 0.022, 10, 0, 0.052, 0.024, mats.stainless)); // Đầu cốt đồng 16-10 bấm dây PE 1×16
      [-0.028, 0.028].forEach(function (bx) {
        var bolt = h.createCyl(0.008, 0.008, 0.018, 8, bx, -0.006, 0.028, mats.stainless);
        bolt.rotation.x = Math.PI / 2;
        hktTd2.add(bolt);
      });
      elecT1Group.add(hktTd2);

      // Dây thoát xung SPD & PE chính (Cu/PVC 1×16mm² Xanh–Vàng luồn ống cứng uPVC Ø25) đi THẲNG ĐỨNG SIÊU NGẮN (0,85m) từ HKT-TĐ2 lên Thanh PE đáy MSB-T1
      addRodPath(
        elecT1Group,
        [
          [7.56, 0.38, 4.145],
          [7.56, 1.09, 4.145]
        ],
        0.010,
        matPeWire,
        'Dây thoát xung SPD & PE chính (Cu/PVC 1×16mm² Xanh–Vàng luồn ống uPVC Ø25) bấm cốt đồng 16-10 đi THẲNG ĐỨNG siêu ngắn 0,85m từ Cầu đồng MET HKT-TĐ2 (+0,30m) lên Thanh PE đáy tủ tổng MSB-T1'
      );
    }
  };
})(window.House3D);
