/**
 * MÔ-ĐUN HỆ LƯỚI TRỤC KT-01, KÍCH THƯỚC 3D & CHÚ THÍCH NỔI (DIMENSIONS & LABELS):
 * - Lưới trục định vị chuẩn KT-01 (Trục 1, 2, 3, 4 và Trục A, B)
 * - Thẻ diện tích phòng, đường gióng kích thước ngang/đứng, nhãn cửa T1 & T2
 * - Nhãn 3D mã hiệu Kết cấu bổ sung & điểm kiểm tra MEP
 * - Chú thích nổi HTML Pill bám theo tọa độ 3D khi xoay camera
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.dimensions = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var g = ctx.groups;
      var labelsLayer = ctx.labelsLayer;
      var F1_H = C.F1_H;
      var F2_H = C.F2_H;

      var axesGroup = g.axesGroup;
      var structMepLabelsGroup = g.structMepLabelsGroup;
      var dimsT1Group = g.dimsT1Group;
      var dimsT2Group = g.dimsT2Group;
      var dimsT2HomeGroup = g.dimsT2HomeGroup;

      function splitLabelToTwoLines(text) {
        if (!text || text.length <= 26) return [text || ''];
        var parenIdx = text.indexOf('(');
        if (parenIdx > 5 && parenIdx < text.length - 4) {
          return [text.slice(0, parenIdx).trim(), text.slice(parenIdx).trim()];
        }
        var mid = Math.floor(text.length / 2);
        var best = -1;
        var bestDist = 9999;
        for (var i = 4; i < text.length - 4; i++) {
          if (text[i] === ' ' || text[i] === '·') {
            var d = Math.abs(i - mid);
            if (d < bestDist) { bestDist = d; best = i; }
          }
        }
        if (best > 0) {
          var l1 = text.slice(0, best).trim();
          var l2 = text.slice(best + (text[best] === '·' ? 1 : 0)).trim();
          if (l1 && l2) return [l1, l2];
        }
        return [text];
      }

      function makeTextSprite(text, bgColor, textColor, borderColor, scaleW) {
        var lines = splitLabelToTwoLines(text);
        var isTwoLine = lines.length > 1;
        var canvas = document.createElement('canvas');
        var font1 = isTwoLine ? 'bold 24px Inter, sans-serif' : 'bold 26px Inter, sans-serif';
        var font2 = '600 21px Inter, sans-serif';
        var c2d = canvas.getContext('2d');
        c2d.font = font1;
        var w1 = Math.ceil(c2d.measureText(lines[0]).width);
        var w2 = 0;
        if (isTwoLine) {
          c2d.font = font2;
          w2 = Math.ceil(c2d.measureText(lines[1]).width);
        }
        var canvasW = Math.max(300, Math.max(w1, w2) + 72);
        var canvasH = isTwoLine ? 116 : 96;
        canvas.width = canvasW;
        canvas.height = canvasH;
        c2d = canvas.getContext('2d');
        c2d.fillStyle = bgColor;
        c2d.strokeStyle = borderColor;
        c2d.lineWidth = 6;
        h.fillRoundRect(c2d, 8, 10, canvasW - 16, canvasH - 20, 22);
        c2d.fillStyle = textColor;
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        if (isTwoLine) {
          c2d.font = font1;
          c2d.fillText(lines[0], canvasW / 2, 41);
          c2d.font = font2;
          c2d.fillText(lines[1], canvasW / 2, 76);
        } else {
          c2d.font = font1;
          c2d.fillText(lines[0], canvasW / 2, 49);
        }
        var tex = new THREE.CanvasTexture(canvas);
        tex.minFilter = THREE.LinearFilter;
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
        var baseW = scaleW || 1.24;
        var spriteH = baseW * (canvasH / 380);
        var spriteW = spriteH * (canvasW / canvasH);
        sp.scale.set(spriteW, spriteH, 1);
        return sp;
      }

      function makeAreaCard(title, areaText, subText, accentHex, scaleW) {
        var canvas = document.createElement('canvas');
        var c2d = canvas.getContext('2d');
        c2d.font = 'bold 25px Inter, sans-serif';
        var w1 = c2d.measureText(title || '').width;
        c2d.font = '800 44px Inter, sans-serif';
        var w2 = c2d.measureText(areaText || '').width;
        c2d.font = 'bold 20px Inter, sans-serif';
        var w3 = c2d.measureText(subText || '').width;
        var canvasW = Math.max(340, Math.ceil(Math.max(w1, w2, w3) + 68));
        var canvasH = 170;
        canvas.width = canvasW;
        canvas.height = canvasH;
        c2d = canvas.getContext('2d');
        c2d.fillStyle = 'rgba(255,255,255,0.95)';
        c2d.strokeStyle = accentHex;
        c2d.lineWidth = 7;
        h.fillRoundRect(c2d, 8, 8, canvasW - 16, 154, 24);
        c2d.fillStyle = '#0f172a';
        c2d.font = 'bold 25px Inter, sans-serif';
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        c2d.fillText(title, canvasW / 2, 42);
        c2d.fillStyle = accentHex;
        c2d.font = '800 44px Inter, sans-serif';
        c2d.fillText(areaText, canvasW / 2, 92);
        c2d.fillStyle = '#475569';
        c2d.font = 'bold 20px Inter, sans-serif';
        c2d.fillText(subText, canvasW / 2, 138);
        var tex = new THREE.CanvasTexture(canvas);
        tex.minFilter = THREE.LinearFilter;
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
        var baseW = scaleW || 1.45;
        var spriteH = baseW * 0.5;
        var spriteW = spriteH * (canvasW / canvasH);
        sp.scale.set(spriteW, spriteH, 1);
        return sp;
      }

      function makeAxisBubble(letter, colorHex) {
        var canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        var c2d = canvas.getContext('2d');
        c2d.beginPath();
        c2d.arc(64, 64, 54, 0, Math.PI * 2);
        c2d.fillStyle = '#ffffff';
        c2d.fill();
        c2d.lineWidth = 9;
        c2d.strokeStyle = colorHex;
        c2d.stroke();
        c2d.fillStyle = colorHex;
        c2d.font = 'bold 58px Inter, sans-serif';
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        c2d.fillText(letter, 64, 67);
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true }));
        sp.scale.set(0.62, 0.62, 1);
        return sp;
      }

      function addLineTo(parentG, p1, p2, colorHex, dashed) {
        var geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
        var m = dashed
          ? new THREE.LineDashedMaterial({ color: colorHex, dashSize: 0.22, gapSize: 0.12 })
          : new THREE.LineBasicMaterial({ color: colorHex });
        var line = new THREE.Line(geo, m);
        if (dashed) line.computeLineDistances();
        parentG.add(line);
      }

      function addRoomDimLine(parentG, x1, z1, x2, z2, label, colorHex, yPos, scaleW) {
        var y = (typeof yPos === 'number') ? yPos : 0.08;
        var col = new THREE.Color(colorHex || '#0f766e').getHex();
        addLineTo(parentG, new THREE.Vector3(x1, y, z1), new THREE.Vector3(x2, y, z2), col, false);
        var sp = makeTextSprite(label, '#ffffff', colorHex || '#0f766e', colorHex || '#0f766e', scaleW || 0.95);
        sp.position.set((x1 + x2) / 2, y + 0.16, (z1 + z2) / 2);
        parentG.add(sp);
      }

      function addVerticalDimLine(parentG, x, y1, z, y2, label, colorHex, scaleW) {
        var col = new THREE.Color(colorHex || '#0369a1').getHex();
        addLineTo(parentG, new THREE.Vector3(x, y1, z), new THREE.Vector3(x, y2, z), col, false);
        addLineTo(parentG, new THREE.Vector3(x - 0.08, y1, z), new THREE.Vector3(x + 0.08, y1, z), col, false);
        addLineTo(parentG, new THREE.Vector3(x - 0.08, y2, z), new THREE.Vector3(x + 0.08, y2, z), col, false);
        var sp = makeTextSprite(label, '#ffffff', colorHex || '#0369a1', colorHex || '#0369a1', scaleW || 0.96);
        sp.position.set(x, (y1 + y2) / 2, z);
        parentG.add(sp);
      }

      function addDoorBadge(parentG, x, y, z, text, isWindow) {
        var bg = isWindow ? '#eff6ff' : '#fffbeb';
        var fg = isWindow ? '#1d4ed8' : '#b45309';
        var bd = isWindow ? '#3b82f6' : '#f59e0b';
        var sp = makeTextSprite(text, bg, fg, bd, 1.05);
        sp.position.set(x, y, z);
        parentG.add(sp);
      }

      function addItemBadge(parentG, x, y, z, text, bg, fg, bd, scaleW) {
        var sp = makeTextSprite(text, bg, fg, bd, scaleW || 1.15);
        sp.position.set(x, y, z);
        parentG.add(sp);
      }

      // Cung mở cửa ngách bếp T1
      var sideArcPts = [];
      for (var sa = 0; sa <= 16; sa++) {
        var angS = (sa / 16) * (Math.PI / 2);
        sideArcPts.push(new THREE.Vector3(4.00 - 0.80 * Math.cos(angS), 0.03, 4.31 + 0.80 * Math.sin(angS)));
      }
      var sideArcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(sideArcPts),
        new THREE.LineDashedMaterial({ color: 0xd97706, dashSize: 0.10, gapSize: 0.06 })
      );
      sideArcLine.computeLineDistances();
      dimsT1Group.add(sideArcLine);

      // 1. Hệ trục A–B, 1–4 chuẩn bản vẽ KT-01
      var yAxisBase = -0.40;
      C.AXES_X.forEach(function (ax) {
        addLineTo(axesGroup, new THREE.Vector3(ax.x, yAxisBase, -1.65), new THREE.Vector3(ax.x, yAxisBase, 6.25), 0x2563eb, true);
        var b1 = makeAxisBubble(ax.id, '#2563eb');
        b1.position.set(ax.x, yAxisBase + 0.35, -1.95);
        axesGroup.add(b1);
        var b2 = makeAxisBubble(ax.id, '#2563eb');
        b2.position.set(ax.x, yAxisBase + 0.35, 6.55);
        axesGroup.add(b2);
      });
      C.AXES_Z.forEach(function (az) {
        addLineTo(axesGroup, new THREE.Vector3(-1.45, yAxisBase, az.z), new THREE.Vector3(13.25, yAxisBase, az.z), 0xdc2626, true);
        var c1 = makeAxisBubble(az.id, '#dc2626');
        c1.position.set(-1.78, yAxisBase + 0.35, az.z);
        axesGroup.add(c1);
        var c2 = makeAxisBubble(az.id, '#dc2626');
        c2.position.set(13.58, yAxisBase + 0.35, az.z);
        axesGroup.add(c2);
      });

      function addDim3D(p1, p2, text, bg, fg, bd) {
        addLineTo(axesGroup, p1, p2, new THREE.Color(bd).getHex(), false);
        var sp = makeTextSprite(text, bg, fg, bd, 1.32);
        sp.position.set((p1.x + p2.x) / 2, p1.y + 0.28, (p1.z + p2.z) / 2);
        axesGroup.add(sp);
      }
      addDim3D(new THREE.Vector3(0.11, yAxisBase, -1.05), new THREE.Vector3(4.23, yAxisBase, -1.05), '4.120 mm', '#eff6ff', '#1d4ed8', '#2563eb');
      addDim3D(new THREE.Vector3(4.23, yAxisBase, -1.05), new THREE.Vector3(7.18, yAxisBase, -1.05), '2.950 mm', '#eff6ff', '#1d4ed8', '#2563eb');
      addDim3D(new THREE.Vector3(7.18, yAxisBase, -1.05), new THREE.Vector3(11.17, yAxisBase, -1.05), '3.990 mm', '#eff6ff', '#1d4ed8', '#2563eb');
      addDim3D(new THREE.Vector3(11.17, yAxisBase, -1.05), new THREE.Vector3(12.00, yAxisBase, -1.05), '830 mm', '#eff6ff', '#1d4ed8', '#2563eb');
      addDim3D(new THREE.Vector3(0.0, yAxisBase, 5.75), new THREE.Vector3(12.00, yAxisBase, 5.75), 'TỔNG 12.000 mm', '#f8fafc', '#0f172a', '#334155');
      addDim3D(new THREE.Vector3(-0.92, yAxisBase, 0.11), new THREE.Vector3(-0.92, yAxisBase, 4.20), 'Tâm A–B: 4.090 (PB 4.310)', '#fef2f2', '#b91c1c', '#dc2626');
      addDim3D(new THREE.Vector3(-0.92, yAxisBase, 4.31), new THREE.Vector3(-0.92, yAxisBase, 5.21), 'Đua 900 mm', '#ecfdf5', '#047857', '#059669');

      // 2. Nhãn 3D Mã hiệu Cột – Dầm Sàn T2, Điểm kiểm tra Cấp Thoát Nước – Công tơ Nước & Tủ Điện Tổng – Công tơ Điện (tách riêng T1 & T2)
      var structLabelsGroup = new THREE.Group();
      var structLabelsT1Group = new THREE.Group();
      var structLabelsT2Group = new THREE.Group();
      structLabelsGroup.add(structLabelsT1Group, structLabelsT2Group);

      var mepLabelsGroup = new THREE.Group();
      var mepLabelsT1Group = new THREE.Group();
      var mepLabelsT2Group = new THREE.Group();
      var mepLabelsUnderT2Group = new THREE.Group();
      mepLabelsGroup.add(mepLabelsT1Group, mepLabelsT2Group, mepLabelsUnderT2Group);

      var hvacLabelsGroup = new THREE.Group();
      var hvacLabelsT1Group = new THREE.Group();
      var hvacLabelsT2Group = new THREE.Group();
      hvacLabelsGroup.add(hvacLabelsT1Group, hvacLabelsT2Group);

      var elecLabelsGroup = new THREE.Group();
      var elecLabelsT1Group = new THREE.Group();
      var elecLabelsT2Group = new THREE.Group();
      elecLabelsGroup.add(elecLabelsT1Group, elecLabelsT2Group);

      var cctvLabelsGroup = new THREE.Group();
      var cctvLabelsT1Group = new THREE.Group();
      var cctvLabelsT2Group = new THREE.Group();
      cctvLabelsGroup.add(cctvLabelsT1Group, cctvLabelsT2Group);

      structMepLabelsGroup.add(structLabelsGroup, mepLabelsGroup, hvacLabelsGroup, elecLabelsGroup, cctvLabelsGroup);
      ctx.refs.structLabelsGroup = structLabelsGroup;
      ctx.refs.structLabelsT1Group = structLabelsT1Group;
      ctx.refs.structLabelsT2Group = structLabelsT2Group;
      ctx.refs.mepLabelsGroup = mepLabelsGroup;
      ctx.refs.mepLabelsT1Group = mepLabelsT1Group;
      ctx.refs.mepLabelsT2Group = mepLabelsT2Group;
      ctx.refs.mepLabelsUnderT2Group = mepLabelsUnderT2Group;
      ctx.refs.hvacLabelsGroup = hvacLabelsGroup;
      ctx.refs.hvacLabelsT1Group = hvacLabelsT1Group;
      ctx.refs.hvacLabelsT2Group = hvacLabelsT2Group;
      ctx.refs.elecLabelsGroup = elecLabelsGroup;
      ctx.refs.elecLabelsT1Group = elecLabelsT1Group;
      ctx.refs.elecLabelsT2Group = elecLabelsT2Group;
      ctx.refs.cctvLabelsGroup = cctvLabelsGroup;
      ctx.refs.cctvLabelsT1Group = cctvLabelsT1Group;
      ctx.refs.cctvLabelsT2Group = cctvLabelsT2Group;

      addItemBadge(structLabelsT2Group, 7.94, F1_H + 1.95, 4.32, '🟧 Cột góc CB1 xuyên suốt T1–T2 (220×220 · Hạ thẳng xuống Giằng Đài cọc DC3)', '#fffbeb', '#b45309', '#d97706', 1.66);
      addItemBadge(structLabelsT2Group, 11.88, F1_H + 1.95, 0.35, '🟧 Cột góc CB2 xuyên suốt T1–T2 (220×220 · Hạ thẳng xuống Giằng Đài cọc DC4)', '#fffbeb', '#b45309', '#d97706', 1.66);
      addItemBadge(structLabelsT2Group, 6.26, F1_H - 0.18, 2.06, '🟧 Dầm phụ Sàn T2: DP-T2A (220×350 · x=6,26m đỡ tường P2, đã bỏ trụ CB3)', '#fffbeb', '#b45309', '#d97706', 1.72);
      addItemBadge(structLabelsT2Group, 6.10, F1_H + 2.86 + 0.10, 4.32, '🟧 Giằng GT (110×150 tại +6,31→+6,46m = Đáy dầm Sàn T3) & Cột T2 đổ 2,86m + Râu chờ 4Ø18 dài 1,20m (Sàn T3 +6,90m)', '#fffbeb', '#b45309', '#d97706', 1.82);
      // (Đã bỏ nhãn râu sắt chờ ngang Trục 2 sau khi lược bỏ râu ngang)
      addItemBadge(structLabelsT2Group, 2.85, F1_H + 1.85, 1.15, '🟧 Trụ CB4–CB6 (180×180) & Khung kín 4 dầm đỡ Bồn ngang 1500L', '#fffbeb', '#b45309', '#d97706', 1.62);
      addItemBadge(structLabelsT2Group, 5.25, F1_H - 0.20, C.ST_Z1 + 0.09, '🟧 Dầm khóa lỗ thang DP-T2B nối thông Trục 2 → DP-T2A (180×300 · z=2,23m)', '#fffbeb', '#b45309', '#d97706', 1.66);
      addItemBadge(structLabelsT2Group, 9.85, F1_H - 0.20, 2.95, '🟧 Công-xôn đua Ban công Sàn T2 (0,90m · 220×300)', '#fff7ed', '#9a3412', '#ea580c', 1.56);

      addItemBadge(mepLabelsT1Group, 4.02, 2.45, 0.42, '🚰 HKT1 (Né Cột 2-B 14cm · Trục bơm & 3 tuyến nước riêng)', '#fef2f2', '#991b1b', '#dc2626', 1.60);
      addItemBadge(mepLabelsT1Group, 6.42, 2.45, 0.42, '🚰 HKT2 (Góc trái WC P2 · Tuyến nước riêng P2)', '#f0f9ff', '#075985', '#0284c7', 1.56);
      addItemBadge(mepLabelsT1Group, 3.14, -0.78, 2.14, '⚓ BỂ PHỐT 3 NGĂN (1,80×2,40×1,10m · Sát trái Trục 2)', '#fef2f2', '#991b1b', '#dc2626', 1.64);
      addItemBadge(mepLabelsT1Group, 5.71, -0.78, 2.23, '💧 BỂ NƯỚC NGẦM 4,6 m³ (1,42×2,70×1,20m · Giữa Trục 2–3)', '#f0f9ff', '#0369a1', '#0284c7', 1.66);
      addItemBadge(mepLabelsT1Group, 4.60, 0.62, 1.38, '⚙️ Hộp Bơm bể ngầm dưới chân Vế 1 cầu thang (Nhường gầm xếp 2 xe máy!)', '#ecfeff', '#0e7490', '#06b6d4', 1.60);
      addItemBadge(mepLabelsT2Group, 3.98, F1_H + C.WC1_H + 0.36, 1.84, '🚀 Bơm tăng áp 200W đặt trước Bồn ngang 1500L + Phễu thoát sàn Téc', '#eff6ff', '#1d4ed8', '#2563eb', 1.68);
      var tank1500LabelGroup = new THREE.Group();
      var tank1200LabelGroup = new THREE.Group();
      tank1200LabelGroup.visible = false;
      mepLabelsT2Group.add(tank1500LabelGroup, tank1200LabelGroup);
      addItemBadge(tank1500LabelGroup, 3.56, F1_H + 3.92, 1.00, '🛢️ PA1: Bồn Inox Tân Á 1500L F1140 (1.525×1.200×1.360 mm · Hở tôn 48cm)', '#fff7ed', '#c2410c', '#ea580c', 1.66);
      addItemBadge(tank1200LabelGroup, 3.48, F1_H + 3.76, 0.96, '🛢️ PA2: Bồn Inox Tân Á 1200N Ø980 (1.445×1.020×1.195 mm · Hở tôn 65cm · Hông thoáng 31cm)', '#ecfeff', '#0e7490', '#06b6d4', 1.72);

      var tank1500DimGroup = new THREE.Group();
      var tank1200DimGroup = new THREE.Group();
      tank1200DimGroup.visible = false;
      dimsT2Group.add(tank1500DimGroup, tank1200DimGroup);
      addVerticalDimLine(tank1500DimGroup, 3.56, 3.76, 1.00, 4.10, 'Hở kèo 1500L: 34cm (Tôn 48cm)', '#ea580c', 1.24);
      addVerticalDimLine(tank1200DimGroup, 3.48, 3.595, 0.96, 4.10, 'Hở kèo 1200L: 50,5cm (Tôn 65cm)', '#0891b2', 1.28);

      ctx.refs.tankOptions = ctx.refs.tankOptions || {};
      ctx.refs.tankOptions.tank1500LabelGroup = tank1500LabelGroup;
      ctx.refs.tankOptions.tank1200LabelGroup = tank1200LabelGroup;
      ctx.refs.tankOptions.tank1500DimGroup = tank1500DimGroup;
      ctx.refs.tankOptions.tank1200DimGroup = tank1200DimGroup;
      addItemBadge(mepLabelsT2Group, 4.32, F1_H + 1.66, 1.56, '📶🔓 Hộp 2 Đồng hồ nước Wi-Fi ĐHN-P1 & P2 (Trên Máy giặt sát trục Téc)', '#eff6ff', '#1e40af', '#3b82f6', 1.68);
      addItemBadge(dimsT2Group, 4.02, 1.16, 1.90, '🔴 Van khóa nước tổng Phòng 1 (Gắn trong tường WC P1 · Mở/khóa cực dễ)', '#fef2f2', '#b91c1c', '#dc2626', 1.56);
      addItemBadge(dimsT2Group, 6.42, 1.16, 1.88, '🔴 Van khóa nước tổng Phòng 2 (Gắn trong tường WC P2 · Mở/khóa cực dễ)', '#fef2f2', '#b91c1c', '#dc2626', 1.56);
      addItemBadge(dimsT1Group, 1.48, 1.16, 1.18, '🔴 Van khóa nước tổng Tầng 1 (Gắn trong tường WC1)', '#fef2f2', '#b91c1c', '#dc2626', 1.38);
      addItemBadge(mepLabelsT1Group, 3.66, 1.38, 0.24, '📶🔓 Tủ Đồng hồ nước T1: ĐHN-T1 (Cánh mở xem rõ đồng hồ & 2 van khóa)', '#eff6ff', '#1e40af', '#3b82f6', 1.64);
      addItemBadge(mepLabelsT1Group, 1.82, 0.62, 4.44, '🚰 Vòi rửa bổ sung ngoài ngõ x=1,82m + Phễu sàn Inox (Xa cửa ngách 1,38m)', '#ecfeff', '#0e7490', '#06b6d4', 1.70);
      addItemBadge(dimsT1Group, 1.85, 1.24, 4.02, '🔴 Van khóa tay gạt ĐỎ trong Bếp (Khóa nước vòi ngoài ngõ)', '#fef2f2', '#b91c1c', '#dc2626', 1.44);
      addItemBadge(dimsT1Group, 4.21, 1.42, 3.12, '🧊 Rèm nhựa PVC trong suốt kéo xếp dưới trần thạch cao +3,00m (Ngăn lạnh ĐH & mùi bếp · Nhấp đúp kéo/thu)', '#ecfeff', '#0e7490', '#06b6d4', 1.76);
      addItemBadge(mepLabelsT1Group, 0.36, 0.72, 2.55, '🔥 Ống nước nóng chung từ Bình NL WC T1 -> Vòi Bếp', '#fff7ed', '#c2410c', '#f97316', 1.54);
      addItemBadge(mepLabelsT1Group, 3.12, 2.86, 4.52, '💨 Ống thoát mùi Bể phốt Ø60 + Đầu hút bùn ngoài ngõ Ø114', '#faf5ff', '#6b21a8', '#9333ea', 1.62);
      addItemBadge(hvacLabelsT1Group, 0.38, 2.66, 4.46, '🌬️ Hút mùi WC T1: Quạt đồng trục Ø110 + Ống đẩy ra chụp Inox (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.72);
      addItemBadge(hvacLabelsT1Group, 9.05, 2.86, 0.36, '❄️ Giàn lạnh ĐH Phòng khách 18.000 BTU (Trục B x=9,05m · Lệch phải cách TV treo Cột C5 (x=7,18m) 85cm · Xả ngưng HKT2)', '#f0f9ff', '#0369a1', '#0284c7', 1.72);
      addItemBadge(hvacLabelsT1Group, 7.13, 3.12, 4.66, '❄️ Cục nóng ĐH PK 18.000 BTU (Mặt tiền 8m dưới BC T2 · Cao +2,80m so ngõ · Hở CX-3 27,5cm · Xả ngưng ống mưa)', '#f0f9ff', '#0369a1', '#0284c7', 1.74);
      addItemBadge(hvacLabelsT2Group, 3.90, F1_H + 2.94, 4.44, '🌬️ Hút mùi WC P1: Quạt & Ống Ø110 trên trần giả (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(hvacLabelsT2Group, 6.52, F1_H + 2.94, 4.44, '🌬️ Hút mùi WC P2: Quạt & Ống Ø110 trên trần giả (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(hvacLabelsT2Group, 3.38, F1_H + 2.18, 4.72, '❄️ Cục nóng ĐH Phòng 1 (Treo cao trên CS2-P1 · Đáy giá +2,32m thoáng lối đi BC · Bắt giằng GT-A)', '#f0f9ff', '#0369a1', '#0284c7', 1.72);
      addItemBadge(hvacLabelsT2Group, 11.75, F1_H + 2.52, 0.85, '❄️ Cục nóng ĐH Phòng 2 (Trên tường đặc mặt vát · Thông gió & ĐH)', '#f0f9ff', '#0369a1', '#0284c7', 1.60);
      addItemBadge(mepLabelsT1Group, 2.76, 0.12, 4.54, '🌧️ Ống thoát mưa dừng cao cách nền 14cm xả thoáng vào phễu Inox', '#f0fdfa', '#0f766e', '#14b8a6', 1.68);
      addItemBadge(mepLabelsT1Group, 3.24, -0.55, 4.95, '🕳️ Hố ga ngõ (Phân 2 tầng ống Xí -0,78m & Nước xám -0,54m không chạm nhau)', '#f8fafc', '#334155', '#64748b', 1.72);
      addItemBadge(mepLabelsUnderT2Group, 2.15, 3.32, 3.92, '🚰 Thoát Bếp mini P1 Ø60 treo dưới sàn T2 (i≥2% · Lọt dưới DP-WC1 -> Đấu Y-45° chung thoát Lavabo WC P1 về HKT1)', '#ecfdf5', '#047857', '#10b981', 1.76);
      addItemBadge(mepLabelsUnderT2Group, 7.48, 3.30, 1.88, '🚰 Thoát Bếp mini P2 Ø60 treo dưới sàn T2 (i≥2% · Lọt dưới DC3 -> Đấu Y-45° chung thoát Lavabo WC P2 về HKT2)', '#ecfdf5', '#047857', '#10b981', 1.76);

      // Nhãn 3D Hệ thống Tủ điện tổng MSB-T1 (khoang C6–CB1), 02 Tủ phòng tích hợp Công tơ riêng (DB-P1/P2) & 3 Đồng hồ nước Wi-Fi
      addItemBadge(dimsT1Group, 7.56, 2.02, 4.00, '⚡🔓 TỦ TỔNG MSB-T1 (CD Tổng M0, F-SPD 32A + SPD 40kA, CT-T1, T1-00..06 & CH-01..06 · Cánh mở 105°)', '#fefce8', '#a16207', '#eab308', 1.82);
      addItemBadge(elecLabelsT1Group, 5.85, 1.38, 0.34, '🛵⚡ SẠC XE MÁY ĐIỆN GẦM THANG (OC-XE-01 & OC-XE-02 · RCBO 25A Type A · Dây 2×4,0+PE 2,5mm²)', '#ccfbf1', '#0f766e', '#14b8a6', 1.74);
      addItemBadge(dimsT1Group, 3.66, 1.38, 0.26, '💧🔓 TỦ CÔNG TƠ NƯỚC WI-FI T1: ĐHN-T1 (Nhấp đúp mở cánh xem đồng hồ)', '#eff6ff', '#1d4ed8', '#2563eb', 1.66);
      addItemBadge(dimsT2Group, 4.32, 1.68, 1.56, '💧🔓 HỘP 2 CÔNG TƠ NƯỚC WI-FI P1 & P2 (Sát trục ống Téc · Cánh mở được)', '#eff6ff', '#1d4ed8', '#2563eb', 1.66);
      addItemBadge(elecLabelsT2Group, 4.11, F1_H + 1.78, 3.54, '🔌🔓 Tủ DB-P1 (Tích hợp Công tơ CT-P1 + P1-00..04)', '#ecfdf5', '#047857', '#10b981', 1.52);
      addItemBadge(elecLabelsT2Group, 6.42, F1_H + 1.84, 2.10, '🔌🔓 Tủ DB-P2 (Tích hợp Công tơ CT-P2 + P2-00..04)', '#faf5ff', '#6b21a8', '#9333ea', 1.52);
      addItemBadge(elecLabelsT1Group, 4.46, 1.42, 3.98, '🔀 CT-CH-01: Công tắc 2 chiều Cầu thang T1 & Đèn gầm thang Đ-CH-04', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(elecLabelsT2Group, 6.12, F1_H + 1.42, 3.46, '🔀 CT-CH-02: Công tắc 2 chiều Cầu thang T2 & Đèn sảnh Đ-CH-03', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(elecLabelsT1Group, 0.50, 1.08, 4.62, '⚡ [BÃI #1 ĐỘC LẬP] Hộp KT IP65 góc 1-A (+1,40m · Thoát sét mái · Cách ly 100% khỏi PE nhà)', '#fff7ed', '#9a3412', '#ea580c', 1.70);
      addItemBadge(elecLabelsT1Group, 4.40, -0.95, 4.56, '⚡ [BÃI #1 - CHỐNG SÉT MÁI] 3 Cọc V63×63×6×2,5m + Lập là 40×4 (z=4,50m · Rđ1≈6,8Ω ≤10Ω)', '#fff7ed', '#9a3412', '#ea580c', 1.78);
      addItemBadge(elecLabelsT1Group, 8.95, -0.85, 1.45, '⚡ [BÃI #2 TAM GIÁC PK] Thép mạ đồng: 3 Cọc D16×2,4m + Cáp đồng M50 + Hàn hóa nhiệt + 50kg GEM (Rđ2≈3,2Ω ≤ 4Ω)', '#ecfdf5', '#065f46', '#10b981', 1.86);
      addItemBadge(elecLabelsT1Group, 7.56, 0.42, 3.92, '⚡ HKT-TĐ2 (+0,30m dưới MSB-T1): Cầu đồng MET & Cốt Cu (Dây PE 1×16 thẳng đứng 0,85m)', '#ecfdf5', '#065f46', '#10b981', 1.76);

      // Nhãn 3D Hệ thống 6 Camera An Ninh PoE & Tủ Đầu ghi NVR Góc Trục B–4 (Nguồn CH-06 từ MSB-T1 + UPS)
      addItemBadge(cctvLabelsT1Group, 10.58, 2.04, 0.28, '📹 TỦ ĐẦU GHI NVR 8 KÊNH PoE & MÀN HÌNH (Nguồn CH-06 từ MSB-T1 + UPS)', '#f0f9ff', '#0369a1', '#0284c7', 1.72);
      addItemBadge(cctvLabelsT1Group, 10.32, 3.24, 2.65, '📹 CAM-01 PTZ 360°: Quét trọn Cửa cuốn & Dốc xe (Thẻ nhớ MicroSD + PoE)', '#eff6ff', '#1d4ed8', '#2563eb', 1.58);
      addItemBadge(cctvLabelsT1Group, 7.86, 3.44, 4.92, '📹 CAM-02: Gầm BC T2 mũi góc quét dọc Ngõ 8m & Cửa ngách', '#eff6ff', '#1d4ed8', '#2563eb', 1.48);
      addItemBadge(cctvLabelsT1Group, 0.42, 3.18, 4.56, '📹 CAM-03: Khóa chéo Ngõ 8m (0% góc chết)', '#eff6ff', '#1d4ed8', '#2563eb', 1.42);
      addItemBadge(cctvLabelsT1Group, 10.92, 3.38, 0.42, '📹 CAM-04: Dome Khu để xe & Tủ NVR', '#f0fdf4', '#15803d', '#16a34a', 1.36);
      addItemBadge(cctvLabelsT2Group, 5.88, F1_H + 3.04, 0.48, '📹 CAM-05: Dome Sảnh chung T2 & ĐH Nước', '#f0fdf4', '#15803d', '#16a34a', 1.40);
      addItemBadge(cctvLabelsT2Group, 8.05, F1_H + 3.00, 4.56, '📹 CAM-06: Quét Ban công & Khu phơi T2', '#eff6ff', '#1d4ed8', '#2563eb', 1.38);
      addItemBadge(structLabelsT1Group, 7.18, 1.95, 4.35, '🟧 Cột C6 (3-A · Chưa đổ màu vàng) + Râu thép chờ Ø18 tại Sàn T2', '#fffbeb', '#b45309', '#d97706', 1.64);
      addItemBadge(structLabelsT2Group, 4.23, F1_H + 0.85, 4.28, '🟧 7 Cột chính từ Sàn T1 đi lên (Chưa đổ) + Râu thép chờ Ø18 nâng tầng', '#fffbeb', '#b45309', '#d97706', 1.68);

      // 3. Kích thước chi tiết Tầng 1
      var cardPK = makeAreaCard('PHÒNG KHÁCH & XE', '21,8 m²', '5,65/3,56 × 4,09 m', '#0f766e', 1.55);
      cardPK.position.set(7.55, 1.35, 2.25);
      dimsT1Group.add(cardPK);
      var cardBep = makeAreaCard('BẾP & PHÒNG ĂN', '14,7 m²', 'Tủ chữ L lớn 3,00×2,68m', '#0d9488', 1.48);
      cardBep.position.set(2.40, 1.35, 2.65);
      dimsT1Group.add(cardBep);
      var cardWc1 = makeAreaCard('WC TẦNG 1', '1,62 m²', '1,40 × 1,16 m · Xa Bể nước', '#ea580c', 0.98);
      cardWc1.position.set(0.84, 0.55, -0.28);
      dimsT1Group.add(cardWc1);

      var cardStair = makeAreaCard('CẦU THANG 21 BẬC (SINH)', '4,82 m²', 'Vế 1: 9 bậc · Quạt: 6 · Vế 2: 5 · Gầm CN 1,47m · Vế 2: 2,40→3,3m', '#b45309', 1.66);
      cardStair.position.set(5.27, 2.45, 1.35);
      dimsT1Group.add(cardStair);
      ctx.refs.cardStair = cardStair;
      addRoomDimLine(dimsT1Group, C.ST_X1 + 0.10, C.ST_Z0, C.ST_X1 + 0.10, C.ST_LZ, 'Chiếu nghỉ: 0,90m', '#b45309', 1.50, 0.98);
      addVerticalDimLine(dimsT1Group, 4.42, 0.0, 0.98, 1.47, 'Gầm chiếu nghỉ thấp nhất: 1,47m', '#dc2626', 1.22);
      addVerticalDimLine(dimsT1Group, 6.18, 0.0, 1.58, 2.75, 'Gầm Vế 2 thoáng: 2,40→3,30m', '#059669', 1.24);

      addVerticalDimLine(dimsT1Group, -0.22, 0.0, 4.25, F1_H, 'Cao T1→T2: 3,60 m', '#b45309', 1.12);
      addVerticalDimLine(dimsT1Group, 7.75, 0.0, 2.05, C.CEIL_T1_H || 3.00, 'Trần thạch cao T1: 3,00 m', '#4f46e5', 1.18);

      // 3b. Kích thước khe hở kỹ thuật giữa mặt Trần giả Tầng 1 (+3,00 m) và Đáy hệ Dầm Đỡ Sàn T2 (+3,16..+3,44 m)
      var beamsCeilDimsGroup = g.beamsCeilDimsGroup;
      if (beamsCeilDimsGroup) {
        var yCeil1 = C.CEIL_T1_H || 3.00;
        addVerticalDimLine(beamsCeilDimsGroup, 8.20, yCeil1, 4.00, 3.16, 'Hở Dầm biên 440: 16cm', '#b91c1c', 0.44);
        addItemBadge(beamsCeilDimsGroup, 8.20, 3.32, 4.00, 'Dầm biên 220×440 (Từ xương: 12,2cm)', '#fef2f2', '#991b1b', '#dc2626', 0.50);

        addVerticalDimLine(beamsCeilDimsGroup, 4.23, yCeil1, 3.45, 3.20, 'Hở Dầm DC2 400: 20cm', '#b45309', 0.44);
        addItemBadge(beamsCeilDimsGroup, 4.23, 3.36, 3.45, 'Dầm DC2 220×400 (Từ xương: 16,2cm)', '#fffbeb', '#92400e', '#d97706', 0.50);

        addVerticalDimLine(beamsCeilDimsGroup, 7.18, yCeil1, 2.95, 3.20, 'Hở Dầm DC3 400: 20cm', '#b45309', 0.44);
        addItemBadge(beamsCeilDimsGroup, 7.18, 3.36, 2.95, 'Dầm DC3 220×400 (Từ xương: 16,2cm)', '#fffbeb', '#92400e', '#d97706', 0.50);

        addVerticalDimLine(beamsCeilDimsGroup, 2.85, yCeil1, 3.10, 3.25, 'Hở DP-WC1 350: 25cm', '#0369a1', 0.44);
        addItemBadge(beamsCeilDimsGroup, 2.85, 3.40, 3.10, 'Dầm DP-WC1 200×350 (Từ xương: 21,2cm)', '#f0f9ff', '#075985', '#0284c7', 0.50);

        addVerticalDimLine(beamsCeilDimsGroup, 6.26, yCeil1, 3.20, 3.25, 'Hở DP-T2A 350: 25cm', '#0369a1', 0.44);
        addItemBadge(beamsCeilDimsGroup, 6.26, 3.40, 3.20, 'Dầm DP-T2A 220×350 (Từ xương: 21,2cm)', '#f0f9ff', '#075985', '#0284c7', 0.50);

        addVerticalDimLine(beamsCeilDimsGroup, 1.80, yCeil1, 2.60, 3.44, 'Khoang giữa dầm: 44cm', '#059669', 0.46);
        addItemBadge(beamsCeilDimsGroup, 1.80, 3.48, 2.60, 'Khoang sàn giữa dầm: 44cm (Dư ống Ø110+Ø60+PPR)', '#ecfdf5', '#047857', '#10b981', 0.54);
      }

      // Kích thước chi tiết Nhà vệ sinh Tầng 1
      addRoomDimLine(dimsT1Group, 0.11, 1.18, 1.54, 1.18, 'Lọt lòng WC1: 1,43 m', '#ea580c', 0.14, 0.96);
      addRoomDimLine(dimsT1Group, 1.42, 0.11, 1.42, 1.30, 'Sâu WC1: 1,19 m', '#ea580c', 0.14, 0.92);
      addRoomDimLine(dimsT1Group, 0.00, 1.46, 1.65, 1.46, 'Phủ bì WC1: 1,65 m', '#c2410c', 0.06, 0.96);
      addDoorBadge(dimsT1Group, 1.36, 1.50, 4.48, '[CS1-T1] CS Bếp trượt ngang 1,00×0,50m (Đáy cách sàn T1: 0,92m)', true);
      addVerticalDimLine(dimsT1Group, 0.84, 0.0, 4.35, 0.92, 'Bệ CS1-T1: 0,92m', '#0284c7', 0.94);
      addDoorBadge(dimsT1Group, 3.60, 1.55, 4.46, 'C.Ngách 0,80×2,20m (Mở Trục 2)', false);
      addDoorBadge(dimsT1Group, 5.70, 1.55, 4.46, '[CS2-T1] CS PK trượt ngang 1,80×1,30m (Đáy cách sàn T1: 0,90m)', true);
      addVerticalDimLine(dimsT1Group, 6.62, 0.0, 4.35, 0.90, 'Bệ CS2-T1: 0,90m', '#0284c7', 0.94);
      addDoorBadge(dimsT1Group, 1.62, 1.35, 0.7275, 'Cửa WC T1: 745×2.020mm (gồm khung · Viền bo 2,5cm)', false);
      addDoorBadge(dimsT1Group, 9.95, 1.65, 2.55, 'C.Chính 3,60×2,65m (Kính CL: 2 vách 900 + 2 trượt 900×2,20m + trán 450 · Bậc 3 sát cửa cuốn · Ram 40×84cm)', false);
      addItemBadge(dimsT1Group, 11.20, 1.32, 0.76, '🕹️ Nút bấm Cửa cuốn LÊN ▲ / DỪNG ■ / XUỐNG ▼ (Nhấp đúp đóng/mở)', '#fefce8', '#a16207', '#eab308', 1.56);

      // Kích thước vị trí & chiều cao từng khoang Tủ bếp chữ L và Bình nóng lạnh T1
      addRoomDimLine(dimsT1Group, 0.15, 3.36, 3.14, 3.36, 'Tổng dài tủ chính: 3,00 m (Sâu 0,60m)', '#b45309', 0.06, 1.28);
      addRoomDimLine(dimsT1Group, 0.88, 1.54, 0.88, 3.50, 'Nhánh Trục 1: 1,96 m', '#b45309', 0.06, 1.02);
      addVerticalDimLine(dimsT1Group, 3.18, 0.0, 3.52, 0.81, 'Bàn đá: 0,81m', '#0f766e', 0.88);
      addVerticalDimLine(dimsT1Group, 3.18, 0.81, 3.74, 1.46, 'Kính: 0,65m', '#0284c7', 0.82);
      addVerticalDimLine(dimsT1Group, 3.18, 1.46, 3.74, 2.20, 'Tủ trên: 0,74m (Đỉnh 2,20m)', '#4f46e5', 1.18);
      addItemBadge(dimsT1Group, 0.82, 1.15, 1.98, '❄️ Tủ lạnh SBS: R0,90 × C1,80m', '#f8fafc', '#1e293b', '#64748b', 1.18);
      addItemBadge(dimsT1Group, 0.82, 1.28, 2.73, '🔥 Cột Lò nướng/VS: R0,60 × C2,20m', '#fff7ed', '#9a3412', '#ea580c', 1.24);
      addItemBadge(dimsT1Group, 1.36, 0.96, 3.44, '🚰 Chậu đôi lõm 22cm: R0,80m (Nóng lạnh chung WC1)', '#f0f9ff', '#0369a1', '#0284c7', 1.32);
      addItemBadge(dimsT1Group, 1.36, 2.30, 3.74, '🍽️ Giá bát kính 2 tầng: R0,80 × C0,74m', '#eef2ff', '#3730a3', '#6366f1', 1.26);
      addItemBadge(dimsT1Group, 1.94, 0.62, 3.40, '🧂 Ngăn gia vị: 0,36m', '#fffbeb', '#b45309', '#f59e0b', 0.96);
      addItemBadge(dimsT1Group, 2.46, 0.96, 3.44, '🍳 Bếp từ đôi: R0,68m (x=2,12→2,80)', '#fef2f2', '#b91c1c', '#ef4444', 1.20);
      addItemBadge(dimsT1Group, 2.46, 2.30, 3.74, '💨 Hút mùi chữ T: R0,76m (Cao 1,48m)', '#ecfeff', '#0e7490', '#06b6d4', 1.24);
      addItemBadge(dimsT1Group, 0.92, 2.42, 0.32, '🔥 Bình NL WC T1: 20L (Cao 2,18m · Trục B)', '#fff7ed', '#c2410c', '#f97316', 1.30);

      // 4. Kích thước chi tiết Tầng 2
      var cardP1 = makeAreaCard('PHÒNG 1 (MỞ RỘNG)', '13,78 m²', 'Tường bao 110 · Vách x=4,18', '#059669', 1.52);
      cardP1.position.set(2.55, 1.45, 3.30);
      dimsT2Group.add(cardP1);
      var cardWcP1 = makeAreaCard('WC PHÒNG 1', '2,27 m²', '1,22×1,86m · Sàn Téc 3,36m²', '#7c3aed', 1.12);
      cardWcP1.position.set(3.51, 1.25, 1.05);
      dimsT2Group.add(cardWcP1);
      var cardSanh = makeAreaCard('SẢNH GIỮA', '4,87 m²', 'Rộng 1,97 m (Trục 2 → DP-T2A)', '#475569', 1.20);
      cardSanh.position.set(5.22, 1.35, 3.30);
      dimsT2Group.add(cardSanh);
      var cardWcP2 = makeAreaCard('WC PHÒNG 2', '1,80 m²', '0,97×1,85m · Ôm Cột 3-B', '#7c3aed', 1.06);
      cardWcP2.position.set(6.82, 1.25, 1.08);
      dimsT2Group.add(cardWcP2);
      var cardP2 = makeAreaCard('PHÒNG 2 (KHÉP KÍN)', '12,16 m²', 'Vách x=6,26 trên Dầm DP-T2A', '#0284c7', 1.52);
      cardP2.position.set(8.25, 1.45, 2.85);
      dimsT2Group.add(cardP2);

      addRoomDimLine(dimsT2Group, 0.11, 4.02, 4.13, 4.02, 'Rộng P1: 4,02 m', '#059669', 0.10, 1.05);
      addRoomDimLine(dimsT2Group, 0.11, 0.30, 2.80, 0.30, '2,69 m', '#059669', 0.10, 0.78);
      addRoomDimLine(dimsT2Group, 0.25, 0.11, 0.25, 4.20, 'Dài: 4,09 m', '#059669', 0.10, 0.88);
      addRoomDimLine(dimsT2Group, 4.24, 3.92, 6.21, 3.92, 'Sảnh: 1,97 m', '#475569', 0.10, 0.92);
      addRoomDimLine(dimsT2Group, 7.40, 0.26, 11.86, 0.26, '4,46 m', '#0284c7', 0.10, 0.82);
      // Kích thước chi tiết 2 Nhà vệ sinh Tầng 2 (WC P1: 1,22 × 1,86 m; WC P2: 0,97 × 1,85 m)
      addRoomDimLine(dimsT2Group, 2.91, 1.88, 4.13, 1.88, 'Rộng WC P1: 1,22 m', '#7c3aed', 0.12, 0.96);
      addRoomDimLine(dimsT2Group, 3.02, 0.11, 3.02, 2.00, 'Dài WC P1: 1,89 m', '#7c3aed', 0.12, 0.94);
      addRoomDimLine(dimsT2Group, 6.32, 1.88, 7.29, 1.88, 'Rộng WC P2: 0,97 m', '#7c3aed', 0.12, 0.94);
      addRoomDimLine(dimsT2Group, 7.18, 0.11, 7.18, 1.99, 'Dài WC P2: 1,88 m', '#7c3aed', 0.12, 0.94);

      addDoorBadge(dimsT2Group, 3.30, 1.40, 2.12, '[CĐ-WC-P1] Cửa nhôm WC P1: 1.932×758mm (Gồm cả khung · Mở vào trong)', false);
      addDoorBadge(dimsT2Group, 6.91, 1.40, 2.05, '[CĐ-WC-P2] Cửa nhôm WC P2: 2.005×758mm (Gồm cả khung · Mở vào trong)', false);
      var p1DoorW = C.T2_P1_DOOR_W || 0.80;
      var p1LeafW = p1DoorW - 0.076;
      var p1HingeZ = C.T2_SLIDE_DOOR_Z + p1DoorW / 2 - 0.038;
      addDoorBadge(dimsT2Group, 4.56, 1.50, C.T2_SLIDE_DOOR_Z + 0.18, 'C.Đi P1 0,80×2,15m (Bản lề mở ra ngoài về Ban công · Đồng bộ P2)', false);
      // Cung nét đứt mở cửa bản lề Phòng 1 T2 (mở ra ngoài Sảnh về phía Ban công, 0% ăn vào WC P1)
      var p1DoorArcPts = [];
      for (var da = 0; da <= 18; da++) {
        var angP1 = (da / 18) * (Math.PI * 0.56);
        p1DoorArcPts.push(new THREE.Vector3(4.240 + p1LeafW * Math.sin(angP1), 0.03, p1HingeZ - p1LeafW * Math.cos(angP1)));
      }
      var p1DoorArcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(p1DoorArcPts),
        new THREE.LineDashedMaterial({ color: 0x059669, dashSize: 0.09, gapSize: 0.05 })
      );
      p1DoorArcLine.computeLineDistances();
      dimsT2Group.add(p1DoorArcLine);
      var p2DoorW = C.T2_P2_DOOR_W || 0.80;
      var p2LeafW = p2DoorW - 0.076;
      var p2HingeZ = (C.T2_P2_DOOR_Z || 3.10) + p2DoorW / 2 - 0.038;
      addDoorBadge(dimsT2Group, 5.88, 1.50, (C.T2_P2_DOOR_Z || 3.10) + 0.14, 'C.Đi P2 0,80×2,15m (Bản lề mở ra ngoài về Ban công · Né thang 12cm)', false);
      // Cung nét đứt mở cửa bản lề Phòng 2 T2 (mở ra ngoài Sảnh về phía Ban công, đối xứng Phòng 1)
      var p2DoorArcPts = [];
      for (var da2 = 0; da2 <= 18; da2++) {
        var angP2 = (da2 / 18) * (Math.PI * 0.56);
        p2DoorArcPts.push(new THREE.Vector3(6.200 - p2LeafW * Math.sin(angP2), 0.03, p2HingeZ - p2LeafW * Math.cos(angP2)));
      }
      var p2DoorArcLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(p2DoorArcPts),
        new THREE.LineDashedMaterial({ color: 0x059669, dashSize: 0.09, gapSize: 0.05 })
      );
      p2DoorArcLine.computeLineDistances();
      dimsT2Group.add(p2DoorArcLine);
      addDoorBadge(dimsT2Group, 2.13, 1.55, 4.46, 'Cửa BC P1: 1,00×2,20m + 2 CS trượt ngang [CS1-P1, CS2-P1] 0,90×1,35m (Bệ 0,85m)', false);
      addVerticalDimLine(dimsT2Group, 0.40, 0.0, 4.35, 0.85, 'Bệ CS T2: 0,85m', '#0284c7', 0.92);
      addDoorBadge(dimsT2Group, 5.27, 1.55, 4.46, '[CĐ-BC-SẢNH] Cửa trượt 2 cánh ốp ngoài tường: Ô chờ 2.255×1.310mm (Ray ngoài 2,61m · 2 cánh 2.206×645 trượt tách 2 bên)', false);
      addVerticalDimLine(dimsT2Group, 4.59, 0.0, 4.35, 2.255, 'Ô chờ CĐ trượt: 2,255m', '#059669', 1.12);
      addDoorBadge(dimsT2Group, 6.70, 1.55, 4.48, '[CS1-P2] CS trượt dọc P2: 0,68×1,35m (Đáy cách sàn T2: 0,85m)', true);
      addVerticalDimLine(dimsT2Group, 6.34, 0.0, 4.35, 0.85, 'Bệ CS1-P2: 0,85m', '#0284c7', 0.94);

      addVerticalDimLine(dimsT2Group, 11.98, 0.0, 0.40, F2_H, 'Tường thu hồi đỡ mái: 3,15 m', '#dc2626', 1.16);
      addVerticalDimLine(dimsT2Group, 12.02, 0.0, 0.95, 2.86, 'Đổ Cột T2 & Đỉnh GT: 2,86m (Đáy dầm T3)', '#d97706', 1.28);
      addVerticalDimLine(dimsT2Group, 0.02, 0.0, 4.35, 2.70, 'Sàn T2 → Trần giả: 2,70 m', '#4f46e5', 1.24);
      addItemBadge(dimsT2Group, 4.56, 4.25, 2.10, '🪜 THANG SẮT BẮT SÁT TƯỜNG x=4,24m & CỬA THĂM MÁI 600×600 (0% trơ vơ!)', '#ecfdf5', '#047857', '#10b981', 1.68);
      var p2FrontDims = new THREE.Group();
      p2FrontDims.position.set(9.995, 0, 2.305);
      p2FrontDims.rotation.y = Math.PI / 4;
      dimsT2Group.add(p2FrontDims);
      addRoomDimLine(p2FrontDims, -0.645, 0.16, 0.645, 0.16, '[CĐ-BC-P2] Ô chờ cả khuôn gỗ: 2.255×1.290mm (2 cánh: 605+592 = 1.197×2.205)', '#9a3412', 2.38, 1.68);
      addRoomDimLine(p2FrontDims, -1.80, 0.16, 1.80, 0.16, 'Cửa Gỗ cả khuôn 1.290 + 2 trụ 315 + 2 CS trượt [CS2-P2, CS3-P2] 840 (Tổng 3,60m)', '#0369a1', 2.68, 1.72);
      addVerticalDimLine(p2FrontDims, -0.76, 0.0, 0.16, 2.255, 'Ô chờ cao: 2,255m', '#9a3412', 1.04);
      addVerticalDimLine(p2FrontDims, 1.84, 0.0, 0.16, 0.85, 'Bệ CS: 0,85m', '#0284c7', 0.88);

      addLineTo(dimsT2Group, new THREE.Vector3(0.42, 2.20, 4.35), new THREE.Vector3(7.84, 2.20, 4.35), 0x0284c7, true);
      addItemBadge(dimsT2Group, 3.04, 2.16, 0.72, '🔥 Bình NL WC P1: 20L + Vòi giặt thấp 0,48m dưới sen', '#fff7ed', '#c2410c', '#f97316', 1.38);
      addItemBadge(dimsT2Group, 7.14, 2.26, 1.12, '🔥 Bình NL WC P2: 20L + Vòi giặt thấp 0,48m dưới sen', '#fff7ed', '#c2410c', '#f97316', 1.38);

      // Kích thước định vị & khoảng cách tim-đến-tim các trụ bê tông ban công T2 (TG-1, TB-BC1, TB-BC2, TG-2, TB-BC3, TG-3)
      function addBalconyPostDims(targetG, yOff) {
        var yLine = yOff + 0.08;
        [0.14, 2.64, 5.82, 8.32].forEach(function (px) {
          addLineTo(targetG, new THREE.Vector3(px, yLine, 5.13), new THREE.Vector3(px, yLine, 5.44), 0xc2410c, true);
        });
        addRoomDimLine(targetG, 0.14, 5.42, 2.64, 5.42, 'Khoang 1: 2.500 mm', '#c2410c', yLine, 1.06);
        addRoomDimLine(targetG, 2.64, 5.42, 5.82, 5.42, 'Khoang 2: 3.180 mm', '#c2410c', yLine, 1.08);
        addRoomDimLine(targetG, 5.82, 5.42, 8.32, 5.42, 'Khoang 3: 2.500 mm', '#c2410c', yLine, 1.06);

        // Mặt tiền vát 45°: chia 2 khoang qua TB-BC3 (10,088; 3,362) — Vát 1: 2.500 mm · Vát 2: 2.535 mm
        var dOut = 0.28 * 0.70710678;
        addLineTo(targetG, new THREE.Vector3(8.32, yLine, 5.13), new THREE.Vector3(8.32 + dOut, yLine, 5.13 + dOut), 0x047857, true);
        addLineTo(targetG, new THREE.Vector3(10.0878, yLine, 3.3622), new THREE.Vector3(10.0878 + dOut, yLine, 3.3622 + dOut), 0x047857, true);
        addLineTo(targetG, new THREE.Vector3(11.88, yLine, 1.57), new THREE.Vector3(11.88 + dOut, yLine, 1.57 + dOut), 0x047857, true);
        addRoomDimLine(targetG, 8.32 + dOut, 5.13 + dOut, 10.0878 + dOut, 3.3622 + dOut, 'Vát 1: 2.500 mm', '#047857', yLine, 1.04);
        addRoomDimLine(targetG, 10.0878 + dOut, 3.3622 + dOut, 11.88 + dOut, 1.57 + dOut, 'Vát 2: 2.535 mm', '#047857', yLine, 1.04);

        // Nhãn định vị trực tiếp trên đỉnh mũ đá của 6 trụ BTCT ban công (TG-1..3 & TB-BC1..3)
        addItemBadge(targetG, 0.14, yOff + 1.25, 5.13, '[TG-1] Trụ góc BT 150×150 (Lõi 130² · 4Ø12 · Mã M12)', '#fff7ed', '#9a3412', '#ea580c', 1.54);
        addItemBadge(targetG, 2.64, yOff + 1.25, 5.13, '[TB-BC1] Trụ BT 150×150 (x=2,64m · Trái 2,50m | Giữa 3,18m)', '#fff7ed', '#9a3412', '#ea580c', 1.54);
        addItemBadge(targetG, 5.82, yOff + 1.25, 5.13, '[TB-BC2] Trụ BT 150×150 (x=5,82m · Giữa 3,18m | Phải 2,50m)', '#fff7ed', '#9a3412', '#ea580c', 1.54);
        addItemBadge(targetG, 8.32, yOff + 1.25, 5.13, '[TG-2] Trụ mũi góc BT 150×150 (Lõi 130² · 4Ø12 · Mã M12)', '#fff7ed', '#9a3412', '#ea580c', 1.56);
        addItemBadge(targetG, 10.0878, yOff + 1.25, 3.3622, '[TB-BC3] Trụ BT 150×150 (Mặt vát · Vát 1: 2,50m | Vát 2: 2,535m)', '#fff7ed', '#9a3412', '#ea580c', 1.58);
        addItemBadge(targetG, 11.88, yOff + 1.25, 1.57, '[TG-3] Trụ góc vát BT 150×150 (Lõi 130² · 4Ø12 · Mã M12)', '#fff7ed', '#9a3412', '#ea580c', 1.54);
      }
      addBalconyPostDims(dimsT2Group, 0);
      var balcPostStructDimsGroup = new THREE.Group();
      addBalconyPostDims(balcPostStructDimsGroup, F1_H);
      structLabelsT2Group.add(balcPostStructDimsGroup);
      ctx.refs.balcPostStructDimsGroup = balcPostStructDimsGroup;

      addItemBadge(dimsT2HomeGroup, 1.95, 0.92, 1.16, '🛏️ GIƯỜNG P1 (Góc sát WC P1): 1,60×2,00m', '#fef2f2', '#b91c1c', '#ef4444', 1.34);
      addItemBadge(dimsT2HomeGroup, 8.22, 0.92, 1.16, '🛏️ GIƯỜNG P2 (Góc sát WC P2): 1,60×2,00m', '#fef2f2', '#b91c1c', '#ef4444', 1.34);
      addItemBadge(dimsT2HomeGroup, 0.48, 2.18, 0.76, '🚪 TỦ ÁO P1 (Góc tường trong): 1,16×0,50m', '#eef2ff', '#3730a3', '#6366f1', 1.36);
      addItemBadge(dimsT2HomeGroup, 9.88, 2.18, 0.44, '🚪 TỦ ÁO P2 (Góc tường trong): 1,12×0,50m', '#eef2ff', '#3730a3', '#6366f1', 1.36);
      addItemBadge(dimsT2HomeGroup, 0.76, 1.15, 3.85, '🍳 BẾP GÓC TRONG P1 + CHẬU RỬA + GIÁ BÁT LỚN TREO TƯỜNG', '#fff7ed', '#9a3412', '#ea580c', 1.48);
      addItemBadge(dimsT2HomeGroup, 10.75, 1.15, 1.25, '🍳 BẾP + CHẬU RỬA + GIÁ BÁT LỚN P2 (Có cấp thoát nước)', '#fff7ed', '#9a3412', '#ea580c', 1.44);

      // 5. Chú thích nổi 3D (HTML Pill)
      var annotations = [
        { text: 'Cột cấy CB1 (220×220) khóa góc gãy mặt vát', color: '#d97706', group: g.structAddedT2Group, local: new THREE.Vector3(7.94, F1_H + 2.30, 4.20) },
        { text: 'Giằng GT (+6,31→+6,46m), Cột T2 2,86m & Râu chờ 1,20m (Sàn T3 +6,90m)', color: '#d97706', group: g.structAddedT2Group, local: new THREE.Vector3(7.18, F1_H + 2.86, 4.20) },
        { text: 'HKT2 góc trái WC P2 (Ngoài Đài cọc DC2)', color: '#0284c7', group: g.mepT2Group, local: new THREE.Vector3(6.42, F1_H + 0.50, 0.32) },
        { text: 'HKT1 sát Cột 2-B + Khung trụ CB4–CB6 đỡ Téc 1500L', color: '#dc2626', group: g.mepT2Group, local: new THREE.Vector3(4.02, F1_H + 1.50, 0.32) },
        { text: 'Bể phốt 3 ngăn lọt giữa Đài DC1 & DC2', color: '#991b1b', group: g.mepT1Group, local: new THREE.Vector3(2.50, -0.75, 1.15) },
        { text: 'Hệ Tủ bếp lớn (Đá 0,81m · Bẫy mỡ thoát thẳng ngõ 8m)', color: '#0f766e', group: g.furnT1Group, local: new THREE.Vector3(1.55, 2.35, 3.65) },
        { text: 'Phòng 1 Mở rộng (13,78 m² · Tường bao 110)', color: '#059669', group: g.archT2Group, local: new THREE.Vector3(2.10, 2.10, 2.60) },
        { text: 'Phòng 2 Khép kín (12,16 m² · CS đôi ôm Cột 3-A)', color: '#0284c7', group: g.archT2Group, local: new THREE.Vector3(8.55, 2.10, 2.10) }
      ];

      var tagEls = annotations.map(function (a) {
        var d = document.createElement('div');
        d.className = 'tag-3d';
        d.style.color = a.color;
        d.textContent = a.text;
        labelsLayer.appendChild(d);
        return d;
      });

      ctx.refs.annotations = annotations;
      ctx.refs.tagEls = tagEls;
    }
  };
})(window.House3D);
