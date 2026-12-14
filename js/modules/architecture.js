/**
 * MÔ-ĐUN KIẾN TRÚC (ARCHITECTURE):
 * Nền đất, bản sàn T1 & T2, tường bao & tường ngăn, hệ cửa đi / cửa sổ / cửa lùa / cửa cuốn,
 * cầu thang chữ U BTCT 19 bậc, lan can ban công, rèm cửa, mành tre khu phơi, thang leo téc & mái tôn PU.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.architecture = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var g = ctx.groups;

      var F1_H = C.F1_H;
      var F2_H = C.F2_H;
      var WC1_H = C.WC1_H;
      var WC2_H = C.WC2_H;

      var ST_X0 = C.ST_X0;
      var ST_W = C.ST_W;
      var ST_GAP = C.ST_GAP;
      var ST_CX = C.ST_CX;
      var ST_X1 = C.ST_X1;
      var ST_Z0 = C.ST_Z0;
      var ST_LZ = C.ST_LZ;
      var ST_TREAD = C.ST_TREAD;
      var ST_Z1_F1 = C.ST_Z1_F1;
      var ST_Z1 = C.ST_Z1;
      var ST_HOLE_LEFT_Z = C.ST_HOLE_LEFT_Z;
      var ST_STEPS_F1 = C.ST_STEPS_F1;
      var ST_STEPS_WIND = C.ST_STEPS_WIND;
      var ST_STEPS_F2 = C.ST_STEPS_F2;
      var RH = C.RH;
      var RAIL_H = C.RAIL_H;

      var archSiteGroup = g.archSiteGroup;
      var archT1Group = g.archT1Group;
      var landscapeT1Group = g.landscapeT1Group || archT1Group;
      var archT2Group = g.archT2Group;
      var landscapeT2Group = g.landscapeT2Group || archT2Group;
      var wc2SlabsGroup = g.wc2SlabsGroup;
      var roofGroup = g.roofGroup;

      // Mặt nền khu đất & lưới tọa độ tham chiếu
      var groundMesh = h.createBox(28, 0.08, 18, 6.0, -0.49, 3.0, mats.ground, false);
      archSiteGroup.add(groundMesh);
      var gridHelper = new THREE.GridHelper(24, 24, 0x8294a8, 0xb5c4d4);
      gridHelper.position.set(6.0, -0.445, 3.0);
      g.rootGroup.add(gridHelper);

      // 1) Hàm dựng CỬA NHÔM NHÀ VỆ SINH "NVS" HIỆN CÓ + VIỀN BO 2,5 PHÂN (25 mm) Ở 3 CẠNH (2 BÊN & TRÊN, DƯỚI KHÔNG CÓ VIỀN BO!)
      //    Hỗ trợ hingeInside = true để đặt bản lề mặt trong tường, mở cánh gọn VÀO TRONG áp sát tường trống mà không chiếm không gian phòng bên ngoài!
      function buildAlumNVSDoorWithTrim(parent, wClear, hClear, wallThick, xCenter, zCenter, rotY, swingSign, hingeInside) {
        var wrap = new THREE.Group();
        wrap.position.set(xCenter, 0, zCenter);
        wrap.rotation.y = rotY || 0;

        var trimW = 0.025; // Viền bo nhôm 2,5 phân (25 mm) đúng thực tế chủ nhà cung cấp!
        var frameD = wallThick + 0.016;
        // Khung bao cửa nhôm NVS (2 thanh đứng + 1 thanh ngang trên; dưới đáy KHÔNG có khung/viền bo để không đọng nước!)
        wrap.add(h.createBox(0.038, hClear, wallThick, -wClear / 2 + 0.019, hClear / 2, 0, mats.kDoorWhite, true));
        wrap.add(h.createBox(0.038, hClear, wallThick, wClear / 2 - 0.019, hClear / 2, 0, mats.kDoorWhite, true));
        wrap.add(h.createBox(wClear, 0.038, wallThick, 0, hClear - 0.019, 0, mats.kDoorWhite, true));

        // NẸP VIỀN BO 2,5 PHÂN (0,025 m) BAO 3 CHIỀU (TRÁI, PHẢI, TRÊN) ÔM CẢ 2 MẶT TƯỜNG — CẠNH DƯỚI ĐỂ TRỐNG KHÔNG VIỀN BO!
        [-frameD / 2, frameD / 2].forEach(function (zf) {
          // Viền bo đứng trái (2,5 phân)
          wrap.add(h.createBox(trimW, hClear + trimW, 0.010, -wClear / 2 - trimW / 2 + 0.006, (hClear + trimW) / 2, zf, mats.stainless, true));
          // Viền bo đứng phải (2,5 phân)
          wrap.add(h.createBox(trimW, hClear + trimW, 0.010, wClear / 2 + trimW / 2 - 0.006, (hClear + trimW) / 2, zf, mats.stainless, true));
          // Viền bo ngang đỉnh trên (2,5 phân, nối khít đầu 2 viền đứng)
          wrap.add(h.createBox(wClear + trimW * 2 - 0.012, trimW, 0.010, 0, hClear + trimW / 2 - 0.006, zf, mats.stainless, true));
        });

        // Cánh cửa nhôm kính mờ NVS + lá sách chớp thông gió dưới đáy chuẩn cửa nhôm WC
        var leafW = wClear - 0.072;
        var leafH = hClear - 0.042;
        var pivot = new THREE.Group();
        var sgn = swingSign || 1;
        var zPiv = hingeInside ? (-frameD / 2 + 0.008) : (frameD / 2 - 0.008);
        pivot.position.set(sgn * (leafW / 2), 0.006, zPiv);

        var cx = -sgn * (leafW / 2);
        pivot.add(h.createBox(0.046, leafH, 0.034, cx - leafW / 2 + 0.023, leafH / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(0.046, leafH, 0.034, cx + leafW / 2 - 0.023, leafH / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(leafW, 0.048, 0.034, cx, leafH - 0.024, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(leafW, 0.055, 0.034, cx, 0.0275, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(leafW - 0.09, 0.044, 0.034, cx, 0.82, 0, mats.kDoorWhite, true));
        // Pano nhôm + khe chớp thoáng bên dưới (0.055 -> 0.80) & Kính mờ trắng sữa kín đáo bên trên
        pivot.add(h.createBox(leafW - 0.09, 0.74, 0.020, cx, 0.43, 0, mats.kDoorWhite, true));
        for (var lv = 0; lv < 5; lv++) {
          pivot.add(h.createBox(leafW - 0.16, 0.014, 0.026, cx, 0.18 + lv * 0.055, 0, mats.aluminum, false));
        }
        pivot.add(h.createBox(leafW - 0.09, leafH - 0.90, 0.014, cx, 0.845 + (leafH - 0.90) / 2, 0, mats.frostedGlass, false));
        // Tay gạt khóa cửa nhôm NVS
        pivot.add(h.createBox(0.095, 0.020, 0.075, cx - sgn * (leafW / 2 - 0.07), 0.92, 0, mats.stainless, false));

        wrap.add(pivot);
        parent.add(wrap);
        return pivot;
      }

      // 2) Hàm dựng CẶP CỬA GỖ ĐÔI 2 CÁNH HIỆN CÓ (605 + 592 = 1.197 × Cao 2.205 mm) lắp cho Cửa Đôi Mặt tiền Tầng 2!
      function buildExistingWoodLeaf(w, doorH, hingeOnLeft) {
        var pivot = new THREE.Group();
        var sgn = hingeOnLeft ? 1 : -1;
        var cx = sgn * (w / 2);
        pivot.add(h.createBox(0.062, doorH, 0.040, cx - w / 2 + 0.031, doorH / 2, 0, mats.oakDark, true));
        pivot.add(h.createBox(0.062, doorH, 0.040, cx + w / 2 - 0.031, doorH / 2, 0, mats.oakDark, true));
        pivot.add(h.createBox(w, 0.08, 0.040, cx, doorH - 0.04, 0, mats.oakDark, true));
        pivot.add(h.createBox(w, 0.105, 0.040, cx, 0.0525, 0, mats.oakDark, true));
        [0.64, 0.98, 1.72].forEach(function (ry) {
          pivot.add(h.createBox(w - 0.12, 0.062, 0.040, cx, ry, 0, mats.oakDark, true));
        });
        pivot.add(h.createBox(0.050, 1.48, 0.038, cx, 1.40, 0, mats.oakDark, true));
        var innerW = w - 0.124;
        var halfPaneW = (innerW - 0.056) * 0.5;
        pivot.add(h.createBox(innerW - 0.02, 0.48, 0.026, cx, 0.36, 0, mats.oak, true));
        [[0.81, 0.25], [1.35, 0.64], [1.94, 0.36]].forEach(function (tier) {
          pivot.add(h.createBox(halfPaneW, tier[1], 0.024, cx - halfPaneW * 0.5 - 0.026, tier[0], 0, mats.oak, true));
          pivot.add(h.createBox(halfPaneW, tier[1], 0.024, cx + halfPaneW * 0.5 + 0.026, tier[0], 0, mats.oak, true));
        });
        var knob = h.createCyl(0.022, 0.022, 0.075, 12, cx + sgn * (w / 2 - 0.052), 0.94, 0, mats.stainless);
        knob.rotation.x = Math.PI / 2;
        pivot.add(knob);
        return pivot;
      }
      function buildWhiteAlumSwingOutDoor(w, doorH) {
        var pivot = new THREE.Group();
        var cx = -w / 2;
        pivot.add(h.createBox(0.05, doorH, 0.04, -w + 0.025, doorH / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(0.05, doorH, 0.04, -0.025, doorH / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(w, 0.05, 0.04, cx, doorH - 0.025, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(w, 0.055, 0.04, cx, 0.0275, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(w - 0.10, 0.045, 0.04, cx, 0.88, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(w - 0.10, 0.80, 0.022, cx, 0.46, 0, mats.kDoorWhite, false));
        pivot.add(h.createBox(w - 0.10, doorH - 0.96, 0.014, cx, 0.905 + (doorH - 0.96) / 2, 0, mats.frostedGlass, false));
        pivot.add(h.createBox(0.10, 0.022, 0.085, -w + 0.09, 0.94, 0, mats.stainless, false));
        return pivot;
      }

      function buildWhiteAlumSlideDoor(w, doorH, handleSide) {
        var hs = handleSide || 1;
        var grp = new THREE.Group();
        grp.add(h.createBox(0.042, doorH, 0.055, 0, doorH / 2, -w / 2 + 0.028, mats.kDoorWhite, true));
        grp.add(h.createBox(0.042, doorH, 0.055, 0, doorH / 2, w / 2 - 0.028, mats.kDoorWhite, true));
        grp.add(h.createBox(0.042, 0.06, w, 0, doorH - 0.03, 0, mats.kDoorWhite, true));
        grp.add(h.createBox(0.042, 0.07, w, 0, 0.035, 0, mats.kDoorWhite, true));
        grp.add(h.createBox(0.042, 0.045, w - 0.11, 0, 0.92, 0, mats.kDoorWhite, true));
        grp.add(h.createBox(0.012, 0.83, w - 0.11, 0, 0.48, 0, mats.glass, false));
        grp.add(h.createBox(0.012, doorH - 1.01, w - 0.11, 0, 0.945 + (doorH - 1.01) / 2, 0, mats.glass, false));
        grp.add(h.createBox(0.08, 0.24, 0.024, 0, 1.02, hs * (w / 2 - 0.09), mats.stainless, false));
        return grp;
      }

      function makeFloorArrow(rotZ) {
        var sh = new THREE.Shape();
        sh.moveTo(0, 0.28);
        sh.lineTo(0.14, 0.08);
        sh.lineTo(0.055, 0.08);
        sh.lineTo(0.055, -0.24);
        sh.lineTo(-0.055, -0.24);
        sh.lineTo(-0.055, 0.08);
        sh.lineTo(-0.14, 0.08);
        sh.closePath();
        var m = new THREE.Mesh(
          new THREE.ShapeGeometry(sh),
          new THREE.MeshBasicMaterial({ color: 0x059669, side: THREE.DoubleSide })
        );
        m.rotation.x = -Math.PI / 2;
        m.rotation.z = rotZ || 0;
        return m;
      }

      // Hàm dựng Rèm vải xếp ly 3D chân thực (thanh suốt treo cố định + 2 tấm rèm trái/phải có sóng nếp gấp 3D rõ nét)
      function buildPleatedCurtain(w, hCurt) {
        var root = new THREE.Group();
        var rodLen = w + 0.18;
        // Thanh suốt treo rèm inox ngang trên đỉnh + 2 đầu chụp & bát đỡ
        var rod = h.createCyl(0.011, 0.011, rodLen, 10, 0, hCurt / 2 + 0.03, 0, mats.steel);
        rod.rotation.z = Math.PI / 2;
        root.add(rod);
        root.add(h.createCyl(0.020, 0.020, 0.028, 10, -rodLen / 2, hCurt / 2 + 0.03, 0, mats.oakDark));
        root.add(h.createCyl(0.020, 0.020, 0.028, 10, rodLen / 2, hCurt / 2 + 0.03, 0, mats.oakDark));

        var halfW = w * 0.5;
        var pleatsPerSide = Math.max(6, Math.round(halfW / 0.075));
        var pleatPitch = halfW / pleatsPerSide;

        function makeDrapeSide(dirSign) {
          // Gốc tọa độ neo tại mép ngoài (-halfW hoặc +halfW) để khi thu/kéo scale.x, rèm dồn gọn về 2 biên cửa sổ như thật!
          var sidePivot = new THREE.Group();
          sidePivot.position.x = dirSign * halfW;
          for (var i = 0; i < pleatsPerSide; i++) {
            var localX = -dirSign * (i + 0.5) * pleatPitch;
            var isCrest = (i % 2 === 0);
            var zOff = isCrest ? 0.018 : -0.016;
            var foldMat = isCrest ? mats.curtain : mats.curtainFoldDark;
            // Sóng ống vải đứng tạo khối lồi/lõm thật
            var foldCyl = h.createCyl(pleatPitch * 0.56, pleatPitch * 0.60, hCurt, 10, localX, 0, zOff, foldMat);
            foldCyl.scale.z = 0.72;
            sidePivot.add(foldCyl);
            // Khuyên ore treo rèm trên thanh suốt
            var ring = h.createCyl(0.017, 0.017, 0.012, 8, localX, hCurt / 2 + 0.03, 0, mats.stainless);
            ring.rotation.z = Math.PI / 2;
            sidePivot.add(ring);
          }
          return sidePivot;
        }

        var leftPanel = makeDrapeSide(-1);
        var rightPanel = makeDrapeSide(1);
        root.add(leftPanel, rightPanel);
        root.userData.setCloseRatio = function (ratio) {
          // ratio: 0.16 (mở gọn sang 2 bên, sóng ly dày) -> 1.00 (kéo khít che kín 100% khung cửa)
          var s = Math.max(0.16, Math.min(1.0, ratio));
          leftPanel.scale.x = s;
          rightPanel.scale.x = s;
        };
        root.userData.setCloseRatio(0.35);
        return root;
      }

      // Hàm dựng RÈM XẾP GẤP / RÈM CẦU VỒNG KÉO LÊN – KÉO XUỐNG GỌN TRONG LÒNG KHUNG CỬA SỔ (An toàn 100% gần khu bếp, không bao giờ bay rủ xuống bàn bếp!)
      function buildFoldingPullBlind(w, hWin) {
        var root = new THREE.Group();
        root.userData.partName = 'Rèm xếp gấp Roman / Cầu vồng kéo lên – kéo xuống gọn gàng an toàn (Không rủ vướng khu bếp)';
        // Hộp máng nhôm sơn trắng gắn gọn sát đỉnh khung cửa sổ
        root.add(h.createBox(w + 0.04, 0.048, 0.048, 0, hWin / 2 + 0.012, 0, mats.kDoorWhite, true));
        // Thân rèm xếp nếp gấp ngang kéo lên xuống (mặc định kéo gọn 48% nửa trên cửa sổ vừa che nắng vừa thoáng sáng dưới)
        var shadeWrap = new THREE.Group();
        shadeWrap.position.set(0, hWin / 2 - 0.012, 0);
        var nFolds = 8;
        var foldH = hWin / nFolds;
        for (var fi = 0; fi < nFolds; fi++) {
          var fy = -(fi + 0.5) * foldH;
          var isAlt = (fi % 2 === 0);
          var slat = h.createBox(w - 0.01, foldH * 0.94, 0.016, 0, fy, isAlt ? 0.005 : -0.005, isAlt ? mats.curtain : mats.curtainFoldDark, true);
          slat.rotation.x = isAlt ? 0.14 : -0.14;
          shadeWrap.add(slat);
        }
        var bottomBar = h.createBox(w + 0.01, 0.022, 0.026, 0, -hWin * 0.48, 0, mats.stainless, true);
        root.add(shadeWrap, bottomBar);
        // Dây hạt bi kéo rèm lên xuống gọn bên mép phải khung cửa
        root.add(h.createCyl(0.003, 0.003, hWin * 0.72, 6, w / 2 - 0.02, hWin * 0.12, 0.022, mats.stainless));
        root.add(h.createCyl(0.009, 0.007, 0.032, 8, w / 2 - 0.02, -hWin * 0.24, 0.022, mats.kDoorWhite));

        root.userData.setCloseRatio = function (ratio) {
          var s = Math.max(0.18, Math.min(0.98, ratio));
          shadeWrap.scale.y = s;
          bottomBar.position.y = (hWin / 2 - 0.012) - hWin * s;
        };
        root.userData.setCloseRatio(0.46);
        return root;
      }

      // Hàm dựng tấm kính phản quang 1 chiều (Ngoài nhìn vào là gương phản chiếu kín đáo, Trong nhìn ra trong suốt thoáng sáng)
      function createOneWayGlassPane(wPane, hPane) {
        var grp = new THREE.Group();
        var geo = new THREE.PlaneGeometry(wPane, hPane);
        var outFace = new THREE.Mesh(geo, mats.oneWayMirrorOut);
        outFace.position.z = 0.005; // Hướng +Z ra ngoài ngõ (tráng gương phản quang)
        var inFace = new THREE.Mesh(geo, mats.oneWayClearIn);
        inFace.rotation.y = Math.PI;
        inFace.position.z = -0.005; // Hướng -Z vào trong bếp (nhìn xuyên ra ngoài rõ ràng)
        grp.add(outFace, inFace);
        return grp;
      }

      // =====================================================================
      // 1. KIẾN TRÚC TẦNG 1 (CỐT SÀN 0.00 → 3.30 m)
      // =====================================================================
      archT1Group.add(h.createPolySlab(C.F1_FOOTPRINT, 0.45, -0.45, mats.concrete));
      archT1Group.add(h.createPolySlab(C.F1_FOOTPRINT, 0.015, 0.0, mats.floorTile));

      h.addWallBox(archT1Group, 12.00, F1_H, 0.14, 6.00, F1_H / 2, 0.07, mats.wallOuter);
      h.addWallBox(archT1Group, 0.14, F1_H, 4.31, 0.07, F1_H / 2, 2.155, mats.wallOuter);
      h.addWallBox(archT1Group, 0.14, F1_H, 0.32, 11.93, F1_H / 2, 0.16, mats.wallOuter);

      // Mặt ngõ 8m Trục A (z = 4.20): Cửa sổ bếp KÉO NGANG 2 CÁNH KÍNH PHẢN QUANG 1 CHIỀU + SONG SẮT AN TOÀN
      // Kích thước chuẩn 1.000 × 500 mm (1,00 × 0,50 m), đồng tâm Chậu rửa x=1,36 (0,86..1,86), bệ 0,92m -> đỉnh 1,42m
      h.addWallBox(archT1Group, 0.72, F1_H, 0.22, 0.50, F1_H / 2, 4.20, mats.wallOuter);
      h.addWallBox(archT1Group, 1.00, 0.92, 0.22, 1.36, 0.46, 4.20, mats.wallOuter);
      h.addWallBox(archT1Group, 1.00, F1_H - 1.42, 0.22, 1.36, (F1_H + 1.42) / 2, 4.20, mats.wallOuter);
      // 1) Khung bao nhôm ray đôi cửa lùa kéo ngang (1,00 × 0,50 m)
      archT1Group.add(h.createBox(1.02, 0.04, 0.08, 1.36, 1.40, 4.23, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(1.02, 0.04, 0.08, 1.36, 0.94, 4.23, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(0.04, 0.50, 0.08, 0.88, 1.17, 4.23, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(0.04, 0.50, 0.08, 1.84, 1.17, 4.23, mats.kDoorWhite, true));
      // 2) Cánh kính phản quang 1 chiều kéo ngang (2 cánh 0,50 × 0,44 m trượt trên 2 ray song song)
      function buildKitchenSlideSash(wSash, hSash, handleSide) {
        var sg = new THREE.Group();
        sg.add(h.createBox(wSash, 0.032, 0.028, 0, hSash / 2 - 0.016, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash, 0.032, 0.028, 0, -hSash / 2 + 0.016, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(0.032, hSash, 0.028, -wSash / 2 + 0.016, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(0.032, hSash, 0.028, wSash / 2 - 0.016, 0, 0, mats.kDoorWhite, true));
        sg.add(createOneWayGlassPane(wSash - 0.06, hSash - 0.06));
        sg.add(h.createBox(0.014, 0.11, 0.036, handleSide * (wSash / 2 - 0.042), 0, 0, mats.stainless, false));
        return sg;
      }
      var kSlideLeft = buildKitchenSlideSash(0.50, 0.43, -1);
      kSlideLeft.position.set(1.13, 1.17, 4.215);
      archT1Group.add(kSlideLeft);
      var kSlideRight = buildKitchenSlideSash(0.50, 0.43, 1);
      kSlideRight.position.set(1.59, 1.17, 4.245); // Cánh phải kéo trượt ngang trên ray ngoài
      archT1Group.add(kSlideRight);
      // 3) Khung chấn song cửa sổ bếp SƠN TĨNH ĐIỆN MÀU TRẮNG THANH MẢNH NHỎ GỌN (11×11 mm, đồng bộ khung cửa trắng rất thanh thoát!)
      archT1Group.add(h.createBox(0.96, 0.012, 0.012, 1.36, 1.385, 4.135, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.96, 0.012, 0.012, 1.36, 0.955, 4.135, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.96, 0.010, 0.010, 1.36, 1.17, 4.135, mats.kDoorWhite, false)); // Thanh ngang mảnh màu trắng
      for (var kb = 0; kb < 8; kb++) {
        archT1Group.add(h.createBox(0.010, 0.43, 0.010, 0.94 + kb * 0.12, 1.17, 4.135, mats.kDoorWhite, false)); // 8 Chấn song trắng thanh mảnh @120mm
      }
      h.addWallBox(archT1Group, 1.34, F1_H, 0.22, 2.53, F1_H / 2, 4.20, mats.wallOuter);

      // Cửa ngách bếp 0,80 × 2,20 m (x = 3.20..4.00) bản lề tại x = 4.00
      h.addWallBox(archT1Group, 0.80, F1_H - 2.20, 0.22, 3.60, (F1_H + 2.20) / 2, 4.20, mats.wallOuter);
      archT1Group.add(h.createBox(0.84, 0.05, 0.06, 3.60, 2.22, 4.28, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.04, 2.22, 0.06, 3.20, 1.11, 4.28, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.04, 2.22, 0.06, 4.00, 1.11, 4.28, mats.kDoorWhite, false));
      var sideDoorLeaf = buildWhiteAlumSwingOutDoor(0.80, 2.20);
      sideDoorLeaf.position.set(4.00, 0, 4.30);
      archT1Group.add(sideDoorLeaf);

      // Cửa sổ Phòng khách mặt ngõ 8m: MỞ RỘNG GẤP RƯỠI CHIỀU RỘNG -> 1,80 × 1,30 m (1.800 × 1.300 mm)
      // Khoang giữa Cột 2-A (4.34) và Cột 3-A (7.07): tường trái (4.00..4.80 = 0,80m), cửa sổ 3 cánh (4.80..6.60 = 1,80m, tâm 5.70), tường phải (6.60..7.99 = 1,39m)
      h.addWallBox(archT1Group, 0.80, F1_H, 0.22, 4.40, F1_H / 2, 4.20, mats.wallOuter);
      h.addWallBox(archT1Group, 1.80, 0.90, 0.22, 5.70, 0.45, 4.20, mats.wallOuter);
      h.addWallBox(archT1Group, 1.80, F1_H - 2.20, 0.22, 5.70, (F1_H + 2.20) / 2, 4.20, mats.wallOuter);
      // Khung bao & 2 đố đứng chia 3 khoang cánh cân đối (3 × 0,60 m = 1,80 m)
      archT1Group.add(h.createBox(1.82, 0.045, 0.065, 5.70, 2.18, 4.24, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(1.82, 0.045, 0.065, 5.70, 0.92, 4.24, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(0.045, 1.30, 0.065, 4.82, 1.55, 4.24, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(0.045, 1.30, 0.065, 6.58, 1.55, 4.24, mats.kDoorWhite, true));
      archT1Group.add(h.createBox(0.04, 1.26, 0.058, 5.40, 1.55, 4.24, mats.kDoorWhite, true)); // Đố đứng 1
      archT1Group.add(h.createBox(0.04, 1.26, 0.058, 6.00, 1.55, 4.24, mats.kDoorWhite, true)); // Đố đứng 2
      archT1Group.add(h.createBox(1.74, 1.24, 0.025, 5.70, 1.55, 4.24, mats.glass, false));
      for (var sb = 0; sb < 14; sb++) {
        archT1Group.add(h.createBox(0.014, 1.24, 0.014, 4.89 + sb * 0.125, 1.55, 4.15, mats.kDoorWhite, false));
      }
      var curtainF1 = buildFoldingPullBlind(1.80, 1.28);
      curtainF1.position.set(5.70, 1.55, 4.07);
      archT1Group.add(curtainF1);
      h.addWallBox(archT1Group, 1.39, F1_H, 0.22, 7.295, F1_H / 2, 4.20, mats.wallOuter);

      // Mặt tiền vát 45° T1: Bậc Tam cấp âm 100% TRONG ranh giới đất (lz <= 0.00), Cửa cuốn tự động & Cửa kính trượt 4 cánh
      var f1FrontGroup = new THREE.Group();
      f1FrontGroup.position.set(9.995, 0, 2.305);
      f1FrontGroup.rotation.y = Math.PI / 4;
      archT1Group.add(f1FrontGroup);

      h.addWallBox(f1FrontGroup, 1.04, F1_H, 0.22, -2.32, F1_H / 2, -0.11, mats.wallOuter);
      h.addWallBox(f1FrontGroup, 1.04, F1_H, 0.22, 2.32, F1_H / 2, -0.11, mats.wallOuter);
      h.addWallBox(f1FrontGroup, 3.60, F1_H - 2.65, 0.22, 0, (F1_H + 2.65) / 2, -0.11, mats.wallOuter);
      // 2 Má tường hồi bên hốc bậc tam cấp (lz = 0 -> -0.86) ốp đá Granite bảo vệ biên đất
      f1FrontGroup.add(h.createBox(0.08, 0.46, 0.86, -1.80, -0.22, -0.43, mats.graniteBlack, true));
      f1FrontGroup.add(h.createBox(0.08, 0.46, 0.86, 1.80, -0.22, -0.43, mats.graniteBlack, true));

      // A) 2 BỆ ĐÁ GỌN 40×42 CM & CẶP CÂY CẢNH DÁNG CAO CÂN ĐỐI (CAO 1,72 M) HAI BÊN CỬA CHÍNH (lx = ±1.53, lz = -0.60):
      //    Bệ đá dưới gọn gàng nhường lối đi rộng, nhưng Cây cảnh trên bệ cao 1,72 m tán lá xanh dày cân xứng với cửa chính cao 2,65 m,
      //    và NẰM LÙI PHÍA SAU MẶT CỬA CUỐN (tán lá giới hạn lz <= -0.34 m < cửa cuốn -0.048 m) ĐỂ KHI HẠ CỬA CUỐN CHE KÍN 100%!
      var f1FrontLandscapeGroup = new THREE.Group();
      f1FrontLandscapeGroup.position.set(9.995, 0, 2.305);
      f1FrontLandscapeGroup.rotation.y = Math.PI / 4;
      landscapeT1Group.add(f1FrontLandscapeGroup);

      [-1.53, 1.53].forEach(function (px, sideIdx) {
        // Bệ đá xây cố định thuộc Kiến trúc, còn Chậu sứ & Cây cảnh dáng cao 1,72m tách vào lớp Cảnh quan (landscapeT1Group)!
        var basePed = new THREE.Group();
        basePed.userData.partName = 'Bệ đá Granite gọn 40×42 cm hai bên cửa chính';
        basePed.position.set(px, 0, -0.60);
        basePed.add(h.createBox(0.40, 0.41, 0.42, 0, -0.245, 0, mats.stairRiser, true));
        basePed.add(h.createBox(0.42, 0.032, 0.44, 0, -0.024, 0.005, mats.graniteBlack, true));
        f1FrontGroup.add(basePed);

        var pedG = new THREE.Group();
        pedG.userData.partName = 'Chậu cây cảnh phong thủy dáng cao 1,72 m hai bên cửa chính (Thuộc lớp Cảnh quan · Cửa cuốn hạ xuống che kín 100%)';
        pedG.position.set(px, 0, -0.60);
        // Chậu sứ dáng cao thanh lịch (32×32×Cao 42 cm) + lớp đất màu đen
        pedG.add(h.createCyl(0.165, 0.125, 0.42, 16, 0, 0.21, -0.01, mats.pot));
        pedG.add(h.createCyl(0.178, 0.172, 0.032, 16, 0, 0.415, -0.01, mats.treadCream));
        pedG.add(h.createCyl(0.152, 0.152, 0.022, 14, 0, 0.405, -0.01, mats.richSoil));
        var sSign = (sideIdx === 0) ? 1 : -1;
        [
          [[0, 0.40, -0.01], [0.03 * sSign, 0.82, 0.01], [-0.02 * sSign, 1.24, -0.01], [0.01 * sSign, 1.52, 0.0]],
          [[-0.03, 0.40, -0.02], [-0.08, 0.76, -0.03], [-0.11, 1.08, -0.01]],
          [[0.03, 0.40, 0.0], [0.09, 0.72, 0.02], [0.11, 1.02, -0.01]]
        ].forEach(function (pts, ti) {
          var vPts = pts.map(function (p) { return new THREE.Vector3(p[0], p[1], p[2]); });
          var curve = new THREE.CatmullRomCurve3(vPts);
          var stemGeo = new THREE.TubeGeometry(curve, 12, ti === 0 ? 0.022 : 0.015, 7, false);
          pedG.add(new THREE.Mesh(stemGeo, mats.oakDark));
        });
        [
          [0.00, 1.56, -0.01, 0.20, 1.15, mats.leaf],
          [-0.08, 1.44, -0.02, 0.16, 1.05, mats.leafDeep],
          [0.09, 1.40, 0.01, 0.15, 1.05, mats.leafFresh],
          [-0.11, 1.12, -0.01, 0.17, 0.95, mats.leaf],
          [0.11, 1.04, 0.00, 0.16, 0.95, mats.leafDeep],
          [0.00, 1.26, 0.02, 0.18, 1.05, mats.leafFresh],
          [0.02, 0.88, -0.01, 0.14, 0.85, mats.leafDeep]
        ].forEach(function (c) {
          var crown = new THREE.Mesh(new THREE.DodecahedronGeometry(c[3], 1), c[5]);
          crown.scale.set(1.0, c[4], 0.92);
          crown.position.set(c[0], c[1], c[2]);
          pedG.add(crown);
        });
        f1FrontLandscapeGroup.add(pedG);
      });

      // B) KHOANG LỐI VÀO ĐỐI XỨNG CÂN ĐỐI Ở GIỮA (lx = -1.31 .. +1.31 = 2,62 m):
      // B1) 2 VẾ BẬC TAM CẤP ĐÁ GRANITE ĐỐI XỨNG TRÁI – PHẢI (mỗi bên rộng 1,18 m tại lx = -1.31..-0.13 và lx = +0.13..+1.31), ở chính giữa là Đường dốc dắt xe máy 25 cm LỒI!
      var stSideW = 1.18;
      [-0.72, 0.72].forEach(function (stCxSide) {
        // - Bậc 1 (lz = -0.20 -> -0.42, cao -0.45 -> -0.30 m, đỉnh mũi bậc tại lz = -0.19 m)
        f1FrontGroup.add(h.createBox(stSideW, 0.12, 0.22, stCxSide, -0.39, -0.31, mats.stairRiser, true));
        f1FrontGroup.add(h.createBox(stSideW + 0.012, 0.032, 0.23, stCxSide, -0.314, -0.305, mats.graniteBlack, true));
        // - Bậc 2 (lz = -0.42 -> -0.64, cao -0.30 -> -0.15 m, đỉnh mũi bậc tại lz = -0.41 m)
        f1FrontGroup.add(h.createBox(stSideW, 0.27, 0.22, stCxSide, -0.315, -0.53, mats.stairRiser, true));
        f1FrontGroup.add(h.createBox(stSideW + 0.012, 0.032, 0.23, stCxSide, -0.164, -0.525, mats.graniteBlack, true));
        // - Bậc 3 / Thềm cửa kính (lz = -0.64 -> -0.86, cao lên cốt ±0.00 m bằng mặt sàn T1, đỉnh mũi bậc tại lz = -0.63 m)
        f1FrontGroup.add(h.createBox(stSideW, 0.42, 0.22, stCxSide, -0.24, -0.75, mats.stairRiser, true));
        f1FrontGroup.add(h.createBox(stSideW + 0.012, 0.032, 0.23, stCxSide, -0.014, -0.745, mats.graniteBlack, true));
      });
      // Thềm đá phẳng giữa bậc 3 trước cửa kính (lx = -0.13..+0.13, lz = -0.64..-0.86, phẳng cốt ±0,00 m — KHÔNG khoét lõm vào sàn nhà!)
      f1FrontGroup.add(h.createBox(0.26, 0.42, 0.22, 0, -0.24, -0.75, mats.stairRiser, true));
      f1FrontGroup.add(h.createBox(0.26, 0.032, 0.23, 0, -0.014, -0.745, mats.graniteBlack, true));

      // B2) ĐƯỜNG DỐC DẮT XE MÁY RỘNG 25 PHÂN (0,25 m) LÀM LỒI LÊN THẲNG HÀNG VỚI ĐỈNH MŨI CÁC BẬC TAM CẤP & NHÔ NHẸ RA MÉP ĐƯỜNG (lz = +0.06 m):
      //     Không bị lõm hụt dưới bậc nên bàn để chân/chân chống xe máy không bao giờ quệt cạnh bậc đá, mặt sàn trong nhà phẳng lì 100%!
      var rampG = new THREE.Group();
      rampG.userData.partName = 'Đường dắt xe máy 25 cm LỒI thẳng hàng đỉnh mũi bậc đá & nhô nhẹ 6 cm ra mép đường (Không quệt gầm/chân chống xe, không khoét lõm sàn nhà!)';
      var rampW = 0.25, rampCx = 0.00;
      var rampZStart = 0.06, rampZEnd = -0.64; // Nhô nhẹ ra mép đường +6 cm (lz = +0.06) và vươn lồi phẳng đúng qua 3 đỉnh mũi bậc lên thềm ±0.00m (lz = -0.64)!
      var rampSpanZ = Math.abs(rampZEnd - rampZStart); // 0.70 m
      var rampShape = new THREE.Shape();
      rampShape.moveTo(rampZStart, -0.45);
      rampShape.lineTo(rampZEnd, 0.006);
      rampShape.lineTo(rampZEnd, -0.45);
      rampShape.closePath();
      var rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: rampW, bevelEnabled: false });
      var rampConcrete = new THREE.Mesh(rampGeo, mats.treadGray);
      rampConcrete.rotation.y = -Math.PI / 2;
      rampConcrete.position.x = rampCx + rampW / 2;
      h.addEdges(rampConcrete, 20);
      rampG.add(rampConcrete);

      // Mặt đá Granite nhám lồi cao hơn đỉnh mũi bậc +8 mm + 2 gờ Inox bo cạnh & 7 gân ngang chống trượt bánh xe
      var rampRise = 0.456;
      var rampLen = Math.hypot(rampSpanZ, rampRise);
      var rampAngle = Math.atan2(rampRise, rampSpanZ);
      var rampMidZ = (rampZStart + rampZEnd) * 0.5;
      var rampPlate = h.createBox(rampW, 0.022, rampLen, rampCx, (-0.45 + 0.006) / 2 + 0.008, rampMidZ, mats.graniteBlack, true);
      rampPlate.rotation.x = rampAngle;
      rampG.add(rampPlate);
      [-rampW * 0.5 + 0.011, rampW * 0.5 - 0.011].forEach(function (sideDx) {
        var curb = h.createBox(0.016, 0.022, rampLen - 0.02, rampCx + sideDx, (-0.45 + 0.006) / 2 + 0.018, rampMidZ, mats.stainless, false);
        curb.rotation.x = rampAngle;
        rampG.add(curb);
      });
      for (var rg = 1; rg <= 7; rg++) {
        var tR = rg / 8;
        var gz = rampZStart + (rampZEnd - rampZStart) * tR;
        var gy = -0.45 + rampRise * tR + 0.018;
        rampG.add(h.createBox(rampW - 0.04, 0.009, 0.016, rampCx, gy, gz, mats.stainless, false));
      }
      f1FrontGroup.add(rampG);

      // Vạch chỉ giới đất màu đỏ cam mảnh ngay mép ngoài cùng (lz = 0.00)
      f1FrontGroup.add(h.createBox(3.64, 0.012, 0.025, 0, -0.442, 0.00, mats.braceRod, false));

      // HỆ CỬA CUỐN TỰ ĐỘNG KHE THOÁNG CỬA CHÍNH (Rộng 3,60 m × Hạ kín sát nền ngõ -0,45 m):
      // - ĐẶT RAY DẪN HƯỚNG TẠI MẶT NGOÀI TRONG CHỈ GIỚI ĐẤT (lz = -0.048 m, y = -0.45 -> +2.66 m):
      //   => KHI KÉO CỬA CUỐN XUỐNG 100%, MÀNH CỬA CHẠM KÍN SÀN NGÕ (-0.45m) VÀ CHE KÍN HOÀN TOÀN CẢ TAM CẤP 2,36M, RÃNH XE MÁY 25CM LẪN 2 BỆ CHẬU CÂY!
      var shutterHeaderGroup = new THREE.Group();
      shutterHeaderGroup.userData.partName = 'Hộp kỹ thuật Cửa cuốn tự động, Mô-tơ & Lưu điện UPS (Hạ sát cốt -0,45m che kín 100% tam cấp, rãnh xe 25cm & chậu cây)';
      shutterHeaderGroup.add(h.createBox(3.70, 0.36, 0.32, 0, 2.84, -0.22, mats.cabinetWhite, true));
      var shutterRoll = h.createCyl(0.125, 0.125, 3.56, 16, 0, 2.84, -0.14, mats.shutterGray);
      shutterRoll.rotation.z = Math.PI / 2;
      shutterHeaderGroup.add(shutterRoll);
      var shutterMotor = h.createCyl(0.082, 0.082, 0.30, 12, 1.92, 2.84, -0.24, mats.trussSteel);
      shutterMotor.rotation.z = Math.PI / 2;
      shutterHeaderGroup.add(shutterMotor);
      shutterHeaderGroup.add(h.createBox(0.32, 0.24, 0.13, 1.96, 2.42, -0.28, mats.elecPanelMat, true)); // Bộ lưu điện UPS ốp gọn mặt trong tường phải
      f1FrontGroup.add(shutterHeaderGroup);
      h.overheadCutMeshes.push({ obj: shutterHeaderGroup, minCutH: 2.45 });

      // HỘP NÚT BẤM ĐIỀU KHIỂN CỬA CUỐN ÂM TƯỜNG (LÊN ▲ · DỪNG ■ · XUỐNG ▼) + DÂY XÍCH KÉO TAY DỰ PHÒNG GẮN NGAY MẶT TRONG TƯỜNG PHẢI (DƯỚI UPS, CAO 1,25 M VỪA TẦM TAY):
      var shutterSwitchG = new THREE.Group();
      shutterSwitchG.userData.partName = 'Hộp nút bấm điều khiển Cửa cuốn âm tường (LÊN ▲ · DỪNG ■ · XUỐNG ▼ · Cao 1,25m ngay cạnh cửa chính · Nhấp đúp chuột để Kéo/Hạ cửa cuốn!)';
      shutterSwitchG.position.set(1.96, 1.25, -0.225);
      shutterSwitchG.add(h.createBox(0.095, 0.155, 0.028, 0, 0, -0.012, mats.cabinetWhite, true));
      shutterSwitchG.add(h.createBox(0.075, 0.132, 0.010, 0, 0, -0.028, mats.elecPanelMat, true));
      // 3 Nút bấm nổi rõ trực quan: LÊN (Xanh lá ▲) · DỪNG (Đỏ ■) · XUỐNG (Xanh dương ▼)
      shutterSwitchG.add(h.createBox(0.036, 0.026, 0.012, 0, 0.038, -0.034, mats.pipeWasteGreen, true));
      shutterSwitchG.add(h.createBox(0.036, 0.026, 0.012, 0, 0.000, -0.034, mats.pipeSoilRed, true));
      shutterSwitchG.add(h.createBox(0.036, 0.026, 0.012, 0, -0.038, -0.034, mats.pipeSupplyBlue, true));
      f1FrontGroup.add(shutterSwitchG);
      // Ống gen điện nối thẳng từ Hộp nút bấm (y=1,25m) lên Bộ lưu điện UPS (y=2,42m) & Mô-tơ cửa cuốn
      f1FrontGroup.add(h.createSegmentTube(new THREE.Vector3(1.96, 1.33, -0.23), new THREE.Vector3(1.96, 2.30, -0.25), 0.009, mats.elecConduitOrange));

      // 2) 2 Thanh Ray dẫn hướng nhôm U80×60 chạy suốt từ nền ngõ (y = -0.45 m) lên lanh-tô (y = +2.67 m) tại lz = -0.048 m
      f1FrontGroup.add(h.createBox(0.068, 3.12, 0.064, -1.765, 1.11, -0.048, mats.shutterRail, true));
      f1FrontGroup.add(h.createBox(0.068, 3.12, 0.064, 1.765, 1.11, -0.048, mats.shutterRail, true));

      // 3) Thân mành nan cửa cuốn hợp kim nhôm trượt tại lz = -0.048 m, hạ kín 100% từ y = +2.66 m xuống khít nền ngõ y = -0.45 m (SHUTTER_FULL_H = 3.11 m)!
      var shutterCurtain = new THREE.Group();
      var SHUTTER_FULL_H = 3.11;
      var mainSlatSheet = h.createBox(3.50, SHUTTER_FULL_H, 0.028, 0, -SHUTTER_FULL_H / 2, 0, mats.shutterGray, true);
      shutterCurtain.add(mainSlatSheet);
      var slatStep = SHUTTER_FULL_H / 30;
      for (var sl = 0; sl < 30; sl++) {
        var sy = -sl * slatStep - slatStep * 0.5;
        shutterCurtain.add(h.createBox(3.51, slatStep * 0.44, 0.042, 0, sy, 0, (sl % 2 === 0) ? mats.shutterGray : mats.purlinGalv, false));
      }
      var shutterBottomBar = h.createBox(3.52, 0.065, 0.056, 0, -SHUTTER_FULL_H, 0, mats.shutterRail, true);
      var shutterMesh = new THREE.Group();
      shutterMesh.userData.partName = 'Cửa cuốn tự động mặt tiền 3,60 m (Hạ kín sát cốt nền -0,45 m che trọn tam cấp, rãnh xe máy 25cm & 2 bệ chậu cây · Nhấp đúp để Hạ/Kéo)';
      shutterMesh.position.set(0, 2.66, -0.048);
      shutterMesh.add(shutterCurtain, shutterBottomBar);
      shutterMesh.userData.setCloseRatio = function (ratio) {
        var v = Math.max(0.0, Math.min(1.0, ratio));
        shutterMesh.visible = v > 0.015;
        var s = Math.max(0.03, v);
        shutterCurtain.scale.y = s;
        shutterBottomBar.position.y = -SHUTTER_FULL_H * s + 0.028;
      };
      shutterMesh.userData.setCloseRatio(0.24);
      f1FrontGroup.add(shutterMesh);

      // Hệ cửa kính cường lực 6 tấm (2 vách kính biên cố định 0,50 m + 4 cánh trượt lùa xếp gọn 2 bên mở thông thủy rộng tới 2,40 m!)
      f1FrontGroup.add(h.createBox(0.50, 2.62, 0.04, -1.55, 1.31, -0.82, mats.glass, true));
      f1FrontGroup.add(h.createBox(0.50, 2.62, 0.04, 1.55, 1.31, -0.82, mats.glass, true));
      var frontSlideL2 = h.createBox(0.67, 2.62, 0.042, -0.97, 1.31, -0.845, mats.glass, true);
      var frontSlideR2 = h.createBox(0.67, 2.62, 0.042, 0.97, 1.31, -0.845, mats.glass, true);
      var frontSlideL = h.createBox(0.66, 2.62, 0.045, -0.33, 1.31, -0.875, mats.glass, true);
      var frontSlideR = h.createBox(0.66, 2.62, 0.045, 0.33, 1.31, -0.875, mats.glass, true);
      f1FrontGroup.add(frontSlideL2, frontSlideR2, frontSlideL, frontSlideR);

      // Nhà vệ sinh Tầng 1 tại góc Trục 1–B (lọt lòng 1,40 × 1,16 m, xa bể nước ngầm, lắp Cửa nhôm NVS tận dụng 680×1.980 + Gờ đá chắn nước 4,5 cm)
      archT1Group.add(h.createBox(1.40, 0.016, 1.16, 0.84, 0.012, 0.72, mats.wcTile, false));
      h.addWallBox(archT1Group, 1.51, F1_H, 0.11, 0.895, F1_H / 2, 1.355, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H, 0.28, 1.595, F1_H / 2, 0.28, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H, 0.31, 1.595, F1_H / 2, 1.255, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H - 2.00, 0.68, 1.595, (F1_H + 2.00) / 2, 0.76, mats.wallInner);

      var wc1SwingDoor = buildAlumNVSDoorWithTrim(archT1Group, 0.68, 2.00, 0.11, 1.595, 0.76, Math.PI / 2, 1);
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA NHÀ VỆ SINH TẦNG 1 (cao 4,5 cm × rộng 12 cm suốt ngưỡng cửa x=1.595, ngăn 100% nước WC tràn ra nhà!)
      archT1Group.add(h.createBox(0.12, 0.045, 0.70, 1.595, 0.0225, 0.76, mats.graniteBlack, true));

      // =====================================================================
      // 1a-bis. RÈM NHỰA PVC TRONG SUỐT KÉO XẾP TRƯỢT BI NAM CHÂM TỪ TÍNH NGĂN LẠNH ĐIỀU HÒA & NGĂN MÙI NẤU ĂN (GIỮA KHU BẾP & PHÒNG KHÁCH)
      // - Lắp chuẩn dưới đáy Dầm chính DC2 Trục 2 (x = 4,21 m; y = 0,012 -> 3,22 m; chạy suốt từ Cột C3 z=0,22m đến Cột C4 z=4,09m, rộng 3,87 m)
      // - Dầm DC2 (cao 38 cm từ 3,22 -> 3,60 m) khóa kín hoàn toàn khe trần trên; khi không nấu ăn/bật ĐH có thể kéo xếp gọn 8 tấm sát Cột C3 chỉ dày 32 cm!
      // =====================================================================
      var pvcPartitionG = new THREE.Group();
      pvcPartitionG.userData.partName = 'Rèm nhựa PVC trong suốt dày 2mm hệ kéo xếp trượt bi nam châm từ tính (Ngăn lạnh điều hòa Phòng khách & ngăn mùi nấu ăn Khu Bếp dưới Dầm DC2 · Nhấp đúp để Kéo / Thu rèm)';
      archT1Group.add(pvcPartitionG);

      var PVC_X = 4.21;
      var PVC_Z0 = 0.225;
      var PVC_Z1 = 4.085;
      var PVC_SPAN = PVC_Z1 - PVC_Z0; // 3.86 m
      var PVC_FULL_H = 3.195;         // Từ y = 0.015 m lên khít vách trán trần y = 3.21 m -> Sát trần T1 3,60 m 100%!

      // XÂY BỊT KÍN VÁCH TRÁN TƯỜNG / HỘP BỌC DẦM SÁT TRẦN TẦNG 1 (y = 3,20 -> 3,60 m) NGAY TRÊN RAY RÈM NHỰA PVC:
      // => Đảm bảo kể cả khi ẩn lớp Kết cấu, rèm ngăn nhiệt Khu Bếp luôn kín khít 100% lên tận mặt trần 3,60 m, KHÔNG CÒN KHE HỞ MẤT HƠI LẠNH ĐIỀU HÒA!
      var pvcCeilingBulkhead = h.createBox(0.22, F1_H - 3.20, PVC_SPAN + 0.04, 4.23, (F1_H + 3.20) * 0.5, (PVC_Z0 + PVC_Z1) * 0.5, mats.wallInner, true);
      pvcCeilingBulkhead.userData.partName = 'Vách trán tường xây trát kín sát trần T1 (y=3,20→3,60m) trên đỉnh Rèm nhựa PVC ngăn nhiệt Bếp – Phòng khách (Chống thất thoát 100% hơi lạnh điều hòa!)';
      archT1Group.add(pvcCeilingBulkhead);
      h.overheadCutMeshes.push({ obj: pvcCeilingBulkhead, minCutH: 2.85 });

      // Ray nhôm trượt bi chữ U (42×40 mm) có gioăng lông kín gió bắt khít đáy vách trán trần (y = 3.202 m)
      var pvcTopTrack = new THREE.Group();
      pvcTopTrack.userData.partName = 'Ray nhôm trượt bi kín khí treo Rèm nhựa PVC sát vách trán trần (x=4,21m · Dài 3,87m · Không lọt hơi lạnh)';
      pvcTopTrack.add(h.createBox(0.044, 0.038, PVC_SPAN, PVC_X, 3.202, (PVC_Z0 + PVC_Z1) * 0.5, mats.stainless, true));
      pvcTopTrack.add(h.createBox(0.020, 0.012, PVC_SPAN - 0.02, PVC_X, 3.182, (PVC_Z0 + PVC_Z1) * 0.5, mats.screenDark, false));
      pvcPartitionG.add(pvcTopTrack);

      // 2 Thanh nẹp nhôm nam châm từ tính ốp dọc má Cột C3 (z=0.232) & Cột C4 (z=4.078) để hít kín mép rèm 100% không lọt hơi lạnh
      var pvcJambL = h.createBox(0.028, PVC_FULL_H, 0.018, PVC_X, 0.015 + PVC_FULL_H * 0.5, PVC_Z0 + 0.009, mats.stainless, true);
      var pvcJambR = h.createBox(0.028, PVC_FULL_H, 0.018, PVC_X, 0.015 + PVC_FULL_H * 0.5, PVC_Z1 - 0.009, mats.stainless, true);
      pvcPartitionG.add(pvcJambL, pvcJambR);

      var PVC_N = 8;
      var pvcPanelW = PVC_SPAN / PVC_N + 0.018; // Chồng mí nam châm từ tính 1,8 cm giữa các tấm
      var pvcPanels = [];
      for (var pi = 0; pi < PVC_N; pi++) {
        var panWrap = new THREE.Group();
        panWrap.position.set(PVC_X, 0.015, PVC_Z0 + (pi + 0.5) * (PVC_SPAN / PVC_N));

        // Thân tấm màn nhựa PVC trong suốt mềm dẻo dày 2,0 mm + nẹp viền từ tính 2 cạnh dọc + thanh đáy Inox chống bay gió điều hòa
        var sheetWrap = new THREE.Group();
        var clearMesh = new THREE.Mesh(new THREE.BoxGeometry(0.006, PVC_FULL_H, pvcPanelW - 0.016), mats.pvcClearSheet);
        clearMesh.position.set(0, PVC_FULL_H * 0.5, 0);
        sheetWrap.add(clearMesh);

        var magEdge1 = new THREE.Mesh(new THREE.BoxGeometry(0.009, PVC_FULL_H, 0.014), mats.pvcMagStrip);
        magEdge1.position.set(0, PVC_FULL_H * 0.5, -pvcPanelW * 0.5 + 0.007);
        var magEdge2 = new THREE.Mesh(new THREE.BoxGeometry(0.009, PVC_FULL_H, 0.014), mats.pvcMagStrip);
        magEdge2.position.set(0, PVC_FULL_H * 0.5, pvcPanelW * 0.5 - 0.007);
        sheetWrap.add(magEdge1, magEdge2);

        // Nẹp kẹp nhôm đầu tấm + nẹp Inox đằm chân tấm (cách sàn 1,5 cm không quệt đất)
        var botBar = h.createBox(0.014, 0.024, pvcPanelW, 0, 0.012, 0, mats.stainless, false);
        var topClamp = h.createBox(0.018, 0.028, pvcPanelW, 0, PVC_FULL_H - 0.014, 0, mats.stainless, false);
        sheetWrap.add(botBar);
        panWrap.add(sheetWrap, topClamp);

        // Cụm bánh xe bi treo trượt êm trên ray nhôm
        var rollerStem = h.createCyl(0.005, 0.005, 0.036, 8, 0, PVC_FULL_H + 0.012, 0, mats.stainless);
        panWrap.add(rollerStem);

        // Tay nắm Inox kéo rèm + dải nam châm mở lối đi nhanh tại khoang hành lang chính (tấm số 6 & 7: z ≈ 2,85..3,60 m)
        var handleMesh = null;
        if (pi === 5 || pi === 6) {
          handleMesh = h.createBox(0.032, 0.22, 0.018, 0, 1.05, (pi === 5 ? 1 : -1) * (pvcPanelW * 0.5 - 0.035), mats.braceRod, true);
          panWrap.add(handleMesh);
        }

        pvcPartitionG.add(panWrap);
        pvcPanels.push({
          idx: pi,
          wrap: panWrap,
          sheetWrap: sheetWrap,
          topClamp: topClamp,
          rollerStem: rollerStem,
          handleMesh: handleMesh
        });
      }

      var pvcStateCache = { isCut: true, cutH: 1.15, ratio: 1.0 };
      function updatePvcPartitionGeometry(closeRatio, isCut, cutH) {
        if (typeof closeRatio === 'number') pvcStateCache.ratio = Math.max(0, Math.min(1, closeRatio));
        if (typeof isCut === 'boolean') pvcStateCache.isCut = isCut;
        if (typeof cutH === 'number') pvcStateCache.cutH = cutH;

        var r = pvcStateCache.ratio;
        var activeH = pvcStateCache.isCut ? Math.min(PVC_FULL_H, Math.max(0.45, pvcStateCache.cutH + 0.25)) : PVC_FULL_H;
        var scaleY = activeH / PVC_FULL_H;

        pvcTopTrack.visible = !pvcStateCache.isCut || (pvcStateCache.cutH >= 2.85);
        pvcJambL.scale.y = scaleY;
        pvcJambL.position.y = 0.015 + activeH * 0.5;
        pvcJambR.scale.y = scaleY;
        pvcJambR.position.y = 0.015 + activeH * 0.5;

        for (var k = 0; k < pvcPanels.length; k++) {
          var p = pvcPanels[k];
          var zClosed = PVC_Z0 + (k + 0.5) * (PVC_SPAN / PVC_N);
          var zStacked = PVC_Z0 + 0.09 + k * 0.032; // Khi thu rèm: 8 tấm xếp gọn chỉ 32 cm sát Cột C3!
          p.wrap.position.z = zStacked + (zClosed - zStacked) * r;
          // Khi xếp gọn sát cột C3, các tấm xoay xếp quạt nhẹ 56° như rèm xếp thực tế; khi kéo kín duỗi phẳng 0° hít nam châm!
          var foldSign = (k % 2 === 0) ? 1 : -1;
          p.wrap.rotation.y = foldSign * (1 - r) * 0.96;

          p.sheetWrap.scale.y = scaleY;
          p.topClamp.position.y = activeH - 0.014;
          p.rollerStem.position.y = activeH + 0.012;
          p.rollerStem.visible = pvcTopTrack.visible;
          if (p.handleMesh) {
            p.handleMesh.position.y = Math.min(1.05, activeH * 0.72);
          }
        }
      }
      updatePvcPartitionGeometry(1.0, true, 1.15);

      // =====================================================================
      // 1b. CẦU THANG CHỮ U BTCT 21 BẬC CUNG SINH (8 BẬC VẾ 1 + 6 QUẠT + 6 BẬC VẾ 2 + SÀN T2)
      // =====================================================================
      var stairGroup = new THREE.Group();
      archT1Group.add(stairGroup);

      var stairTreadMeshes = [];
      var currentTreadMat = mats.treadCream;

      function createSlopedConcreteSlab(xStart, widthX, zA, yA, zB, yB, thick) {
        var dz = zB - zA;
        var dy = yB - yA;
        var len = Math.hypot(dz, dy);
        var nz = dy / len;
        var ny = -dz / len;
        if (ny > 0) {
          nz = -nz;
          ny = -ny;
        }
        var shape = new THREE.Shape();
        shape.moveTo(zA, yA);
        shape.lineTo(zB, yB);
        shape.lineTo(zB + nz * thick, yB + ny * thick);
        shape.lineTo(zA + nz * thick, Math.max(0, yA + ny * thick));
        shape.closePath();
        var geo = new THREE.ExtrudeGeometry(shape, { depth: widthX, bevelEnabled: false });
        var mesh = new THREE.Mesh(geo, mats.stairConcrete);
        mesh.rotation.y = -Math.PI / 2;
        mesh.position.x = xStart + widthX;
        h.addEdges(mesh, 22);
        return mesh;
      }

      // Vế 1 (bên trái): 8 bậc thẳng từ z = 2,68 m -> 0,88 m
      stairGroup.add(createSlopedConcreteSlab(ST_X0, ST_W, ST_Z1_F1, 0.0, ST_LZ, ST_STEPS_F1 * RH, 0.14));
      for (var s1 = 1; s1 <= ST_STEPS_F1; s1++) {
        var zF1 = ST_Z1_F1 - (s1 - 1) * ST_TREAD;
        var zB1 = zF1 - ST_TREAD;
        var yT1 = s1 * RH;
        stairGroup.add(h.createBox(ST_W, RH, ST_TREAD, ST_X0 + ST_W / 2, yT1 - RH / 2, (zF1 + zB1) / 2, mats.stairConcrete, false));
        stairGroup.add(h.createBox(ST_W, RH - 0.025, 0.018, ST_X0 + ST_W / 2, yT1 - RH / 2 - 0.01, zF1 - 0.009, mats.stairRiser, false));
        var tr1 = h.createBox(ST_W + 0.01, 0.03, ST_TREAD + 0.016, ST_X0 + ST_W / 2, yT1 - 0.015, (zF1 + zB1) / 2 + 0.008, currentTreadMat, true);
        stairGroup.add(tr1);
        stairTreadMeshes.push(tr1);
      }

      // Chiếu nghỉ uốn chữ U sâu đúng 0,90 m (= chiều rộng vế thang ST_W): 6 bậc quạt 30° rộng rãi (bậc 9 -> bậc 14)
      // (Đã loại bỏ dầm bê tông ngang thừa bị đánh dấu X đỏ dưới gầm bậc quạt sát tường Trục B)
      var zRay30 = ST_LZ - (ST_CX - ST_X0) * Math.tan(Math.PI / 6);
      var dxRay60 = (ST_LZ - ST_Z0) / Math.tan(Math.PI / 3);
      var winderPolys = [
        [[ST_CX, ST_LZ], [ST_X0, ST_LZ], [ST_X0, zRay30]],
        [[ST_CX, ST_LZ], [ST_X0, zRay30], [ST_X0, ST_Z0], [ST_CX - dxRay60, ST_Z0]],
        [[ST_CX, ST_LZ], [ST_CX - dxRay60, ST_Z0], [ST_CX, ST_Z0]],
        [[ST_CX, ST_LZ], [ST_CX, ST_Z0], [ST_CX + dxRay60, ST_Z0]],
        [[ST_CX, ST_LZ], [ST_CX + dxRay60, ST_Z0], [ST_X1, ST_Z0], [ST_X1, zRay30]],
        [[ST_CX, ST_LZ], [ST_X1, zRay30], [ST_X1, ST_LZ]]
      ];
      for (var wk = 0; wk < ST_STEPS_WIND; wk++) {
        var yTW = (ST_STEPS_F1 + 1 + wk) * RH;
        var polyW = winderPolys[wk];
        stairGroup.add(h.createPolySlab(polyW, RH + 0.04, yTW - (RH + 0.072), mats.stairConcrete, true));
        var trW = h.createPolySlab(polyW, 0.032, yTW - 0.032, currentTreadMat, true);
        stairGroup.add(trW);
        stairTreadMeshes.push(trW);
      }

      // Vế 2 (bên phải): 6 bậc thẳng (bậc 15 -> bậc 20) + bậc 21 là mặt Sàn Tầng 2 tại z = 2,23 m
      var nBeforeF2 = ST_STEPS_F1 + ST_STEPS_WIND;
      var xF2Start = ST_X0 + ST_W + ST_GAP;
      stairGroup.add(createSlopedConcreteSlab(xF2Start, ST_W, ST_LZ, nBeforeF2 * RH, ST_Z1, (nBeforeF2 + ST_STEPS_F2) * RH, 0.14));
      stairGroup.add(h.createBox(ST_W, 0.22, 0.14, xF2Start + ST_W / 2, F1_H - 0.25, ST_Z1 + 0.05, mats.stairConcrete, true));
      for (var s2 = 1; s2 <= ST_STEPS_F2; s2++) {
        var zB2 = ST_LZ + (s2 - 1) * ST_TREAD;
        var zF2 = zB2 + ST_TREAD;
        var yT2 = (nBeforeF2 + s2) * RH;
        stairGroup.add(h.createBox(ST_W, RH, ST_TREAD, xF2Start + ST_W / 2, yT2 - RH / 2, (zB2 + zF2) / 2, mats.stairConcrete, false));
        stairGroup.add(h.createBox(ST_W, RH - 0.025, 0.018, xF2Start + ST_W / 2, yT2 - RH / 2 - 0.01, zB2 + 0.009, mats.stairRiser, false));
        var tr2 = h.createBox(ST_W + 0.01, 0.03, ST_TREAD + 0.016, xF2Start + ST_W / 2, yT2 - 0.015, (zB2 + zF2) / 2 - 0.008, currentTreadMat, true);
        stairGroup.add(tr2);
        stairTreadMeshes.push(tr2);
      }

      function addSlopedRailing(xRail, zStart, yStart, zEnd, yEnd, postsCount) {
        stairGroup.add(h.createSegmentTube(
          new THREE.Vector3(xRail, yStart + RAIL_H, zStart),
          new THREE.Vector3(xRail, yEnd + RAIL_H, zEnd),
          0.024, mats.oak
        ));
        [0.34, 0.62].forEach(function (hr) {
          stairGroup.add(h.createSegmentTube(
            new THREE.Vector3(xRail, yStart + hr, zStart),
            new THREE.Vector3(xRail, yEnd + hr, zEnd),
            0.009, mats.stainless
          ));
        });
        for (var p = 0; p <= postsCount; p++) {
          var t = p / postsCount;
          var zp = zStart + (zEnd - zStart) * t;
          var yp = yStart + (yEnd - yStart) * t;
          var isEnd = (p === 0 || p === postsCount);
          stairGroup.add(h.createCyl(isEnd ? 0.022 : 0.012, isEnd ? 0.022 : 0.012, RAIL_H, 8, xRail, yp + RAIL_H / 2, zp, isEnd ? mats.steel : mats.balusterLight));
        }
      }

      var yEndF1 = ST_STEPS_F1 * RH;
      var yStartF2 = (nBeforeF2 + 1) * RH;
      var yMidWind = (yEndF1 + yStartF2) * 0.5;
      addSlopedRailing(ST_X0 + 0.035, ST_Z1_F1 - 0.05, RH, ST_LZ + 0.04, yEndF1, 7);
      addSlopedRailing(ST_X0 + ST_W - 0.035, ST_Z1_F1 - 0.05, RH, ST_LZ + 0.04, yEndF1, 7);
      stairGroup.add(h.createCyl(0.028, 0.028, (yStartF2 + RAIL_H) - yEndF1, 10, ST_CX, (yEndF1 + yStartF2 + RAIL_H) / 2, ST_LZ + 0.04, mats.steel));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + ST_W - 0.035, yEndF1 + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(ST_CX, yMidWind + RAIL_H, ST_LZ + 0.04), 0.024, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_CX, yMidWind + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(xF2Start + 0.035, yStartF2 + RAIL_H, ST_LZ + 0.04), 0.024, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + 0.035, yEndF1 + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(ST_X0 + 0.035, (ST_STEPS_F1 + 2) * RH + RAIL_H, ST_Z0 + 0.06), 0.022, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + 0.035, (ST_STEPS_F1 + 2) * RH + RAIL_H, ST_Z0 + 0.06), new THREE.Vector3(ST_X1 - 0.035, (ST_STEPS_F1 + 5) * RH + RAIL_H, ST_Z0 + 0.06), 0.022, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X1 - 0.035, (ST_STEPS_F1 + 5) * RH + RAIL_H, ST_Z0 + 0.06), new THREE.Vector3(ST_X1 - 0.035, yStartF2 + RAIL_H, ST_LZ + 0.04), 0.022, mats.oak));
      addSlopedRailing(xF2Start + 0.035, ST_LZ + 0.04, yStartF2, ST_Z1 - 0.04, F1_H, 5);
      addSlopedRailing(ST_X1 - 0.035, ST_LZ + 0.04, yStartF2, ST_Z1 - 0.04, F1_H, 5);

      var arrUpT1 = makeFloorArrow(0);
      arrUpT1.position.set(ST_X0 + ST_W / 2, 0.022, ST_Z1_F1 + 0.34);
      stairGroup.add(arrUpT1);

      // =====================================================================
      // 2. KIẾN TRÚC TẦNG 2 (SÀN, BAN CÔNG 0,9M, TƯỜNG, CỬA & 2 PHÒNG KHÉP KÍN)
      // =====================================================================
      function makeLStairHolePath() {
        var hole = new THREE.Path();
        hole.moveTo(ST_X0, -0.18);
        hole.lineTo(ST_X1, -0.18);
        hole.lineTo(ST_X1, -ST_Z1);
        hole.lineTo(ST_CX, -ST_Z1);
        hole.lineTo(ST_CX, -ST_HOLE_LEFT_Z);
        hole.lineTo(ST_X0, -ST_HOLE_LEFT_Z);
        hole.closePath();
        return hole;
      }

      var f2SlabShape = new THREE.Shape();
      f2SlabShape.moveTo(0, 0);
      f2SlabShape.lineTo(12.00, 0);
      f2SlabShape.lineTo(12.00, -1.5728);
      f2SlabShape.lineTo(8.3628, -5.21);
      f2SlabShape.lineTo(0, -5.21);
      f2SlabShape.closePath();
      f2SlabShape.holes.push(makeLStairHolePath());

      // HẠ CỐT SÀN BAN CÔNG TẦNG 2 THẤP HƠN SÀN TRONG NHÀ 5,5 CM (Chống nước mưa tạt/tràn ngược vào phòng 100%):
      // - Bản sàn khu vực Ban công ngoài trời: mặt trên ở cốt y = -0,035 m (-3,5 cm)
      // - Bản sàn BTCT trong nhà + lớp gỗ/đá hoàn thiện T2: mặt trên ở cốt y = +0,020 m (+2,0 cm) => Chênh cốt bậc cửa 5,5 cm rõ nét!
      var f2SlabMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(f2SlabShape, { depth: 0.135, bevelEnabled: false }),
        mats.balconyTile
      );
      f2SlabMesh.rotation.x = -Math.PI / 2;
      f2SlabMesh.position.y = -0.17; // Mặt trên ban công = -0.035 m
      h.addEdges(f2SlabMesh, 20);
      archT2Group.add(f2SlabMesh);

      var f2InnerShape = new THREE.Shape();
      f2InnerShape.moveTo(0.02, -0.02);
      f2InnerShape.lineTo(11.98, -0.02);
      f2InnerShape.lineTo(11.98, -0.30);
      f2InnerShape.lineTo(7.96, -4.31);
      f2InnerShape.lineTo(0.02, -4.31);
      f2InnerShape.closePath();
      f2InnerShape.holes.push(makeLStairHolePath());

      var f2InnerRiserSlab = new THREE.Mesh(
        new THREE.ExtrudeGeometry(f2InnerShape, { depth: 0.04, bevelEnabled: false }),
        mats.concrete
      );
      f2InnerRiserSlab.rotation.x = -Math.PI / 2;
      f2InnerRiserSlab.position.y = -0.036; // Tạo bậc gờ âm dương cao 5,5 cm ngay mép ngoài cửa ban công!
      h.addEdges(f2InnerRiserSlab, 20);
      archT2Group.add(f2InnerRiserSlab);

      var f2WoodShape = new THREE.Shape();
      f2WoodShape.moveTo(0.14, -0.14);
      f2WoodShape.lineTo(11.86, -0.14);
      f2WoodShape.lineTo(11.86, -0.30);
      f2WoodShape.lineTo(7.94, -4.22);
      f2WoodShape.lineTo(0.14, -4.22);
      f2WoodShape.closePath();
      f2WoodShape.holes.push(makeLStairHolePath());

      var f2InnerFloor = new THREE.Mesh(
        new THREE.ExtrudeGeometry(f2WoodShape, { depth: 0.016, bevelEnabled: false }),
        mats.woodFloor
      );
      f2InnerFloor.rotation.x = -Math.PI / 2;
      f2InnerFloor.position.y = 0.004; // Mặt sàn hoàn thiện trong phòng T2 = +0.020 m (cao hơn mặt ban công 5,5 cm!)
      archT2Group.add(f2InnerFloor);

      var stairT2Group = new THREE.Group();
      archT2Group.add(stairT2Group);

      function buildFloor2Guardrail(x1, z1, x2, z2) {
        var dx = x2 - x1;
        var dz = z2 - z1;
        var len = Math.hypot(dx, dz);
        var ang = Math.atan2(dx, dz);
        var rg = new THREE.Group();
        rg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
        rg.rotation.y = ang;
        rg.add(h.createBox(0.048, 0.042, len + 0.04, 0, 0.90, 0, mats.oak, true));
        rg.add(h.createBox(0.018, 0.018, len, 0, 0.34, 0, mats.stainless, false));
        rg.add(h.createBox(0.018, 0.018, len, 0, 0.62, 0, mats.stainless, false));
        var cnt = Math.max(2, Math.round(len / 0.24));
        for (var p = 0; p <= cnt; p++) {
          var isEnd = (p === 0 || p === cnt);
          rg.add(h.createBox(isEnd ? 0.036 : 0.018, 0.88, isEnd ? 0.036 : 0.018, 0, 0.44, -len / 2 + (len / cnt) * p, isEnd ? mats.steel : mats.balusterLight, false));
        }
        stairT2Group.add(rg);
      }
      buildFloor2Guardrail(ST_X0, ST_HOLE_LEFT_Z, ST_CX, ST_HOLE_LEFT_Z);
      buildFloor2Guardrail(ST_CX, ST_HOLE_LEFT_Z, ST_CX, ST_Z1);

      var arrOutT2 = makeFloorArrow(Math.PI);
      arrOutT2.position.set(xF2Start + ST_W / 2, 0.022, ST_Z1 + 0.34);
      stairT2Group.add(arrOutT2);

      h.addWallBox(archT2Group, 12.00, F2_H, 0.14, 6.00, F2_H / 2, 0.07, mats.wallOuter);
      h.addWallBox(archT2Group, 0.14, F2_H, 4.31, 0.07, F2_H / 2, 2.155, mats.wallOuter);
      h.addWallBox(archT2Group, 0.14, F2_H, 0.32, 11.93, F2_H / 2, 0.16, mats.wallOuter);

      // =====================================================================
      // 2a. XÂY THẲNG TƯỜNG THU HỒI CHÈN KÍN KHÍT 100% SÁT ĐÁY HỆ MÁI VÁT 2 MẶT (CHỐNG CHUỘT, CHIM, BỌ CHUI VÀO TRẦN GIẢ!)
      // =====================================================================
      // Mặt dưới tấm tôn mái:
      // - Mặt 1 (x <= 7.18..8.36): y1(z) = 3.285 + (5.21 - z) * 0.175 -> tại z=0.07 là 4.185m; tại z=4.24 là 3.455m
      // - Mặt 2 (vát nghiêng xuống mặt tiền 45° x+z=12.18): đồng cao độ ngang y2 = 3.285 + 0.912 * (13.57 - 12.18)/6.39 = 3.483m suốt mặt tiền vát!
      function addSlopedGableWall(parent, len, dThick, hStart, hEnd) {
        var sh = new THREE.Shape();
        sh.moveTo(-len / 2, 0);
        sh.lineTo(len / 2, 0);
        sh.lineTo(len / 2, hEnd);
        sh.lineTo(-len / 2, hStart);
        sh.closePath();
        var geo = new THREE.ExtrudeGeometry(sh, { depth: dThick, bevelEnabled: false });
        geo.translate(0, 0, -dThick / 2);
        var mesh = new THREE.Mesh(geo, mats.wallOuter);
        h.addEdges(mesh, 24, h.wallEdgeMat);
        parent.add(mesh);
        h.overheadCutMeshes.push({ obj: mesh, minCutH: F2_H - 0.10 });
        return mesh;
      }
      // 1) Tường hậu Trục B: đoạn trái (0 -> 7.18) cao phẳng 4,44m + đoạn phải (7.18 -> 12.00) vát theo mái phụ từ 4,44m xuống 3,60m kín khít đáy tôn!
      var topWallBackL = h.addWallBox(archT2Group, 7.18, 1.29, 0.14, 3.59, F2_H + 0.645, 0.07, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallBackL, minCutH: F2_H - 0.10 });
      var topWallBackR = addSlopedGableWall(archT2Group, 4.82, 0.14, 1.29, 0.45);
      topWallBackR.position.set(9.59, F2_H, 0.07);
      // 2) Tường góc phải Trục 4 (z=0..0.32) xây kín sát đáy mái phụ (3,15 -> 3,59 m)
      var topWallRight = h.addWallBox(archT2Group, 0.14, 0.44, 0.32, 11.93, F2_H + 0.22, 0.16, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallRight, minCutH: F2_H - 0.10 });
      // 3) Tường mặt ngõ 8m Trục A (z=4.24) xây kịch lên sát đáy tôn (3,15 -> 3,54 m)
      var topWallFrontA = h.addWallBox(archT2Group, 7.98, 0.39, 0.14, 3.99, F2_H + 0.195, 4.24, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallFrontA, minCutH: F2_H - 0.10 });
      // 4) Tường hồi trái Trục 1 (x=0.07, z=0..4.31): tam giác thu hồi kín khít sát đáy mái từ 4,44m xuống 3,53m
      var gableLeft = addSlopedGableWall(archT2Group, 4.31, 0.14, 1.29, 0.38);
      gableLeft.rotation.y = -Math.PI / 2;
      gableLeft.position.set(0.07, F2_H, 2.155);
      // 5) Tường mặt tiền vát 45°: đồng cao độ ngang 3,58m kín khít 100% đáy tôn chống chuột!
      var gableChamferWrap = new THREE.Group();
      gableChamferWrap.position.set(9.995, F2_H, 2.305);
      gableChamferWrap.rotation.y = Math.PI / 4;
      var gableChamfer = addSlopedGableWall(gableChamferWrap, 5.68, 0.14, 0.43, 0.43);
      gableChamfer.position.set(0, 0, -0.07);
      archT2Group.add(gableChamferWrap);

      // Mặt ngõ 8m Tầng 2: Cửa BC P1, Cửa BC Sảnh & 1 CỬA SỔ LỚN DUY NHẤT (1,28 × 1,35 m) cho Phòng 2!
      var f2Curts = [];
      function addF2FacadeWindow(x1, x2, yBot, yTop) {
        var w = x2 - x1;
        var cx = (x1 + x2) / 2;
        if (yBot > 0) h.addWallBox(archT2Group, w, yBot, 0.14, cx, yBot / 2, 4.24, mats.wallOuter);
        h.addWallBox(archT2Group, w, F2_H - yTop, 0.14, cx, (F2_H + yTop) / 2, 4.24, mats.wallOuter);
        archT2Group.add(h.createBox(w - 0.04, yTop - yBot, 0.03, cx, (yBot + yTop) / 2, 4.24, mats.glass, true));
        // Đố đứng giữa chia 2 cánh nhôm trắng cho cửa sổ rộng >= 1,10 m
        if (w >= 1.10) {
          archT2Group.add(h.createBox(0.038, yTop - yBot, 0.045, cx, (yBot + yTop) / 2, 4.24, mats.kDoorWhite, true));
        }
        var isDoor = (yBot <= 0.05);
        var cMesh = isDoor ? buildPleatedCurtain(w + 0.06, yTop - yBot + 0.06) : buildFoldingPullBlind(w, yTop - yBot);
        cMesh.position.set(cx, (yBot + yTop) / 2, isDoor ? 4.10 : 4.14);
        archT2Group.add(cMesh);
        f2Curts.push(cMesh);
      }
      // Mặt ngõ 8m Tầng 2:
      // - PHÒNG 1 (x = 0.14..4.12, tâm 2.13): CỬA ĐI BAN CÔNG Ở GIỮA (1,00×2,20m: x=1.63..2.63) + 2 CỬA SỔ CÂN XỨNG 2 BÊN (0,90×1,35m: Trái 0.42..1.32 & Phải 2.94..3.84)!
      // - SẢNH GIỮA: Cửa ban công 1,30×2,20m (x=4.62..5.92)
      // - PHÒNG 2 (mặt ngõ 8m): 1 Cửa sổ lớn thoáng 1,28×1,35m (x=6.44..7.72)
      h.addWallBox(archT2Group, 0.42, F2_H, 0.14, 0.21, F2_H / 2, 4.24, mats.wallOuter);
      addF2FacadeWindow(0.42, 1.32, 0.85, 2.20); // Cửa sổ trái Phòng 1 (chỗ Bàn làm việc nhìn ra ban công)
      h.addWallBox(archT2Group, 0.31, F2_H, 0.14, 1.475, F2_H / 2, 4.24, mats.wallOuter);
      addF2FacadeWindow(1.63, 2.63, 0.0, 2.20);  // Cửa lối đi ra ban công ở chính giữa Phòng 1 (1,00 × 2,20 m)
      h.addWallBox(archT2Group, 0.31, F2_H, 0.14, 2.785, F2_H / 2, 4.24, mats.wallOuter);
      addF2FacadeWindow(2.94, 3.84, 0.85, 2.20); // Cửa sổ phải Phòng 1 (chỗ Bàn bếp + Chậu rửa Phòng 1)
      h.addWallBox(archT2Group, 0.78, F2_H, 0.14, 4.23, F2_H / 2, 4.24, mats.wallOuter);
      addF2FacadeWindow(4.62, 5.92, 0.0, 2.20);
      // Phòng 2 Tầng 2 (x = 6.26..7.94): CHỈ ĐỂ 1 CỬA SỔ TO CÂN ĐỐI DUY NHẤT (1,28 × 1,35 m tại x = 6.44..7.72, tâm 7.08 thẳng bàn làm việc!)
      h.addWallBox(archT2Group, 0.52, F2_H, 0.14, 6.18, F2_H / 2, 4.24, mats.wallOuter);
      addF2FacadeWindow(6.44, 7.72, 0.85, 2.20);
      h.addWallBox(archT2Group, 0.30, F2_H, 0.14, 7.87, F2_H / 2, 4.24, mats.wallOuter);

      // Mặt tiền vát 45° T2: TỔ HỢP CỬA ĐỐI XỨNG 3,60 M (lx = -1.80..+1.80) CÂN ĐỐI TRỤC ĐỨNG 100% VỚI CỬA CHÍNH 3,60 M TẦNG 1!
      // - Chính giữa (lx = -0.60..+0.60 = 1,20 × 2,205 m): Lắp vừa in CẶP CỬA GỖ ĐÔI 2 CÁNH HIỆN CÓ (605 + 592 = 1.197 × 2.205 mm)!
      // - Hai bên (lx = -1.80..-0.96 & +0.96..+1.80): 2 Cửa sổ cân xứng 0,84 × 1,355 m (bệ 0,85 -> đỉnh 2,205 m), cách cửa đôi trụ gạch 36cm!
      var f2FrontGroup = new THREE.Group();
      f2FrontGroup.position.set(9.995, 0, 2.305);
      f2FrontGroup.rotation.y = Math.PI / 4;
      archT2Group.add(f2FrontGroup);
      // 2 Mảng tường biên ngoài (lx = -2.84..-1.80 & +1.80..+2.84: thẳng mép 100% với 2 mảng tường biên cửa chính Tầng 1!)
      h.addWallBox(f2FrontGroup, 1.04, F2_H, 0.14, -2.32, F2_H / 2, -0.07, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 1.04, F2_H, 0.14, 2.32, F2_H / 2, -0.07, mats.wallOuter);
      // 2 Trụ tường ngăn giữa Cửa gỗ đôi & 2 Cửa sổ hai bên (lx = -0.96..-0.60 & +0.60..+0.96)
      h.addWallBox(f2FrontGroup, 0.36, F2_H, 0.14, -0.78, F2_H / 2, -0.07, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.36, F2_H, 0.14, 0.78, F2_H / 2, -0.07, mats.wallOuter);
      // Tường lanh-tô trên suốt tổ hợp 3,60 m (y = 2,21 -> 3,15 m) & 2 bệ tường dưới 2 cửa sổ hai bên (y = 0 -> 0,85 m)
      h.addWallBox(f2FrontGroup, 3.60, F2_H - 2.21, 0.14, 0, (F2_H + 2.21) / 2, -0.07, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.84, 0.85, 0.14, -1.38, 0.425, -0.07, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.84, 0.85, 0.14, 1.38, 0.425, -0.07, mats.wallOuter);
      // 2 Khung Cửa sổ kính 2 bên (-1.38 & +1.38)
      [-1.38, 1.38].forEach(function (wx) {
        f2FrontGroup.add(h.createBox(0.84, 0.04, 0.06, wx, 2.19, -0.07, mats.kDoorWhite, true));
        f2FrontGroup.add(h.createBox(0.84, 0.04, 0.06, wx, 0.87, -0.07, mats.kDoorWhite, true));
        f2FrontGroup.add(h.createBox(0.04, 1.36, 0.06, wx - 0.40, 1.53, -0.07, mats.kDoorWhite, true));
        f2FrontGroup.add(h.createBox(0.04, 1.36, 0.06, wx + 0.40, 1.53, -0.07, mats.kDoorWhite, true));
        f2FrontGroup.add(h.createBox(0.78, 1.30, 0.025, wx, 1.53, -0.07, mats.glass, false));
        var sideCurt = buildFoldingPullBlind(0.82, 1.32);
        sideCurt.position.set(wx, 1.53, -0.14);
        f2FrontGroup.add(sideCurt);
        f2Curts.push(sideCurt);
      });
      // Khuôn bao gỗ & CẶP CỬA GỖ ĐÔI 2 CÁNH TẬN DỤNG (605 + 592 = 1.197 × 2.205 mm) ở chính giữa mặt tiền Tầng 2!
      f2FrontGroup.add(h.createBox(1.26, 0.05, 0.16, 0, 2.22, -0.07, mats.oakDark, true));
      f2FrontGroup.add(h.createBox(0.045, 2.22, 0.16, -0.61, 1.11, -0.07, mats.oakDark, true));
      f2FrontGroup.add(h.createBox(0.045, 2.22, 0.16, 0.61, 1.11, -0.07, mats.oakDark, true));
      var f2WoodDoorL = buildExistingWoodLeaf(0.605, 2.205, true);
      f2WoodDoorL.position.set(-0.598, 0.005, -0.01);
      var f2WoodDoorR = buildExistingWoodLeaf(0.592, 2.205, false);
      f2WoodDoorR.position.set(0.598, 0.005, -0.01);
      f2FrontGroup.add(f2WoodDoorL, f2WoodDoorR);
      var f2FrontCurt = buildPleatedCurtain(1.28, 2.20);
      f2FrontCurt.position.set(0, 1.10, -0.19);
      f2FrontGroup.add(f2FrontCurt);
      f2Curts.push(f2FrontCurt);

      // RÃNH THOÁT NƯỚC SÁT CHÂN LAN CAN BAN CÔNG TẦNG 2 + 4 LỖ PHỄU THU INOX & MŨI TÊN ĐÁNH DỐC SÀN BAN CÔNG (i = 2%)
      // (Đặt trực tiếp trong archT2Group để luôn hiển thị rõ ràng trên sàn ban công ngay cả khi chưa bật lớp Phần Cơ!)
      var balcDrainGroup = new THREE.Group();
      balcDrainGroup.position.y = -0.035; // Đặt khít trên mặt sàn ban công đã hạ cốt âm -3,5 cm!
      archT2Group.add(balcDrainGroup);
      // 1) Rãnh thu nước âm sàn (rộng 120 mm) sát mặt trong lan can mặt ngõ 8m (z = 5.06, x = 0.10..8.30) + Song chắn rác Inox 304
      balcDrainGroup.add(h.createBox(8.22, 0.022, 0.12, 4.21, 0.011, 5.06, mats.stainless, true));
      balcDrainGroup.add(h.createBox(8.14, 0.014, 0.072, 4.21, 0.019, 5.06, mats.waterTankMat, false));
      for (var bgx = 0.25; bgx <= 8.15; bgx += 0.22) {
        balcDrainGroup.add(h.createBox(0.035, 0.008, 0.10, bgx, 0.025, 5.06, mats.stainless, false));
      }
      // 2) Rãnh thu nước âm sàn dọc suốt chân lan can mặt tiền vát 45° từ (8.30, 5.06) đến (11.86, 1.50) + Song chắn rác Inox
      var bChamP1 = new THREE.Vector3(8.30, 0.012, 5.06);
      var bChamP2 = new THREE.Vector3(11.86, 0.012, 1.50);
      var bChamDir = new THREE.Vector3().subVectors(bChamP2, bChamP1);
      var bChamOuter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.022, bChamDir.length()), mats.stainless);
      bChamOuter.position.copy(bChamP1).add(bChamP2).multiplyScalar(0.5);
      bChamOuter.lookAt(bChamP2);
      h.addEdges(bChamOuter, 24);
      balcDrainGroup.add(bChamOuter);
      var bChamInner = new THREE.Mesh(new THREE.BoxGeometry(0.070, 0.014, bChamDir.length() - 0.08), mats.waterTankMat);
      bChamInner.position.copy(bChamOuter.position);
      bChamInner.position.y = 0.019;
      bChamInner.lookAt(bChamP2);
      balcDrainGroup.add(bChamInner);
      // 3) 4 Hố ga / Phễu thu nước mưa Inox 150×150 mm tại 4 điểm thấp nhất của rãnh ban công (đấu xuống ống đứng sát tường T1)
      [[0.55, 5.06], [4.08, 5.06], [8.16, 5.06], [11.82, 1.54]].forEach(function (dr) {
        balcDrainGroup.add(h.createBox(0.16, 0.028, 0.16, dr[0], 0.015, dr[1], mats.pipeRainTeal, true));
        balcDrainGroup.add(h.createCyl(0.042, 0.036, 0.032, 14, dr[0], 0.017, dr[1], mats.screenDark));
      });
      // 4) Gờ âm dương chống tràn nước mưa vào cửa ban công (cao 18 mm dọc chân tường ngoài T2) + Mũi tên đánh dốc sàn ban công (i = 2%) vào rãnh & lỗ thu!
      function addBalconySlopeArrow(x1, z1, x2, z2) {
        var pA = new THREE.Vector3(x1, 0.024, z1);
        var pB = new THREE.Vector3(x2, 0.020, z2);
        balcDrainGroup.add(h.createSegmentTube(pA, pB, 0.009, mats.pipeRainTeal));
        var dV = new THREE.Vector3().subVectors(pB, pA).normalize();
        var cone = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.085, 10), mats.pipeRainTeal);
        cone.position.copy(pB);
        cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dV);
        balcDrainGroup.add(cone);
      }
      // Mũi tên dốc ngang từ chân tường T2 ra rãnh sát lan can + dốc dọc rãnh về 4 lỗ thoát nước
      [[0.55, 4.42, 0.55, 4.94], [1.95, 4.42, 1.95, 4.94], [4.08, 4.42, 4.08, 4.94], [6.15, 4.42, 6.15, 4.94], [7.85, 4.42, 8.05, 4.94]].forEach(function (ar) {
        addBalconySlopeArrow(ar[0], ar[1], ar[2], ar[3]);
      });
      // Dốc dọc trong rãnh chảy gom về các lỗ thoát (0.55, 5.06), (4.08, 5.06), (8.16, 5.06) & (11.82, 1.54)
      addBalconySlopeArrow(2.30, 5.06, 3.82, 5.06);
      addBalconySlopeArrow(6.10, 5.06, 7.88, 5.06);
      addBalconySlopeArrow(9.45, 3.25, 9.82, 3.45);
      addBalconySlopeArrow(10.65, 2.05, 11.02, 2.25);
      addBalconySlopeArrow(10.10, 3.26, 11.62, 1.74);

      // Lan can sắt ban công T2 + HỆ 8 CỘT TRỤ ĐỠ CHÍNH BAN CÔNG KIÊN CỐ (ĐỠ TỪ DẦM VIỀN BAN CÔNG LÊN TẬN DIỀM MÁI 3,24M)
      // + HỆ KHUNG GIÀN & CÂY DÂY LEO XANH MÁT CHE NẮNG HƯỚNG TÂY TRÊN CẢ 2 MẶT BAN CÔNG (MẶT NGÕ 8M & MẶT TIỀN VÁT 45°)!
      function buildRailing(x1, z1, x2, z2) {
        var dx = x2 - x1;
        var dz = z2 - z1;
        var len = Math.hypot(dx, dz);
        var ang = Math.atan2(dx, dz);
        var rg = new THREE.Group();
        rg.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
        rg.rotation.y = ang;
        rg.add(h.createBox(0.048, 0.042, len, 0, 1.02, 0, mats.steel, true));
        rg.add(h.createBox(0.036, 0.032, len, 0, 0.12, 0, mats.steel, false));
        var posts = Math.max(2, Math.round(len / 0.20));
        for (var p = 0; p <= posts; p++) {
          rg.add(h.createBox(0.018, 0.98, 0.018, 0, 0.52, -len / 2 + (len / posts) * p, mats.steel, false));
        }
        archT2Group.add(rg);
      }
      buildRailing(0.08, 4.31, 0.08, 5.14);
      buildRailing(0.08, 5.14, 8.32, 5.14);
      buildRailing(8.32, 5.14, 11.90, 1.56);
      buildRailing(11.90, 1.56, 11.90, 0.30);

      // CHỈ BỐ TRÍ ĐÚNG 3 CỘT TRỤ ĐỠ CHÍNH TẠI 2 ĐẦU GÓC & MŨI GÓC GIỮA BAN CÔNG TẦNG 2 (Thoáng rộng tầm nhìn, không làm nhiều cột rối mắt!)
      // + 3 CHẬU HOA ĐẤT LỚN TẠI 3 GÓC TRỒNG CÂY DÂY LEO THÂN GỖ LỚN MỌC QUẤN CỘT VƯƠN KÍN GIÀN NHIỀU HOA LÁ TỰ NHIÊN TRÊN CẢ 2 MẶT BAN CÔNG!
      var BALC_MAIN_POSTS = [
        { x: 0.14, z: 5.13, rot: 0, label: 'Cột trụ góc trái Ban công (Trục 1)' },
        { x: 8.32, z: 5.13, rot: Math.PI / 8, label: 'Cột trụ mũi góc giữa giao 2 mặt Ban công' },
        { x: 11.88, z: 1.57, rot: Math.PI / 4, label: 'Cột trụ góc phải Ban công mặt tiền vát (Trục 4)' }
      ];

      var vinePergolaGroup = new THREE.Group();
      vinePergolaGroup.userData.partName = 'Cảnh quan Ban công T2: 3 Bồn chậu đất lớn & Giàn hoa giấy dây leo tự nhiên che nắng hướng Tây (Cả 2 mặt Ban công)';
      landscapeT2Group.add(vinePergolaGroup);

      BALC_MAIN_POSTS.forEach(function (bp) {
        var pg = new THREE.Group();
        pg.userData.partName = bp.label + ' (Trụ đá chân lan can 150×150 + Cột thép hộp 90×90 đỡ giàn mái dây leo)';
        pg.position.set(bp.x, 0, bp.z);
        pg.rotation.y = bp.rot;
        pg.add(h.createBox(0.15, 1.085, 0.15, 0, 0.507, 0, mats.stairRiser, true));
        pg.add(h.createBox(0.18, 0.034, 0.18, 0, 1.060, 0, mats.graniteBlack, true));
        pg.add(h.createBox(0.085, 2.18, 0.085, 0, 2.15, 0, mats.steel, true));
        pg.add(h.createBox(0.14, 0.026, 0.14, 0, 3.23, 0, mats.trussSteel, true));
        archT2Group.add(pg);
      });

      // Xà hộp chịu lực chính nối liền đỉnh 3 Cột trụ góc (y = 3.14 m) + Thanh đỡ giàn hoa ngang (y = 2.72 m) + Thanh giằng ngang vào tường T2
      function addPergolaBeamBetween(x1, y1, z1, x2, y2, z2, wB, hB, matB) {
        var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
        var len = Math.hypot(dx, dy, dz);
        var bm = new THREE.Mesh(new THREE.BoxGeometry(wB, hB, len), matB);
        bm.position.set((x1 + x2) * 0.5, (y1 + y2) * 0.5, (z1 + z2) * 0.5);
        bm.lookAt(new THREE.Vector3(x2, y2, z2));
        h.addEdges(bm, 24);
        archT2Group.add(bm);
      }
      // Nhịp 1: Mặt ban công 8m (từ Cột góc trái 0.14,5.13 -> Cột góc giữa 8.32,5.13)
      addPergolaBeamBetween(0.14, 3.14, 5.13, 8.32, 3.14, 5.13, 0.06, 0.09, mats.steel);
      addPergolaBeamBetween(0.14, 2.68, 5.13, 8.32, 2.68, 5.13, 0.036, 0.036, mats.purlinGalv);
      // Nhịp 2: Mặt ban công mặt tiền vát 45° hướng Tây (từ Cột góc giữa 8.32,5.13 -> Cột góc phải 11.88,1.57)
      addPergolaBeamBetween(8.32, 3.14, 5.13, 11.88, 3.14, 1.57, 0.06, 0.09, mats.steel);
      addPergolaBeamBetween(8.32, 2.68, 5.13, 11.88, 2.68, 1.57, 0.036, 0.036, mats.purlinGalv);
      addPergolaBeamBetween(8.32, 2.22, 5.13, 11.88, 2.22, 1.57, 0.028, 0.028, mats.purlinGalv);
      // Tay đòn giằng ngang từ 3 cột trụ & giữa nhịp khóa cứng vào tường T2 (y = 3.12 m) tạo khung giàn pergola ngang trên đầu ban công
      [[0.14, 4.31, 0.14, 5.13], [4.23, 4.31, 4.23, 5.13], [8.00, 4.31, 8.32, 5.13], [9.95, 2.35, 10.55, 2.90], [11.30, 1.00, 11.88, 1.57]].forEach(function (t) {
        addPergolaBeamBetween(t[0], 3.12, t[1], t[2], 3.12, t[3], 0.045, 0.055, mats.steel);
      });

      // Hàm dựng 3 CHẬU HOA ĐẤT ĐẶT GỌN GÀNG TRÊN SÀN SÁT 3 GÓC CHẾT LAN CAN BAN CÔNG (Rộng 0,52 × Sâu gọn 0,30 × Cao 0,46 m -> Chừa thoáng lối đi 56–80 cm suốt ban công!)
      // + THÂN DÂY LEO MẢNH TỰ NHIÊN ÔM SÁT 3 CỘT TRỤ VƯƠN LÊN GIÀN MÁI TRÊN CAO (Thuộc lớp 🌿 Cảnh quan!)
      function buildLargeCornerSoilPlanterAndTrunk(px, pz, rotY, colX, colZ) {
        var boxG = new THREE.Group();
        boxG.userData.partName = 'Chậu cây dây leo đặt gọn sát góc lan can Ban công (Thuộc mục 🌿 Cảnh quan · Đảm bảo lối đi ban công thông thoáng)';
        boxG.position.set(px, -0.035, pz);
        boxG.rotation.y = rotY;
        var wP = 0.54, dP = 0.30, hP = 0.44;
        boxG.add(h.createBox(wP, hP - 0.035, dP, 0, (hP - 0.035) * 0.5 + 0.015, 0, mats.pot, true));
        boxG.add(h.createBox(wP + 0.04, 0.035, dP + 0.04, 0, hP, 0, mats.treadCream, true));
        boxG.add(h.createBox(wP - 0.05, 0.025, dP - 0.05, 0, hP - 0.010, 0, mats.richSoil, false));
        // Lá gốc gọn gàng tự nhiên trên mặt đất chậu
        var leafMats = [mats.leafDeep, mats.leaf, mats.leafFresh];
        var flMats = [mats.flowerMagenta, mats.flower, mats.flowerSoftPink];
        for (var bi = 0; bi < 5; bi++) {
          var lx = -0.18 + bi * 0.09;
          var baseLeaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 1), leafMats[bi % 3]);
          baseLeaf.scale.set(1.15, 0.65, 0.95);
          baseLeaf.position.set(lx, hP + 0.055, 0);
          boxG.add(baseLeaf);
        }
        vinePergolaGroup.add(boxG);

        // Thân leo mảnh uốn ôm sát thân cột trụ góc vươn thẳng lên giàn pergola trên cao (y = 0,42 -> 3,12 m)
        var spiralPts = [
          new THREE.Vector3(px, 0.40, pz),
          new THREE.Vector3((px + colX) * 0.5, 0.78, (pz + colZ) * 0.5)
        ];
        for (var sy = 1.08; sy <= 3.12; sy += 0.34) {
          var angS = sy * 3.0;
          spiralPts.push(new THREE.Vector3(
            colX + Math.cos(angS) * 0.055,
            sy,
            colZ + Math.sin(angS) * 0.055
          ));
        }
        var trunkCurve = new THREE.CatmullRomCurve3(spiralPts);
        vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 24, 0.016, 6, false), mats.oakDark));
        for (var t = 0.14; t <= 0.98; t += 0.065) {
          var pt = trunkCurve.getPoint(t);
          var lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 1), leafMats[Math.round(t * 20) % 3]);
          lf.scale.set(1.05, 0.65, 1.05);
          lf.position.set(pt.x, pt.y, pt.z);
          vinePergolaGroup.add(lf);
        }
      }

      // Đặt 3 Chậu cây gọn sát mép trong 3 góc lan can trên sàn Ban công (chừa trọn lối đi rộng thoáng):
      buildLargeCornerSoilPlanterAndTrunk(0.38, 4.92, 0, 0.14, 5.13);                  // 1) Sát góc trái Trục 1
      buildLargeCornerSoilPlanterAndTrunk(8.18, 4.94, Math.PI / 8, 8.32, 5.13);        // 2) Sát mũi góc nhọn giữa 2 mặt ban công
      buildLargeCornerSoilPlanterAndTrunk(11.68, 1.52, Math.PI / 4, 11.88, 1.57);      // 3) Sát góc phải Trục 4

      // Hàm dựng GIÀN CÂY DÂY LEO PHẲNG MƯỢT TỰ NHIÊN BÒ TRÊN KHUNG GIÀN MÁI PERGOLA (y = 2.72..3.16m) & VIỀN DIỀM NHẸ (Thanh thoát, không che khuất tầm nhìn ban công!)
      function buildNaturalFloweringVineGarland(x1, z1, x2, z2, isWestHeavySun) {
        var dx = x2 - x1, dz = z2 - z1;
        var spanL = Math.hypot(dx, dz);
        var ux = dx / spanL, uz = dz / spanL;
        var nx = uz, nz = -ux;
        var leafPalette = [mats.leafDeep, mats.leaf, mats.leafFresh];
        var flowerPalette = [mats.flowerMagenta, mats.flower, mats.flowerSoftPink];

        // Dây cành ngang bò dọc theo xà giàn pergola trên cao (y = 3.10m và 2.74m; mặt hướng Tây thêm 1 dải chắn nắng xiên y = 2.42m)
        var branchRows = isWestHeavySun
          ? [{ y: 3.12, inOff: -0.22 }, { y: 3.10, inOff: 0.0 }, { y: 2.74, inOff: 0.02 }, { y: 2.42, inOff: 0.02 }]
          : [{ y: 3.12, inOff: -0.20 }, { y: 3.10, inOff: 0.0 }, { y: 2.74, inOff: 0.02 }];

        branchRows.forEach(function (row, bIdx) {
          var bPts = [];
          var segs = Math.max(8, Math.round(spanL / 0.60));
          for (var si = 0; si <= segs; si++) {
            var frac = si / segs;
            var waveY = Math.sin(frac * Math.PI * 4 + bIdx) * 0.035;
            bPts.push(new THREE.Vector3(
              x1 + dx * frac + nx * row.inOff,
              row.y + waveY,
              z1 + dz * frac + nz * row.inOff
            ));
          }
          var bCurve = new THREE.CatmullRomCurve3(bPts);
          vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, segs * 3, 0.011, 6, false), mats.oakDark));

          // Tán lá dẹt mỏng như thảm lá thật phủ dọc xà giàn (không dùng khối cầu to thô!)
          var nClusters = Math.max(14, Math.round(spanL / 0.22));
          for (var ci = 0; ci <= nClusters; ci++) {
            var u = ci / nClusters;
            var cp = bCurve.getPoint(u);
            var pseudo = Math.sin(ci * 12.9898 + bIdx * 78.233) * 43758.5453;
            var rnd = pseudo - Math.floor(pseudo);

            var foliage = new THREE.Mesh(
              new THREE.DodecahedronGeometry(0.13 + rnd * 0.035, 1),
              leafPalette[(ci + bIdx) % 3]
            );
            foliage.rotation.set(0, Math.atan2(dx, dz), (rnd - 0.5) * 0.25);
            // Dẹt mỏng tự nhiên (dày 0.42, cao 0.48, dài 1.55 nối liền thành dải lá mượt dọc thanh giàn)
            foliage.scale.set(row.inOff < -0.1 ? 1.35 : 0.48, 0.46, 1.55);
            foliage.position.set(cp.x, cp.y + (rnd - 0.5) * 0.04, cp.z);
            vinePergolaGroup.add(foliage);

            if ((ci + bIdx) % 3 === 0 && row.inOff >= -0.05) {
              var flCluster = new THREE.Mesh(
                new THREE.DodecahedronGeometry(0.065 + rnd * 0.025, 1),
                flowerPalette[(ci + bIdx) % 3]
              );
              flCluster.scale.set(0.55, 0.55, 1.10);
              flCluster.position.set(cp.x + nx * 0.055, cp.y + 0.02, cp.z + nz * 0.055);
              vinePergolaGroup.add(flCluster);
            }
          }
        });
      }

      // Vòm dây leo nhiều hoa lá mọc liền mạch từ 3 chậu góc phủ mát CẢ 2 MẶT BAN CÔNG (mặt tiền vát 45° hướng Tây phủ rèm hoa dày che nắng chiều!):
      buildNaturalFloweringVineGarland(0.14, 5.13, 8.32, 5.13, false);
      buildNaturalFloweringVineGarland(8.32, 5.13, 11.88, 1.57, true);

      // Sào phơi & Mành tre khu phơi ban công T2
      var dryBar = h.createCyl(0.014, 0.014, 0.86, 10, 0.52, 2.25, 4.75, mats.stainless);
      dryBar.rotation.z = Math.PI / 2;
      archT2Group.add(dryBar);
      var bambooFront = h.createBox(0.90, 2.15, 0.025, 0.52, 1.48, 5.15, mats.bamboo, false);
      var bambooLeft = h.createBox(0.025, 2.15, 0.82, 0.08, 1.48, 4.74, mats.bamboo, false);
      archT2Group.add(bambooFront);
      archT2Group.add(bambooLeft);

      // Tường, nền gạch & CỬA NHÔM NVS SỐ 2 (0,65 × 1,98 m + Viền bo 2,5 phân ở 3 cạnh) CỦA WC PHÒNG 1:
      // -> CHUYỂN CỬA WC PHÒNG 1 RA TƯỜNG TRƯỚC HƯỚNG RA PHÍA BAN CÔNG (z = 2.06, x = 3.165..3.815),
      //    giúp bức tường bên x = 3.05 KÍN ĐẶC 100% để kê Giường ngủ sát góc cạnh Nhà vệ sinh cực gọn!
      archT2Group.add(h.createBox(1.02, 0.018, 1.86, 3.615, 0.015, 1.07, mats.wcTile, false));
      h.addWallBox(archT2Group, 0.11, WC1_H, 1.975, 4.18, WC1_H / 2, 1.1275, mats.wallInner);
      // Vách bên trái WC P1 (x = 3.05, z = 0.14..2.06) xây kín đặc suốt từ sàn lên trần WC1_H (+ vách cổ trần lên 2.86m)
      h.addWallBox(archT2Group, 0.11, WC1_H, 1.975, 3.05, WC1_H / 2, 1.1275, mats.wallInner);
      // Vách trước WC P1 (z = 2.06): TÍNH TOÁN ĐẶT Ô CỬA NHÔM NVS 0,65 × 1,98 M SÁT VÁCH TRÁI (x = 3.120..3.770, tâm 3.445),
      // ĐẶT BẢN LỀ MẶT TRONG BÊN TRÁI (x = 3.156, z = 2.005) ĐỂ CÁNH CỬA MỞ GỌN VÀO TRONG ÁP SÁT VÁCH TRÁI TRỐNG (x = 3.11) -> 0% CHẠM LAVABO (x >= 3.77), TIẾT KIỆM 100% DIỆN TÍCH PHÒNG NGOÀI!
      h.addWallBox(archT2Group, 0.13, F2_H, 0.11, 3.055, F2_H / 2, 2.06, mats.wallInner);
      h.addWallBox(archT2Group, 0.465, F2_H, 0.11, 4.0025, F2_H / 2, 2.06, mats.wallInner);
      h.addWallBox(archT2Group, 0.65, F2_H - 1.98, 0.11, 3.445, (F2_H + 1.98) / 2, 2.06, mats.wallInner);

      var wcP1SwingDoor = buildAlumNVSDoorWithTrim(archT2Group, 0.65, 1.98, 0.11, 3.445, 2.06, 0, -1, true);
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA WC PHÒNG 1 T2 (cao 4,5 cm × rộng 12 cm dưới chân cửa z=2.06)
      archT2Group.add(h.createBox(0.67, 0.045, 0.12, 3.445, 0.0225, 2.06, mats.graniteBlack, true));

      var slideZ = C.T2_SLIDE_DOOR_Z; // 2.82 m (ô cửa lùa z=2.37..3.27, để dành góc tường đặc z=3.27..4.17 rộng 90cm kê Bàn bếp + Chậu rửa!)
      h.addWallBox(archT2Group, 0.11, F2_H, 0.36, 4.18, F2_H / 2, 2.19, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H, 0.90, 4.18, F2_H / 2, 3.72, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H - 2.15, 0.90, 4.18, (F2_H + 2.15) / 2, slideZ, mats.wallInner);
      archT2Group.add(h.createBox(0.05, 0.05, 1.68, 4.09, 2.17, slideZ - 0.36, mats.kDoorWhite, false)); // Ray treo mặt trong Phòng 1, dành mặt tường Sảnh Giữa lắp Đồng hồ nước ĐHN-P1!
      var leftSlideDoor = buildWhiteAlumSlideDoor(0.92, 2.14, -1);
      leftSlideDoor.position.set(4.09, 0, slideZ);
      archT2Group.add(leftSlideDoor);

      // Nóc bê tông WC Phòng 1 (rộng 1,40 m × sâu 2,10 m: x=2.96..4.36, lọt lòng gờ chắn tràn rộng 1,25 m đặt dư thoáng chân đế Téc Sơn Hà 1500L rộng 1,20 m!)
      wc2SlabsGroup.add(h.createBox(1.40, 0.12, 2.10, 3.66, WC1_H + 0.06, 1.085, mats.concrete, true));

      // Vách cổ trần dày 7 cm ép sát mép ngoài Phòng 1 (x=3.03) từ mặt sàn nóc WC P1 (2,40m) lên khít đáy trần giả (2,82m) để nhường tối đa chiều rộng lọt lòng 1,25m cho Téc 1500L!
      var wcP1Spandrel = h.addWallBox(archT2Group, 0.07, 0.42, 1.975, 3.03, 2.40 + 0.21, 1.1275, mats.wallInner);
      h.overheadCutMeshes.push({ obj: wcP1Spandrel, minCutH: 2.35 });

      // THANG SẮT HỘP LEO THĂM TÉC ĐỨNG 1500L & LỖ THĂM MÁI — BẮT ÁP SÁT CỐ ĐỊNH VÀO MẶT TƯỜNG SẢNH GIỮA (x = 4,30 m, z = 1,78..2,14 m):
      // -> Chấm dứt hoàn toàn cảnh thang đứng "trơ vơ" giữa sàn! Bắt 8 bát thép neo cứng trực tiếp vào tường ngăn x = 4,235 m & dầm sàn Téc,
      //    nhô khỏi mặt tường đúng 7,5 cm cực gọn, bước thẳng lên thềm thao tác trước Téc đứng 1500L (cao 2,40m) và lên thẳng Lỗ thăm mái [x=4.26..4.86, z=1.80..2.40]!
      var ladderG = new THREE.Group();
      ladderG.userData.partName = 'Thang sắt hộp áp sát tường Sảnh Giữa leo thăm Téc đứng 1500L & Cửa thăm mái (Bắt cố định vào tường x=4,24m, gọn chắc 0% trơ vơ!)';
      var LAD_BASE = 0.02;
      var LAD_LOW_TOP = 2.76;  // Dừng gọn dưới tấm nắp thăm trần thạch cao 2,82m
      var LAD_UP_BASE = 2.89;  // Tiếp nối trên trần giả lên miệng Cửa thăm mái vuông [x=4.26..4.86, z=1.80..2.40]
      var LAD_TOP = 3.82;
      var lowH = LAD_LOW_TOP - LAD_BASE;
      var upH = LAD_TOP - LAD_UP_BASE;
      ladderG.position.set(4.31, 0, 1.96);
      // 2 Thanh đứng chạy dọc theo mặt tường (z = -0.18 & +0.18 -> z = 1.78 & 2.14, áp sát mặt tường x = 4.235 m!)
      ladderG.add(h.createBox(0.030, lowH, 0.036, 0, LAD_BASE + lowH / 2, -0.18, mats.steel, true));
      ladderG.add(h.createBox(0.030, lowH, 0.036, 0, LAD_BASE + lowH / 2, 0.18, mats.steel, true));
      ladderG.add(h.createBox(0.030, upH, 0.036, 0, LAD_UP_BASE + upH / 2, -0.18, mats.steel, true));
      ladderG.add(h.createBox(0.030, upH, 0.036, 0, LAD_UP_BASE + upH / 2, 0.18, mats.steel, true));
      // 13 Bậc thang Inox hộp dẹt chống trượt chạy dọc phương Z + tay vịn vòng cung an toàn trên sàn Téc
      for (var lr = 0; lr < 13; lr++) {
        var ry = 0.28 + lr * 0.27;
        if ((ry <= LAD_LOW_TOP - 0.04 || ry >= LAD_UP_BASE + 0.04) && ry <= LAD_TOP - 0.04) {
          var rung = h.createCyl(0.013, 0.013, 0.36, 10, 0, ry, 0, mats.stainless);
          rung.rotation.x = Math.PI / 2;
          ladderG.add(rung);
        }
      }
      // 4 Cặp bát bản mã thép neo cứng trực tiếp thân thang vào tường gạch/cột x = 4,235 m (ở các cao độ 0,15m; 1,05m; 2,05m & 3,15m)
      [0.15, 1.05, 2.05, 2.68, 3.20, 3.74].forEach(function (py) {
        ladderG.add(h.createBox(0.08, 0.032, 0.032, -0.04, py, -0.18, mats.trussSteel, true));
        ladderG.add(h.createBox(0.08, 0.032, 0.032, -0.04, py, 0.18, mats.trussSteel, true));
      });
      // Tay nắm an toàn chữ U Inox ở cao độ sàn Téc (y = 2,40 -> 2,75 m) giúp bước từ thang vào sàn thao tác Téc đứng cực an toàn
      ladderG.add(h.createBox(0.18, 0.024, 0.024, -0.09, 2.72, -0.18, mats.stainless, false));
      // Lan can tay vịn bảo vệ mặt trước sàn BTCT đặt Téc đứng 1500L (y = 2,40 -> 2,96 m, chừa lối bước vào từ thang sát tường phải)
      archT2Group.add(h.createBox(0.82, 0.032, 0.032, 3.48, WC1_H + 0.12 + 0.56, 2.04, mats.stainless, true));
      archT2Group.add(h.createCyl(0.014, 0.014, 0.56, 8, 3.10, WC1_H + 0.12 + 0.28, 2.04, mats.stainless));
      archT2Group.add(h.createCyl(0.014, 0.014, 0.56, 8, 3.86, WC1_H + 0.12 + 0.28, 2.04, mats.stainless));
      archT2Group.add(ladderG);

      // Tường, nền gạch & CỬA NHÔM NVS SỐ 3 (0,65 × 1,98 m + Viền bo 2,5 phân ở 3 cạnh) lắp cho WC Phòng 2
      h.addWallBox(archT2Group, 0.11, F2_H, 2.23, 6.26, F2_H / 2, 1.255, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H, 0.90, 6.26, F2_H / 2, 3.72, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H - 2.15, 0.90, 6.26, (F2_H + 2.15) / 2, slideZ, mats.wallInner);
      archT2Group.add(h.createBox(0.05, 0.05, 1.68, 6.35, 2.17, slideZ + 0.36, mats.kDoorWhite, false)); // Ray treo mặt trong Phòng 2, dành mặt tường Sảnh Giữa lắp Đồng hồ nước ĐHN-P2!
      var rightSlideDoor = buildWhiteAlumSlideDoor(0.92, 2.14, 1);
      rightSlideDoor.position.set(6.35, 0, slideZ);
      archT2Group.add(rightSlideDoor);

      archT2Group.add(h.createBox(0.97, 0.018, 1.85, 6.80, 0.015, 1.08, mats.wcTile, false));
      h.addWallBox(archT2Group, 0.11, WC2_H, 1.945, 7.34, WC2_H / 2, 1.1125, mats.wallInner);
      h.addWallBox(archT2Group, 0.335, WC2_H, 0.11, 6.4775, WC2_H / 2, 2.03, mats.wallInner);
      h.addWallBox(archT2Group, 0.65, WC2_H - 1.98, 0.11, 6.970, (WC2_H + 1.98) / 2, 2.03, mats.wallInner);
      wc2SlabsGroup.add(h.createBox(1.08, 0.10, 1.95, 6.83, WC2_H + 0.05, 1.11, mats.concrete, true));
      // Vách cổ trần xây kín 24 cm từ mặt trên trần bê tông WC P2 (2,58m) lên khít đáy trần giả Phòng 2 (2,82m) để đứng trong Phòng 2 kín khít, không nhô vượt tấm trần!
      var wcP2SpandrelR = h.addWallBox(archT2Group, 0.11, 0.24, 1.945, 7.34, WC2_H + 0.10 + 0.12, 1.1125, mats.wallInner);
      var wcP2SpandrelF = h.addWallBox(archT2Group, 1.08, 0.24, 0.11, 6.83, WC2_H + 0.10 + 0.12, 2.03, mats.wallInner);
      h.overheadCutMeshes.push({ obj: wcP2SpandrelR, minCutH: 2.45 }, { obj: wcP2SpandrelF, minCutH: 2.45 });

      // CỬA WC PHÒNG 2 MỞ GỌN VÀO TRONG ÁP SÁT VÁCH PHẢI TRỐNG (x = 7.285): Bản lề đặt mặt trong bên phải (x = 7.259, z = 1.975), 0% chạm Lavabo (x <= 6.65) & tiết kiệm 100% diện tích lối vào Phòng 2!
      var wcP2SwingDoor = buildAlumNVSDoorWithTrim(archT2Group, 0.65, 1.98, 0.11, 6.970, 2.03, 0, 1, true);
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA WC PHÒNG 2 T2 (cao 4,5 cm × rộng 12 cm dưới chân cửa z=2.03)
      archT2Group.add(h.createBox(0.67, 0.045, 0.12, 6.970, 0.0225, 2.03, mats.graniteBlack, true));

      // (Hệ mái tôn, khung vì kèo thép đỡ mái & hệ trần thả thạch cao 600×600 đã được tách sang mô-đun chuyên biệt roof-ceiling.js)

      // Lưu các tham chiếu tương tác cho bộ điều khiển
      ctx.refs.stairT1Group = stairGroup;
      ctx.refs.stairT2Group = stairT2Group;
      ctx.refs.stairTreadMeshes = stairTreadMeshes;
      ctx.refs.shutterMesh = shutterMesh;
      ctx.refs.shutterHeaderGroup = shutterHeaderGroup;
      ctx.refs.shutterSwitchG = shutterSwitchG;
      ctx.refs.bambooFront = bambooFront;
      ctx.refs.bambooLeft = bambooLeft;
      ctx.refs.curtainF1 = curtainF1;
      ctx.refs.f2Curts = f2Curts;
      ctx.refs.pvcPartitionGroup = pvcPartitionG;
      ctx.refs.updatePvcPartition = updatePvcPartitionGeometry;
      ctx.refs.doors = {
        frontSlideL: frontSlideL,
        frontSlideR: frontSlideR,
        frontSlideL2: frontSlideL2,
        frontSlideR2: frontSlideR2,
        sideDoorLeaf: sideDoorLeaf,
        wc1SwingDoor: wc1SwingDoor,
        wcP1SwingDoor: wcP1SwingDoor,
        wcP2SwingDoor: wcP2SwingDoor,
        leftSlideDoor: leftSlideDoor,
        rightSlideDoor: rightSlideDoor,
        kSlideRight: kSlideRight,
        f2WoodDoorL: f2WoodDoorL,
        f2WoodDoorR: f2WoodDoorR
      };
    }
  };
})(window.House3D);
