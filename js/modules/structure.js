/**
 * MÔ-ĐUN KẾT CẤU (STRUCTURE):
 * 1. Kết cấu đã thi công (Màu xám): Hệ móng đài cọc ép âm DC1–DC4, dầm giằng móng BTCT (-0,45 m) & 7 cột chính.
 * 2. Kết cấu chưa thi công (Màu vàng): Toàn bộ hệ dầm khung chính & dầm phụ Sàn Tầng 2 (+3,30 m),
 *    6 trụ cấy bổ sung T2 (CB1–CB6), khung 4 dầm đỡ téc nước 1500L & hệ dầm công-xôn ban công 0,90 m.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.structure = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var structExistGroup = ctx.groups.structExistGroup;
      var structAddedGroup = ctx.groups.structAddedGroup;
      var structAddedT1Group = ctx.groups.structAddedT1Group || structAddedGroup;
      var structAddedT2Group = ctx.groups.structAddedT2Group || structAddedGroup;

      var F1_H = C.F1_H;
      var F2_H = C.F2_H;
      var WC1_H = C.WC1_H;

      // =====================================================================
      // 1. KẾT CẤU ĐÃ ĐỔ: ĐÀI CỌC, GIẰNG MÓNG, 7 CỘT CHÍNH & DẦM KHUNG SÀN T2
      // =====================================================================
      function addPileCap(cx, cz, w, d, pileOffsets) {
        var cap = h.createBox(w, 0.70, d, cx, -0.80, cz, mats.structFooting, true);
        structExistGroup.add(cap);
        pileOffsets.forEach(function (po) {
          var pile = h.createBox(0.20, 1.05, 0.20, cx + po[0], -1.65, cz + po[1], mats.structPile, true);
          structExistGroup.add(pile);
        });
      }

      // 7 Đài cọc ép âm DC1–DC4 theo bản vẽ KT-01
      addPileCap(0.38, 0.38, 0.90, 0.90, [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24]]);
      addPileCap(0.38, 3.95, 0.90, 0.90, [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.24]]);
      addPileCap(4.23, 0.38, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap(4.23, 3.95, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap(7.18, 0.38, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap(7.18, 3.95, 1.05, 0.95, [[-0.30, -0.24], [0.30, -0.24], [0.0, 0.24]]);
      addPileCap(11.05, 0.35, 1.05, 0.90, [[-0.30, -0.22], [0.30, -0.22], [-0.15, 0.24]]);

      // Giằng móng BTCT 220×400 (đỉnh -0,45 m)
      structExistGroup.add(h.createBeamBetween(0.11, 0.11, 11.17, 0.11, 0.22, 0.40, -0.45, mats.structFooting));
      structExistGroup.add(h.createBeamBetween(0.11, 4.20, 7.18, 4.20, 0.22, 0.40, -0.45, mats.structFooting));
      structExistGroup.add(h.createBeamBetween(7.18, 4.20, 11.17, 0.11, 0.22, 0.40, -0.45, mats.structFooting));
      structExistGroup.add(h.createBeamBetween(0.11, 0.11, 0.11, 4.20, 0.22, 0.40, -0.45, mats.structFooting));
      structExistGroup.add(h.createBeamBetween(4.23, 0.11, 4.23, 4.20, 0.22, 0.40, -0.45, mats.structFooting));
      structExistGroup.add(h.createBeamBetween(7.18, 0.11, 7.18, 4.20, 0.22, 0.40, -0.45, mats.structFooting));

      // 7 Cổ cột BTCT 220×220 phần dưới mặt sàn Tầng 1 (-0,45 m -> 0,00 m) ĐÃ THI CÔNG CÙNG MÓNG (Màu xám)
      // + 4 Thanh thép râu chờ chân cột Ø18 (cao chờ 0,68 m) nhô lên từ mặt sàn T1 để nối thép cột đi lên!
      var MAIN_COLS = [
        [0.11, 0.11, true], [0.11, 4.20, true],
        [4.23, 0.11, true], [4.23, 4.20, true],
        [7.18, 0.11, true],
        [11.17, 0.11, true],
        [7.18, 4.20, false] // Cột C6 (3-A) dừng ở Sàn Tầng 2 (+3,60 m), nhưng vẫn để thép chờ nâng tầng!
      ];

      function addRebarDowels(targetGroup, cx, cz, yBase, dowelLen, barMat, labelText) {
        var dg = new THREE.Group();
        dg.userData.partName = labelText || 'Thép râu chờ đầu cột Ø18 (Dài chờ 75cm = 40d để nối cột nâng tầng)';
        dg.position.set(cx, yBase, cz);
        [[-0.068, -0.068], [0.068, -0.068], [-0.068, 0.068], [0.068, 0.068]].forEach(function (ro) {
          var bar = h.createCyl(0.011, 0.011, dowelLen, 8, ro[0], dowelLen / 2, ro[1], barMat);
          dg.add(bar);
          // Móc uốn bảo vệ an toàn trên đầu thanh thép chờ
          var hook = h.createBox(0.026, 0.014, 0.014, ro[0] * 0.7, dowelLen, ro[1], barMat, false);
          dg.add(hook);
        });
        // Đai thép định vị cổ thép chờ Ø8
        dg.add(h.createBox(0.16, 0.012, 0.16, 0, 0.18, 0, barMat, false));
        dg.add(h.createBox(0.16, 0.012, 0.16, 0, dowelLen * 0.68, 0, barMat, false));
        targetGroup.add(dg);
      }

      MAIN_COLS.forEach(function (c) {
        var neck = h.createBox(0.22, 0.45, 0.22, c[0], -0.225, c[1], mats.structExist, true);
        neck.userData.partName = 'Cổ cột móng BTCT 220×220 (Đã đổ xong đến cốt mặt sàn Tầng 1 ±0,00m)';
        structExistGroup.add(neck);
        addRebarDowels(structExistGroup, c[0], c[1], 0.0, 0.68, mats.structExist, 'Thép râu chờ chân cột tại mặt sàn Tầng 1 (Đã đổ cùng móng)');
      });

      // Hàm cấy ĐẦU RÂU SẮT CHỜ DẦM NGANG (4Ø18 nhô ngang 60cm + móc bẻ bảo vệ + 2 đai Ø8) tại má trong đầu cột/dầm biên để sau này lên Tầng 3 mới nối thép đổ dầm!
      function addHorizontalBeamDowels(targetGroup, xCenter, yTopBeam, zFace, dirZ, dowelLen, barMat, labelText) {
        var hg = new THREE.Group();
        hg.userData.partName = labelText || 'Đầu râu sắt chờ dầm ngang 4Ø18 (Cấy chờ sẵn ở đỉnh T2 — Sau này lên Tầng 3 mới nối thép đổ dầm!)';
        hg.position.set(xCenter, yTopBeam - 0.125, zFace);
        [[-0.068, -0.072], [0.068, -0.072], [-0.068, 0.072], [0.068, 0.072]].forEach(function (ro) {
          var bar = h.createCyl(0.011, 0.011, dowelLen, 8, ro[0], ro[1], dirZ * (dowelLen * 0.5), barMat);
          bar.rotation.x = Math.PI / 2;
          hg.add(bar);
          // Móc uốn gập chữ L ở đầu râu sắt chờ để an toàn khi đi lại thăm Téc
          var hook = h.createBox(0.015, 0.032, 0.015, ro[0], ro[1] - 0.012, dirZ * dowelLen, barMat, false);
          hg.add(hook);
        });
        // 2 Đai thép Ø8 khóa định vị bó râu sắt chờ ngang
        [0.16, dowelLen * 0.68].forEach(function (dz) {
          hg.add(h.createBox(0.16, 0.17, 0.012, 0, 0, dirZ * dz, barMat, false));
        });
        targetGroup.add(hg);
      }

      // =====================================================================
      // 2. KẾT CẤU CHƯA THI CÔNG (MÀU VÀNG CAM) — ĐÃ TÁCH RIÊNG KẾT CẤU TẦNG 1 & KẾT CẤU TẦNG 2:
      //    - structAddedT1Group: Chỉ hiện 7 cột chính + 2 cột góc CB1/CB2 đi lên ở Tầng 1 (0 -> +3,60m) & râu thép chờ đầu cột T1 (Khi chỉ xem T1 không bị dầm sàn T2 che!)
      //    - structAddedT2Group: Toàn bộ hệ Dầm Sàn T2 (+3,60m), thân cột T2 (+3,60 -> +6,75m), 4 trụ T2, khung Téc & hệ Dầm/Râu sắt chờ đỉnh T2 (+6,75m)
      // =====================================================================
      MAIN_COLS.forEach(function (c) {
        // Phần thân cột Tầng 1 (0,00 -> +3,60 m) thuộc structAddedT1Group
        var colT1 = h.createBox(0.22, F1_H, 0.22, c[0], F1_H / 2, c[1], mats.structAddedCol, true);
        colT1.userData.partName = c[2]
          ? 'Cột chính BTCT 220×220 Tầng 1 (0,00 → +3,60m · Chưa thi công — Bật ở chế độ Tầng 1 không bị khung T2 che)'
          : 'Cột chính C6 (3-A) BTCT 220×220 Tầng 1 (0,00 → +3,60m · Chưa thi công)';
        structAddedT1Group.add(colT1);
        addRebarDowels(
          structAddedT1Group, c[0], c[1], F1_H, c[2] ? 0.72 : 0.45, mats.braceRod,
          c[2] ? 'Đầu thép chờ Ø18 tại đỉnh Cột Tầng 1 (+3,60m) để nối cột lên Tầng 2' : 'Đầu thép chờ Cột C6 (3-A) tại cốt Sàn T2 (+3,60m)'
        );

        if (c[2]) {
          // Phần thân cột Tầng 2 (+3,60 -> +6,75 m) & râu thép chờ nâng Tầng 3 thuộc structAddedT2Group!
          var colT2 = h.createBox(0.22, F2_H, 0.22, c[0], F1_H + F2_H / 2, c[1], mats.structAddedCol, true);
          colT2.userData.partName = 'Cột chính BTCT 220×220 Tầng 2 (+3,60 → +6,75m · Tách riêng lớp Kết cấu Tầng 2)';
          structAddedT2Group.add(colT2);
          addRebarDowels(structAddedT2Group, c[0], c[1], F1_H + F2_H, 0.55, mats.braceRod, 'Đầu thép chờ Ø18 bọc bảo vệ trên đỉnh cột Tầng 2 (Dự phòng nâng Tầng 3)');
        }
      });
      // Đầu thép chờ nâng tầng trên đỉnh 2 cột góc chịu lực CB1 & CB2 (220×220) — thuộc lớp Tầng 2
      addRebarDowels(structAddedT2Group, 7.94, 4.20, F1_H + F2_H, 0.55, mats.braceRod, 'Đầu thép chờ đỉnh Cột CB1 dự phòng nâng tầng');
      addRebarDowels(structAddedT2Group, 11.88, 0.22, F1_H + F2_H, 0.55, mats.braceRod, 'Đầu thép chờ đỉnh Cột CB2 dự phòng nâng tầng');
      // Hàm đúc DẦM VIỀN CHU VI LIỀN KHỐI VÁT GÓC 45° CHUẨN KỸ THUẬT BTCT (Triệt tiêu 100% khe hở chữ V, lệch đáy dầm & hẫng chân cột tại 2 nút góc gãy CB1 và CB2!)
      function createRingBeamWithHole(outerPts, innerPts, hDepth, yTop, mat, labelText) {
        var sh = new THREE.Shape();
        sh.moveTo(outerPts[0][0], -outerPts[0][1]);
        for (var i = 1; i < outerPts.length; i++) {
          sh.lineTo(outerPts[i][0], -outerPts[i][1]);
        }
        sh.closePath();
        var hole = new THREE.Path();
        hole.moveTo(innerPts[0][0], -innerPts[0][1]);
        for (var j = 1; j < innerPts.length; j++) {
          hole.lineTo(innerPts[j][0], -innerPts[j][1]);
        }
        hole.closePath();
        sh.holes.push(hole);
        var geo = new THREE.ExtrudeGeometry(sh, { depth: hDepth, bevelEnabled: false });
        var mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.y = yTop - hDepth;
        h.addEdges(mesh, 20, h.structEdgeMat);
        if (labelText) mesh.userData.partName = labelText;
        return mesh;
      }

      // Hệ Dầm khung chính chu vi Sàn Tầng 2 ĐÚC LIỀN KHỐI ĐỒNG ĐÁY (220×440 mm, y = 3,16 -> 3,60 m, TCVN 5574:2018):
      // - Vát khít góc 45° & mở nách dầm gánh trọn 100% tiết diện chân cột cấy CB1 (7,94; 4,20) và CB2 (11,88; 0,22) — KHÔNG CÒN KHE HỞ CHỮ V HAY HẪNG NỬA CỘT CB2!
      var perimOuterPts = [
        [0.00, 0.00],
        [12.00, 0.00],
        [12.00, 0.34],
        [8.05, 4.31],
        [0.00, 4.31]
      ];
      var perimInnerPts = [
        [0.22, 0.22],
        [11.77, 0.22],
        [11.77, 0.34],
        [11.69, 0.34],
        [7.94, 4.09],
        [0.22, 4.09]
      ];
      structAddedT2Group.add(createRingBeamWithHole(
        perimOuterPts, perimInnerPts, 0.44, F1_H, mats.structAddedBeam,
        'Hệ Dầm chính chu vi Sàn T2 đúc liền khối đồng đáy 220×440mm (Khóa khít góc 45° & ôm trọn 100% đế cột cấy CB1, CB2)'
      ));
      // 2 Dầm khung ngang chính bên trong nhà tại cốt Sàn T2 (+3,60 m): Trục 2 & Trục 3 (220×400 mm)
      structAddedT2Group.add(h.createBeamBetween(4.23, 0.22, 4.23, 4.09, 0.22, 0.40, F1_H, mats.structAddedBeam)); // Dầm ngang Trục 2 (220×400)
      structAddedT2Group.add(h.createBeamBetween(7.18, 0.22, 7.18, 4.09, 0.22, 0.40, F1_H, mats.structAddedBeam)); // Dầm ngang Trục 3 (220×400)

      // Hệ Dầm giằng khóa đỉnh cột Tầng 2 (+6,75 m, tiết diện 220×250 mm đúc liền khối vát khít góc 45°):
      // - TẠI TRỤC 2 (x = 4,23 m sát Téc 1500L): ĐÃ BỎ DẦM BÊ TÔNG NGANG (không vướng Téc nước & tiết kiệm chi phí mái tôn),
      //   THAY BẰNG 2 CỤM ĐẦU RÂU SẮT CHỜ NGANG 4Ø18 tại đầu Cột C3 (2-B) & C4 (2-A) để sau này lên Tầng 3 mới nối thép đổ dầm!
      // - TẠI TRỤC TƯỜNG NGĂN PHÒNG 2 (x = 6,26 m): BỔ SUNG DẦM NGANG 220×250mm khóa cứng đỉnh tường Phòng 2 & đỉnh Bổ trụ CB3, sau này lên tầng đỡ tường luôn!
      var yTopRingT2 = F1_H + F2_H;
      structAddedT2Group.add(createRingBeamWithHole(
        perimOuterPts, perimInnerPts, 0.25, yTopRingT2, mats.structAddedBeam,
        'Hệ Dầm giằng khóa đỉnh cột T2 đúc liền khối 220×250mm tại cốt +6,75m (Dự phòng nâng tầng)'
      ));
      // Cấy 2 cụm đầu râu sắt chờ ngang 4Ø18 tại Trục 2 (x = 4,23 m) thay cho dầm bê tông đã lược bỏ:
      addHorizontalBeamDowels(
        structAddedT2Group, 4.23, yTopRingT2, 0.22, 1, 0.62, mats.braceRod,
        'Đầu râu sắt chờ ngang 4Ø18 tại đầu Cột C3 (Trục 2-B · +6,75m) — Đã bỏ dầm ngang sát Téc 1500L, sau này lên Tầng 3 mới nối thép đổ dầm!'
      );
      addHorizontalBeamDowels(
        structAddedT2Group, 4.23, yTopRingT2, 4.09, -1, 0.62, mats.braceRod,
        'Đầu râu sắt chờ ngang 4Ø18 tại đầu Cột C4 (Trục 2-A · +6,75m) — Sau này lên Tầng 3 mới nối thép đổ dầm Trục 2!'
      );
      // Dầm ngang khóa đỉnh Tầng 2 tại x = 6,26 m (220×250 mm — đúng vị trí đánh dấu đỏ để khóa đỉnh trụ CB3 & sau này lên tầng đỡ tường luôn):
      var topBeam626 = h.createBeamBetween(6.26, 0.22, 6.26, 4.09, 0.22, 0.25, yTopRingT2, mats.structAddedBeam);
      topBeam626.userData.partName = 'Dầm ngang đỉnh Tầng 2 DP-M2 tại x=6,26m (220×250mm · Khóa đỉnh trụ CB3 & đỡ trực tiếp tường ngăn khi nâng Tầng 3)';
      structAddedT2Group.add(topBeam626);
      // Đầu râu sắt chờ ngang dự phòng tại đầu Cột C5 (Trục 3-B: x = 7,18 m)
      addHorizontalBeamDowels(
        structAddedT2Group, 7.18, yTopRingT2, 0.22, 1, 0.55, mats.braceRod,
        'Đầu râu sắt chờ ngang 4Ø18 tại đầu Cột C5 (Trục 3-B · +6,75m) — Chờ nối dầm Trục 3 khi nâng Tầng 3'
      );

      // 6 Cột / Bổ trụ BTCT bổ sung (Tách rõ phần Tầng 1 vào structAddedT1Group & phần Tầng 2 vào structAddedT2Group):
      var corbelCB1 = h.createBeamBetween(7.18, 4.10, 7.98, 4.20, 0.26, 0.45, -0.45, mats.structAddedBeam);
      corbelCB1.userData.partName = 'Dầm giằng móng mở rộng GM-CB1 (260×450mm · Khoan cấy thép Hilti vào Đài cọc DC3 đỡ trực tiếp chân cột góc CB1 từ móng)';
      structAddedT1Group.add(corbelCB1);
      var corbelCB2 = h.createBeamBetween(11.17, 0.16, 11.92, 0.22, 0.26, 0.45, -0.45, mats.structAddedBeam);
      corbelCB2.userData.partName = 'Dầm giằng móng mở rộng GM-CB2 (260×450mm · Khoan cấy thép Hilti vào Đài cọc DC4 đỡ trực tiếp chân cột góc CB2 từ móng)';
      structAddedT1Group.add(corbelCB2);

      var colCB1T1 = h.createBox(0.22, F1_H + 0.45, 0.22, 7.94, (F1_H - 0.45) / 2, 4.20, mats.structAddedCol, true);
      colCB1T1.userData.partName = 'Cột góc chịu lực Tầng 1: CB1 (220×220mm · Hạ thẳng xuống giằng đài cọc DC3)';
      structAddedT1Group.add(colCB1T1);
      addRebarDowels(structAddedT1Group, 7.94, 4.20, F1_H, 0.65, mats.braceRod, 'Thép chờ nối cột CB1 tại cốt Sàn T2 (+3,60m)');
      var colCB1T2 = h.createBox(0.22, F2_H, 0.22, 7.94, F1_H + F2_H / 2, 4.20, mats.structAddedCol, true);
      colCB1T2.userData.partName = 'Cột góc chịu lực Tầng 2: CB1 (220×220mm · Tách riêng lớp Kết cấu Tầng 2)';
      structAddedT2Group.add(colCB1T2);

      var colCB2T1 = h.createBox(0.22, F1_H + 0.45, 0.22, 11.88, (F1_H - 0.45) / 2, 0.22, mats.structAddedCol, true);
      colCB2T1.userData.partName = 'Cột góc chịu lực Tầng 1: CB2 (220×220mm · Hạ thẳng xuống giằng đài cọc DC4)';
      structAddedT1Group.add(colCB2T1);
      addRebarDowels(structAddedT1Group, 11.88, 0.22, F1_H, 0.65, mats.braceRod, 'Thép chờ nối cột CB2 tại cốt Sàn T2 (+3,60m)');
      var colCB2T2 = h.createBox(0.22, F2_H, 0.22, 11.88, F1_H + F2_H / 2, 0.22, mats.structAddedCol, true);
      colCB2T2.userData.partName = 'Cột góc chịu lực Tầng 2: CB2 (220×220mm · Tách riêng lớp Kết cấu Tầng 2)';
      structAddedT2Group.add(colCB2T2);

      structAddedT2Group.add(h.createBox(0.15, F2_H, 0.20, 6.26, F1_H + F2_H / 2, 2.06, mats.structAddedCol, true)); // CB3 (150×200)
      structAddedT2Group.add(h.createBox(0.18, WC1_H, 0.18, 3.05, F1_H + WC1_H / 2, 2.06, mats.structAddedCol, true)); // CB4 (180×180)
      structAddedT2Group.add(h.createBox(0.18, WC1_H, 0.18, 3.05, F1_H + WC1_H / 2, 0.11, mats.structAddedCol, true)); // CB5 (180×180 tâm Trục B)
      structAddedT2Group.add(h.createBox(0.18, WC1_H, 0.18, 4.23, F1_H + WC1_H / 2, 2.06, mats.structAddedCol, true)); // CB6 (180×180 tâm Trục 2)

      // Hệ Dầm phụ Sàn Tầng 2 (+3,60 m) — thuộc structAddedT2Group (cập nhật thêm dầm bo mép sàn máy giặt mở rộng tại ST_HOLE_LEFT_Z = 1,04 m):
      structAddedT2Group.add(h.createBeamBetween(6.26, 0.22, 6.26, 4.09, 0.22, 0.35, F1_H, mats.structAddedBeam)); // DP-T2A (220×350)
      structAddedT2Group.add(h.createBeamBetween(C.ST_CX, C.ST_Z1, 6.15, C.ST_Z1, 0.18, 0.30, F1_H, mats.structAddedBeam)); // DP-T2B khóa đỉnh Vế 2
      structAddedT2Group.add(h.createBeamBetween(4.34, C.ST_HOLE_LEFT_Z, C.ST_CX, C.ST_HOLE_LEFT_Z, 0.18, 0.26, F1_H, mats.structAddedBeam)); // Dầm đỡ mép sàn Máy giặt mở rộng (z=1,04m, đáy +3,34m -> thoát đầu 2,14m!)
      structAddedT2Group.add(h.createBeamBetween(C.ST_CX, C.ST_HOLE_LEFT_Z, C.ST_CX, C.ST_Z1, 0.16, 0.26, F1_H, mats.structAddedBeam)); // Dầm dọc khóa mép lỗ thang
      structAddedT2Group.add(h.createBeamBetween(3.05, 0.22, 3.05, 4.09, 0.20, 0.35, F1_H, mats.structAddedBeam)); // DP-WC1 (200×350)
      structAddedT2Group.add(h.createBeamBetween(3.15, 2.06, 4.12, 2.06, 0.20, 0.32, F1_H, mats.structAddedBeam)); // Dầm ngang CB4->CB6 (200×320)

      // Khung 4 dầm bo khép kín đỡ Téc đứng 1500L (180×250 mm, chịu tải > 3,2 tấn)
      var yTankBeam = F1_H + WC1_H + 0.12;
      structAddedT2Group.add(h.createBeamBetween(3.05 - 0.09, 2.06, 4.23 + 0.09, 2.06, 0.18, 0.25, yTankBeam, mats.structAddedBeam));
      structAddedT2Group.add(h.createBeamBetween(3.05 - 0.09, 0.11, 4.23 + 0.09, 0.11, 0.18, 0.25, yTankBeam, mats.structAddedBeam));
      structAddedT2Group.add(h.createBeamBetween(3.05, 0.20, 3.05, 1.97, 0.18, 0.25, yTankBeam, mats.structAddedBeam));
      structAddedT2Group.add(h.createBeamBetween(4.23, 0.20, 4.23, 1.97, 0.18, 0.25, yTankBeam, mats.structAddedBeam));

      // Công-xôn đua Ban công Sàn T2 (0,90 m, tiết diện 220×300 mm) + Dầm bo viền ngoài Ban công đúc liền khối vát góc 45° khít tuyệt đối (150×250 mm):
      [
        [0.11, 4.31, 0.11, 5.06],
        [4.23, 4.31, 4.23, 5.06],
        [7.18, 4.31, 7.18, 5.06],
        [8.02, 4.26, 8.95, 4.46],
        [10.02, 2.28, 10.60, 2.86]
      ].forEach(function (c) {
        structAddedT2Group.add(h.createBeamBetween(c[0], c[1], c[2], c[3], 0.22, 0.30, F1_H, mats.structAddedBeam));
      });
      var balcRimPts = [
        [0.00, 5.21],
        [8.363, 5.21],
        [12.00, 1.573],
        [12.00, 0.34],
        [11.85, 0.34],
        [11.85, 1.511],
        [8.301, 5.06],
        [0.00, 5.06]
      ];
      var balcRimBeam = h.createPolySlab(balcRimPts, 0.25, F1_H - 0.25, mats.structAddedBeam, true);
      balcRimBeam.userData.partName = 'Dầm bo viền ngoài Ban công 150×250mm đúc liền khối vát khít góc 45°';
      structAddedT2Group.add(balcRimBeam);
    }
  };
})(window.House3D);
