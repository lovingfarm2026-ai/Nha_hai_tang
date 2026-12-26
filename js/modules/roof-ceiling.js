/**
 * MÔ-ĐUN HỆ TRẦN THẢ THẠCH CAO 600×600 & HỆ KHUNG THÉP MÁI TÔN (ROOF & SUSPENDED CEILING):
 * A. Hệ Trần thả thạch cao 600×600 mm Tầng 2 (cao độ +2,70 m so với sàn T2):
 *    - Thanh V viền tường (20×20 mm) bo chu vi Phòng 1, Sảnh Giữa, Phòng 2 (cắt vát 45°) & 2 phòng WC.
 *    - Khung xương chữ T nổi: Thanh chính Main Tee (@1,20 m) + Thanh phụ Cross Tee (@0,60 m) chia lưới chuẩn 600×600 mm.
 *    - Tấm thạch cao 600×600×9 mm đặt lọt từng ô (cắt vát chính xác sát tường mặt tiền 45°, có thể ẩn riêng tấm để soi khung).
 *    - Hệ xà gồ phụ treo trần (30×60), ty treo ren M6 (@1,20 m) & thanh giằng xiên 45° chống rung/nhấc trần khi gió bão.
 * B. Hệ Khung Sắt Thép Đỡ Mái Tôn & Giằng Mái Chống Bão:
 *    - Dầm/giằng khóa đỉnh tường bao Tầng 2 liên kết đầu cột.
 *    - 6 Vì kèo thép hộp mạ kẽm (50×100 mm) có trụ thu hồi sau, thanh cánh thượng dốc 9,6%, thanh đáy, thanh chống bụng tam giác
 *      và tay chống xiên đỡ công-xôn mái đua ban công 0,90 m (né hoàn toàn Téc nước Inox 1500L!).
 *    - 8 Hàng xà gồ thép hộp mạ kẽm (40×80 mm @720 mm) cắt chuẩn biên vát 45°.
 *    - Hệ giằng chéo chữ X chống bão trong mặt phẳng mái & giằng dọc khóa đỉnh kèo.
 *    - Tấm lợp mái tôn xốp PU 3 lớp có gân sóng nổi, diềm úp nóc & máng xối thu nước mưa.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  // Cắt đa giác lồi theo nửa mặt phẳng x + z <= limit (dùng cho góc vát 45° Phòng 2, Tầng 1 & Mái)
  function clipPolySumXZ(poly, limit) {
    var out = [];
    var n = poly.length;
    for (var i = 0; i < n; i++) {
      var a = poly[i];
      var b = poly[(i + 1) % n];
      var da = (a[0] + a[1]) - limit;
      var db = (b[0] + b[1]) - limit;
      if (da <= 0) out.push(a);
      if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
        var t = da / (da - db);
        out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
      }
    }
    return out;
  }

  // Trừ các hình chữ nhật loại trừ [hx0, hx1, hz0, hz1] ra khỏi hình chữ nhật [ax, bx, az, bz]
  function subtractRects(rect, holes) {
    var list = [rect];
    for (var hi = 0; hi < holes.length; hi++) {
      var hole = holes[hi];
      var nextList = [];
      for (var ri = 0; ri < list.length; ri++) {
        var r = list[ri];
        var ax = r[0], bx = r[1], az = r[2], bz = r[3];
        var hx0 = hole[0], hx1 = hole[1], hz0 = hole[2], hz1 = hole[3];
        if (bx <= hx0 || ax >= hx1 || bz <= hz0 || az >= hz1) {
          nextList.push(r);
          continue;
        }
        if (az < hz0) nextList.push([ax, bx, az, hz0]);
        if (bz > hz1) nextList.push([ax, bx, hz1, bz]);
        var cz0 = Math.max(az, hz0);
        var cz1 = Math.min(bz, hz1);
        if (ax < hx0) nextList.push([ax, hx0, cz0, cz1]);
        if (bx > hx1) nextList.push([hx1, bx, cz0, cz1]);
      }
      list = nextList;
    }
    return list;
  }

  // Trừ các đoạn [c0, c1] ra khỏi đoạn thẳng 1D [segStart, segEnd]
  function subtractIntervals(segStart, segEnd, cuts) {
    var segs = [[segStart, segEnd]];
    for (var ci = 0; ci < cuts.length; ci++) {
      var c0 = cuts[ci][0], c1 = cuts[ci][1];
      var next = [];
      for (var si = 0; si < segs.length; si++) {
        var a = segs[si][0], b = segs[si][1];
        if (b <= c0 || a >= c1) {
          next.push([a, b]);
        } else {
          if (a < c0) next.push([a, c0]);
          if (b > c1) next.push([c1, b]);
        }
      }
      segs = next;
    }
    return segs.filter(function (s) { return (s[1] - s[0]) > 0.05; });
  }

  ns.modules.roofCeiling = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var g = ctx.groups;

      var F2_H = C.F2_H; // 3.15 m (đỉnh tường chính T2 tính từ mặt sàn T2)
      var CEIL_T1_H = C.CEIL_T1_H || 3.00; // Cao độ thông thủy trần thả thạch cao 600×600 Tầng 1 (+3,00 m từ sàn T1)
      var CEIL_H = C.CEIL_T2_H || 2.70;    // Cao độ mặt trần thả thạch cao 600×600 Tầng 2
      var SLOPE = 0.215; // Độ dốc mái chính 21,5% (~12,1°) nâng cao đỉnh mái lên 4,36m -> cách đỉnh Téc 1500L từ 38–54 cm cực thoáng, không bao giờ cấn kích!
      var Z_EAVE = 5.21;
      var X_CORNER_EAVE = 8.36;
      var CHAMFER_SUM = X_CORNER_EAVE + Z_EAVE; // 13.57 m (đường diềm mái ngang mặt tiền vát 45° đều ở cùng cao độ Y_EAVE_TRUSS!)
      var X_HIP_APEX = 7.18;                    // Đỉnh sống nóc chéo tại Trục 3 (7.18, 0.00) nối xuống góc (8.36, 5.21) y hệt ảnh thực tế!
      var Y_EAVE_TRUSS = F2_H + 0.09;           // 3.24 m tại toàn bộ diềm trước ngõ 8m VÀ diềm mặt tiền vát 45°
      var Y_RIDGE_TRUSS = Y_EAVE_TRUSS + Z_EAVE * SLOPE; // ~4.360 m tại đỉnh tường hậu Trục B (cao hơn đỉnh Téc 1500L tới 75 cm tại Trục B và 38–54 cm tại thân Téc!)

      // Mặt mái 1 (nghiêng về ngõ 8m) & Mặt mái 2 (vát nghiêng xuống mặt tiền 45° tạo hiệu ứng 2 mái giao nhau tại sống nóc chéo)
      function yPlane1(z) {
        return Y_EAVE_TRUSS + (Z_EAVE - z) * SLOPE;
      }
      function yPlane2(x, z) {
        return Y_EAVE_TRUSS + (Y_RIDGE_TRUSS - Y_EAVE_TRUSS) * ((CHAMFER_SUM - (x + z)) / (CHAMFER_SUM - X_HIP_APEX));
      }
      function yTrussTopAtXZ(x, z) {
        return Math.min(yPlane1(z), yPlane2(x, z));
      }
      function yTrussTopAt(z) {
        return yPlane1(z);
      }
      // Đường sống nóc chéo phân thủy: từ (X_HIP_APEX=7.18, z=0.00) đến (X_CORNER_EAVE=8.36, z=5.21)
      function xHipAtZ(z) {
        return X_HIP_APEX + (X_CORNER_EAVE - X_HIP_APEX) * (z / Z_EAVE);
      }

      // Nhóm trong tọa độ Tầng 1 & Tầng 2
      var ceilT1GridGroup = g.ceilT1GridGroup;   // Khung xương chữ T + V viền tường + Ty treo + Giằng chống rung trần T1 (+3,00 m)
      var ceilT1TilesGroup = g.ceilT1TilesGroup; // Các tấm thạch cao 600×600 Tầng 1 (+3,00 m)
      var ceilGridGroup = g.ceilGridGroup;     // Khung xương chữ T + V viền tường + Ty treo + Giằng chống rung trần T2
      var ceilTilesGroup = g.ceilTilesGroup;   // Các tấm thạch cao 600×600 T2 (có thể tắt riêng để soi khung xương)
      var roofFrameGroup = g.roofFrameGroup;   // Hệ vì kèo thép hộp, xà gồ, giằng chữ X chống bão
      var roofSheetGroup = g.roofSheetGroup;   // Tấm lợp mái tôn sóng PU & máng xối

      function addMember3D(parent, x1, y1, z1, x2, y2, z2, radiusOrW, hBox, mat, isBox) {
        var p1 = new THREE.Vector3(x1, y1, z1);
        var p2 = new THREE.Vector3(x2, y2, z2);
        var dir = new THREE.Vector3().subVectors(p2, p1);
        var len = dir.length();
        if (len < 0.01) return null;
        if (!isBox) {
          var tube = h.createSegmentTube(p1, p2, radiusOrW, mat);
          parent.add(tube);
          return tube;
        }
        var m = new THREE.Mesh(new THREE.BoxGeometry(radiusOrW, hBox, len), mat);
        m.position.copy(p1).add(p2).multiplyScalar(0.5);
        m.lookAt(p2);
        h.addEdges(m, 24);
        parent.add(m);
        return m;
      }

      // =====================================================================
      // A0. HỆ TRẦN THẢ THẠCH CAO KIỂU TẤM 600×600 MM TẦNG 1 (CAO ĐỘ THÔNG THỦY +3,00 M SO VỚI MẶT SÀN T1)
      //     - Phủ toàn bộ Phòng khách, Khu để xe, Hành lang & Khu Bếp – Ăn trên 1 lưới thống nhất gốc (0, 0).
      //     - Loại trừ sạch sẽ 2 vùng không lắp trần thả:
      //       1) WC Tầng 1 [0.00..1.65, 0.00..1.41] (dùng trần bê tông chống thấm)
      //       2) Ô thông tầng Cầu thang chữ U [ST_X0..ST_X1, 0.00..ST_Z1] (đảm bảo tĩnh không thông thoáng)
      // =====================================================================
      function buildT1Ceiling600() {
        if (!ceilT1GridGroup || !ceilT1TilesGroup) return;
        var xMin = 0.12, xMax = 11.88;
        var zMin = 0.12, zMax = 4.19;
        var CHAMFER_INNER_T1 = 12.12;
        var step = 0.60;
        var wcHole = [0.00, 1.65, 0.00, 1.41];
        var stairHole = [C.ST_X0, C.ST_X1, 0.00, C.ST_Z1];
        var holes = [wcHole, stairHole];
        var yTopT1 = C.F1_H - 0.16; // Mặt dưới bản sàn BTCT T2 (~3,44 m)

        function isInsideExclusion(px, pz) {
          return (px > wcHole[0] && px < wcHole[1] && pz > wcHole[2] && pz < wcHole[3]) ||
                 (px > stairHole[0] && px < stairHole[1] && pz > stairHole[2] && pz < stairHole[3]);
        }

        // 1. Các tấm thạch cao thả 600×600×9 mm Tầng 1
        for (var gx = 0; gx < xMax - 0.01; gx += step) {
          for (var gz = 0; gz < zMax - 0.01; gz += step) {
            var ax = Math.max(xMin + 0.012, gx + 0.014);
            var bx = Math.min(xMax - 0.012, gx + step - 0.014);
            var az = Math.max(zMin + 0.012, gz + 0.014);
            var bz = Math.min(zMax - 0.012, gz + step - 0.014);
            if (bx - ax < 0.04 || bz - az < 0.04) continue;

            var subRects = subtractRects([ax, bx, az, bz], holes);
            for (var si = 0; si < subRects.length; si++) {
              var sr = subRects[si];
              if (sr[1] - sr[0] < 0.04 || sr[3] - sr[2] < 0.04) continue;
              var rectPoly = [[sr[0], sr[2]], [sr[1], sr[2]], [sr[1], sr[3]], [sr[0], sr[3]]];
              var finalPoly = clipPolySumXZ(rectPoly, CHAMFER_INNER_T1 - 0.015);
              if (finalPoly.length < 3) continue;
              var tileMesh = h.createPolySlab(finalPoly, 0.012, CEIL_T1_H + 0.004, mats.ceilTile, true);
              tileMesh.userData.partName = 'Tấm thạch cao thả 600×600×9mm Tầng 1 (Cao độ +3,00 m so với sàn T1)';
              ceilT1TilesGroup.add(tileMesh);
            }
          }
        }

        // 2. Thanh xương chữ T theo phương X (Thanh phụ Cross Tee @0,60 m)
        for (var rz = step; rz <= zMax + 0.005; rz += step) {
          if (rz < zMin + 0.02 || rz > zMax - 0.02) continue;
          var sxMax = Math.min(xMax, CHAMFER_INNER_T1 - rz);
          if (sxMax - xMin <= 0.05) continue;
          var xCuts = [];
          if (rz < wcHole[3] - 0.01) xCuts.push([wcHole[0], wcHole[1]]);
          if (rz < stairHole[3] - 0.01) xCuts.push([stairHole[0], stairHole[1]]);
          var xSegs = subtractIntervals(xMin, sxMax, xCuts);
          for (var xi = 0; xi < xSegs.length; xi++) {
            var s0 = xSegs[xi][0], s1 = xSegs[xi][1];
            var barX = h.createBox(s1 - s0, 0.032, 0.024, (s0 + s1) * 0.5, CEIL_T1_H + 0.016, rz, mats.ceilTee, false);
            barX.userData.partName = 'Thanh xương chữ T phụ (Cross Tee) trần thả Tầng 1 (+3,00 m)';
            ceilT1GridGroup.add(barX);
          }
        }

        // 3. Thanh xương chữ T theo phương Z (Main Tee @1,20 m & Cross Tee @0,60 m) + Ty treo M6 + Tăng đơ + Giằng 45°
        var idxX = 0;
        for (var rx = step; rx <= xMax + 0.005; rx += step) {
          idxX++;
          if (rx < xMin + 0.02 || rx > xMax - 0.02) continue;
          var szMax = Math.min(zMax, CHAMFER_INNER_T1 - rx);
          if (szMax - zMin <= 0.05) continue;
          var zCuts = [];
          if (rx < wcHole[1] - 0.01) zCuts.push([wcHole[2], wcHole[3]]);
          if (rx > stairHole[0] + 0.01 && rx < stairHole[1] - 0.01) zCuts.push([stairHole[2], stairHole[3]]);
          var zSegs = subtractIntervals(zMin, szMax, zCuts);
          var isMainTee = (idxX % 2 === 0);
          var hBarZ = isMainTee ? 0.038 : 0.028;

          for (var zi = 0; zi < zSegs.length; zi++) {
            var zs0 = zSegs[zi][0], zs1 = zSegs[zi][1];
            var barZ = h.createBox(0.024, hBarZ, zs1 - zs0, rx, CEIL_T1_H + hBarZ * 0.5, (zs0 + zs1) * 0.5, mats.ceilTee, false);
            barZ.userData.partName = isMainTee
              ? 'Thanh xương chính (Main Tee @1,20m) trần thả Tầng 1 (+3,00 m)'
              : 'Thanh xương phụ (Cross Tee) trần thả Tầng 1 (+3,00 m)';
            ceilT1GridGroup.add(barZ);

            if (isMainTee && rx > xMin + 0.15 && rx < xMax - 0.15) {
              for (var hz = zs0 + 0.50; hz < zs1 - 0.18; hz += 1.20) {
                var rodLen = yTopT1 - (CEIL_T1_H + 0.03);
                if (rodLen > 0.08) {
                  var rod = h.createCyl(0.005, 0.005, rodLen, 6, rx, CEIL_T1_H + 0.03 + rodLen * 0.5, hz, mats.hangerRod);
                  rod.userData.partName = 'Ty treo ren M6 trần thả Tầng 1 (Neo sàn BTCT T2)';
                  ceilT1GridGroup.add(rod);
                  ceilT1GridGroup.add(h.createBox(0.018, 0.045, 0.018, rx, CEIL_T1_H + 0.14, hz, mats.braceRod, false));
                }
              }
              var midZ = (zs0 + zs1) * 0.5;
              if (zs1 - zs0 > 1.40 && (rx + midZ < CHAMFER_INNER_T1 - 0.35) && !isInsideExclusion(rx - 0.28, midZ) && !isInsideExclusion(rx + 0.28, midZ)) {
                addMember3D(ceilT1GridGroup, rx, CEIL_T1_H + 0.03, midZ, rx + 0.28, yTopT1, midZ, 0.016, 0.016, mats.braceRod, true);
                addMember3D(ceilT1GridGroup, rx, CEIL_T1_H + 0.03, midZ, rx - 0.28, yTopT1, midZ, 0.016, 0.016, mats.braceRod, true);
              }
            }
          }
        }

        // 4. Thanh V viền tường (20×20 mm) chạy dọc tường bao, tường WC T1 & mép lỗ cầu thang
        var vBarY = CEIL_T1_H + 0.012;
        [
          [0.022, 0.024, 4.19 - 1.41, 0.12, vBarY, (1.41 + 4.19) * 0.5],           // Tường trái Trục 1 (ngoài WC1)
          [4.34 - 1.65, 0.024, 0.022, (1.65 + 4.34) * 0.5, vBarY, 0.12],           // Tường hậu Trục B (WC1 -> Cầu thang)
          [11.88 - 6.20, 0.024, 0.022, (6.20 + 11.88) * 0.5, vBarY, 0.12],         // Tường hậu Trục B (Cầu thang -> Trục 4)
          [7.93 - 0.12, 0.024, 0.022, (0.12 + 7.93) * 0.5, vBarY, 4.19],           // Tường mặt ngõ 8m Trục A
          [0.022, 0.024, 0.24 - 0.12, 11.88, vBarY, (0.12 + 0.24) * 0.5],          // Tường ngắn góc phải
          [0.022, 0.024, 1.41 - 0.12, 1.65, vBarY, (0.12 + 1.41) * 0.5],           // Vách phải WC T1
          [1.65 - 0.12, 0.024, 0.022, (0.12 + 1.65) * 0.5, vBarY, 1.41],           // Vách trước WC T1
          [0.022, 0.024, 2.58 - 0.12, 4.34, vBarY, (0.12 + 2.58) * 0.5],           // Mép trái ô cầu thang
          [6.20 - 4.34, 0.024, 0.022, (4.34 + 6.20) * 0.5, vBarY, 2.58],           // Mép trước ô cầu thang
          [0.022, 0.024, 2.58 - 0.12, 6.20, vBarY, (0.12 + 2.58) * 0.5]            // Mép phải ô cầu thang
        ].forEach(function (vb) {
          var vMesh = h.createBox(vb[0], vb[1], vb[2], vb[3], vb[4], vb[5], mats.purlinGalv, false);
          vMesh.userData.partName = 'Thanh V viền tường 20×20mm trần thả Tầng 1 (+3,00 m)';
          ceilT1GridGroup.add(vMesh);
        });
        // Thanh V viền tường vát 45° mặt tiền Tầng 1
        var vChamfer = addMember3D(ceilT1GridGroup, 7.93, vBarY, 4.19, 11.88, vBarY, 0.24, 0.024, 0.024, mats.purlinGalv, true);
        if (vChamfer) vChamfer.userData.partName = 'Thanh V viền tường vát 45° trần thả Tầng 1 (+3,00 m)';

        // 5. Vách cổ trần thạch cao đứng bo kín 3 cạnh ô thông tầng Cầu thang chữ U (y = 3,00 → 3,44 m)
        var fasciaH = yTopT1 - CEIL_T1_H; // 0.44 m
        var fasciaY = CEIL_T1_H + fasciaH * 0.5;
        [
          [0.020, fasciaH, 2.46, 4.33, fasciaY, 1.35],
          [1.86, fasciaH, 0.020, 5.27, fasciaY, 2.59],
          [0.020, fasciaH, 2.46, 6.21, fasciaY, 1.35]
        ].forEach(function (fb) {
          var fm = h.createBox(fb[0], fb[1], fb[2], fb[3], fb[4], fb[5], mats.ceilTile, true);
          fm.userData.partName = 'Vách cổ trần thạch cao bo kín ô cầu thang T1 (y=3,00→3,44 m)';
          ceilT1TilesGroup.add(fm);
        });
        // Khung thép U-track đỉnh & thanh đứng C-stud cổ trần ô cầu thang (hiện khi soi chỉ xương trần)
        ceilT1GridGroup.add(h.createBox(0.024, 0.024, 2.46, 4.34, yTopT1 - 0.012, 1.35, mats.purlinGalv, false));
        ceilT1GridGroup.add(h.createBox(1.86, 0.024, 0.024, 5.27, yTopT1 - 0.012, 2.58, mats.purlinGalv, false));
        ceilT1GridGroup.add(h.createBox(0.024, 0.024, 2.46, 6.20, yTopT1 - 0.012, 1.35, mats.purlinGalv, false));
        [0.12, 0.60, 1.20, 1.80, 2.40, 2.58].forEach(function (sz) {
          ceilT1GridGroup.add(h.createBox(0.024, fasciaH, 0.024, 4.34, fasciaY, sz, mats.purlinGalv, false));
          ceilT1GridGroup.add(h.createBox(0.024, fasciaH, 0.024, 6.20, fasciaY, sz, mats.purlinGalv, false));
        });
        [4.80, 5.40, 6.00].forEach(function (sx) {
          ceilT1GridGroup.add(h.createBox(0.024, fasciaH, 0.024, sx, fasciaY, 2.58, mats.purlinGalv, false));
        });
      }
      buildT1Ceiling600();

      // =====================================================================
      // A. HỆ TRẦN THẢ THẠCH CAO 600×600 MM & KHUNG XƯƠNG + TY GIẰNG TRẦN T2
      // =====================================================================
      var CHAMFER_INNER = 12.08; // Mặt trong tường vát 45° Phòng 2: x + z <= 12.08

      // Hàm rải lưới ô trần 600×600 chuẩn xác cho một vùng chữ nhật [xMin..xMax, zMin..zMax] (có cắt vát 45° nếu cần)
      function buildCeilingZone600(xMin, xMax, zMin, zMax, yCeil, useChamfer, addHangers) {
        var step = 0.60;
        var x0 = Math.floor(xMin / step) * step;
        var z0 = Math.floor(zMin / step) * step;

        // 1. Các tấm thạch cao 600×600×9 mm đặt lọt từng ô khung xương (trừ khe T-bar 14 mm mỗi bên)
        for (var gx = x0; gx < xMax - 0.01; gx += step) {
          for (var gz = z0; gz < zMax - 0.01; gz += step) {
            var ax = Math.max(xMin + 0.012, gx + 0.014);
            var bx = Math.min(xMax - 0.012, gx + step - 0.014);
            var az = Math.max(zMin + 0.012, gz + 0.014);
            var bz = Math.min(zMax - 0.012, gz + step - 0.014);
            if (bx - ax < 0.04 || bz - az < 0.04) continue;

            var rectPoly = [[ax, az], [bx, az], [bx, bz], [ax, bz]];
            var finalPoly = useChamfer ? clipPolySumXZ(rectPoly, CHAMFER_INNER - 0.015) : rectPoly;
            if (finalPoly.length < 3) continue;

            var tileMesh = h.createPolySlab(finalPoly, 0.012, yCeil + 0.004, mats.ceilTile, true);
            ceilTilesGroup.add(tileMesh);
          }
        }

        // 2. Hệ thanh xương chữ T theo phương X (Thanh phụ Cross Tee @0,60 m)
        for (var rz = z0; rz <= zMax + 0.005; rz += step) {
          if (rz < zMin - 0.005 || rz > zMax + 0.005) continue;
          var sx1 = xMin;
          var sx2 = useChamfer ? Math.min(xMax, CHAMFER_INNER - rz) : xMax;
          if (sx2 - sx1 > 0.05) {
            var isPerimeterZ = (Math.abs(rz - zMin) < 0.02 || Math.abs(rz - zMax) < 0.02);
            var hBarZ = isPerimeterZ ? 0.024 : 0.032;
            ceilGridGroup.add(h.createBox(sx2 - sx1, hBarZ, 0.024, (sx1 + sx2) * 0.5, yCeil + hBarZ * 0.5, rz, mats.ceilTee, false));
          }
        }

        // 3. Hệ thanh xương chữ T theo phương Z (Thanh chính Main Tee @1,20 m & Thanh phụ @0,60 m) + Ty treo + Giằng chống rung
        var idxX = 0;
        for (var rx = x0; rx <= xMax + 0.005; rx += step) {
          idxX++;
          if (rx < xMin - 0.005 || rx > xMax + 0.005) continue;
          var sz1 = zMin;
          var sz2 = useChamfer ? Math.min(zMax, CHAMFER_INNER - rx) : zMax;
          if (sz2 - sz1 > 0.05) {
            var isMainTee = (idxX % 2 === 0);
            var hBarX = isMainTee ? 0.038 : 0.028;
            ceilGridGroup.add(h.createBox(0.024, hBarX, sz2 - sz1, rx, yCeil + hBarX * 0.5, (sz1 + sz2) * 0.5, mats.ceilTee, false));

            // Ty treo ren M6 (@1,20 m dọc theo thanh chính Main Tee) + Thanh giằng xiên 45° chống lật trần
            if (addHangers && isMainTee && rx > xMin + 0.15 && rx < xMax - 0.15) {
              for (var hz = sz1 + 0.55; hz < sz2 - 0.20; hz += 1.20) {
                var yTopAnchor = Math.min(F2_H + 0.02, yTrussTopAtXZ(rx, hz) - 0.04);
                var rodLen = yTopAnchor - (yCeil + 0.03);
                if (rodLen > 0.08) {
                  ceilGridGroup.add(h.createCyl(0.005, 0.005, rodLen, 6, rx, yCeil + 0.03 + rodLen * 0.5, hz, mats.hangerRod));
                  // Tăng đơ căn chỉnh cao độ ty treo
                  ceilGridGroup.add(h.createBox(0.018, 0.045, 0.018, rx, yCeil + 0.14, hz, mats.braceRod, false));
                }
              }
              // Bổ sung cặp giằng xiên chống rung 45° tại giữa nhịp thanh chính
              var midZ = (sz1 + sz2) * 0.5;
              if (sz2 - sz1 > 1.50 && (!useChamfer || (rx + midZ < CHAMFER_INNER - 0.35))) {
                var yBraceTop = F2_H + 0.02;
                addMember3D(ceilGridGroup, rx, yCeil + 0.03, midZ, rx + 0.28, yBraceTop, midZ, 0.016, 0.016, mats.braceRod, true);
                addMember3D(ceilGridGroup, rx, yCeil + 0.03, midZ, rx - 0.28, yBraceTop, midZ, 0.016, 0.016, mats.braceRod, true);
              }
            }
          }
        }

        // 4. Thanh V viền tường (20×20 mm) khóa 4 cạnh biên vùng trần
        ceilGridGroup.add(h.createBox(0.022, 0.024, zMax - zMin, xMin + 0.01, yCeil + 0.012, (zMin + zMax) * 0.5, mats.purlinGalv, false));
        var zRightEnd = useChamfer ? Math.max(zMin, Math.min(zMax, CHAMFER_INNER - xMax)) : zMax;
        if (zRightEnd - zMin > 0.05) {
          ceilGridGroup.add(h.createBox(0.022, 0.024, zRightEnd - zMin, xMax - 0.01, yCeil + 0.012, (zMin + zRightEnd) * 0.5, mats.purlinGalv, false));
        }
        var xBotEnd = useChamfer ? Math.max(xMin, Math.min(xMax, CHAMFER_INNER - zMin)) : xMax;
        if (xBotEnd - xMin > 0.05) {
          ceilGridGroup.add(h.createBox(xBotEnd - xMin, 0.024, 0.022, (xMin + xBotEnd) * 0.5, yCeil + 0.012, zMin + 0.01, mats.purlinGalv, false));
        }
        var xTopEnd = useChamfer ? Math.max(xMin, Math.min(xMax, CHAMFER_INNER - zMax)) : xMax;
        if (xTopEnd - xMin > 0.05) {
          ceilGridGroup.add(h.createBox(xTopEnd - xMin, 0.024, 0.022, (xMin + xTopEnd) * 0.5, yCeil + 0.012, zMax - 0.01, mats.purlinGalv, false));
        }
      }

      // Lắp dựng Trần thả 600×600 CHỈ CHO KHÔNG GIAN PHÒNG & SẢNH TẦNG 2 (CAO ĐỘ +2,70 m, KHÔNG LẮP TRẦN GIẢ TRONG 3 NHÀ VỆ SINH!):
      // 1) Phòng 1 Mở rộng (khu chính trước WC P1 + khu bên trái WC P1 — thông thoáng trên tủ áo 2,05m, cửa 2,20m & điều hòa 2,60m)
      buildCeilingZone600(0.15, 2.79, 0.15, 2.10, CEIL_H, false, true);
      buildCeilingZone600(0.15, 4.12, 2.10, 4.16, CEIL_H, false, true);
      // 2) Sảnh Giữa & Khu cầu thang — Sau khi bỏ lồng sắt thang, rải liền mạch lưới trần 600×600 đậy phẳng toàn bộ tấm thạch cao (ô [x=4.24..4.80, z=1.20..1.80] trên đầu thang có viền nhôm nắp thăm đẩy mở lên khi cần leo kiểm tra Téc!)
      buildCeilingZone600(4.24, 6.20, 0.15, 4.16, CEIL_H, false, true);
      // Khung viền nhôm gia cường 4 cạnh ô tấm nắp thăm trần 600×600 [x=4.26..4.86, z=1.80..2.40] (Thẳng đứng ngay trên đầu Thang sắt áp tường x=4,31m!)
      ceilGridGroup.add(h.createBox(0.60, 0.034, 0.024, 4.56, CEIL_H + 0.017, 1.80, mats.stainless, true));
      ceilGridGroup.add(h.createBox(0.60, 0.034, 0.024, 4.56, CEIL_H + 0.017, 2.40, mats.stainless, true));
      ceilGridGroup.add(h.createBox(0.024, 0.034, 0.60, 4.86, CEIL_H + 0.017, 2.10, mats.stainless, true));
      ceilGridGroup.add(h.createBox(0.024, 0.034, 0.60, 4.26, CEIL_H + 0.017, 2.10, mats.stainless, true));
      // 3) Phòng 2 Khép kín (2 phân khu ôm quanh WC P2 và cắt vát chuẩn theo mặt tiền 45° — thông thoáng trên tủ áo 2,10m, cửa gỗ đôi 2,205m & điều hòa 2,60m)
      buildCeilingZone600(7.40, 11.84, 0.15, 2.08, CEIL_H, true, true);
      buildCeilingZone600(6.32, 10.10, 2.08, 4.16, CEIL_H, true, true);
      // Thanh V viền tường chạy dọc theo bức tường vát 45° Phòng 2
      addMember3D(ceilGridGroup, 7.91, CEIL_H + 0.012, 4.16, 11.78, CEIL_H + 0.012, 0.29, 0.024, 0.024, mats.purlinGalv, true);
      // (LƯU Ý THI CÔNG: Trong cả 3 Nhà vệ sinh KHÔNG lắp trần giả thạch cao — sử dụng trực tiếp trần bê tông chống thấm cao 3,60m ở WC T1, 2,28m ở WC P1 và 2,48m ở WC P2!)

      // Hệ xà gồ thép hộp phụ (30×60 mm @1,20 m) gác ngang ở cao độ đỉnh tường 3,15 m làm điểm treo ty trần chuẩn kỹ thuật
      // (Chừa trống hoàn toàn khoang Téc 1500L + Ô thang trèo lên Lỗ thăm mái mới tại x = 2.76..5.48, z = 0.15..2.45!)
      [0.80, 2.00, 3.20].forEach(function (zc) {
        var xEnd = Math.min(11.85, CHAMFER_INNER - zc);
        if (zc < 2.45) {
          addMember3D(ceilGridGroup, 0.14, F2_H + 0.02, zc, 2.76, F2_H + 0.02, zc, 0.03, 0.05, mats.purlinGalv, true);
          addMember3D(ceilGridGroup, 5.48, F2_H + 0.02, zc, xEnd, F2_H + 0.02, zc, 0.03, 0.05, mats.purlinGalv, true);
        } else {
          addMember3D(ceilGridGroup, 0.14, F2_H + 0.02, zc, xEnd, F2_H + 0.02, zc, 0.03, 0.05, mats.purlinGalv, true);
        }
      });

      // =====================================================================
      // B. HỆ KHUNG THÉP ĐỠ MÁI TÔN (VÌ KÈO 50×100, XÀ GỒ 40×80 & GIẰNG BÃO CHỮ X)
      // =====================================================================
      var CHAMFER_ROOF = 13.52; // Biên mái đua ban công vát 45°: x + z <= 13.52

      // 1. Giằng khóa đỉnh tường bao đã được thay bằng lớp Giằng BTCT thực GT-B/GT-1/GT-A/GT-Vát (110×150 mm) trong structure.js.
      //    Tại từng chân 8 vì kèo mái tôn, cấy trực tiếp bản mã thép mạ kẽm 120×12×120 mm neo bu-lông nở xuống mặt giằng BTCT (+6,75 m).

      // 2. Hàm dựng Vì kèo thép hộp mạ kẽm (50×100 mm) tự động cắt theo mặt mái chính & mặt mái vát mặt tiền 45°
      function buildSteelRoofTruss(xPos, hasTankClearance) {
        var zBack = 0.07;
        var zWallFront = (xPos <= 7.94) ? 4.24 : Math.max(0.24, 12.18 - xPos);
        var zRoofFront = Math.min(Z_EAVE, CHAMFER_SUM - xPos);
        if (zRoofFront - zBack < 0.60) return;

        var yTopBack = yTrussTopAtXZ(xPos, zBack);
        var yTopFront = yTrussTopAtXZ(xPos, zRoofFront);
        var yBotChord = F2_H + 0.04;

        // Bản mã thép mạ kẽm 120×12×120 mm + Cặp ty neo M12×450 mm ngàm từ lòng Giằng BTCT GT (+6,36 m) xuyên lên khóa chân kèo (+6,75 m)
        var bpBack = h.createBox(0.12, 0.012, 0.12, xPos, F2_H + 0.006, zBack, mats.trussSteel, true);
        bpBack.userData.partName = 'Bản mã thép chân kèo 120×12×120 mm & Ty neo M12×450 ngàm vào Giằng BTCT GT-B (+6,31→+6,46 m)';
        roofFrameGroup.add(bpBack);
        var bpFront = h.createBox(0.12, 0.012, 0.12, xPos, F2_H + 0.006, zWallFront, mats.trussSteel, true);
        bpFront.userData.partName = 'Bản mã thép chân kèo 120×12×120 mm & Ty neo M12×450 ngàm vào Giằng BTCT đỉnh tường (+6,31→+6,46 m)';
        roofFrameGroup.add(bpFront);
        var yAnchorBot = (C.T2_COL_POUR_H || 2.86) - 0.10; // 2,76 m (+6,36 m trong lòng Giằng GT)
        var yAnchorTop = F2_H + 0.018;                     // 3,168 m (+6,768 m nhô ecu khóa trên bản mã)
        var anchorLen = yAnchorTop - yAnchorBot;
        [-0.04, 0.04].forEach(function (dx) {
          var boltB = h.createCyl(0.007, 0.007, anchorLen, 6, xPos + dx, (yAnchorBot + yAnchorTop) * 0.5, zBack, mats.braceRod);
          boltB.userData.partName = 'Ty neo chống gió bốc M12×450 mm (Ngàm từ Giằng GT-B +6,36 m lên khóa chân kèo +6,75 m)';
          roofFrameGroup.add(boltB);
          var boltF = h.createCyl(0.007, 0.007, anchorLen, 6, xPos + dx, (yAnchorBot + yAnchorTop) * 0.5, zWallFront, mats.braceRod);
          boltF.userData.partName = 'Ty neo chống gió bốc M12×450 mm (Ngàm từ Giằng GT +6,36 m lên khóa chân kèo +6,75 m)';
          roofFrameGroup.add(boltF);
        });

        // Nếu kèo đi qua đường sống nóc chéo phân thủy (7.18 < xPos < 8.36), gãy cánh thượng đúng tại sống nóc chéo!
        var zBreak = ((xPos - X_HIP_APEX) / (X_CORNER_EAVE - X_HIP_APEX)) * Z_EAVE;
        if (zBreak > zBack + 0.08 && zBreak < zRoofFront - 0.08) {
          var yBreak = yTrussTopAtXZ(xPos, zBreak);
          addMember3D(roofFrameGroup, xPos, yTopBack, zBack, xPos, yBreak, zBreak, 0.05, 0.10, mats.trussSteel, true);
          addMember3D(roofFrameGroup, xPos, yBreak, zBreak, xPos, yTopFront, zRoofFront, 0.05, 0.10, mats.trussSteel, true);
        } else {
          addMember3D(roofFrameGroup, xPos, yTopBack, zBack, xPos, yTopFront, zRoofFront, 0.05, 0.10, mats.trussSteel, true);
        }

        // Trụ đứng thu hồi tại đỉnh tường hậu Trục B
        if (yTopBack - F2_H > 0.05) {
          addMember3D(roofFrameGroup, xPos, F2_H, zBack, xPos, yTopBack, zBack, 0.06, 0.08, mats.trussSteel, true);
        }

        var zStartBot = hasTankClearance ? 2.08 : zBack;
        if (zWallFront - zStartBot > 0.35) {
          addMember3D(roofFrameGroup, xPos, yBotChord, zStartBot, xPos, yBotChord, zWallFront, 0.045, 0.06, mats.trussSteel, true);
        }

        var nPanels = Math.max(2, Math.round((zWallFront - zStartBot) / 0.95));
        for (var k = 0; k < nPanels; k++) {
          var za = zStartBot + ((zWallFront - zStartBot) * k) / nPanels;
          var zb = zStartBot + ((zWallFront - zStartBot) * (k + 1)) / nPanels;
          var yaTop = yTrussTopAtXZ(xPos, za) - 0.03;
          if (k > 0 && yaTop - yBotChord > 0.08) {
            addMember3D(roofFrameGroup, xPos, yBotChord, za, xPos, yaTop, za, 0.036, 0.036, mats.trussSteel, true);
          }
          if (yaTop - yBotChord > 0.09) {
            addMember3D(roofFrameGroup, xPos, yaTop, za, xPos, yBotChord, zb, 0.032, 0.032, mats.trussSteel, true);
          }
        }

        if (zRoofFront - zWallFront > 0.35) {
          // Thanh đáy kèo đua ngang gác hoàn toàn TRÊN ĐỈNH TƯỜNG T2 (y = yBotChord = 3,24m > 3,15m) — tuyệt đối không có thanh chống xiên cắm xuống tường hay trần giả!
          var zTip = zRoofFront - 0.14;
          addMember3D(roofFrameGroup, xPos, yBotChord, zWallFront, xPos, yTrussTopAtXZ(xPos, zTip) - 0.03, zTip, 0.04, 0.05, mats.trussSteel, true);
        }
      }

      // Lắp đặt 6 Vì kèo chính dọc theo các trục cột chịu lực & nhịp trung gian:
      // K1 (Trục 1: x=0.11), K2 (Giữa nhịp 1–2: x=2.15), K3 (Trục 2: x=4.23), K4 (Giữa nhịp 2–3: x=5.72),
      // K5 (Trục 3: x=7.18), K6 (Góc vát CB1: x=7.94), K7 (Nhịp vát: x=9.56), K8 (Trục 4: x=11.17)
      [
        { x: 0.11, tank: false },
        { x: 2.15, tank: false },
        { x: 4.23, tank: true },
        { x: 5.72, tank: false },
        { x: 7.18, tank: false },
        { x: 7.94, tank: false },
        { x: 9.56, tank: false },
        { x: 11.17, tank: false }
      ].forEach(function (tr) {
        buildSteelRoofTruss(tr.x, tr.tank);
      });

      // Kèo chính sống nóc chéo phân thủy (Hip Rafter 60×120 mm) chạy từ đỉnh (7.18, 0.07) xuống góc mái (8.36, 5.21)!
      addMember3D(
        roofFrameGroup,
        X_HIP_APEX, yTrussTopAtXZ(X_HIP_APEX, 0.07), 0.07,
        X_CORNER_EAVE, Y_EAVE_TRUSS, Z_EAVE,
        0.06, 0.11, mats.trussSteel, true
      );

      // 3. Hệ Giằng dọc khóa đỉnh trụ thu hồi Trục B & Giằng chéo chữ X chống bão
      addMember3D(roofFrameGroup, 0.11, yTrussTopAtXZ(0.11, 0.07) - 0.04, 0.07, X_HIP_APEX, yTrussTopAtXZ(X_HIP_APEX, 0.07) - 0.04, 0.07, 0.04, 0.05, mats.braceRod, true);
      addMember3D(roofFrameGroup, X_HIP_APEX, yTrussTopAtXZ(X_HIP_APEX, 0.07) - 0.04, 0.07, 11.88, yTrussTopAtXZ(11.88, 0.07) - 0.04, 0.07, 0.04, 0.05, mats.braceRod, true);
      function addRoofXBrace(xA, xB, z1, z2) {
        var y1A = yTrussTopAtXZ(xA, z1) - 0.02;
        var y1B = yTrussTopAtXZ(xB, z1) - 0.02;
        var y2A = yTrussTopAtXZ(xA, z2) - 0.02;
        var y2B = yTrussTopAtXZ(xB, z2) - 0.02;
        addMember3D(roofFrameGroup, xA, y1A, z1, xB, y2B, z2, 0.014, 0, mats.braceRod, false);
        addMember3D(roofFrameGroup, xB, y1B, z1, xA, y2A, z2, 0.014, 0, mats.braceRod, false);
      }
      addRoofXBrace(0.11, 2.15, 0.15, 2.60);
      addRoofXBrace(0.11, 2.15, 2.60, 5.05);
      addRoofXBrace(5.72, 7.18, 0.15, 2.60);
      addRoofXBrace(5.72, 7.18, 2.60, 5.05);

      // 4. Hệ Xà gồ thép hộp mạ kẽm (40×80 mm) — Ô LỖ THĂM MÁI VUÔNG 600×600 MM tại [x=4.28..4.88, z=1.80..2.40] thẳng đứng ngay trên đầu Thang sắt áp tường x=4,31m & cạnh sân trước Bồn ngang Tân Á 1500L!
      var HATCH_X0 = 4.28, HATCH_X1 = 4.88, HATCH_Z0 = 1.80, HATCH_Z1 = 2.40;
      var purlinZs = [0.10, 0.83, 1.56, 2.29, 3.02, 3.75, 4.48, 5.16];
      purlinZs.forEach(function (pz) {
        var xHip = xHipAtZ(pz);
        var py1 = yPlane1(pz) + 0.055;
        if (pz > HATCH_Z0 - 0.04 && pz < HATCH_Z1 + 0.04) {
          // Ngắt xà gồ z = 2.29 m tại đúng ô lỗ thăm mái vuông [4.78..5.38]
          addMember3D(roofFrameGroup, 0.02, py1, pz, HATCH_X0, py1, pz, 0.04, 0.07, mats.purlinGalv, true);
          addMember3D(roofFrameGroup, HATCH_X1, py1, pz, xHip, py1, pz, 0.04, 0.07, mats.purlinGalv, true);
        } else {
          addMember3D(roofFrameGroup, 0.02, py1, pz, xHip, py1, pz, 0.04, 0.07, mats.purlinGalv, true);
        }
      });
      // Hàn khung hộp thép mạ kẽm 40×80 mm gia cường 4 cạnh Ô Lỗ Thăm Mái Hình Vuông nối cứng giữa 2 hàng xà gồ nguyên z=1.56 và z=3.02
      addMember3D(roofFrameGroup, HATCH_X0, yPlane1(HATCH_Z0) + 0.055, HATCH_Z0, HATCH_X1, yPlane1(HATCH_Z0) + 0.055, HATCH_Z0, 0.045, 0.075, mats.trussSteel, true);
      addMember3D(roofFrameGroup, HATCH_X0, yPlane1(HATCH_Z1) + 0.055, HATCH_Z1, HATCH_X1, yPlane1(HATCH_Z1) + 0.055, HATCH_Z1, 0.045, 0.075, mats.trussSteel, true);
      addMember3D(roofFrameGroup, HATCH_X0, yPlane1(1.56) + 0.055, 1.56, HATCH_X0, yPlane1(3.02) + 0.055, 3.02, 0.045, 0.075, mats.trussSteel, true);
      addMember3D(roofFrameGroup, HATCH_X1, yPlane1(1.56) + 0.055, 1.56, HATCH_X1, yPlane1(3.02) + 0.055, 3.02, 0.045, 0.075, mats.trussSteel, true);
      // Xà gồ song song mặt tiền vát 45° trên Mặt mái 2
      [8.20, 9.10, 10.00, 10.90, 11.80, 12.70, 13.48].forEach(function (sumC) {
        // Giao với sống nóc chéo: xHipAtZ(z) + z = sumC -> 7.18 + (1.18/5.21 + 1)*z = sumC
        var zHipInt = (sumC - X_HIP_APEX) / (1 + (X_CORNER_EAVE - X_HIP_APEX) / Z_EAVE);
        if (zHipInt < 0) zHipInt = 0.07;
        var xStartP = sumC - zHipInt;
        var xEndP = Math.min(11.98, sumC - 0.07);
        var zEndP = sumC - xEndP;
        if (xEndP - xStartP > 0.20 && zHipInt <= Z_EAVE + 0.02) {
          var yP2 = yPlane2(xStartP, zHipInt) + 0.055;
          addMember3D(roofFrameGroup, xStartP, yP2, zHipInt, xEndP, yP2, zEndP, 0.04, 0.07, mats.purlinGalv, true);
        }
      });

      // =====================================================================
      // C. HỆ TÔN MÁT 3 LỚP CÁCH ÂM – CHỐNG NÓNG CHUẨN THỰC TẾ:
      //    1) Lớp trên cùng (+3,8 -> +5,0 cm): Tôn mạ màu xanh dương đậm + gân sóng cao thoát mưa
      //    2) Lớp lõi giữa (+0,8 -> +3,8 cm): Xốp PU Polyurethane tỷ trọng cao dày 30 mm (màu vàng kem) cách âm tiếng mưa & chống bức xạ nhiệt
      //    3) Lớp mặt dưới (0,0 -> +0,8 cm): Màng Bạc Nhôm phản xạ nhiệt (AluFoil trắng bạc ánh kim) + Hàng nếp gân sóng sọc chạy dọc mặt dưới!
      // =====================================================================
      var H_SHEET_OFFSET = 0.095;
      var matPuFoamCore = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88, metalness: 0.02, side: THREE.DoubleSide });
      var matSilverFoilUnder = new THREE.MeshStandardMaterial({ color: 0xe8eef5, roughness: 0.28, metalness: 0.62, side: THREE.DoubleSide });
      var matSilverFoilRib = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.30, metalness: 0.68 });

      function buildSlabLayerMesh(polyPts, evalY, yLowOff, yHighOff, mat, partName, withEdge) {
        var geom = new THREE.BufferGeometry();
        var verts = [];
        var topPts = polyPts.map(function (p) { return [p[0], evalY(p[0], p[1]) + H_SHEET_OFFSET + yHighOff, p[1]]; });
        var botPts = polyPts.map(function (p) { return [p[0], evalY(p[0], p[1]) + H_SHEET_OFFSET + yLowOff, p[1]]; });
        for (var i = 1; i < polyPts.length - 1; i++) {
          verts.push(topPts[0][0], topPts[0][1], topPts[0][2], topPts[i][0], topPts[i][1], topPts[i][2], topPts[i + 1][0], topPts[i + 1][1], topPts[i + 1][2]);
          verts.push(botPts[0][0], botPts[0][1], botPts[0][2], botPts[i + 1][0], botPts[i + 1][1], botPts[i + 1][2], botPts[i][0], botPts[i][1], botPts[i][2]);
        }
        for (var e = 0; e < polyPts.length; e++) {
          var ne = (e + 1) % polyPts.length;
          var tA = topPts[e], tB = topPts[ne], bA = botPts[e], bB = botPts[ne];
          verts.push(tA[0], tA[1], tA[2], bA[0], bA[1], bA[2], bB[0], bB[1], bB[2]);
          verts.push(tA[0], tA[1], tA[2], bB[0], bB[1], bB[2], tB[0], tB[1], tB[2]);
        }
        geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
        geom.computeVertexNormals();
        var m = new THREE.Mesh(geom, mat);
        if (partName) m.userData.partName = partName;
        if (withEdge) h.addEdges(m, 18);
        roofSheetGroup.add(m);
      }

      function buildRoofFacetMesh(polyPts, evalY) {
        // 1) Mặt dưới: Lớp giấy bạc / tôn lạnh trắng bạc cách nhiệt – tiêu âm (nhìn từ dưới Téc nước lên sáng bạc, KHÔNG bị màu xanh!)
        buildSlabLayerMesh(polyPts, evalY, 0.000, 0.008, matSilverFoilUnder, 'Lớp Bạc cách nhiệt & tiêu âm mặt dưới mái tôn 3 lớp', false);
        // 2) Lõi giữa: Lớp xốp PU cách âm tiếng mưa & chống nóng dày 30 mm (vàng kem lộ rõ ở mặt cắt diềm mái)
        buildSlabLayerMesh(polyPts, evalY, 0.008, 0.038, matPuFoamCore, 'Lõi xốp PU dày 30mm cách âm chống ồn mưa & chống nóng mái', false);
        // 3) Mặt trên ngoài trời: Lớp tôn mạ màu xanh chống ăn mòn dày 12 mm cả sóng nền
        buildSlabLayerMesh(polyPts, evalY, 0.038, 0.050, mats.roofSheet, 'Lớp tôn mạ màu mặt trên mái tôn PU 3 lớp', true);
      }

      // 1) Tấm mái chính bên trái (nghiêng 1 chiều về ngõ 8m) — KHOÉT THẬT LỖ THĂM MÁI HÌNH VUÔNG 650×650 MM [x=4.26..4.91, z=1.24..1.89] XUYÊN QUA MÁI TÔN!
      //    Chia Mặt mái 1 thành 4 dải lợp bao quanh ô cửa thăm vuông để nhìn xuyên từ trên mái xuống thang sắt & téc nước bên dưới!
      var xHipZ0 = xHipAtZ(HATCH_Z0);
      var xHipZ1 = xHipAtZ(HATCH_Z1);
      // Dải trên nóc (z = 0.00 -> HATCH_Z0)
      buildRoofFacetMesh(
        [[0.00, 0.00], [X_HIP_APEX, 0.00], [xHipZ0, HATCH_Z0], [0.00, HATCH_Z0]],
        function (x, z) { return yPlane1(z); }
      );
      // Dải dưới mái (z = HATCH_Z1 -> Z_EAVE)
      buildRoofFacetMesh(
        [[0.00, HATCH_Z1], [xHipZ1, HATCH_Z1], [X_CORNER_EAVE, Z_EAVE], [0.00, Z_EAVE]],
        function (x, z) { return yPlane1(z); }
      );
      // Dải bên trái lỗ thăm (x = 0.00 -> HATCH_X0, z = HATCH_Z0..HATCH_Z1)
      buildRoofFacetMesh(
        [[0.00, HATCH_Z0], [HATCH_X0, HATCH_Z0], [HATCH_X0, HATCH_Z1], [0.00, HATCH_Z1]],
        function (x, z) { return yPlane1(z); }
      );
      // Dải bên phải lỗ thăm (x = HATCH_X1 -> sống nóc chéo, z = HATCH_Z0..HATCH_Z1)
      buildRoofFacetMesh(
        [[HATCH_X1, HATCH_Z0], [xHipZ0, HATCH_Z0], [xHipZ1, HATCH_Z1], [HATCH_X1, HATCH_Z1]],
        function (x, z) { return yPlane1(z); }
      );

      // CỤM CỬA LỖ THĂM MÁI HÌNH VUÔNG 650 × 650 MM CÓ GỜ CHỐNG DỘT INOX & CÁNH CỬA ĐẨY MỞ LÊN (BẢN LỀ + TAY CHỐNG THỦY LỰC):
      var hatchCX = (HATCH_X0 + HATCH_X1) * 0.5; // 4.585 m (ngay trên đầu thang sắt leo Téc & Mái!)
      var hatchCZ = (HATCH_Z0 + HATCH_Z1) * 0.5; // 1.565 m
      var yHatchBase = yPlane1(hatchCZ) + H_SHEET_OFFSET + 0.04;
      var curbH = 0.15; // Gờ cổ inox cao 15 cm hàn kín máng tôn chống nước mưa tràn vào lỗ thăm 100%!
      roofSheetGroup.add(h.createBox(0.69, curbH, 0.032, hatchCX, yHatchBase + curbH * 0.45, HATCH_Z0, mats.stainless, true));
      roofSheetGroup.add(h.createBox(0.69, curbH, 0.032, hatchCX, yHatchBase + curbH * 0.25, HATCH_Z1, mats.stainless, true));
      roofSheetGroup.add(h.createBox(0.032, curbH, 0.65, HATCH_X0, yHatchBase + curbH * 0.35, hatchCZ, mats.stainless, true));
      roofSheetGroup.add(h.createBox(0.032, curbH, 0.65, HATCH_X1, yHatchBase + curbH * 0.35, hatchCZ, mats.stainless, true));
      // Cánh cửa nắp thăm mái vuông (690 × 690 mm) gắn bản lề phía trên đỉnh dốc (HATCH_Z0), ĐẨY MỞ LÊN góc 52° có 2 ty chống giữ an toàn!
      var roofHatchDoorPivot = new THREE.Group();
      roofHatchDoorPivot.position.set(hatchCX, yPlane1(HATCH_Z0) + H_SHEET_OFFSET + curbH + 0.02, HATCH_Z0);
      roofHatchDoorPivot.rotation.x = -Math.PI * 0.29; // Mở đẩy lên ~52° rõ nét!
      // Khung viền cửa inox + mặt dưới bọc Bạc & Xốp PU cách âm đồng bộ + mặt trên tôn xanh + tay nắm khóa chốt bên trong
      roofHatchDoorPivot.add(h.createBox(0.72, 0.038, 0.72, 0, 0.019, 0.35, mats.stainless, true));
      roofHatchDoorPivot.add(h.createBox(0.66, 0.008, 0.66, 0, 0.004, 0.35, matSilverFoilUnder, false));
      roofHatchDoorPivot.add(h.createBox(0.66, 0.022, 0.66, 0, 0.019, 0.35, matPuFoamCore, false));
      roofHatchDoorPivot.add(h.createBox(0.66, 0.012, 0.66, 0, 0.036, 0.35, mats.roofSheet, true));
      roofHatchDoorPivot.add(h.createBox(0.18, 0.022, 0.025, 0, -0.018, 0.62, mats.braceRod, false)); // Tay nắm đẩy cửa từ dưới lên
      roofSheetGroup.add(roofHatchDoorPivot);
      // 2 Thanh ty thủy lực chống giữ cửa nắp thăm mái + YẾM TÔN CHỐNG DỘT THƯỢNG LƯU & KHUYÊN NEO DÂY ĐAI AN TOÀN BÊN TRONG KÈO THÉP:
      // (Tuyệt đối KHÔNG bắn bậc thang hay lan can xuyên thủng mặt tôn bên ngoài để triệt tiêu 100% nguy cơ dột mái!)
      addMember3D(roofSheetGroup, HATCH_X0 + 0.03, yHatchBase + 0.10, hatchCZ + 0.10, HATCH_X0 + 0.03, yHatchBase + 0.44, HATCH_Z0 + 0.24, 0.012, 0, mats.braceRod, false);
      addMember3D(roofSheetGroup, HATCH_X1 - 0.03, yHatchBase + 0.10, hatchCZ + 0.10, HATCH_X1 - 0.03, yHatchBase + 0.44, HATCH_Z0 + 0.24, 0.012, 0, mats.braceRod, false);
      // Yếm máng phẳng Inox 304 chống dột thượng lưu (Upstream Backpan Flashing): Luồn liền tấm từ dưới diềm úp nóc đỉnh mái (z=0.05) phủ trùm trên sóng tôn xuống ôm kín gờ trên cửa thăm (HATCH_Z0), kèm 2 gờ gấp mép dẫn nước sang 2 rãnh sóng bên cạnh — triệt tiêu 100% túi đọng nước mưa sau gờ lỗ thăm mà không phụ thuộc keo Silicon!
      var upstreamFlashing = addMember3D(roofSheetGroup, hatchCX, yPlane1(0.05) + H_SHEET_OFFSET + 0.070, 0.05, hatchCX, yPlane1(HATCH_Z0) + H_SHEET_OFFSET + 0.072, HATCH_Z0, 0.74, 0.012, mats.stainless, true);
      if (upstreamFlashing) upstreamFlashing.userData.partName = 'Tấm yếm Inox 304 chống dột thượng lưu (Luồn từ dưới úp nóc đỉnh mái phủ đến gờ trên cửa thăm, rẽ nước mưa sang 2 bên chống đọng dột 100%)';
      [hatchCX - 0.365, hatchCX + 0.365].forEach(function (fx) {
        addMember3D(roofSheetGroup, fx, yPlane1(0.06) + H_SHEET_OFFSET + 0.080, 0.06, fx, yPlane1(HATCH_Z0) + H_SHEET_OFFSET + 0.082, HATCH_Z0, 0.014, 0.018, mats.stainless, false);
      });
      // Khuyên móc thép rèn Ø18 hàn chết trực tiếp vào thân Vì kèo chính K3 ngay trong miệng cửa thăm (buộc móc dây đai an toàn trước khi bước ra mái, nằm kín dưới nắp thăm nên không xuyên tôn!)
      var safetyAnchorRing = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 10, 20), mats.pipeSoilRed);
      safetyAnchorRing.position.set(HATCH_X0 + 0.04, yHatchBase - 0.02, hatchCZ);
      safetyAnchorRing.rotation.y = Math.PI / 2;
      safetyAnchorRing.userData.partName = 'Khuyên thép D-Ring móc dây đai an toàn (Hàn vào kèo K3 trong nắp thăm, chống dột 100%)';
      roofFrameGroup.add(safetyAnchorRing);

      // 2) Tấm mái vát mặt tiền 45° (vát nghiêng thẳng xuống giữa mặt tiền tạo dáng 2 mái sang trọng như ảnh chụp!)
      buildRoofFacetMesh(
        [[X_HIP_APEX, 0.00], [12.02, 0.00], [12.02, 1.55], [X_CORNER_EAVE, Z_EAVE]],
        function (x, z) { return yPlane2(x, z); }
      );

      // Gân sóng tôn Mặt mái 1 (cả gân sóng cao mặt trên màu xanh + nếp gân sóng sọc mặt dưới lớp bạc cách nhiệt nhìn rõ từ dưới Téc nước lên!)
      for (var rx = 0.16; rx <= X_CORNER_EAVE - 0.10; rx += 0.22) {
        var zStart1 = (rx <= X_HIP_APEX) ? 0.03 : ((rx - X_HIP_APEX) / (X_CORNER_EAVE - X_HIP_APEX)) * Z_EAVE + 0.04;
        if (Z_EAVE - zStart1 > 0.20) {
          if (rx > HATCH_X0 - 0.06 && rx < HATCH_X1 + 0.06) {
            if (HATCH_Z0 - 0.03 - zStart1 > 0.15) {
              // Mặt trên đoạn thượng lưu đã được Tấm yếm phẳng Inox 304 phủ kín chống dột nên chỉ dựng gân bạc mặt dưới (không bị chồng nét Z-fighting trên mặt tấm yếm!)
              addMember3D(roofSheetGroup, rx, yPlane1(zStart1) + H_SHEET_OFFSET - 0.006, zStart1, rx, yPlane1(HATCH_Z0 - 0.03) + H_SHEET_OFFSET - 0.006, HATCH_Z0 - 0.03, 0.024, 0.012, matSilverFoilRib, true);
            }
            addMember3D(roofSheetGroup, rx, yPlane1(HATCH_Z1 + 0.03) + H_SHEET_OFFSET + 0.058, HATCH_Z1 + 0.03, rx, yPlane1(Z_EAVE) + H_SHEET_OFFSET + 0.058, Z_EAVE, 0.022, 0.020, mats.roofRib, true);
            addMember3D(roofSheetGroup, rx, yPlane1(HATCH_Z1 + 0.03) + H_SHEET_OFFSET - 0.006, HATCH_Z1 + 0.03, rx, yPlane1(Z_EAVE) + H_SHEET_OFFSET - 0.006, Z_EAVE, 0.024, 0.012, matSilverFoilRib, true);
          } else {
            addMember3D(
              roofSheetGroup,
              rx, yPlane1(zStart1) + H_SHEET_OFFSET + 0.058, zStart1,
              rx, yPlane1(Z_EAVE) + H_SHEET_OFFSET + 0.058, Z_EAVE,
              0.022, 0.020, mats.roofRib, true
            );
            addMember3D(
              roofSheetGroup,
              rx, yPlane1(zStart1) + H_SHEET_OFFSET - 0.006, zStart1,
              rx, yPlane1(Z_EAVE) + H_SHEET_OFFSET - 0.006, Z_EAVE,
              0.024, 0.012, matSilverFoilRib, true
            );
          }
        }
      }

      // Gân sóng tôn Mặt mái 2 (cả mặt trên xanh + nếp gân sóng sọc mặt dưới lớp bạc cách nhiệt chạy vuông góc diềm mặt tiền vát 45°!)
      for (var diffC = 3.35; diffC <= 10.40; diffC += 0.30) {
        var xEave2 = 0.5 * (CHAMFER_SUM + diffC);
        var zEave2 = CHAMFER_SUM - xEave2;
        var xTop2, zTop2;
        if (diffC <= X_HIP_APEX) {
          zTop2 = (X_HIP_APEX - diffC) / (1 - (X_CORNER_EAVE - X_HIP_APEX) / Z_EAVE);
          xTop2 = xHipAtZ(zTop2);
        } else {
          zTop2 = 0.03;
          xTop2 = diffC + zTop2;
        }
        if (xTop2 <= 11.98 && Math.hypot(xEave2 - xTop2, zEave2 - zTop2) > 0.22) {
          addMember3D(
            roofSheetGroup,
            xTop2, yPlane2(xTop2, zTop2) + H_SHEET_OFFSET + 0.058, zTop2,
            xEave2, yPlane2(xEave2, zEave2) + H_SHEET_OFFSET + 0.058, zEave2,
            0.022, 0.020, mats.roofRib, true
          );
          addMember3D(
            roofSheetGroup,
            xTop2, yPlane2(xTop2, zTop2) + H_SHEET_OFFSET - 0.006, zTop2,
            xEave2, yPlane2(xEave2, zEave2) + H_SHEET_OFFSET - 0.006, zEave2,
            0.024, 0.012, matSilverFoilRib, true
          );
        }
      }

      // Sống tôn úp nóc chéo phân thủy (Hip Ridge Cap) + Diềm úp đỉnh sau + Hệ Máng xối Inox chữ U chạy ngang đồng cốt toàn mặt tiền!
      addMember3D(
        roofSheetGroup,
        X_HIP_APEX, yPlane1(0.02) + H_SHEET_OFFSET + 0.065, 0.02,
        X_CORNER_EAVE, Y_EAVE_TRUSS + H_SHEET_OFFSET + 0.065, Z_EAVE,
        0.16, 0.075, mats.roofRib, true
      );
      addMember3D(roofSheetGroup, 0.0, yPlane1(0.02) + H_SHEET_OFFSET + 0.06, 0.02, X_HIP_APEX, yPlane1(0.02) + H_SHEET_OFFSET + 0.06, 0.02, 0.16, 0.09, mats.roofRib, true);
      addMember3D(roofSheetGroup, X_HIP_APEX, yPlane2(X_HIP_APEX, 0.02) + H_SHEET_OFFSET + 0.06, 0.02, 12.02, yPlane2(12.02, 0.02) + H_SHEET_OFFSET + 0.06, 0.02, 0.16, 0.09, mats.roofRib, true);

      // Máng xối Inox chữ U RỖNG LÒNG SÂU THẬT 100% đồng cốt ngang Y_EAVE_TRUSS ôm trọn cả mặt ngõ 8m & mặt tiền vát 45°!
      var yGut = Y_EAVE_TRUSS + 0.02;
      // 1) Máng xối chữ U rỗng mặt dài 8m (Đáy thấp yGut-0.05 + Lòng rãnh nước sẫm + Thành ngoài cao 12cm + Thành trong cao 10cm + Vách bịt đầu trái):
      roofSheetGroup.add(h.createBox(8.38, 0.016, 0.18, 4.19, yGut - 0.052, Z_EAVE + 0.07, mats.stainless, true));
      roofSheetGroup.add(h.createBox(8.34, 0.005, 0.136, 4.19, yGut - 0.041, Z_EAVE + 0.07, mats.waterTankMat, false)); // Đáy lòng rãnh thu nước lõm sâu rõ nét
      roofSheetGroup.add(h.createBox(8.40, 0.12, 0.018, 4.20, yGut + 0.008, Z_EAVE + 0.152, mats.stainless, true));     // Thành đứng ngoài máng 8m
      roofSheetGroup.add(h.createBox(8.34, 0.10, 0.018, 4.17, yGut - 0.002, Z_EAVE - 0.012, mats.stainless, true));     // Thành đứng trong máng 8m
      roofSheetGroup.add(h.createBox(0.018, 0.12, 0.18, 0.01, yGut + 0.008, Z_EAVE + 0.07, mats.stainless, true));      // Bịt kín đầu trái máng 8m

      // Hàm khoét miệng lỗ phễu thu lõm đen + rọ cầu chắn rác Inox nằm ngay trong đáy lòng máng chữ U
      function addGutterDrainBoxAndHole(gx, gz) {
        // Phễu hộp thu dưới đáy máng
        roofSheetGroup.add(h.createBox(0.20, 0.13, 0.16, gx, yGut - 0.12, gz, mats.stainless, true));
        // Lỗ thoát nước tròn đen lõm sâu trong lòng đáy máng + Vành rọ cầu chắn lá cây Inox
        roofSheetGroup.add(h.createCyl(0.046, 0.042, 0.022, 18, gx, yGut - 0.038, gz, mats.screenDark));
        roofSheetGroup.add(h.createCyl(0.052, 0.052, 0.008, 18, gx, yGut - 0.034, gz, mats.stainless));
        var domeCage = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), mats.purlinGalv);
        domeCage.position.set(gx, yGut - 0.032, gz);
        roofSheetGroup.add(domeCage);
      }
      // 3 Lỗ thu nước lõm sâu dọc máng xối mặt dài 8m (Trục 1: x=0.24 · Giữa trụ tường đặc P1: x=2.76 né cửa trượt Sảnh · Góc vát CB1: x=8.02)
      [0.24, 2.76, 8.02].forEach(function (gx) {
        addGutterDrainBoxAndHole(gx, Z_EAVE + 0.07);
      });

      // 2) Máng xối chữ U RỖNG LÒNG SÂU THẬT 100% dọc suốt mái dốc tam giác Mặt tiền vát 45° (Đã bỏ hoàn toàn khối hộp đặc cũ!):
      //    Chạy từ góc giao (8.36, 5.28) đến (12.01, 1.63), có bản đáy thấp, lòng rãnh lõm sâu 11cm, 2 thành đứng hai bên, bịt đầu phải & lỗ phễu thu cuối máng!
      var cG1 = new THREE.Vector2(8.36, Z_EAVE + 0.07);
      var cG2 = new THREE.Vector2(12.01, 1.56 + 0.07);
      var cLen = cG1.distanceTo(cG2);
      var cMidX = (cG1.x + cG2.x) * 0.5;
      var cMidZ = (cG1.y + cG2.y) * 0.5;
      var chamGutterG = new THREE.Group();
      chamGutterG.userData.partName = 'Máng xối Inox chữ U rỗng lòng sâu thu nước mái tam giác Mặt tiền vát 45° (Có rãnh lõm & rọ chắn rác)';
      chamGutterG.position.set(cMidX, yGut, cMidZ);
      chamGutterG.rotation.y = Math.atan2(cG2.x - cG1.x, cG2.y - cG1.y); // Dọc theo phương diềm mái vát 45° (+X địa phương hướng ra ngoài mặt tiền!)
      // Bản đáy thấp (-0.052m) + Lòng rãnh nước sẫm (-0.041m) tạo độ sâu lòng máng rõ rệt khi nhìn từ mọi góc 3D
      chamGutterG.add(h.createBox(0.18, 0.016, cLen + 0.04, 0, -0.052, 0, mats.stainless, true));
      chamGutterG.add(h.createBox(0.136, 0.005, cLen, 0, -0.041, 0, mats.waterTankMat, false));
      // Thành đứng mép ngoài (+X = +0.082m, cao 12cm chắn nước vọt qua máng) & Thành đứng mép trong (-X = -0.082m, cao 10cm luồn dưới diềm tôn)
      chamGutterG.add(h.createBox(0.018, 0.12, cLen + 0.06, 0.082, 0.008, 0.01, mats.stainless, true));
      chamGutterG.add(h.createBox(0.018, 0.10, cLen - 0.02, -0.082, -0.002, 0.01, mats.stainless, true));
      // Tấm bịt kín đầu cuối máng mặt vát tại Trục 4 (+Z địa phương = +cLen/2) & Quai treo máng Inox @0.90m
      chamGutterG.add(h.createBox(0.18, 0.12, 0.018, 0, 0.008, cLen * 0.5 + 0.02, mats.stainless, true));
      [-1.80, -0.90, 0.0, 0.90, 1.80].forEach(function (sz) {
        chamGutterG.add(h.createBox(0.17, 0.010, 0.020, 0, 0.052, sz, mats.purlinGalv, false)); // Thanh giằng miệng máng chữ U
      });
      roofSheetGroup.add(chamGutterG);
      // Hộp phễu thu & Lỗ thoát nước tròn lõm sâu ở cuối máng mặt tiền vát (11.90, 1.68)
      addGutterDrainBoxAndHole(11.88, 1.76);
    }
  };
})(window.House3D);
