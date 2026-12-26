/**
 * MÔ-ĐUN PHẦN CƠ — CẤP THOÁT NƯỚC & THÔNG GIÓ (MECHANICAL / PLUMBING / HVAC):
 * - 2 Hộp kỹ thuật đứng HKT1 & HKT2 né dầm, cột, đài cọc
 * - Bể tự hoại 3 ngăn BTCT (Bể phốt), Hố ga ngõ 8m, Bẫy mỡ inox chậu bếp
 * - Téc nước Inox 1500L trên nóc WC Phòng 1
 * - Tuyến ống thoát phân Ø110 (Đỏ cam), thoát nước xám & ống mưa Ø90 (Xanh lá / Cổ vịt)
 * - Tuyến ống cấp nước sạch PPR Ø34/Ø25 (Xanh dương)
 * - Hệ ống thông gió / hút mùi bếp Ø150 & hút mùi WC T1, WC P1, WC P2 Ø110
 * - Phễu thu sàn & Mũi tên độ dốc thoát nước sàn WC
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.mechanical = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var g = ctx.groups;

      var F1_H = C.F1_H;
      var Y_ROOF2 = C.Y_ROOF2;
      var WC1_H = C.WC1_H;
      var WC2_H = C.WC2_H;

      var mepGroup = g.mepGroup;
      var mepT1Group = g.mepT1Group || mepGroup;
      var mepT2Group = g.mepT2Group || mepGroup;
      var mepUnderSlabT2Group = g.mepUnderSlabT2Group || mepT2Group;
      var mechT1Group = g.mechT1Group;
      var mechT2Group = g.mechT2Group;
      var exhaustT1Group = g.exhaustT1Group || mechT1Group;
      var exhaustT2Group = g.exhaustT2Group || mechT2Group;
      var wc2TankGroup = g.wc2TankGroup;
      var slopesT1Group = g.slopesT1Group;
      var slopesT2Group = g.slopesT2Group;
      var cabDoors = ctx.refs.cabinetDoors = ctx.refs.cabinetDoors || [];

      function addPipeRouteTo(targetG, pts, radius, mat) {
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          targetG.add(h.createSegmentTube(p1, p2, radius, mat));
          if (i > 0) {
            var joint = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.18, 10, 8), mat);
            joint.position.copy(p1);
            targetG.add(joint);
          }
        }
      }

      function addPipeRouteT1(pts, radius, mat) {
        addPipeRouteTo(mepT1Group, pts, radius, mat);
      }

      function addPipeRouteT2(pts, radius, mat) {
        addPipeRouteTo(mepT2Group, pts, radius, mat);
      }

      function addPipeRoute(pts, radius, mat) {
        addPipeRouteTo(mepT1Group, pts, radius, mat);
      }

      function addExhaustPipePath(parentG, pts) {
        var r = 0.05;
        for (var i = 0; i < pts.length - 1; i++) {
          var p1 = new THREE.Vector3(pts[i][0], pts[i][1], pts[i][2]);
          var p2 = new THREE.Vector3(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2]);
          parentG.add(h.createSegmentTube(p1, p2, r, mats.exhaustCyan));
          if (i > 0) {
            var elbow = new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 10, 8), mats.exhaustCyan);
            elbow.position.copy(p1);
            parentG.add(elbow);
          }
        }
        var last = pts[pts.length - 1];
        // Chụp thông gió Inox ngoài mặt tường có vành bích + mũ chắn mưa hở đáy & 3 nan lá chớp thoát gió (không bị kín như nắp bịt!)
        var hoodG = new THREE.Group();
        hoodG.userData.partName = 'Chụp thông gió Inox chắn mưa có nan chớp 1 chiều (Thuộc nhóm 🌬️ Thông gió & Điều hòa)';
        hoodG.position.set(last[0], last[1], last[2]);
        var wallFlange = h.createCyl(0.082, 0.082, 0.014, 20, 0, 0, 0.005, mats.stainless);
        wallFlange.rotation.x = Math.PI / 2;
        hoodG.add(wallFlange);
        var cowl = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), mats.stainless);
        cowl.position.set(0, 0.010, 0.038);
        cowl.rotation.x = Math.PI * 0.34;
        hoodG.add(cowl);
        [-0.026, 0.0, 0.024].forEach(function (ly) {
          var louver = h.createBox(0.11, 0.008, 0.032, 0, ly - 0.008, 0.032, mats.screenDark, false);
          louver.rotation.x = 0.45;
          hoodG.add(louver);
        });
        parentG.add(hoodG);
      }

      function addSlopeArrows(parentG, drainX, drainZ, sources, yFloor) {
        var ring = new THREE.Mesh(
          new THREE.RingGeometry(0.085, 0.125, 20),
          new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(drainX, yFloor + 0.008, drainZ);
        parentG.add(ring);

        sources.forEach(function (src) {
          var dx = drainX - src[0];
          var dz = drainZ - src[1];
          var len = Math.hypot(dx, dz);
          if (len < 0.18) return;
          var usable = len - 0.14;
          var sh = new THREE.Shape();
          sh.moveTo(0, usable);
          sh.lineTo(0.065, usable - 0.12);
          sh.lineTo(0.022, usable - 0.12);
          sh.lineTo(0.022, 0);
          sh.lineTo(-0.022, 0);
          sh.lineTo(-0.022, usable - 0.12);
          sh.lineTo(-0.065, usable - 0.12);
          sh.closePath();
          var m = new THREE.Mesh(
            new THREE.ShapeGeometry(sh),
            new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide })
          );
          m.rotation.x = -Math.PI / 2;
          m.rotation.z = Math.atan2(-dx, -dz);
          m.position.set(src[0], yFloor + 0.009, src[1]);
          parentG.add(m);
        });
      }

      // Hàm dựng ĐỒNG HỒ NƯỚC ĐIỆN TỬ THÔNG MINH KẾT NỐI WI-FI (Smart Wi-Fi Electronic LCD Water Meter DN15 Ø21):
      // - Đếm xung/siêu âm điện tử chính xác, truyền chỉ số m³ trực tiếp qua Wi-Fi về điện thoại chủ nhà (kèm van điện từ đóng/mở từ xa & cảnh báo rò rỉ)
      // - BẮT BUỘC CÓ ĐỦ 2 VAN KHÓA BI ĐỒNG + 2 RẮC-CO Ở CẢ HAI ĐẦU (TRƯỚC & SAU ĐỒNG HỒ) để tháo bảo trì/thay pin không chảy ngược nước!
      function buildWaterMeter(parentG, x, y, z, rotY) {
        var mg = new THREE.Group();
        mg.userData.partName = 'Đồng hồ nước điện tử thông minh kết nối Wi-Fi (Màn LCD + Báo chỉ số qua điện thoại + 2 Van khóa bi 2 đầu)';
        mg.position.set(x, y, z);
        mg.rotation.y = rotY || 0;
        // Thân ống đo lưu lượng đồng/inox + 2 Rắc-co tháo lắp nhanh hai đầu (-0.064 & +0.064)
        var bodyPipe = h.createCyl(0.016, 0.016, 0.30, 12, 0, 0, 0, mats.braceRod);
        bodyPipe.rotation.z = Math.PI / 2;
        mg.add(bodyPipe);
        mg.add(h.createCyl(0.025, 0.025, 0.022, 10, -0.064, 0, 0, mats.braceRod)); // Rắc-co đầu vào
        mg.add(h.createCyl(0.025, 0.025, 0.022, 10, 0.064, 0, 0, mats.braceRod));  // Rắc-co đầu ra
        // Hộp đầu đọc Điện tử IoT Wi-Fi chống nước IP68 + Màn hình LCD kỹ thuật số sáng xanh + Đèn LED báo sóng Wi-Fi & Ăng-ten thu phát gọn
        mg.add(h.createBox(0.088, 0.064, 0.062, 0, 0.018, 0.006, mats.elecPanelMat, true));
        mg.add(h.createBox(0.064, 0.032, 0.010, -0.006, 0.022, 0.035, mats.waterSurfaceMat, false)); // Màn hình LCD hiển thị số m³
        mg.add(h.createBox(0.010, 0.010, 0.012, 0.032, 0.032, 0.035, mats.pipeWasteGreen, false));   // Đèn LED xanh báo kết nối Wi-Fi Online
        mg.add(h.createBox(0.010, 0.008, 0.012, 0.032, 0.014, 0.035, mats.pipeSoilRed, false));      // Đèn xung lưu lượng
        mg.add(h.createCyl(0.004, 0.005, 0.048, 8, 0.036, 0.068, 0.016, mats.screenDark));           // Ăng-ten Wi-Fi mini gắn đầu đồng hồ
        // VAN KHÓA BI SỐ 1 (Đầu vào trước đồng hồ - tay gạt đỏ) & VAN KHÓA BI SỐ 2 (Đầu ra sau đồng hồ - tay gạt đỏ chống chảy ngược khi tháo!)
        [-0.114, 0.114].forEach(function (vx) {
          mg.add(h.createCyl(0.022, 0.022, 0.036, 10, vx, 0, 0, mats.stainless));          // Thân van bi đồng mạ
          mg.add(h.createCyl(0.008, 0.008, 0.026, 8, vx, 0.022, 0, mats.stainless));       // Trục van
          mg.add(h.createBox(0.056, 0.012, 0.016, vx + 0.012, 0.034, 0.008, mats.pipeSoilRed, false)); // Tay gạt khóa bi
        });
        parentG.add(mg);
      }

      // Hàm dựng NẮP THĂM ÂM SÀN INOX 304 LÁT ĐÁ 600 × 600 MM CHUẨN KỸ THUẬT (trả về Group để ẩn/hiện đồng bộ khi đổi phương án!)
      function buildTileInlayHatch600(cx, cz, borderMat, targetParent) {
        var hg = new THREE.Group();
        hg.userData.partName = 'Nắp thăm âm sàn Inox 304 lát đá 600×600mm có gioăng cao su kín mùi';
        hg.position.set(cx, 0.016, cz);
        // Khung bao Inox 304 âm sàn 600 × 600 mm + Gioăng cao su đen kín mùi
        hg.add(h.createBox(0.60, 0.010, 0.60, 0, 0, 0, mats.stainless, true));
        hg.add(h.createBox(0.576, 0.012, 0.576, 0, 0.001, 0, borderMat || mats.screenDark, false));
        // Viên đá 600×600 lát âm bên trong khay nắp thăm (đồng bộ luôn với màu đá sàn đang chọn!)
        hg.add(h.createBox(0.556, 0.014, 0.556, 0, 0.003, 0, mats.floorTile, true));
        // 2 Quai móc nâng âm Inox ở hai mép nắp thăm
        hg.add(h.createBox(0.055, 0.016, 0.018, -0.21, 0.004, 0, mats.stainless, true));
        hg.add(h.createBox(0.055, 0.016, 0.018, 0.21, 0.004, 0, mats.stainless, true));
        (targetParent || g.archT1Group).add(hg);
        return hg;
      }

      // 1. Hộp kỹ thuật đứng HKT1 (sát trái Cột 2-B) & HKT2 (góc trái WC P2, ngoài Đài DC2) — Tách riêng đoạn Tầng 1 & Tầng 2
      var hkt1T1 = h.createBox(0.22, F1_H, 0.22, 4.01, F1_H / 2, 0.33, mats.shaftBoxMat, true);
      hkt1T1.userData.partName = 'Hộp kỹ thuật đứng HKT1 — Đoạn Tầng 1 (x=4,01m, z=0,33m · Né Cột 2-B)';
      mepT1Group.add(hkt1T1);
      var hkt1T2 = h.createBox(0.22, WC1_H, 0.22, 4.01, F1_H + WC1_H / 2, 0.33, mats.shaftBoxMat, true);
      hkt1T2.userData.partName = 'Hộp kỹ thuật đứng HKT1 — Đoạn Tầng 2 (x=4,01m, z=0,33m · Trục Téc 1500L)';
      mepT2Group.add(hkt1T2);

      var hkt2T1 = h.createBox(0.22, F1_H, 0.22, 6.41, F1_H / 2, 0.33, mats.shaftBoxMat, true);
      hkt2T1.userData.partName = 'Hộp kỹ thuật đứng HKT2 — Đoạn Tầng 1 (x=6,41m, z=0,33m · Ngoài Đài DC2)';
      mepT1Group.add(hkt2T1);
      var hkt2T2 = h.createBox(0.22, WC2_H, 0.22, 6.41, F1_H + WC2_H / 2, 0.33, mats.shaftBoxMat, true);
      hkt2T2.userData.partName = 'Hộp kỹ thuật đứng HKT2 — Đoạn Tầng 2 (x=6,41m, z=0,33m · Góc trái WC P2)';
      mepT2Group.add(hkt2T2);

      // 2. TÁCH RIÊNG BỂ PHỐT 3 NGĂN & BỂ NƯỚC NGẦM RA KHỎI PHẦN KẾT CẤU (g.underTanksGroup — Khi tắt Kết cấu vẫn hiển thị rõ 2 Bể ngầm!):
      var underTanksGroup = g.underTanksGroup || g.structExistGroup;
      // 2a) Bể phốt 3 ngăn BTCT (Hạ nhẹ cốt tâm xuống y = -1.12m để đón tuyến ống xí phân tầng dưới y = -0.68..-0.78m, tuyệt đối không chạm ống nước xám!):
      var septicBoxG = new THREE.Group();
      septicBoxG.userData.partName = 'Bể phốt 3 ngăn BTCT (1,80×2,40×1,10m · Tách lớp riêng hiển thị ngay cả khi ẩn Kết cấu)';
      septicBoxG.add(h.createBox(1.80, 1.10, 2.40, 3.14, -1.12, 2.14, mats.septicMat, true));
      septicBoxG.add(h.createBox(0.08, 1.00, 2.30, 3.34, -1.12, 2.14, mats.stairConcrete, false));
      septicBoxG.add(h.createBox(0.68, 1.00, 0.08, 3.69, -1.12, 2.14, mats.stairConcrete, false));
      underTanksGroup.add(septicBoxG);
      buildTileInlayHatch600(2.70, 1.50, mats.septicMat, underTanksGroup);

      // Đầu chờ nút bịt ren Inox Ø114 hút bể phốt từ ngoài ngõ (dời sang x=2.36, z=4.38 nhường chỗ phễu xả ống mưa #2 tại x=2.76!)
      var septicCleanout = new THREE.Group();
      septicCleanout.userData.partName = 'Đầu chờ nút bịt ren Inox Ø114 ngoài ngõ để hút Bể phốt từ bên ngoài (Không cần mở nắp sàn trong nhà)';
      septicCleanout.position.set(2.36, -0.42, 4.38);
      septicCleanout.add(h.createBox(0.16, 0.028, 0.16, 0, 0, 0, mats.stainless, true));
      septicCleanout.add(h.createCyl(0.052, 0.052, 0.034, 16, 0, 0.006, 0, mats.braceRod));
      g.archT1Group.add(septicCleanout);
      addPipeRoute([[2.36, -0.44, 4.38], [2.36, -0.82, 3.65], [2.72, -1.42, 1.62]], 0.048, mats.pipeSoilRed);

      // 2b) Bể nước sạch ngầm BTCT ~4,6 m³ (Tách lớp riêng khỏi Kết cấu để khi ẩn Kết cấu vẫn hiển thị rõ cả Bể nước & Bể phốt):
      var cleanTankWrap = new THREE.Group();
      cleanTankWrap.userData.partName = 'Bể nước sạch ngầm BTCT ~4,6 m³ (Tách lớp riêng độc lập với Kết cấu)';
      cleanTankWrap.add(h.createBox(1.40, 1.25, 2.60, 5.74, -1.10, 2.52, mats.waterTankMat, true));
      cleanTankWrap.add(h.createBox(1.24, 0.86, 2.44, 5.74, -1.22, 2.52, mats.waterSurfaceMat, false));
      cleanTankWrap.add(h.createBox(0.60, 0.04, 0.60, 5.70, -0.46, 2.10, mats.stainless, true));
      buildTileInlayHatch600(5.70, 2.10, mats.waterTankMat, cleanTankWrap);
      underTanksGroup.add(cleanTankWrap);
      ctx.refs.cleanTankWrap = cleanTankWrap;

      // Cụm van phao cơ đầu vào Bể nước ngầm
      mepT1Group.add(h.createCyl(0.08, 0.08, 0.08, 12, 5.88, -0.68, 3.60, mats.pipeHotOrange));

      // HỘP KỸ THUẬT MÁY BƠM HÚT BỂ NGẦM ĐẶT GỌN DƯỚI CHÂN CẦU THANG VẾ 1 (x=4.60, z=1.38, cửa mở hướng -X ra lối đi):
      // -> NHƯỜNG TRỌN VẸN KHÔNG GIAN GẦM CAO VẾ 2 (x=5.30..6.65m) ĐỂ XẾP GỌN 2 XE MÁY!
      var pumpBoxG = new THREE.Group();
      pumpBoxG.userData.partName = 'Hộp kỹ thuật Máy bơm hút bể ngầm bố trí dưới chân cầu thang Vế 1 (x=4,60m, z=1,38m · Cửa mở hướng trái, nhường gầm xếp 2 xe máy!)';
      pumpBoxG.position.set(4.60, 0.015, 1.38);
      pumpBoxG.rotation.y = -Math.PI / 2;
      pumpBoxG.add(h.createBox(0.56, 0.055, 0.44, 0, 0.0275, 0, mats.stairRiser, true));           // Bệ gạch chống ẩm cao 5,5 cm
      pumpBoxG.add(h.createBox(0.045, 0.388, 0.44, -0.2575, 0.249, 0, mats.wallInner, true));      // Vách trái hộp bơm
      pumpBoxG.add(h.createBox(0.045, 0.388, 0.44, 0.2575, 0.249, 0, mats.wallInner, true));       // Vách phải hộp bơm
      pumpBoxG.add(h.createBox(0.47, 0.388, 0.045, 0, 0.249, -0.1975, mats.wallInner, true));      // Vách sau
      pumpBoxG.add(h.createBox(0.60, 0.028, 0.47, 0, 0.456, 0.01, mats.graniteBlack, true));       // Mặt đá Granite cách âm chống ồn (cao gọn 0,47m)
      var pumpDoorPivot = new THREE.Group();
      pumpDoorPivot.position.set(-0.235, 0.055, 0.215);
      pumpDoorPivot.add(h.createBox(0.47, 0.38, 0.018, 0.235, 0.19, 0, mats.kDoorWhite, true));
      for (var plv = 0; plv < 4; plv++) {
        pumpDoorPivot.add(h.createBox(0.34, 0.012, 0.024, 0.235, 0.095 + plv * 0.062, 0, mats.aluminum, false));
      }
      pumpDoorPivot.add(h.createBox(0.016, 0.060, 0.030, 0.42, 0.19, 0.015, mats.stainless, false));
      pumpBoxG.add(pumpDoorPivot);
      cabDoors.push({ pivot: pumpDoorPivot, closedRotY: 0, openDeltaY: -Math.PI * 0.56, boxNode: pumpBoxG });
      // Máy bơm ly tâm hút sâu 370W đặt trên đệm cao su giảm chấn + Rắc-co & Van khóa
      pumpBoxG.add(h.createBox(0.30, 0.020, 0.20, 0.01, 0.065, 0, mats.screenDark, false));
      pumpBoxG.add(h.createBox(0.21, 0.17, 0.16, -0.04, 0.160, 0, mats.pipeMainFeedCyan, true));
      var pumpHead = h.createCyl(0.072, 0.072, 0.11, 14, 0.095, 0.168, 0, mats.trussSteel);
      pumpHead.rotation.z = Math.PI / 2;
      pumpBoxG.add(pumpHead);
      pumpBoxG.add(h.createCyl(0.018, 0.018, 0.095, 10, 0.12, 0.252, 0, mats.stainless));
      pumpBoxG.add(h.createBox(0.046, 0.012, 0.015, 0.15, 0.292, 0, mats.pipeSoilRed, false));
      g.archT1Group.add(pumpBoxG);

      // 2c) Hố ga thu nước ngoài ngõ 8m (x = 3.24, z = 4.95, mở sâu đáy -1.25m đón đủ 2 tầng cao độ ống) + Bẫy mỡ Inox dưới chậu bếp
      mepT1Group.add(h.createBox(0.64, 0.80, 0.64, 3.24, -0.88, 4.95, mats.structFooting, true));
      mepT1Group.add(h.createBox(0.38, 0.26, 0.30, 1.36, 0.21, 3.85, mats.stainless, true));

      // 3. HAI PHƯƠNG ÁN BỒN NƯỚC INOX TÂN Á TRÊN NÓC WC PHÒNG 1 (1500L F1140 MẶC ĐỊNH & 1200N Ø980):
      var ySlabTop = WC1_H + 0.12; // Mặt trên sàn BTCT nóc WC P1 (2,40 m)
      function buildTanAHorizontalTank(cfg) {
        var tg = new THREE.Group();
        tg.userData.partName = cfg.partName;
        var R = cfg.diam * 0.5;
        var BODY_L = cfg.bodyL;
        var DOME_DEPTH = (cfg.totalL - BODY_L) * 0.5;
        var STAND_W = cfg.standW;
        var STAND_L = cfg.standL;
        var STAND_SIDE_H = cfg.standSideH;
        var Y_AXIS = cfg.botClear + R;
        var yCylTop = cfg.botClear + cfg.diam;
        tg.position.set(cfg.posX, ySlabTop, cfg.posZ);

        // Thân trụ Inox nằm ngang dọc trục Z
        var tankCyl = h.createCyl(R, R, BODY_L, 32, 0, Y_AXIS, 0, mats.stainless);
        tankCyl.rotation.x = Math.PI / 2;
        h.addEdges(tankCyl, 28);
        tg.add(tankCyl);

        // 2 Chỏm cầu bo tròn hai đầu bồn (±Z)
        var domeScaleY = DOME_DEPTH / R;
        var frontDome = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.stainless);
        frontDome.scale.set(1, domeScaleY, 1);
        frontDome.rotation.x = Math.PI / 2;
        frontDome.position.set(0, Y_AXIS, BODY_L * 0.5);
        tg.add(frontDome);

        var backDome = new THREE.Mesh(new THREE.SphereGeometry(R, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.stainless);
        backDome.scale.set(1, domeScaleY, 1);
        backDome.rotation.x = -Math.PI / 2;
        backDome.position.set(0, Y_AXIS, -BODY_L * 0.5);
        tg.add(backDome);

        // 5 Vòng gân lốc tăng cứng thân bồn ngang
        [-0.46, -0.23, 0, 0.23, 0.46].forEach(function (zr) {
          var ribRing = new THREE.Mesh(new THREE.TorusGeometry(R + 0.004, 0.007, 8, 32), mats.steel);
          ribRing.position.set(0, Y_AXIS, zr);
          tg.add(ribRing);
        });

        // Nắp thăm trung tâm đỉnh bồn
        tg.add(h.createCyl(0.19, 0.21, 0.045, 20, 0, cfg.lidY, 0, mats.stainless));
        tg.add(h.createBox(0.06, 0.020, 0.04, 0, cfg.lidY + 0.030, 0, mats.steel, false));

        // Chân đế Inox chuẩn Tân Á với thanh giằng chữ V hai bên hông & thanh ôm đáy
        var sxHalf = STAND_W * 0.5 - 0.018;
        var szHalf = STAND_L * 0.5 - 0.018;
        var barT = 0.036;
        [-1, 1].forEach(function (sx) {
          var px = sx * sxHalf;
          tg.add(h.createBox(barT, barT, STAND_L, px, barT * 0.5, 0, mats.steel, true));
          tg.add(h.createBox(barT, barT, STAND_L, px, STAND_SIDE_H - barT * 0.5, 0, mats.steel, true));
          tg.add(h.createSegmentTube(
            new THREE.Vector3(px, STAND_SIDE_H - barT * 0.5, -szHalf),
            new THREE.Vector3(px, barT * 0.5, 0),
            0.016, mats.steel
          ));
          tg.add(h.createSegmentTube(
            new THREE.Vector3(px, STAND_SIDE_H - barT * 0.5, szHalf),
            new THREE.Vector3(px, barT * 0.5, 0),
            0.016, mats.steel
          ));
        });
        [-1, 1].forEach(function (sz) {
          var pz = sz * szHalf;
          tg.add(h.createBox(STAND_W, barT, barT, 0, barT * 0.5, pz, mats.steel, true));
          tg.add(h.createBox(STAND_W - 0.06, 0.028, 0.028, 0, 0.14, pz, mats.steel, true));
          [-1, 1].forEach(function (sx) {
            var px = sx * sxHalf;
            tg.add(h.createBox(barT, STAND_SIDE_H, barT, px, STAND_SIDE_H * 0.5, pz, mats.steel, true));
            tg.add(h.createSegmentTube(
              new THREE.Vector3(px, STAND_SIDE_H - barT * 0.5, pz),
              new THREE.Vector3(sx * (STAND_W * 0.25), barT * 0.5, pz),
              0.016, mats.steel
            ));
          });
        });

        // 4 Đầu cút kỹ thuật: nước vào (Ø20), van phao + Radar ST-70AB (Ø20), nước ra (Ø40) & xả cặn (Ø20)
        tg.add(h.createCyl(0.022, 0.024, 0.04, 12, 0, yCylTop + 0.01, cfg.inletZ, mats.stainless));
        tg.add(h.createCyl(0.022, 0.024, 0.04, 12, 0, yCylTop + 0.01, cfg.floatZ, mats.stainless));
        tg.add(h.createBox(0.078, 0.095, 0.078, 0, yCylTop + 0.065, cfg.floatZ, mats.pipeHotOrange, true));
        var gland = h.createCyl(0.014, 0.014, 0.032, 10, 0.052, yCylTop + 0.06, cfg.floatZ, mats.elecPanelMat);
        gland.rotation.z = Math.PI / 2;
        tg.add(gland);
        tg.add(h.createSegmentTube(
          new THREE.Vector3(0.068, yCylTop + 0.06, cfg.floatZ),
          new THREE.Vector3(cfg.floatWireX, yCylTop + 0.06, cfg.floatZ),
          0.011, mats.pipeHotOrange
        ));
        var outletStub = h.createCyl(0.026, 0.028, 0.06, 14, 0, cfg.outletY, cfg.outletZ, mats.stainless);
        outletStub.rotation.x = Math.PI / 2;
        tg.add(outletStub);
        tg.add(h.createCyl(0.018, 0.018, 0.05, 10, 0, cfg.botClear - 0.02, cfg.drainZ, mats.stainless));
        tg.add(h.createBox(0.045, 0.016, 0.016, 0.02, cfg.botClear - 0.045, cfg.drainZ, mats.pipeSoilRed, false));
        return tg;
      }

      // PA1 (Mặc định): Bồn nước Inox Tân Á 1500L Ngang F1140 (1.525×1.200×1.360 mm)
      var tank1500Group = buildTanAHorizontalTank({
        partName: 'PA1: Bồn nước Inox Tân Á 1500L Ngang F1140 (Ø1.140 · 1.525×1.200×1.360 mm · Nặng ~1,55 tấn · Hở mái 48cm)',
        posX: 3.56, posZ: 1.00,
        diam: 1.140, bodyL: 1.220, totalL: 1.525,
        standW: 1.200, standL: 1.090, standSideH: 0.640, botClear: 0.160, lidY: 1.320,
        inletZ: -0.38, floatZ: 0.38, outletY: 0.24, outletZ: 0.70, drainZ: 0.35, floatWireX: 0.50
      });
      wc2TankGroup.add(tank1500Group);

      // PA2 (Tùy chọn 1200L): Bồn nước Inox Tân Á 1200N Ø980 (1.445×1.020×1.195 mm)
      var tank1200Group = buildTanAHorizontalTank({
        partName: 'PA2: Bồn nước Inox Tân Á 1200N Ø980 (Ø980 · 1.445×1.020×1.195 mm · Nặng ~1,24 tấn · Hở mái 64,5cm · Hông phải thoáng 31cm)',
        posX: 3.48, posZ: 0.96,
        diam: 0.980, bodyL: 1.220, totalL: 1.445,
        standW: 1.020, standL: 1.090, standSideH: 0.550, botClear: 0.170, lidY: 1.155,
        inletZ: -0.36, floatZ: 0.36, outletY: 0.24, outletZ: 0.66, drainZ: 0.32, floatWireX: 0.58
      });
      tank1200Group.visible = false;
      wc2TankGroup.add(tank1200Group);

      var mepTank1500Group = new THREE.Group();
      var mepTank1200Group = new THREE.Group();
      mepTank1200Group.visible = false;
      mepT2Group.add(mepTank1500Group, mepTank1200Group);

      // GỜ BÊ TÔNG CHẮN TRÀN 4 PHÍA + PHỄU THOÁT SỰ CỐ SÀN TRẦN ĐẶT BỒN NGANG 1500L:
      wc2TankGroup.add(h.createBox(1.54, 0.08, 0.06, 3.58, ySlabTop + 0.04, 2.06, mats.concrete, true));
      wc2TankGroup.add(h.createBox(1.54, 0.08, 0.06, 3.58, ySlabTop + 0.04, 0.16, mats.concrete, true));
      wc2TankGroup.add(h.createBox(0.06, 0.08, 1.96, 2.84, ySlabTop + 0.04, 1.11, mats.concrete, true));
      wc2TankGroup.add(h.createBox(0.06, 0.08, 1.96, 4.33, ySlabTop + 0.04, 1.11, mats.concrete, true));
      wc2TankGroup.add(h.createBox(0.14, 0.022, 0.14, 3.96, ySlabTop + 0.012, 1.62, mats.pipeRainTeal, true)); // Phễu thoát sàn Téc dịch ra z=1,62m (ngoài chân đế 1,545m & thoát hẳn dầm phải x=4,14..4,32m!)
      wc2TankGroup.add(h.createCyl(0.036, 0.030, 0.026, 12, 3.96, ySlabTop + 0.015, 1.62, mats.screenDark));
      addSlopeArrows(wc2TankGroup, 3.96, 1.62, [[3.02, 1.88], [3.45, 1.88], [3.02, 1.62]], ySlabTop + 0.005);
      // Ống chống tràn Ø34 từ cổ tràn thân bồn (tách theo PA1 1500L & PA2 1200L) xuống Phễu thoát sàn Téc (3.96, 1.62) -> chảy thẳng đứng trong HKT1 xuống Tầng 1!
      addPipeRouteTo(mepTank1500Group, [
        [4.02, F1_H + ySlabTop + 1.12, 1.48], [4.02, F1_H + ySlabTop + 1.12, 1.62],
        [4.02, F1_H + ySlabTop + 0.03, 1.62], [3.96, F1_H + ySlabTop + 0.02, 1.62]
      ], 0.024, mats.pipeWasteGreen);
      addPipeRouteTo(mepTank1200Group, [
        [3.88, F1_H + ySlabTop + 0.96, 1.42], [3.96, F1_H + ySlabTop + 0.96, 1.62],
        [3.96, F1_H + ySlabTop + 0.02, 1.62]
      ], 0.024, mats.pipeWasteGreen);
      addPipeRouteT2([
        [3.96, F1_H + ySlabTop + 0.02, 1.62], [3.96, F1_H + ySlabTop - 0.05, 1.62],
        [4.05, F1_H + ySlabTop - 0.07, 0.30], [4.05, F1_H + 0.04, 0.30], [4.06, F1_H - 0.06, 0.36]
      ], 0.024, mats.pipeWasteGreen);
      wc2TankGroup.add(h.createSegmentTube(
        new THREE.Vector3(3.96, ySlabTop + 0.01, 1.62),
        new THREE.Vector3(4.05, ySlabTop - 0.07, 0.30),
        0.026, mats.pipeRainTeal
      ));
      wc2TankGroup.add(h.createSegmentTube(
        new THREE.Vector3(4.05, ySlabTop - 0.07, 0.30),
        new THREE.Vector3(4.05, 0.02, 0.30),
        0.026, mats.pipeRainTeal
      ));

      // MÁY BƠM TĂNG ÁP ĐIỆN TỬ MINI 200W ĐẶT THOÁNG TRÊN THỀM PHÍA TRƯỚC BÊN PHẢI BỒN NGANG 1500L (Dễ kiểm tra ngay khi leo thang lên!):
      var boosterG = new THREE.Group();
      boosterG.userData.partName = 'Máy bơm tăng áp điện tử 200W đặt thoáng phía trước Bồn ngang 1500L (Cực dễ kiểm tra & bảo dưỡng)';
      boosterG.position.set(3.98, ySlabTop + 0.12, 1.84);
      boosterG.add(h.createBox(0.24, 0.025, 0.22, 0, -0.105, 0, mats.screenDark, false));
      boosterG.add(h.createBox(0.24, 0.18, 0.18, 0, 0, 0, mats.trussSteel, true));
      boosterG.add(h.createCyl(0.085, 0.085, 0.15, 14, -0.04, 0.14, 0, mats.pipeSoilRed));
      boosterG.add(h.createSegmentTube(new THREE.Vector3(0.08, -0.02, -0.09), new THREE.Vector3(0.08, -0.08, -1.44), 0.009, mats.pipeMainFeedCyan));
      wc2TankGroup.add(boosterG);

      // 4. PHÂN TẦNG CAO ĐỘ ĐƯỜNG ỐNG NGẦM DƯỚI SÀN TẦNG 1 — CAM KẾT 0% CHẠM NHAU GIỮA ỐNG THOÁT XÍ BỆT (ĐỎ) & ỐNG THOÁT NƯỚC XÁM (XANH LÁ):
      //    * TẦNG DƯỚI (y = -0.68 m -> -0.82 m): Tuyến Thoát phân Bồn cầu uPVC Ø110 (Màu Đỏ cam) đi dọc z = 0.90 m & z = 0.85 m
      //    * TẦNG TRÊN (y = -0.48 m -> -0.62 m): Tuyến Thoát nước xám uPVC Ø90 (Màu Xanh lá) đi dọc z = 1.14 m -> Cách xa nhau >18–26 cm cả ngang lẫn đứng!
      // - Tuyến góp thoát xí chính (Tầng dưới y = -0.68 -> -0.78m): HKT2 (6.44, 0.30) -> lơi 45° ra z = 0.90 -> chạy thẳng vào Ngăn chứa Bể phốt (2.98, -0.78, 1.23)
      addPipeRouteT2([
        [6.58, F1_H + 0.06, 0.84], [6.44, F1_H - 0.06, 0.84], [6.44, F1_H - 0.08, 0.30]
      ], 0.052, mats.pipeSoilRed);
      addPipeRouteT1([
        [6.44, F1_H - 0.08, 0.30], [6.44, -0.68, 0.30], [5.84, -0.71, 0.90], [3.35, -0.76, 0.90], [2.98, -0.78, 1.23]
      ], 0.052, mats.pipeSoilRed);
      // - WC Phòng 1 (T2) -> HKT1 (3.98, 0.30) -> hạ xuống tầng dưới y = -0.70m -> Tê Y 45° vào tuyến xí chính tại (3.45, -0.755, 0.90)
      addPipeRouteT2([
        [3.85, F1_H + 0.06, 0.98], [3.98, F1_H - 0.06, 0.98], [3.98, F1_H - 0.08, 0.30]
      ], 0.052, mats.pipeSoilRed);
      addPipeRouteT1([
        [3.98, F1_H - 0.08, 0.30], [3.98, -0.70, 0.30], [3.45, -0.755, 0.90]
      ], 0.052, mats.pipeSoilRed);
      // - WC Tầng 1 (0.60, 0.50): Hạ xuống tầng dưới y = -0.68m -> lơi 45° ra hành lang sau z = 0.85 (NẰM HOÀN TOÀN PHÍA SAU phễu sàn z=1.12 -> 0% giao cắt mặt bằng!) -> vào Ngăn chứa Bể phốt (2.28, -0.77, 1.18)
      addPipeRouteT1([
        [0.60, 0.05, 0.50], [0.60, -0.68, 0.50], [0.95, -0.71, 0.85], [1.95, -0.75, 0.85], [2.28, -0.77, 1.18]
      ], 0.052, mats.pipeSoilRed);
      // - Đầu ra sau xử lý từ Ngăn lọc số 3 Bể phốt (3.68, -0.79, 3.34) -> chảy thẳng ra Hố ga ngoài ngõ (3.24, -0.84, 4.95)
      addPipeRouteT1([[3.68, -0.79, 3.34], [3.24, -0.82, 3.78], [3.24, -0.85, 4.95]], 0.050, mats.pipeWasteGreen);

      // 5. TUYẾN THOÁT NƯỚC XÁM uPVC Ø90/Ø60 ĐI Ở TẦNG TRÊN (y = -0.48 m -> -0.64 m, CAO HƠN TUYẾN XÍ ĐỎ TỚI 20 CM — KHÔNG MỘT ĐIỂM NÀO CHẠM NHAU!)
      addPipeRouteT2([[4.28, F1_H + 0.48, 1.34], [4.22, F1_H + 0.03, 1.34], [4.22, F1_H + 0.02, 0.48], [4.06, F1_H + 0.02, 0.36]], 0.028, mats.pipeWasteGreen); // Máy giặt đặt tại z=1,58m -> HKT1

      // Helper dựng ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90), đai ôm Inox + ty ren M8 treo đáy sàn T2 (+3,48 m),
      // nút thông tắc chữ Y có nắp vặn ren (Cleanout Ø60) & Tê Y 45° gom chung Bếp mini + Lavabo WC từng phòng dưới sàn T2!
      function addSlabSleeve90(targetG, sx, sz, label) {
        var sl = h.createCyl(0.044, 0.044, 0.135, 16, sx, F1_H - 0.055, sz, mats.pipeRainTeal);
        sl.userData.partName = label;
        targetG.add(sl);
        var ringBot = h.createCyl(0.052, 0.052, 0.016, 16, sx, F1_H - 0.120, sz, mats.trussSteel);
        ringBot.userData.partName = label;
        targetG.add(ringBot);
      }

      function addUnderSlabHangerM8(targetG, hx, hyPipe, hz, label) {
        var ySoffit = F1_H - 0.120; // Đáy bản sàn BTCT T2 (+3,480 m)
        var rodLen = ySoffit - hyPipe;
        if (rodLen > 0.02) {
          var rod = h.createCyl(0.0045, 0.0045, rodLen, 8, hx, hyPipe + rodLen * 0.5, hz, mats.hangerRod);
          rod.userData.partName = label || 'Ty ren M8 & Đai ôm Inox treo ống uPVC Ø60 vào đáy sàn BTCT T2 (+3,48 m)';
          targetG.add(rod);
          targetG.add(h.createBox(0.036, 0.010, 0.036, hx, ySoffit - 0.005, hz, mats.trussSteel, false)); // Bát nở neo sàn
        }
        var clamp = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0055, 8, 16), mats.stainless);
        clamp.position.set(hx, hyPipe, hz);
        clamp.userData.partName = label || 'Đai ôm Inox treo ống thoát Bếp mini uPVC Ø60';
        targetG.add(clamp);
      }

      function addCleanoutAndTrap(aboveG, underG, tx, tz, trapY, coX, coY, coZ, labelPrefix) {
        // Xi-phông chữ P ngăn mùi dưới đáy chậu bếp mini (nằm trên sàn T2)
        var trap = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.016, 10, 16, Math.PI), mats.stainless);
        trap.position.set(tx, trapY, tz);
        trap.rotation.z = Math.PI;
        trap.userData.partName = labelPrefix + ' — Xi-phông chữ P ngăn mùi dưới chậu rửa bếp mini';
        aboveG.add(trap);
        // Nút thông tắc chữ Y có nắp vặn ren (Cleanout Ø60) ngay trên tấm trần thả 600×600 T1 (dưới sàn BTCT T2)
        var coBody = h.createCyl(0.028, 0.028, 0.095, 14, coX, coY, coZ, mats.pipeWasteGreen);
        coBody.rotation.z = Math.PI / 2;
        coBody.userData.partName = labelPrefix + ' — Nút thông tắc ren uPVC Ø60 (Cleanout · Mở nắp vệ sinh mỡ/cặn từ trần thả T1)';
        underG.add(coBody);
        var coCap = h.createCyl(0.033, 0.033, 0.020, 14, coX + (coX < tx ? -0.048 : 0.048), coY, coZ, mats.pipeHotOrange);
        coCap.rotation.z = Math.PI / 2;
        coCap.userData.partName = coBody.userData.partName;
        underG.add(coCap);
      }

      function addWyeTeeMarker(targetG, jx, jy, jz, label) {
        var wy = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), mats.pipeRainTeal);
        wy.position.set(jx, jy, jz);
        wy.userData.partName = label;
        targetG.add(wy);
      }

      // 5a) PHÒNG 1 T2 — THOÁT BẾP MINI uPVC Ø60 (Tách rõ phần trên sàn T2 & phần treo dưới đáy sàn BTCT T2 +3,48 m)
      var p1KitchenDrainT2G = new THREE.Group();
      p1KitchenDrainT2G.userData.partName = 'Thoát Bếp mini P1 & Lavabo WC P1 (Đoạn trên mặt sàn T2 qua Bẫy mỡ Inox 15L)';
      var p1KitchenDrainUnderG = new THREE.Group();
      p1KitchenDrainUnderG.userData.partName = 'Thoát Bếp mini P1 uPVC Ø60 treo dưới sàn BTCT T2 (i ≥ 2% · Lọt dưới đáy dầm DP-WC1 +3,25 m · Đấu Tê Y 45° chung thoát Lavabo WC P1 về HKT1)';
      addSlabSleeve90(p1KitchenDrainUnderG, 0.66, 3.92, 'Ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90) — Thoát Bẫy mỡ 15L Bếp mini P1 (x=0,66; z=3,92 · Né DC-A & DC1)');
      addSlabSleeve90(p1KitchenDrainUnderG, 4.03, 1.62, 'Ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90) — Thoát Lavabo WC P1 (x=4,03; z=1,62 · Né DC2)');
      addCleanoutAndTrap(p1KitchenDrainT2G, p1KitchenDrainUnderG, 0.48, 3.90, F1_H + 0.48, 0.60, 3.406, 3.92, 'Bếp mini P1');
      // Nhánh từ rốn chậu qua xi-phông chữ P vào cửa nạp Bẫy mỡ Inox 15L (trên sàn T2)
      addPipeRouteTo(p1KitchenDrainT2G, [
        [0.48, F1_H + 0.62, 3.90], [0.48, F1_H + 0.44, 3.90], [0.26, F1_H + 0.44, 3.91],
        [0.26, F1_H + 0.22, 3.91], [0.28, F1_H + 0.22, 3.91]
      ], 0.020, mats.pipeWasteGreen);
      // Nhánh từ cửa xả Bẫy mỡ 15L qua SL1 (0.66; 3.92) — tách tại F1_H - 0.06
      addPipeRouteTo(p1KitchenDrainT2G, [
        [0.62, F1_H + 0.19, 3.91], [0.66, F1_H + 0.19, 3.92], [0.66, F1_H - 0.06, 3.92]
      ], 0.026, mats.pipeWasteGreen);
      addPipeRouteTo(p1KitchenDrainUnderG, [
        [0.66, F1_H - 0.06, 3.92], [0.66, 3.396, 3.92],
        [2.52, 3.355, 3.92], [2.68, 3.215, 3.92], [3.00, 3.208, 3.92],
        [3.87, 3.190, 3.92], [4.03, 3.185, 3.76], [4.03, 3.150, 1.62]
      ], 0.026, mats.pipeWasteGreen);
      // Nhánh hạ Lavabo WC P1 xuyên sàn -> nhập Tê Y 45° với ống thoát Bếp mini P1 dưới sàn T2
      addPipeRouteTo(p1KitchenDrainT2G, [
        [4.12, F1_H + 0.55, 1.62], [4.03, F1_H + 0.03, 1.62], [4.03, F1_H - 0.06, 1.62]
      ], 0.024, mats.pipeWasteGreen);
      addPipeRouteTo(p1KitchenDrainUnderG, [
        [4.03, F1_H - 0.06, 1.62], [4.03, 3.150, 1.62]
      ], 0.024, mats.pipeWasteGreen);
      addWyeTeeMarker(p1KitchenDrainUnderG, 4.03, 3.150, 1.62, 'Tê Y 45° Ø60 dưới sàn T2 — Điểm nhập chung thoát Bếp mini P1 + Lavabo WC P1 về HKT1');
      // Đoạn góp chung (Lavabo WC P1 + Bếp mini P1) về trục thoát nước xám HKT1
      addPipeRouteTo(p1KitchenDrainUnderG, [
        [4.03, 3.150, 1.62], [4.06, 3.120, 0.36]
      ], 0.028, mats.pipeWasteGreen);
      // Đai ôm Inox + Ty ren M8 treo ống trực tiếp vào đáy sàn BTCT T2 (tuyệt đối không tỳ lên khung trần thả T1!)
      [
        [1.15, 3.385, 3.92], [2.25, 3.361, 3.92], [3.45, 3.199, 3.92],
        [4.03, 3.175, 3.10], [4.03, 3.163, 2.35], [4.045, 3.135, 0.98]
      ].forEach(function (hp) { addUnderSlabHangerM8(p1KitchenDrainUnderG, hp[0], hp[1], hp[2]); });
      mepT2Group.add(p1KitchenDrainT2G);
      mepUnderSlabT2Group.add(p1KitchenDrainUnderG);

      // 5b) PHÒNG 2 T2 — THOÁT BẾP MINI uPVC Ø60 (Tách rõ phần trên sàn T2 & phần treo dưới đáy sàn BTCT T2 +3,48 m)
      var p2KitchenDrainT2G = new THREE.Group();
      p2KitchenDrainT2G.userData.partName = 'Thoát Bếp mini P2 & Lavabo WC P2 (Đoạn trên mặt sàn T2 qua Bẫy mỡ Inox 15L)';
      var p2KitchenDrainUnderG = new THREE.Group();
      p2KitchenDrainUnderG.userData.partName = 'Thoát Bếp mini P2 uPVC Ø60 treo dưới sàn BTCT T2 (i ≥ 2% · Lọt dưới đáy dầm DC3 +3,20 m · Đấu Tê Y 45° chung thoát Lavabo WC P2 về HKT2)';
      addSlabSleeve90(p2KitchenDrainUnderG, 8.62, 3.14, 'Ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90) — Thoát Bẫy mỡ 15L Bếp mini P2 (x=8,62; z=3,14 · Né DC-Vát)');
      addSlabSleeve90(p2KitchenDrainUnderG, 6.42, 1.36, 'Ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90) — Thoát Lavabo WC P2 (x=6,42; z=1,36 · Né DP-T2A)');
      addCleanoutAndTrap(p2KitchenDrainT2G, p2KitchenDrainUnderG, 8.48, 3.25, F1_H + 0.48, 8.67, 3.392, 3.19, 'Bếp mini P2');
      // Nhánh từ rốn chậu qua xi-phông chữ P vào cửa nạp Bẫy mỡ Inox 15L (trên sàn T2)
      addPipeRouteTo(p2KitchenDrainT2G, [
        [8.48, F1_H + 0.62, 3.25], [8.48, F1_H + 0.44, 3.25], [8.33, F1_H + 0.44, 3.41],
        [8.33, F1_H + 0.22, 3.41], [8.35, F1_H + 0.22, 3.40]
      ], 0.020, mats.pipeWasteGreen);
      // Nhánh từ cửa xả Bẫy mỡ 15L qua SL3 (8.62; 3.14) — tách tại F1_H - 0.06
      addPipeRouteTo(p2KitchenDrainT2G, [
        [8.59, F1_H + 0.19, 3.16], [8.62, F1_H + 0.19, 3.14], [8.62, F1_H - 0.06, 3.14]
      ], 0.026, mats.pipeWasteGreen);
      addPipeRouteTo(p2KitchenDrainUnderG, [
        [8.62, F1_H - 0.06, 3.14], [8.62, 3.382, 3.14],
        [7.56, 3.350, 2.08], [7.56, 3.332, 1.50], [7.42, 3.325, 1.36],
        [7.31, 3.166, 1.36], [7.04, 3.161, 1.36], [6.42, 3.150, 1.36]
      ], 0.026, mats.pipeWasteGreen);
      // Nhánh hạ Lavabo WC P2 xuyên sàn -> nhập Tê Y 45° với ống thoát Bếp mini P2 dưới sàn T2
      addPipeRouteTo(p2KitchenDrainT2G, [
        [6.32, F1_H + 0.55, 1.36], [6.42, F1_H + 0.03, 1.36], [6.42, F1_H - 0.06, 1.36]
      ], 0.024, mats.pipeWasteGreen);
      addPipeRouteTo(p2KitchenDrainUnderG, [
        [6.42, F1_H - 0.06, 1.36], [6.42, 3.150, 1.36]
      ], 0.024, mats.pipeWasteGreen);
      addWyeTeeMarker(p2KitchenDrainUnderG, 6.42, 3.150, 1.36, 'Tê Y 45° Ø60 dưới sàn T2 — Điểm nhập chung thoát Bếp mini P2 + Lavabo WC P2 về HKT2');
      // Đoạn góp chung (Lavabo WC P2 + Bếp mini P2) về trục thoát nước xám HKT2
      addPipeRouteTo(p2KitchenDrainUnderG, [
        [6.42, 3.150, 1.36], [6.36, 3.125, 0.36]
      ], 0.028, mats.pipeWasteGreen);
      [
        [8.08, 3.366, 2.60], [7.56, 3.341, 1.79], [6.75, 3.156, 1.36], [6.39, 3.138, 0.86]
      ].forEach(function (hp) { addUnderSlabHangerM8(p2KitchenDrainUnderG, hp[0], hp[1], hp[2]); });
      mepT2Group.add(p2KitchenDrainT2G);
      mepUnderSlabT2Group.add(p2KitchenDrainUnderG);
      // - Tuyến góp nước xám chính (Tầng trên y = -0.48 -> -0.63m, đi dọc z = 1.14m cách xa ống xí đỏ z = 0.90m tới 24 cm ngang + 20 cm đứng!):
      //   Thu trực tiếp từ Ga thoát sàn trong WC Phòng 2 T2 (6.58, F1_H + 0.02, 0.36) đi thẳng xuống HKT2!
      addPipeRouteT2([
        [6.58, F1_H + 0.03, 0.36], [6.58, F1_H - 0.06, 0.36], [6.36, F1_H - 0.08, 0.36]
      ], 0.042, mats.pipeWasteGreen);
      addPipeRouteT1([
        [6.36, F1_H - 0.08, 0.36], [6.36, -0.48, 0.36],
        [5.58, -0.51, 1.14], [4.38, -0.54, 1.14], [4.11, -0.55, 1.41],
        [4.11, -0.59, 3.35], [3.54, -0.61, 3.92], [3.24, -0.64, 4.95]
      ], 0.042, mats.pipeWasteGreen);
      // - Nhánh nước xám HKT1: Thu trực tiếp từ Ga thoát sàn trong WC Phòng 1 T2 (3.84, F1_H + 0.03, 0.34) + Ống thoát sàn trần Téc (4.05, 0.30) đi xuống tầng trên y = -0.49 -> -0.54m!
      addPipeRouteT2([
        [3.84, F1_H + 0.03, 0.34], [3.84, F1_H - 0.06, 0.34], [4.06, F1_H - 0.08, 0.36]
      ], 0.040, mats.pipeWasteGreen);
      addPipeRouteT1([
        [4.06, F1_H - 0.08, 0.36], [4.06, -0.49, 0.36], [4.06, -0.51, 0.82], [4.38, -0.54, 1.14]
      ], 0.040, mats.pipeWasteGreen);
      // Hiển thị cổ thu & xi-phông thoát sàn dưới đáy Ga thoát sàn WC P1 & WC P2 ngay trong mechT2Group khi chỉ xem Tầng 2!
      mechT2Group.add(h.createSegmentTube(new THREE.Vector3(3.84, 0.02, 0.34), new THREE.Vector3(3.84, -0.08, 0.34), 0.036, mats.pipeWasteGreen));
      mechT2Group.add(h.createSegmentTube(new THREE.Vector3(3.84, -0.08, 0.34), new THREE.Vector3(4.06, -0.09, 0.36), 0.036, mats.pipeWasteGreen));
      mechT2Group.add(h.createSegmentTube(new THREE.Vector3(6.58, 0.02, 0.36), new THREE.Vector3(6.58, -0.08, 0.36), 0.036, mats.pipeWasteGreen));
      mechT2Group.add(h.createSegmentTube(new THREE.Vector3(6.58, -0.08, 0.36), new THREE.Vector3(6.36, -0.09, 0.36), 0.036, mats.pipeWasteGreen));
      // - Phễu sàn & Lavabo WC Tầng 1 (0.38, 1.14) đi ở tầng trên y = -0.48 -> -0.61m dọc ngoài vách trái Bể phốt (x=1.88, z>=1.14, không hề cắt qua ống xí WC1 ở z=0.85!)
      addPipeRoute([
        [0.38, 0.02, 1.12], [0.38, -0.48, 1.14], [1.56, -0.51, 1.14],
        [1.88, -0.53, 1.46], [1.88, -0.57, 3.24], [2.20, -0.59, 3.56],
        [2.96, -0.61, 3.56], [3.24, -0.63, 3.84]
      ], 0.040, mats.pipeWasteGreen);
      // - Chậu rửa Bếp Tầng 1 qua Bẫy mỡ (1.36, 3.85) -> đấu Y 45° vào tuyến tầng trên trước Bể phốt tại (2.20, -0.59, 3.56)
      addPipeRoute([
        [1.36, 0.62, 3.82], [1.36, 0.26, 3.85], [1.36, -0.54, 3.85], [1.65, -0.57, 3.56], [2.20, -0.59, 3.56]
      ], 0.040, mats.pipeWasteGreen);
      // - Tuyến thoát tổng từ đáy Hố ga ra cống thoát chung ngoài ngõ 8m
      addPipeRoute([[3.24, -0.92, 4.95], [3.24, -1.02, 5.95]], 0.055, mats.pipeWasteGreen);

      // 5b) HỆ THỐNG THOÁT NƯỚC MÁI (3 LỖ THOÁT DỌC MẶT 8M + 1 LỖ CUỐI MÁNG VÁT):
      //     CHÂN ỐNG THOÁT MƯA ĐỨNG DỪNG CAO HƠN MẶT NỀN/SÀN NGÕ 14–15 CM (y = -0.31m > nền ngõ -0.45m) + CÚT LƠI 45° XẢ THOÁNG TRÊN PHỄU RÃNH INOX!
      var yGutterOut = F1_H + 3.16;
      var yEaveSoffit = F1_H + 3.04;
      var yGroundAlley = -0.45;
      var ySpoutElbow = yGroundAlley + 0.21; // -0.24 m
      var ySpoutMouth = yGroundAlley + 0.14; // -0.31 m (Miệng ống mưa nhô cao thoáng khỏi mặt nền đúng 14 cm, không chạm sàn!)

      function buildRainDischargeSpoutAndGrate(rx, rzWall, outDz) {
        var elbowPos = new THREE.Vector3(rx, ySpoutElbow, rzWall);
        var mouthPos = new THREE.Vector3(rx, ySpoutMouth, rzWall + outDz);
        mepT1Group.add(h.createSegmentTube(elbowPos, mouthPos, 0.040, mats.pipeRainTeal));
        var grateG = new THREE.Group();
        grateG.userData.partName = 'Phễu thu nước mưa mặt ngõ có song chắn rác Inox (Miệng ống mưa nhô cao thoáng 14 cm phía trên phễu)';
        grateG.position.set(rx, yGroundAlley + 0.010, rzWall + outDz + 0.03);
        grateG.add(h.createBox(0.20, 0.020, 0.20, 0, 0, 0, mats.stainless, true));
        grateG.add(h.createBox(0.15, 0.022, 0.15, 0, 0.002, 0, mats.screenDark, false));
        [-0.045, 0, 0.045].forEach(function (gx) {
          grateG.add(h.createBox(0.014, 0.025, 0.15, gx, 0.003, 0, mats.stainless, false));
        });
        g.archT1Group.add(grateG);
        var visDownStub = h.createSegmentTube(new THREE.Vector3(rx, 0.35, rzWall), elbowPos, 0.038, mats.pipeRainTeal);
        var visSpout = h.createSegmentTube(elbowPos, mouthPos, 0.040, mats.pipeRainTeal);
        g.archT1Group.add(visDownStub, visSpout);
      }

      addPipeRouteT2([[0.24, yGutterOut, 5.24], [0.21, yEaveSoffit, 4.33], [0.21, F1_H - 0.22, 4.33]], 0.038, mats.pipeRainTeal);
      addPipeRouteT1([[0.21, F1_H - 0.22, 4.33], [0.21, ySpoutElbow, 4.33]], 0.038, mats.pipeRainTeal);
      buildRainDischargeSpoutAndGrate(0.21, 4.33, 0.11);
      addPipeRouteT1([[0.21, -0.46, 4.50], [0.54, -0.51, 4.65], [2.94, -0.57, 4.68], [3.24, -0.60, 4.95]], 0.040, mats.pipeRainTeal);
      addPipeRouteT2([[0.55, F1_H + 0.01, 5.06], [0.55, F1_H - 0.18, 5.06], [0.21, F1_H - 0.22, 4.33]], 0.032, mats.pipeRainTeal);

      addPipeRouteT2([[2.76, yGutterOut, 5.24], [2.76, yEaveSoffit, 4.33], [2.76, F1_H - 0.22, 4.33]], 0.040, mats.pipeRainTeal);
      addPipeRouteT1([[2.76, F1_H - 0.22, 4.33], [2.76, ySpoutElbow, 4.33]], 0.040, mats.pipeRainTeal);
      buildRainDischargeSpoutAndGrate(2.76, 4.33, 0.11);
      addPipeRouteT1([[2.76, -0.46, 4.50], [2.98, -0.53, 4.68], [3.24, -0.60, 4.95]], 0.040, mats.pipeRainTeal);
      addPipeRouteT2([[2.84, F1_H + 0.01, 5.06], [2.84, F1_H - 0.18, 5.06], [2.76, F1_H - 0.22, 4.33]], 0.032, mats.pipeRainTeal);

      addPipeRouteT2([[8.02, yGutterOut, 5.24], [7.96, yEaveSoffit, 4.33], [7.96, F1_H - 0.22, 4.33]], 0.038, mats.pipeRainTeal);
      addPipeRouteT1([[7.96, F1_H - 0.22, 4.33], [7.96, ySpoutElbow, 4.33]], 0.038, mats.pipeRainTeal);
      buildRainDischargeSpoutAndGrate(7.96, 4.33, 0.11);
      addPipeRouteT1([[7.96, -0.46, 4.50], [7.66, -0.50, 4.65], [3.54, -0.56, 4.68], [3.24, -0.60, 4.95]], 0.040, mats.pipeRainTeal);
      addPipeRouteT2([[8.16, F1_H + 0.01, 5.06], [8.16, F1_H - 0.18, 5.06], [7.96, F1_H - 0.22, 4.33]], 0.032, mats.pipeRainTeal);

      addPipeRouteT2([[11.88, yGutterOut, 1.76], [11.94, yEaveSoffit, 0.33], [11.94, F1_H - 0.22, 0.33]], 0.036, mats.pipeRainTeal);
      addPipeRouteT1([[11.94, F1_H - 0.22, 0.33], [11.94, ySpoutElbow, 0.33]], 0.036, mats.pipeRainTeal);
      buildRainDischargeSpoutAndGrate(11.94, 0.33, 0.11);
      addPipeRouteT2([[11.82, F1_H + 0.01, 1.54], [11.82, F1_H - 0.18, 1.54], [11.94, F1_H - 0.22, 0.33]], 0.032, mats.pipeRainTeal);

      // Đai Inox ôm cố định cả 3 trục ống thoát mưa sát khít mặt tường Tầng 1 & Tầng 2
      [0.85, 1.85, 2.85].forEach(function (cy) {
        [0.21, 2.76, 7.96].forEach(function (cxClamp) {
          var yClamp = (cxClamp === 0.21 && cy === 0.85) ? 0.68 : cy; // Tránh hộp kiểm tra tiếp địa góc 1-A (y=0.845..1.055)
          mepT1Group.add(h.createBox(0.10, 0.028, 0.055, cxClamp, yClamp, 4.325, mats.steel, false));
        });
      });
      [F1_H + 1.10, F1_H + 2.20].forEach(function (cy) {
        [0.21, 2.76, 7.96].forEach(function (cxClamp) {
          mepT2Group.add(h.createBox(0.10, 0.028, 0.055, cxClamp, cy, 4.325, mats.steel, false));
        });
      });

      // 6. HỆ THỐNG CẤP NƯỚC SẠCH PPR ĐI NGẦM 100% TRONG LÕI TƯỜNG XÂY (VUÔNG GÓC CHUẨN THI CÔNG, KHÔNG MỘT ĐOẠN NÀO ĐI LỘ CẮT NGANG PHÒNG!)
      //    + BỐ TRÍ 3 ĐỒNG HỒ NƯỚC TẠI VỊ TRÍ HÀNH LANG SÁNG RÕ, NGANG TẦM MẮT 1,00M DỄ ĐỌC CHỈ SỐ & KHÓA VAN NHẤT:
      // 6a) Nguồn cấp nước thủy cục từ ngõ 8m đi ngầm thẳng góc vào van phao Bể nước ngầm 4,55 m³
      addPipeRouteT1([[5.88, -0.58, 5.30], [5.88, -0.58, 3.60], [5.88, -0.68, 3.60]], 0.022, mats.pipeMainFeedCyan);
      // 6b) Ống hút Ø34 có chõ bơm Inox nằm dưới Bể nước ngầm -> Hộp bơm dưới chân Vế 1 cầu thang -> đi ngầm về HKT1 rồi đẩy thẳng lên đỉnh Téc (tách nhánh đầu vào cho 1500L & 1200L)
      mepT1Group.add(h.createCyl(0.034, 0.030, 0.08, 12, 5.45, -1.52, 1.55, mats.stainless));
      addPipeRouteT1([
        [5.45, -1.50, 1.55], [5.45, -0.44, 1.55], [4.60, -0.44, 1.38], [4.60, 0.18, 1.38],
        [4.60, 0.28, 1.38], [4.60, 0.28, 1.18], [4.60, -0.22, 1.18], [4.02, -0.22, 0.19], [4.02, 0.20, 0.19],
        [4.02, F1_H - 0.08, 0.233]
      ], 0.018, mats.pipeMainFeedCyan);
      addPipeRouteT2([
        [4.02, F1_H - 0.08, 0.233], [4.02, F1_H + 3.595, 0.28]
      ], 0.018, mats.pipeMainFeedCyan);
      addPipeRouteTo(mepTank1500Group, [
        [4.02, F1_H + 3.595, 0.28], [4.02, F1_H + 3.76, 0.28], [3.56, F1_H + 3.76, 0.28],
        [3.56, F1_H + 3.76, 0.62], [3.56, F1_H + 3.70, 0.62]
      ], 0.018, mats.pipeMainFeedCyan);
      addPipeRouteTo(mepTank1200Group, [
        [4.02, F1_H + 3.595, 0.28], [3.48, F1_H + 3.595, 0.28],
        [3.48, F1_H + 3.595, 0.60], [3.48, F1_H + 3.54, 0.60]
      ], 0.018, mats.pipeMainFeedCyan);

      // 6c) Đáy chỏm trước Bồn ngang (tách nhánh ra cho 1500L & 1200L) -> Vuông góc qua Bơm Tăng Áp (3.98, 1.84) -> lặn thẳng đứng vào hộp kỹ thuật HKT1
      var yBooster = F1_H + ySlabTop + 0.14;
      addPipeRouteTo(mepTank1500Group, [
        [3.56, F1_H + ySlabTop + 0.24, 1.70], [3.56, yBooster, 1.70], [3.56, yBooster, 1.84],
        [3.98, yBooster, 1.84]
      ], 0.020, mats.pipeSupplyBlue);
      addPipeRouteTo(mepTank1200Group, [
        [3.48, F1_H + ySlabTop + 0.24, 1.62], [3.48, yBooster, 1.62], [3.48, yBooster, 1.84],
        [3.98, yBooster, 1.84]
      ], 0.020, mats.pipeSupplyBlue);
      addPipeRouteT2([
        [3.98, yBooster, 1.84], [4.18, yBooster, 1.84], [4.18, yBooster, 0.36],
        [4.12, yBooster, 0.36], [4.12, F1_H + 0.94, 0.36]
      ], 0.020, mats.pipeSupplyBlue);

      ctx.refs.tankOptions = ctx.refs.tankOptions || {};
      ctx.refs.tankOptions.tank1500Group = tank1500Group;
      ctx.refs.tankOptions.tank1200Group = tank1200Group;
      ctx.refs.tankOptions.mepTank1500Group = mepTank1500Group;
      ctx.refs.tankOptions.mepTank1200Group = mepTank1200Group;
      // Nhánh nước chung cấp Máy giặt Sảnh chung T2 (theo vị trí máy giặt mới z=1,58m)
      addPipeRouteT2([[4.12, F1_H + 0.94, 0.36], [4.18, F1_H + 0.94, 0.36], [4.18, F1_H + 0.94, 1.44], [4.31, F1_H + 0.94, 1.44]], 0.014, mats.pipeMainFeedCyan);

      // 6d) 3 VÒI NƯỚC GẮN TƯỜNG NGOÀI BAN CÔNG TẦNG 2 (2 VÒI MẶT DÀI 8M + 1 VÒI MẶT TIỀN VÁT 4M):
      //     TRÍCH TRỰC TIẾP TỪ ĐƯỜNG NƯỚC TỔNG CHUNG (TRƯỚC ĐỒNG HỒ, KHÔNG QUA CÔNG TƠ CỦA CÁC PHÒNG!) & ĐI ÂM 100% TRONG LÕI TƯỜNG:
      function buildBalconyWallTap(x, y, z, rotY) {
        var tg = new THREE.Group();
        tg.userData.partName = 'Vòi nước rửa sân & tưới cây Ban công (Nước tổng chung)';
        tg.position.set(x, y, z);
        tg.rotation.y = rotY || 0;
        tg.add(h.createCyl(0.028, 0.028, 0.016, 14, 0, 0, 0.008, mats.stainless)); // Bích inox ốp ngoài mặt tường
        var body = h.createCyl(0.013, 0.013, 0.11, 12, 0, 0, 0.06, mats.stainless);
        body.rotation.x = Math.PI / 2;
        tg.add(body);
        tg.add(h.createCyl(0.011, 0.009, 0.042, 12, 0, -0.025, 0.105, mats.stainless)); // Đầu vòi nối ống tưới cây hướng xuống
        tg.add(h.createCyl(0.009, 0.009, 0.026, 10, 0, 0.022, 0.072, mats.stainless));
        tg.add(h.createBox(0.018, 0.010, 0.062, 0, 0.036, 0.088, mats.pipeMainFeedCyan, false)); // Tay khóa màu Cyan (ký hiệu Nước Chung!)
        g.archT2Group.add(tg); // Thuộc Kiến trúc T2 để tắt đường ống nước đi vẫn thấy rõ 3 vòi nước ngoài ban công!
      }
      // - Vòi #1 (Mặt 8m bên trái CS1-P1 — khu phơi & bồn cây trái): x = 0,33m; cao 0,52m trên mặt tường đặc z = 4,31m
      buildBalconyWallTap(0.33, 0.52, 4.31, 0);
      // - Vòi #2 (Mặt 8m bên phải — dời sang x = 7,64m trên mảng tường gạch đặc giữa C6 & CB1, né hoàn toàn cửa trượt Sảnh & cột BTCT): cao 0,52m, z = 4,31m
      buildBalconyWallTap(7.64, 0.52, 4.31, 0);
      // - Vòi #3 (Mặt tiền vát 45° — chuyển sang sát cạnh bồn tam giác BH3 góc nhọn P2): (11.33, 0.74, 0.97), cao hơn miệng bồn BH3 (0,645 m) để tưới thẳng!
      buildBalconyWallTap(11.33, 0.74, 0.97, Math.PI / 4);

      // Tuyến ống cấp Nước Tổng Chung (màu Cyan - trích trước đồng hồ phòng): HẠ THẲNG ĐỨNG XUỐNG LỚP CÁN NỀN SÀN T2 (y = F1_H + 0.03 m)
      // ĐI Ở z = 4,05 m ĐỂ VÒNG MẶT TRONG CỘT C4 & C6 (0% ĐỤC CỘT BTCT), RỒI MỚI NGÓC THẲNG ĐỨNG 90° LÊN 3 VÒI BAN CÔNG!
      var yScreedT2 = F1_H + 0.03;
      addPipeRouteT2([
        [4.18, F1_H + 0.94, 1.44], [4.05, yScreedT2, 1.44], [4.05, yScreedT2, 4.05],
        [0.33, yScreedT2, 4.05], [0.33, yScreedT2, 4.18], [0.33, F1_H + 0.52, 4.18], [0.33, F1_H + 0.52, 4.32]
      ], 0.013, mats.pipeMainFeedCyan); // Nhánh âm nền -> ngóc đứng ra Vòi ban công #1 (Mặt 8m trái)
      addPipeRouteT2([
        [4.05, yScreedT2, 4.05], [7.64, yScreedT2, 4.05], [7.64, yScreedT2, 4.18], [7.64, F1_H + 0.52, 4.18], [7.64, F1_H + 0.52, 4.32]
      ], 0.013, mats.pipeMainFeedCyan); // Nhánh âm nền -> ngóc đứng ra Vòi ban công #2 (Mặt 8m phải x=7,64m)
      addPipeRouteT2([
        [7.64, yScreedT2, 4.05], [7.88, yScreedT2, 4.05], [11.24, yScreedT2, 0.88],
        [11.24, F1_H + 0.74, 0.88], [11.34, F1_H + 0.74, 0.98]
      ], 0.013, mats.pipeMainFeedCyan); // Nhánh âm nền -> ngóc đứng ra Vòi ban công #3 (cạnh bồn tam giác BH3)

      // HỘP TỦ KỸ THUẬT CỬA KÍNH CHỨA 2 ĐỒNG HỒ NƯỚC ĐIỆN TỬ T2 (ĐHN-P1 & ĐHN-P2):
      // ĐẶT NGAY TRÊN ĐẦU MÁY GIẶT MỚI (x=4.245, cao y=1.38m, z=1.56 — SÁT CẠNH TRỤC TÉC 1500L, DÀNH TRỌN MẢNG TƯỜNG z=1.92..2.28 BẮT THANG SẮT ÁP TƯỜNG!):
      var wmBoxG = new THREE.Group();
      wmBoxG.userData.partName = 'Hộp tủ kính 2 Đồng hồ nước điện tử Wi-Fi Phòng 1 & Phòng 2 (Đặt sát trục ống Bồn ngang 1500L trên Máy giặt z=1,56m · Cánh kính mở 105°)';
      wmBoxG.position.set(4.245, 1.38, 1.56);
      wmBoxG.add(h.createBox(0.012, 0.40, 0.46, -0.042, 0, 0, mats.cabinetWhite, true));
      wmBoxG.add(h.createBox(0.095, 0.014, 0.46, 0, 0.193, 0, mats.pipeMainFeedCyan, true));
      wmBoxG.add(h.createBox(0.095, 0.014, 0.46, 0, -0.193, 0, mats.cabinetWhite, true));
      wmBoxG.add(h.createBox(0.095, 0.40, 0.014, 0, 0, -0.223, mats.cabinetWhite, true));
      wmBoxG.add(h.createBox(0.095, 0.40, 0.014, 0, 0, 0.223, mats.cabinetWhite, true));
      var wmT2DoorPiv = new THREE.Group();
      wmT2DoorPiv.position.set(0.046, 0, -0.22);
      wmT2DoorPiv.add(h.createBox(0.014, 0.37, 0.44, 0, 0, 0.22, mats.glass, true));
      wmT2DoorPiv.add(h.createBox(0.024, 0.055, 0.014, 0.012, 0, 0.41, mats.stainless, false));
      wmBoxG.add(wmT2DoorPiv);
      cabDoors.push({ pivot: wmT2DoorPiv, closedRotY: 0, openDeltaY: Math.PI * 0.58, boxNode: wmBoxG });
      wmBoxG.add(h.createBox(0.055, 0.042, 0.075, 0.01, 0.225, -0.14, mats.screenDark, true));
      wmBoxG.add(h.createBox(0.012, 0.010, 0.012, 0.040, 0.225, -0.14, mats.pipeWasteGreen, false));
      buildWaterMeter(wmBoxG, 0.005, -0.08, 0, Math.PI / 2);
      buildWaterMeter(wmBoxG, 0.005, 0.08, 0, Math.PI / 2);
      g.archT2Group.add(wmBoxG);

      // Trục cấp nước tổng ngay dưới Bơm tăng áp Bồn ngang 1500L thả thẳng vào đầu vào Hộp 2 Đồng hồ nước (z=1.42)
      addPipeRouteT2([
        [4.12, F1_H + 1.80, 1.42], [4.25, F1_H + 1.46, 1.42]
      ], 0.016, mats.pipeSupplyBlue);

      // Hàm dựng VAN KHÓA NƯỚC TỔNG CHUNG CHO TỪNG PHÒNG GẮN TRỰC TIẾP TRÊN TƯỜNG TRONG NHÀ VỆ SINH CÁC PHÒNG (Cao 0,96 m vừa tầm tay, đóng/mở cực dễ cho cả WC + Bếp phòng đó!)
      function buildRoomWcMasterShutoffValve(targetArchG, vx, vy, vz, rotY, roomTitle) {
        var vg = new THREE.Group();
        vg.userData.partName = 'VAN KHÓA NƯỚC TỔNG CHUNG ' + roomTitle + ' (Gắn âm tường trong Nhà vệ sinh cao 0,96m · Khóa 1 chạm toàn bộ nước WC & Bếp của ' + roomTitle + ')';
        vg.position.set(vx, vy, vz);
        vg.rotation.y = rotY || 0;
        // Mặt bích Inox âm tường sạch đẹp + Thân van bi đồng + Trục xoay + Tay gạt khóa tổng màu ĐỎ nổi bật dễ tìm khi cần khóa gấp
        vg.add(h.createBox(0.092, 0.092, 0.012, 0, 0, 0.006, mats.stainless, true));
        vg.add(h.createBox(0.076, 0.020, 0.015, 0, -0.028, 0.007, mats.pipeSupplyBlue, false)); // Nhãn xanh "VAN TỔNG"
        var bodyCyl = h.createCyl(0.020, 0.020, 0.048, 14, 0, 0.008, 0.026, mats.braceRod);
        bodyCyl.rotation.x = Math.PI / 2;
        vg.add(bodyCyl);
        vg.add(h.createCyl(0.009, 0.009, 0.026, 10, 0, 0.030, 0.034, mats.stainless));
        vg.add(h.createBox(0.088, 0.016, 0.020, 0.028, 0.042, 0.034, mats.pipeSoilRed, true)); // Tay gạt van tổng màu ĐỎ
        targetArchG.add(vg);
      }

      // --- TUYẾN NƯỚC RIÊNG SỐ 1: ĐỒNG HỒ NƯỚC PHÒNG 1 (ĐHN-P1 tại z=1.56) -> XUYÊN TƯỜNG VÀO VAN KHÓA TỔNG TRONG TƯỜNG WC PHÒNG 1 (4.115, y=0.96, z=1.90)! ---
      buildRoomWcMasterShutoffValve(g.archT2Group, 4.115, 0.96, 1.90, -Math.PI / 2, 'PHÒNG 1 TẦNG 2');
      var yScreedWcT2 = F1_H + 0.025;
      addPipeRouteT2([
        [4.25, F1_H + 1.30, 1.70], [4.16, F1_H + 1.30, 1.70],
        [4.16, F1_H + 0.96, 1.93], [4.11, F1_H + 0.96, 1.93]
      ], 0.015, mats.pipeSupplyBlue);
      // 2) Sau VAN TỔNG PHÒNG 1 (z=1.87): Hạ xuống chia ra toàn bộ thiết bị trong WC P1 VÀ nhánh cấp sang Chậu rửa Bếp Phòng 1:
      addPipeRouteT2([
        [4.11, F1_H + 0.96, 1.87], [4.10, yScreedWcT2, 1.87],
        [4.10, yScreedT2, 4.14], [0.48, yScreedT2, 4.14], [0.48, F1_H + 0.62, 4.14], [0.48, F1_H + 0.62, 3.96]
      ], 0.013, mats.pipeSupplyBlue);
      addPipeRouteT2([
        [4.10, yScreedWcT2, 1.87], [4.10, yScreedWcT2, 0.24],
        [2.92, yScreedWcT2, 0.24], [2.92, yScreedWcT2, 0.66], [2.92, F1_H + 1.86, 0.66], [3.04, F1_H + 1.86, 0.66]
      ], 0.014, mats.pipeSupplyBlue); // Trục Lạnh âm nền WC P1 -> leo thẳng đứng 90° lên cút Lạnh đáy Bình NL P1
      addPipeRouteT2([[4.10, yScreedWcT2, 1.68], [4.10, F1_H + 0.56, 1.68], [3.96, F1_H + 0.56, 1.68], [3.96, F1_H + 0.80, 1.65]], 0.011, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Lavabo WC P1
      addPipeRouteT2([[4.10, yScreedWcT2, 0.82], [4.10, F1_H + 0.30, 0.82], [3.98, F1_H + 0.30, 0.82], [3.98, F1_H + 0.42, 0.82]], 0.011, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Bồn cầu WC P1
      addPipeRouteT2([[3.48, yScreedWcT2, 0.24], [3.48, yScreedWcT2, 0.16], [3.48, F1_H + 0.48, 0.16], [3.48, F1_H + 0.48, 0.19]], 0.012, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Vòi giặt thấp 0,48m WC P1
      addPipeRouteT2([[3.555, yScreedWcT2, 0.24], [3.555, yScreedWcT2, 0.16], [3.555, F1_H + 0.92, 0.16], [3.555, F1_H + 0.92, 0.19]], 0.012, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Chân Lạnh Củ sen WC P1
      // Đường Nước NÓNG PPR chịu nhiệt WC P1: Từ cút Nóng đáy Bình NL P1 hạ thẳng đứng 90° xuống lớp cán nền -> chia vuông góc tới Củ sen & Vòi Lavabo
      addPipeRouteT2([
        [3.04, F1_H + 1.86, 0.78], [2.92, F1_H + 1.86, 0.78], [2.92, yScreedWcT2 + 0.01, 0.78],
        [2.92, yScreedWcT2 + 0.01, 0.20], [4.06, yScreedWcT2 + 0.01, 0.20],
        [4.06, yScreedWcT2 + 0.01, 1.56], [4.06, F1_H + 0.56, 1.56], [3.96, F1_H + 0.56, 1.56], [3.96, F1_H + 0.80, 1.59]
      ], 0.013, mats.pipeHotOrange);
      addPipeRouteT2([[3.405, yScreedWcT2 + 0.01, 0.20], [3.405, F1_H + 0.92, 0.16], [3.405, F1_H + 0.92, 0.19]], 0.012, mats.pipeHotOrange); // Ngóc đứng 90° lên Chân Nóng Củ sen WC P1

      // --- TUYẾN NƯỚC RIÊNG SỐ 2: ĐỒNG HỒ NƯỚC PHÒNG 2 (ĐHN-P2 tại z=1.56) -> ĐI ÂM NỀN SÀN ĐẶC (z=ST_Z1+0.08=2.66) SANG VAN KHÓA TỔNG TRONG TƯỜNG WC PHÒNG 2 (6.325, y=0.96, z=1.88)! ---
      var zCrossP2 = (C.ST_Z1 || 2.58) + 0.08;
      buildRoomWcMasterShutoffValve(g.archT2Group, 6.325, 0.96, 1.88, Math.PI / 2, 'PHÒNG 2 TẦNG 2');
      addPipeRouteT2([
        [4.25, F1_H + 1.46, 1.70], [4.28, yScreedT2, 1.70], [4.28, yScreedT2, zCrossP2], [6.30, yScreedT2, zCrossP2],
        [6.30, yScreedWcT2, 1.91], [6.30, F1_H + 0.96, 1.91], [6.33, F1_H + 0.96, 1.91]
      ], 0.015, mats.pipeSupplyBlue);
      addPipeRouteT2([
        [6.33, F1_H + 0.96, 1.85], [6.34, yScreedWcT2, 1.85], [6.34, yScreedWcT2, 0.26]
      ], 0.014, mats.pipeSupplyBlue);
      addPipeRouteT2([[6.34, yScreedWcT2, 1.42], [6.34, F1_H + 0.56, 1.42], [6.37, F1_H + 0.56, 1.42], [6.37, F1_H + 0.80, 1.39]], 0.011, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Lavabo WC P2
      addPipeRouteT2([[6.34, yScreedWcT2, 1.00], [6.34, F1_H + 0.25, 1.00], [6.36, F1_H + 0.25, 1.00]], 0.011, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Bồn cầu WC P2
      // Cấp Lạnh sang Bình nóng lạnh WC P2 (đi ngang dưới lớp cán nền vòng trước Cột 3-B tại z=0.26 -> ngóc thẳng đứng 90° trên tường gạch x=7.26 lên đáy Bình NL P2, KHÔNG đục Cột 3-B!)
      addPipeRouteT2([
        [6.34, yScreedWcT2, 0.26], [7.26, yScreedWcT2, 0.26], [7.26, yScreedWcT2, 1.06],
        [7.26, F1_H + 1.98, 1.06], [7.14, F1_H + 1.98, 1.06]
      ], 0.014, mats.pipeSupplyBlue);
      addPipeRouteT2([[6.84, yScreedWcT2, 0.26], [6.84, yScreedWcT2, 0.16], [6.84, F1_H + 0.48, 0.16], [6.84, F1_H + 0.48, 0.19]], 0.012, mats.pipeSupplyBlue);   // Ngóc đứng 90° lên Vòi giặt thấp 0,48m WC P2
      addPipeRouteT2([[6.915, yScreedWcT2, 0.26], [6.915, yScreedWcT2, 0.16], [6.915, F1_H + 0.92, 0.16], [6.915, F1_H + 0.92, 0.19]], 0.012, mats.pipeSupplyBlue); // Ngóc đứng 90° lên Chân Lạnh Củ sen WC P2
      // Nhánh Lạnh sang Chậu rửa Bếp Phòng 2: Chạy ngang dưới lớp cán nền dọc chân tường x=6.34 (qua dưới ngưỡng cửa lùa Phòng 2 100% âm nền!) -> ngóc đứng 90° lên Chậu bếp P2
      addPipeRouteT2([
        [6.34, yScreedWcT2, 1.42], [6.34, yScreedT2, 4.14], [7.90, yScreedT2, 4.14],
        [8.56, yScreedT2, 3.48], [8.56, F1_H + 0.62, 3.48], [8.56, F1_H + 0.62, 3.38]
      ], 0.013, mats.pipeSupplyBlue);
      // Đường Nước NÓNG PPR chịu nhiệt WC P2: Hạ thẳng đứng 90° từ đáy Bình NL P2 xuống lớp cán nền (vòng trước Cột 3-B!) -> ngóc đứng 90° lên Củ sen & Vòi Lavabo WC P2
      addPipeRouteT2([
        [7.14, F1_H + 1.98, 1.18], [7.26, F1_H + 1.98, 1.18], [7.26, yScreedWcT2 + 0.01, 1.18],
        [7.26, yScreedWcT2 + 0.01, 0.22], [6.38, yScreedWcT2 + 0.01, 0.22],
        [6.38, yScreedWcT2 + 0.01, 1.30], [6.38, F1_H + 0.56, 1.30], [6.37, F1_H + 0.56, 1.30], [6.37, F1_H + 0.80, 1.33]
      ], 0.013, mats.pipeHotOrange);
      addPipeRouteT2([[6.765, yScreedWcT2 + 0.01, 0.22], [6.765, F1_H + 0.92, 0.16], [6.765, F1_H + 0.92, 0.19]], 0.012, mats.pipeHotOrange); // Ngóc đứng 90° lên Chân Nóng Củ sen WC P2

      // --- TUYẾN NƯỚC RIÊNG SỐ 3: HỘP TỦ ĐỒNG HỒ NƯỚC TẦNG 1 (ĐHN-T1 tại x=3.66, cao 1,08m — CÓ CÁNH CỬA BẢN LỀ MỞ RỘNG XEM RÕ ĐỒNG HỒ & 2 VAN KHÓA BÊN TRONG!) ---
      var wmBoxT1 = new THREE.Group();
      wmBoxT1.userData.partName = 'Hộp tủ Đồng hồ nước điện tử Wi-Fi Tầng 1 (ĐHN-T1 · Cánh tủ mở ra xem rõ đồng hồ & 2 van khóa bên trong)';
      wmBoxT1.position.set(3.66, 1.08, 0.195);
      // Lòng hộp rỗng 5 mặt để khi mở cánh cửa nhìn thấy trọn bộ Đồng hồ nước, màn LCD & 2 van bi đỏ bên trong
      wmBoxT1.add(h.createBox(0.42, 0.24, 0.012, 0, 0.01, -0.044, mats.cabinetWhite, true));
      wmBoxT1.add(h.createBox(0.42, 0.016, 0.10, 0, 0.125, 0, mats.pipeMainFeedCyan, true));
      wmBoxT1.add(h.createBox(0.42, 0.014, 0.10, 0, -0.105, 0, mats.cabinetWhite, true));
      wmBoxT1.add(h.createBox(0.014, 0.24, 0.10, -0.203, 0.01, 0, mats.cabinetWhite, true));
      wmBoxT1.add(h.createBox(0.014, 0.24, 0.10, 0.203, 0.01, 0, mats.cabinetWhite, true));
      var wmT1DoorPiv = new THREE.Group();
      wmT1DoorPiv.position.set(0.20, 0.01, 0.050);
      wmT1DoorPiv.add(h.createBox(0.40, 0.22, 0.012, -0.20, 0, 0, mats.glass, true));
      wmT1DoorPiv.add(h.createBox(0.014, 0.055, 0.022, -0.37, 0, 0.012, mats.stainless, false));
      wmBoxT1.add(wmT1DoorPiv);
      cabDoors.push({ pivot: wmT1DoorPiv, closedRotY: 0, openDeltaY: Math.PI * 0.58, boxNode: wmBoxT1 });
      wmBoxT1.add(h.createCyl(0.014, 0.014, 0.10, 10, 0.24, 0, 0, mats.pipeSupplyBlue));
      wmBoxT1.add(h.createCyl(0.014, 0.014, 0.14, 10, -0.20, -0.07, 0, mats.pipeSupplyBlue));
      wmBoxT1.add(h.createBox(0.072, 0.042, 0.055, 0.13, 0.155, 0, mats.screenDark, true));
      wmBoxT1.add(h.createBox(0.012, 0.010, 0.012, 0.13, 0.155, 0.029, mats.pipeWasteGreen, false));
      buildWaterMeter(wmBoxT1, 0, 0, 0.006, 0);
      g.archT1Group.add(wmBoxT1);
      // VAN KHÓA TỔNG CHUNG TẦNG 1 GẮN TRÊN TƯỜNG TRONG NHÀ VỆ SINH TẦNG 1 (x=1.535, y=0.96m, z=1.18m ngay cạnh cửa WC1 — mở/khóa toàn bộ nước Tầng 1 cực dễ!):
      buildRoomWcMasterShutoffValve(g.archT1Group, 1.535, 0.96, 1.18, -Math.PI / 2, 'TẦNG 1');
      addPipeRouteT2([[4.18, F1_H + 1.00, 0.36], [4.02, F1_H + 1.00, 0.08], [4.02, F1_H - 0.08, 0.08]], 0.016, mats.pipeSupplyBlue);
      addPipeRouteT1([[4.02, F1_H - 0.08, 0.08], [4.02, 1.08, 0.08], [3.84, 1.08, 0.08], [3.84, 1.08, 0.19]], 0.016, mats.pipeSupplyBlue);
      addPipeRoute([
        [3.48, 1.08, 0.19], [3.48, 0.52, 0.09], [1.59, 0.52, 0.09],
        [1.59, 0.52, 1.15], [1.59, 0.96, 1.15], [1.53, 0.96, 1.15]
      ], 0.016, mats.pipeSupplyBlue);
      addPipeRoute([
        [1.53, 0.96, 1.21], [1.57, 0.52, 1.21], [1.57, 0.52, 0.09], [0.09, 0.52, 0.09],
        [0.09, 0.52, 4.22], [1.42, 0.52, 4.22], [1.42, 0.78, 3.99]
      ], 0.016, mats.pipeSupplyBlue);
      // Nhánh chia chữ T cấp nước lạnh dưới gầm chậu rửa vào Máy lọc nước RO (x=1.10, y=0.36m, z=3.95m) + dây nước tinh khiết lên vòi RO (x=1.01, y=0.81m):
      addPipeRoute([[1.12, 0.52, 4.22], [1.12, 0.34, 4.22], [1.12, 0.34, 3.84]], 0.008, mats.pipeSupplyBlue);
      addPipeRoute([[1.04, 0.38, 3.84], [1.01, 0.81, 3.98]], 0.006, mats.pipeMainFeedCyan);

      // 6a) KHU VỰC VÒI XẢ NƯỚC RỬA BỔ SUNG NGOÀI NGÕ MẶT TIỀN CHỖ BẾP T1 (THAY THẾ HOÀN TOÀN ĐẦU CHỜ BỒN RỬA PHỤ TRONG NHÀ):
      //     - DỜI SANG x = 1,82 m (CÁCH XA CỬA NGÁCH BẾP x=3.20..4.00 TỚI 1,38 M — ĐẶT CHẬU LỚN NGỒI RỬA RAU/BÁT ĐĨA BỔ SUNG KHI ĐÔNG KHÁCH RỘNG RÃI, KHÔNG VƯỚNG CỬA!)
      //     - Hạ vừa tầm y = 0,15 m (tức cao 60 cm so với mặt sân/nền ngõ -0,45 m) + PHỄU THU NƯỚC SÀN INOX (240×240 mm) NGAY DƯỚI CHÂN VÒI ĐẤU THẲNG VÀO CỐNG NGẦM HỐ GA NGÕ!
      //     - KÈM VAN KHÓA BI TAY GẠT ĐỎ BÊN TRONG BẾP (x = 1,85 m, cao y = 0,96 m ngay trên mặt bàn đá sơ chế cạnh phải Cửa sổ bếp!)
      var outKitchenTap = new THREE.Group();
      outKitchenTap.userData.partName = 'Vòi nước Inox khu ngồi rửa bổ sung ngoài ngõ chỗ Bếp T1 (x=1,82m cách cửa ngách 1,38m · Có phễu thoát sàn Inox dưới chân & van khóa đỏ trong Bếp)';
      outKitchenTap.position.set(1.82, 0.15, 4.315);
      var okFlange = h.createCyl(0.028, 0.030, 0.012, 16, 0, 0, 0.006, mats.stainless);
      okFlange.rotation.x = Math.PI / 2;
      outKitchenTap.add(okFlange);
      var okBody = h.createCyl(0.013, 0.013, 0.11, 14, 0, 0, 0.058, mats.stainless);
      okBody.rotation.x = Math.PI / 2;
      outKitchenTap.add(okBody);
      outKitchenTap.add(h.createCyl(0.012, 0.010, 0.042, 12, 0, -0.024, 0.106, mats.stainless));
      outKitchenTap.add(h.createCyl(0.010, 0.010, 0.026, 10, 0, 0.022, 0.072, mats.stainless));
      outKitchenTap.add(h.createBox(0.018, 0.010, 0.062, 0, 0.036, 0.088, mats.pipeSupplyBlue, true));
      g.archT1Group.add(outKitchenTap);

      // PHỄU THU NƯỚC SÀN INOX (240×240 mm) NGAY DƯỚI VÒI RỬA NGOÀI NGÕ (x=1,82m, z=4,46m) ĐẤU THẲNG VÀO TUYẾN CỐNG NGẦM VỀ HỐ GA NGÕ:
      var outWashGrate = new THREE.Group();
      outWashGrate.userData.partName = 'Phễu thu nước sàn Inox khu ngồi rửa bổ sung ngoài ngõ (Đấu thẳng vào cống thoát về Hố ga ngõ, không tràn nước ra đường)';
      outWashGrate.position.set(1.82, yGroundAlley + 0.010, 4.46);
      outWashGrate.add(h.createBox(0.24, 0.020, 0.24, 0, 0, 0, mats.stainless, true));
      outWashGrate.add(h.createBox(0.18, 0.022, 0.18, 0, 0.002, 0, mats.screenDark, false));
      [-0.055, -0.018, 0.018, 0.055].forEach(function (gx) {
        outWashGrate.add(h.createBox(0.012, 0.025, 0.18, gx, 0.003, 0, mats.stainless, false));
      });
      g.archT1Group.add(outWashGrate);
      addPipeRouteT1([[1.82, -0.45, 4.46], [1.82, -0.54, 4.66]], 0.032, mats.pipeWasteGreen);

      // VAN KHÓA BI TAY GẠT ĐỎ BÊN TRONG BẾP (x = 1,85 m, cao y = 0,96 m nổi rõ trên mặt bàn đá sơ chế cạnh phải Cửa sổ bếp):
      var inShutoffValve = new THREE.Group();
      inShutoffValve.userData.partName = 'VAN KHÓA BI TAY GẠT ĐỎ TRONG BẾP (x=1,85m, cao 0,96m trên bàn đá cạnh phải cửa sổ bếp · Khóa nước vòi ngoài ngõ)';
      inShutoffValve.position.set(1.85, 0.96, 4.062);
      inShutoffValve.rotation.y = Math.PI;
      inShutoffValve.add(h.createBox(0.082, 0.082, 0.014, 0, 0, 0.006, mats.ceramic, true));
      var svBody = h.createCyl(0.020, 0.020, 0.052, 14, 0, 0, 0.030, mats.braceRod);
      svBody.rotation.x = Math.PI / 2;
      inShutoffValve.add(svBody);
      inShutoffValve.add(h.createCyl(0.009, 0.009, 0.028, 10, 0, 0.024, 0.036, mats.stainless));
      inShutoffValve.add(h.createBox(0.086, 0.016, 0.020, 0.030, 0.036, 0.036, mats.pipeSoilRed, true));
      g.archT1Group.add(inShutoffValve);

      addPipeRoute([
        [1.42, 0.52, 4.22], [1.85, 0.52, 4.16], [1.85, 0.96, 4.16], [1.85, 0.96, 4.07]
      ], 0.013, mats.pipeSupplyBlue);
      addPipeRoute([
        [1.85, 0.96, 4.14], [1.82, 0.96, 4.20], [1.82, 0.15, 4.20], [1.82, 0.15, 4.32]
      ], 0.013, mats.pipeSupplyBlue);

      // 1) Nhánh Lạnh + Dây cấp nối thẳng vào cút Lạnh dưới đáy Bình nóng lạnh WC T1 (0.98, 2.02, 0.25)!
      addPipeRoute([
        [0.98, 0.52, 0.09], [0.98, 1.90, 0.09], [0.98, 1.90, 0.25], [0.98, 2.04, 0.25]
      ], 0.014, mats.pipeSupplyBlue);
      // 2) Nhánh Lạnh lên Vòi Lavabo WC T1 + Ống thoát chữ P Lavabo WC T1 đi ở tầng trên y = -0.49m (vòng qua x=1.50 ngoài ống xí z=0.85, cao hơn ống xí 23cm!)
      addPipeRoute([[1.28, 0.52, 0.09], [1.28, 0.52, 0.24], [1.25, 0.80, 0.20]], 0.011, mats.pipeSupplyBlue);
      addPipeRoute([[1.22, 0.55, 0.25], [1.22, 0.55, 0.12], [1.50, 0.04, 0.12], [1.50, -0.50, 0.12], [1.50, -0.51, 1.14]], 0.020, mats.pipeWasteGreen);
      // 3) Nhánh Lạnh + Van chữ T cấp két nước Bồn cầu 1 khối & Vòi xịt vệ sinh WC T1 (0.43, 0.38, 0.23)!
      addPipeRoute([[0.43, 0.52, 0.09], [0.43, 0.26, 0.09], [0.43, 0.26, 0.23], [0.43, 0.40, 0.23]], 0.011, mats.pipeSupplyBlue);
      // 4) Nhánh Lạnh vào Vòi giặt thấp 0,48m (0.20, 0.48, 0.98) & Chân phải Lạnh Củ sen cầm tay WC T1 (0.20, 0.92, 1.055)!
      addPipeRoute([[0.09, 0.52, 0.98], [0.09, 0.48, 0.98], [0.20, 0.48, 0.98]], 0.012, mats.pipeSupplyBlue);
      addPipeRoute([[0.09, 0.52, 1.055], [0.09, 0.92, 1.055], [0.20, 0.92, 1.055]], 0.012, mats.pipeSupplyBlue);
      // 5) Đường Nước NÓNG dùng chung từ cút Nóng đáy Bình NL WC T1 (0.86, 2.04, 0.25) -> cấp Vòi Lavabo WC1, Chân trái Nóng Củ sen WC1 VÀ Vòi Chậu rửa đôi Bếp T1!
      addPipeRoute([
        [0.86, 2.04, 0.25], [0.86, 1.90, 0.25], [0.86, 1.90, 0.09], [0.86, 0.92, 0.09],
        [1.16, 0.92, 0.09], [1.16, 0.52, 0.09], [1.16, 0.52, 0.24], [1.19, 0.80, 0.20]
      ], 0.013, mats.pipeHotOrange);
      addPipeRoute([
        [0.86, 0.92, 0.09], [0.09, 0.92, 0.09], [0.09, 0.92, 0.905], [0.20, 0.92, 0.905]
      ], 0.013, mats.pipeHotOrange);
      addPipeRoute([
        [0.09, 0.92, 0.905], [0.09, 0.64, 0.905], [0.09, 0.64, 4.21], [1.30, 0.64, 4.21], [1.30, 0.78, 3.99]
      ], 0.014, mats.pipeHotOrange);

      // 7. HỆ THỐNG HÚT MÙI WC ĐẦY ĐỦ 3 THÀNH PHẦN NHÌN RÕ TRỰC QUAN:
      //    (1) CỬA HÚT GIÓ CÓ NAN CHỚP & 7 CÁNH QUẠT TRONG LÒNG WC (dưới trần bê tông WC)
      //    (2) ỐNG HÚT uPVC Ø110 DẪN TỪ WC LÊN KHOẢNG TRỐNG TRÊN TRẦN GIẢ (y = 2,95 m > trần giả 2,82 m)
      //    (3) BẦU QUẠT HÚT ĐỒNG TRỤC TĂNG ÁP (Ø210 mm, CÓ GIÁ TREO TY REN, ĐAI XIẾT INOX & HỘP ĐIỆN) TREO TRÊN TRẦN GIẢ ĐẨY THẲNG RA CHỤP CHỚP NGOÀI TƯỜNG!
      function buildWcIntakeGrilleWithBlades(fanParent, x, y, z, rotX, rotY, fanCode, fanLabel) {
        var fg = new THREE.Group();
        fg.userData.partName = fanLabel || 'Cửa hút mùi nhà vệ sinh (220×220 mm) có lưới chớp & cánh quạt hút (Nhóm 🌬️ Thông gió & Điều hòa)';
        if (fanCode) fg.userData.fanCode = fanCode;
        fg.position.set(x, y, z);
        if (rotY) fg.rotation.y = rotY;
        if (rotX) fg.rotation.x = rotX;

        // Cổ thu ống tròn Ø110 phía sau xuyên tường/trần nối vào ống hút
        var spigot = h.createCyl(0.052, 0.052, 0.12, 18, 0, 0, -0.055, mats.exhaustCyan);
        spigot.rotation.x = Math.PI / 2;
        fg.add(spigot);

        // Khung mặt nạ vuông 220×220 mm ốp trong lòng WC + Họng hút tròn đen sâu tạo chiều sâu rõ nét
        fg.add(h.createBox(0.22, 0.22, 0.018, 0, 0, 0.009, mats.kDoorWhite, true));
        var throat = h.createCyl(0.074, 0.074, 0.020, 22, 0, 0, 0.011, mats.screenDark);
        throat.rotation.x = Math.PI / 2;
        fg.add(throat);

        // 7 Cánh quạt tuabin nghiêng 3D + Bầu trục tâm quạt gom vào rotorGroup để quay thực tế khi bật công tắc!
        var rotorGroup = new THREE.Group();
        rotorGroup.position.set(0, 0, 0.018);
        for (var bi = 0; bi < 7; bi++) {
          var ang = (bi / 7) * Math.PI * 2;
          var bWrap = new THREE.Group();
          bWrap.rotation.z = ang;
          var blade = h.createBox(0.048, 0.018, 0.005, 0.040, 0, 0, mats.exhaustCyan, false);
          blade.rotation.x = 0.48;
          bWrap.add(blade);
          rotorGroup.add(bWrap);
        }
        var centerHub = h.createCyl(0.020, 0.018, 0.024, 14, 0, 0, 0.001, mats.stainless);
        centerHub.rotation.x = Math.PI / 2;
        rotorGroup.add(centerHub);
        fg.add(rotorGroup);
        fg.userData.rotorGroup = rotorGroup;

        // 4 Thanh nan bảo vệ mảnh ngang trước mặt cửa hút
        [-0.048, -0.016, 0.016, 0.048].forEach(function (gy) {
          fg.add(h.createBox(0.155, 0.005, 0.006, 0, gy, 0.023, mats.ceramic, false));
        });
        fanParent.add(fg);
        return fg;
      }

      // Hàm dựng BẦU QUẠT HÚT ĐỒNG TRỤC TĂNG ÁP NỐI ỐNG Ø110 (Inline Centrifugal Duct Fan: Thân bầu Ø210, 2 côn thu, 2 đai cổ dê Inox, hộp tụ điện & ty treo lên xà gồ)
      function buildInlineDuctBlower(fanParent, x, y, z, rotY, addCeilingHangers) {
        var bg = new THREE.Group();
        bg.userData.partName = 'Quạt hút mùi đồng trục tăng áp nối ống Ø110 nhà vệ sinh (Nhóm 🌬️ Thông gió & Điều hòa)';
        bg.position.set(x, y, z);
        if (rotY) bg.rotation.y = rotY;

        // Thân bầu quạt ly tâm phình to Ø210 mm × dài 160 mm + vành gân giữa thân quạt
        var drum = h.createCyl(0.105, 0.105, 0.16, 24, 0, 0, 0, mats.pipeSupplyBlue);
        drum.rotation.x = Math.PI / 2;
        h.addEdges(drum, 26);
        bg.add(drum);
        var flangeRing = h.createCyl(0.114, 0.114, 0.020, 24, 0, 0, 0, mats.trussSteel);
        flangeRing.rotation.x = Math.PI / 2;
        bg.add(flangeRing);

        // Côn thu đầu hút (-Z) & Côn thu đầu đẩy (+Z) chuyển mượt từ bầu Ø210 về ống uPVC Ø110
        var coneIn = h.createCyl(0.103, 0.054, 0.085, 22, 0, 0, -0.12, mats.exhaustCyan);
        coneIn.rotation.x = Math.PI / 2;
        bg.add(coneIn);
        var coneOut = h.createCyl(0.054, 0.103, 0.085, 22, 0, 0, 0.12, mats.exhaustCyan);
        coneOut.rotation.x = Math.PI / 2;
        bg.add(coneOut);

        // 2 Đai xiết cổ dê Inox khóa chặt đầu nối ống hút (-0.175) & ống đẩy (+0.175)
        [-0.175, 0.175].forEach(function (cz) {
          var clamp = h.createCyl(0.059, 0.059, 0.024, 20, 0, 0, cz, mats.stainless);
          clamp.rotation.x = Math.PI / 2;
          bg.add(clamp);
        });

        // Hộp đấu điện & tụ khởi động gắn trên lưng bầu quạt + nhãn đỏ hướng gió
        bg.add(h.createBox(0.075, 0.052, 0.085, 0, 0.118, -0.01, mats.elecPanelMat, true));
        bg.add(h.createBox(0.036, 0.012, 0.070, 0.106, 0.01, 0.0, mats.pipeHotOrange, false));

        // Đế thép & 2 Ty ren treo chống rung bắt lên khung kèo/xà gồ phía trên trần giả
        if (addCeilingHangers) {
          bg.add(h.createBox(0.25, 0.012, 0.06, 0, -0.112, 0, mats.trussSteel, true));
          [-0.118, 0.118].forEach(function (hx) {
            bg.add(h.createCyl(0.005, 0.005, 0.34, 8, hx, 0.055, 0, mats.hangerRod));
          });
        }
        fanParent.add(bg);
      }

      addPipeRouteT1([
        [3.10, -0.48, 2.10], [3.10, -0.46, 4.08], [3.10, 2.75, 4.08], [3.10, 2.75, 4.38]
      ], 0.026, mats.elecPowerPurple);
      mepT1Group.add(h.createCyl(0.045, 0.055, 0.08, 12, 3.10, 2.73, 4.40, mats.stainless));

      // - Hệ hút mùi #1 (WC Tầng 1 góc Trục 1–B tại x = 0.38m — Hiển thị đồng bộ 100% Quạt + Ống uPVC Ø110 + Đai Inox bắt tường + Chụp thông gió Inox ngoài mặt tường trong exhaustT1Group!):
      ctx.refs.exhaustFans = ctx.refs.exhaustFans || {};
      ctx.refs.exhaustFans['QH-WC1'] = buildWcIntakeGrilleWithBlades(
        exhaustT1Group, 0.38, 2.50, 1.30, 0, Math.PI,
        'QH-WC1', 'QH-WC1: Quạt hút mùi đồng trục Ø110 WC T1 (CT-T1-03 Hạt 2 · Lộ T1-06)'
      );
      buildInlineDuctBlower(exhaustT1Group, 0.38, 2.50, 1.72, 0, false);
      addExhaustPipePath(exhaustT1Group, [[0.38, 2.50, 1.30], [0.38, 2.50, 1.54], [0.38, 2.50, 1.90], [0.38, 2.48, 4.32]]);
      [1.72, 2.45, 3.20, 3.92].forEach(function (czClamp) {
        exhaustT1Group.add(h.createBox(0.24, 0.024, 0.032, 0.26, 2.49, czClamp, mats.steel, false));
        var ringClamp = h.createCyl(0.056, 0.056, 0.026, 16, 0.38, 2.495, czClamp, mats.stainless);
        ringClamp.rotation.x = Math.PI / 2;
        exhaustT1Group.add(ringClamp);
      });

      // - Ống hút mùi Bếp Tầng 1 Ø150 + Chụp thông gió Inox chắn mưa ngoài mặt tường Tầng 1 (x = 2.46, cao 2.42 m):
      exhaustT1Group.add(h.createSegmentTube(new THREE.Vector3(2.46, 1.50, 3.88), new THREE.Vector3(2.46, 2.42, 3.88), 0.07, mats.exhaustCyan));
      addExhaustPipePath(exhaustT1Group, [[2.46, 2.42, 3.88], [2.46, 2.42, 4.32]]);

      // - Hệ hút mùi #2 (WC Phòng 1 T2 — x = 3,90 m, xếp đồng bộ cả hộp bọc ống đứng vào exhaustT2Group thuộc nhóm Thông gió & Điều hòa!):
      ctx.refs.exhaustFans['QH-P1'] = buildWcIntakeGrilleWithBlades(
        exhaustT2Group, 3.90, 2.08, 2.00, 0, Math.PI,
        'QH-P1', 'QH-P1: Quạt hút mùi đồng trục Ø110 WC Phòng 1 (CT-P1-02 Hạt 2 · Lộ P1-04)'
      );
      exhaustT2Group.add(h.createBox(0.16, 0.84, 0.16, 3.90, 2.40, 2.15, mats.wallInner, true));
      buildInlineDuctBlower(exhaustT2Group, 3.90, 2.95, 2.68, 0, true);
      addExhaustPipePath(exhaustT2Group, [
        [3.90, 2.08, 2.12], [3.90, 2.08, 2.15], [3.90, 2.95, 2.15],
        [3.90, 2.95, 2.50], [3.90, 2.95, 2.86], [3.90, 2.87, 4.32]
      ]);

      // - Hệ hút mùi #3 (WC Phòng 2 T2 — chạy THẲNG TẮP 1 ĐƯỜNG tại x = 6,52 m trên trần giả, đẩy xuyên tường ra chụp chớp Inox ngoài mặt ngõ 8m!):
      ctx.refs.exhaustFans['QH-P2'] = buildWcIntakeGrilleWithBlades(
        exhaustT2Group, 6.52, C.WC2_H - 0.01, 1.72, Math.PI / 2, 0,
        'QH-P2', 'QH-P2: Quạt hút mùi đồng trục Ø110 WC Phòng 2 (CT-P2-02 Hạt 2 · Lộ P2-04)'
      );
      buildInlineDuctBlower(exhaustT2Group, 6.52, 2.95, 2.68, 0, true);
      addExhaustPipePath(exhaustT2Group, [
        [6.52, C.WC2_H + 0.04, 1.72], [6.52, 2.95, 1.72],
        [6.52, 2.95, 2.50], [6.52, 2.95, 2.86], [6.52, 2.87, 4.32]
      ]);

      // 8. Phễu thu sàn Inox & Mũi tên chỉ hướng dốc thoát sàn WC T1, WC P1 & WC P2
      mechT1Group.add(h.createBox(0.11, 0.012, 0.11, 0.38, 0.022, 1.12, mats.stainless, false));
      addSlopeArrows(slopesT1Group, 0.38, 1.12, [[1.36, 0.76], [1.14, 0.50], [1.28, 1.16]], 0.02);

      mechT2Group.add(h.createBox(0.11, 0.012, 0.11, 3.84, 0.026, 0.34, mats.stainless, false));
      addSlopeArrows(slopesT2Group, 3.84, 0.34, [[3.02, 1.66], [3.12, 0.96], [3.06, 0.36]], 0.024);

      mechT2Group.add(h.createBox(0.11, 0.012, 0.11, 6.58, 0.026, 0.36, mats.stainless, false));
      addSlopeArrows(slopesT2Group, 6.58, 0.36, [[7.15, 1.56], [7.12, 0.88], [7.05, 0.40]], 0.024);
    }
  };
})(window.House3D);
