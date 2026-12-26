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
      var CEIL_T1_H = C.CEIL_T1_H || 3.00;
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

      var balconySwingDoors = [];
      var swingWindows = [];
      var awningWindows = [];
      var horizSlideWindows = [];
      var vertSlideWindows = [];
      var horizMainSlideDoors = [];
      var mainDoorTargets = [];
      var windowTargets = [];

      // Gắn mã hiệu & thông tin cao độ bệ cửa sổ đồng bộ 2D/3D (để click bất kỳ đâu trên khung/kính cửa sổ đều chọn đúng toàn bộ cửa sổ)
      function attachWindowMeta(winGroup, meta) {
        winGroup.userData.winMeta = meta;
        winGroup.userData.partName = '[' + meta.code + '] ' + meta.title + ' (' + meta.size + ' · ' + meta.sillShort + ')';
        return winGroup;
      }

      // Gắn mã hiệu & thông tin ô chờ xây dựng cho cửa đi / cửa WC đồng bộ 2D/3D
      function attachDoorMeta(doorGroup, meta) {
        doorGroup.userData.doorMeta = meta;
        doorGroup.userData.partName = '[' + meta.code + '] ' + meta.title + ' (' + meta.sizeShort + ')';
        return doorGroup;
      }

      // Gắn mã hiệu & thông tin cao độ bản sàn đồng bộ 2D/3D (kích chuột trái vào sàn hiện rõ cao độ & chênh cốt)
      function attachSlabMeta(slabObj, meta) {
        if (!slabObj || !meta) return slabObj;
        slabObj.userData.slabMeta = meta;
        slabObj.userData.partName = '[' + meta.code + '] ' + meta.title + ' (' + meta.elevShort + ')';
        return slabObj;
      }

      // Hàm dựng 1 tấm cửa trượt nhôm trắng pano sọc đứng dưới + ô kính ngang nhỏ giữa 2 đố + kính trên (đúng mẫu ảnh chụp chủ nhà cung cấp: 2.206 × 645 mm)
      function buildExistingHallSlidingDoorLeaf(wLeaf, hLeaf, handleSide) {
        var sg = new THREE.Group();
        var stW = 0.050;
        var dp = 0.030;
        // Đố đứng trái, phải + đố đỉnh + đố đáy
        sg.add(h.createBox(stW, hLeaf, dp, -wLeaf / 2 + stW / 2, hLeaf / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hLeaf, dp, wLeaf / 2 - stW / 2, hLeaf / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wLeaf - stW * 2, 0.052, dp, 0, hLeaf - 0.026, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wLeaf - stW * 2, 0.058, dp, 0, 0.029, 0, mats.kDoorWhite, true));
        // 2 thanh đố ngang giữa tạo ô kính hẹp đặc trưng (y = 0,820 m & y = 0,990 m)
        var innerW = wLeaf - stW * 2;
        sg.add(h.createBox(innerW, 0.042, dp, 0, 0.820, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(innerW, 0.042, dp, 0, 0.990, 0, mats.kDoorWhite, true));
        // Pano nhôm sọc đứng bên dưới (y = 0,058 -> 0,799 m)
        var panoH = 0.799 - 0.058;
        var panoCy = (0.799 + 0.058) / 2;
        sg.add(h.createBox(innerW, panoH, 0.018, 0, panoCy, 0, mats.kDoorWhite, true));
        for (var ps = -3; ps <= 3; ps++) {
          if (ps !== 0) {
            sg.add(h.createBox(0.008, panoH - 0.01, 0.022, ps * (innerW / 8), panoCy, 0, mats.aluminum, false));
          }
        }
        // Ô kính ngang nhỏ ở giữa (y = 0,841 -> 0,969 m) & ô kính lớn phía trên (y = 1,011 -> hLeaf - 0,052)
        sg.add(h.createBox(innerW, 0.128, 0.010, 0, 0.905, 0, mats.frostedGlass, false));
        var topGlassH = (hLeaf - 0.052) - 1.011;
        sg.add(h.createBox(innerW, topGlassH, 0.010, 0, 1.011 + topGlassH / 2, 0, mats.frostedGlass, false));
        // Tay nắm âm chữ nhật Inox ở đố đứng biên ngoài (cao độ 0,905 m)
        sg.add(h.createBox(0.022, 0.130, 0.036, handleSide * (wLeaf / 2 - 0.026), 0.905, 0, mats.stainless, false));
        return sg;
      }

      // Hàm dựng cánh cửa sổ nhôm kính trượt ngang hệ ray đôi (dùng chung T1 & T2)
      function buildAlumHorizSlideSash(wSash, hSash, handleSide) {
        var sg = new THREE.Group();
        var stW = 0.042;
        var dp = 0.028;
        sg.add(h.createBox(wSash, stW, dp, 0, hSash / 2 - stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash, stW, dp, 0, -hSash / 2 + stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, -wSash / 2 + stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, wSash / 2 - stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash - stW * 2, hSash - stW * 2, 0.012, 0, 0, 0, mats.glass, false));
        // Tay nắm âm kéo trượt ở đố biên + chốt khóa bán nguyệt ở đố móc giữa
        sg.add(h.createBox(0.016, 0.14, 0.036, handleSide * (wSash / 2 - stW / 2), -0.04, 0, mats.stainless, false));
        sg.add(h.createBox(0.014, 0.055, 0.034, -handleSide * (wSash / 2 - stW / 2), -0.02, 0, mats.stainless, false));
        return sg;
      }

      // Hàm dựng cánh cửa sổ nhôm kính TRƯỢT DỌC (single-hung: cánh trên cố định ray ngoài, cánh dưới đẩy trượt dọc lên trên ray trong)
      function buildAlumVertSlideSash(wSash, hSash, isLowerMovable) {
        var sg = new THREE.Group();
        var stW = 0.040;
        var dp = 0.028;
        sg.add(h.createBox(wSash, stW, dp, 0, hSash / 2 - stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash, stW, dp, 0, -hSash / 2 + stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, -wSash / 2 + stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, wSash / 2 - stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash - stW * 2, hSash - stW * 2, 0.012, 0, 0, 0, mats.glass, false));
        if (isLowerMovable) {
          // Tay nắm thanh nâng ngang ở đố đáy cánh dưới + chốt khóa bán nguyệt giữa đố ngang giao cánh
          sg.add(h.createBox(0.14, 0.014, 0.038, 0, -hSash / 2 + stW / 2, 0, mats.stainless, false));
          sg.add(h.createBox(0.055, 0.014, 0.036, 0, hSash / 2 - stW / 2, 0, mats.stainless, false));
        }
        return sg;
      }

      // Mặt nền khu đất & lưới tọa độ tham chiếu
      var groundMesh = h.createBox(28, 0.08, 18, 6.0, -0.49, 3.0, mats.ground, false);
      archSiteGroup.add(groundMesh);
      var gridHelper = new THREE.GridHelper(24, 24, 0x8294a8, 0xb5c4d4);
      gridHelper.position.set(6.0, -0.445, 3.0);
      g.rootGroup.add(gridHelper);

      // 1) Hàm dựng CỬA NHÔM NHÀ VỆ SINH "NVS" HIỆN CÓ + VIỀN BO 2,5 PHÂN (25 mm) Ở 3 CẠNH (2 BÊN & TRÊN, DƯỚI KHÔNG CÓ VIỀN BO!)
      //    Hỗ trợ hingeInside = true để đặt bản lề mặt trong tường, mở cánh gọn VÀO TRONG áp sát tường trống mà không chiếm không gian phòng bên ngoài!
      function buildAlumNVSDoorWithTrim(parent, wClear, hClear, wallThick, xCenter, zCenter, rotY, swingSign, hingeInside, doorMeta) {
        var wrap = new THREE.Group();
        wrap.position.set(xCenter, 0, zCenter);
        wrap.rotation.y = rotY || 0;
        if (doorMeta) attachDoorMeta(wrap, doorMeta);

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
        pivot._wrapGroup = wrap;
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
        // 3 cối bản lề kim loại Inox dọc trục xoay cánh gỗ (đúng thực tế ảnh chụp)
        [0.25, 1.10, 1.92].forEach(function (hy) {
          pivot.add(h.createCyl(0.009, 0.009, 0.075, 10, 0, hy, 0, mats.stainless));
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

      function buildCasementSash(wLeaf, hLeaf, hingeOnLeft, isDoor, partName) {
        var pivot = new THREE.Group();
        if (partName) pivot.userData.partName = partName;
        var sgn = hingeOnLeft ? 1 : -1;
        var cx = sgn * (wLeaf / 2);
        var stileW = isDoor ? 0.044 : 0.036;
        var depth = isDoor ? 0.038 : 0.030;
        pivot.add(h.createBox(stileW, hLeaf, depth, cx - wLeaf / 2 + stileW / 2, hLeaf / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(stileW, hLeaf, depth, cx + wLeaf / 2 - stileW / 2, hLeaf / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(wLeaf, stileW, depth, cx, hLeaf - stileW / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(wLeaf, stileW, depth, cx, stileW / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createCyl(0.008, 0.008, 0.065, 8, 0, hLeaf * 0.18, 0, mats.stainless));
        pivot.add(h.createCyl(0.008, 0.008, 0.065, 8, 0, hLeaf * 0.82, 0, mats.stainless));
        if (isDoor) {
          var railY = 0.86;
          pivot.add(h.createBox(wLeaf - stileW * 2, 0.042, depth, cx, railY, 0, mats.kDoorWhite, true));
          var lowH = Math.max(0.05, railY - 0.021 - stileW);
          pivot.add(h.createBox(wLeaf - stileW * 2, lowH, 0.014, cx, stileW + lowH / 2, 0, mats.glass, false));
          var upH = Math.max(0.05, hLeaf - stileW - (railY + 0.021));
          pivot.add(h.createBox(wLeaf - stileW * 2, upH, 0.014, cx, railY + 0.021 + upH / 2, 0, mats.glass, false));
          pivot.add(h.createBox(0.024, 0.16, 0.052, cx + sgn * (wLeaf / 2 - 0.06), 0.96, 0, mats.stainless, false));
        } else {
          pivot.add(h.createBox(wLeaf - stileW * 2, hLeaf - stileW * 2, 0.012, cx, hLeaf / 2, 0, mats.glass, false));
          pivot.add(h.createBox(0.016, 0.095, 0.026, cx + sgn * (wLeaf / 2 - 0.042), hLeaf * 0.42, -0.018, mats.stainless, false));
        }
        return pivot;
      }

      function buildAwningSash(wLeaf, hLeaf, partName) {
        var pivot = new THREE.Group();
        if (partName) pivot.userData.partName = partName;
        var stileW = 0.036;
        var depth = 0.030;
        pivot.add(h.createBox(stileW, hLeaf, depth, -wLeaf / 2 + stileW / 2, -hLeaf / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(stileW, hLeaf, depth, wLeaf / 2 - stileW / 2, -hLeaf / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(wLeaf, stileW, depth, 0, -stileW / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(wLeaf, stileW, depth, 0, -hLeaf + stileW / 2, 0, mats.kDoorWhite, true));
        pivot.add(h.createBox(wLeaf - stileW * 2, hLeaf - stileW * 2, 0.012, 0, -hLeaf / 2, 0, mats.glass, false));
        pivot.add(h.createBox(0.095, 0.016, 0.026, 0, -hLeaf + 0.042, -0.018, mats.stainless, false));
        return pivot;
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
      var f1BaseSlab = h.createPolySlab(C.F1_FOOTPRINT, 0.45, -0.45, mats.concrete);
      attachSlabMeta(f1BaseSlab, {
        code: 'NEN-T1',
        title: 'Khối tôn nền & Bê tông lót sàn Tầng 1',
        elev: 'Đỉnh nền: ±0,000 m · Chân bó nền / Mặt ngõ: -0,450 m (Tôn cao 45 cm)',
        elevShort: 'Cốt nền: -0,450 → ±0,000 m',
        stepNote: 'Cao hơn mặt đường/ngõ chuẩn 450 mm chống ngập nước mưa',
        thickness: 'Tôn nền cát đầm chặt + Bê tông lót nền M200 dày 100 mm (tổng 450 mm)',
        zone: 'Toàn bộ diện tích đất Tầng 1 (~43,7 m²)',
        rebar: 'Đầm chặt K95 + Lưới thép cấu tạo Ø6a200 chống nứt nền',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 (T1-04)'
      });
      archT1Group.add(f1BaseSlab);

      var f1FinishFloor = h.createPolySlab(C.F1_FOOTPRINT, 0.015, 0.0, mats.floorTile);
      attachSlabMeta(f1FinishFloor, {
        code: 'SAN-T1',
        title: 'Sàn hoàn thiện Tầng 1 (Kinh doanh / Phòng khách – Bếp)',
        elev: 'Cốt chuẩn: ±0,000 m (Mặt gạch +0,015 m · Cao hơn mặt ngõ +0,450 m)',
        elevShort: 'Cốt chuẩn: ±0,000 m (+45 cm so ngõ)',
        stepNote: 'Cao hơn nền ngõ 45 cm · Ngưỡng cửa WC T1 có gờ đá chắn nước +4,5 cm',
        thickness: 'Gạch Porcelain 600×600 mm + Vữa cán nền trên bản BT lót M200',
        zone: 'Phòng khách, Khu để xe, Hành lang thang & Khu Bếp – Ăn T1',
        rebar: 'Hoạt tải sàn kinh doanh q_k = 3,0 kN/m² (TCVN 2737:2023 Bảng 4)',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 (T1-04)'
      });
      archT1Group.add(f1FinishFloor);

      // Tường bao Tầng 1 đồng bộ tường 110 mm (0,11 m) bám mép ngoài đất để tối ưu diện tích lọt lòng
      h.addWallBox(archT1Group, 12.00, F1_H, 0.11, 6.00, F1_H / 2, 0.055, mats.wallOuter);
      h.addWallBox(archT1Group, 0.11, F1_H, 4.31, 0.055, F1_H / 2, 2.155, mats.wallOuter);
      h.addWallBox(archT1Group, 0.11, F1_H, 0.32, 11.945, F1_H / 2, 0.16, mats.wallOuter);

      // Mặt ngõ 8m Trục A (tường 110 mm, mép ngoài z = 4.31, tâm z = 4.255): Cửa sổ bếp KÉO NGANG 2 CÁNH KÍNH PHẢN QUANG 1 CHIỀU + SONG SẮT AN TOÀN
      // Kích thước chuẩn 1.000 × 500 mm (1,00 × 0,50 m), đồng tâm Chậu rửa x=1,36 (0,86..1,86), bệ 0,92m -> đỉnh 1,42m
      h.addWallBox(archT1Group, 0.75, F1_H, 0.11, 0.485, F1_H / 2, 4.255, mats.wallOuter);
      h.addWallBox(archT1Group, 1.00, 0.92, 0.11, 1.36, 0.46, 4.255, mats.wallOuter);
      h.addWallBox(archT1Group, 1.00, F1_H - 1.42, 0.11, 1.36, (F1_H + 1.42) / 2, 4.255, mats.wallOuter);
      // 1) Cụm Cửa sổ Bếp T1 [CS1-T1]: khung bao + 2 cánh trượt ngang + chấn song trắng gom 1 Group để click/highlight trọn bộ
      var winKitchenGroup = new THREE.Group();
      attachWindowMeta(winKitchenGroup, {
        code: 'CS1-T1',
        title: 'Cửa sổ Bếp Tầng 1',
        floor: 'Tầng 1 (Cốt sàn ±0,00 m / +0,45 m so với ngõ)',
        openType: 'Cửa sổ trượt ngang 2 cánh (Kính phản quang 1 chiều + Song sắt)',
        size: 'Rộng 1.000 × Cao 500 mm (1,00 × 0,50 m)',
        sill: '0,92 m (920 mm) tính từ mặt sàn Tầng 1 · Đỉnh cửa +1,42 m (Cách mặt đất ngõ 1,37 m)',
        sillShort: 'Đáy cách sàn T1: 0,92 m',
        pos: 'Mặt ngõ 8m Trục A — Trên chậu rửa bếp (x = 0,86 → 1,86 m)',
        sheet2d: 'KT-KC-01 (Tờ 01) · Mặt cắt MC-01 (Tờ 04)'
      });
      winKitchenGroup.add(h.createBox(1.02, 0.04, 0.08, 1.36, 1.40, 4.23, mats.kDoorWhite, true));
      winKitchenGroup.add(h.createBox(1.02, 0.04, 0.08, 1.36, 0.94, 4.23, mats.kDoorWhite, true));
      winKitchenGroup.add(h.createBox(0.04, 0.50, 0.08, 0.88, 1.17, 4.23, mats.kDoorWhite, true));
      winKitchenGroup.add(h.createBox(0.04, 0.50, 0.08, 1.84, 1.17, 4.23, mats.kDoorWhite, true));
      // 2) Cánh kính phản quang 1 chiều kéo ngang (2 cánh 0,50 × 0,43 m trượt trên 2 ray song song)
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
      winKitchenGroup.add(kSlideLeft);
      var kSlideRight = buildKitchenSlideSash(0.50, 0.43, 1);
      kSlideRight.position.set(1.59, 1.17, 4.245); // Cánh phải kéo trượt ngang trên ray ngoài
      winKitchenGroup.add(kSlideRight);
      // 3) Khung chấn song cửa sổ bếp SƠN TĨNH ĐIỆN MÀU TRẮNG THANH MẢNH NHỎ GỌN (11×11 mm, đồng bộ khung cửa trắng rất thanh thoát!)
      winKitchenGroup.add(h.createBox(0.96, 0.012, 0.012, 1.36, 1.385, 4.205, mats.kDoorWhite, false));
      winKitchenGroup.add(h.createBox(0.96, 0.012, 0.012, 1.36, 0.955, 4.205, mats.kDoorWhite, false));
      winKitchenGroup.add(h.createBox(0.96, 0.010, 0.010, 1.36, 1.17, 4.205, mats.kDoorWhite, false)); // Thanh ngang mảnh màu trắng
      for (var kb = 0; kb < 8; kb++) {
        winKitchenGroup.add(h.createBox(0.010, 0.43, 0.010, 0.94 + kb * 0.12, 1.17, 4.205, mats.kDoorWhite, false)); // 8 Chấn song trắng thanh mảnh @120mm
      }
      archT1Group.add(winKitchenGroup);
      windowTargets.push(winKitchenGroup);
      h.addWallBox(archT1Group, 1.34, F1_H, 0.11, 2.53, F1_H / 2, 4.255, mats.wallOuter);

      // Cửa ngách bếp 0,80 × 2,20 m (x = 3.20..4.00) bản lề tại x = 4.00
      h.addWallBox(archT1Group, 0.80, F1_H - 2.20, 0.11, 3.60, (F1_H + 2.20) / 2, 4.255, mats.wallOuter);
      archT1Group.add(h.createBox(0.84, 0.05, 0.06, 3.60, 2.22, 4.28, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.04, 2.22, 0.06, 3.20, 1.11, 4.28, mats.kDoorWhite, false));
      archT1Group.add(h.createBox(0.04, 2.22, 0.06, 4.00, 1.11, 4.28, mats.kDoorWhite, false));
      var sideDoorLeaf = buildWhiteAlumSwingOutDoor(0.80, 2.20);
      sideDoorLeaf.userData.partName = 'Cửa ngách Bếp T1 mở ra ngõ 8m (0,80×2,20 m · Nhấp đúp để Đóng/Mở)';
      sideDoorLeaf.position.set(4.00, 0, 4.30);
      archT1Group.add(sideDoorLeaf);

      // Bậc thềm đá Granite ngoài Cửa ngách Bếp T1 (gọn sát tường mặt ngõ 8m, dưới đèn thanh Đ-CH-07)
      var sideStepG = new THREE.Group();
      sideStepG.userData.partName = 'Bậc thềm đá Granite Cửa ngách Bếp T1 ngoài mặt ngõ 8m (840×280 mm)';
      sideStepG.position.set(3.60, 0, 4.45);
      sideStepG.add(h.createBox(0.84, 0.21, 0.28, 0, -0.345, 0, mats.stairRiser, true));
      sideStepG.add(h.createBox(0.86, 0.032, 0.30, 0, -0.224, 0.005, mats.graniteBlack, true));
      archT1Group.add(sideStepG);

      // Chậu cây cảnh chữ nhật đen mờ cạnh trái Cửa ngách (né phễu mưa x=2,76 & bậc cửa x=3,18)
      var sidePotG = new THREE.Group();
      sidePotG.userData.partName = 'Chậu cây cảnh chữ nhật đen mờ cạnh trái Cửa ngách Bếp T1 (320×240×300 mm · Kèm đèn rọi gốc Đ-CH-08)';
      sidePotG.position.set(3.03, -0.45, 4.45);
      sidePotG.add(h.createBox(0.32, 0.28, 0.24, 0, 0.14, 0, mats.screenDark, true));
      sidePotG.add(h.createBox(0.34, 0.025, 0.26, 0, 0.285, 0, mats.screenDark, true));
      sidePotG.add(h.createBox(0.28, 0.020, 0.20, 0, 0.282, 0, mats.richSoil, false));
      // Bụi cây xanh dáng thấp – trung bình hài hòa dưới đèn tường Up-Down Đ-CH-07
      [
        [0.00, 0.42, 0.00, 0.11, 1.35, mats.leaf],
        [-0.08, 0.38, -0.02, 0.085, 1.15, mats.leafDeep],
        [0.08, 0.36, 0.02, 0.08, 1.05, mats.leafFresh],
        [0.02, 0.56, -0.01, 0.095, 1.25, mats.leafFresh],
        [-0.04, 0.68, 0.00, 0.075, 1.10, mats.leaf]
      ].forEach(function (lf) {
        var crown = new THREE.Mesh(new THREE.DodecahedronGeometry(lf[3], 1), lf[5]);
        crown.scale.set(0.95, lf[4], 0.85);
        crown.position.set(lf[0], lf[1], lf[2]);
        sidePotG.add(crown);
      });
      landscapeT1Group.add(sidePotG);

      // Cửa sổ Phòng khách mặt ngõ 8m: CỬA SỔ NHÔM KÍNH TRƯỢT NGANG 2 CÁNH HỆ RAY ĐÔI -> 1,80 × 1,30 m (1.800 × 1.300 mm, không vướng ngõ 8m)
      // Khoang giữa Cột 2-A (4.34) và Cột 3-A (7.07): tường trái (4.00..4.80 = 0,80m), cửa sổ trượt 2 cánh (4.80..6.60 = 1,80m, tâm 5.70), tường phải (6.60..7.99 = 1,39m)
      h.addWallBox(archT1Group, 0.80, F1_H, 0.11, 4.40, F1_H / 2, 4.255, mats.wallOuter);
      h.addWallBox(archT1Group, 1.80, 0.90, 0.11, 5.70, 0.45, 4.255, mats.wallOuter);
      h.addWallBox(archT1Group, 1.80, F1_H - 2.20, 0.11, 5.70, (F1_H + 2.20) / 2, 4.255, mats.wallOuter);
      // Cụm Cửa sổ Phòng khách T1 [CS2-T1]: khung bao ray đôi + 2 cánh trượt + chấn song gom 1 Group để click/highlight trọn bộ
      var winLivingGroup = new THREE.Group();
      attachWindowMeta(winLivingGroup, {
        code: 'CS2-T1',
        title: 'Cửa sổ Phòng khách Tầng 1',
        floor: 'Tầng 1 (Cốt sàn ±0,00 m / +0,45 m so với ngõ)',
        openType: 'Cửa sổ trượt ngang 2 cánh hệ ray đôi (+ Chấn song bảo vệ)',
        size: 'Rộng 1.800 × Cao 1.300 mm (1,80 × 1,30 m)',
        sill: '0,90 m (900 mm) tính từ mặt sàn Tầng 1 · Đỉnh cửa +2,20 m (Cách mặt đất ngõ 1,35 m)',
        sillShort: 'Đáy cách sàn T1: 0,90 m',
        pos: 'Mặt ngõ 8m Trục A — Khoang Phòng khách (x = 4,80 → 6,60 m)',
        sheet2d: 'KT-KC-01 (Tờ 01) · Mặt cắt MC-01 (Tờ 04)'
      });
      // Khung bao nhôm hệ ray đôi cửa sổ lùa 2 cánh (1,80 × 1,30 m · gọn 100% trong chiều dày tường 110 mm)
      winLivingGroup.add(h.createBox(1.82, 0.045, 0.086, 5.70, 2.178, 4.262, mats.kDoorWhite, true));
      winLivingGroup.add(h.createBox(1.82, 0.045, 0.086, 5.70, 0.922, 4.262, mats.kDoorWhite, true));
      winLivingGroup.add(h.createBox(0.045, 1.30, 0.086, 4.822, 1.55, 4.262, mats.kDoorWhite, true));
      winLivingGroup.add(h.createBox(0.045, 1.30, 0.086, 6.578, 1.55, 4.262, mats.kDoorWhite, true));
      // 2 Gờ ray trượt Inox song song dưới đáy khung bao (ray trong z=4.244 · ray ngoài z=4.280)
      winLivingGroup.add(h.createBox(1.72, 0.007, 0.007, 5.70, 0.946, 4.244, mats.stainless, false));
      winLivingGroup.add(h.createBox(1.72, 0.007, 0.007, 5.70, 0.946, 4.280, mats.stainless, false));

      function buildLivingSlideSash(wSash, hSash, handleSide, partName) {
        var sg = new THREE.Group();
        if (partName) sg.userData.partName = partName;
        var stW = 0.044;
        var dp = 0.030;
        sg.add(h.createBox(wSash, stW, dp, 0, hSash / 2 - stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash, stW, dp, 0, -hSash / 2 + stW / 2, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, -wSash / 2 + stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(stW, hSash - stW * 2, dp, wSash / 2 - stW / 2, 0, 0, mats.kDoorWhite, true));
        sg.add(h.createBox(wSash - stW * 2, hSash - stW * 2, 0.012, 0, 0, 0, mats.glass, false));
        // Tay nắm âm kéo trượt ở đố biên + chốt khóa bán nguyệt ở đố móc giữa
        sg.add(h.createBox(0.016, 0.15, 0.038, handleSide * (wSash / 2 - stW / 2), -0.05, 0, mats.stainless, false));
        sg.add(h.createBox(0.014, 0.055, 0.036, -handleSide * (wSash / 2 - stW / 2), -0.02, 0, mats.stainless, false));
        return sg;
      }

      var winLivingSlideL = buildLivingSlideSash(0.88, 1.212, -1, null);
      winLivingSlideL.position.set(5.282, 1.55, 4.244); // Cánh trái trên ray trong
      winLivingGroup.add(winLivingSlideL);

      var winLivingSlideR = buildLivingSlideSash(0.88, 1.212, 1, null);
      winLivingSlideR.position.set(6.118, 1.55, 4.280); // Cánh phải kéo trượt trên ray ngoài
      winLivingGroup.add(winLivingSlideR);

      for (var sb = 0; sb < 14; sb++) {
        winLivingGroup.add(h.createBox(0.014, 1.24, 0.014, 4.89 + sb * 0.125, 1.55, 4.212, mats.kDoorWhite, false));
      }
      archT1Group.add(winLivingGroup);
      windowTargets.push(winLivingGroup);
      var curtainF1 = buildFoldingPullBlind(1.80, 1.28);
      curtainF1.position.set(5.70, 1.55, 4.16);
      archT1Group.add(curtainF1);
      h.addWallBox(archT1Group, 1.39, F1_H, 0.11, 7.295, F1_H / 2, 4.255, mats.wallOuter);

      // Mặt tiền vát 45° T1: Bậc Tam cấp, Dốc xe máy 30 cm & 2 Bệ cây đặt hoàn toàn NGOÀI ranh giới đất (lz > 0.00, gọn dưới ban công T2 đua 0,90 m), Cửa cuốn hạ sát sàn T1 & Cửa kính cường lực 2 vách 900 + 2 trượt 900 + trán 450
      var f1FrontGroup = new THREE.Group();
      f1FrontGroup.position.set(9.995, 0, 2.305);
      f1FrontGroup.rotation.y = Math.PI / 4;
      archT1Group.add(f1FrontGroup);

      h.addWallBox(f1FrontGroup, 1.04, F1_H, 0.11, -2.32, F1_H / 2, -0.055, mats.wallOuter);
      h.addWallBox(f1FrontGroup, 1.04, F1_H, 0.11, 2.32, F1_H / 2, -0.055, mats.wallOuter);
      h.addWallBox(f1FrontGroup, 3.60, F1_H - 3.00, 0.11, 0, (F1_H + 3.00) / 2, -0.055, mats.wallOuter);
      h.addWallBox(f1FrontGroup, 3.60, 0.35, 0.060, 0, 2.825, -0.080, mats.wallOuter);

      // A) 2 BỆ ĐÁ GRANITE 49×56 CM & CẶP CÂY CẢNH DÁNG CAO CÂN ĐỐI (CAO 1,72 M) ĐẶT NGOÀI RANH GIỚI ĐẤT BẰNG MÉP BẬC TAM CẤP (lx = ±1.555, lz = +0.28):
      var f1FrontLandscapeGroup = new THREE.Group();
      f1FrontLandscapeGroup.position.set(9.995, 0, 2.305);
      f1FrontLandscapeGroup.rotation.y = Math.PI / 4;
      landscapeT1Group.add(f1FrontLandscapeGroup);

      [-1.555, 1.555].forEach(function (px, sideIdx) {
        // Bệ đá xây cố định thuộc Kiến trúc, còn Chậu sứ & Cây cảnh dáng cao 1,72m tách vào lớp Cảnh quan (landscapeT1Group)!
        var basePed = new THREE.Group();
        basePed.userData.partName = 'Bệ đá Granite 49×56 cm ngoài ranh giới đất bằng mép bậc tam cấp';
        basePed.position.set(px, 0, 0.28);
        basePed.add(h.createBox(0.49, 0.41, 0.56, 0, -0.245, 0, mats.stairRiser, true));
        basePed.add(h.createBox(0.51, 0.032, 0.58, 0, -0.024, 0.005, mats.graniteBlack, true));
        f1FrontGroup.add(basePed);

        var pedG = new THREE.Group();
        pedG.userData.partName = 'Chậu cây cảnh phong thủy dáng cao 1,72 m ngoài ranh giới đất hai bên bậc tam cấp cửa chính (Thuộc lớp Cảnh quan)';
        pedG.position.set(px, 0, 0.28);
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

      // B) KHOANG LỐI VÀO ĐỐI XỨNG: BẬC 3 KÉO SÁT CỬA CUỐN + 2 BẬC NGOÀI (2×280 = 560 mm) + RAM DỐC DẮT XE MÁY 40 CM × DÀI 84 CM (DÀI THÊM 1 BẬC 280 MM):
      // B1) Bậc 3 (cốt ±0,00 m) kéo sát vào ngưỡng cửa cuốn tại chỉ giới đất (lz = -0.11..+0.005 m)
      var threshTop = h.createBox(3.56, 0.016, 0.118, 0, 0.008, -0.051, mats.graniteBlack, true);
      threshTop.userData.partName = 'Bậc 3 (Bậc trên cùng cốt ±0,00 m) kéo sát ngưỡng cửa cuốn tại chỉ giới đất';
      f1FrontGroup.add(threshTop);

      // 2 Vế bậc ngoài ranh giới đất đối xứng trái – phải (mỗi bên rộng 1,11 m tại lx = -1.31..-0.20 và lx = +0.20..+1.31; 2 bậc × 280 = 560 mm)
      var stSideW = 1.11;
      [-0.755, 0.755].forEach(function (stCxSide) {
        // - Bậc 2 (lz = 0.00 -> +0.28 m, cao -0.45 -> -0.15 m)
        f1FrontGroup.add(h.createBox(stSideW, 0.27, 0.28, stCxSide, -0.315, 0.14, mats.stairRiser, true));
        f1FrontGroup.add(h.createBox(stSideW + 0.012, 0.032, 0.29, stCxSide, -0.164, 0.145, mats.graniteBlack, true));
        // - Bậc 1 (lz = +0.28 -> +0.56 m, cao -0.45 -> -0.30 m)
        f1FrontGroup.add(h.createBox(stSideW, 0.12, 0.28, stCxSide, -0.39, 0.42, mats.stairRiser, true));
        f1FrontGroup.add(h.createBox(stSideW + 0.012, 0.032, 0.29, stCxSide, -0.314, 0.425, mats.graniteBlack, true));
      });

      // B2) RAM DỐC DẮT XE MÁY RỘNG 40 CM × DÀI 84 CM (DÀI THÊM ĐÚNG 1 BẬC 280 MM · lz = 0,00 -> +0,84 m) NỐI THẲNG BẬC 3 SÁT CỬA CUỐN:
      var rampG = new THREE.Group();
      rampG.userData.partName = 'Ram dốc dắt xe máy 40 cm × dài 84 cm (Dài thêm đúng 1 bậc 28 cm · Thẳng mũi bậc · Gọn dưới ban công T2 đua 90 cm)';
      var rampW = 0.40, rampCx = 0.00;
      var rampZStart = 0.84, rampZEnd = 0.00; // 3 × 280 = 840 mm: dài hơn 2 bậc ngoài đúng 1 bậc 280 mm, gọn dưới ban công T2 đua 90 cm!
      var rampYBot = -0.45, rampYTop = 0.00;
      var rampSpanZ = Math.abs(rampZEnd - rampZStart); // 0.61 m
      var rampRise = rampYTop - rampYBot; // 0.45 m
      var rampPlateVertT = 0.020; // Chiều dày mặt đá Granite theo phương đứng (20 mm) ăn xuống dưới mặt dốc -> không nhô cao hơn sàn T1
      var rampShape = new THREE.Shape();
      rampShape.moveTo(rampZStart, rampYBot);
      rampShape.lineTo(rampZEnd, rampYTop - rampPlateVertT);
      rampShape.lineTo(rampZEnd, rampYBot);
      rampShape.closePath();
      var rampGeo = new THREE.ExtrudeGeometry(rampShape, { depth: rampW, bevelEnabled: false });
      var rampConcrete = new THREE.Mesh(rampGeo, mats.treadGray);
      rampConcrete.rotation.y = -Math.PI / 2;
      rampConcrete.position.x = rampCx + rampW / 2;
      h.addEdges(rampConcrete, 20);
      rampG.add(rampConcrete);

      // Mặt đá Granite nhám bằng phẳng tuyệt đối với cốt sàn T1 (y = 0,00 m) tại đỉnh bậc 3 và kết thúc gọn ở lz = +0,86 m tại chân dốc
      var rampBotInnerZ = rampZStart - rampPlateVertT * (rampSpanZ / rampRise);
      var rampPlateShape = new THREE.Shape();
      rampPlateShape.moveTo(rampZStart, rampYBot);
      rampPlateShape.lineTo(rampZEnd, rampYTop);
      rampPlateShape.lineTo(rampZEnd, rampYTop - rampPlateVertT);
      rampPlateShape.lineTo(rampBotInnerZ, rampYBot);
      rampPlateShape.closePath();
      var rampPlateGeo = new THREE.ExtrudeGeometry(rampPlateShape, { depth: rampW, bevelEnabled: false });
      var rampPlate = new THREE.Mesh(rampPlateGeo, mats.graniteBlack);
      rampPlate.rotation.y = -Math.PI / 2;
      rampPlate.position.x = rampCx + rampW / 2;
      h.addEdges(rampPlate, 20);
      rampG.add(rampPlate);

      // 2 nẹp Inox bo cạnh mảnh (6 mm) & 7 gân ngang chống trượt (5 mm) nằm gọn trong thân dốc
      var rampLen = Math.hypot(rampSpanZ, rampRise);
      var rampAngle = Math.atan2(rampRise, rampSpanZ);
      var curbT0 = 0.05, curbT1 = 0.92;
      var curbLen = rampLen * (curbT1 - curbT0);
      var curbTMid = (curbT0 + curbT1) * 0.5;
      var curbZ = rampZStart + (rampZEnd - rampZStart) * curbTMid + 0.003 * Math.sin(rampAngle);
      var curbY = rampYBot + rampRise * curbTMid + 0.003 * Math.cos(rampAngle);
      [-rampW * 0.5 + 0.010, rampW * 0.5 - 0.010].forEach(function (sideDx) {
        var curb = h.createBox(0.014, 0.006, curbLen, rampCx + sideDx, curbY, curbZ, mats.stainless, false);
        curb.rotation.x = rampAngle;
        rampG.add(curb);
      });
      for (var rg = 1; rg <= 8; rg++) {
        var tR = rg / 9;
        var gz = rampZStart + (rampZEnd - rampZStart) * tR + 0.0025 * Math.sin(rampAngle);
        var gy = rampYBot + rampRise * tR + 0.0025 * Math.cos(rampAngle);
        var rib = h.createBox(rampW - 0.04, 0.005, 0.014, rampCx, gy, gz, mats.stainless, false);
        rib.rotation.x = rampAngle;
        rampG.add(rib);
      }
      f1FrontGroup.add(rampG);

      // Vạch chỉ giới đất màu đỏ cam mảnh trên mặt sàn ngay ranh giới đất (lz = 0.00)
      var landBoundLine = h.createBox(3.64, 0.008, 0.025, 0, 0.019, 0.00, mats.braceRod, false);
      landBoundLine.userData.partName = 'Vạch chỉ giới ranh giới đất mặt tiền vát 45° (lz = 0,00 m · Bậc 3 sát cửa cuốn, 2 bậc ngoài & ram dốc 84 cm nằm ngoài ranh giới đất)';
      f1FrontGroup.add(landBoundLine);

      // HỆ CỬA CUỐN TỰ ĐỘNG KHE THOÁNG CỬA CHÍNH (Rộng 3,60 m × Lô cuốn & Mô-tơ lắp phía ngoài dưới gầm ban công T2 · UPS & nút bấm trong nhà):
      var shutterHeaderGroup = new THREE.Group();
      shutterHeaderGroup.userData.partName = 'Hộp kỹ thuật Alu Lô cuốn & Mô-tơ Cửa cuốn lắp phía ngoài dưới gầm ban công T2 (UPS đặt trong nhà · Hạ kín sát cốt sàn T1 ±0,00 m)';
      shutterHeaderGroup.add(h.createBox(3.88, 0.336, 0.33, 0, 2.830, 0.120, mats.cabinetWhite, true));
      shutterHeaderGroup.add(h.createBox(3.84, 0.28, 0.012, 0, 2.830, 0.286, mats.purlinGalv, true));
      var shutterRoll = h.createCyl(0.125, 0.125, 3.56, 16, 0, 2.830, 0.098, mats.shutterGray);
      shutterRoll.rotation.z = Math.PI / 2;
      shutterHeaderGroup.add(shutterRoll);
      var shutterMotor = h.createCyl(0.082, 0.082, 0.28, 12, 1.76, 2.830, 0.120, mats.trussSteel);
      shutterMotor.rotation.z = Math.PI / 2;
      shutterHeaderGroup.add(shutterMotor);
      shutterHeaderGroup.add(h.createBox(0.32, 0.24, 0.13, 1.96, 2.42, -0.175, mats.elecPanelMat, true)); // Bộ lưu điện UPS ốp gọn mặt trong tường phải
      shutterHeaderGroup.add(h.createSegmentTube(new THREE.Vector3(1.96, 2.54, -0.16), new THREE.Vector3(1.96, 2.83, -0.16), 0.009, mats.elecConduitOrange));
      shutterHeaderGroup.add(h.createSegmentTube(new THREE.Vector3(1.96, 2.83, -0.16), new THREE.Vector3(1.86, 2.83, 0.12), 0.009, mats.elecConduitOrange));
      f1FrontGroup.add(shutterHeaderGroup);
      h.overheadCutMeshes.push({ obj: shutterHeaderGroup, minCutH: 2.45 });

      // HỘP NÚT BẤM ĐIỀU KHIỂN CỬA CUỐN ÂM TƯỜNG (LÊN ▲ · DỪNG ■ · XUỐNG ▼) + DÂY XÍCH KÉO TAY DỰ PHÒNG GẮN NGAY MẶT TRONG TƯỜNG PHẢI (DƯỚI UPS, CAO 1,25 M VỪA TẦM TAY):
      var shutterSwitchG = new THREE.Group();
      shutterSwitchG.userData.partName = 'Hộp nút bấm điều khiển Cửa cuốn âm tường (LÊN ▲ · DỪNG ■ · XUỐNG ▼ · Cao 1,25m ngay cạnh cửa chính · Nhấp đúp chuột để Kéo/Hạ cửa cuốn!)';
      shutterSwitchG.position.set(1.96, 1.25, -0.115);
      shutterSwitchG.add(h.createBox(0.095, 0.155, 0.028, 0, 0, -0.012, mats.cabinetWhite, true));
      shutterSwitchG.add(h.createBox(0.075, 0.132, 0.010, 0, 0, -0.028, mats.elecPanelMat, true));
      // 3 Nút bấm nổi rõ trực quan: LÊN ▲ (0% kéo hết) · DỪNG/HÉ ■ (24%) · XUỐNG ▼ (100% hạ kín)
      var btnSwUp = h.createBox(0.036, 0.026, 0.012, 0, 0.038, -0.034, mats.pipeWasteGreen, true);
      btnSwUp.userData.shutterTargetRatio = 0.0;
      btnSwUp.userData.partName = 'Nút LÊN ▲ Cửa cuốn — Nhấp đúp chuột để Kéo cửa cuốn lên hết cỡ (0%)';
      var btnSwStop = h.createBox(0.036, 0.026, 0.012, 0, 0.000, -0.034, mats.pipeSoilRed, true);
      btnSwStop.userData.shutterTargetRatio = 0.24;
      btnSwStop.userData.partName = 'Nút DỪNG / HÉ ■ Cửa cuốn — Nhấp đúp chuột để Đưa về mức hé 24%';
      var btnSwDown = h.createBox(0.036, 0.026, 0.012, 0, -0.038, -0.034, mats.pipeSupplyBlue, true);
      btnSwDown.userData.shutterTargetRatio = 1.0;
      btnSwDown.userData.partName = 'Nút XUỐNG ▼ Cửa cuốn — Nhấp đúp chuột để Hạ kín cửa cuốn (100%)';
      shutterSwitchG.add(btnSwUp, btnSwStop, btnSwDown);
      f1FrontGroup.add(shutterSwitchG);
      // Ống gen điện nối thẳng từ Hộp nút bấm (y=1,25m) lên Bộ lưu điện UPS (y=2,42m) & Mô-tơ cửa cuốn ngoài
      f1FrontGroup.add(h.createSegmentTube(new THREE.Vector3(1.96, 1.33, -0.125), new THREE.Vector3(1.96, 2.30, -0.165), 0.009, mats.elecConduitOrange));

      // 2) 2 Thanh Ray dẫn hướng nhôm U80×60 chạy suốt từ mặt sàn T1 (y = 0.00 m) lên lanh-tô (y = +2.67 m) tại lz = -0.027 m (mép ngoài phẳng tường)
      f1FrontGroup.add(h.createBox(0.068, 2.67, 0.064, -1.765, 1.335, -0.027, mats.shutterRail, true));
      f1FrontGroup.add(h.createBox(0.068, 2.67, 0.064, 1.765, 1.335, -0.027, mats.shutterRail, true));

      // 3) Thân mành nan cửa cuốn hợp kim nhôm trượt tại lz = -0.027 m, hạ kín 100% từ y = +2.66 m xuống khít bậc 3 granite y = +0.016 m (SHUTTER_FULL_H = 2.644 m)!
      var shutterCurtain = new THREE.Group();
      var SHUTTER_FULL_H = 2.644;
      var mainSlatSheet = h.createBox(3.50, SHUTTER_FULL_H, 0.028, 0, -SHUTTER_FULL_H / 2, 0, mats.shutterGray, true);
      shutterCurtain.add(mainSlatSheet);
      var slatStep = SHUTTER_FULL_H / 30;
      for (var sl = 0; sl < 30; sl++) {
        var sy = -sl * slatStep - slatStep * 0.5;
        shutterCurtain.add(h.createBox(3.51, slatStep * 0.44, 0.042, 0, sy, 0, (sl % 2 === 0) ? mats.shutterGray : mats.purlinGalv, false));
      }
      var shutterBottomBar = h.createBox(3.52, 0.065, 0.056, 0, -SHUTTER_FULL_H, 0, mats.shutterRail, true);
      var shutterMesh = new THREE.Group();
      shutterMesh.userData.partName = 'Cửa cuốn tự động mặt tiền 3,60 m (Lô cuốn lắp phía ngoài dưới gầm ban công T2 · Hạ kín sát cốt sàn T1 ±0,00 m · Nhấp đúp để Hạ/Kéo)';
      shutterMesh.position.set(0, 2.66, -0.027);
      shutterMesh.add(shutterCurtain, shutterBottomBar);
      shutterMesh.userData.setCloseRatio = function (ratio) {
        var v = Math.max(0.0, Math.min(1.0, ratio));
        shutterMesh.visible = v > 0.015;
        var s = Math.max(0.03, v);
        shutterCurtain.scale.y = s;
        shutterBottomBar.position.y = -SHUTTER_FULL_H * s + 0.0325;
      };
      shutterMesh.userData.setCloseRatio(0.24);
      f1FrontGroup.add(shutterMesh);

      // Hệ cửa kính cường lực 10mm (3.600 × 2.650 mm = 900 + 900 + 900 + 900): 2 vách biên cố định 900×2.200 mm + 2 cánh trượt giữa 900×2.200 mm (bản kính 920 mm chồng mép 20 mm) + vách kính trán cố định trên cao 450 mm (+2,20 → +2,65 m)
      var frontGlassDoorGroup = new THREE.Group();
      attachDoorMeta(frontGlassDoorGroup, {
        code: 'CĐ1-T1',
        title: 'Cửa chính Kính cường lực 10mm trượt 2 cánh + 2 vách biên 900mm & vách trán trên Tầng 1',
        openType: '2 Vách biên cố định (900×2.200mm) + 2 Cánh trượt giữa mở tách 2 bên (900×2.200mm) + Vách kính trán cố định trên (Cao 450mm)',
        size: 'Rộng 3.600 (900+900+900+900) × Cao 2.650 mm (Cửa 2.200 + Trán 450 · 9,54 m² · Đặt sát sau cửa cuốn d_in = 150 mm)',
        sizeShort: '3.600×2.650 mm (2 vách 900 + 2 trượt 900 + trán 450)',
        pos: 'Mặt tiền vát 45° Tầng 1 — Sát phía trong cửa cuốn tự động',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 (T1-04) · Mục 4.3 Dự toán'
      });
      f1FrontGroup.add(frontGlassDoorGroup);

      // 1) Khung bao đỉnh (+2,65 m), Đố ngang chịu lực (+2,20 m), Vách kính trán cố định (450 mm) & Thanh ray treo đơn Inox 304 Ø25
      var glassTopFrame = new THREE.Group();
      glassTopFrame.userData.partName = 'Khung bao đỉnh, Đố ngang chịu lực +2,20 m, Vách kính trán cố định 450 mm & Ray treo đơn Inox 304 Ø25 cửa chính T1';
      // Khung bao đỉnh sát lanh-tô +2,65 m
      glassTopFrame.add(h.createBox(3.60, 0.036, 0.096, 0, 2.632, -0.145, mats.kDoorWhite, true));
      // Đố ngang hộp chịu lực Inox 304 (40×80 mm) tại cốt +2,20 m
      glassTopFrame.add(h.createBox(3.56, 0.044, 0.084, 0, 2.200, -0.148, mats.stainless, true));
      // Nẹp sập U Inox đỡ đáy & đỉnh vách kính trán (+2,20 → +2,65 m)
      glassTopFrame.add(h.createBox(3.55, 0.022, 0.026, 0, 2.233, -0.128, mats.stainless, true));
      glassTopFrame.add(h.createBox(3.55, 0.022, 0.026, 0, 2.603, -0.128, mats.stainless, true));
      // 4 tấm vách kính trán cố định 900×450 mm (+2,20 → +2,65 m)
      [-1.35, -0.45, 0.45, 1.35].forEach(function (tx) {
        var transomGlass = h.createBox(0.892, 0.354, 0.012, tx, 2.418, -0.128, mats.glass, true);
        transomGlass.userData.partName = 'Vách kính trán cố định phía trên 900×450 mm (+2,20 → +2,65 m · Kính cường lực 10mm)';
        glassTopFrame.add(transomGlass);
      });
      // 3 mạch nẹp đứng mảnh Inox thẳng tắp với 4 khoang 900 mm bên dưới
      [-0.90, 0.00, 0.90].forEach(function (mx) {
        glassTopFrame.add(h.createBox(0.012, 0.392, 0.020, mx, 2.418, -0.128, mats.stainless, false));
      });
      // Thanh ray treo đơn ống tròn Inox 304 Ø25 + 8 bát đỡ ray gắn đố ngang + 2 chốt chặn cuối ray
      var railTube = h.createCyl(0.0125, 0.0125, 3.55, 12, 0, 2.162, -0.168, mats.stainless);
      railTube.rotation.z = Math.PI / 2;
      glassTopFrame.add(railTube);
      [-1.62, -1.16, -0.70, -0.24, 0.24, 0.70, 1.16, 1.62].forEach(function (bx) {
        glassTopFrame.add(h.createBox(0.024, 0.028, 0.046, bx, 2.176, -0.158, mats.stainless, false));
      });
      [-1.74, 1.74].forEach(function (sx) {
        glassTopFrame.add(h.createBox(0.024, 0.032, 0.032, sx, 2.162, -0.168, mats.stainless, false));
      });
      frontGlassDoorGroup.add(glassTopFrame);
      h.overheadCutMeshes.push({ obj: glassTopFrame, minCutH: 2.15 });

      // 2) 2 Thanh nẹp đứng khung biên Inox sát tường hai bên + 2 chốt dẫn hướng sàn Inox 304 chống rung cánh trượt
      frontGlassDoorGroup.add(h.createBox(0.024, 2.61, 0.088, -1.788, 1.320, -0.145, mats.stainless, true));
      frontGlassDoorGroup.add(h.createBox(0.024, 2.61, 0.088, 1.788, 1.320, -0.145, mats.stainless, true));
      [-0.92, 0.92].forEach(function (gx) {
        frontGlassDoorGroup.add(h.createBox(0.038, 0.022, 0.054, gx, 0.027, -0.168, mats.stainless, true));
      });

      // 3) 2 Vách kính cường lực 10mm cố định 2 biên (900 × 2.200 mm) kèm nẹp sập U Inox chân/đỉnh & nẹp đứng mép trong
      [-1, 1].forEach(function (sSide) {
        var fx = sSide * 1.35;
        frontGlassDoorGroup.add(h.createBox(0.90, 0.034, 0.026, fx, 0.033, -0.128, mats.stainless, true));
        frontGlassDoorGroup.add(h.createBox(0.90, 0.026, 0.026, fx, 2.165, -0.128, mats.stainless, true));
        var fixedSideGlass = h.createBox(0.896, 2.106, 0.012, fx, 1.099, -0.128, mats.glass, true);
        fixedSideGlass.userData.partName = 'Vách kính cường lực 10mm cố định biên 900×2.200 mm (Cửa chính T1)';
        frontGlassDoorGroup.add(fixedSideGlass);
        frontGlassDoorGroup.add(h.createBox(0.012, 2.136, 0.018, sSide * 0.90, 1.099, -0.128, mats.stainless, false));
      });

      // 4) Hàm dựng 2 cánh kính cường lực 10mm trượt treo đơn ray Inox 304 (bản kính 920 mm chồng mép 20 mm, cao 2.144 m)
      function buildTemperedSlidingLeaf(wLeaf, sideSign) {
        var lg = new THREE.Group();
        // Tấm kính cường lực 10 mm & 2 nẹp gioăng Inox đứng mảnh hai cạnh
        lg.add(h.createBox(wLeaf, 2.144, 0.012, 0, 0, 0, mats.glass, true));
        lg.add(h.createBox(0.010, 2.144, 0.016, -wLeaf / 2 + 0.005, 0, 0, mats.stainless, false));
        lg.add(h.createBox(0.010, 2.144, 0.016, wLeaf / 2 - 0.005, 0, 0, mats.stainless, false));

        // 2 cụm kẹp treo bánh xe kép Inox 304 trên đỉnh cánh ôm khít thanh ray ống tròn Inox Ø25 (y_world = 2.162 -> y_local = 1.064)
        [-wLeaf * 0.30, wLeaf * 0.30].forEach(function (kx) {
          lg.add(h.createBox(0.108, 0.048, 0.024, kx, 1.018, 0, mats.stainless, true));
          lg.add(h.createCyl(0.007, 0.007, 0.036, 8, kx, 1.046, 0, mats.stainless));
          var wheel = h.createCyl(0.018, 0.018, 0.016, 12, kx, 1.064, 0, mats.stainless);
          wheel.rotation.x = Math.PI / 2;
          lg.add(wheel);
        });

        // 2 kẹp góc chân kính Inox dưới đáy cánh
        [-wLeaf / 2 + 0.048, wLeaf / 2 - 0.048].forEach(function (bx) {
          lg.add(h.createBox(0.095, 0.034, 0.022, bx, -1.055, 0, mats.stainless, true));
        });

        // Cặp tay nắm Inox 304 chữ H dài 600 mm (tâm cao độ y_local = -0.078 -> +1,02 m so sàn)
        // Ống mặt ngoài đặt gọn sát kính (z=+0.018, r=9mm -> z_world_max = -0.141 < mặt trong kính cố định -0.134, không va chạm khi trượt!)
        var hx = -sideSign * (wLeaf / 2 - 0.080);
        [[-0.030, 0.011], [0.018, 0.009]].forEach(function (hSpec) {
          var hz = hSpec[0];
          var hr = hSpec[1];
          lg.add(h.createCyl(hr, hr, 0.60, 10, hx, -0.078, hz, mats.stainless));
          lg.add(h.createBox(0.014, 0.016, Math.abs(hz), hx, 0.122, hz * 0.5, mats.stainless, false));
          lg.add(h.createBox(0.014, 0.016, Math.abs(hz), hx, -0.278, hz * 0.5, mats.stainless, false));
        });
        // Ổ khóa bán nguyệt giữa & ổ khóa sàn Inox 304
        lg.add(h.createBox(0.056, 0.074, 0.026, -sideSign * (wLeaf / 2 - 0.042), -0.14, 0, mats.stainless, true));
        lg.add(h.createBox(0.082, 0.044, 0.024, -sideSign * (wLeaf / 2 - 0.090), -1.052, 0, mats.stainless, true));
        return lg;
      }

      var frontSlideL = buildTemperedSlidingLeaf(0.92, -1);
      frontSlideL.position.set(-0.46, 1.098, -0.168);
      var frontSlideR = buildTemperedSlidingLeaf(0.92, 1);
      frontSlideR.position.set(0.46, 1.098, -0.168);
      [frontSlideL, frontSlideR].forEach(function (sl) {
        sl.userData.partName = 'Cửa chính kính cường lực 10mm trượt 2 cánh 900mm T1 (3,60×2,65 m · Nhấp đúp để Đóng/Mở)';
      });
      frontGlassDoorGroup.add(frontSlideL, frontSlideR);

      // Nhà vệ sinh Tầng 1 tại góc Trục 1–B (tường bao 110 mm -> lọt lòng tăng lên 1,43 × 1,19 m, lắp Cửa nhôm NVS 745×2.020 + Gờ đá chắn nước 4,5 cm)
      var wc1FloorMesh = h.createBox(1.43, 0.016, 1.19, 0.825, 0.012, 0.705, mats.wcTile, false);
      attachSlabMeta(wc1FloorMesh, {
        code: 'SAN-WC-T1',
        title: 'Sàn Nhà vệ sinh Tầng 1 (WC1)',
        elev: 'Cốt mặt gạch dốc thu phễu: -0,015 m → ±0,000 m (Cách mặt ngõ +0,435 m)',
        elevShort: 'Cốt mặt gạch: -0,015 → ±0,000 m',
        stepNote: 'Đánh dốc i = 2% về ga thoát sàn + Gờ đá Granite ngưỡng cửa cao +4,5 cm chống tràn',
        thickness: 'Gạch chống trơn 300×300 mm + Chống thấm 2 lớp Sika',
        zone: 'WC Tầng 1 dưới gầm thang (1,43 × 1,19 m)',
        rebar: 'Chống thấm cổ ống xuyên sàn tuyệt đối',
        sheet2d: 'KT-KC-01 (T1-01) · CN-01 (T1-02)'
      });
      archT1Group.add(wc1FloorMesh);
      h.addWallBox(archT1Group, 1.54, F1_H, 0.11, 0.88, F1_H / 2, 1.355, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H, 0.245, 1.595, F1_H / 2, 0.2325, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H, 0.31, 1.595, F1_H / 2, 1.255, mats.wallInner);
      h.addWallBox(archT1Group, 0.11, F1_H - 2.02, 0.745, 1.595, (F1_H + 2.02) / 2, 0.7275, mats.wallInner);

      var wc1SwingDoor = buildAlumNVSDoorWithTrim(archT1Group, 0.745, 2.02, 0.11, 1.595, 0.7275, Math.PI / 2, 1, false, {
        code: 'CĐ-WC-T1',
        title: 'Cửa nhôm Nhà vệ sinh Tầng 1',
        openType: 'Cửa nhôm kính mờ + chớp thoáng mở quay',
        size: 'Cao 2.020 × Rộng 745 mm (Bao gồm cả khung — kích thước ô chờ xây dựng)',
        sizeShort: 'Ô chờ cả khung: 2.020×745 mm',
        pos: 'WC Tầng 1 (z = 0,355 → 1,100 m)',
        sheet2d: 'KT-KC-01 (Tờ 01)'
      });
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA NHÀ VỆ SINH TẦNG 1 (cao 4,5 cm × rộng 12 cm suốt ngưỡng cửa x=1.595, ngăn 100% nước WC tràn ra nhà!)
      archT1Group.add(h.createBox(0.12, 0.045, 0.765, 1.595, 0.0225, 0.7275, mats.graniteBlack, true));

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
      var PVC_FULL_H = CEIL_T1_H - 0.045; // 2.955 m (y = 0,015 -> 2,970 m, khớp khít dưới ray sát trần thạch cao +3,00 m!)

      // XÂY BỊT KÍN VÁCH TRÁN TƯỜNG / HỘP BỌC DẦM TRÊN TRẦN THẠCH CAO TẦNG 1 (y = 3,00 -> 3,60 m) NGAY TRÊN RAY RÈM NHỰA PVC:
      // => Đảm bảo kể cả khi ẩn lớp Kết cấu, rèm ngăn nhiệt Khu Bếp luôn kín khít 100% lên tận mặt sàn T2 (+3,60 m), KHÔNG CÒN KHE HỞ MẤT HƠI LẠNH ĐIỀU HÒA!
      var pvcCeilingBulkhead = h.createBox(0.22, F1_H - CEIL_T1_H, PVC_SPAN + 0.04, 4.23, (F1_H + CEIL_T1_H) * 0.5, (PVC_Z0 + PVC_Z1) * 0.5, mats.wallInner, true);
      pvcCeilingBulkhead.userData.partName = 'Vách trán tường xây trát kín trên trần T1 (y=+3,00→+3,60m) trên đỉnh Rèm nhựa PVC ngăn nhiệt Bếp – Phòng khách (Chống thất thoát 100% hơi lạnh điều hòa!)';
      archT1Group.add(pvcCeilingBulkhead);
      h.overheadCutMeshes.push({ obj: pvcCeilingBulkhead, minCutH: 3.05 });

      // Ray nhôm trượt bi chữ U (42×40 mm) có gioăng lông kín gió bắt khít mặt dưới trần thạch cao T1 (y = 2,981 m)
      var pvcTopTrack = new THREE.Group();
      pvcTopTrack.userData.partName = 'Ray nhôm trượt bi kín khí treo Rèm nhựa PVC sát dưới trần thạch cao T1 (+3,00 m · Dài 3,87 m · Không lọt hơi lạnh)';
      pvcTopTrack.add(h.createBox(0.044, 0.038, PVC_SPAN, PVC_X, CEIL_T1_H - 0.019, (PVC_Z0 + PVC_Z1) * 0.5, mats.stainless, true));
      pvcTopTrack.add(h.createBox(0.020, 0.012, PVC_SPAN - 0.02, PVC_X, CEIL_T1_H - 0.038, (PVC_Z0 + PVC_Z1) * 0.5, mats.screenDark, false));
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
      // 1b. CẦU THANG CHỮ U BTCT 21 BẬC CUNG SINH (9 BẬC VẾ 1 + 6 QUẠT + 5 BẬC VẾ 2 + SÀN T2)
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

      // Vế 1 (bên trái): 9 bậc thẳng từ z = 3,02 m -> 1,04 m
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

      // Chiếu nghỉ uốn chữ U sâu đúng 0,90 m (= chiều rộng vế thang ST_W): 6 bậc quạt 30° rộng rãi (bậc 10 -> bậc 15)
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

      // Vế 2 (bên phải): 5 bậc thẳng (bậc 16 -> bậc 20) + bậc 21 là mặt Sàn Tầng 2 tại z = 2,14 m (né cửa Phòng 2 z = 2,37..3,27 m!)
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
      addSlopedRailing(ST_X0 + 0.035, ST_Z1_F1 - 0.05, RH, ST_LZ + 0.04, yEndF1, ST_STEPS_F1);
      addSlopedRailing(ST_X0 + ST_W - 0.035, ST_Z1_F1 - 0.05, RH, ST_LZ + 0.04, yEndF1, ST_STEPS_F1);
      stairGroup.add(h.createCyl(0.028, 0.028, (yStartF2 + RAIL_H) - yEndF1, 10, ST_CX, (yEndF1 + yStartF2 + RAIL_H) / 2, ST_LZ + 0.04, mats.steel));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + ST_W - 0.035, yEndF1 + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(ST_CX, yMidWind + RAIL_H, ST_LZ + 0.04), 0.024, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_CX, yMidWind + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(xF2Start + 0.035, yStartF2 + RAIL_H, ST_LZ + 0.04), 0.024, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + 0.035, yEndF1 + RAIL_H, ST_LZ + 0.04), new THREE.Vector3(ST_X0 + 0.035, (ST_STEPS_F1 + 2) * RH + RAIL_H, ST_Z0 + 0.06), 0.022, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X0 + 0.035, (ST_STEPS_F1 + 2) * RH + RAIL_H, ST_Z0 + 0.06), new THREE.Vector3(ST_X1 - 0.035, (ST_STEPS_F1 + 5) * RH + RAIL_H, ST_Z0 + 0.06), 0.022, mats.oak));
      stairGroup.add(h.createSegmentTube(new THREE.Vector3(ST_X1 - 0.035, (ST_STEPS_F1 + 5) * RH + RAIL_H, ST_Z0 + 0.06), new THREE.Vector3(ST_X1 - 0.035, yStartF2 + RAIL_H, ST_LZ + 0.04), 0.022, mats.oak));
      addSlopedRailing(xF2Start + 0.035, ST_LZ + 0.04, yStartF2, ST_Z1 - 0.04, F1_H, ST_STEPS_F2);
      addSlopedRailing(ST_X1 - 0.035, ST_LZ + 0.04, yStartF2, ST_Z1 - 0.04, F1_H, ST_STEPS_F2);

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

      // TÁCH RIÊNG 2 VÙNG BẢN SÀN TẦNG 2 (ĐỂ KÍCH CHUỘT CHỌN ĐÚNG TỪNG SÀN & HIỆN CAO ĐỘ CHỐNG TRÀN):
      // 1) Bản sàn Ban công ngoài trời (hạ cốt âm 5,5 cm: BTCT +3,425 → +3,545 m · mặt gạch hoàn thiện +3,565 m)
      //    Ăn ngàm 2 cm dưới chân tường bao (4,29 & x+z=12,28) để kín mạch bậc cửa tuyệt đối!
      var f2SlabShape = new THREE.Shape();
      f2SlabShape.moveTo(0, -4.29);
      f2SlabShape.lineTo(7.98, -4.29);
      f2SlabShape.lineTo(11.98, -0.29);
      f2SlabShape.lineTo(12.00, -0.30);
      f2SlabShape.lineTo(12.00, -1.5728);
      f2SlabShape.lineTo(8.3628, -5.21);
      f2SlabShape.lineTo(0, -5.21);
      f2SlabShape.closePath();

      var f2SlabMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(f2SlabShape, { depth: 0.135, bevelEnabled: false }),
        mats.balconyTile
      );
      f2SlabMesh.rotation.x = -Math.PI / 2;
      f2SlabMesh.position.y = -0.17; // Mặt trên gạch ban công = -0.035 m (world +3,565 m)
      h.addEdges(f2SlabMesh, 20);
      attachSlabMeta(f2SlabMesh, {
        code: 'SAN-BC-T2',
        title: 'Bản sàn Ban công Tầng 2 (Hạ cốt âm chống tràn 5,5 cm)',
        elev: 'Mặt gạch hoàn thiện: +3,565 m · Cốt mặt BTCT: +3,545 m · Đáy sàn: +3,430 m',
        elevShort: 'Cốt mặt sàn: +3,565 m (Hạ âm 5,5 cm)',
        stepNote: 'Thấp hơn mặt sàn trong nhà T2 (+3,620 m) đúng 5,5 cm (55 mm) · Dốc i = 2% vào rãnh Inox, chống mưa tràn 100%',
        thickness: 'Bản BTCT dày 120 mm + Vữa chống thấm & Gạch chống trơn 400×400 (tổng 135 mm)',
        zone: 'Ban công công-xôn đua 0,90 m dọc Mặt ngõ 8m & Mặt tiền vát 45°',
        rebar: 'BT B20 · 2 lớp thép Ø10a150 · Thép mũ lớp trên neo ≥ 1,70 m vào sàn T2 · Dầm CX & DB-BC hạ cốt phẳng mặt BT +3,545 m (TCVN 5574:2018) [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-T2-01 (T2-01) · KC-MAI-T2-04 (T2-04)'
      });
      archT2Group.add(f2SlabMesh);

      // 2) Bản sàn BTCT trong nhà Tầng 2 dày 120 mm (world +3,484 → +3,604 m) + lớp hoàn thiện (+3,620 m)
      //    Mép ngoài lùi 2 mm (z = 4,308 & x+z = 12,298) vừa tạo gờ bậc cửa chống tràn 5,5 cm vừa chống Z-fighting với DC-A/DC-Vát!
      var f2InnerMeta = {
        code: 'SAN-T2',
        title: 'Sàn BTCT trong nhà Tầng 2 (Phòng 1, Sảnh Giữa & Phòng 2)',
        elev: 'Mặt sàn hoàn thiện: +3,620 m · Cốt mặt BTCT chuẩn: +3,600 m · Đáy sàn: +3,480 m',
        elevShort: 'Cốt hoàn thiện: +3,620 m (BTCT +3,600 m)',
        stepNote: 'Cao hơn mặt sàn Ban công (+3,565 m) là +5,5 cm (+55 mm) chống nước mưa tràn vào nhà',
        thickness: 'Bản BTCT toàn khối dày 120 mm + Lớp lót & sàn gỗ/gạch hoàn thiện 20 mm',
        zone: 'Phòng 1 (13,78 m²) · Sảnh Giữa (4,87 m²) · Phòng 2 (12,16 m²)',
        rebar: 'BT B20 · Đan 2 lớp thép Ø10a150–180 (CB300-V/CB400-V) · a0 = 20 mm · Chân chó kê lớp trên @800–1000 mm (TCVN 5574:2018)',
        sheet2d: 'KT-KC-T2-01 (T2-01) · MC-01 (T1-04)'
      };

      var f2InnerShape = new THREE.Shape();
      f2InnerShape.moveTo(0.02, -0.02);
      f2InnerShape.lineTo(11.98, -0.02);
      f2InnerShape.lineTo(11.98, -0.318);
      f2InnerShape.lineTo(7.990, -4.308);
      f2InnerShape.lineTo(0.02, -4.308);
      f2InnerShape.closePath();
      f2InnerShape.holes.push(makeLStairHolePath());

      var f2InnerRiserSlab = new THREE.Mesh(
        new THREE.ExtrudeGeometry(f2InnerShape, { depth: 0.120, bevelEnabled: false }),
        mats.concrete
      );
      f2InnerRiserSlab.rotation.x = -Math.PI / 2;
      f2InnerRiserSlab.position.y = -0.116; // local -0.116..+0.004 m -> world +3,484..+3,604 m
      h.addEdges(f2InnerRiserSlab, 20);
      attachSlabMeta(f2InnerRiserSlab, f2InnerMeta);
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
      f2InnerFloor.position.y = 0.004; // Mặt sàn hoàn thiện trong phòng T2 = +0.020 m (world +3,620 m, cao hơn ban công 5,5 cm!)
      attachSlabMeta(f2InnerFloor, f2InnerMeta);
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

      // Tường bao Tầng 2 đồng bộ tường 110 mm (0,11 m) bám mép ngoài để tăng diện tích sử dụng các phòng
      h.addWallBox(archT2Group, 12.00, F2_H, 0.11, 6.00, F2_H / 2, 0.055, mats.wallOuter);
      h.addWallBox(archT2Group, 0.11, F2_H, 4.31, 0.055, F2_H / 2, 2.155, mats.wallOuter);
      h.addWallBox(archT2Group, 0.11, F2_H, 0.32, 11.945, F2_H / 2, 0.16, mats.wallOuter);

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
      var topWallBackL = h.addWallBox(archT2Group, 7.18, 1.29, 0.11, 3.59, F2_H + 0.645, 0.055, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallBackL, minCutH: F2_H - 0.10 });
      var topWallBackR = addSlopedGableWall(archT2Group, 4.82, 0.11, 1.29, 0.45);
      topWallBackR.position.set(9.59, F2_H, 0.055);
      // 2) Tường góc phải Trục 4 (z=0..0.32) xây kín sát đáy mái phụ (3,15 -> 3,59 m)
      var topWallRight = h.addWallBox(archT2Group, 0.11, 0.44, 0.32, 11.945, F2_H + 0.22, 0.16, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallRight, minCutH: F2_H - 0.10 });
      // 3) Tường mặt ngõ 8m Trục A (z=4.255) xây kịch lên sát đáy tôn (3,15 -> 3,54 m)
      var topWallFrontA = h.addWallBox(archT2Group, 7.98, 0.39, 0.11, 3.99, F2_H + 0.195, 4.255, mats.wallOuter);
      h.overheadCutMeshes.push({ obj: topWallFrontA, minCutH: F2_H - 0.10 });
      // 4) Tường hồi trái Trục 1 (x=0.055, z=0..4.31): tam giác thu hồi kín khít sát đáy mái từ 4,44m xuống 3,53m
      var gableLeft = addSlopedGableWall(archT2Group, 4.31, 0.11, 1.29, 0.38);
      gableLeft.rotation.y = -Math.PI / 2;
      gableLeft.position.set(0.055, F2_H, 2.155);
      // 5) Tường mặt tiền vát 45°: đồng cao độ ngang 3,58m kín khít 100% đáy tôn chống chuột!
      var gableChamferWrap = new THREE.Group();
      gableChamferWrap.position.set(9.995, F2_H, 2.305);
      gableChamferWrap.rotation.y = Math.PI / 4;
      var gableChamfer = addSlopedGableWall(gableChamferWrap, 5.68, 0.11, 0.43, 0.43);
      gableChamfer.position.set(0, 0, -0.055);
      archT2Group.add(gableChamferWrap);

      // Mặt ngõ 8m Tầng 2: Cửa BC P1, Cửa BC Sảnh (mở quay ra ngoài) & các Cửa sổ mặt ngõ 8m (Trượt ngang 2 cánh; riêng CS1-P2 bàn làm việc P2 TRƯỢT DỌC)
      var f2Curts = [];
      function addF2FacadeWindow(x1, x2, yBot, yTop, opts) {
        var w = x2 - x1;
        var cx = (x1 + x2) / 2;
        var cy = (yBot + yTop) / 2;
        if (yBot > 0) h.addWallBox(archT2Group, w, yBot, 0.11, cx, yBot / 2, 4.255, mats.wallOuter);
        h.addWallBox(archT2Group, w, F2_H - yTop, 0.11, cx, (F2_H + yTop) / 2, 4.255, mats.wallOuter);

        var isDoor = (yBot <= 0.05);
        var openingH = yTop - yBot;

        if (isDoor) {
          var frameThick = 0.04;
          var frameDepth = 0.07;
          archT2Group.add(h.createBox(w, frameThick, frameDepth, cx, yTop - frameThick / 2, 4.255, mats.kDoorWhite, true));
          archT2Group.add(h.createBox(frameThick, openingH, frameDepth, x1 + frameThick / 2, yBot + openingH / 2, 4.255, mats.kDoorWhite, true));
          archT2Group.add(h.createBox(frameThick, openingH, frameDepth, x2 - frameThick / 2, yBot + openingH / 2, 4.255, mats.kDoorWhite, true));
          var doorLeafW = (w - frameThick * 2) / 2;
          var doorLeafH = yTop - 0.065;
          var doorLabel = (typeof opts === 'string' ? opts : (opts && opts.label)) || 'Cửa đi Ban công T2 (Nhấp đúp để Đóng/Mở)';
          var dL = buildCasementSash(doorLeafW, doorLeafH, true, true, doorLabel);
          dL.position.set(x1 + frameThick, 0.025, 4.288);
          var dR = buildCasementSash(doorLeafW, doorLeafH, false, true, doorLabel);
          dR.position.set(x2 - frameThick, 0.025, 4.288);
          archT2Group.add(dL, dR);
          balconySwingDoors.push({ pivot: dL, openRotY: -Math.PI * 0.42 });
          balconySwingDoors.push({ pivot: dR, openRotY: Math.PI * 0.42 });
          mainDoorTargets.push(dL, dR);
        } else {
          var mode = (opts && opts.mode) || 'slide-h';
          var winGroup = new THREE.Group();
          var ft = 0.042;
          var fd = 0.084;
          // Khung bao nhôm hệ ray đôi (gọn trong chiều dày tường 110 mm)
          winGroup.add(h.createBox(w, ft, fd, cx, yTop - ft / 2, 4.255, mats.kDoorWhite, true));
          winGroup.add(h.createBox(w, ft, fd, cx, yBot + ft / 2, 4.255, mats.kDoorWhite, true));
          winGroup.add(h.createBox(ft, openingH, fd, x1 + ft / 2, cy, 4.255, mats.kDoorWhite, true));
          winGroup.add(h.createBox(ft, openingH, fd, x2 - ft / 2, cy, 4.255, mats.kDoorWhite, true));

          if (mode === 'slide-v') {
            // Cửa sổ TRƯỢT DỌC 2 cánh trên–dưới (cánh trên ray ngoài cố định, cánh dưới ray trong đẩy trượt lên trên)
            var vTrackH = openingH - ft * 2;
            winGroup.add(h.createBox(0.007, vTrackH, 0.007, x1 + ft + 0.003, cy, 4.239, mats.stainless, false));
            winGroup.add(h.createBox(0.007, vTrackH, 0.007, x1 + ft + 0.003, cy, 4.271, mats.stainless, false));
            winGroup.add(h.createBox(0.007, vTrackH, 0.007, x2 - ft - 0.003, cy, 4.239, mats.stainless, false));
            winGroup.add(h.createBox(0.007, vTrackH, 0.007, x2 - ft - 0.003, cy, 4.271, mats.stainless, false));

            var vwSash = w - ft * 2;
            var vhSash = (openingH - ft * 2 + 0.040) / 2;
            var sashTop = buildAlumVertSlideSash(vwSash, vhSash, false);
            sashTop.position.set(cx, cy + (vhSash / 2 - 0.020), 4.271); // Cánh trên cố định ray ngoài
            var sashBot = buildAlumVertSlideSash(vwSash, vhSash, true);
            var closedBotY = cy - (vhSash / 2 - 0.020);
            sashBot.position.set(cx, closedBotY, 4.239); // Cánh dưới trượt dọc lên trên ở ray trong
            winGroup.add(sashTop, sashBot);
            vertSlideWindows.push({ sash: sashBot, closedY: closedBotY, deltaY: +(vhSash - 0.085) });
          } else {
            // Cửa sổ TRƯỢT NGANG 2 cánh hệ ray đôi (cánh trái ray trong, cánh phải ray ngoài trượt sang trái)
            var hTrackW = w - ft * 2;
            winGroup.add(h.createBox(hTrackW, 0.007, 0.007, cx, yBot + ft + 0.003, 4.239, mats.stainless, false));
            winGroup.add(hTrackW > 0 ? h.createBox(hTrackW, 0.007, 0.007, cx, yBot + ft + 0.003, 4.271, mats.stainless, false) : new THREE.Group());

            var hwSash = (w - ft * 2 + 0.040) / 2;
            var hhSash = openingH - ft * 2 + 0.004;
            var sashL = buildAlumHorizSlideSash(hwSash, hhSash, -1);
            sashL.position.set(cx - (hwSash / 2 - 0.020), cy, 4.239);
            var sashR = buildAlumHorizSlideSash(hwSash, hhSash, 1);
            var closedRX = cx + (hwSash / 2 - 0.020);
            sashR.position.set(closedRX, cy, 4.271);
            winGroup.add(sashL, sashR);
            horizSlideWindows.push({ sash: sashR, closedX: closedRX, deltaX: -(hwSash - 0.075) });
          }

          if (opts && opts.meta) attachWindowMeta(winGroup, opts.meta);
          archT2Group.add(winGroup);
          windowTargets.push(winGroup);
        }

        var cMesh = isDoor ? buildPleatedCurtain(w + 0.06, yTop - yBot + 0.06) : buildFoldingPullBlind(w, yTop - yBot);
        cMesh.position.set(cx, cy, isDoor ? 4.13 : 4.16);
        archT2Group.add(cMesh);
        f2Curts.push(cMesh);
      }
      // Mặt ngõ 8m Tầng 2:
      // - PHÒNG 1 (x = 0.11..4.125, tâm 2.12): CỬA ĐI BAN CÔNG Ở GIỮA (1,00×2,20m: x=1.63..2.63) + 2 CS TRƯỢT NGANG CS1-P1 & CS2-P1 (0,90×1,35m)
      // - SẢNH GIỮA: Cửa ban công 1,30×2,20m (x=4.62..5.92)
      // - PHÒNG 2 (mặt ngõ 8m): Cửa sổ TRƯỢT DỌC CS1-P2 (0,68×1,35m: x=6.36..7.04) ngay trước bàn làm việc, không vướng lối đi ban công
      h.addWallBox(archT2Group, 0.42, F2_H, 0.11, 0.21, F2_H / 2, 4.255, mats.wallOuter);
      addF2FacadeWindow(0.42, 1.32, 0.85, 2.20, {
        mode: 'slide-h',
        meta: {
          code: 'CS1-P1',
          title: 'Cửa sổ trái Phòng 1 Tầng 2',
          floor: 'Tầng 2 (Cốt sàn +3,60 m)',
          openType: 'Cửa sổ trượt ngang 2 cánh hệ ray đôi',
          size: 'Rộng 900 × Cao 1.350 mm (0,90 × 1,35 m)',
          sill: '0,85 m (850 mm) tính từ mặt sàn Tầng 2 · Đỉnh cửa +2,20 m từ sàn T2',
          sillShort: 'Đáy cách sàn T2: 0,85 m',
          pos: 'Phòng 1 T2 — Mặt ngõ 8m bên trái cửa BC (x = 0,42 → 1,32 m)',
          sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
        }
      });
      h.addWallBox(archT2Group, 0.31, F2_H, 0.11, 1.475, F2_H / 2, 4.255, mats.wallOuter);
      addF2FacadeWindow(1.63, 2.63, 0.0, 2.20, 'Cửa đi Ban công Phòng 1 T2 (1,00×2,20 m · Nhấp đúp để Đóng/Mở)');
      h.addWallBox(archT2Group, 0.31, F2_H, 0.11, 2.785, F2_H / 2, 4.255, mats.wallOuter);
      addF2FacadeWindow(2.94, 3.84, 0.85, 2.20, {
        mode: 'slide-h',
        meta: {
          code: 'CS2-P1',
          title: 'Cửa sổ phải Phòng 1 Tầng 2',
          floor: 'Tầng 2 (Cốt sàn +3,60 m)',
          openType: 'Cửa sổ trượt ngang 2 cánh hệ ray đôi',
          size: 'Rộng 900 × Cao 1.350 mm (0,90 × 1,35 m)',
          sill: '0,85 m (850 mm) tính từ mặt sàn Tầng 2 · Đỉnh cửa +2,20 m từ sàn T2',
          sillShort: 'Đáy cách sàn T2: 0,85 m',
          pos: 'Phòng 1 T2 — Mặt ngõ 8m bên phải cửa BC (x = 2,94 → 3,84 m)',
          sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
        }
      });
      // SẢNH GIỮA: CỬA CHÍNH TRƯỢT 2 CÁNH LẮP RAY ỐP MẶT NGOÀI TƯỜNG BAN CÔNG (2 tấm 2.206×645 trượt tách sang 2 bên ngoài tường, ray ngoài 2,61 m: x = 3,965..6,575 -> Ô chờ đã trát: 2.255×1.310 mm, x = 4.615..5.925)
      h.addWallBox(archT2Group, 0.775, F2_H, 0.11, 4.2275, F2_H / 2, 4.255, mats.wallOuter);
      h.addWallBox(archT2Group, 1.310, F2_H - 2.255, 0.11, 5.270, (F2_H + 2.255) / 2, 4.255, mats.wallOuter);
      var sanhSlideDoorGroup = new THREE.Group();
      attachDoorMeta(sanhSlideDoorGroup, {
        code: 'CĐ-BC-SẢNH',
        title: 'Cửa chính trượt 2 cánh lắp ray ốp mặt ngoài tường Sảnh ra Ban công T2',
        openType: 'Cửa trượt 2 cánh lắp ray ốp mặt ngoài tường ban công — Trượt mở tách sang 2 bên (Ray ngoài dài 2,61 m: x = 3,965 → 6,575 m · Có máng che mưa ray trên)',
        size: '2 cánh: 2.206×645 mm · Thông thủy: 1.250×2.200 mm → Ô chờ xây dựng (đã trát): Cao 2.255 × Rộng 1.310 mm',
        sizeShort: 'Ô chờ: 2.255×1.310 mm (Thông thủy 1.250×2.200 · Ray ngoài 2,61 m · 2 cánh 2.206×645)',
        pos: 'Sảnh Giữa Tầng 2 — Mặt ngõ 8m Trục A (x = 4,615 → 5,925 m · Ray ngoài x = 3,965 → 6,575 m)',
        sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
      });
      // Khung bao nẹp nhôm trắng ốp khuôn trong lòng tường 110 mm (z = 4,255 m, dày 30 mm) + ngưỡng đá Granite đen chống tràn dưới chân ô chờ
      sanhSlideDoorGroup.add(h.createBox(0.030, 2.255, 0.112, 4.630, 1.1275, 4.255, mats.kDoorWhite, true));
      sanhSlideDoorGroup.add(h.createBox(0.030, 2.255, 0.112, 5.910, 1.1275, 4.255, mats.kDoorWhite, true));
      sanhSlideDoorGroup.add(h.createBox(1.310, 0.030, 0.112, 5.270, 2.235, 4.255, mats.kDoorWhite, true));
      sanhSlideDoorGroup.add(h.createBox(1.310, 0.022, 0.115, 5.270, 0.011, 4.255, mats.graniteBlack, true));
      // Bệ đỡ & Ray trượt Inox dưới chân chống ngập nước ốp sát mặt ngoài tường ban công (dài 2,610 m: x = 3,965 → 6,575 m)
      sanhSlideDoorGroup.add(h.createBox(2.610, 0.041, 0.052, 5.270, -0.0145, 4.336, mats.kDoorWhite, true));
      sanhSlideDoorGroup.add(h.createBox(2.580, 0.008, 0.008, 5.270, 0.010, 4.336, mats.stainless, false));
      // 2 chốt chặn cao su giảm chấn hai đầu ray ngoài
      sanhSlideDoorGroup.add(h.createBox(0.018, 0.032, 0.036, 3.978, 0.026, 4.336, mats.screenDark, false));
      sanhSlideDoorGroup.add(h.createBox(0.018, 0.032, 0.036, 6.562, 0.026, 4.336, mats.screenDark, false));
      // Hộp ray treo/dẫn hướng đỉnh trên + Máng yếm che mưa hắt (Rain Drip Hood)
      sanhSlideDoorGroup.add(h.createBox(2.610, 0.044, 0.058, 5.270, 2.244, 4.339, mats.kDoorWhite, true));
      var sanhRainHood = h.createBox(2.630, 0.014, 0.072, 5.270, 2.272, 4.346, mats.stainless, true);
      sanhRainHood.rotation.x = 0.18;
      sanhSlideDoorGroup.add(sanhRainHood);
      // 2 tấm cánh 2.206 × 645 mm trượt phía ngoài mặt tường (z = 4,336 m, y = 0,014 m), trượt mở tách sang 2 bên
      var sanhSlideL = buildExistingHallSlidingDoorLeaf(0.645, 2.206, -1);
      sanhSlideL.position.set(4.9475, 0.014, 4.336); // Tấm 1 (trái): đóng tại x = 4.625..5.270 (trượt trái 0,630 m -> 3.995..4.640)
      var sanhSlideR = buildExistingHallSlidingDoorLeaf(0.645, 2.206, 1);
      sanhSlideR.position.set(5.5925, 0.014, 4.336); // Tấm 2 (phải): đóng tại x = 5.270..5.915 (trượt phải 0,630 m -> 5.900..6.545)
      sanhSlideDoorGroup.add(sanhSlideL, sanhSlideR);
      archT2Group.add(sanhSlideDoorGroup);
      horizMainSlideDoors.push({ sash: sanhSlideL, closedX: 4.9475, deltaX: -0.630 });
      horizMainSlideDoors.push({ sash: sanhSlideR, closedX: 5.5925, deltaX: +0.630 });
      mainDoorTargets.push(sanhSlideDoorGroup);
      var sanhCurt = buildPleatedCurtain(1.36, 2.25);
      sanhCurt.position.set(5.270, 1.125, 4.13);
      archT2Group.add(sanhCurt);
      f2Curts.push(sanhCurt);
      // Phòng 2 Tầng 2 (x = 6.315..7.83): Cửa sổ TRƯỢT DỌC CS1-P2 tại x = 6.36..7.04 (tâm 6.70, ngay trước bàn làm việc Phòng 2, sát trái Cột C6!)
      h.addWallBox(archT2Group, 0.435, F2_H, 0.11, 6.1425, F2_H / 2, 4.255, mats.wallOuter);
      addF2FacadeWindow(6.36, 7.04, 0.85, 2.20, {
        mode: 'slide-v',
        meta: {
          code: 'CS1-P2',
          title: 'Cửa sổ bàn làm việc Phòng 2 Tầng 2',
          floor: 'Tầng 2 (Cốt sàn +3,60 m)',
          openType: 'Cửa sổ trượt dọc 2 cánh trên–dưới (Cánh dưới đẩy trượt lên, không vướng lối đi Ban công)',
          size: 'Rộng 680 × Cao 1.350 mm (0,68 × 1,35 m)',
          sill: '0,85 m (850 mm) tính từ mặt sàn Tầng 2 · Đỉnh cửa +2,20 m từ sàn T2',
          sillShort: 'Đáy cách sàn T2: 0,85 m',
          pos: 'Phòng 2 T2 — Mặt ngõ 8m sát trái Cột C6 (x = 6,36 → 7,04 m)',
          sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
        }
      });
      h.addWallBox(archT2Group, 0.98, F2_H, 0.11, 7.53, F2_H / 2, 4.255, mats.wallOuter);

      // Mặt tiền vát 45° T2: TỔ HỢP CỬA ĐỐI XỨNG 3,60 M (lx = -1.80..+1.80) CÂN ĐỐI TRỤC ĐỨNG 100% VỚI CỬA CHÍNH 3,60 M TẦNG 1!
      // - Chính giữa (lx = -0.645..+0.645 = 1,290 × 2,255 m): Ô chờ lắp KHUÔN BAO GỖ ĐƠN (~45 mm) + CẶP CỬA GỖ ĐÔI (605 + 592 = 1.197 × 2.205 mm)!
      // - Hai bên (lx = -1.80..-0.96 & +0.96..+1.80): 2 Cửa sổ trượt ngang 0,84 × 1,355 m (bệ 0,85 -> đỉnh 2,205 m), cách khuôn cửa gỗ trụ gạch 315 mm!
      var f2FrontGroup = new THREE.Group();
      f2FrontGroup.position.set(9.995, 0, 2.305);
      f2FrontGroup.rotation.y = Math.PI / 4;
      archT2Group.add(f2FrontGroup);
      // 2 Mảng tường biên ngoài (lx = -2.84..-1.80 & +1.80..+2.84: thẳng mép 100% với 2 mảng tường biên cửa chính Tầng 1!)
      h.addWallBox(f2FrontGroup, 1.04, F2_H, 0.11, -2.32, F2_H / 2, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 1.04, F2_H, 0.11, 2.32, F2_H / 2, -0.055, mats.wallOuter);
      // 2 Trụ tường ngăn giữa Khuôn bao cửa gỗ (lx = -0.645..+0.645, rộng 1.290m) & 2 Cửa sổ hai bên (lx = -1.80..-0.96 & +0.96..+1.80)
      h.addWallBox(f2FrontGroup, 0.315, F2_H, 0.11, -0.8025, F2_H / 2, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.315, F2_H, 0.11, 0.8025, F2_H / 2, -0.055, mats.wallOuter);
      // Tách 3 đoạn tường lanh-tô trên đúng cao độ từng ô chờ (không Z-fighting với khuôn bao gỗ 2,205 -> 2,255 m!)
      h.addWallBox(f2FrontGroup, 0.84, F2_H - 2.205, 0.11, -1.38, (F2_H + 2.205) / 2, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.84, F2_H - 2.205, 0.11, 1.38, (F2_H + 2.205) / 2, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 1.290, F2_H - 2.255, 0.11, 0, (F2_H + 2.255) / 2, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.84, 0.85, 0.11, -1.38, 0.425, -0.055, mats.wallOuter);
      h.addWallBox(f2FrontGroup, 0.84, 0.85, 0.11, 1.38, 0.425, -0.055, mats.wallOuter);
      // 2 Cửa sổ kính trượt ngang 2 cánh hệ ray đôi mặt tiền vát 45° [CS2-P2] (-1.38) & [CS3-P2] (+1.38): 0,84 × 1,355 m (bệ 0,85 -> đỉnh 2,205 m)
      [-1.38, 1.38].forEach(function (wx) {
        var isLeft = (wx < 0);
        var wfW = 0.84;
        var wfYBot = 0.85;
        var wfYTop = 2.205;
        var wfH = wfYTop - wfYBot;
        var wfCy = (wfYBot + wfYTop) / 2;
        var wfFt = 0.042;
        var wfFd = 0.084;
        var wfGroup = new THREE.Group();
        attachWindowMeta(wfGroup, {
          code: isLeft ? 'CS2-P2' : 'CS3-P2',
          title: isLeft ? 'Cửa sổ trái Mặt tiền vát 45° Phòng 2 T2' : 'Cửa sổ phải Mặt tiền vát 45° Phòng 2 T2',
          floor: 'Tầng 2 (Cốt sàn +3,60 m)',
          openType: 'Cửa sổ trượt ngang 2 cánh hệ ray đôi',
          size: 'Rộng 840 × Cao 1.355 mm (0,84 × 1,355 m)',
          sill: '0,85 m (850 mm) tính từ mặt sàn Tầng 2 · Đỉnh cửa +2,205 m từ sàn T2',
          sillShort: 'Đáy cách sàn T2: 0,85 m',
          pos: isLeft ? 'Mặt tiền vát 45° bên trái cửa gỗ đôi (Phòng 2 T2)' : 'Mặt tiền vát 45° bên phải cửa gỗ đôi (Phòng 2 T2)',
          sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
        });
        wfGroup.add(h.createBox(wfW, wfFt, wfFd, wx, wfYTop - wfFt / 2, -0.055, mats.kDoorWhite, true));
        wfGroup.add(h.createBox(wfW, wfFt, wfFd, wx, wfYBot + wfFt / 2, -0.055, mats.kDoorWhite, true));
        wfGroup.add(h.createBox(wfFt, wfH, wfFd, wx - wfW / 2 + wfFt / 2, wfCy, -0.055, mats.kDoorWhite, true));
        wfGroup.add(h.createBox(wfFt, wfH, wfFd, wx + wfW / 2 - wfFt / 2, wfCy, -0.055, mats.kDoorWhite, true));
        // 2 gờ ray trượt inox dưới đáy (ray trong lz = -0.071 · ray ngoài lz = -0.039)
        wfGroup.add(h.createBox(wfW - wfFt * 2, 0.007, 0.007, wx, wfYBot + wfFt + 0.003, -0.071, mats.stainless, false));
        wfGroup.add(h.createBox(wfW - wfFt * 2, 0.007, 0.007, wx, wfYBot + wfFt + 0.003, -0.039, mats.stainless, false));
        var sW = (wfW - wfFt * 2 + 0.040) / 2;
        var sH = wfH - wfFt * 2 + 0.004;
        var sL = buildAlumHorizSlideSash(sW, sH, -1);
        sL.position.set(wx - (sW / 2 - 0.020), wfCy, -0.071);
        var sR = buildAlumHorizSlideSash(sW, sH, 1);
        var closedSRX = wx + (sW / 2 - 0.020);
        sR.position.set(closedSRX, wfCy, -0.039);
        wfGroup.add(sL, sR);
        horizSlideWindows.push({ sash: sR, closedX: closedSRX, deltaX: -(sW - 0.075) });
        f2FrontGroup.add(wfGroup);
        windowTargets.push(wfGroup);
        var sideCurt = buildFoldingPullBlind(0.82, 1.32);
        sideCurt.position.set(wx, 1.53, -0.11);
        f2FrontGroup.add(sideCurt);
        f2Curts.push(sideCurt);
      });
      // KHUÔN BAO GỖ ĐƠN TƯỜNG 110 (55×130 mm, thịt khuôn ngoài cánh ~45 mm/bên & đỉnh + khe chân 5 mm) + CẶP CỬA GỖ ĐÔI (605 + 592 = 1.197 × 2.205 mm)
      // -> Phủ bì ô chờ xây dựng: Cao 2.255 × Rộng 1.290 mm (lx = -0.645..+0.645, y = 0..2.255 m)
      var f2WoodDoorGroup = new THREE.Group();
      attachDoorMeta(f2WoodDoorGroup, {
        code: 'CĐ-BC-P2',
        title: 'Cửa chính gỗ đôi Phòng 2 mở ra Ban công T2 (Có khuôn bao gỗ)',
        openType: 'Cửa gỗ thịt 2 cánh mở quay ra ngoài + Khuôn bao gỗ đơn tường 110 (dày ~45 mm ngoài hèm)',
        size: 'Lọt cánh: 2.205×1.197 mm (Tấm 1: 605 · Tấm 2: 592) · Khuôn bao ~45 mm/bên → Ô chờ xây dựng: Cao 2.255 × Rộng 1.290 mm',
        sizeShort: 'Ô chờ cả khuôn gỗ: 2.255×1.290 mm (Cánh 605+592=1.197)',
        pos: 'Phòng 2 Tầng 2 — Chính giữa Mặt tiền vát 45° (2 trụ bên 315 mm)',
        sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
      });
      // Thanh khuôn đứng trái & phải (dày 46,5 mm × sâu 130 mm) + gờ hèm âm trong (12 × 65 mm) ôm kín 2 cánh gỗ
      f2WoodDoorGroup.add(h.createBox(0.0465, 2.255, 0.130, -0.62175, 1.1275, -0.055, mats.oakDark, true));
      f2WoodDoorGroup.add(h.createBox(0.012, 2.207, 0.065, -0.5925, 1.1035, -0.068, mats.oakDark, false));
      f2WoodDoorGroup.add(h.createBox(0.0465, 2.255, 0.130, 0.62175, 1.1275, -0.055, mats.oakDark, true));
      f2WoodDoorGroup.add(h.createBox(0.012, 2.207, 0.065, 0.5925, 1.1035, -0.068, mats.oakDark, false));
      // Thanh khuôn ngang đỉnh (1.290 × 48 × 130 mm) + gờ hèm đỉnh (1.197 × 12 × 65 mm)
      f2WoodDoorGroup.add(h.createBox(1.290, 0.048, 0.130, 0, 2.231, -0.055, mats.oakDark, true));
      f2WoodDoorGroup.add(h.createBox(1.197, 0.012, 0.065, 0, 2.201, -0.068, mats.oakDark, false));
      var f2WoodDoorL = buildExistingWoodLeaf(0.605, 2.205, true);
      f2WoodDoorL.position.set(-0.5985, 0.002, -0.012);
      var f2WoodDoorR = buildExistingWoodLeaf(0.592, 2.205, false);
      f2WoodDoorR.position.set(0.5985, 0.002, -0.012);
      f2WoodDoorGroup.add(f2WoodDoorL, f2WoodDoorR);
      f2FrontGroup.add(f2WoodDoorGroup);
      mainDoorTargets.push(f2WoodDoorGroup);
      var f2FrontCurt = buildPleatedCurtain(1.34, 2.25);
      f2FrontCurt.position.set(0, 1.125, -0.19);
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
        if (Math.abs(bgx - 2.64) < 0.09 || Math.abs(bgx - 5.82) < 0.09) continue;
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
      [[0.55, 5.06], [2.84, 5.06], [8.16, 5.06], [11.82, 1.54]].forEach(function (dr) {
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
      [[0.55, 4.42, 0.55, 4.94], [1.95, 4.42, 1.95, 4.94], [2.84, 4.42, 2.84, 4.94], [4.45, 4.42, 4.45, 4.94], [6.15, 4.42, 6.15, 4.94], [7.85, 4.42, 8.05, 4.94]].forEach(function (ar) {
        addBalconySlopeArrow(ar[0], ar[1], ar[2], ar[3]);
      });
      // Dốc dọc trong rãnh chảy gom về các lỗ thoát (0.55, 5.06), (2.84, 5.06), (8.16, 5.06) & (11.82, 1.54)
      addBalconySlopeArrow(1.75, 5.06, 2.48, 5.06);
      addBalconySlopeArrow(4.55, 5.06, 3.10, 5.06);
      addBalconySlopeArrow(5.98, 5.06, 7.88, 5.06);
      addBalconySlopeArrow(9.45, 3.25, 9.82, 3.45);
      addBalconySlopeArrow(10.65, 2.05, 11.02, 2.25);
      addBalconySlopeArrow(10.22, 3.14, 11.62, 1.74);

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
      buildRailing(0.08, 4.31, 0.08, 5.055);
      // Mặt ngõ 8m chia 3 khoang (2,50 m + 3,18 m + 2,50 m) ngàm khít vào 2 trụ góc & 2 cột trụ BTCT đỡ lan can TB-BC1 (x=2,64) · TB-BC2 (x=5,82)
      buildRailing(0.215, 5.135, 2.565, 5.135);
      buildRailing(2.715, 5.135, 5.745, 5.135);
      buildRailing(5.895, 5.135, 8.245, 5.135);
      // Mặt tiền vát 45° chia 2 khoang (2,50 m + 2,535 m) ngàm khít vào trụ BTCT TB-BC3 (10,088; 3,362)
      buildRailing(8.38, 5.08, 10.040, 3.420);
      buildRailing(10.146, 3.314, 11.83, 1.63);
      buildRailing(11.90, 1.56, 11.90, 0.30);

      // CHỈ BỐ TRÍ ĐÚNG 3 CỘT TRỤ ĐỠ CHÍNH TẠI 2 ĐẦU GÓC & MŨI GÓC GIỮA BAN CÔNG TẦNG 2 (Thoáng rộng tầm nhìn, không làm nhiều cột rối mắt!)
      // + 3 CHẬU HOA ĐẤT LỚN TẠI 3 GÓC TRỒNG CÂY DÂY LEO THÂN GỖ LỚN MỌC QUẤN CỘT VƯƠN KÍN GIÀN NHIỀU HOA LÁ TỰ NHIÊN TRÊN CẢ 2 MẶT BAN CÔNG!
      var BALC_MAIN_POSTS = [
        {
          code: 'TG-1',
          x: 0.14,
          z: 5.13,
          rot: 0,
          beam: 'CX-1 & DB-BC1',
          label: 'Cột trụ góc trái Ban công (Trục 1)',
          axis: 'Góc trái Ban công Trục 1 (x = 0,14 m; z = 5,13 m)',
          bayNote: 'Khóa đầu Khoang 1 (2,50 m) & đỡ cột thép giàn hoa 90×90'
        },
        {
          code: 'TG-2',
          x: 8.32,
          z: 5.13,
          rot: Math.PI / 8,
          beam: 'CX-A & DB-BC1/2',
          label: 'Cột trụ mũi góc giữa giao 2 mặt Ban công',
          axis: 'Mũi góc gãy giao 2 mặt Ban công (x = 8,32 m; z = 5,13 m)',
          bayNote: 'Khóa Khoang 3 (2,50 m) – Vát 1 (2,50 m) & đỡ cột thép giàn hoa 90×90'
        },
        {
          code: 'TG-3',
          x: 11.88,
          z: 1.57,
          rot: Math.PI / 4,
          beam: 'CX-V2 & DB-BC2',
          label: 'Cột trụ góc phải Ban công mặt tiền vát (Trục 4)',
          axis: 'Góc phải Ban công mặt tiền vát 45° (x = 11,88 m; z = 1,57 m)',
          bayNote: 'Khóa Vát 2 (2,535 m) & đỡ cột thép giàn hoa 90×90'
        }
      ];

      var vinePergolaGroup = new THREE.Group();
      vinePergolaGroup.userData.partName = 'Cảnh quan Ban công T2: 05 Bồn hoa (BH1–BH5) & Giàn Hoa Hồng Leo 3D chân thực (Lá kép răng cưa + Bông hồng nhiều lớp cánh xoắn) tạo rèm xanh riêng tư 2 mặt Ban công';
      landscapeT2Group.add(vinePergolaGroup);

      BALC_MAIN_POSTS.forEach(function (bp) {
        var pg = new THREE.Group();
        var meta = {
          code: bp.code,
          kind: 'Cột trụ góc BTCT đỡ lan can & cột thép giàn hoa Ban công T2',
          section: '150×150 mm (lõi BT 130×130) · Cao 1,085 m + cột thép 90×90',
          axis: bp.axis + ' · ' + bp.bayNote,
          elev: 'Chân +3,545 m (trên ' + bp.beam + ' hạ cốt) · Đỉnh mũ đá +4,677 m · Đỉnh cột thép +6,84 m',
          rebar: 'BT B20 · 4Ø12 (CB400-V) neo ≥ 360 mm vào ' + bp.beam + ' · Đai Ø6a100/150 · Bản mã 120×120×10 + 4 bu-lông M12 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-T2-01 (T2-01) · KC2-01 · KC2-04 · KT-KC-01',
          existing: false
        };
        pg.userData.structMeta = meta;
        pg.userData.partName = '[' + meta.code + '] ' + bp.label + ' (Trụ BTCT 150×150 lõi 130² + Bản mã M12 + Cột thép hộp 90×90 đỡ giàn mái dây leo)';
        pg.position.set(bp.x, 0, bp.z);
        pg.rotation.y = bp.rot;
        pg.add(h.createBox(0.15, 1.085, 0.15, 0, 0.507, 0, mats.stairRiser, true));
        pg.add(h.createBox(0.18, 0.034, 0.18, 0, 1.060, 0, mats.graniteBlack, true));
        pg.add(h.createBox(0.085, 2.18, 0.085, 0, 2.15, 0, mats.steel, true));
        pg.add(h.createBox(0.14, 0.026, 0.14, 0, 3.23, 0, mats.trussSteel, true));
        archT2Group.add(pg);
      });

      // 3 CỘT TRỤ BTCT ĐỠ LAN CAN SẮT (TB-BC1, TB-BC2 mặt ngõ 8m & TB-BC3 mặt tiền vát 45°):
      // - Mặt ngõ 8m (tổng 8,18 m): chia 2,50 m + 3,18 m + 2,50 m (TB-BC1 x=2,64 m · TB-BC2 x=5,82 m, tim dầm DB-BC1 z=5,13 m)
      // - Mặt tiền vát 45° (tổng 5,035 m): chia 2,50 m + 2,535 m (TB-BC3 tại 10,088; 3,362 xoay 45° trên dầm DB-BC2)
      var BALC_RAILING_CONCRETE_POSTS = [
        {
          code: 'TB-BC1',
          x: 2.64,
          z: 5.13,
          rot: 0,
          beam: 'DB-BC1',
          axis: 'Mặt ngoài Ban công ngõ 8m (x = 2,64 m; z = 5,13 m · Trục 1+2,53 m | Trục 2-1,59 m)',
          bayNote: 'Chia Khoang 1 (2,50 m) & Khoang 2 (3,18 m)'
        },
        {
          code: 'TB-BC2',
          x: 5.82,
          z: 5.13,
          rot: 0,
          beam: 'DB-BC1',
          axis: 'Mặt ngoài Ban công ngõ 8m (x = 5,82 m; z = 5,13 m · Trục 2+1,59 m | Trục 3-1,36 m)',
          bayNote: 'Chia Khoang 2 (3,18 m) & Khoang 3 (2,50 m)'
        },
        {
          code: 'TB-BC3',
          x: 10.0878,
          z: 3.3622,
          rot: Math.PI / 4,
          beam: 'DB-BC2',
          axis: 'Mặt ngoài Ban công vát 45° (x = 10,088 m; z = 3,362 m · Thẳng đố tường trái cửa gỗ P2)',
          bayNote: 'Chia Mặt vát thành Khoang 1 (2,50 m) & Khoang 2 (2,535 m)'
        }
      ];

      BALC_RAILING_CONCRETE_POSTS.forEach(function (bp) {
        var pg = new THREE.Group();
        var meta = {
          code: bp.code,
          kind: 'Cột trụ BTCT đỡ lan can sắt Ban công T2',
          section: '150×150 mm · Cao 1,085 m (Mũ đá 180×180)',
          axis: bp.axis + ' · ' + bp.bayNote,
          elev: 'Chân +3,545 m (trên ' + bp.beam + ' hạ cốt) · Mặt gạch BC +3,565 m → Đỉnh mũ +4,677 m',
          rebar: 'BT B20 · 4Ø12 (CB400-V) neo ≥ 360 mm vào ' + bp.beam + ' · Đai Ø6a100/150 · a0 = 25 mm [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-T2-01 (T2-01) · KC2-01 · KT-KC-01',
          existing: false
        };
        pg.userData.structMeta = meta;
        pg.userData.partName = '[' + meta.code + '] ' + meta.kind + ' (' + meta.section + ' · ' + bp.bayNote + ')';
        pg.position.set(bp.x, 0, bp.z);
        pg.rotation.y = bp.rot || 0;
        // Thân trụ BTCT trát sơn hoàn thiện + mũ đá Granite đen chắn nước
        pg.add(h.createBox(0.15, 1.085, 0.15, 0, 0.507, 0, mats.stairRiser, true));
        pg.add(h.createBox(0.18, 0.034, 0.18, 0, 1.060, 0, mats.graniteBlack, true));
        // 4 Bản mã thép 70×70×8 mm liên kết 2 bên sườn trụ với tay vịn trên (y=1,02) & thanh đáy (y=0,12)
        [-1, 1].forEach(function (side) {
          [1.02, 0.12].forEach(function (yPlate) {
            pg.add(h.createBox(0.008, 0.068, 0.068, side * 0.077, yPlate, 0.005, mats.trussSteel, true));
          });
        });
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
      // Thanh treo sắt hộp thẳng đứng chống võng giữa nhịp 8,18 m (Trục 2: x = 4,23 m, nối mặt trên thanh y=2,68 -> mặt dưới xà chính y=3,14)
      var midPergolaHanger = h.createBox(0.036, 0.397, 0.036, 4.23, 2.8965, 5.13, mats.purlinGalv, true);
      midPergolaHanger.userData.partName = 'Thanh treo sắt hộp 36×36 mm chống võng giữa nhịp 8,18m giàn Ban công (Trục 2: x = 4,23 m)';
      archT2Group.add(midPergolaHanger);
      // Nhịp 2: Mặt ban công mặt tiền vát 45° hướng Tây (từ Cột góc giữa 8.32,5.13 -> Cột góc phải 11.88,1.57)
      addPergolaBeamBetween(8.32, 3.14, 5.13, 11.88, 3.14, 1.57, 0.06, 0.09, mats.steel);
      addPergolaBeamBetween(8.32, 2.68, 5.13, 11.88, 2.68, 1.57, 0.036, 0.036, mats.purlinGalv);
      // Tay đòn giằng ngang từ 3 cột trụ & các trục công-xôn khóa cứng vào tường T2 (y = 3.12 m) tạo khung giàn pergola ngang trên đầu ban công
      [[0.14, 4.31, 0.14, 5.13], [4.23, 4.31, 4.23, 5.13], [7.18, 4.31, 7.18, 5.13], [8.00, 4.31, 8.32, 5.13], [9.95, 2.35, 10.55, 2.90], [11.30, 1.00, 11.88, 1.57]].forEach(function (t) {
        addPergolaBeamBetween(t[0], 3.12, t[1], t[2], 3.12, t[3], 0.045, 0.055, mats.steel);
      });

      // =====================================================================
      // HỆ 05 BỒN HOA ĐẶT TRONG SÀN BAN CÔNG (BH1 Trục 1 · BH2 Trục 2 · Cặp đôi BH4–BH5 ôm cột góc TG-2 · BH3 Tam giác góc nhọn P2)
      // + HỆ HOA HỒNG LEO 3D CHÂN THỰC (CanvasTexture lá kép 5 lá chét răng cưa + bông hồng 16 cánh xoắn Fibonacci + đài xanh + nụ hồng bằng InstancedMesh r128)
      // =====================================================================
      var _roseSeed = 1337;
      function roseRand() {
        _roseSeed = (_roseSeed * 16807) % 2147483647;
        return (_roseSeed - 1) / 2147483646;
      }

      function makeRoseLeafletTexture() {
        var cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 128;
        var ctx2 = cv.getContext('2d');
        ctx2.clearRect(0, 0, 128, 128);
        var cx = 64, yBase = 118, yTip = 10;
        var nTeeth = 14;
        ctx2.beginPath();
        ctx2.moveTo(cx, yBase);
        for (var i = 1; i <= nTeeth; i++) {
          var t = i / nTeeth;
          var env = Math.sin(Math.pow(t, 0.80) * Math.PI);
          var hw = env * 44;
          var yy = yBase - (yBase - yTip) * t;
          var yMid = yBase - (yBase - yTip) * ((i - 0.48) / nTeeth);
          var hwOut = (i < nTeeth && i > 1) ? hw + 5.2 : hw;
          ctx2.lineTo(cx + hwOut, yMid);
          ctx2.lineTo(cx + hw, yy);
        }
        ctx2.lineTo(cx, yTip);
        for (var j = nTeeth; j >= 1; j--) {
          var t2 = j / nTeeth;
          var env2 = Math.sin(Math.pow(t2, 0.80) * Math.PI);
          var hw2 = env2 * 44;
          var yy2 = yBase - (yBase - yTip) * t2;
          var yMid2 = yBase - (yBase - yTip) * ((j - 0.48) / nTeeth);
          var hwOut2 = (j < nTeeth && j > 1) ? hw2 + 5.2 : hw2;
          ctx2.lineTo(cx - hwOut2, yMid2);
          ctx2.lineTo(cx - hw2, yy2);
        }
        ctx2.closePath();
        var grad = ctx2.createLinearGradient(0, yBase, 0, yTip);
        grad.addColorStop(0.0, '#8ba884');
        grad.addColorStop(0.45, '#c6dcb8');
        grad.addColorStop(1.0, '#e8f5dd');
        ctx2.fillStyle = grad;
        ctx2.fill();
        ctx2.strokeStyle = 'rgba(130, 48, 52, 0.42)';
        ctx2.lineWidth = 2.0;
        ctx2.stroke();
        // Gân chính & 6 cặp gân lông chim mờ tinh tế
        ctx2.strokeStyle = 'rgba(240, 255, 224, 0.65)';
        ctx2.lineWidth = 2.2;
        ctx2.beginPath();
        ctx2.moveTo(cx, yBase);
        ctx2.lineTo(cx, yTip + 8);
        ctx2.stroke();
        ctx2.lineWidth = 1.1;
        for (var vi = 1; vi <= 6; vi++) {
          var tv = vi / 7.2;
          var yv = yBase - (yBase - yTip) * tv;
          var xv = Math.sin(Math.pow(tv, 0.80) * Math.PI) * 34;
          ctx2.beginPath();
          ctx2.moveTo(cx, yv + 5);
          ctx2.lineTo(cx + xv, yv - 11);
          ctx2.moveTo(cx, yv + 5);
          ctx2.lineTo(cx - xv, yv - 11);
          ctx2.stroke();
        }
        var tex = new THREE.CanvasTexture(cv);
        tex.needsUpdate = true;
        return tex;
      }

      function makeRosePetalTexture() {
        var cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 128;
        var ctx2 = cv.getContext('2d');
        ctx2.clearRect(0, 0, 128, 128);
        ctx2.beginPath();
        ctx2.moveTo(64, 122);
        ctx2.bezierCurveTo(22, 114, 6, 62, 18, 28);
        ctx2.bezierCurveTo(28, 8, 52, 8, 64, 20);
        ctx2.bezierCurveTo(76, 8, 100, 8, 110, 28);
        ctx2.bezierCurveTo(122, 62, 106, 114, 64, 122);
        ctx2.closePath();
        var grad = ctx2.createLinearGradient(0, 122, 0, 10);
        grad.addColorStop(0.0, '#ababab');
        grad.addColorStop(0.32, '#dcdcdc');
        grad.addColorStop(0.75, '#f5f5f5');
        grad.addColorStop(1.0, '#ffffff');
        ctx2.fillStyle = grad;
        ctx2.fill();
        ctx2.strokeStyle = 'rgba(200, 200, 200, 0.35)';
        ctx2.lineWidth = 1.0;
        for (var pvi = -3; pvi <= 3; pvi++) {
          ctx2.beginPath();
          ctx2.moveTo(64, 118);
          ctx2.quadraticCurveTo(64 + pvi * 10, 72, 64 + pvi * 15, 22);
          ctx2.stroke();
        }
        var tex = new THREE.CanvasTexture(cv);
        tex.needsUpdate = true;
        return tex;
      }

      function fillVertexShade(geo, shadeBase, shadeTip, axis) {
        var pos = geo.attributes.position;
        var cols = new Float32Array(pos.count * 3);
        var minV = Infinity, maxV = -Infinity;
        for (var i = 0; i < pos.count; i++) {
          var v = axis === 'y' ? pos.getY(i) : pos.getZ(i);
          if (v < minV) minV = v;
          if (v > maxV) maxV = v;
        }
        var span = Math.max(0.0001, maxV - minV);
        for (var k = 0; k < pos.count; k++) {
          var vv = axis === 'y' ? pos.getY(k) : pos.getZ(k);
          var f = (vv - minV) / span;
          var s = shadeBase + (shadeTip - shadeBase) * f;
          cols[k * 3] = s;
          cols[k * 3 + 1] = s;
          cols[k * 3 + 2] = s;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      }

      function mergeRoseGeos(geoList) {
        var nonIdx = [];
        var totalVerts = 0;
        for (var i = 0; i < geoList.length; i++) {
          var gg = geoList[i].index ? geoList[i].toNonIndexed() : geoList[i];
          if (!gg.attributes.normal) gg.computeVertexNormals();
          totalVerts += gg.attributes.position.count;
          nonIdx.push(gg);
        }
        var posArr = new Float32Array(totalVerts * 3);
        var normArr = new Float32Array(totalVerts * 3);
        var uvArr = new Float32Array(totalVerts * 2);
        var colArr = new Float32Array(totalVerts * 3);
        var vOff = 0;
        for (var j = 0; j < nonIdx.length; j++) {
          var g0 = nonIdx[j];
          var cnt = g0.attributes.position.count;
          posArr.set(g0.attributes.position.array, vOff * 3);
          normArr.set(g0.attributes.normal.array, vOff * 3);
          if (g0.attributes.uv) uvArr.set(g0.attributes.uv.array, vOff * 2);
          if (g0.attributes.color) {
            colArr.set(g0.attributes.color.array, vOff * 3);
          } else {
            for (var c = 0; c < cnt * 3; c++) colArr[vOff * 3 + c] = 1.0;
          }
          vOff += cnt;
        }
        var out = new THREE.BufferGeometry();
        out.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
        out.setAttribute('normal', new THREE.BufferAttribute(normArr, 3));
        out.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
        out.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
        return out;
      }

      function buildRoseLeafletPart(w, l, shadeB, shadeT) {
        var geo = new THREE.PlaneGeometry(w, l, 2, 3);
        geo.translate(0, l * 0.5, 0);
        var pos = geo.attributes.position;
        for (var i = 0; i < pos.count; i++) {
          var x = pos.getX(i), y = pos.getY(i);
          var t = y / l;
          var vFold = Math.abs(x) * 0.24;
          var arch = -Math.pow(t, 1.7) * l * 0.16;
          pos.setZ(i, vFold + arch);
        }
        geo.computeVertexNormals();
        fillVertexShade(geo, shadeB, shadeT, 'y');
        return geo;
      }

      function buildRoseCompoundLeafGeo() {
        var parts = [];
        var specs = [
          { w: 0.044, l: 0.068, x: 0.0, y: 0.072, rz: 0.0, rx: 0.28 },
          { w: 0.036, l: 0.054, x: 0.010, y: 0.046, rz: -1.00, rx: 0.22 },
          { w: 0.036, l: 0.054, x: -0.010, y: 0.046, rz: 1.00, rx: 0.22 },
          { w: 0.028, l: 0.040, x: 0.008, y: 0.022, rz: -1.20, rx: 0.18 },
          { w: 0.028, l: 0.040, x: -0.008, y: 0.022, rz: 1.20, rx: 0.18 }
        ];
        var m = new THREE.Matrix4();
        var e = new THREE.Euler();
        var q = new THREE.Quaternion();
        specs.forEach(function (sp) {
          var lg = buildRoseLeafletPart(sp.w, sp.l, 0.72, 1.0);
          e.set(sp.rx, 0, sp.rz, 'YXZ');
          q.setFromEuler(e);
          m.compose(new THREE.Vector3(sp.x, sp.y, 0), q, new THREE.Vector3(1, 1, 1));
          lg.applyMatrix4(m);
          parts.push(lg);
        });
        // Xoay cả cành lá kép nằm hơi xuôi ngang trục +Z để đón nắng tự nhiên
        var merged = mergeRoseGeos(parts);
        merged.rotateX(Math.PI * 0.34);
        return merged;
      }

      function buildRosePetalPart(w, hP, cupDepth, curlOut, shadeB, shadeT) {
        var geo = new THREE.PlaneGeometry(w, hP, 3, 3);
        geo.translate(0, hP * 0.5, 0);
        var pos = geo.attributes.position;
        for (var i = 0; i < pos.count; i++) {
          var u = pos.getX(i) / (w * 0.5);
          var v = pos.getY(i) / hP;
          var zCup = (1.0 - u * u * 0.85) * cupDepth - Math.pow(Math.max(0, v - 0.65) / 0.35, 1.8) * curlOut;
          pos.setZ(i, -zCup);
        }
        geo.computeVertexNormals();
        fillVertexShade(geo, shadeB, shadeT, 'y');
        return geo;
      }

      function buildCuppedRoseBloomGeo() {
        var parts = [];
        var phiG = 2.39996323; // Góc vàng Fibonacci 137.508°
        var tiers = [
          { n: 4, w: 0.030, h: 0.036, tilt: 0.30, rad: 0.007, cup: 0.009, curl: 0.005, sB: 0.50, sT: 0.68 },
          { n: 6, w: 0.044, h: 0.044, tilt: 0.76, rad: 0.013, cup: 0.012, curl: 0.010, sB: 0.68, sT: 0.88 },
          { n: 6, w: 0.056, h: 0.048, tilt: 1.24, rad: 0.019, cup: 0.010, curl: 0.015, sB: 0.82, sT: 1.00 }
        ];
        var pIdx = 0;
        var m = new THREE.Matrix4();
        var qYaw = new THREE.Quaternion();
        var qTilt = new THREE.Quaternion();
        var q = new THREE.Quaternion();
        var yAxis = new THREE.Vector3(0, 1, 0);
        var xAxis = new THREE.Vector3(1, 0, 0);
        tiers.forEach(function (tr) {
          for (var k = 0; k < tr.n; k++) {
            var ang = pIdx * phiG;
            pIdx++;
            var pg = buildRosePetalPart(tr.w, tr.h, tr.cup, tr.curl, tr.sB, tr.sT);
            qYaw.setFromAxisAngle(yAxis, ang);
            qTilt.setFromAxisAngle(xAxis, tr.tilt);
            q.multiplyQuaternions(qYaw, qTilt);
            var px = Math.sin(ang) * tr.rad;
            var pz = Math.cos(ang) * tr.rad;
            m.compose(new THREE.Vector3(px, 0.0, pz), q, new THREE.Vector3(1, 1, 1));
            pg.applyMatrix4(m);
            parts.push(pg);
          }
        });
        return mergeRoseGeos(parts);
      }

      function buildRoseCalyxGeo() {
        var parts = [];
        var m = new THREE.Matrix4();
        var qYaw = new THREE.Quaternion();
        var qTilt = new THREE.Quaternion();
        var q = new THREE.Quaternion();
        var yAxis = new THREE.Vector3(0, 1, 0);
        var xAxis = new THREE.Vector3(1, 0, 0);
        for (var k = 0; k < 5; k++) {
          var ang = (k / 5) * Math.PI * 2;
          var sg = buildRoseLeafletPart(0.013, 0.032, 0.68, 0.90);
          qYaw.setFromAxisAngle(yAxis, ang);
          qTilt.setFromAxisAngle(xAxis, 1.38);
          q.multiplyQuaternions(qYaw, qTilt);
          m.compose(new THREE.Vector3(Math.sin(ang) * 0.008, -0.004, Math.cos(ang) * 0.008), q, new THREE.Vector3(1, 1, 1));
          sg.applyMatrix4(m);
          parts.push(sg);
        }
        return mergeRoseGeos(parts);
      }

      function buildRoseBudGeo() {
        var parts = [];
        var m = new THREE.Matrix4();
        var qYaw = new THREE.Quaternion();
        var qTilt = new THREE.Quaternion();
        var q = new THREE.Quaternion();
        var yAxis = new THREE.Vector3(0, 1, 0);
        var xAxis = new THREE.Vector3(1, 0, 0);
        for (var k = 0; k < 4; k++) {
          var ang = k * 1.57 + 0.35;
          var bg = buildRosePetalPart(0.022, 0.034, 0.009, 0.002, 0.72, 0.96);
          qYaw.setFromAxisAngle(yAxis, ang);
          qTilt.setFromAxisAngle(xAxis, 0.24);
          q.multiplyQuaternions(qYaw, qTilt);
          m.compose(new THREE.Vector3(Math.sin(ang) * 0.005, 0, Math.cos(ang) * 0.005), q, new THREE.Vector3(1, 1, 1));
          bg.applyMatrix4(m);
          parts.push(bg);
        }
        return mergeRoseGeos(parts);
      }

      var roseWoodMat = new THREE.MeshStandardMaterial({ color: 0x5b4a36, roughness: 0.88 });
      var roseCaneMat = new THREE.MeshStandardMaterial({ color: 0x3f6a2e, roughness: 0.66 });
      var roseLeafMat = new THREE.MeshStandardMaterial({
        map: makeRoseLeafletTexture(),
        color: 0xffffff,
        alphaTest: 0.42,
        side: THREE.DoubleSide,
        roughness: 0.42,
        metalness: 0.04,
        vertexColors: true
      });
      var rosePetalMat = new THREE.MeshStandardMaterial({
        map: makeRosePetalTexture(),
        color: 0xffffff,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
        roughness: 0.56,
        metalness: 0.02,
        vertexColors: true
      });
      var roseCalyxMat = new THREE.MeshStandardMaterial({ color: 0x2e6426, roughness: 0.68, side: THREE.DoubleSide, vertexColors: true });

      var ROSE_LEAF_COLORS = [0x1b4d27, 0x276430, 0x357c3a, 0x4d8e3e, 0x6c6e32];
      var ROSE_BLOOM_COLORS = [0xbe123c, 0xe11d48, 0xdb2777, 0xf472b6, 0xfbcfe8];

      var leafMatrices = [], leafColors = [];
      var bloomMatrices = [], bloomColors = [];
      var budMatrices = [], budColors = [];

      var _tmpMat = new THREE.Matrix4();
      var _tmpPos = new THREE.Vector3();
      var _tmpQuat = new THREE.Quaternion();
      var _tmpScale = new THREE.Vector3();
      var _tmpEuler = new THREE.Euler();
      var _upVec = new THREE.Vector3(0, 1, 0);

      function pushRoseLeaf(x, y, z, rx, ry, rz, sc) {
        _tmpPos.set(x, y, z);
        _tmpEuler.set(rx, ry, rz, 'YXZ');
        _tmpQuat.setFromEuler(_tmpEuler);
        _tmpScale.set(sc, sc, sc);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        leafMatrices.push(_tmpMat.clone());
        leafColors.push(ROSE_LEAF_COLORS[Math.floor(roseRand() * ROSE_LEAF_COLORS.length)]);
      }

      function pushRoseBloom(x, y, z, dirX, dirY, dirZ, sc, colHex) {
        var dir = new THREE.Vector3(dirX, dirY, dirZ);
        if (dir.lengthSq() < 0.0001) dir.set(0, 0.5, 1);
        dir.normalize();
        _tmpQuat.setFromUnitVectors(_upVec, dir);
        _tmpPos.set(x, y, z);
        _tmpScale.set(sc, sc, sc);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        bloomMatrices.push(_tmpMat.clone());
        bloomColors.push(colHex);
      }

      function pushRoseBud(x, y, z, dirX, dirY, dirZ, sc, colHex) {
        var dir = new THREE.Vector3(dirX, dirY, dirZ);
        if (dir.lengthSq() < 0.0001) dir.set(0, 0.6, 1);
        dir.normalize();
        _tmpQuat.setFromUnitVectors(_upVec, dir);
        _tmpPos.set(x, y, z);
        _tmpScale.set(sc, sc, sc);
        _tmpMat.compose(_tmpPos, _tmpQuat, _tmpScale);
        budMatrices.push(_tmpMat.clone());
        budColors.push(colHex);
      }

      function addRoseFoliageAlongCurve(curve, opts) {
        var step = opts.step || 0.09;
        var outX = opts.outX || 0;
        var outZ = opts.outZ || 1;
        var bloomProb = opts.bloomProb || 0.14;
        var budProb = opts.budProb || 0.10;
        var leafScale = opts.leafScale || 1.25;
        var len = curve.getLength();
        var count = Math.max(4, Math.floor(len / step));
        for (var i = 1; i <= count; i++) {
          var u = Math.min(0.99, i / count);
          var pt = curve.getPoint(u);
          var side = (i % 2 === 0) ? 1 : -1;
          var yawBase = Math.atan2(outX, outZ);
          pushRoseLeaf(
            pt.x + (roseRand() - 0.5) * 0.04 + outX * 0.025,
            pt.y + (roseRand() - 0.5) * 0.03,
            pt.z + (roseRand() - 0.5) * 0.04 + outZ * 0.025,
            (roseRand() - 0.35) * 0.65,
            yawBase + side * (0.65 + roseRand() * 0.65),
            (roseRand() - 0.5) * 0.55,
            leafScale * (0.85 + roseRand() * 0.45)
          );
          if (roseRand() < bloomProb) {
            var bCol = ROSE_BLOOM_COLORS[Math.floor(roseRand() * ROSE_BLOOM_COLORS.length)];
            var bSc = 0.78 + roseRand() * 0.40;
            pushRoseBloom(
              pt.x + outX * (0.045 + roseRand() * 0.03),
              pt.y + (roseRand() - 0.3) * 0.03,
              pt.z + outZ * (0.045 + roseRand() * 0.03),
              outX + (roseRand() - 0.5) * 0.5,
              0.25 + roseRand() * 0.55,
              outZ + (roseRand() - 0.5) * 0.5,
              bSc,
              bCol
            );
            if (roseRand() < 0.55) {
              pushRoseBud(
                pt.x + outX * 0.065 + (roseRand() - 0.5) * 0.05,
                pt.y + 0.04,
                pt.z + outZ * 0.065 + (roseRand() - 0.5) * 0.05,
                outX + (roseRand() - 0.5) * 0.4,
                0.55 + roseRand() * 0.35,
                outZ + (roseRand() - 0.5) * 0.4,
                0.85 + roseRand() * 0.35,
                bCol
              );
            }
          } else if (roseRand() < budProb) {
            var bdCol = ROSE_BLOOM_COLORS[Math.floor(roseRand() * ROSE_BLOOM_COLORS.length)];
            pushRoseBud(
              pt.x + outX * 0.04,
              pt.y + 0.02,
              pt.z + outZ * 0.04,
              outX + (roseRand() - 0.5) * 0.4,
              0.45 + roseRand() * 0.45,
              outZ + (roseRand() - 0.5) * 0.4,
              0.85 + roseRand() * 0.35,
              bdCol
            );
          }
        }
      }

      function addRoseBushCluster(cx, yBase, cz, rxSpan, rzSpan, stemCount, outX, outZ, rotY) {
        var angB = rotY || 0;
        var txB = Math.cos(angB), tzB = -Math.sin(angB);
        var nxB = Math.sin(angB), nzB = Math.cos(angB);
        for (var s = 0; s < stemCount; s++) {
          var uSpan = (roseRand() - 0.5) * rxSpan;
          var vSpan = (roseRand() - 0.5) * rzSpan;
          var ox = uSpan * txB + vSpan * nxB;
          var oz = uSpan * tzB + vSpan * nzB;
          var hStem = 0.28 + roseRand() * 0.26;
          var sCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(cx + ox * 0.4, yBase, cz + oz * 0.4),
            new THREE.Vector3(cx + ox * 0.8 + outX * 0.04, yBase + hStem * 0.55, cz + oz * 0.8 + outZ * 0.04),
            new THREE.Vector3(cx + ox + outX * 0.07, yBase + hStem, cz + oz + outZ * 0.07)
          ]);
          vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 8, 0.0045, 5, false), roseCaneMat));
          addRoseFoliageAlongCurve(sCurve, { step: 0.075, outX: outX, outZ: outZ, bloomProb: 0.10, budProb: 0.15, leafScale: 1.15 });
          var tip = sCurve.getPoint(1);
          var tipCol = ROSE_BLOOM_COLORS[Math.floor(roseRand() * ROSE_BLOOM_COLORS.length)];
          pushRoseBloom(tip.x, tip.y + 0.015, tip.z, outX * 0.8 + (roseRand() - 0.5) * 0.4, 0.72, outZ * 0.8 + (roseRand() - 0.5) * 0.4, 0.82 + roseRand() * 0.35, tipCol);
        }
      }

      function buildSlimBalconyPlanter(px, pz, wP, dP, hP, targetX, targetZ, label, cableXs, rotY) {
        var angP = rotY || 0;
        var txB = Math.cos(angP), tzB = -Math.sin(angP);
        var outX = Math.sin(angP), outZ = Math.cos(angP);
        var boxG = new THREE.Group();
        boxG.userData.partName = label;
        boxG.position.set(px, -0.035, pz);
        boxG.rotation.y = angP;
        var legH = 0.04;
        var bodyH = hP - legH - 0.035;
        // 4 chân kê Inox hở 4 cm chống đọng ẩm & thông thoáng rãnh thoát nước
        [[-wP * 0.42, -dP * 0.36], [wP * 0.42, -dP * 0.36], [-wP * 0.42, dP * 0.36], [wP * 0.42, dP * 0.36]].forEach(function (lf) {
          boxG.add(h.createBox(0.032, legH, 0.032, lf[0], legH * 0.5, lf[1], mats.stainless, false));
        });
        boxG.add(h.createBox(wP, bodyH, dP, 0, legH + bodyH * 0.5, 0, mats.pot, true));
        boxG.add(h.createBox(wP + 0.03, 0.035, dP + 0.03, 0, hP - 0.0175, 0, mats.treadCream, true));
        boxG.add(h.createBox(wP - 0.04, 0.024, dP - 0.04, 0, hP - 0.025, 0, mats.richSoil, false));
        // 2 Bát kẹp Inox chống lật khóa lưng bồn cao-mảnh vào thanh lan can sắt phía sau (cao 0,58 m)
        [-wP * 0.32, wP * 0.32].forEach(function (bx) {
          boxG.add(h.createBox(0.032, 0.024, 0.055, bx, hP - 0.14, dP * 0.5 + 0.025, mats.stainless, false));
        });
        vinePergolaGroup.add(boxG);

        // Bụi hoa hồng thấp nở rực ngay trên mặt bồn (xoay khớp hệ trục bồn)
        addRoseBushCluster(px, -0.035 + hP - 0.02, pz, wP * 0.72, dP * 0.58, Math.round(wP / 0.11), outX, outZ, angP);

        if (cableXs && cableXs.length) {
          // 02 dây cáp Inox Ø4 mm căng đứng từ mặt bồn lên thanh giằng pergola tạo bình phong hoa hồng leo riêng tư
          var zCable = pz + dP * 0.5;
          cableXs.forEach(function (cxC, ci) {
            var cabH = 3.12 - (hP - 0.035);
            var cab = h.createCyl(0.004, 0.004, cabH, 6, cxC, (hP - 0.035) + cabH * 0.5, zCable, mats.stainless);
            cab.userData.partName = 'Cáp Inox Ø4 mm dẫn hoa hồng leo tạo màn xanh riêng tư';
            vinePergolaGroup.add(cab);
            for (var cIdx = 0; cIdx < 2; cIdx++) {
              var cPts = [];
              for (var sy = hP - 0.02; sy <= 3.12; sy += 0.34) {
                var ph = sy * 3.8 + ci * 1.6 + cIdx * 2.1;
                cPts.push(new THREE.Vector3(cxC + Math.sin(ph) * 0.042, sy, zCable + Math.cos(ph * 0.9) * 0.028));
              }
              var cCurve = new THREE.CatmullRomCurve3(cPts);
              vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(cCurve, 22, cIdx === 0 ? 0.0095 : 0.006, 6, false), cIdx === 0 ? roseWoodMat : roseCaneMat));
              addRoseFoliageAlongCurve(cCurve, { step: 0.11, outX: outX, outZ: outZ, bloomProb: 0.22, budProb: 0.14, leafScale: 1.25 });
            }
          });
        } else {
          // 3 cành hoa hồng leo hóa gỗ xoắn hữu cơ quanh trụ góc lên giàn pergola (y = 0,68 -> 3,12 m)
          var phaseShift = angP ? 1.05 : 0;
          for (var sIdx = 0; sIdx < 3; sIdx++) {
            var offS = (sIdx - 1) * 0.08;
            var spiralPts = [
              new THREE.Vector3(px + offS * txB, hP - 0.04, pz + offS * tzB),
              new THREE.Vector3((px + targetX) * 0.5 + offS * 0.5 * txB, 0.92, (pz + targetZ) * 0.5 + offS * 0.5 * tzB)
            ];
            for (var sy2 = 1.15; sy2 <= 3.12; sy2 += 0.34) {
              var angS = sy2 * 2.8 + sIdx * 2.09 + phaseShift;
              spiralPts.push(new THREE.Vector3(targetX + Math.cos(angS) * 0.062, sy2, targetZ + Math.sin(angS) * 0.062));
            }
            var trunkCurve = new THREE.CatmullRomCurve3(spiralPts);
            vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 24, sIdx === 0 ? 0.011 : 0.007, 6, false), sIdx === 0 ? roseWoodMat : roseCaneMat));
            addRoseFoliageAlongCurve(trunkCurve, { step: 0.12, outX: outX, outZ: outZ, bloomProb: 0.18, budProb: 0.12, leafScale: 1.22 });
          }
        }
      }

      function buildTriangularCornerPlanter() {
        var tg = new THREE.Group();
        tg.userData.partName = 'Bồn hoa tam giác cố định BH3 góc nhọn ngoài cùng Phòng 2 (650×650×920 mm · Đặt trên dầm CX-V2 · 0% vướng lối đi)';
        // 3 chân kê Inox hở 4 cm trên sàn ban công (y = -0,035)
        [[11.80, 0.58], [11.80, 1.26], [11.48, 0.92]].forEach(function (lf) {
          tg.add(h.createBox(0.036, 0.04, 0.036, lf[0], -0.015, lf[1], mats.stainless, false));
        });
        // Thân bồn tam giác vuông cân 45° CAO 680 mm (đất sâu ~60 cm, ~125 L cho rễ hồng leo!) + viền đá + mặt đất trồng
        tg.add(h.createPolySlab([[11.85, 0.46], [11.85, 1.38], [11.39, 0.92]], 0.605, -0.035 + 0.04, mats.pot, true));
        tg.add(h.createPolySlab([[11.86, 0.44], [11.86, 1.40], [11.37, 0.92]], 0.035, -0.035 + 0.645, mats.treadCream, true));
        tg.add(h.createPolySlab([[11.81, 0.54], [11.81, 1.30], [11.44, 0.92]], 0.025, -0.035 + 0.640, mats.richSoil, false));
        // 2 Bát kẹp Inox chống lật khóa bồn tam giác vào lan can hồi phải (x = 11,88)
        [0.64, 1.20].forEach(function (bz) {
          tg.add(h.createBox(0.055, 0.024, 0.032, 11.875, 0.52, bz, mats.stainless, false));
        });
        vinePergolaGroup.add(tg);

        // Bụi hoa hồng leo nở rực phủ kín mặt tam giác ở cao độ lan can (y = 0,63..1,15 m)
        addRoseBushCluster(11.72, 0.625, 0.92, 0.24, 0.54, 10, -0.7, 0.7);

        // 3 cành hoa hồng leo dẫn từ góc ngoài (11,77; 1,24) sang quấn trụ góc TG-3 (11,88; 1,57) — né hoàn toàn cục nóng ĐH (11,75; 0,81; y=2,16)
        for (var s3 = 0; s3 < 3; s3++) {
          var spPts = [
            new THREE.Vector3(11.77, 0.63, 1.20 + s3 * 0.04),
            new THREE.Vector3(11.84, 0.92, 1.43 + s3 * 0.02)
          ];
          for (var sy3 = 1.18; sy3 <= 3.12; sy3 += 0.34) {
            var ang3 = sy3 * 2.8 + s3 * 2.09;
            spPts.push(new THREE.Vector3(11.88 + Math.cos(ang3) * 0.062, sy3, 1.57 + Math.sin(ang3) * 0.062));
          }
          var c3 = new THREE.CatmullRomCurve3(spPts);
          vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(c3, 24, s3 === 0 ? 0.011 : 0.007, 6, false), s3 === 0 ? roseWoodMat : roseCaneMat));
          addRoseFoliageAlongCurve(c3, { step: 0.12, outX: 0.707, outZ: 0.707, bloomProb: 0.18, budProb: 0.12, leafScale: 1.22 });
        }
      }

      // 1) BH1 — Khu Phòng 1 (góc trái Trục 1, CAO 700 × MẢNH 200 × DÀI 560 mm trên đầu dầm CX-1 — nhiều đất sâu 62 cm, ~65 L!)
      buildSlimBalconyPlanter(0.44, 5.00, 0.56, 0.20, 0.70, 0.14, 5.13, 'Bồn hoa hồng BH1 góc trái Phòng 1 (560×200×700 mm · Đất sâu 62 cm ~65L · Bát kẹp chống lật · Trên đầu dầm CX-1)', null, 0);
      // 2) BH2 — Khu Sảnh giữa / ranh giới P1↔Sảnh (CAO 720 × MẢNH 180 × DÀI 640 mm trên đầu dầm CX-2 — đất sâu 64 cm ~72 L, khe đi 57 cm!)
      buildSlimBalconyPlanter(4.23, 5.01, 0.64, 0.18, 0.72, 4.23, 5.13, 'Bồn hoa hồng BH2 ranh giới P1↔Sảnh (640×180×720 mm · Đất sâu 64 cm ~72L · Bát kẹp chống lật · Khe đi 57 cm)', [4.08, 4.38], 0);
      // 3) BH4 — Góc mũi bên trái trụ TG-2 (mặt ngõ 8m, CAO 720 × MẢNH 180 × DÀI 640 mm · né phễu thu 8,16 · đối diện vòi V-BC2!)
      buildSlimBalconyPlanter(7.76, 5.01, 0.64, 0.18, 0.72, 8.32, 5.13, 'Bồn hoa hồng BH4 góc mũi bên trái trụ TG-2 (640×180×720 mm · Đất sâu 64 cm ~72L · Né phễu 8,16 · Đối diện vòi V-BC2)', null, 0);
      // 4) BH5 — Góc mũi bên phải trụ TG-2 (mặt vát 45° xoay π/4 trên đầu dầm CX-A · ghép đôi đối xứng cùng BH4 ôm cột TG-2!)
      buildSlimBalconyPlanter(8.560, 4.723, 0.64, 0.18, 0.72, 8.32, 5.13, 'Bồn hoa hồng BH5 góc mũi bên phải trụ TG-2 (640×180×720 mm · Xoay 45° trên đầu dầm CX-A · Ghép đôi cùng BH4)', null, Math.PI / 4);
      // 5) BH3 — Khu Phòng 2 (bồn hoa tam giác cố định góc nhọn ngoài cùng CAO 680 mm trên đầu dầm CX-V2 — đất sâu 60 cm ~125 L!)
      buildTriangularCornerPlanter();

      // Hàm dựng GIÀN HOA HỒNG LEO 3D TRÊN KHUNG PERGOLA + CÁC CÀNH RỦ MỀM (arching sprays) TẠO RÈM HOA RIÊNG TƯ
      function buildNaturalFloweringVineGarland(x1, z1, x2, z2, isWestHeavySun) {
        var dx = x2 - x1, dz = z2 - z1;
        var spanL = Math.hypot(dx, dz);
        var ux = dx / spanL, uz = dz / spanL;
        var nx = -uz, nz = ux; // Pháp tuyến hướng ra NGOÀI ban công (mặt ngõ: +Z; mặt vát: +X/+Z)

        var branchRows = isWestHeavySun
          ? [{ y: 3.12, inOff: -0.20 }, { y: 3.08, inOff: 0.02 }, { y: 2.70, inOff: 0.04 }]
          : [{ y: 3.12, inOff: -0.18 }, { y: 3.08, inOff: 0.02 }, { y: 2.70, inOff: 0.04 }];

        branchRows.forEach(function (row, bIdx) {
          var bPts = [];
          var segs = Math.max(8, Math.round(spanL / 0.55));
          for (var si = 0; si <= segs; si++) {
            var frac = si / segs;
            var waveY = Math.sin(frac * Math.PI * 5 + bIdx * 1.4) * 0.045;
            var waveOut = Math.cos(frac * Math.PI * 3 + bIdx) * 0.035;
            bPts.push(new THREE.Vector3(
              x1 + dx * frac + nx * (row.inOff + waveOut),
              row.y + waveY,
              z1 + dz * frac + nz * (row.inOff + waveOut)
            ));
          }
          var bCurve = new THREE.CatmullRomCurve3(bPts);
          vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bCurve, segs * 3, bIdx === 0 ? 0.010 : 0.007, 6, false), bIdx === 0 ? roseWoodMat : roseCaneMat));
          addRoseFoliageAlongCurve(bCurve, {
            step: 0.085,
            outX: nx,
            outZ: nz,
            bloomProb: 0.16,
            budProb: 0.10,
            leafScale: 1.35
          });
        });

        // Các cành hồng rủ uốn cong parabol mềm mại (arching rose sprays) vươn nhẹ ra ngoài & rủ xuống tạo rèm riêng tư
        var nSprays = isWestHeavySun ? 28 : 34;
        for (var ti = 1; ti < nSprays; ti++) {
          var uT = ti / nSprays;
          var r1 = roseRand(), r2 = roseRand();
          var dropLen = isWestHeavySun ? (0.52 + r1 * 0.36) : (0.42 + r1 * 0.28);
          var outReach = 0.08 + r2 * 0.13;
          var tx0 = x1 + dx * uT + nx * 0.03;
          var tz0 = z1 + dz * uT + nz * 0.03;
          var yTopT = 2.74 + (roseRand() - 0.5) * 0.08;
          var sideDrift = (roseRand() - 0.5) * 0.18;
          var sCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(tx0, yTopT, tz0),
            new THREE.Vector3(tx0 + nx * outReach * 0.72 + ux * sideDrift * 0.4, yTopT - dropLen * 0.32, tz0 + nz * outReach * 0.72 + uz * sideDrift * 0.4),
            new THREE.Vector3(tx0 + nx * outReach + ux * sideDrift * 0.85, yTopT - dropLen * 0.72, tz0 + nz * outReach + uz * sideDrift * 0.85),
            new THREE.Vector3(tx0 + nx * (outReach * 0.65) + ux * sideDrift, yTopT - dropLen, tz0 + nz * (outReach * 0.65) + uz * sideDrift)
          ]);
          vinePergolaGroup.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 10, 0.0042, 5, false), roseCaneMat));
          addRoseFoliageAlongCurve(sCurve, {
            step: 0.10,
            outX: nx,
            outZ: nz,
            bloomProb: 0.12,
            budProb: 0.10,
            leafScale: 1.18
          });
          // Chùm 2–3 bông hồng + 1 nụ ở đầu cành rủ
          var tipP = sCurve.getPoint(1);
          var clusterCol = ROSE_BLOOM_COLORS[Math.floor(roseRand() * ROSE_BLOOM_COLORS.length)];
          var nCluster = 2 + (roseRand() > 0.55 ? 1 : 0);
          for (var cb = 0; cb < nCluster; cb++) {
            pushRoseBloom(
              tipP.x + (roseRand() - 0.5) * 0.065 + nx * 0.02,
              tipP.y + (roseRand() - 0.5) * 0.055,
              tipP.z + (roseRand() - 0.5) * 0.065 + nz * 0.02,
              nx + (roseRand() - 0.5) * 0.45,
              -0.18 + roseRand() * 0.45,
              nz + (roseRand() - 0.5) * 0.45,
              0.76 + roseRand() * 0.36,
              clusterCol
            );
          }
          pushRoseBud(
            tipP.x + (roseRand() - 0.5) * 0.05 + nx * 0.03,
            tipP.y - 0.04,
            tipP.z + (roseRand() - 0.5) * 0.05 + nz * 0.03,
            nx,
            -0.35,
            nz,
            0.88 + roseRand() * 0.3,
            clusterCol
          );
        }
      }

      // Vòm HOA HỒNG LEO phủ mát & tạo riêng tư CẢ 2 MẶT BAN CÔNG (mặt tiền vát 45° hướng Tây dày & rủ sâu hơn!):
      buildNaturalFloweringVineGarland(0.14, 5.13, 8.32, 5.13, false);
      buildNaturalFloweringVineGarland(8.32, 5.13, 11.88, 1.57, true);

      // Tạo 4 THREE.InstancedMesh duy nhất (giữ 60 FPS mượt tuyệt đối với hàng nghìn lá kép & hàng trăm bông hồng 3D nhiều lớp!)
      var cTmp = new THREE.Color();
      var leafGeo = buildRoseCompoundLeafGeo();
      var leafInst = new THREE.InstancedMesh(leafGeo, roseLeafMat, leafMatrices.length);
      leafInst.userData.partName = 'Tán lá kép hoa hồng leo 3D (5 lá chét răng cưa có gân bóng)';
      for (var li = 0; li < leafMatrices.length; li++) {
        leafInst.setMatrixAt(li, leafMatrices[li]);
        cTmp.setHex(leafColors[li]);
        leafInst.setColorAt(li, cTmp);
      }
      leafInst.instanceMatrix.needsUpdate = true;
      if (leafInst.instanceColor) leafInst.instanceColor.needsUpdate = true;
      vinePergolaGroup.add(leafInst);

      var bloomGeo = buildCuppedRoseBloomGeo();
      var calyxGeo = buildRoseCalyxGeo();
      var bloomInst = new THREE.InstancedMesh(bloomGeo, rosePetalMat, bloomMatrices.length);
      var calyxInst = new THREE.InstancedMesh(calyxGeo, roseCalyxMat, bloomMatrices.length);
      bloomInst.userData.partName = 'Bông hoa hồng leo 3D (16 cánh xoắn Fibonacci đa tầng: Đỏ nhung, Hồng cánh sen, Hồng phấn, Hồng kem)';
      calyxInst.userData.partName = bloomInst.userData.partName;
      for (var bi2 = 0; bi2 < bloomMatrices.length; bi2++) {
        bloomInst.setMatrixAt(bi2, bloomMatrices[bi2]);
        calyxInst.setMatrixAt(bi2, bloomMatrices[bi2]);
        cTmp.setHex(bloomColors[bi2]);
        bloomInst.setColorAt(bi2, cTmp);
        cTmp.setHex(0xffffff);
        calyxInst.setColorAt(bi2, cTmp);
      }
      bloomInst.instanceMatrix.needsUpdate = true;
      calyxInst.instanceMatrix.needsUpdate = true;
      if (bloomInst.instanceColor) bloomInst.instanceColor.needsUpdate = true;
      if (calyxInst.instanceColor) calyxInst.instanceColor.needsUpdate = true;
      vinePergolaGroup.add(bloomInst, calyxInst);

      var budGeo = buildRoseBudGeo();
      var budInst = new THREE.InstancedMesh(budGeo, rosePetalMat, budMatrices.length);
      budInst.userData.partName = 'Nụ hoa hồng leo 3D đầu cành';
      for (var bui = 0; bui < budMatrices.length; bui++) {
        budInst.setMatrixAt(bui, budMatrices[bui]);
        cTmp.setHex(budColors[bui]);
        budInst.setColorAt(bui, cTmp);
      }
      budInst.instanceMatrix.needsUpdate = true;
      if (budInst.instanceColor) budInst.instanceColor.needsUpdate = true;
      vinePergolaGroup.add(budInst);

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
      var wcP1FloorMesh = h.createBox(1.22, 0.018, 1.86, 3.515, 0.015, 1.07, mats.wcTile, false);
      attachSlabMeta(wcP1FloorMesh, {
        code: 'SAN-WC-P1',
        title: 'Sàn Nhà vệ sinh Phòng 1 Tầng 2 (WC P1)',
        elev: 'Cốt gạch đánh dốc thu phễu: +3,590 → +3,605 m · Gờ đá Granite cửa: +3,645 m',
        elevShort: 'Cốt gạch: +3,590 → +3,605 m',
        stepNote: 'Dốc i = 2% về ga thoát sàn + Gờ đá Granite ngưỡng cửa chắn nước cao +4,5 cm lên +3,645 m',
        thickness: 'Gạch chống trơn 300×300 mm + Chống thấm 2 lớp Sika trên bản BTCT T2',
        zone: 'WC Phòng 1 Tầng 2 (1,22 × 1,86 m)',
        rebar: 'Lớp bảo vệ vùng ẩm ướt a0 = 25–30 mm (TCVN 5574:2018 Bảng 19)',
        sheet2d: 'KT-KC-T2-01 (T2-01) · CN-T2-02 (T2-02)'
      });
      archT2Group.add(wcP1FloorMesh);
      h.addWallBox(archT2Group, 0.11, WC1_H, 1.975, 4.18, WC1_H / 2, 1.1275, mats.wallInner);
      // Vách bên trái WC P1 (x = 2.85, z = 0.14..2.06) xây kín đặc suốt từ sàn lên trần WC1_H (+ vách cổ trần lên 2.86m)
      h.addWallBox(archT2Group, 0.11, WC1_H, 1.975, 2.85, WC1_H / 2, 1.1275, mats.wallInner);
      // Vách trước WC P1 (z = 2.06): Ô CHỜ CỬA NHÔM NVS 1.932 × 758 mm (BAO GỒM CẢ KHUNG) SÁT VÁCH TRÁI (x = 2.920..3.678, tâm 3.299)
      // Đố phải 447 mm (3.678..4.125) · Bản lề mặt trong trái mở gọn áp sát vách trái trống (0% chạm Lavabo)
      h.addWallBox(archT2Group, 0.125, F2_H, 0.11, 2.8575, F2_H / 2, 2.06, mats.wallInner);
      h.addWallBox(archT2Group, 0.557, F2_H, 0.11, 3.9565, F2_H / 2, 2.06, mats.wallInner);
      h.addWallBox(archT2Group, 0.758, F2_H - 1.932, 0.11, 3.299, (F2_H + 1.932) / 2, 2.06, mats.wallInner);

      var wcP1SwingDoor = buildAlumNVSDoorWithTrim(archT2Group, 0.758, 1.932, 0.11, 3.299, 2.06, 0, -1, true, {
        code: 'CĐ-WC-P1',
        title: 'Cửa nhôm Nhà vệ sinh Phòng 1 T2',
        openType: 'Cửa nhôm kính mờ + chớp thoáng mở gọn vào trong',
        size: 'Cao 1.932 × Rộng 758 mm (Bao gồm cả khung — kích thước ô chờ xây dựng)',
        sizeShort: 'Ô chờ cả khung: 1.932×758 mm',
        pos: 'Vách trước WC Phòng 1 T2 (x = 2,920 → 3,678 m · Đố phải 447 mm)',
        sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
      });
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA WC PHÒNG 1 T2 (cao 4,5 cm × rộng 12 cm dưới chân cửa z=2.06)
      archT2Group.add(h.createBox(0.77, 0.045, 0.12, 3.299, 0.0225, 2.06, mats.graniteBlack, true));

      var slideZ = C.T2_SLIDE_DOOR_Z; // 2.82 m (ô cửa đi Phòng 1 z=2.42..3.22, rộng 0,80m đồng bộ Phòng 2, để dành góc tường đặc z=3.22..4.17 rộng 95cm kê Bàn làm việc!)
      var p1DoorW = C.T2_P1_DOOR_W || 0.80;
      var p1DoorZ0 = slideZ - p1DoorW / 2; // 2.42 m
      var p1DoorZ1 = slideZ + p1DoorW / 2; // 3.22 m
      h.addWallBox(archT2Group, 0.11, F2_H, p1DoorZ0 - 2.01, 4.18, F2_H / 2, (2.01 + p1DoorZ0) / 2, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H, 4.17 - p1DoorZ1, 4.18, F2_H / 2, (p1DoorZ1 + 4.17) / 2, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H - 2.15, p1DoorW, 4.18, (F2_H + 2.15) / 2, slideZ, mats.wallInner);
      // CỬA ĐI BẢN LỀ PHÒNG 1 T2 (0,80 × 2,15 m đồng bộ Phòng 2) — BẢN LỀ ĐẶT MẶT NGOÀI SẢNH (x = 4.240) PHÍA BAN CÔNG (z = 3.182), MỞ RA NGOÀI HƯỚNG BAN CÔNG (0% ĂN VÀO WC P1!):
      archT2Group.add(h.createBox(0.126, 2.13, 0.038, 4.18, 1.085, p1DoorZ0 + 0.019, mats.kDoorWhite, true));
      archT2Group.add(h.createBox(0.126, 2.13, 0.038, 4.18, 1.085, p1DoorZ1 - 0.019, mats.kDoorWhite, true));
      archT2Group.add(h.createBox(0.126, 0.038, p1DoorW, 4.18, 2.131, slideZ, mats.kDoorWhite, true));
      var leftSlideDoor = new THREE.Group();
      leftSlideDoor.userData.partName = 'Cửa đi bản lề 1 cánh Phòng 1 T2 (0,80×2,15 m · Đồng bộ Phòng 2 · Mở ra ngoài Sảnh về phía Ban công, 0% ăn vào WC)';
      leftSlideDoor.position.set(4.240, 0.022, p1DoorZ1 - 0.038);
      var p1LeafW = p1DoorW - 0.076;
      var p1LeafH = 2.105;
      var p1LeafCz = -p1LeafW * 0.5;
      // 3 cối bản lề Inox gắn ngoài trục xoay phía Sảnh Giữa
      [0.24, 1.05, 1.86].forEach(function (hy) {
        leftSlideDoor.add(h.createCyl(0.011, 0.011, 0.085, 10, 0, hy, 0, mats.stainless));
      });
      // Khung cánh nhôm trắng + đố ngang giữa + pano nhôm dưới + kính mờ an toàn trên + tay gạt khóa Inox 2 mặt
      leftSlideDoor.add(h.createBox(0.038, p1LeafH, 0.052, -0.015, p1LeafH * 0.5, -0.026, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.038, p1LeafH, 0.052, -0.015, p1LeafH * 0.5, -p1LeafW + 0.026, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.038, 0.054, p1LeafW, -0.015, p1LeafH - 0.027, p1LeafCz, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.038, 0.058, p1LeafW, -0.015, 0.029, p1LeafCz, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.038, 0.046, p1LeafW - 0.104, -0.015, 0.90, p1LeafCz, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.022, 0.82, p1LeafW - 0.104, -0.015, 0.468, p1LeafCz, mats.kDoorWhite, true));
      leftSlideDoor.add(h.createBox(0.014, p1LeafH - 0.977, p1LeafW - 0.104, -0.015, 0.923 + (p1LeafH - 0.977) * 0.5, p1LeafCz, mats.frostedGlass, false));
      leftSlideDoor.add(h.createBox(0.085, 0.022, 0.10, -0.015, 0.96, -p1LeafW + 0.075, mats.stainless, false));
      archT2Group.add(leftSlideDoor);

      // Nóc bê tông WC Phòng 1 (rộng 1,60 m × sâu 2,10 m: x=2.76..4.36, lọt lòng gờ chắn tràn rộng 1,43 m đặt dư thoáng chân đế Bồn ngang Tân Á 1500L F1140!)
      var tankSlabMesh = h.createBox(1.60, 0.12, 2.10, 3.56, WC1_H + 0.06, 1.085, mats.concrete, true);
      attachSlabMeta(tankSlabMesh, {
        code: 'SAN-TEC-T2',
        title: 'Bản sàn BTCT nóc WC Phòng 1 đỡ Téc nước 1500L',
        elev: 'Mặt trên: +6,000 m (+2,400 m từ sàn T2) · Đáy: +5,880 m · Đỉnh gờ chắn tràn: +6,080 m',
        elevShort: 'Mặt trên: +6,000 m (+2,40 m từ sàn T2)',
        stepNote: 'Có gờ be chắn nước 4 phía cao 8 cm lên +6,080 m kèm phễu thu tràn khẩn cấp Ø60',
        thickness: 'Bản BTCT toàn khối dày 120 mm (1,60 × 2,10 m = 3,36 m²)',
        zone: 'Nóc WC Phòng 1 Tầng 2 (gác trên 4 dầm DT-1..4 & trụ CB4–CB6, C3)',
        rebar: 'BT B20 · 2 lớp thép Ø10a150 · a0 = 25–30 mm · Tải téc 1500L ≈ 16,5–17,0 kN [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'CN-T2-02 (T2-02) · KC-MAI-T2-04 (T2-04)'
      });
      wc2SlabsGroup.add(tankSlabMesh);

      // Vách cổ trần dày 7 cm ép sát mép ngoài Phòng 1 (x=2.83) từ mặt sàn nóc WC P1 (2,40m) lên khít đáy trần giả (2,70m) để nhường tối đa chiều rộng lọt lòng cho Téc 1500L!
      var wcP1Spandrel = h.addWallBox(archT2Group, 0.07, 0.30, 1.975, 2.83, 2.40 + 0.15, 1.1275, mats.wallInner);
      h.overheadCutMeshes.push({ obj: wcP1Spandrel, minCutH: 2.35 });

      // THANG SẮT HỘP LEO THĂM BỒN NGANG TÂN Á 1500L F1140 — BẮT ÁP SÁT CỐ ĐỊNH VÀO MẶT TƯỜNG SẢNH GIỮA (x = 4,31 m, z = 1,92..2,28 m):
      // -> Thu gọn chiều cao thang dừng gọn tại cao độ y = 2,64 m (cao hơn mặt sàn Téc 2,40 m đúng 24 cm làm tay vịn bước lên,
      //    nằm gọn dưới nắp thăm trần thạch cao 2,70 m, không còn đoạn thang thừa lơ lửng trên cao!), né Máy giặt (z<=1,87) & Cửa Phòng 1 (z>=2,37)!
      var ladderG = new THREE.Group();
      ladderG.userData.partName = 'Thang sắt hộp áp sát tường Sảnh Giữa leo thăm Bồn ngang Tân Á 1500L F1140 (Bắt cố định vào tường x=4,24m, cao 2,62m)';
      var LAD_BASE = 0.02;
      var LAD_TOP = 2.64;  // Dừng gọn dưới tấm nắp thăm trần thạch cao 2,70m, nhô 24cm trên mặt sàn Téc 2,40m
      var ladH = LAD_TOP - LAD_BASE;
      ladderG.position.set(4.31, 0, 2.10);
      // 2 Thanh đứng chạy dọc theo mặt tường (z = -0.18 & +0.18 -> z = 1.92 & 2.28, áp sát mặt tường x = 4.235 m!)
      ladderG.add(h.createBox(0.030, ladH, 0.036, 0, LAD_BASE + ladH / 2, -0.18, mats.steel, true));
      ladderG.add(h.createBox(0.030, ladH, 0.036, 0, LAD_BASE + ladH / 2, 0.18, mats.steel, true));
      // 9 Bậc thang Inox tròn chống trượt chạy dọc phương Z (bậc trên cùng 2,44 m ngang mặt sàn Téc 2,40 m)
      for (var lr = 0; lr < 9; lr++) {
        var ry = 0.28 + lr * 0.27;
        if (ry <= LAD_TOP - 0.06) {
          var rung = h.createCyl(0.013, 0.013, 0.36, 10, 0, ry, 0, mats.stainless);
          rung.rotation.x = Math.PI / 2;
          ladderG.add(rung);
        }
      }
      // 4 Cặp bát bản mã thép neo cứng trực tiếp thân thang vào tường gạch & mép dầm sàn Téc x = 4,235 m (ở các cao độ 0,15m; 1,05m; 1,85m & 2,34m)
      [0.15, 1.05, 1.85, 2.34].forEach(function (py) {
        ladderG.add(h.createBox(0.08, 0.032, 0.032, -0.04, py, -0.18, mats.trussSteel, true));
        ladderG.add(h.createBox(0.08, 0.032, 0.032, -0.04, py, 0.18, mats.trussSteel, true));
      });
      // Tay nắm an toàn Inox ở đỉnh thang (y = 2,60 m) giúp bước từ thang vào sàn thao tác Bồn ngang 1500L cực an toàn
      ladderG.add(h.createBox(0.18, 0.024, 0.024, -0.09, 2.60, -0.18, mats.stainless, false));
      // Lan can tay vịn bảo vệ mặt trước sàn BTCT đặt Bồn ngang Tân Á 1500L F1140 (y = 2,40 -> 2,96 m, chừa lối bước vào từ thang sát tường phải)
      archT2Group.add(h.createBox(1.02, 0.032, 0.032, 3.38, WC1_H + 0.12 + 0.56, 2.04, mats.stainless, true));
      archT2Group.add(h.createCyl(0.014, 0.014, 0.56, 8, 2.90, WC1_H + 0.12 + 0.28, 2.04, mats.stainless));
      archT2Group.add(h.createCyl(0.014, 0.014, 0.56, 8, 3.86, WC1_H + 0.12 + 0.28, 2.04, mats.stainless));
      archT2Group.add(ladderG);

      // Tường, nền gạch & CỬA NHÔM NVS SỐ 3 (0,65 × 1,98 m + Viền bo 2,5 phân ở 3 cạnh) lắp cho WC Phòng 2
      var p2DoorZ = C.T2_P2_DOOR_Z || 3.10; // 3.10 m (ô cửa đi Phòng 2 z=2.70..3.50, rộng 0,80m, né đỉnh thang Vế 2 z=2.58m tới 12 cm!)
      var p2DoorW = C.T2_P2_DOOR_W || 0.80;
      var p2DoorZ0 = p2DoorZ - p2DoorW / 2; // 2.70 m
      var p2DoorZ1 = p2DoorZ + p2DoorW / 2; // 3.50 m
      h.addWallBox(archT2Group, 0.11, F2_H, p2DoorZ0 - 0.14, 6.26, F2_H / 2, (0.14 + p2DoorZ0) / 2, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H, 4.17 - p2DoorZ1, 6.26, F2_H / 2, (p2DoorZ1 + 4.17) / 2, mats.wallInner);
      h.addWallBox(archT2Group, 0.11, F2_H - 2.15, p2DoorW, 6.26, (F2_H + 2.15) / 2, p2DoorZ, mats.wallInner);
      // CỬA ĐI BẢN LỀ PHÒNG 2 T2 (0,80 × 2,15 m) — BẢN LỀ ĐẶT MẶT NGOÀI SẢNH (x = 6.200) PHÍA BAN CÔNG (z = 3.462), MỞ RA NGOÀI HƯỚNG BAN CÔNG, KHÔNG VƯỚNG CẦU THANG!
      archT2Group.add(h.createBox(0.126, 2.13, 0.038, 6.26, 1.085, p2DoorZ0 + 0.019, mats.kDoorWhite, true));
      archT2Group.add(h.createBox(0.126, 2.13, 0.038, 6.26, 1.085, p2DoorZ1 - 0.019, mats.kDoorWhite, true));
      archT2Group.add(h.createBox(0.126, 0.038, p2DoorW, 6.26, 2.131, p2DoorZ, mats.kDoorWhite, true));
      var rightSlideDoor = new THREE.Group();
      rightSlideDoor.userData.partName = 'Cửa đi bản lề 1 cánh Phòng 2 T2 (0,80×2,15 m · Mở ra ngoài Sảnh về phía Ban công, né đỉnh thang 12 cm)';
      rightSlideDoor.position.set(6.200, 0.022, p2DoorZ1 - 0.038);
      var p2LeafW = p2DoorW - 0.076;
      var p2LeafH = 2.105;
      var p2LeafCz = -p2LeafW * 0.5;
      // 3 cối bản lề Inox gắn ngoài trục xoay phía Sảnh Giữa
      [0.24, 1.05, 1.86].forEach(function (hy) {
        rightSlideDoor.add(h.createCyl(0.011, 0.011, 0.085, 10, 0, hy, 0, mats.stainless));
      });
      // Khung cánh nhôm trắng + đố ngang giữa + pano nhôm dưới + kính mờ an toàn trên + tay gạt khóa Inox 2 mặt
      rightSlideDoor.add(h.createBox(0.038, p2LeafH, 0.052, 0.015, p2LeafH * 0.5, -0.026, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.038, p2LeafH, 0.052, 0.015, p2LeafH * 0.5, -p2LeafW + 0.026, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.038, 0.054, p2LeafW, 0.015, p2LeafH - 0.027, p2LeafCz, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.038, 0.058, p2LeafW, 0.015, 0.029, p2LeafCz, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.038, 0.046, p2LeafW - 0.104, 0.015, 0.90, p2LeafCz, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.022, 0.82, p2LeafW - 0.104, 0.015, 0.468, p2LeafCz, mats.kDoorWhite, true));
      rightSlideDoor.add(h.createBox(0.014, p2LeafH - 0.977, p2LeafW - 0.104, 0.015, 0.923 + (p2LeafH - 0.977) * 0.5, p2LeafCz, mats.frostedGlass, false));
      rightSlideDoor.add(h.createBox(0.085, 0.022, 0.10, 0.015, 0.96, -p2LeafW + 0.075, mats.stainless, false));
      archT2Group.add(rightSlideDoor);

      var wcP2FloorMesh = h.createBox(0.97, 0.018, 1.85, 6.80, 0.015, 1.08, mats.wcTile, false);
      attachSlabMeta(wcP2FloorMesh, {
        code: 'SAN-WC-P2',
        title: 'Sàn Nhà vệ sinh Phòng 2 Tầng 2 (WC P2)',
        elev: 'Cốt gạch đánh dốc thu phễu: +3,590 → +3,605 m · Gờ đá Granite cửa: +3,645 m',
        elevShort: 'Cốt gạch: +3,590 → +3,605 m',
        stepNote: 'Dốc i = 2% về ga thoát sàn + Gờ đá Granite ngưỡng cửa chắn nước cao +4,5 cm lên +3,645 m',
        thickness: 'Gạch chống trơn 300×300 mm + Chống thấm 2 lớp Sika trên bản BTCT T2',
        zone: 'WC Phòng 2 Tầng 2 (0,97 × 1,85 m)',
        rebar: 'Lớp bảo vệ vùng ẩm ướt a0 = 25–30 mm (TCVN 5574:2018 Bảng 19)',
        sheet2d: 'KT-KC-T2-01 (T2-01) · CN-T2-02 (T2-02)'
      });
      archT2Group.add(wcP2FloorMesh);
      h.addWallBox(archT2Group, 0.11, WC2_H, 1.945, 7.34, WC2_H / 2, 1.1125, mats.wallInner);
      h.addWallBox(archT2Group, 0.217, WC2_H, 0.11, 6.4185, WC2_H / 2, 2.03, mats.wallInner);
      h.addWallBox(archT2Group, 0.758, WC2_H - 2.005, 0.11, 6.906, (WC2_H + 2.005) / 2, 2.03, mats.wallInner);
      var wc2RoofSlabMesh = h.createBox(1.08, 0.10, 1.95, 6.83, WC2_H + 0.05, 1.11, mats.concrete, true);
      attachSlabMeta(wc2RoofSlabMesh, {
        code: 'SAN-TRAN-WC2',
        title: 'Bản sàn BTCT trần nóc WC Phòng 2 Tầng 2',
        elev: 'Mặt trên: +6,180 m (+2,580 m từ sàn T2) · Đáy: +6,080 m',
        elevShort: 'Mặt trên: +6,180 m (+2,58 m từ sàn T2)',
        stepNote: 'Vách cổ trần xây kín 12 cm từ +6,180 m lên khít đáy trần giả T2 (+6,300 m)',
        thickness: 'Bản BTCT dày 100 mm (1,08 × 1,95 m)',
        zone: 'Trần nóc khối WC Phòng 2 Tầng 2 (không lắp trần giả bên trong)',
        rebar: 'BT B20 · Thép cấu tạo Ø8a150–200 · a0 = 20–25 mm (TCVN 5574:2018)',
        sheet2d: 'KT-KC-T2-01 (T2-01) · KC-MAI-T2-04 (T2-04)'
      });
      wc2SlabsGroup.add(wc2RoofSlabMesh);
      // Vách cổ trần xây kín 12 cm từ mặt trên trần bê tông WC P2 (2,58m) lên khít đáy trần giả Phòng 2 (2,70m) để đứng trong Phòng 2 kín khít, không nhô vượt tấm trần!
      var wcP2SpandrelR = h.addWallBox(archT2Group, 0.11, 0.12, 1.945, 7.34, WC2_H + 0.10 + 0.06, 1.1125, mats.wallInner);
      var wcP2SpandrelF = h.addWallBox(archT2Group, 1.08, 0.12, 0.11, 6.83, WC2_H + 0.10 + 0.06, 2.03, mats.wallInner);
      h.overheadCutMeshes.push({ obj: wcP2SpandrelR, minCutH: 2.45 }, { obj: wcP2SpandrelF, minCutH: 2.45 });

      // CỬA WC PHÒNG 2 (Ô CHỜ CẢ KHUNG 2.005 × 758 mm: x = 6.527..7.285, tâm 6.906) MỞ GỌN VÀO TRONG ÁP SÁT VÁCH PHẢI TRỐNG (x = 7.285), 0% chạm Lavabo nhỏ (z=1.36)!
      var wcP2SwingDoor = buildAlumNVSDoorWithTrim(archT2Group, 0.758, 2.005, 0.11, 6.906, 2.03, 0, 1, true, {
        code: 'CĐ-WC-P2',
        title: 'Cửa nhôm Nhà vệ sinh Phòng 2 T2',
        openType: 'Cửa nhôm kính mờ + chớp thoáng mở gọn vào trong',
        size: 'Cao 2.005 × Rộng 758 mm (Bao gồm cả khung — kích thước ô chờ xây dựng)',
        sizeShort: 'Ô chờ cả khung: 2.005×758 mm',
        pos: 'Vách trước WC Phòng 2 T2 (x = 6,527 → 7,285 m · Đố trái 212 mm)',
        sheet2d: 'KT-KC-T2-01 (Tờ 01 bộ T2)'
      });
      // GỜ ĐÁ GRANITE CHẮN NƯỚC TRÀN CỬA WC PHÒNG 2 T2 (cao 4,5 cm × rộng 12 cm dưới chân cửa z=2.03)
      archT2Group.add(h.createBox(0.77, 0.045, 0.12, 6.906, 0.0225, 2.03, mats.graniteBlack, true));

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
        sideDoorLeaf: sideDoorLeaf,
        wc1SwingDoor: wc1SwingDoor,
        wcP1SwingDoor: wcP1SwingDoor,
        wcP2SwingDoor: wcP2SwingDoor,
        leftSlideDoor: leftSlideDoor,
        rightSlideDoor: rightSlideDoor,
        kSlideRight: kSlideRight,
        winLivingSlideL: winLivingSlideL,
        winLivingSlideR: winLivingSlideR,
        f2WoodDoorL: f2WoodDoorL,
        f2WoodDoorR: f2WoodDoorR,
        balconySwingDoors: balconySwingDoors,
        swingWindows: swingWindows,
        awningWindows: awningWindows,
        horizSlideWindows: horizSlideWindows,
        vertSlideWindows: vertSlideWindows,
        horizMainSlideDoors: horizMainSlideDoors,
        wcTargets: [
          wc1SwingDoor._wrapGroup || wc1SwingDoor,
          wcP1SwingDoor._wrapGroup || wcP1SwingDoor,
          wcP2SwingDoor._wrapGroup || wcP2SwingDoor
        ],
        mainTargets: [
          frontSlideL, frontSlideR,
          sideDoorLeaf, leftSlideDoor, rightSlideDoor
        ].concat(mainDoorTargets),
        windowTargets: windowTargets
      };
    }
  };
})(window.House3D);
