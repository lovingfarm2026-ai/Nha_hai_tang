/**
 * MÔ-ĐUN KẾT CẤU (STRUCTURE):
 * 1. Kết cấu đã thi công (Màu xám): Hệ móng đài cọc ép âm DC1–DC4, dầm giằng móng BTCT (-0,45 m) & cổ cột 7 cột chính.
 * 2. Kết cấu chưa thi công (Màu vàng cam): Thân 7 cột chính C1–C7 + 2 cột góc CB1–CB2 (dừng gọn tại +6,75 m chờ nâng Tầng 3),
 *    hệ dầm khung chính & dầm phụ Sàn Tầng 2 (+3,60 m), 3 trụ đỡ sàn Téc 1500L (CB4–CB6 — đã bỏ bổ trụ CB3),
 *    khung 4 dầm đỡ téc nước 1500L, hệ dầm công-xôn & bo ban công 0,90 m, lớp Giằng BTCT khóa đỉnh tường bao GT (110×150 mm)
 *    và 2 Lanh-tô cửa Tầng 2 (LT-P1, LT-P2).
 * 3. Toàn bộ cấu kiện đều được tách riêng từng mã hiệu & gắn `userData.structMeta` đồng bộ 100% với bản vẽ 2D.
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
      var structBeamsT2Group = ctx.groups.structBeamsT2Group || structAddedT2Group;

      var F1_H = C.F1_H;
      var F2_H = C.F2_H;
      var WC1_H = C.WC1_H;

      // Hàm gắn dữ liệu ký hiệu kết cấu đồng bộ giữa 3D (Click/Highlight) và Bản vẽ 2D
      function attachStructMeta(obj, meta) {
        if (!obj || !meta) return obj;
        obj.userData.structMeta = meta;
        obj.userData.partName = '[' + meta.code + '] ' + meta.kind + ' (' + meta.section + ' · ' + meta.axis + ' · ' + meta.elev + ')';
        return obj;
      }

      // =====================================================================
      // 1. KẾT CẤU ĐÃ ĐỔ: ĐÀI CỌC, GIẰNG MÓNG, 7 CỔ CỘT CHÍNH & RÂU THÉP CHỜ
      // =====================================================================
      function addPileCap(code, axisText, cx, cz, w, d, pileOffsets) {
        var secMm = Math.round(w * 1000) + '×' + Math.round(d * 1000) + '×700 mm';
        var cap = h.createBox(w, 0.70, d, cx, -0.80, cz, mats.structFooting, true);
        attachStructMeta(cap, {
          code: code,
          kind: 'Đài cọc ép BTCT (Đã thi công)',
          section: secMm + ' (' + pileOffsets.length + ' cọc)',
          axis: axisText,
          elev: 'Đỉnh -0,45 m · Đáy -1,15 m',
          rebar: 'BT B20 · Thép đáy Ø14a120–150 · a0 ≥ 40 mm (TCVN 5574:2018 Bảng 19)',
          sheet2d: 'KT-KC-01 (T1-01) · MC-01',
          existing: true
        });
        structExistGroup.add(cap);

        pileOffsets.forEach(function (po, idx) {
          var pile = h.createBox(0.20, 1.05, 0.20, cx + po[0], -1.65, cz + po[1], mats.structPile, true);
          attachStructMeta(pile, {
            code: 'COC-' + code + '-' + (idx + 1),
            kind: 'Cọc ép BTCT 200×200 (Đã thi công)',
            section: '200×200 mm',
            axis: axisText + ' (Cọc số ' + (idx + 1) + '/' + pileOffsets.length + ')',
            elev: 'Đầu cọc -1,12 m',
            rebar: '4Ø14 chủ · BT M250 (Giả định hiện trạng — cần hồ sơ ép cọc)',
            sheet2d: 'KT-KC-01 (T1-01)',
            existing: true
          });
          structExistGroup.add(pile);
        });
      }

      // 7 Đài cọc ép âm DC1–DC4 theo bản vẽ KT-KC-01
      addPileCap('DC1-1B', 'Giao Trục 1–B (0,11; 0,11)', 0.38, 0.38, 0.90, 0.90, [[-0.24, -0.24], [0.24, -0.24], [-0.24, 0.24]]);
      addPileCap('DC1-1A', 'Giao Trục 1–A (0,11; 4,20)', 0.38, 3.95, 0.90, 0.90, [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.24]]);
      addPileCap('DC2-2B', 'Giao Trục 2–B (4,23; 0,11)', 4.23, 0.38, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap('DC2-2A', 'Giao Trục 2–A (4,23; 4,20)', 4.23, 3.95, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap('DC3-3B', 'Giao Trục 3–B (7,18; 0,11)', 7.18, 0.38, 1.30, 0.95, [[-0.42, -0.24], [0.42, -0.24], [-0.42, 0.24], [0.42, 0.24]]);
      addPileCap('DC3-3A', 'Giao Trục 3–A (7,18; 4,20)', 7.18, 3.95, 1.05, 0.95, [[-0.30, -0.24], [0.30, -0.24], [0.0, 0.24]]);
      addPileCap('DC4-4B', 'Giao Trục 4–B (11,17; 0,11)', 11.05, 0.35, 1.05, 0.90, [[-0.30, -0.22], [0.30, -0.22], [-0.15, 0.24]]);

      // 6 Dầm giằng móng BTCT đã đổ (220×400 mm, đỉnh -0,45 m -> đáy -0,85 m)
      [
        { code: 'GM-B', x1: 0.11, z1: 0.11, x2: 11.17, z2: 0.11, axis: 'Dọc Trục B (1→4)' },
        { code: 'GM-A', x1: 0.11, z1: 4.20, x2: 7.18, z2: 4.20, axis: 'Dọc Trục A (1→3)' },
        { code: 'GM-Vát', x1: 7.18, z1: 4.20, x2: 11.17, z2: 0.11, axis: 'Mặt tiền vát 45° (C6→C7)' },
        { code: 'GM-1', x1: 0.11, z1: 0.11, x2: 0.11, z2: 4.20, axis: 'Dọc Trục 1 (B→A)' },
        { code: 'GM-2', x1: 4.23, z1: 0.11, x2: 4.23, z2: 4.20, axis: 'Dọc Trục 2 (B→A)' },
        { code: 'GM-3', x1: 7.18, z1: 0.11, x2: 7.18, z2: 4.20, axis: 'Dọc Trục 3 (B→A)' }
      ].forEach(function (gm) {
        var b = h.createBeamBetween(gm.x1, gm.z1, gm.x2, gm.z2, 0.22, 0.40, -0.45, mats.structFooting);
        attachStructMeta(b, {
          code: gm.code,
          kind: 'Dầm giằng móng BTCT (Đã thi công)',
          section: '220×400 mm',
          axis: gm.axis,
          elev: 'Đỉnh -0,45 m · Đáy -0,85 m',
          rebar: 'BT B20 · 3Ø18 trên/dưới · Đai Ø8a150 · a0 ≥ 40 mm',
          sheet2d: 'KT-KC-01 (T1-01)',
          existing: true
        });
        structExistGroup.add(b);
      });

      // 7 Cột chính BTCT 220×220 mm (C1→C7)
      // - straightDowel: true với 3 cột hậu Trục B (mái cao hở 151,6 cm > 120 cm -> để thẳng đứng nguyên cây 1,20 m)
      // - straightDowel: false với 4 cột vùng mái thấp -> đứng 0,50 m (+6,46→+6,96 m) + uốn gập chữ L ngang 0,70 m dưới mái tôn
      var MAIN_COLS = [
        { code: 'C1', axis: 'Giao Trục 1–B (0,11; 0,11)', x: 0.11, z: 0.11, upT2: true, straightDowel: true, foldDirX: 1 },
        { code: 'C2', axis: 'Giao Trục 1–A (0,11; 4,20)', x: 0.11, z: 4.20, upT2: true, straightDowel: false, foldDirX: 1 },
        { code: 'C3', axis: 'Giao Trục 2–B (4,23; 0,11)', x: 4.23, z: 0.11, upT2: true, straightDowel: true, foldDirX: 1 },
        { code: 'C4', axis: 'Giao Trục 2–A (4,23; 4,20)', x: 4.23, z: 4.20, upT2: true, straightDowel: false, foldDirX: 1 },
        { code: 'C5', axis: 'Giao Trục 3–B (7,18; 0,11)', x: 7.18, z: 0.11, upT2: true, straightDowel: true, foldDirX: -1 },
        { code: 'C7', axis: 'Giao Trục 4–B (11,17; 0,11)', x: 11.17, z: 0.11, upT2: true, straightDowel: false, foldDirX: -1 },
        { code: 'C6', axis: 'Giao Trục 3–A (7,18; 4,20)', x: 7.18, z: 4.20, upT2: true, straightDowel: false, foldDirX: 1 }
      ];

      function addRebarDowels(targetGroup, cx, cz, yBase, dowelLen, barMat, meta) {
        var dg = new THREE.Group();
        if (meta) attachStructMeta(dg, meta);
        dg.position.set(cx, yBase, cz);
        [[-0.068, -0.068], [0.068, -0.068], [-0.068, 0.068], [0.068, 0.068]].forEach(function (ro) {
          var bar = h.createCyl(0.011, 0.011, dowelLen, 8, ro[0], dowelLen / 2, ro[1], barMat);
          dg.add(bar);
          var hook = h.createBox(0.026, 0.014, 0.014, ro[0] * 0.7, dowelLen, ro[1], barMat, false);
          dg.add(hook);
        });
        dg.add(h.createBox(0.16, 0.012, 0.16, 0, Math.min(0.18, dowelLen * 0.35), 0, barMat, false));
        dg.add(h.createBox(0.16, 0.012, 0.16, 0, dowelLen * 0.68, 0, barMat, false));
        targetGroup.add(dg);
      }

      // Hàm dựng LỒNG RÂU THÉP CHỜ NÂNG TẦNG 3 (4Ø18 · Tổng dài 1,20 m từ mặt dừng bê tông cột +6,46 m):
      // = 440 mm (xuyên nút dầm-sàn T3 lên +6,90 m) + 760 mm (nối chồng 42d > 40d trên mặt sàn T3)
      function addT2FutureDowelCage(targetGroup, cx, cz, yBase, isStraight, foldDirX, barMat, meta) {
        var dg = new THREE.Group();
        if (meta) attachStructMeta(dg, meta);
        dg.position.set(cx, yBase, cz);
        var offsets = [[-0.068, -0.068], [0.068, -0.068], [-0.068, 0.068], [0.068, 0.068]];
        if (isStraight) {
          var fullLen = C.T2_DOWEL_LEN_FULL || 1.20;
          offsets.forEach(function (ro) {
            dg.add(h.createCyl(0.011, 0.011, fullLen, 8, ro[0], fullLen * 0.5, ro[1], barMat));
            dg.add(h.createCyl(0.015, 0.015, 0.04, 8, ro[0], fullLen + 0.01, ro[1], mats.pipeSoilRed)); // Mũ bịt PVC chống gỉ
          });
          [0.20, 0.44, 0.95].forEach(function (ty) {
            dg.add(h.createBox(0.16, 0.012, 0.16, 0, ty, 0, barMat, false));
          });
        } else {
          var vLen = 0.50; // +6,46 → +6,96 m (vượt sàn T3 +6,90 m 6 cm, thấp hơn đáy tôn mái thấp nhất +7,10 m tới 14 cm!)
          var hLen = 0.70; // 0,50 + 0,70 = 1,20 m tổng chiều dài thực tế
          var dir = foldDirX || 1;
          offsets.forEach(function (ro) {
            dg.add(h.createCyl(0.011, 0.011, vLen, 8, ro[0], vLen * 0.5, ro[1], barMat));
            var hBar = h.createCyl(0.011, 0.011, hLen, 8, ro[0] + dir * (hLen * 0.5), vLen, ro[1], barMat);
            hBar.rotation.z = Math.PI / 2;
            dg.add(hBar);
            dg.add(h.createCyl(0.015, 0.015, 0.036, 8, ro[0] + dir * hLen, vLen, ro[1], mats.pipeSoilRed)); // Mũ bịt PVC
          });
          [0.20, 0.44].forEach(function (ty) {
            dg.add(h.createBox(0.16, 0.012, 0.16, 0, ty, 0, barMat, false));
          });
          dg.add(h.createBox(0.012, 0.032, 0.16, dir * 0.45, vLen, 0, barMat, false)); // Đai khóa bó ngang
        }
        targetGroup.add(dg);
      }

      MAIN_COLS.forEach(function (c) {
        var neck = h.createBox(0.22, 0.45, 0.22, c.x, -0.225, c.z, mats.structExist, true);
        attachStructMeta(neck, {
          code: c.code,
          kind: 'Cổ cột móng BTCT (Đã thi công)',
          section: '220×220 mm',
          axis: c.axis,
          elev: '-0,45 m → ±0,00 m',
          rebar: '4Ø18 (CB400-V) · Đai Ø8a100 · a0 ≥ 40 mm',
          sheet2d: 'KT-KC-01 (T1-01)',
          existing: true
        });
        structExistGroup.add(neck);
        addRebarDowels(structExistGroup, c.x, c.z, 0.0, 0.68, mats.structExist, {
          code: c.code,
          kind: 'Thép râu chờ chân cột (Đã thi công)',
          section: '4Ø18 · Chờ 680 mm',
          axis: c.axis,
          elev: '±0,00 m → +0,68 m',
          rebar: '4Ø18 (CB400-V) · Nối chồng l_lap ≥ 35d–45d (TCVN 5574:2018)',
          sheet2d: 'KT-KC-01 (T1-01)',
          existing: true
        });
      });

      // =====================================================================
      // 2. KẾT CẤU CHƯA THI CÔNG (MÀU VÀNG CAM)
      //    - Sàn T1 → Sàn T2 = 3,60 m (+3,60 m). Sàn T2 → Sàn T3 tương lai = 3,30 m (+6,90 m).
      //    - Đổ bê tông 9 cột T2 dừng đúng ĐÁY DẦM SÀN T3 (220×440): +6,90 - 0,44 = +6,46 m
      //      => Chiều cao đổ cột T2 = 2,86 m (+3,60 → +6,46 m, TCVN 4453:1995 Điều 6.6.3).
      //    - Giằng BTCT khóa tường bao GT (110×150 mm) đồng phẳng đỉnh cột: +6,31 → +6,46 m.
      //      Trên GT xây 29 cm gạch mác thấp lên chân kèo (+6,75 m), giữ kèo bằng ty neo M12 ngàm vào GT.
      //    - Râu chờ 4Ø18 dài 1,20 m (440 mm xuyên nút dầm-sàn T3 + 760 mm nối chồng 42d > 40d).
      // =====================================================================
      var T2_COL_POUR_H = C.T2_COL_POUR_H || 2.86;
      var F2_COL_H = T2_COL_POUR_H + 0.001; // +3,60 → +6,461 m (phẳng đỉnh giằng GT, +1 mm chống Z-fighting)
      var T2_TIE_BELT_H = C.T2_TIE_BELT_H || 0.15;

      MAIN_COLS.forEach(function (c) {
        var colT1 = h.createBox(0.22, F1_H, 0.22, c.x, F1_H / 2, c.z, mats.structAddedCol, true);
        attachStructMeta(colT1, {
          code: c.code,
          kind: 'Cột chính BTCT Tầng 1 (Chưa thi công)',
          section: '220×220 mm',
          axis: c.axis,
          elev: '±0,00 m → +3,60 m',
          rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · a0 = 25 mm (TCVN 5574:2018)',
          sheet2d: 'KT-KC-01 (T1-01) · MC-01',
          existing: false
        });
        structAddedT1Group.add(colT1);
        addRebarDowels(structAddedT1Group, c.x, c.z, F1_H, 0.72, mats.braceRod, {
          code: c.code,
          kind: 'Thép chờ nối cột Tầng 1 → Tầng 2',
          section: '4Ø18 · Chờ 720 mm (40d)',
          axis: c.axis,
          elev: '+3,60 m → +4,32 m',
          rebar: 'CB400-V · Đai định vị Ø8 (TCVN 5574:2018 Điều 10.3.3)',
          sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01',
          existing: false
        });

        if (c.upT2) {
          var colT2 = h.createBox(0.22, F2_COL_H, 0.22, c.x, F1_H + F2_COL_H / 2, c.z, mats.structAddedCol, true);
          attachStructMeta(colT2, {
            code: c.code,
            kind: 'Cột chính BTCT Tầng 2 (Dừng đúng đáy dầm Sàn T3)',
            section: '220×220 mm · Cao 2,86 m',
            axis: c.axis,
            elev: '+3,60 m → +6,46 m (Sàn T3 +6,90 m, dầm T3 220×440)',
            rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · Mạch ngừng chuẩn TCVN 4453:1995 Điều 6.6.3',
            sheet2d: 'KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
            existing: false
          });
          structAddedT2Group.add(colT2);
          addT2FutureDowelCage(structAddedT2Group, c.x, c.z, F1_H + F2_COL_H, c.straightDowel, c.foldDirX, mats.braceRod, {
            code: c.code,
            kind: c.straightDowel ? 'Râu thép chờ nâng Tầng 3 (Thẳng đứng)' : 'Râu thép chờ nâng Tầng 3 (Đứng 50cm + Gập L 70cm)',
            section: '4Ø18 · Tổng dài 1.200 mm (440 + 760 mm)',
            axis: c.axis,
            elev: c.straightDowel ? '+6,46 m → +7,66 m (kín dưới mái cao)' : '+6,46 m → +6,96 m (gập ngang 70cm dưới mái thấp)',
            rebar: '440 mm xuyên dầm-sàn T3 + 760 mm nối chồng (42d > 40d) hoặc Coupler Ø18 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
            sheet2d: 'KC-MAI-T2-04 (T2-04)',
            existing: false
          });
        }
      });

      // Lồng râu thép chờ nâng Tầng 3 (1,20 m · Đứng 50 cm + Gập L ngang 70 cm) cho 2 cột góc CB1 & CB2
      addT2FutureDowelCage(structAddedT2Group, 7.94, 4.20, F1_H + F2_COL_H, false, -1, mats.braceRod, {
        code: 'CB1',
        kind: 'Râu thép chờ nâng Tầng 3 (Đứng 50cm + Gập L 70cm)',
        section: '4Ø18 · Tổng dài 1.200 mm (440 + 760 mm)',
        axis: 'Góc vát A–Vát (7,94; 4,20)',
        elev: '+6,46 m → +6,96 m (gập ngang 70cm dọc Trục A)',
        rebar: '440 mm xuyên dầm-sàn T3 + 760 mm nối chồng (42d > 40d) hoặc Coupler Ø18 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });
      addT2FutureDowelCage(structAddedT2Group, 11.88, 0.22, F1_H + F2_COL_H, false, -1, mats.braceRod, {
        code: 'CB2',
        kind: 'Râu thép chờ nâng Tầng 3 (Đứng 50cm + Gập L 70cm)',
        section: '4Ø18 · Tổng dài 1.200 mm (440 + 760 mm)',
        axis: 'Góc vát 4–Vát (11,88; 0,22)',
        elev: '+6,46 m → +6,96 m (gập ngang 70cm vào trong)',
        rebar: '440 mm xuyên dầm-sàn T3 + 760 mm nối chồng (42d > 40d) hoặc Coupler Ø18 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });

      // Hệ Dầm khung chính chu vi Sàn Tầng 2 (220×440 mm, y = +3,16 → +3,60 m) — TÁCH RIÊNG 4 ĐOẠN VÁT KHÍT 100%:
      function addPolyBeam(targetGroup, pts, hDepth, yBottom, mat, meta) {
        var mesh = h.createPolySlab(pts, hDepth, yBottom, mat, false);
        h.addEdges(mesh, 20, h.structEdgeMat);
        attachStructMeta(mesh, meta);
        targetGroup.add(mesh);
        return mesh;
      }

      addPolyBeam(structBeamsT2Group, [
        [0.00, 0.00],
        [12.00, 0.00],
        [11.77, 0.22],
        [0.22, 0.22]
      ], 0.44, F1_H - 0.44, mats.structAddedBeam, {
        code: 'DC-B',
        kind: 'Dầm khung chính Sàn T2 (Chu vi)',
        section: '220×440 mm',
        axis: 'Dọc Trục B (x = 0,00 → 12,00 m)',
        elev: 'Đỉnh +3,60 m · Đáy +3,16 m (hở trần T1: 16 cm)',
        rebar: '3Ø18 trên + 3Ø18 dưới · Đai Ø8a100/150 (TCVN 5574:2018)',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });

      addPolyBeam(structBeamsT2Group, [
        [0.00, 0.00],
        [0.22, 0.22],
        [0.22, 4.09],
        [0.00, 4.31]
      ], 0.44, F1_H - 0.44, mats.structAddedBeam, {
        code: 'DC1',
        kind: 'Dầm khung chính Sàn T2 (Chu vi)',
        section: '220×440 mm',
        axis: 'Dọc Trục 1 (z = 0,00 → 4,31 m)',
        elev: 'Đỉnh +3,60 m · Đáy +3,16 m (hở trần T1: 16 cm)',
        rebar: '3Ø18 trên + 3Ø18 dưới · Đai Ø8a100/150 (TCVN 5574:2018)',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });

      addPolyBeam(structBeamsT2Group, [
        [0.00, 4.31],
        [0.22, 4.09],
        [7.899, 4.09],
        [7.99, 4.31]
      ], 0.44, F1_H - 0.44, mats.structAddedBeam, {
        code: 'DC-A',
        kind: 'Dầm khung chính Sàn T2 (Mặt ngõ 8m)',
        section: '220×440 mm',
        axis: 'Dọc Trục A (x = 0,00 → 7,99 m)',
        elev: 'Đỉnh +3,60 m · Đáy +3,16 m (hở trần T1: 16 cm)',
        rebar: '3Ø18 trên + 3Ø18 dưới · Đai Ø8a100/150 (TCVN 5574:2018)',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });

      addPolyBeam(structBeamsT2Group, [
        [7.99, 4.31],
        [7.899, 4.09],
        [11.769, 0.22],
        [12.00, 0.00],
        [12.00, 0.30]
      ], 0.44, F1_H - 0.44, mats.structAddedBeam, {
        code: 'DC-Vát',
        kind: 'Dầm khung chính mặt tiền vát 45°',
        section: '220×440 mm (nhịp xiên 5,58 m)',
        axis: 'Tuyến vát 45° (CB1 → CB2)',
        elev: 'Đỉnh +3,60 m · Đáy +3,16 m (hở trần T1: 16 cm)',
        rebar: '3Ø20 trên + 3Ø20 dưới · Đai kín chịu xoắn Ø8a100 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });

      // 2 Dầm khung ngang chính bên trong nhà tại cốt Sàn T2 (+3,60 m): DC2 (Trục 2) & DC3 (Trục 3) — 220×400 mm
      var beamAxis2 = h.createBeamBetween(4.23, 0.22, 4.23, 4.09, 0.22, 0.40, F1_H, mats.structAddedBeam);
      attachStructMeta(beamAxis2, {
        code: 'DC2',
        kind: 'Dầm khung chính Sàn T2',
        section: '220×400 mm',
        axis: 'Dọc Trục 2 (x = 4,23 m · B→A)',
        elev: 'Đỉnh +3,60 m · Đáy +3,20 m (hở trần T1: 20 cm)',
        rebar: '3Ø18 trên + 3Ø18 dưới · Đai Ø8a100/150 (TCVN 5574:2018)',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });
      structBeamsT2Group.add(beamAxis2);

      var beamAxis3 = h.createBeamBetween(7.18, 0.22, 7.18, 4.09, 0.22, 0.40, F1_H, mats.structAddedBeam);
      attachStructMeta(beamAxis3, {
        code: 'DC3',
        kind: 'Dầm khung chính Sàn T2',
        section: '220×400 mm',
        axis: 'Dọc Trục 3 (x = 7,18 m · B→A)',
        elev: 'Đỉnh +3,60 m · Đáy +3,20 m (hở trần T1: 20 cm)',
        rebar: '3Ø18 trên + 3Ø18 dưới · Đai Ø8a100/150 (TCVN 5574:2018)',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });
      structBeamsT2Group.add(beamAxis3);

      // LỚP GIẰNG BTCT KHÓA TƯỜNG BAO TẦNG 2 (GT: 110×150 mm · Cốt +6,31 → +6,46 m = Đồng phẳng đỉnh cột T2 & Đáy dầm Sàn T3):
      // - Nằm ngay trên trần giả T2 (+6,30 m), giữ phẳng tường 110 mm; trên GT xây 29 cm gạch mác thấp M50 lên chân kèo (+6,75 m)
      //   kèm ty neo M12 ngàm vào lòng GT để chống gió bốc mái tôn (4,5–5,0 tấn).
      // - Khi nâng Tầng 3 (sàn +6,90 m): hất bỏ 4 hàng gạch trên +6,46 m -> ghép cốp pha đổ dầm 220×440 + sàn T3 liền khối!
      var yTopTieBottom = F1_H + T2_COL_POUR_H - T2_TIE_BELT_H; // +6,31 m -> đỉnh giằng = +6,46 m
      addPolyBeam(structAddedT2Group, [
        [-0.0015, -0.0015],
        [12.0015, -0.0015],
        [11.8885, 0.1115],
        [0.1115, 0.1115]
      ], T2_TIE_BELT_H, yTopTieBottom, mats.structAddedBeam, {
        code: 'GT-B',
        kind: 'Giằng BTCT khóa tường bao T2 (= Đáy dầm T3)',
        section: '110×150 mm (phẳng tường 110)',
        axis: 'Tường hậu Trục B (x = 0 → 12,00 m)',
        elev: '+6,31 m → +6,46 m (+2,71 → +2,86 m từ sàn T2)',
        rebar: '4Ø10 (CB300-V) · Đai Ø6a200 · Ty neo M12×450 giữ kèo mái tôn [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });

      addPolyBeam(structAddedT2Group, [
        [-0.0015, -0.0015],
        [0.1115, 0.1115],
        [0.1115, 4.1985],
        [-0.0015, 4.3115]
      ], T2_TIE_BELT_H, yTopTieBottom, mats.structAddedBeam, {
        code: 'GT-1',
        kind: 'Giằng BTCT khóa tường bao T2 (= Đáy dầm T3)',
        section: '110×150 mm (phẳng tường 110)',
        axis: 'Tường hồi Trục 1 (z = 0 → 4,31 m)',
        elev: '+6,31 m → +6,46 m (+2,71 → +2,86 m từ sàn T2)',
        rebar: '4Ø10 (CB300-V) · Đai Ø6a200 · Neo xuyên C1→C2',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });

      addPolyBeam(structAddedT2Group, [
        [-0.0015, 4.3115],
        [0.1115, 4.1985],
        [7.9438, 4.1985],
        [7.9906, 4.3115]
      ], T2_TIE_BELT_H, yTopTieBottom, mats.structAddedBeam, {
        code: 'GT-A',
        kind: 'Giằng BTCT khóa tường bao T2 (= Đáy dầm T3)',
        section: '110×150 mm (phẳng tường 110)',
        axis: 'Tường mặt ngõ 8m Trục A (x = 0 → 7,99 m)',
        elev: '+6,31 m → +6,46 m (+2,71 → +2,86 m từ sàn T2)',
        rebar: '4Ø10 (CB300-V) · Đai Ø6a200 · Ty neo M12×450 giữ kèo mái tôn [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });

      addPolyBeam(structAddedT2Group, [
        [7.9906, 4.3115],
        [7.9438, 4.1985],
        [11.8885, 0.2538],
        [11.8885, 0.1115],
        [12.0015, -0.0015],
        [12.0015, 0.3006]
      ], T2_TIE_BELT_H, yTopTieBottom, mats.structAddedBeam, {
        code: 'GT-Vát',
        kind: 'Giằng BTCT khóa tường mặt vát 45° (= Đáy dầm T3)',
        section: '110×150 mm (phẳng tường 110)',
        axis: 'Tường mặt vát 45° & hồi góc Trục 4 (CB1 → CB2 → C7)',
        elev: '+6,31 m → +6,46 m (+2,71 → +2,86 m từ sàn T2)',
        rebar: '4Ø10 (CB300-V) · Đai Ø6a200 · Ty neo M12×450 giữ kèo mái tôn [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KC-MAI-T2-04 (T2-04)',
        existing: false
      });

      // 2 Lanh-tô BTCT cửa đi Tầng 2 (110×120 mm, cao độ đáy +5,75 m ngay trên ô cửa 2,15 m)
      var ltP1 = h.createBeamBetween(4.18, C.T2_SLIDE_DOOR_Z - 0.60, 4.18, C.T2_SLIDE_DOOR_Z + 0.60, 0.113, 0.12, F1_H + 2.27, mats.structAddedBeam);
      attachStructMeta(ltP1, {
        code: 'LT-P1',
        kind: 'Lanh-tô BTCT cửa đi Phòng 1 T2',
        section: '110×120 mm · Dài 1,20 m',
        axis: 'Vách Phòng 1 (x = 4,18 m · z = 2,22 → 3,42 m)',
        elev: '+5,75 m → +5,87 m (cao +2,15 m từ sàn T2)',
        rebar: '2Ø10 chủ · Đai Ø6a150 · Gối tường mỗi bên 20 cm',
        sheet2d: 'KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structAddedT2Group.add(ltP1);

      var ltP2 = h.createBeamBetween(6.26, C.T2_P2_DOOR_Z - 0.60, 6.26, C.T2_P2_DOOR_Z + 0.60, 0.113, 0.12, F1_H + 2.27, mats.structAddedBeam);
      attachStructMeta(ltP2, {
        code: 'LT-P2',
        kind: 'Lanh-tô BTCT cửa đi Phòng 2 T2 (thay cho CB3)',
        section: '110×120 mm · Dài 1,20 m',
        axis: 'Vách Phòng 2 (x = 6,26 m · z = 2,50 → 3,70 m)',
        elev: '+5,75 m → +5,87 m (cao +2,15 m từ sàn T2)',
        rebar: '2Ø10 chủ · Đai Ø6a150 · Gối tường mỗi bên 20 cm',
        sheet2d: 'KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structAddedT2Group.add(ltP2);

      // 2 Đế mở rộng đài cọc GM-CB1 & GM-CB2 (đồng đáy đài cọc -1,15 m) đỡ 2 cột góc CB1 & CB2
      var corbelCB1 = h.createBeamBetween(7.29, 4.20, 8.05, 4.20, 0.22, 0.701, -0.448, mats.structAddedBeam);
      attachStructMeta(corbelCB1, {
        code: 'GM-CB1',
        kind: 'Đế mở rộng đài cọc (Khoan cấy Hilti)',
        section: '220×700 mm',
        axis: 'Thẳng tâm Trục A (z = 4,20 m · x = 7,29 → 8,05 m)',
        elev: 'Đỉnh -0,45 m · Đáy -1,15 m (đồng đáy DC3-3A)',
        rebar: '3Ø18 trên/dưới + 2Ø14 giá · Đai Ø8a100 · Neo Hilti [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01)',
        existing: false
      });
      structAddedT1Group.add(corbelCB1);

      var corbelCB2 = h.createBeamBetween(11.28, 0.165, 11.99, 0.165, 0.33, 0.701, -0.448, mats.structAddedBeam);
      attachStructMeta(corbelCB2, {
        code: 'GM-CB2',
        kind: 'Đế mở rộng đài cọc (Khoan cấy Hilti)',
        section: '330×700 mm',
        axis: 'Song song Trục B (z = 0,00 → 0,33 m · x = 11,28 → 11,99 m)',
        elev: 'Đỉnh -0,45 m · Đáy -1,15 m (đồng đáy DC4-4B)',
        rebar: '4Ø18 trên/dưới + 2Ø14 giá · Đai 4 nhánh Ø8a100 · Neo Hilti [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01)',
        existing: false
      });
      structAddedT1Group.add(corbelCB2);

      // 2 Cột góc chịu lực xuyên suốt T1–T2: CB1 & CB2
      var colCB1T1 = h.createBox(0.22, F1_H + 0.45, 0.22, 7.94, (F1_H - 0.45) / 2, 4.20, mats.structAddedCol, true);
      attachStructMeta(colCB1T1, {
        code: 'CB1',
        kind: 'Cột góc chịu lực vát 45° (Tầng 1)',
        section: '220×220 mm',
        axis: 'Góc A–Vát (7,94; 4,20)',
        elev: '-0,45 m → +3,60 m (xuống đế GM-CB1)',
        rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · Neo thẳng đáy đài DC3',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structAddedT1Group.add(colCB1T1);
      addRebarDowels(structAddedT1Group, 7.94, 4.20, F1_H, 0.65, mats.braceRod, {
        code: 'CB1',
        kind: 'Thép chờ nối cột CB1 (T1 → T2)',
        section: '4Ø18 · Chờ 650 mm',
        axis: 'Góc A–Vát (7,94; 4,20)',
        elev: '+3,60 m → +4,25 m',
        rebar: 'CB400-V · Nối chồng TCVN 5574:2018 Điều 10.3.3',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01',
        existing: false
      });

      var colCB1T2 = h.createBox(0.22, F2_COL_H, 0.22, 7.94, F1_H + F2_COL_H / 2, 4.20, mats.structAddedCol, true);
      attachStructMeta(colCB1T2, {
        code: 'CB1',
        kind: 'Cột góc chịu lực vát 45° (T2 · Dừng đáy dầm T3)',
        section: '220×220 mm · Cao 2,86 m',
        axis: 'Góc A–Vát (7,94; 4,20)',
        elev: '+3,60 m → +6,46 m (Sàn T3 +6,90 m, dầm T3 220×440)',
        rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · Mạch ngừng TCVN 4453:1995',
        sheet2d: 'KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });
      structAddedT2Group.add(colCB1T2);

      var colCB2T1 = h.createBox(0.22, F1_H + 0.45, 0.22, 11.88, (F1_H - 0.45) / 2, 0.22, mats.structAddedCol, true);
      attachStructMeta(colCB2T1, {
        code: 'CB2',
        kind: 'Cột góc chịu lực vát 45° (Tầng 1)',
        section: '220×220 mm',
        axis: 'Góc 4–Vát (11,88; 0,22)',
        elev: '-0,45 m → +3,60 m (xuống đế GM-CB2)',
        rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · Neo thẳng đáy đài DC4',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structAddedT1Group.add(colCB2T1);
      addRebarDowels(structAddedT1Group, 11.88, 0.22, F1_H, 0.65, mats.braceRod, {
        code: 'CB2',
        kind: 'Thép chờ nối cột CB2 (T1 → T2)',
        section: '4Ø18 · Chờ 650 mm',
        axis: 'Góc 4–Vát (11,88; 0,22)',
        elev: '+3,60 m → +4,25 m',
        rebar: 'CB400-V · Nối chồng TCVN 5574:2018 Điều 10.3.3',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01',
        existing: false
      });

      var colCB2T2 = h.createBox(0.22, F2_COL_H, 0.22, 11.88, F1_H + F2_COL_H / 2, 0.22, mats.structAddedCol, true);
      attachStructMeta(colCB2T2, {
        code: 'CB2',
        kind: 'Cột góc chịu lực vát 45° (T2 · Dừng đáy dầm T3)',
        section: '220×220 mm · Cao 2,86 m',
        axis: 'Góc 4–Vát (11,88; 0,22)',
        elev: '+3,60 m → +6,46 m (Sàn T3 +6,90 m, dầm T3 220×440)',
        rebar: '4Ø18 (CB400-V) · Đai Ø8a100/150 · Mạch ngừng TCVN 4453:1995',
        sheet2d: 'KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });
      structAddedT2Group.add(colCB2T2);

      // 3 Trụ đỡ sàn Téc nước Inox 1500L trên nóc WC P1 (ĐÃ XÓA BỔ TRỤ CB3!)
      [
        { code: 'CB4', x: 2.85, z: 2.06, axis: 'Góc trước trái WC P1 (2,85; 2,06)' },
        { code: 'CB5', x: 2.85, z: 0.11, axis: 'Tâm Trục B góc sau WC P1 (2,85; 0,11)' },
        { code: 'CB6', x: 4.23, z: 2.06, axis: 'Tâm Trục 2 góc trước phải WC P1 (4,23; 2,06)' }
      ].forEach(function (tp) {
        var pier = h.createBox(0.18, WC1_H, 0.18, tp.x, F1_H + WC1_H / 2, tp.z, mats.structAddedCol, true);
        attachStructMeta(pier, {
          code: tp.code,
          kind: 'Trụ đỡ sàn BTCT Téc nước 1500L',
          section: '180×180 mm',
          axis: tp.axis,
          elev: '+3,60 m → +5,88 m (đỡ khung dầm DT-1..4)',
          rebar: '4Ø14 (CB400-V) · Đai Ø6a150 · a0 = 25–30 mm [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-T2-01 (T2-01) · CN-T2-02 (T2-02)',
          existing: false
        });
        structAddedT2Group.add(pier);
      });

      // Hệ Dầm phụ Sàn Tầng 2 (+3,60 m) — tách riêng vào structBeamsT2Group:
      var beamDpT2A = h.createBeamBetween(6.26, 0.22, 6.26, 4.09, 0.22, 0.35, F1_H, mats.structAddedBeam);
      attachStructMeta(beamDpT2A, {
        code: 'DP-T2A',
        kind: 'Dầm phụ Sàn T2 (Đỡ tường ngăn Phòng 2)',
        section: '220×350 mm',
        axis: 'x = 6,26 m (Trục B → Trục A)',
        elev: 'Đỉnh +3,60 m · Đáy +3,25 m (hở trần T1: 25 cm)',
        rebar: '3Ø16 trên + 3Ø16 dưới · Đai Ø8a100/150 (đã giảm tải do bỏ CB3)',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });
      structBeamsT2Group.add(beamDpT2A);

      var beamDpT2B = h.createBeamBetween(4.34, C.ST_Z1 + 0.09, 6.15, C.ST_Z1 + 0.09, 0.18, 0.30, F1_H, mats.structAddedBeam);
      attachStructMeta(beamDpT2B, {
        code: 'DP-T2B',
        kind: 'Dầm khóa mép lỗ cầu thang',
        section: '180×300 mm',
        axis: 'z = 2,67 m (Trục 2 → DP-T2A)',
        elev: 'Đỉnh +3,60 m · Đáy +3,30 m (hở trần T1: 30 cm)',
        rebar: '2Ø16 trên + 3Ø16 dưới · Đai treo nút giao [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });
      structBeamsT2Group.add(beamDpT2B);

      var beamWasherEdge = h.createBeamBetween(4.34, C.ST_HOLE_LEFT_Z + 0.08, C.ST_CX - 0.17, C.ST_HOLE_LEFT_Z + 0.08, 0.16, 0.22, F1_H, mats.structAddedBeam);
      attachStructMeta(beamWasherEdge, {
        code: 'DP-MG',
        kind: 'Dầm phụ đỡ mép sàn Máy giặt Sảnh T2',
        section: '160×220 mm',
        axis: 'z = 1,34 m (Trục 2 → DP-TH)',
        elev: 'Đỉnh +3,60 m · Đáy +3,38 m (hở trần T1: 38 cm)',
        rebar: '2Ø14 trên + 2Ø14 dưới · Đai Ø6a150 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structBeamsT2Group.add(beamWasherEdge);

      var beamStairLong = h.createBeamBetween(C.ST_CX - 0.25, C.ST_HOLE_LEFT_Z + 0.16, C.ST_CX - 0.25, C.ST_Z1, 0.16, 0.26, F1_H, mats.structAddedBeam);
      attachStructMeta(beamStairLong, {
        code: 'DP-TH',
        kind: 'Dầm dọc khóa mép lỗ cầu thang',
        section: '160×260 mm',
        axis: 'x = 5,02 m (DP-MG → DP-T2B)',
        elev: 'Đỉnh +3,60 m · Đáy +3,34 m (hở trần T1: 34 cm)',
        rebar: '2Ø14 trên + 2Ø14 dưới · Thép xiên 45° góc lỗ [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structBeamsT2Group.add(beamStairLong);

      var beamDpWc1 = h.createBeamBetween(2.85, 0.22, 2.85, 4.09, 0.20, 0.35, F1_H, mats.structAddedBeam);
      attachStructMeta(beamDpWc1, {
        code: 'DP-WC1',
        kind: 'Dầm phụ Sàn T2 (Đỡ trụ Téc CB4 & vách WC P1)',
        section: '200×350 mm',
        axis: 'x = 2,85 m (Trục B → Trục A)',
        elev: 'Đỉnh +3,60 m · Đáy +3,25 m (hở trần T1: 25 cm)',
        rebar: '3Ø16 trên + 3Ø16 dưới · Đai Ø8a100/150 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · MC-01 · T2-01',
        existing: false
      });
      structBeamsT2Group.add(beamDpWc1);

      var beamCrossCb4Cb6 = h.createBeamBetween(2.95, 2.06, 4.12, 2.06, 0.20, 0.32, F1_H, mats.structAddedBeam);
      attachStructMeta(beamCrossCb4Cb6, {
        code: 'DP-WC1B',
        kind: 'Dầm ngang khóa chân trụ Téc CB4 → CB6',
        section: '200×320 mm',
        axis: 'z = 2,06 m (DP-WC1 → Trục 2)',
        elev: 'Đỉnh +3,60 m · Đáy +3,28 m (hở trần T1: 28 cm)',
        rebar: '2Ø16 trên + 3Ø16 dưới · Đai treo nút giao DP-WC1 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });
      structBeamsT2Group.add(beamCrossCb4Cb6);

      // Khung 4 dầm bo khép kín đỡ Bồn ngang Tân Á 1500L F1140 (180×250 mm, đỉnh +6,00 m)
      var yTankBeam = F1_H + WC1_H + 0.12;
      [
        { code: 'DT-1', x1: 2.85 - 0.09, z1: 2.06, x2: 4.23 + 0.09, z2: 2.06, axis: 'Mép trước sàn Téc (z = 2,06 m · CB4→CB6)' },
        { code: 'DT-2', x1: 2.85 - 0.09, z1: 0.11, x2: 4.23 + 0.09, z2: 0.11, axis: 'Mép sau sàn Téc (z = 0,11 m · CB5→C3)' },
        { code: 'DT-3', x1: 2.85, z1: 0.20, x2: 2.85, z2: 1.97, axis: 'Mép trái sàn Téc (x = 2,85 m · CB5→CB4)' },
        { code: 'DT-4', x1: 4.23, z1: 0.20, x2: 4.23, z2: 1.97, axis: 'Mép phải sàn Téc (x = 4,23 m · C3→CB6)' }
      ].forEach(function (tb) {
        var b = h.createBeamBetween(tb.x1, tb.z1, tb.x2, tb.z2, 0.18, 0.25, yTankBeam, mats.structAddedBeam);
        attachStructMeta(b, {
          code: tb.code,
          kind: 'Dầm khung đỡ sàn BTCT Téc nước 1500L',
          section: '180×250 mm',
          axis: tb.axis,
          elev: 'Đỉnh +6,00 m · Đáy +5,75 m',
          rebar: '2Ø14 trên + 2Ø14 dưới · Đai Ø6a150 · a0 = 25–30 mm [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'CN-T2-02 (T2-02) · KC-MAI-T2-04',
          existing: false
        });
        structAddedT2Group.add(b);
      });

      // Hệ Dầm công-xôn đua Ban công Sàn T2 (220×300 mm) HẠ CỐT ÂM 5,5 CM DƯỚI SÀN TRONG NHÀ:
      // - Đỉnh BTCT dầm công-xôn & dầm bo ngoài: +3,545 m (âm 20 mm dưới mặt gạch hoàn thiện ban công +3,565 m, KHÔNG nhô lên mặt sàn!)
      // - Đáy dầm công-xôn: +3,245 m (vẫn cao hơn đáy dầm chính DC-A/DC-Vát +3,160 m là 8,5 cm)
      var BALC_DROP = 0.055;
      var yTopBalc = F1_H - BALC_DROP; // +3,545 m

      [
        { code: 'CX-1', x1: 0.1085, z1: 4.31, x2: 0.1085, z2: 5.06, axis: 'Công-xôn Trục 1 (x = 0,11 m · đua 0,90 m)' },
        { code: 'CX-2', x1: 4.23, z1: 4.31, x2: 4.23, z2: 5.06, axis: 'Công-xôn Trục 2 (x = 4,23 m · đua 0,90 m)' },
        { code: 'CX-3', x1: 7.18, z1: 4.31, x2: 7.18, z2: 5.06, axis: 'Công-xôn Trục 3 (x = 7,18 m · đua 0,90 m)' },
        { code: 'CX-V1', x1: 10.02, z1: 2.28, x2: 10.55, z2: 2.81, axis: 'Công-xôn giữa nhịp mặt vát 45°' }
      ].forEach(function (c) {
        var cantBeam = h.createBeamBetween(c.x1, c.z1, c.x2, c.z2, 0.22, 0.30, yTopBalc, mats.structAddedBeam);
        attachStructMeta(cantBeam, {
          code: c.code,
          kind: 'Dầm công-xôn đua Ban công T2 (Hạ cốt âm)',
          section: '220×300 mm',
          axis: c.axis,
          elev: 'Đỉnh +3,545 m (âm 5,5 cm so với sàn trong nhà · dưới gạch BC +3,565 m) · Đáy +3,245 m',
          rebar: 'Lớp trên 3Ø16 uốn chuyển cốt 55 mm neo ≥ 1,70 m (1,5×L_đua) · Đai Ø8a100 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
          existing: false
        });
        structBeamsT2Group.add(cantBeam);
      });

      // CX-A: Công-xôn vươn thẳng Trục A nối từ Cột CB1 ra khít dầm bo Ban công (hạ cốt âm +3,545 m)
      addPolyBeam(structBeamsT2Group, [
        [7.990, 4.31],
        [9.051, 4.31],
        [9.271, 4.09],
        [8.210, 4.09]
      ], 0.30, yTopBalc - 0.30, mats.structAddedBeam, {
        code: 'CX-A',
        kind: 'Dầm công-xôn vươn thẳng Trục A (Hạ cốt âm)',
        section: '220×300 mm',
        axis: 'Mũi góc giao Ban công (từ CB1 ra DB-BC1/2)',
        elev: 'Đỉnh +3,545 m (hạ cốt âm 5,5 cm dưới sàn trong nhà) · Đáy +3,245 m',
        rebar: 'Lớp trên 3Ø16 uốn chuyển cốt neo ≥ 1,70 m vào DC-A · Đai Ø8a100 [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });

      // CX-V2: Dầm công-xôn liền nhịp đeo đối trọng khóa cứng mũi góc phải Ban công mặt vát 45°
      // Nhịp trong nhà (giữ nguyên đỉnh +3,600 m phẳng sàn trong nhà)
      addPolyBeam(structBeamsT2Group, [
        [10.4474, 0.2200],
        [10.7586, 0.2200],
        [11.2638, 0.7252],
        [11.1082, 0.8808]
      ], 0.30, F1_H - 0.30, mats.structAddedBeam, {
        code: 'CX-V2',
        kind: 'Dầm đeo đối trọng khóa góc Ban công phải',
        section: '220×300 mm (nhịp trong)',
        axis: 'Vuông góc dầm vát (DC-B → DC-Vát)',
        elev: 'Đỉnh +3,600 m · Đáy +3,300 m (hở trần T1: 30 cm)',
        rebar: 'Lớp trên 3Ø16 liền không nối · Đai treo nút giao [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01)',
        existing: false
      });

      // Nhịp vươn ngoài ban công (hạ cốt âm +3,545 m, không nhô lên mặt sàn gạch ban công)
      addPolyBeam(structBeamsT2Group, [
        [11.2637, 1.0363],
        [11.4193, 0.8807],
        [11.8500, 1.3114],
        [11.8500, 1.5110],
        [11.7942, 1.5668]
      ], 0.30, yTopBalc - 0.30, mats.structAddedBeam, {
        code: 'CX-V2',
        kind: 'Dầm công-xôn đỡ mũi góc phải Ban công (Hạ cốt âm)',
        section: '220×300 mm (nhịp vươn ngoài)',
        axis: 'Vuông góc dầm vát (DC-Vát → mũi góc DB-BC2)',
        elev: 'Đỉnh +3,545 m (hạ cốt âm 5,5 cm) · Đáy +3,245 m',
        rebar: 'Lớp trên 3Ø16 uốn chuyển cốt qua DC-Vát neo vào DC-B · Tháo chống 28 ngày [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });

      // Dầm bo viền ngoài Ban công T2 (150×250 mm, hạ cốt âm đỉnh +3,545 m · đáy +3,295 m) — tách thành DB-BC1 (mặt ngõ 8m) & DB-BC2 (mặt tiền vát 45°)
      // Nhích biên ngoài +1,5 mm để hiện rõ cạnh dầm dưới lớp gạch ban công (+3,565 m) mà không Z-fighting và không nhô lên mặt sàn!
      addPolyBeam(structBeamsT2Group, [
        [-0.0015, 5.2115],
        [8.3636, 5.2115],
        [8.301, 5.06],
        [-0.0015, 5.06]
      ], 0.25, yTopBalc - 0.25, mats.structAddedBeam, {
        code: 'DB-BC1',
        kind: 'Dầm bo viền ngoài Ban công (Mặt ngõ 8m · Hạ cốt âm)',
        section: '150×250 mm',
        axis: 'z = 5,06 → 5,21 m (x = 0,00 → 8,36 m)',
        elev: 'Đỉnh +3,545 m (âm dưới gạch BC +3,565 m) · Đáy +3,295 m',
        rebar: '2Ø14 trên/dưới · Đai Ø6a150 · a0 = 25–30 mm [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });

      addPolyBeam(structBeamsT2Group, [
        [8.3636, 5.2115],
        [12.0015, 1.5736],
        [12.0015, 0.30],
        [11.85, 0.30],
        [11.85, 1.511],
        [8.301, 5.06]
      ], 0.25, yTopBalc - 0.25, mats.structAddedBeam, {
        code: 'DB-BC2',
        kind: 'Dầm bo viền ngoài Ban công (Mặt vát 45° · Hạ cốt âm)',
        section: '150×250 mm',
        axis: 'Biên ngoài ban công vát 45° & hồi góc phải',
        elev: 'Đỉnh +3,545 m (âm dưới gạch BC +3,565 m) · Đáy +3,295 m',
        rebar: '2Ø14 trên/dưới · Đai Ø6a150 · a0 = 25–30 mm [CẦN KỸ SƯ KIỂM TRA CHÉO]',
        sheet2d: 'KT-KC-01 (T1-01) · KT-KC-T2-01 (T2-01) · KC-MAI-T2-04',
        existing: false
      });

      // 6 Cột trụ BTCT đỡ lan can sắt & giàn hoa Ban công T2 (3 trụ góc TG-1..3 + 3 trụ giữa nhịp TB-BC1..3):
      // Lõi BTCT 130×130 mm (lùi 10 mm lớp trát trong vỏ 150×150 mm của archT2Group để chống Z-fighting)
      [
        {
          code: 'TG-1',
          x: 0.14,
          z: 5.13,
          rot: 0,
          isCornerPergola: true,
          beam: 'CX-1 & DB-BC1',
          kind: 'Lõi trụ góc BTCT đỡ lan can & cột thép giàn hoa Ban công T2',
          axis: 'Góc trái Ban công Trục 1 (x = 0,14 m; z = 5,13 m) · Khóa đầu Khoang 1 (2,50 m) & đỡ cột giàn hoa'
        },
        {
          code: 'TB-BC1',
          x: 2.64,
          z: 5.13,
          rot: 0,
          isCornerPergola: false,
          beam: 'DB-BC1',
          kind: 'Lõi trụ BTCT đỡ lan can sắt Ban công T2',
          axis: 'Mặt ngoài Ban công ngõ 8m (x = 2,64 m; z = 5,13 m · Trục 1+2,53 m | Trục 2-1,59 m) · Chia Khoang 1 (2,50 m) & Khoang 2 (3,18 m)'
        },
        {
          code: 'TB-BC2',
          x: 5.82,
          z: 5.13,
          rot: 0,
          isCornerPergola: false,
          beam: 'DB-BC1',
          kind: 'Lõi trụ BTCT đỡ lan can sắt Ban công T2',
          axis: 'Mặt ngoài Ban công ngõ 8m (x = 5,82 m; z = 5,13 m · Trục 2+1,59 m | Trục 3-1,36 m) · Chia Khoang 2 (3,18 m) & Khoang 3 (2,50 m)'
        },
        {
          code: 'TG-2',
          x: 8.32,
          z: 5.13,
          rot: Math.PI / 8,
          isCornerPergola: true,
          beam: 'CX-A & DB-BC1/2',
          kind: 'Lõi trụ mũi góc BTCT đỡ lan can & cột thép giàn hoa Ban công T2',
          axis: 'Mũi góc gãy giao 2 mặt Ban công (x = 8,32 m; z = 5,13 m) · Khóa Khoang 3 (2,50 m) – Vát 1 (2,50 m) & đỡ cột giàn hoa'
        },
        {
          code: 'TB-BC3',
          x: 10.0878,
          z: 3.3622,
          rot: Math.PI / 4,
          isCornerPergola: false,
          beam: 'DB-BC2',
          kind: 'Lõi trụ BTCT đỡ lan can sắt Ban công T2',
          axis: 'Mặt ngoài Ban công vát 45° (x = 10,088 m; z = 3,362 m · Thẳng đố tường trái cửa gỗ P2) · Chia Vát 1 (2,50 m) & Vát 2 (2,535 m)'
        },
        {
          code: 'TG-3',
          x: 11.88,
          z: 1.57,
          rot: Math.PI / 4,
          isCornerPergola: true,
          beam: 'CX-V2 & DB-BC2',
          kind: 'Lõi trụ góc vát BTCT đỡ lan can & cột thép giàn hoa Ban công T2',
          axis: 'Góc phải Ban công mặt tiền vát 45° (x = 11,88 m; z = 1,57 m) · Khóa Vát 2 (2,535 m) & đỡ cột giàn hoa'
        }
      ].forEach(function (rp) {
        var topAnchorNote = rp.isCornerPergola ? ' · Đỉnh đặt bản mã 120×120×10 + 4 bu-lông chữ J M12×220 đỡ cột thép 90×90' : '';
        var coreMeta = {
          code: rp.code,
          kind: rp.kind,
          section: 'Lõi BT 130×130 mm (hoàn thiện 150×150)',
          axis: rp.axis,
          elev: 'Chân +3,545 m (trên đỉnh ' + rp.beam + ' hạ cốt) → Đỉnh +4,620 m',
          rebar: 'BT B20 · 4Ø12 (CB400-V) neo ≥ 360 mm vào ' + rp.beam + ' · Đai Ø6a100/150 · a0 = 25 mm' + topAnchorNote + ' [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-T2-01 (T2-01) · KC2-01 · KC2-04 · KT-KC-01',
          existing: false
        };
        var coreCol = h.createBox(0.13, 1.075, 0.13, rp.x, yTopBalc + 1.075 * 0.5, rp.z, mats.structAddedCol, true);
        coreCol.rotation.y = rp.rot || 0;
        attachStructMeta(coreCol, coreMeta);
        structAddedT2Group.add(coreCol);

        // Lồng râu thép chờ 4Ø12 neo từ lòng dầm CX/DB-BC lên thân trụ (yBase = yTopBalc - 0,18 m, dài 0,58 m)
        var dowelMeta = {
          code: rp.code,
          kind: 'Râu thép chờ neo chân trụ lan can ' + rp.code + ' vào ' + rp.beam,
          section: '4Ø12 · Dài 580 mm (neo ≥ 30d = 360 mm)',
          axis: rp.axis,
          elev: '+3,365 m → +3,945 m (xuyên dầm ' + rp.beam + ' hạ cốt)',
          rebar: '4Ø12 (CB400-V) bẻ mỏ chữ L 90° · Đai Ø6a100 vùng chân trụ [CẦN KỸ SƯ KIỂM TRA CHÉO]',
          sheet2d: 'KT-KC-T2-01 (T2-01) · KC2-01 · KC2-04 · KT-KC-01',
          existing: false
        };
        var dg = new THREE.Group();
        attachStructMeta(dg, dowelMeta);
        dg.position.set(rp.x, yTopBalc - 0.18, rp.z);
        dg.rotation.y = rp.rot || 0;
        [[-0.036, -0.036], [0.036, -0.036], [-0.036, 0.036], [0.036, 0.036]].forEach(function (ro) {
          dg.add(h.createCyl(0.007, 0.007, 0.58, 8, ro[0], 0.29, ro[1], mats.braceRod));
          dg.add(h.createBox(0.024, 0.012, 0.012, ro[0] * 0.7, 0.0, ro[1], mats.braceRod, false));
        });
        [0.08, 0.20, 0.32, 0.44].forEach(function (ty) {
          dg.add(h.createBox(0.095, 0.010, 0.095, 0, ty, 0, mats.braceRod, false));
        });
        structAddedT2Group.add(dg);

        // Bản mã thép đỉnh trụ 120×120×10 + 4 bu-lông neo chữ J M12×220 riêng cho 3 trụ góc TG-1..3 đỡ cột giàn hoa 90×90
        if (rp.isCornerPergola) {
          var anchorMeta = {
            code: rp.code,
            kind: 'Bản mã đỉnh & 4 bu-lông neo chân cột thép giàn hoa ' + rp.code,
            section: 'Bản mã 120×120×10 mm + 4 bu-lông M12×220',
            axis: rp.axis,
            elev: '+4,420 m → +4,630 m (ngàm lõi BT, âm dưới mũ đá +4,643 m)',
            rebar: 'Thép bản mã S235/SS400 + 4 bu-lông neo chữ J M12 liên kết cột hộp 90×90 (TCVN 2737:2023 tải gió) [CẦN KỸ SƯ KIỂM TRA CHÉO]',
            sheet2d: 'KT-KC-T2-01 (T2-01) · KC2-01 · KC2-04',
            existing: false
          };
          var ag = new THREE.Group();
          attachStructMeta(ag, anchorMeta);
          ag.position.set(rp.x, yTopBalc + 1.075, rp.z);
          ag.rotation.y = rp.rot || 0;
          ag.add(h.createBox(0.12, 0.010, 0.12, 0, 0.005, 0, mats.trussSteel, true));
          [[-0.036, -0.036], [0.036, -0.036], [-0.036, 0.036], [0.036, 0.036]].forEach(function (bo) {
            ag.add(h.createCyl(0.006, 0.006, 0.22, 8, bo[0], -0.09, bo[1], mats.braceRod));
            ag.add(h.createBox(0.024, 0.012, 0.012, bo[0] * 0.7, -0.20, bo[1], mats.braceRod, false));
          });
          structAddedT2Group.add(ag);
        }
      });
    }
  };
})(window.House3D);
