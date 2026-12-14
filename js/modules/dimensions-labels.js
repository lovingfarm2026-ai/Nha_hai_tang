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

      function makeTextSprite(text, bgColor, textColor, borderColor, scaleW) {
        var canvas = document.createElement('canvas');
        canvas.width = 380;
        canvas.height = 96;
        var c2d = canvas.getContext('2d');
        c2d.fillStyle = bgColor;
        c2d.strokeStyle = borderColor;
        c2d.lineWidth = 6;
        h.fillRoundRect(c2d, 8, 12, 364, 72, 22);
        c2d.fillStyle = textColor;
        c2d.font = 'bold 26px Inter, sans-serif';
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        c2d.fillText(text, 190, 49);
        var tex = new THREE.CanvasTexture(canvas);
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
        var w = scaleW || 1.24;
        sp.scale.set(w, w * (96 / 380), 1);
        return sp;
      }

      function makeAreaCard(title, areaText, subText, accentHex, scaleW) {
        var canvas = document.createElement('canvas');
        canvas.width = 340;
        canvas.height = 170;
        var c2d = canvas.getContext('2d');
        c2d.fillStyle = 'rgba(255,255,255,0.95)';
        c2d.strokeStyle = accentHex;
        c2d.lineWidth = 7;
        h.fillRoundRect(c2d, 8, 8, 324, 154, 24);
        c2d.fillStyle = '#0f172a';
        c2d.font = 'bold 25px Inter, sans-serif';
        c2d.textAlign = 'center';
        c2d.textBaseline = 'middle';
        c2d.fillText(title, 170, 42);
        c2d.fillStyle = accentHex;
        c2d.font = '800 44px Inter, sans-serif';
        c2d.fillText(areaText, 170, 92);
        c2d.fillStyle = '#475569';
        c2d.font = 'bold 20px Inter, sans-serif';
        c2d.fillText(subText, 170, 138);
        var tex = new THREE.CanvasTexture(canvas);
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
        var w = scaleW || 1.45;
        sp.scale.set(w, w * 0.5, 1);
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

      // 2. Nhãn 3D Mã hiệu Cột – Dầm Sàn T2, Điểm kiểm tra Cấp Thoát Nước – Công tơ Nước & Tủ Điện Tổng – Công tơ Điện
      var structLabelsGroup = new THREE.Group();
      var mepLabelsGroup = new THREE.Group();
      var hvacLabelsGroup = new THREE.Group();
      var elecLabelsGroup = new THREE.Group();
      var cctvLabelsGroup = new THREE.Group();
      structMepLabelsGroup.add(structLabelsGroup, mepLabelsGroup, hvacLabelsGroup, elecLabelsGroup, cctvLabelsGroup);
      ctx.refs.structLabelsGroup = structLabelsGroup;
      ctx.refs.mepLabelsGroup = mepLabelsGroup;
      ctx.refs.hvacLabelsGroup = hvacLabelsGroup;
      ctx.refs.elecLabelsGroup = elecLabelsGroup;
      ctx.refs.cctvLabelsGroup = cctvLabelsGroup;

      addItemBadge(structLabelsGroup, 7.94, F1_H + 1.95, 4.32, '🟧 Cột góc CB1 xuyên suốt T1–T2 (220×220 · Hạ thẳng xuống Giằng Đài cọc DC3)', '#fffbeb', '#b45309', '#d97706', 1.66);
      addItemBadge(structLabelsGroup, 11.88, F1_H + 1.95, 0.35, '🟧 Cột góc CB2 xuyên suốt T1–T2 (220×220 · Hạ thẳng xuống Giằng Đài cọc DC4)', '#fffbeb', '#b45309', '#d97706', 1.66);
      addItemBadge(structLabelsGroup, 6.26, F1_H + 1.55, 2.06, '🟧 Bổ trụ CB3 + Dầm sàn DP-T2A (220×350) & Dầm đỉnh DP-M2 (220×250 đỡ tường lên tầng)', '#fffbeb', '#b45309', '#d97706', 1.72);
      addItemBadge(structLabelsGroup, 4.23, F1_H + F2_H + 0.14, 0.72, '🔩 Râu sắt chờ ngang 4Ø18 Trục 2 (Đã bỏ dầm sát Téc · Lên Tầng 3 mới đổ!)', '#fef2f2', '#b91c1c', '#dc2626', 1.66);
      addItemBadge(structLabelsGroup, 3.05, F1_H + 1.85, 1.15, '🟧 Trụ CB4–CB6 (180×180) & Khung kín 4 dầm đỡ Téc đứng 1500L', '#fffbeb', '#b45309', '#d97706', 1.62);
      addItemBadge(structLabelsGroup, 5.25, F1_H - 0.20, C.ST_Z1, '🟧 Dầm khóa lỗ thang DP-T2B (180×300 · Sàn T2)', '#fffbeb', '#b45309', '#d97706', 1.50);
      addItemBadge(structLabelsGroup, 9.85, F1_H - 0.20, 2.95, '🟧 Công-xôn đua Ban công Sàn T2 (0,90m · 220×300)', '#fff7ed', '#9a3412', '#ea580c', 1.56);

      addItemBadge(mepLabelsGroup, 4.02, 2.45, 0.42, '🚰 HKT1 (Né Cột 2-B 14cm · Trục bơm & 3 tuyến nước riêng)', '#fef2f2', '#991b1b', '#dc2626', 1.60);
      addItemBadge(mepLabelsGroup, 6.42, 2.45, 0.42, '🚰 HKT2 (Góc trái WC P2 · Tuyến nước riêng P2)', '#f0f9ff', '#075985', '#0284c7', 1.56);
      addItemBadge(mepLabelsGroup, 3.14, -0.78, 2.14, '⚓ BỂ PHỐT 3 NGĂN (1,80×2,40×1,10m · Sát trái Trục 2)', '#fef2f2', '#991b1b', '#dc2626', 1.64);
      addItemBadge(mepLabelsGroup, 5.71, -0.78, 2.23, '💧 BỂ NƯỚC NGẦM 4,6 m³ (1,42×2,70×1,20m · Giữa Trục 2–3)', '#f0f9ff', '#0369a1', '#0284c7', 1.66);
      addItemBadge(mepLabelsGroup, 4.76, 0.68, 0.38, '⚙️ Hộp Bơm bể ngầm sát chân gầm thấp Vế 1 (0% vướng lối đi!)', '#ecfeff', '#0e7490', '#06b6d4', 1.60);
      addItemBadge(mepLabelsGroup, 3.98, F1_H + C.WC1_H + 0.36, 1.72, '🚀 Bơm tăng áp đặt thoáng trước Téc đứng 1500L + Lỗ thoát tràn sàn Téc', '#eff6ff', '#1d4ed8', '#2563eb', 1.68);
      addItemBadge(mepLabelsGroup, 3.64, F1_H + 4.06, 0.80, '🛢️ Téc Sơn Hà 1500L LẮP ĐỨNG (Ø1,18×1,50m) + Phao điện Radar', '#fff7ed', '#c2410c', '#ea580c', 1.58);
      addItemBadge(mepLabelsGroup, 4.32, F1_H + 1.66, 1.36, '📶🔓 Hộp 2 Đồng hồ nước Wi-Fi ĐHN-P1 & P2 (Trên Máy giặt sát Téc đứng)', '#eff6ff', '#1e40af', '#3b82f6', 1.68);
      addItemBadge(dimsT2Group, 4.02, 1.16, 1.90, '🔴 Van khóa nước tổng Phòng 1 (Gắn trong tường WC P1 · Mở/khóa cực dễ)', '#fef2f2', '#b91c1c', '#dc2626', 1.56);
      addItemBadge(dimsT2Group, 6.42, 1.16, 1.88, '🔴 Van khóa nước tổng Phòng 2 (Gắn trong tường WC P2 · Mở/khóa cực dễ)', '#fef2f2', '#b91c1c', '#dc2626', 1.56);
      addItemBadge(dimsT1Group, 1.48, 1.16, 1.18, '🔴 Van khóa nước tổng Tầng 1 (Gắn trong tường WC1)', '#fef2f2', '#b91c1c', '#dc2626', 1.38);
      addItemBadge(mepLabelsGroup, 3.66, 1.38, 0.24, '📶🔓 Tủ Đồng hồ nước T1: ĐHN-T1 (Cánh mở xem rõ đồng hồ & 2 van khóa)', '#eff6ff', '#1e40af', '#3b82f6', 1.64);
      addItemBadge(mepLabelsGroup, 1.82, 0.62, 4.44, '🚰 Vòi rửa bổ sung ngoài ngõ x=1,82m + Phễu sàn Inox (Xa cửa ngách 1,38m)', '#ecfeff', '#0e7490', '#06b6d4', 1.70);
      addItemBadge(dimsT1Group, 1.85, 1.24, 4.02, '🔴 Van khóa tay gạt ĐỎ trong Bếp (Khóa nước vòi ngoài ngõ)', '#fef2f2', '#b91c1c', '#dc2626', 1.44);
      addItemBadge(dimsT1Group, 4.21, 1.42, 3.12, '🧊 Rèm nhựa PVC trong suốt kéo xếp dưới Dầm DC2 (Ngăn lạnh ĐH & mùi bếp · Nhấp đúp kéo/thu)', '#ecfeff', '#0e7490', '#06b6d4', 1.76);
      addItemBadge(mepLabelsGroup, 0.36, 0.72, 2.55, '🔥 Ống nước nóng chung từ Bình NL WC T1 -> Vòi Bếp', '#fff7ed', '#c2410c', '#f97316', 1.54);
      addItemBadge(mepLabelsGroup, 3.12, 2.86, 4.52, '💨 Ống thoát mùi Bể phốt Ø60 + Đầu hút bùn ngoài ngõ Ø114', '#faf5ff', '#6b21a8', '#9333ea', 1.62);
      addItemBadge(hvacLabelsGroup, 0.38, 2.66, 4.46, '🌬️ Hút mùi WC T1: Quạt đồng trục Ø110 + Ống đẩy ra chụp Inox (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.72);
      addItemBadge(hvacLabelsGroup, 3.90, F1_H + 2.94, 4.44, '🌬️ Hút mùi WC P1: Quạt & Ống Ø110 trên trần giả (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(hvacLabelsGroup, 6.52, F1_H + 2.94, 4.44, '🌬️ Hút mùi WC P2: Quạt & Ống Ø110 trên trần giả (Thông gió & ĐH)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(hvacLabelsGroup, 3.38, F1_H + 0.86, 4.54, '❄️ Cục nóng ĐH Phòng 1 (Dưới bệ cửa sổ 0% che kính · Thông gió & ĐH)', '#f0f9ff', '#0369a1', '#0284c7', 1.62);
      addItemBadge(hvacLabelsGroup, 11.75, F1_H + 2.52, 0.85, '❄️ Cục nóng ĐH Phòng 2 (Trên tường đặc mặt vát · Thông gió & ĐH)', '#f0f9ff', '#0369a1', '#0284c7', 1.60);
      addItemBadge(mepLabelsGroup, 4.10, 0.12, 4.54, '🌧️ Ống thoát mưa dừng cao cách nền 14cm xả thoáng vào phễu Inox', '#f0fdfa', '#0f766e', '#14b8a6', 1.68);
      addItemBadge(mepLabelsGroup, 3.24, -0.55, 4.95, '🕳️ Hố ga ngõ (Phân 2 tầng ống Xí -0,78m & Nước xám -0,54m không chạm nhau)', '#f8fafc', '#334155', '#64748b', 1.72);

      // Nhãn 3D Hệ thống Tủ điện tổng Góc Trục B–4, 4 Công tơ điện Wi-Fi & 3 Đồng hồ nước Wi-Fi
      addItemBadge(dimsT1Group, 10.55, 1.48, 0.28, '⚡🔓 TỦ TỔNG B–4 & 4 CÔNG TƠ WI-FI (Cánh mở 105° xem chi tiết bên trong)', '#fefce8', '#a16207', '#eab308', 1.74);
      addItemBadge(dimsT1Group, 3.66, 1.38, 0.26, '💧🔓 TỦ CÔNG TƠ NƯỚC WI-FI T1: ĐHN-T1 (Nhấp đúp mở cánh xem đồng hồ)', '#eff6ff', '#1d4ed8', '#2563eb', 1.66);
      addItemBadge(dimsT2Group, 4.32, 1.68, 1.96, '💧🔓 HỘP 2 CÔNG TƠ NƯỚC WI-FI P1 & P2 (Sát trục ống Téc · Cánh mở được)', '#eff6ff', '#1d4ed8', '#2563eb', 1.66);
      addItemBadge(elecLabelsGroup, 2.82, 1.44, 0.26, '🔌🔓 Tủ DB-T1 63A (Tách 2 Lộ Cáp Bếp 2×6.0mm² + 5 Ổ cắm Bếp từ 20A)', '#faf5ff', '#6b21a8', '#9333ea', 1.70);
      addItemBadge(elecLabelsGroup, 4.06, F1_H + 1.90, 2.26, '🔌 Tủ Aptomat riêng Phòng 1 (Từ CTĐ-P1)', '#ecfdf5', '#047857', '#10b981', 1.38);
      addItemBadge(elecLabelsGroup, 6.38, F1_H + 1.90, 2.26, '🔌 Tủ Aptomat riêng Phòng 2 (Từ CTĐ-P2)', '#faf5ff', '#6b21a8', '#9333ea', 1.38);
      addItemBadge(elecLabelsGroup, 4.46, 1.42, 3.98, '🔀 Công tắc 2 chiều Cầu thang T1 (Bật dưới ⇄ Tắt trên · Điện Chung)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);
      addItemBadge(elecLabelsGroup, 6.12, F1_H + 1.42, 3.46, '🔀 Công tắc 2 chiều Cầu thang T2 (Liên động với T1 · Điện Chung)', '#ecfeff', '#0e7490', '#06b6d4', 1.62);

      // Nhãn 3D Hệ thống 6 Camera An Ninh PoE & Tủ Đầu ghi NVR Góc Trục B–4 (Ăn nguồn Điện Chung CT-CHUNG)
      addItemBadge(cctvLabelsGroup, 10.58, 2.16, 0.28, '📹 TỦ ĐẦU GHI NVR 8 KÊNH PoE & MÀN HÌNH (Nguồn CT-CHUNG + UPS)', '#f0f9ff', '#0369a1', '#0284c7', 1.72);
      addItemBadge(cctvLabelsGroup, 10.12, 3.24, 2.48, '📹 CAM-01 PTZ 360°: Quét trọn Cửa cuốn & Dốc xe (Thẻ nhớ MicroSD + PoE)', '#eff6ff', '#1d4ed8', '#2563eb', 1.58);
      addItemBadge(cctvLabelsGroup, 7.82, 3.18, 4.56, '📹 CAM-02: Mũi góc quét dọc Ngõ 8m & Cửa ngách', '#eff6ff', '#1d4ed8', '#2563eb', 1.48);
      addItemBadge(cctvLabelsGroup, 0.42, 3.18, 4.56, '📹 CAM-03: Khóa chéo Ngõ 8m (0% góc chết)', '#eff6ff', '#1d4ed8', '#2563eb', 1.42);
      addItemBadge(cctvLabelsGroup, 10.92, 3.38, 0.42, '📹 CAM-04: Dome Khu để xe & 4 Công tơ', '#f0fdf4', '#15803d', '#16a34a', 1.36);
      addItemBadge(cctvLabelsGroup, 5.88, F1_H + 3.04, 0.48, '📹 CAM-05: Dome Sảnh chung T2 & ĐH Nước', '#f0fdf4', '#15803d', '#16a34a', 1.40);
      addItemBadge(cctvLabelsGroup, 8.05, F1_H + 3.00, 4.56, '📹 CAM-06: Quét Ban công & Khu phơi T2', '#eff6ff', '#1d4ed8', '#2563eb', 1.38);
      addItemBadge(structLabelsGroup, 7.18, 1.95, 4.35, '🟧 Cột C6 (3-A · Chưa đổ màu vàng) + Râu thép chờ Ø18 tại Sàn T2', '#fffbeb', '#b45309', '#d97706', 1.64);
      addItemBadge(structLabelsGroup, 4.23, F1_H + 0.85, 4.28, '🟧 7 Cột chính từ Sàn T1 đi lên (Chưa đổ) + Râu thép chờ Ø18 nâng tầng', '#fffbeb', '#b45309', '#d97706', 1.68);

      // 3. Kích thước chi tiết Tầng 1
      var cardPK = makeAreaCard('PHÒNG KHÁCH & XE', '18,0 m²', '5,65/3,56 × 3,95 m', '#0f766e', 1.55);
      cardPK.position.set(7.55, 1.35, 2.25);
      dimsT1Group.add(cardPK);
      var cardBep = makeAreaCard('BẾP & PHÒNG ĂN', '14,7 m²', 'Tủ chữ L lớn 3,00×2,68m', '#0d9488', 1.48);
      cardBep.position.set(2.40, 1.35, 2.65);
      dimsT1Group.add(cardBep);
      var cardWc1 = makeAreaCard('WC TẦNG 1', '1,62 m²', '1,40 × 1,16 m · Xa Bể nước', '#ea580c', 0.98);
      cardWc1.position.set(0.84, 0.55, -0.28);
      dimsT1Group.add(cardWc1);

      var cardStair = makeAreaCard('CẦU THANG 21 BẬC (SINH)', '4,82 m²', 'Gầm chiếu nghỉ thấp nhất 1,13m · Gầm Vế 2: 2,05→3,3m', '#b45309', 1.58);
      cardStair.position.set(5.27, 2.45, 1.35);
      dimsT1Group.add(cardStair);
      ctx.refs.cardStair = cardStair;
      addRoomDimLine(dimsT1Group, C.ST_X1 + 0.10, C.ST_Z0, C.ST_X1 + 0.10, C.ST_LZ, 'Chiếu nghỉ: 0,90m', '#b45309', 1.50, 0.98);
      addVerticalDimLine(dimsT1Group, 4.42, 0.0, 0.98, 1.13, 'Gầm chiếu nghỉ thấp nhất: 1,13m', '#dc2626', 1.22);
      addVerticalDimLine(dimsT1Group, 6.18, 0.0, 1.62, 2.46, 'Gầm Vế 2 thoáng: 2,05→3,30m', '#059669', 1.24);

      addVerticalDimLine(dimsT1Group, -0.22, 0.0, 4.25, F1_H, 'Cao T1→T2: 3,60 m', '#b45309', 1.12);

      // Kích thước chi tiết Nhà vệ sinh Tầng 1
      addRoomDimLine(dimsT1Group, 0.14, 1.18, 1.54, 1.18, 'Lọt lòng WC1: 1,40 m', '#ea580c', 0.14, 0.96);
      addRoomDimLine(dimsT1Group, 1.42, 0.14, 1.42, 1.30, 'Sâu WC1: 1,16 m', '#ea580c', 0.14, 0.92);
      addRoomDimLine(dimsT1Group, 0.00, 1.46, 1.65, 1.46, 'Phủ bì WC1: 1,65 m', '#c2410c', 0.06, 0.96);
      addDoorBadge(dimsT1Group, 1.36, 1.50, 4.48, 'CS Bếp kéo ngang 1,00×0,50m (Kính 1 chiều + Song sắt)', true);
      addDoorBadge(dimsT1Group, 3.60, 1.55, 4.46, 'C.Ngách 0,80×2,20m (Mở Trục 2)', false);
      addDoorBadge(dimsT1Group, 5.70, 1.55, 4.46, 'CS PK 1,80×1,30m (Rộng gấp rưỡi · 3 cánh)', true);
      addDoorBadge(dimsT1Group, 1.62, 1.35, 0.76, 'Cửa nhôm NVS (Viền bo 3 cạnh 2,5cm)', false);
      addDoorBadge(dimsT1Group, 9.95, 1.65, 2.55, 'C.Chính 3,60×2,65m (Tam cấp · Dốc xe 25cm LỒI thẳng mũi bậc · Gạch T1 60×60cm)', false);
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
      var cardP1 = makeAreaCard('PHÒNG 1 (MỞ RỘNG)', '13,84 m²', 'Vách x=4,18 trên Dầm Trục 2', '#059669', 1.52);
      cardP1.position.set(2.55, 1.45, 3.30);
      dimsT2Group.add(cardP1);
      var cardWcP1 = makeAreaCard('WC PHÒNG 1', '1,90 m²', '1,02×1,86m · HKT1 sát Cột 2-B', '#7c3aed', 1.08);
      cardWcP1.position.set(3.61, 1.25, 1.05);
      dimsT2Group.add(cardWcP1);
      var cardSanh = makeAreaCard('SẢNH GIỮA', '4,66 m²', 'Rộng 1,97 m (Trục 2 → DP-T2A)', '#475569', 1.20);
      cardSanh.position.set(5.22, 1.35, 3.30);
      dimsT2Group.add(cardSanh);
      var cardWcP2 = makeAreaCard('WC PHÒNG 2', '1,80 m²', '0,97×1,85m · Ôm Cột 3-B', '#7c3aed', 1.06);
      cardWcP2.position.set(6.82, 1.25, 1.08);
      dimsT2Group.add(cardWcP2);
      var cardP2 = makeAreaCard('PHÒNG 2 (KHÉP KÍN)', '12,16 m²', 'Vách x=6,26 trên Dầm DP-T2A', '#0284c7', 1.52);
      cardP2.position.set(8.25, 1.45, 2.85);
      dimsT2Group.add(cardP2);

      addRoomDimLine(dimsT2Group, 0.14, 4.02, 4.13, 4.02, 'Rộng P1: 3,99 m', '#059669', 0.10, 1.05);
      addRoomDimLine(dimsT2Group, 0.14, 0.30, 3.00, 0.30, '2,86 m', '#059669', 0.10, 0.78);
      addRoomDimLine(dimsT2Group, 0.25, 0.14, 0.25, 4.17, 'Dài: 4,03 m', '#059669', 0.10, 0.88);
      addRoomDimLine(dimsT2Group, 4.24, 3.92, 6.21, 3.92, 'Sảnh: 1,97 m', '#475569', 0.10, 0.92);
      addRoomDimLine(dimsT2Group, 7.40, 0.26, 11.86, 0.26, '4,46 m', '#0284c7', 0.10, 0.82);
      // Kích thước chi tiết 2 Nhà vệ sinh Tầng 2 (WC P1: 1,02 × 1,86 m; WC P2: 0,97 × 1,85 m)
      addRoomDimLine(dimsT2Group, 3.11, 1.88, 4.13, 1.88, 'Rộng WC P1: 1,02 m', '#7c3aed', 0.12, 0.94);
      addRoomDimLine(dimsT2Group, 3.22, 0.14, 3.22, 2.00, 'Dài WC P1: 1,86 m', '#7c3aed', 0.12, 0.94);
      addRoomDimLine(dimsT2Group, 6.32, 1.88, 7.29, 1.88, 'Rộng WC P2: 0,97 m', '#7c3aed', 0.12, 0.94);
      addRoomDimLine(dimsT2Group, 7.18, 0.14, 7.18, 1.99, 'Dài WC P2: 1,85 m', '#7c3aed', 0.12, 0.94);

      addDoorBadge(dimsT2Group, 3.45, 1.40, 2.12, 'Cửa nhôm NVS P1 (Mở gọn vào trong · 0% chiếm diện tích ngoài)', false);
      addDoorBadge(dimsT2Group, 6.97, 1.40, 2.05, 'Cửa nhôm NVS P2 (Mở gọn vào trong · 0% chiếm diện tích ngoài)', false);
      addDoorBadge(dimsT2Group, 4.18, 1.50, C.T2_SLIDE_DOOR_Z, 'C.Lùa P1 0,90×2,15m', false);
      addDoorBadge(dimsT2Group, 6.26, 1.50, C.T2_SLIDE_DOOR_Z, 'C.Lùa P2 0,90×2,15m', false);
      addDoorBadge(dimsT2Group, 2.13, 1.55, 4.46, 'Cửa BC giữa P1: 1,00×2,20m + 2 CS 0,90×1,35m hai bên', false);
      addDoorBadge(dimsT2Group, 5.27, 1.55, 4.46, 'C.BC Sảnh 1,30×2,20m', false);
      addDoorBadge(dimsT2Group, 7.08, 1.55, 4.48, 'CS lớn P2 mặt 8m: 1,28×1,35m', true);

      addVerticalDimLine(dimsT2Group, 11.98, 0.0, 0.40, F2_H, 'Tường T2: 3,15 m', '#dc2626', 1.08);
      addVerticalDimLine(dimsT2Group, 0.02, 0.0, 4.35, 2.82, 'Sàn T2 → Trần giả: 2,82 m', '#4f46e5', 1.24);
      addItemBadge(dimsT2Group, 4.56, 4.25, 2.10, '🪜 THANG SẮT BẮT SÁT TƯỜNG x=4,24m & CỬA THĂM MÁI 600×600 (0% trơ vơ!)', '#ecfdf5', '#047857', '#10b981', 1.68);
      var p2FrontDims = new THREE.Group();
      p2FrontDims.position.set(9.995, 0, 2.305);
      p2FrontDims.rotation.y = Math.PI / 4;
      dimsT2Group.add(p2FrontDims);
      addRoomDimLine(p2FrontDims, -0.60, 0.16, 0.60, 0.16, 'Cửa Gỗ Đôi tận dụng ở giữa: 1,20×2,205m', '#9a3412', 2.36, 1.42);
      addRoomDimLine(p2FrontDims, -1.80, 0.16, 1.80, 0.16, 'Tổ hợp Cửa Đôi + 2 CS hai bên cân xứng T1: 3,60 m', '#0369a1', 2.66, 1.56);
      addVerticalDimLine(p2FrontDims, -0.74, 0.0, 0.16, 2.205, 'Cao: 2,205 m', '#9a3412', 0.98);

      addLineTo(dimsT2Group, new THREE.Vector3(0.42, 2.20, 4.35), new THREE.Vector3(7.84, 2.20, 4.35), 0x0284c7, true);
      addItemBadge(dimsT2Group, 3.24, 2.16, 0.72, '🔥 Bình NL WC P1: 20L + Vòi giặt thấp 0,48m dưới sen', '#fff7ed', '#c2410c', '#f97316', 1.38);
      addItemBadge(dimsT2Group, 7.14, 2.26, 1.12, '🔥 Bình NL WC P2: 20L + Vòi giặt thấp 0,48m dưới sen', '#fff7ed', '#c2410c', '#f97316', 1.38);

      addItemBadge(dimsT2HomeGroup, 2.15, 0.92, 1.16, '🛏️ GIƯỜNG P1 (Góc sát WC P1): 1,60×2,00m', '#fef2f2', '#b91c1c', '#ef4444', 1.34);
      addItemBadge(dimsT2HomeGroup, 8.22, 0.92, 1.16, '🛏️ GIƯỜNG P2 (Góc sát WC P2): 1,60×2,00m', '#fef2f2', '#b91c1c', '#ef4444', 1.34);
      addItemBadge(dimsT2HomeGroup, 0.48, 2.18, 0.76, '🚪 TỦ ÁO P1 (Góc tường trong): 1,16×0,50m', '#eef2ff', '#3730a3', '#6366f1', 1.36);
      addItemBadge(dimsT2HomeGroup, 9.88, 2.18, 0.44, '🚪 TỦ ÁO P2 (Góc tường trong): 1,12×0,50m', '#eef2ff', '#3730a3', '#6366f1', 1.36);
      addItemBadge(dimsT2HomeGroup, 0.76, 1.15, 3.85, '🍳 BẾP GÓC TRONG P1 + CHẬU RỬA + GIÁ BÁT LỚN TREO TƯỜNG', '#fff7ed', '#9a3412', '#ea580c', 1.48);
      addItemBadge(dimsT2HomeGroup, 10.75, 1.15, 1.25, '🍳 BẾP + CHẬU RỬA + GIÁ BÁT LỚN P2 (Có cấp thoát nước)', '#fff7ed', '#9a3412', '#ea580c', 1.44);

      // 5. Chú thích nổi 3D (HTML Pill)
      var annotations = [
        { text: 'Cột cấy CB1 (220×220) khóa góc gãy mặt vát', color: '#d97706', group: g.structAddedGroup, local: new THREE.Vector3(7.94, F1_H + 2.30, 4.20) },
        { text: 'Bổ trụ CB3 & Dầm phụ DP-T2A đỡ vách Phòng 2', color: '#d97706', group: g.structAddedGroup, local: new THREE.Vector3(6.26, F1_H + 1.50, 2.06) },
        { text: 'HKT2 góc trái WC P2 (Ngoài Đài cọc DC2)', color: '#0284c7', group: g.mepGroup, local: new THREE.Vector3(6.42, F1_H + 0.50, 0.32) },
        { text: 'HKT1 sát Cột 2-B + Khung trụ CB4–CB6 đỡ Téc 1500L', color: '#dc2626', group: g.mepGroup, local: new THREE.Vector3(4.02, F1_H + 1.50, 0.32) },
        { text: 'Bể phốt 3 ngăn lọt giữa Đài DC1 & DC2', color: '#991b1b', group: g.mepGroup, local: new THREE.Vector3(2.50, -0.75, 1.15) },
        { text: 'Hệ Tủ bếp lớn (Đá 0,81m · Bẫy mỡ thoát thẳng ngõ 8m)', color: '#0f766e', group: g.furnT1Group, local: new THREE.Vector3(1.55, 2.35, 3.65) },
        { text: 'Phòng 1 Mở rộng (13,84 m² · Vách trên Dầm Trục 2)', color: '#059669', group: g.archT2Group, local: new THREE.Vector3(2.10, 2.10, 2.60) },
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
