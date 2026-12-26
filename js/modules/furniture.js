/**
 * MÔ-ĐUN THIẾT BỊ NỘI THẤT (FURNITURE & CABINETRY):
 * 1. Hệ tủ bếp chữ L cỡ lớn công thái học (3,00 × 2,68 m), mặt đá granite, kính ốp bếp & chậu vòi rửa.
 * 2. Bồn cây tiểu cảnh & bàn trà ban công Tầng 2.
 * 3. Nội thất 3 chế độ công năng chuyển đổi linh hoạt: Nhà ở (Home) · Cà phê (Cafe) · Văn phòng (Office).
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.furniture = {
    build: function (ctx) {
      var C = ns.CONSTS;
      var h = ctx.helpers;
      var mats = ctx.mats;
      var furnT1Group = ctx.groups.furnT1Group;
      var furnT2Group = ctx.groups.furnT2Group;

      function buildCafeTable(parent, x, y, z, scale) {
        var s = scale || 1;
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.add(h.createBox(0.72 * s, 0.04, 0.72 * s, 0, 0.74, 0, mats.oak));
        g.add(h.createCyl(0.035, 0.035, 0.72, 10, 0, 0.36, 0, mats.steel));
        g.add(h.createBox(0.42 * s, 0.02, 0.42 * s, 0, 0.01, 0, mats.steel, false));
        [[0, -0.52 * s, 0], [0, 0.52 * s, Math.PI], [-0.52 * s, 0, Math.PI / 2], [0.52 * s, 0, -Math.PI / 2]].forEach(function (c) {
          var ch = new THREE.Group();
          ch.position.set(c[0], 0, c[1]);
          ch.rotation.y = c[2];
          ch.add(h.createBox(0.36 * s, 0.04, 0.36 * s, 0, 0.45, 0, mats.oak, false));
          ch.add(h.createBox(0.36 * s, 0.34, 0.04, 0, 0.64, -0.16 * s, mats.oak, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, -0.15 * s, 0.225, -0.15 * s, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, 0.15 * s, 0.225, -0.15 * s, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, -0.15 * s, 0.225, 0.15 * s, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, 0.15 * s, 0.225, 0.15 * s, mats.steel, false));
          g.add(ch);
        });
        parent.add(g);
      }

      function buildBoothTable(parent, x, y, z, w, d, rotY) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY || 0;
        g.add(h.createBox(w, 0.04, d, 0, 0.74, 0, mats.oak));
        g.add(h.createBox(0.04, 0.72, 0.04, -w / 2 + 0.08, 0.36, -d / 2 + 0.08, mats.steel, false));
        g.add(h.createBox(0.04, 0.72, 0.04, w / 2 - 0.08, 0.36, -d / 2 + 0.08, mats.steel, false));
        g.add(h.createBox(0.04, 0.72, 0.04, -w / 2 + 0.08, 0.36, d / 2 - 0.08, mats.steel, false));
        g.add(h.createBox(0.04, 0.72, 0.04, w / 2 - 0.08, 0.36, d / 2 - 0.08, mats.steel, false));
        [-w * 0.26, w * 0.26].forEach(function (cx) {
          var ch = new THREE.Group();
          ch.position.set(cx, 0, d / 2 + 0.28);
          ch.add(h.createBox(0.36, 0.04, 0.36, 0, 0.45, 0, mats.oakDark, false));
          ch.add(h.createBox(0.36, 0.34, 0.04, 0, 0.64, 0.16, mats.oakDark, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, -0.15, 0.225, -0.15, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, 0.15, 0.225, -0.15, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, -0.15, 0.225, 0.15, mats.steel, false));
          ch.add(h.createBox(0.03, 0.45, 0.03, 0.15, 0.225, 0.15, mats.steel, false));
          g.add(ch);
        });
        parent.add(g);
      }

      function buildRoundTeaSet(parent, x, y, z) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.add(h.createCyl(0.28, 0.28, 0.03, 16, 0, 0.62, 0, mats.oak));
        g.add(h.createCyl(0.025, 0.025, 0.60, 10, 0, 0.30, 0, mats.steel));
        [-0.44, 0.44].forEach(function (dx) {
          g.add(h.createCyl(0.18, 0.18, 0.035, 14, dx, 0.43, 0, mats.oakDark));
          g.add(h.createCyl(0.02, 0.02, 0.42, 8, dx, 0.21, 0, mats.steel));
        });
        parent.add(g);
      }

      function buildWorkDesk(parent, x, y, z, w, d, rotY, seats) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY || 0;
        g.add(h.createBox(w, 0.04, d, 0, 0.74, 0, mats.oak));
        g.add(h.createBox(0.04, 0.72, d - 0.08, -w / 2 + 0.04, 0.36, 0, mats.steel, false));
        g.add(h.createBox(0.04, 0.72, d - 0.08, w / 2 - 0.04, 0.36, 0, mats.steel, false));
        var n = seats || 1;
        for (var i = 0; i < n; i++) {
          var sx = -w / 2 + (w / n) * (i + 0.5);
          g.add(h.createBox(0.44, 0.26, 0.03, sx, 0.95, -d / 2 + 0.14, mats.screenDark, false));
          g.add(h.createBox(0.06, 0.12, 0.04, sx, 0.80, -d / 2 + 0.14, mats.steel, false));
          g.add(h.createBox(0.40, 0.05, 0.40, sx, 0.46, d / 2 + 0.24, mats.aluminum, false));
          g.add(h.createBox(0.38, 0.40, 0.05, sx, 0.68, d / 2 + 0.42, mats.aluminum, false));
          g.add(h.createCyl(0.025, 0.025, 0.44, 8, sx, 0.22, d / 2 + 0.24, mats.steel));
        }
        parent.add(g);
      }

      function buildBed(parent, x, y, z, w, l, rotY, blanketMat) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY || 0;
        g.add(h.createBox(w, 0.28, l, 0, 0.14, 0, mats.oak));
        g.add(h.createBox(w, 0.92, 0.08, 0, 0.46, -l / 2 + 0.04, mats.oakDark));
        g.add(h.createBox(w - 0.08, 0.20, l - 0.10, 0, 0.36, 0.03, mats.bedSheet));
        g.add(h.createBox(w - 0.06, 0.21, l * 0.56, 0, 0.37, l * 0.18, blanketMat || mats.blanketBlue));
        g.add(h.createBox(w * 0.36, 0.10, 0.36, -w * 0.23, 0.50, -l / 2 + 0.30, mats.ceramic, false));
        g.add(h.createBox(w * 0.36, 0.10, 0.36, w * 0.23, 0.50, -l / 2 + 0.30, mats.ceramic, false));
        parent.add(g);
      }

      function buildScooter(parent, x, y, z, rotY, bodyMat, labelStr) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY || 0;
        g.userData.partName = labelStr || 'Xe máy tay ga (Xếp gọn dưới gầm cầu thang)';

        // 1) Bánh trước (z = +0.66) & Bánh sau (z = -0.60), bán kính ngoài 0.25m chạm mặt sàn y=0
        [-0.60, 0.66].forEach(function (zAxle, wIdx) {
          var wg = new THREE.Group();
          wg.position.set(0, 0.25, zAxle);
          var tire = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.052, 12, 24), mats.screenDark);
          tire.rotation.y = Math.PI / 2;
          wg.add(tire);
          var rim = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.016, 8, 20), mats.stainless);
          rim.rotation.y = Math.PI / 2;
          wg.add(rim);
          var hub = h.createCyl(0.048, 0.048, 0.075, 12, 0, 0, 0, mats.aluminum);
          hub.rotation.z = Math.PI / 2;
          wg.add(hub);
          for (var spk = 0; spk < 5; spk++) {
            var spoke = h.createBox(0.014, 0.285, 0.018, 0, 0, 0, mats.stainless, false);
            spoke.rotation.x = (spk * Math.PI) / 5;
            wg.add(spoke);
          }
          if (wIdx === 1) {
            var disc = h.createCyl(0.105, 0.105, 0.008, 16, 0.045, 0, 0, mats.stainless);
            disc.rotation.z = Math.PI / 2;
            wg.add(disc);
          }
          g.add(wg);
        });

        // 2) Gầm xe, Sàn để chân phẳng & Chân chống giữa
        g.add(h.createBox(0.32, 0.095, 0.86, 0, 0.21, -0.02, mats.screenDark, false));
        g.add(h.createBox(0.38, 0.036, 0.44, 0, 0.275, 0.16, mats.graniteBlack, true));
        g.add(h.createSegmentTube(new THREE.Vector3(-0.11, 0.20, -0.20), new THREE.Vector3(-0.13, 0.006, -0.25), 0.012, mats.steel));
        g.add(h.createSegmentTube(new THREE.Vector3(0.11, 0.20, -0.20), new THREE.Vector3(0.13, 0.006, -0.25), 0.012, mats.steel));
        g.add(h.createSegmentTube(new THREE.Vector3(-0.13, 0.012, -0.25), new THREE.Vector3(0.13, 0.012, -0.25), 0.010, mats.steel));

        // 3) Thân vỏ ốp hông sau vuốt dáng xe tay ga thực tế + Yên 2 tầng + Tay dắt sau + Đèn hậu & Biển số
        var bodyShape = new THREE.Shape();
        bodyShape.moveTo(-0.02, 0.28);
        bodyShape.lineTo(-0.12, 0.63);
        bodyShape.lineTo(-0.46, 0.67);
        bodyShape.lineTo(-0.82, 0.65);
        bodyShape.lineTo(-0.84, 0.56);
        bodyShape.lineTo(-0.66, 0.50);
        bodyShape.lineTo(-0.36, 0.42);
        bodyShape.lineTo(-0.14, 0.28);
        bodyShape.closePath();
        var bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
          depth: 0.34,
          bevelEnabled: true,
          bevelThickness: 0.022,
          bevelSize: 0.018,
          bevelSegments: 2
        });
        var bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
        bodyMesh.rotation.y = -Math.PI / 2;
        bodyMesh.position.x = 0.17;
        h.addEdges(bodyMesh, 28);
        g.add(bodyMesh);

        // Yên xe 2 tầng (trước thấp, sau cao nhẹ)
        g.add(h.createBox(0.30, 0.10, 0.36, 0, 0.71, -0.18, mats.screenDark, true));
        var rearSeat = h.createBox(0.32, 0.11, 0.36, 0, 0.75, -0.50, mats.screenDark, true);
        rearSeat.rotation.x = -0.06;
        g.add(rearSeat);

        // Tay dắt sau mạ crôm
        g.add(h.createSegmentTube(new THREE.Vector3(-0.13, 0.74, -0.66), new THREE.Vector3(-0.13, 0.78, -0.80), 0.014, mats.stainless));
        g.add(h.createSegmentTube(new THREE.Vector3(0.13, 0.74, -0.66), new THREE.Vector3(0.13, 0.78, -0.80), 0.014, mats.stainless));
        g.add(h.createSegmentTube(new THREE.Vector3(-0.13, 0.78, -0.80), new THREE.Vector3(0.13, 0.78, -0.80), 0.016, mats.stainless));

        // Đèn hậu, xi-nhan sau, chắn bùn sau & biển số xe
        g.add(h.createBox(0.16, 0.075, 0.04, 0, 0.63, -0.84, mats.pipeSoilRed, false));
        g.add(h.createBox(0.038, 0.065, 0.035, -0.10, 0.63, -0.835, mats.warmLamp, false));
        g.add(h.createBox(0.038, 0.065, 0.035, 0.10, 0.63, -0.835, mats.warmLamp, false));
        var rearFender = h.createBox(0.16, 0.24, 0.03, 0, 0.44, -0.81, mats.screenDark, false);
        rearFender.rotation.x = -0.35;
        g.add(rearFender);
        var plate = h.createBox(0.17, 0.125, 0.010, 0, 0.44, -0.85, mats.kDoorWhite, true);
        plate.rotation.x = -0.25;
        g.add(plate);

        // 4) Yếm trước, Mặt nạ, Chắn bùn trước & Phuộc nhún đôi
        var frontApron = h.createBox(0.34, 0.56, 0.14, 0, 0.61, 0.46, bodyMat, true);
        frontApron.rotation.x = -0.28;
        g.add(frontApron);
        var innerKnee = h.createBox(0.30, 0.50, 0.04, 0, 0.59, 0.39, mats.screenDark, false);
        innerKnee.rotation.x = -0.28;
        g.add(innerKnee);
        var drlStrip = h.createBox(0.22, 0.04, 0.02, 0, 0.70, 0.525, mats.warmLamp, false);
        drlStrip.rotation.x = -0.28;
        g.add(drlStrip);

        // Chắn bùn bánh trước
        var frontFenderWrap = new THREE.Group();
        frontFenderWrap.position.set(0, 0.25, 0.66);
        frontFenderWrap.rotation.y = Math.PI / 2;
        var frontFender = new THREE.Mesh(new THREE.TorusGeometry(0.278, 0.046, 8, 16, Math.PI * 0.62), bodyMat);
        frontFender.rotation.z = Math.PI * 0.19;
        frontFender.scale.set(1.0, 1.0, 1.45);
        frontFenderWrap.add(frontFender);
        g.add(frontFenderWrap);

        // Phuộc trước ống lồng 2 bên
        [-0.08, 0.08].forEach(function (fx) {
          g.add(h.createSegmentTube(new THREE.Vector3(fx, 0.25, 0.66), new THREE.Vector3(fx * 0.9, 0.56, 0.55), 0.022, mats.steel));
          g.add(h.createSegmentTube(new THREE.Vector3(fx * 0.9, 0.56, 0.55), new THREE.Vector3(fx * 0.85, 0.86, 0.44), 0.017, mats.stainless));
        });

        // 5) Đầu xe, Đèn pha, Đồng hồ tốc độ, Tay lái & Cặp gương chiếu hậu
        var headCowl = h.createBox(0.26, 0.14, 0.20, 0, 0.96, 0.43, bodyMat, true);
        headCowl.rotation.x = -0.18;
        g.add(headCowl);
        var headlight = h.createBox(0.15, 0.075, 0.03, 0, 0.955, 0.53, mats.warmLamp, false);
        headlight.rotation.x = -0.18;
        g.add(headlight);
        var speedo = h.createBox(0.15, 0.06, 0.025, 0, 1.015, 0.355, mats.screenDark, false);
        speedo.rotation.x = 0.55;
        g.add(speedo);

        // Tay lái + Tay nắm cao su + Tay phanh
        g.add(h.createSegmentTube(new THREE.Vector3(-0.31, 0.95, 0.38), new THREE.Vector3(-0.12, 0.96, 0.41), 0.013, mats.stainless));
        g.add(h.createSegmentTube(new THREE.Vector3(0.12, 0.96, 0.41), new THREE.Vector3(0.31, 0.95, 0.38), 0.013, mats.stainless));
        [-1, 1].forEach(function (sd) {
          var grip = h.createCyl(0.018, 0.018, 0.12, 10, sd * 0.265, 0.952, 0.387, mats.screenDark);
          grip.rotation.z = Math.PI / 2;
          g.add(grip);
          g.add(h.createBox(0.09, 0.010, 0.018, sd * 0.24, 0.942, 0.42, mats.stainless, false));
          // Gương chiếu hậu 2 bên
          g.add(h.createSegmentTube(new THREE.Vector3(sd * 0.15, 0.99, 0.40), new THREE.Vector3(sd * 0.25, 1.12, 0.38), 0.006, mats.stainless));
          var mirBack = h.createBox(0.105, 0.068, 0.018, sd * 0.27, 1.13, 0.38, mats.screenDark, false);
          mirBack.rotation.y = sd * 0.22;
          g.add(mirBack);
          var mirFace = h.createBox(0.092, 0.056, 0.006, sd * 0.27, 1.13, 0.371, mats.mirrorWhite, false);
          mirFace.rotation.y = sd * 0.22;
          g.add(mirFace);
        });

        // 6) Bưởng máy CVT bên trái, Giảm xóc sau & Ống pô có ốp chống nóng bên phải
        g.add(h.createBox(0.08, 0.14, 0.44, -0.145, 0.27, -0.42, mats.aluminum, true));
        g.add(h.createSegmentTube(new THREE.Vector3(-0.125, 0.28, -0.58), new THREE.Vector3(-0.125, 0.56, -0.48), 0.022, mats.pipeSoilRed));
        g.add(h.createSegmentTube(new THREE.Vector3(0.145, 0.23, -0.16), new THREE.Vector3(0.165, 0.35, -0.66), 0.044, mats.screenDark));
        var heatShield = h.createBox(0.014, 0.055, 0.30, 0.205, 0.30, -0.44, mats.stainless, false);
        heatShield.rotation.x = 0.23;
        g.add(heatShield);

        parent.add(g);
      }

      function buildPlanter(parent, x, y, z, w, d) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.add(h.createBox(w, 0.34, d, 0, 0.17, 0, mats.pot));
        var count = Math.max(2, Math.floor(w / 0.38));
        for (var i = 0; i < count; i++) {
          var bx = -w / 2 + (w / count) * (i + 0.5);
          var bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), mats.leaf);
          bush.position.set(bx, 0.44 + (i % 2) * 0.06, 0);
          g.add(bush);
          if (i % 2 === 0) {
            var fl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.flower);
            fl.position.set(bx + 0.06, 0.58, 0.05);
            g.add(fl);
          }
        }
        parent.add(g);
      }

      // =====================================================================
      // 1. HỆ TỦ BẾP CHỮ L CHI TIẾT 2 TÔNG MÀU (GỖ SỒI ẤM & TRẮNG KEM) + NỘI THẤT T1
      // =====================================================================
      // Hàm phụ dựng cánh tủ & ngăn kéo nổi có khe ron + tay nắm Inox rõ nét
      function addDoorFrontX(xFace, yBot, yTop, z1, z2, doorMat, handleY, isHandle) {
        var hD = (yTop - yBot) - 0.016;
        var wZ = Math.abs(z2 - z1) - 0.016;
        var cz = (z1 + z2) * 0.5;
        var cy = (yBot + yTop) * 0.5;
        furnT1Group.add(h.createBox(0.02, hD, wZ, xFace, cy, cz, doorMat, true));
        if (isHandle !== false) {
          var hy = (typeof handleY === 'number') ? handleY : cy;
          furnT1Group.add(h.createBox(0.026, 0.018, Math.min(0.18, wZ * 0.45), xFace + 0.022, hy, cz, mats.stainless, false));
        }
      }

      function addDoorFrontZ(zFace, yBot, yTop, x1, x2, doorMat, handleX, handleY, verticalHandle) {
        var hD = (yTop - yBot) - 0.016;
        var wX = Math.abs(x2 - x1) - 0.016;
        var cx = (x1 + x2) * 0.5;
        var cy = (yBot + yTop) * 0.5;
        furnT1Group.add(h.createBox(wX, hD, 0.02, cx, cy, zFace, doorMat, true));
        if (handleX !== null) {
          var hx = (typeof handleX === 'number') ? handleX : cx;
          var hy = (typeof handleY === 'number') ? handleY : cy;
          var hw = verticalHandle ? 0.018 : Math.min(0.20, wX * 0.46);
          var hh = verticalHandle ? 0.16 : 0.018;
          furnT1Group.add(h.createBox(hw, hh, 0.026, hx, hy, zFace - 0.022, mats.stainless, false));
        }
      }

      // A. NHÁNH TRỤC 1 (x = 0.15..0.75, z = 1.54..3.50): Gọn thoáng tới cao độ 2,20 m (đã bỏ hộp kịch trần nặng nề)
      furnT1Group.add(h.createBox(0.62, 1.82, 0.03, 0.46, 0.91, 1.525, mats.oakDark, true)); // Vách gỗ hồi tủ lạnh
      furnT1Group.add(h.createBox(0.60, 0.37, 0.89, 0.45, 2.015, 1.985, mats.oakDark, true)); // Tủ lửng trên tủ lạnh (1,83 -> 2,20m)
      addDoorFrontX(0.76, 1.83, 2.20, 1.54, 1.98, mats.cabinetWhite, 1.91, true);
      addDoorFrontX(0.76, 1.83, 2.20, 1.98, 2.43, mats.cabinetWhite, 1.91, true);

      // Cột tủ Lò nướng & Lò vi sóng (z = 2.43..3.03, cao đúng 2,20 m đồng đỉnh cửa):
      furnT1Group.add(h.createBox(0.54, 0.08, 0.60, 0.42, 0.04, 2.73, mats.graniteBlack, false)); // Chân đế âm
      furnT1Group.add(h.createBox(0.57, 2.12, 0.59, 0.435, 1.14, 2.73, mats.oakDark, true));      // Thùng cột lò màu gỗ sậm tách khe
      addDoorFrontX(0.735, 0.08, 0.38, 2.43, 3.03, mats.oak, 0.31, true); // Ngăn kéo dưới lò 1
      addDoorFrontX(0.735, 0.38, 0.68, 2.43, 3.03, mats.oak, 0.61, true); // Ngăn kéo dưới lò 2
      addDoorFrontX(0.735, 1.64, 2.20, 2.43, 3.03, mats.cabinetWhite, 1.73, true); // Khoang tủ trên lò

      // Bàn soạn góc nối chữ L (z = 3.03..3.51, lộ rõ mặt bàn đá sáng):
      furnT1Group.add(h.createBox(0.53, 0.08, 0.48, 0.415, 0.04, 3.27, mats.graniteBlack, false));
      furnT1Group.add(h.createBox(0.57, 0.69, 0.47, 0.435, 0.425, 3.27, mats.oakDark, true));
      addDoorFrontX(0.735, 0.08, 0.77, 3.03, 3.50, mats.oak, 0.66, true);
      furnT1Group.add(h.createBox(0.62, 0.04, 0.50, 0.45, 0.79, 3.27, mats.treadCream, true)); // Mặt đá Marble sáng tương phản rõ
      furnT1Group.add(h.createBox(0.015, 0.65, 1.05, 0.155, 1.135, 3.56, mats.backsplashGlass, false));
      // Tủ treo góc sâu 0,35 m (mặt cánh lùi sâu nên nhìn từ trên xuống thấy trọn mặt bàn đá dưới!)
      furnT1Group.add(h.createBox(0.35, 0.74, 0.68, 0.325, 1.83, 3.37, mats.oakDark, true));
      addDoorFrontX(0.51, 1.46, 2.20, 3.03, 3.73, mats.cabinetWhite, 1.55, true);

      // B. NHÁNH CHÍNH MẶT NGÕ 8M (dài 3,00 m: x = 0.15..3.14, cao 2,20 m, bỏ hoàn toàn hộp trên 2,20 m)
      // 1) Chân đế đen thụt âm & Thùng cốt gỗ sậm (tách khoang rỗng dưới Chậu rửa x=0.96..1.76 để lộ trọn 2 hố chậu âm sâu 22 cm!)
      furnT1Group.add(h.createBox(2.98, 0.08, 0.52, 1.64, 0.04, 3.83, mats.graniteBlack, false));
      furnT1Group.add(h.createBox(0.81, 0.69, 0.55, 0.555, 0.425, 3.805, mats.oakDark, true));  // Thùng trái chậu (0.15..0.96)
      furnT1Group.add(h.createBox(0.80, 0.18, 0.02, 1.36, 0.67, 3.515, mats.oak, true)); // Trán gỗ cố định che diềm trước chậu rửa, bên dưới (0.08..0.58) rỗng đặt Máy lọc nước RO!
      furnT1Group.add(h.createBox(1.37, 0.69, 0.55, 2.445, 0.425, 3.805, mats.oakDark, true));  // Thùng phải chậu (1.76..3.13)
      // 5 Khoang mô-đun tủ dưới (Cánh khoang Chậu rửa & Máy lọc nước RO, Khoang góc và Khoang thùng gạo CÓ BẢN LỀ MỞ RỘNG 100° XEM BÊN TRONG KHI ẤN NÚT MỞ TỦ HOẶC NHẤP ĐÚP CHUỘT!):
      var cabDoors = ctx.refs.cabinetDoors = ctx.refs.cabinetDoors || [];
      function addHingedKitchenDoorZ(zFace, yBot, yTop, x1, x2, doorMat, hingeOnLeft, titleStr) {
        var hD = (yTop - yBot) - 0.016;
        var wX = Math.abs(x2 - x1) - 0.016;
        var cy = (yBot + yTop) * 0.5;
        var piv = new THREE.Group();
        piv.userData.partName = titleStr || 'Cánh cửa Tủ bếp dưới (Nhấp đúp chuột hoặc bấm nút 🔓 Mở Tủ trên thanh công cụ để đóng/mở xem Máy lọc nước RO bên trong!)';
        var pivX = hingeOnLeft ? (x1 + 0.008) : (x2 - 0.008);
        var leafDx = hingeOnLeft ? (wX * 0.5) : (-wX * 0.5);
        piv.position.set(pivX, cy, zFace);
        piv.add(h.createBox(wX, hD, 0.020, leafDx, 0, 0, doorMat, true));
        var hdlDx = hingeOnLeft ? (wX - 0.055) : (-wX + 0.055);
        piv.add(h.createBox(0.018, 0.16, 0.026, hdlDx, (0.65 - cy), -0.022, mats.stainless, false));
        furnT1Group.add(piv);
        cabDoors.push({
          pivot: piv,
          closedRotY: 0,
          openDeltaY: hingeOnLeft ? (Math.PI * 0.56) : (-Math.PI * 0.56),
          boxNode: piv
        });
      }

      // Cải tạo lòng thùng dưới khoang Chậu rửa (x = 0.96..1.76, y = 0.08..0.58, z = 3.53..4.06) thành KHOANG RỖNG CÓ ĐÁY & VÁCH ĐỂ LẮP MÁY LỌC NƯỚC RO DƯỚI GẦM TỦ BẾP!
      furnT1Group.add(h.createBox(0.80, 0.022, 0.54, 1.36, 0.091, 3.80, mats.oakDark, true));  // Đáy khoang dưới chậu rửa đặt Máy lọc RO
      furnT1Group.add(h.createBox(0.80, 0.50, 0.018, 1.36, 0.34, 4.06, mats.oakDark, false));   // Hậu tủ dưới chậu rửa

      // MÁY LỌC NƯỚC TINH KHIẾT RO 9 LÕI ĐẶT GỌN DƯỚI GẦM KHOANG CHẬU RỬA TỦ BẾP (x = 1.02..1.52, y = 0.10..0.52, z = 3.64..3.98 — Cực tiện lấy nước cấp & xả nước thải!):
      var roUnitG = new THREE.Group();
      roUnitG.userData.partName = 'Máy lọc nước tinh khiết RO 9 lõi không vỏ tủ lắp âm dưới gầm Tủ bếp (3 cốc lọc thô + Bình áp RO 8L + Màng RO + Vòi uống trực tiếp trên mặt chậu)';
      roUnitG.position.set(1.20, 0.102, 3.78);
      // Giá khung thép sơn trắng đỡ cụm lọc RO
      roUnitG.add(h.createBox(0.34, 0.014, 0.18, -0.04, 0.25, 0, mats.kDoorWhite, true));
      roUnitG.add(h.createBox(0.34, 0.16, 0.012, -0.04, 0.33, -0.08, mats.kDoorWhite, true));
      // 3 Cốc lọc thô 1-2-3 đứng phía dưới (Cốc số 1 trong suốt nhìn thấy lõi PP trắng, Cốc 2-3 xanh dương chuẩn Karofi/Kangaroo)
      [-0.14, -0.04, 0.06].forEach(function (cxF, fi) {
        roUnitG.add(h.createCyl(0.044, 0.038, 0.22, 16, cxF, 0.12, 0.01, fi === 0 ? mats.glass : mats.pipeSupplyBlue));
        if (fi === 0) roUnitG.add(h.createCyl(0.026, 0.026, 0.19, 12, cxF, 0.12, 0.01, mats.ceramic)); // Lõi bông PP trắng trong cốc số 1
        roUnitG.add(h.createCyl(0.048, 0.048, 0.028, 16, cxF, 0.235, 0.01, mats.kDoorWhite));
      });
      // Màng lọc RO chính & 4 lõi bù khoáng T33 nằm ngang phía trên (y = 0.29..0.38m — vừa khít dưới đáy hố chậu sâu 0.59m, dư khoảng thoáng 11 cm!)
      [0.29, 0.34, 0.38].forEach(function (hyF, hi) {
        var cart = h.createCyl(0.024, 0.024, 0.28, 14, -0.04, hyF, 0.01 + (hi % 2) * 0.03, hi === 0 ? mats.pipeSupplyBlue : mats.kDoorWhite);
        cart.rotation.z = Math.PI / 2;
        roUnitG.add(cart);
      });
      // Bình áp tích nước tinh khiết RO 8 Lít đặt gọn bên phải (x = +0.24, Ø220 × Cao 340 mm) + Bơm tăng áp RO đen êm ái
      roUnitG.add(h.createCyl(0.108, 0.105, 0.33, 20, 0.25, 0.17, 0.02, mats.kDoorWhite));
      roUnitG.add(h.createCyl(0.109, 0.109, 0.016, 20, 0.25, 0.21, 0.02, mats.pipeSupplyBlue));
      roUnitG.add(h.createCyl(0.036, 0.036, 0.12, 14, -0.15, 0.31, -0.04, mats.screenDark)); // Bơm RO 24V
      furnT1Group.add(roUnitG);

      // Vòi lấy nước uống tinh khiết RO Inox 304 cổ ngỗng thanh mảnh gắn ngay góc trái mặt bàn chậu rửa (x = 1.01, y = 0.81, z = 3.99)
      var roFaucetG = new THREE.Group();
      roFaucetG.userData.partName = 'Vòi nước uống tinh khiết trực tiếp từ Máy lọc nước RO dưới gầm tủ bếp';
      roFaucetG.position.set(1.01, 0.815, 3.985);
      roFaucetG.add(h.createCyl(0.016, 0.018, 0.016, 12, 0, 0.008, 0, mats.stainless));
      roFaucetG.add(h.createCyl(0.007, 0.008, 0.17, 10, 0, 0.095, 0, mats.stainless));
      roFaucetG.add(h.createBox(0.032, 0.007, 0.009, 0.018, 0.038, 0, mats.pipeSupplyBlue, false)); // Tay gạt mở nước uống RO
      var roArch = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.006, 8, 14, Math.PI), mats.stainless);
      roArch.rotation.y = Math.PI / 2;
      roArch.position.set(0, 0.18, -0.055);
      roFaucetG.add(roArch);
      furnT1Group.add(roFaucetG);

      addDoorFrontZ(3.515, 0.08, 0.77, 0.75, 0.96, mats.oak, null);
      addHingedKitchenDoorZ(3.515, 0.08, 0.77, 0.96, 1.36, mats.oak, true, 'Cánh trái khoang Chậu rửa & Máy lọc nước RO (Nhấp đúp hoặc bấm 🔓 Mở Tủ để đóng/mở!)');
      addHingedKitchenDoorZ(3.515, 0.08, 0.77, 1.36, 1.76, mats.oak, false, 'Cánh phải khoang Chậu rửa & Bình áp RO (Nhấp đúp hoặc bấm 🔓 Mở Tủ để đóng/mở!)');
      addDoorFrontZ(3.515, 0.55, 0.77, 1.76, 2.12, mats.oak, 1.94, 0.67, false); // Ngăn kéo dao thớt/gia vị 1 (0,36m)
      addDoorFrontZ(3.515, 0.32, 0.55, 1.76, 2.12, mats.oak, 1.94, 0.44, false); // Ngăn kéo gia vị 2
      addDoorFrontZ(3.515, 0.08, 0.32, 1.76, 2.12, mats.oak, 1.94, 0.21, false); // Ngăn kéo chai lọ 3
      addDoorFrontZ(3.515, 0.43, 0.77, 2.12, 2.80, mats.oak, 2.46, 0.63, false); // Ngăn kéo xoong nồi trên (0,68m)
      addDoorFrontZ(3.515, 0.08, 0.43, 2.12, 2.80, mats.oak, 2.46, 0.28, false); // Ngăn kéo xoong nồi dưới
      addHingedKitchenDoorZ(3.515, 0.08, 0.77, 2.80, 3.14, mats.oak, false, 'Cánh khoang Thùng gạo Tủ bếp (Nhấp đúp hoặc bấm 🔓 Mở Tủ để đóng/mở!)');

      // 2) Mặt bàn đá Marble trắng kem (cao 0,81 m, sâu 0,61 m) ĐỤC LỖ THẬT (x = 0.98..1.74, z = 3.58..3.97) CHO CHẬU RỬA LÕM SÂU!
      var counterShape = new THREE.Shape();
      counterShape.moveTo(0.14, -3.48);
      counterShape.lineTo(3.15, -3.48);
      counterShape.lineTo(3.15, -4.09);
      counterShape.lineTo(0.14, -4.09);
      counterShape.closePath();
      var sinkCutout = new THREE.Path();
      sinkCutout.moveTo(0.98, -3.58);
      sinkCutout.lineTo(1.74, -3.58);
      sinkCutout.lineTo(1.74, -3.97);
      sinkCutout.lineTo(0.98, -3.97);
      sinkCutout.closePath();
      counterShape.holes.push(sinkCutout);
      var counterMesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(counterShape, { depth: 0.04, bevelEnabled: false }),
        mats.treadCream
      );
      counterMesh.rotation.x = -Math.PI / 2;
      counterMesh.position.y = 0.77;
      h.addEdges(counterMesh, 20);
      furnT1Group.add(counterMesh);
      furnT1Group.add(h.createBox(3.01, 0.05, 0.02, 1.645, 0.835, 4.075, mats.treadCream, true)); // Gờ đá chắn nước

      // CHẬU RỬA ĐÔI INOX 304 ÂM BÀN LÕM SÂU 22 CM THẬT 100% (780 × 430 × Sâu 220 mm tại tâm x = 1.36):
      // - Gờ vành Inox xung quanh miệng chậu + vách ngăn giữa 2 hố chậu
      furnT1Group.add(h.createBox(0.80, 0.012, 0.032, 1.36, 0.812, 3.574, mats.stainless, true)); // Vành trước
      furnT1Group.add(h.createBox(0.80, 0.012, 0.055, 1.36, 0.812, 3.988, mats.stainless, true)); // Vành sau gắn vòi
      furnT1Group.add(h.createBox(0.032, 0.012, 0.44, 0.976, 0.812, 3.78, mats.stainless, true)); // Vành trái
      furnT1Group.add(h.createBox(0.032, 0.012, 0.44, 1.744, 0.812, 3.78, mats.stainless, true)); // Vành phải
      furnT1Group.add(h.createBox(0.034, 0.215, 0.37, 1.36, 0.704, 3.775, mats.stainless, true)); // Vách ngăn giữa 2 hố sâu 21,5cm

      // Hàm dựng 1 hố chậu Inox âm sâu có 4 thành đứng + đáy lõm + bầu lọc rác Inox & lỗ thoát nước đen
      function buildRecessedSinkBowl(cxBowl) {
        var bw = 0.35;
        var bd = 0.37;
        var depthH = 0.22; // Lõm sâu 22 cm từ y=0.81 xuống y=0.59 m
        var yMid = 0.81 - depthH * 0.5;
        var yBot = 0.81 - depthH;
        // 4 Thành đứng Inox mờ bên trong lòng chậu
        furnT1Group.add(h.createBox(bw, depthH, 0.012, cxBowl, yMid, 3.59, mats.sinkBowlInner, true));  // Thành trước
        furnT1Group.add(h.createBox(bw, depthH, 0.012, cxBowl, yMid, 3.96, mats.sinkBowlInner, true));  // Thành sau
        furnT1Group.add(h.createBox(0.012, depthH, bd, cxBowl - bw / 2, yMid, 3.775, mats.sinkBowlInner, true)); // Thành trái
        furnT1Group.add(h.createBox(0.012, depthH, bd, cxBowl + bw / 2, yMid, 3.775, mats.sinkBowlInner, true)); // Thành phải
        // Đáy chậu Inox + đường gân thoát nước chữ X dưới đáy chậu
        furnT1Group.add(h.createBox(bw, 0.012, bd, cxBowl, yBot, 3.775, mats.sinkBowlInner, true));
        // Bầu rốn thu nước Inox + lưới lọc rác đen ở chính giữa đáy hố sâu y = 0.598 m
        furnT1Group.add(h.createCyl(0.044, 0.038, 0.012, 16, cxBowl, yBot + 0.010, 3.78, mats.stainless));
        furnT1Group.add(h.createCyl(0.026, 0.024, 0.016, 14, cxBowl, yBot + 0.012, 3.78, mats.screenDark));
        // Khe chống tràn chữ nhật trên thành sau lòng chậu
        furnT1Group.add(h.createBox(0.048, 0.018, 0.016, cxBowl, 0.75, 3.953, mats.screenDark, false));
      }
      buildRecessedSinkBowl(1.17); // Hố chậu lớn bên trái (lõm sâu thật 22 cm)
      buildRecessedSinkBowl(1.55); // Hố chậu bên phải (lõm sâu thật 22 cm)

      // Rổ gác Inox ráo rau củ đặt trên nửa phải hố chậu phải + Bình nhấn nước rửa bát âm bàn
      furnT1Group.add(h.createBox(0.16, 0.045, 0.36, 1.63, 0.795, 3.775, mats.stainless, true));
      furnT1Group.add(h.createCyl(0.016, 0.018, 0.06, 10, 1.62, 0.84, 3.99, mats.stainless)); // Bình nước rửa bát

      // Vòi rửa bát NÓNG – LẠNH cổ ngỗng uốn cong chữ U 3D + Tay gạt pha nước nóng (đỏ) / lạnh (xanh)
      furnT1Group.add(h.createCyl(0.022, 0.025, 0.07, 12, 1.36, 0.85, 3.99, mats.stainless)); // Đế củ trộn nóng lạnh
      furnT1Group.add(h.createBox(0.065, 0.010, 0.012, 1.41, 0.86, 3.99, mats.stainless, false)); // Cần gạt pha nóng lạnh
      furnT1Group.add(h.createBox(0.012, 0.012, 0.014, 1.435, 0.862, 3.986, mats.pipeHotOrange, false)); // Vạch báo Nóng
      furnT1Group.add(h.createBox(0.012, 0.012, 0.014, 1.435, 0.862, 3.996, mats.pipeSupplyBlue, false)); // Vạch báo Lạnh
      furnT1Group.add(h.createCyl(0.012, 0.013, 0.22, 12, 1.36, 0.99, 3.99, mats.stainless)); // Thân đứng cổ ngỗng
      var faucetArch = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.012, 10, 18, Math.PI), mats.stainless);
      faucetArch.rotation.y = Math.PI / 2;
      faucetArch.position.set(1.36, 1.095, 3.905);
      furnT1Group.add(faucetArch);
      furnT1Group.add(h.createCyl(0.016, 0.013, 0.045, 12, 1.36, 1.07, 3.82, mats.stainless)); // Đầu vòi tạo bọt rút dây
      furnT1Group.add(h.createBox(0.28, 0.02, 0.36, 1.94, 0.82, 3.78, mats.oak, true)); // Thớt gỗ khu sơ chế

      // Nồi canh Inox 304 nắp kính đặt trên mâm trái Bếp từ đôi cho không gian bếp sống động như thật
      furnT1Group.add(h.createCyl(0.105, 0.098, 0.11, 16, 2.28, 0.885, 3.78, mats.stainless));
      furnT1Group.add(h.createCyl(0.106, 0.106, 0.012, 16, 2.28, 0.945, 3.78, mats.glass));
      furnT1Group.add(h.createCyl(0.016, 0.012, 0.02, 10, 2.28, 0.96, 3.78, mats.screenDark));
      furnT1Group.add(h.createBox(0.25, 0.012, 0.025, 2.28, 0.91, 3.78, mats.stainless, false)); // Quai nồi 2 bên

      // Kệ gỗ sồi treo tường trang trí + Bộ lọ gia vị sứ & Chậu cây xanh nhỏ góc Bếp - Bàn ăn (mảng tường Trục 1 / Trục B đỡ trống)
      furnT1Group.add(h.createBox(0.76, 0.028, 0.18, 2.42, 1.52, 0.23, mats.oak, true)); // Đợt kệ gỗ trang trí 1
      furnT1Group.add(h.createBox(0.56, 0.028, 0.18, 2.62, 1.82, 0.23, mats.oak, true)); // Đợt kệ gỗ trang trí 2
      [2.16, 2.30, 2.44].forEach(function (jx, ji) {
        furnT1Group.add(h.createCyl(0.036, 0.036, 0.11, 12, jx, 1.59, 0.23, mats.ceramic));
        furnT1Group.add(h.createCyl(0.038, 0.038, 0.02, 12, jx, 1.655, 0.23, (ji === 1) ? mats.artCanvas1 : mats.oakDark));
      });
      furnT1Group.add(h.createCyl(0.055, 0.042, 0.10, 12, 2.66, 1.585, 0.23, mats.pot));
      var kitchenPlant = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), mats.leaf);
      kitchenPlant.position.set(2.66, 1.68, 0.24);
      furnT1Group.add(kitchenPlant);

      // Bộ 3 Tranh Canvas nghệ thuật đóng khung gỗ sồi trên mảng tường khu Bàn ăn
      [3.12, 3.52, 3.92].forEach(function (ax, ai) {
        furnT1Group.add(h.createBox(0.32, 0.44, 0.025, ax, 1.68, 0.16, mats.oakDark, true));
        furnT1Group.add(h.createBox(0.26, 0.38, 0.030, ax, 1.68, 0.165, (ai % 2 === 0) ? mats.artCanvas1 : mats.artCanvas2, false));
      });

      // 3) Kính ốp bếp xanh ngọc (0,81 -> 1,46 m, chừa đúng ô cửa sổ mở hất x = 0.86..1.86) + Đèn LED nhôm định hình dưới đáy tủ trên (trái 1,90 m + phải 0,28 m)
      furnT1Group.add(h.createBox(0.70, 0.65, 0.015, 0.51, 1.135, 4.08, mats.backsplashGlass, false));
      furnT1Group.add(h.createBox(1.28, 0.65, 0.015, 2.50, 1.135, 4.08, mats.backsplashGlass, false));
      var kitchenStripMat = mats.warmLamp.clone();
      ctx.refs.kitchenStripMat = kitchenStripMat;
      var stripPartName = 'Thanh đèn LED nhôm định hình 4000K dưới đáy tủ bếp trên (CT-T1-02 Hạt 1 · Chiếu sáng chậu rửa, sơ chế & bàn soạn)';
      // Đoạn trái (x = 0,17 → 2,07 m): phủ góc tủ, chậu rửa đôi & khu sơ chế
      var stripFrameL = h.createBox(1.90, 0.010, 0.036, 1.12, 1.456, 3.78, mats.aluminum, false);
      var stripGlowL = h.createBox(1.88, 0.012, 0.026, 1.12, 1.448, 3.78, kitchenStripMat, false);
      stripFrameL.userData.partName = stripPartName;
      stripGlowL.userData.partName = stripPartName;
      furnT1Group.add(stripFrameL, stripGlowL);
      // Đoạn phải (x = 2,84 → 3,12 m): phủ tủ gia vị bên phải máy hút mùi
      var stripFrameR = h.createBox(0.28, 0.010, 0.036, 2.98, 1.456, 3.78, mats.aluminum, false);
      var stripGlowR = h.createBox(0.26, 0.012, 0.026, 2.98, 1.448, 3.78, kitchenStripMat, false);
      stripFrameR.userData.partName = stripPartName;
      stripGlowR.userData.partName = stripPartName;
      furnT1Group.add(stripFrameR, stripGlowR);

      // 4) Hệ Tủ bếp trên thanh thoát (y = 1,46 -> 2,20 m, sâu chỉ 0,35 m để không che mặt bàn bếp bên dưới!)
      furnT1Group.add(h.createBox(1.93, 0.74, 0.34, 1.12, 1.83, 3.92, mats.oakDark, true)); // Khối trái + giá bát
      furnT1Group.add(h.createBox(0.32, 0.74, 0.34, 2.98, 1.83, 3.92, mats.oakDark, true)); // Khối phải hút mùi
      addDoorFrontZ(3.74, 1.46, 2.20, 0.52, 0.96, mats.cabinetWhite, 0.90, 1.56, true);
      // Khoang Giá bát 2 tầng cánh kính trong mờ nhìn thấy kệ đĩa sứ bên trong (0.96..1.76)
      furnT1Group.add(h.createBox(0.76, 0.018, 0.28, 1.36, 1.82, 3.90, mats.stainless, false)); // Giá inox tầng trên
      furnT1Group.add(h.createBox(0.76, 0.018, 0.28, 1.36, 1.52, 3.90, mats.stainless, false)); // Giá inox tầng dưới
      for (var dp = 0; dp < 6; dp++) {
        furnT1Group.add(h.createCyl(0.09, 0.09, 0.014, 12, 1.08 + dp * 0.09, 1.92, 3.90, mats.ceramic)); // Hàng đĩa sứ
      }
      furnT1Group.add(h.createBox(0.78, 0.35, 0.02, 1.36, 2.01, 3.74, mats.glass, true));
      furnT1Group.add(h.createBox(0.78, 0.35, 0.02, 1.36, 1.64, 3.74, mats.glass, true));
      furnT1Group.add(h.createBox(0.24, 0.016, 0.026, 1.36, 1.50, 3.718, mats.stainless, false));
      addDoorFrontZ(3.74, 1.46, 2.20, 1.76, 2.09, mats.cabinetWhite, 1.82, 1.56, true);
      addDoorFrontZ(3.74, 1.46, 2.20, 2.82, 3.14, mats.cabinetWhite, 2.88, 1.56, true);

      // 3 Nhóm nội thất Tầng 1 theo công năng
      var t1HomeGroup = new THREE.Group();
      var t1CafeGroup = new THREE.Group();
      var t1OfficeGroup = new THREE.Group();
      furnT1Group.add(t1HomeGroup);
      furnT1Group.add(t1CafeGroup);
      furnT1Group.add(t1OfficeGroup);

      // Dịch cụm Sofa & Bàn trà sang phải x=6,32 (nằm ngoài hoàn toàn biên phải cầu thang x=5,24 -> cách thoáng 60cm, không bao giờ vướng!)
      t1HomeGroup.add(h.createBox(1.86, 0.42, 0.74, 6.32, 0.21, 3.60, mats.sofaGreen));
      t1HomeGroup.add(h.createBox(1.86, 0.38, 0.16, 6.32, 0.60, 3.89, mats.sofaGreen));
      t1HomeGroup.add(h.createBox(0.94, 0.36, 0.48, 6.32, 0.18, 2.86, mats.oak));
      var tvWallG = new THREE.Group();
      tvWallG.userData.partName = 'Smart TV 50" treo Cột C5 Phòng khách T1 (1.080×620 mm · Giá treo VESA mặt trước Cột C5 tâm x=7,18m, H=+1,22m, z=0,28m · Bỏ kệ sàn rộng lối đi · Cách HKT2 12cm · Cách ĐH-PK-T1 tới 85cm · Cân đối Sofa)';
      tvWallG.add(h.createBox(0.20, 0.20, 0.018, 7.18, 1.23, 0.229, mats.trussSteel, true));
      tvWallG.add(h.createBox(0.46, 0.055, 0.016, 7.18, 1.24, 0.244, mats.trussSteel, true));
      tvWallG.add(h.createBox(0.030, 0.34, 0.018, 7.03, 1.22, 0.254, mats.trussSteel, true));
      tvWallG.add(h.createBox(0.030, 0.34, 0.018, 7.33, 1.22, 0.254, mats.trussSteel, true));
      tvWallG.add(h.createBox(1.08, 0.62, 0.036, 7.18, 1.22, 0.281, mats.screenDark, true));
      tvWallG.add(h.createBox(1.084, 0.016, 0.040, 7.18, 0.918, 0.282, mats.trussSteel, true));
      tvWallG.add(h.createBox(0.016, 0.005, 0.005, 7.18, 0.918, 0.303, mats.pipeSoilRed, false));
      t1HomeGroup.add(tvWallG);
      buildCafeTable(t1HomeGroup, 2.68, 0, 2.05, 0.92);
      buildScooter(t1HomeGroup, 5.62, 0.015, 1.18, 0, mats.scooterRed, 'Xe máy tay ga màu Đỏ (Xếp gọn dưới gầm cầu thang Vế 2)');
      buildScooter(t1HomeGroup, 6.30, 0.015, 1.44, 0, mats.scooterBlue, 'Xe máy tay ga màu Xanh (Xếp gọn cạnh gầm cầu thang Vế 2)');

      t1CafeGroup.add(h.createBox(1.85, 1.02, 0.56, 2.15, 0.51, 2.38, mats.oakDark));
      t1CafeGroup.add(h.createBox(1.92, 0.04, 0.64, 2.15, 1.04, 2.38, mats.graniteBlack));
      t1CafeGroup.add(h.createBox(0.38, 0.42, 0.34, 1.65, 1.27, 2.38, mats.stainless));
      t1CafeGroup.add(h.createBox(0.46, 0.32, 0.28, 2.65, 1.22, 2.38, mats.ceramic));
      buildCafeTable(t1CafeGroup, 2.65, 0, 1.18, 0.88);
      buildCafeTable(t1CafeGroup, 5.85, 0, 3.35, 0.92);
      buildCafeTable(t1CafeGroup, 7.15, 0, 3.35, 0.92);
      buildCafeTable(t1CafeGroup, 7.85, 0, 1.25, 0.94);
      buildRoundTeaSet(t1CafeGroup, 9.05, 0, 1.55);

      t1OfficeGroup.add(h.createBox(1.65, 1.04, 0.56, 7.85, 0.52, 1.15, mats.cabinetWhite));
      t1OfficeGroup.add(h.createBox(1.72, 0.04, 0.62, 7.85, 1.06, 1.15, mats.oak));
      t1OfficeGroup.add(h.createBox(1.86, 0.42, 0.72, 6.32, 0.21, 3.62, mats.sofaBeige));
      t1OfficeGroup.add(h.createBox(1.86, 0.38, 0.16, 6.32, 0.60, 3.90, mats.sofaBeige));
      t1OfficeGroup.add(h.createBox(0.94, 0.38, 0.50, 6.32, 0.19, 2.86, mats.oak));
      buildWorkDesk(t1OfficeGroup, 2.85, 0, 1.55, 1.65, 0.60, Math.PI, 2);
      buildWorkDesk(t1OfficeGroup, 2.85, 0, 2.18, 1.65, 0.60, 0, 2);

      // =====================================================================
      // 2. NỘI THẤT TẦNG 2 (3 Bồn chậu hoa đất lớn nuôi cây dây leo tại 3 cột góc đã tích hợp đồng bộ cùng giàn hoa tại architecture.js)
      // =====================================================================

      var f2BalcDecor = new THREE.Group();
      f2BalcDecor.position.set(10.15, -0.035, 3.05);
      f2BalcDecor.rotation.y = Math.PI / 4;
      buildRoundTeaSet(f2BalcDecor, -0.05, 0, 0.02);
      furnT2Group.add(f2BalcDecor);

      // Máy giặt cửa ngang khu giặt chung Sảnh Giữa Tầng 2:
      // - Đặt gọn cạnh lan can lỗ thang (x = 4,71, z = 1,58 -> dịch ra khỏi tường thêm 15 cm so với vị trí cũ 4,56 m,
      //   cách tường x = 4,24 m khoảng 17 cm cho thoáng ống nước & chân thang sắt áp tường)!
      var laundryG = new THREE.Group();
      laundryG.userData.partName = 'Máy giặt cửa ngang & Vòi cấp Sảnh T2 (Dịch ra cách tường 17 cm, gọn cạnh lan can z=1,29..1,87m)';
      laundryG.position.set(4.71, 0.016, 1.58);
      laundryG.rotation.y = 0;
      laundryG.add(h.createBox(0.60, 0.85, 0.58, 0, 0.425, 0, mats.washer, true));
      // Viền cửa lồng giặt mạ Crôm + Kính đen + Tay mở cửa + Ngăn xà phòng & Núm xoay chương trình ở mặt trước (+Z = +0.295) hướng thẳng ra ngoài!
      var drumRing = h.createCyl(0.21, 0.21, 0.036, 20, 0, 0.43, 0.292, mats.stainless);
      drumRing.rotation.x = Math.PI / 2;
      laundryG.add(drumRing);
      var drum = h.createCyl(0.165, 0.165, 0.044, 18, 0, 0.43, 0.296, mats.graniteBlack);
      drum.rotation.x = Math.PI / 2;
      laundryG.add(drum);
      laundryG.add(h.createBox(0.024, 0.08, 0.026, 0.18, 0.43, 0.312, mats.stainless, false));      // Tay móc mở cửa giặt
      laundryG.add(h.createBox(0.56, 0.11, 0.016, 0, 0.77, 0.292, mats.cabinetWhite, true));        // Bảng điều khiển trên
      laundryG.add(h.createBox(0.16, 0.06, 0.022, -0.18, 0.77, 0.298, mats.ceramic, true));         // Ngăn đổ nước giặt
      var dialKnob = h.createCyl(0.024, 0.024, 0.024, 14, 0.02, 0.77, 0.302, mats.stainless);
      dialKnob.rotation.x = Math.PI / 2;
      laundryG.add(dialKnob);
      laundryG.add(h.createBox(0.14, 0.045, 0.020, 0.18, 0.77, 0.298, mats.screenDark, false));     // Màn hình LED thời gian giặt
      // Vòi nước cấp máy giặt mạ Crôm giữ sát tường trái x=4.25 (cao 0,94 m) + Dây cấp xanh & Ống xả nối gọn sau lưng máy giặt!
      laundryG.add(h.createCyl(0.024, 0.024, 0.016, 12, -0.47, 0.92, -0.14, mats.stainless));
      var wmTap = h.createCyl(0.012, 0.012, 0.09, 10, -0.42, 0.92, -0.14, mats.stainless);
      wmTap.rotation.z = Math.PI / 2;
      laundryG.add(wmTap);
      laundryG.add(h.createBox(0.045, 0.010, 0.016, -0.40, 0.95, -0.14, mats.pipeSupplyBlue, false)); // Tay gạt mở nước cấp máy giặt
      laundryG.add(h.createCyl(0.009, 0.009, 0.18, 8, -0.35, 0.82, -0.16, mats.pipeSupplyBlue));      // Dây cấp nước vào máy
      laundryG.add(h.createCyl(0.015, 0.015, 0.52, 8, -0.33, 0.34, -0.24, mats.pipeWasteGreen));      // Ống xả máy giặt cắm vào cổ thu âm sàn
      furnT2Group.add(laundryG);

      // Hàm dựng BÀN BẾP MINI KHÉP KÍN CHO PHÒNG THUÊ TẦNG 2 (Tủ dưới 1,14×0,48×0,81m + Chậu rửa đơn lõm thật 18cm + Vòi nước + Bếp ga/từ mini + Giá treo bát đĩa 2 tầng)
      // (Gốc tọa độ tại tâm lưng bàn sát tường z=0, mặt trước bếp hướng vào phòng theo trục -Z)
      function buildRentalKitchenette(parent, x, y, z, rotY, rackOnSideWallSign) {
        var kg = new THREE.Group();
        kg.userData.partName = 'Hệ Bàn bếp, Chậu rửa & Giá treo bát đĩa';
        kg.position.set(x, y, z);
        kg.rotation.y = rotY || 0;
        var w = 1.14, d = 0.48, hTop = 0.81;

        // Thùng tủ dưới cánh mở bản lề 90°: KHOÉT RỖNG KHOANG TRÁI DƯỚI CHẬU RỬA (lọt lòng 534×435×460 mm tới bầu xả) ĐỂ LẮP BẪY MỠ INOX 304 MINI 15L!
        var boxD = d - 0.02;
        kg.add(h.createBox(0.57, 0.77, boxD, 0.285, 0.385, -d / 2, mats.oakDark, true)); // Khoang phải dưới bếp từ
        // Khoang trái rỗng dưới chậu rửa (lx = -0.57 .. 0.00)
        kg.add(h.createBox(0.018, 0.77, boxD, -0.561, 0.385, -d / 2, mats.oakDark, true)); // Vách trái
        kg.add(h.createBox(0.57, 0.77, 0.016, -0.285, 0.385, -0.008, mats.oakDark, false)); // Vách hậu
        kg.add(h.createBox(0.56, 0.024, boxD, -0.285, 0.012, -d / 2, mats.kDoorWhite, true)); // Đáy nhựa PVC chống nước
        kg.add(h.createBox(0.55, 0.08, 0.020, -0.285, 0.738, -d + 0.015, mats.oak, true)); // Thanh trán trên trước chậu

        // 2 Cánh cửa bản lề mở 90° (nối vào cabDoors để bấm nút Mở Tủ / nhấp đúp xem trực tiếp Bẫy mỡ Inox 15L bên trong!)
        var leftDoorPiv = new THREE.Group();
        leftDoorPiv.userData.partName = 'Cánh khoang Chậu rửa & Bẫy mỡ Inox 15L Bếp mini T2 (Mở 90° kiểm tra & tháo rắc-co vệ sinh)';
        leftDoorPiv.position.set(-0.555, 0.41, -d + 0.01);
        leftDoorPiv.add(h.createBox(0.54, 0.68, 0.02, 0.27, 0, 0, mats.cabinetWhite, true));
        leftDoorPiv.add(h.createBox(0.016, 0.12, 0.024, 0.50, 0.07, -0.016, mats.stainless, false));
        kg.add(leftDoorPiv);
        cabDoors.push({ pivot: leftDoorPiv, closedRotY: 0, openDeltaY: Math.PI * 0.50, boxNode: leftDoorPiv });

        var rightDoorPiv = new THREE.Group();
        rightDoorPiv.userData.partName = 'Cánh khoang dưới Bếp từ mini T2 (Mở 90°)';
        rightDoorPiv.position.set(0.555, 0.41, -d + 0.01);
        rightDoorPiv.add(h.createBox(0.54, 0.68, 0.02, -0.27, 0, 0, mats.cabinetWhite, true));
        rightDoorPiv.add(h.createBox(0.016, 0.12, 0.024, -0.50, 0.07, -0.016, mats.stainless, false));
        kg.add(rightDoorPiv);
        cabDoors.push({ pivot: rightDoorPiv, closedRotY: 0, openDeltaY: -Math.PI * 0.50, boxNode: rightDoorPiv });

        // BẪY MỠ INOX 304 MINI 15L (3 ngăn lọc rác + tách mỡ + thoát sạch: 340×240×240 mm, gioăng EPDM + 4 khóa kẹp kín mùi + 2 rắc-co tháo nhanh Ø42/Ø48)
        var gtG = new THREE.Group();
        gtG.userData.partName = 'Bẫy mỡ Inox 304 mini 15L (340×240×240 mm · Gioăng EPDM + 4 khóa tai kẹp kín mùi · 2 rắc-co tháo nhanh bê ra ban công/WC rửa)';
        gtG.position.set(-0.310, 0.025, -0.240);
        gtG.add(h.createBox(0.34, 0.23, 0.24, 0, 0.115, 0, mats.stainless, true)); // Thân hộp Inox 304
        gtG.add(h.createBox(0.346, 0.008, 0.246, 0, 0.230, 0, mats.screenDark, false)); // Ron cao su EPDM đen kín mùi
        gtG.add(h.createBox(0.348, 0.014, 0.248, 0, 0.241, 0, mats.stainless, true)); // Nắp Inox kín
        gtG.add(h.createBox(0.09, 0.018, 0.018, 0, 0.256, 0, mats.steel, false)); // Tay cầm nắp
        // 4 chốt khóa tai kẹp góc ép chặt ron EPDM
        [[-0.14, -0.125], [0.14, -0.125], [-0.14, 0.125], [0.14, 0.125]].forEach(function (lc) {
          gtG.add(h.createBox(0.024, 0.044, 0.014, lc[0], 0.218, lc[1], mats.pipeHotOrange, false));
        });
        // 2 rắc-co tháo nhanh Ø42/Ø48 hai hông (trái: đầu vào cao 0,20m; phải: đầu ra cao 0,17m)
        var unionIn = h.createCyl(0.026, 0.026, 0.036, 12, -0.185, 0.195, 0, mats.pipeWasteGreen);
        unionIn.rotation.z = Math.PI / 2;
        gtG.add(unionIn);
        var unionOut = h.createCyl(0.026, 0.026, 0.036, 12, 0.185, 0.165, 0, mats.pipeWasteGreen);
        unionOut.rotation.z = Math.PI / 2;
        gtG.add(unionOut);
        kg.add(gtG);
        // Ống nối từ rốn chậu (-0.28; 0.62; -0.25) -> đầu vào trái (-0.505; 0.22; -0.24) & từ đầu ra phải (-0.115; 0.19; -0.24) -> lỗ chờ sàn (-0.10; 0.00; -0.23)
        kg.add(h.createCyl(0.020, 0.020, 0.18, 10, -0.28, 0.53, -0.25, mats.pipeWasteGreen));
        var inHoriz = h.createCyl(0.019, 0.019, 0.225, 10, -0.3925, 0.44, -0.245, mats.pipeWasteGreen);
        inHoriz.rotation.z = Math.PI / 2;
        kg.add(inHoriz);
        kg.add(h.createCyl(0.019, 0.019, 0.22, 10, -0.505, 0.33, -0.24, mats.pipeWasteGreen));
        kg.add(h.createCyl(0.022, 0.022, 0.19, 10, -0.10, 0.095, -0.23, mats.pipeWasteGreen));

        // Mặt đá Granite khoét rỗng lòng Chậu rửa đơn (lỗ x = -0.47..-0.09, z = -0.41..-0.09)
        kg.add(h.createBox(0.10, 0.032, d, -0.52, hTop - 0.016, -d / 2, mats.graniteBlack, true)); // Mép đá trái
        kg.add(h.createBox(0.66, 0.032, d, 0.24, hTop - 0.016, -d / 2, mats.graniteBlack, true));  // Mặt đá phải đặt Bếp
        kg.add(h.createBox(0.38, 0.032, 0.09, -0.28, hTop - 0.016, -0.045, mats.graniteBlack, false)); // Đá sau vòi
        kg.add(h.createBox(0.38, 0.032, 0.07, -0.28, hTop - 0.016, -0.445, mats.graniteBlack, false)); // Đá trước chậu

        // Lòng Chậu rửa đơn Inox 304 lõm sâu thật 18 cm (y = 0.62 -> 0.80 m) + rốn thoát rác + vòi rửa cổ ngỗng
        var sDepth = 0.18, sYMid = 0.80 - sDepth / 2;
        kg.add(h.createBox(0.40, 0.008, 0.024, -0.28, 0.812, -0.09, mats.stainless, false));
        kg.add(h.createBox(0.40, 0.008, 0.024, -0.28, 0.812, -0.41, mats.stainless, false));
        kg.add(h.createBox(0.008, sDepth, 0.32, -0.47, sYMid, -0.25, mats.sinkBowlInner, false));
        kg.add(h.createBox(0.008, sDepth, 0.32, -0.09, sYMid, -0.25, mats.sinkBowlInner, false));
        kg.add(h.createBox(0.38, sDepth, 0.008, -0.28, sYMid, -0.09, mats.sinkBowlInner, false));
        kg.add(h.createBox(0.38, sDepth, 0.008, -0.28, sYMid, -0.41, mats.sinkBowlInner, false));
        kg.add(h.createBox(0.38, 0.012, 0.32, -0.28, 0.62, -0.25, mats.sinkBowlInner, true)); // Đáy hố chậu lõm sâu
        kg.add(h.createCyl(0.034, 0.030, 0.012, 14, -0.28, 0.63, -0.25, mats.stainless));    // Bầu rốn xả inox
        kg.add(h.createCyl(0.020, 0.018, 0.015, 12, -0.28, 0.633, -0.25, mats.screenDark));
        // Vòi nước rửa bát cổ ngỗng Inox
        kg.add(h.createCyl(0.016, 0.018, 0.18, 10, -0.28, 0.90, -0.06, mats.stainless));
        var kArch = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.010, 8, 14, Math.PI), mats.stainless);
        kArch.rotation.y = Math.PI / 2;
        kArch.position.set(-0.28, 0.99, -0.13);
        kg.add(kArch);

        // Bên phải mặt đá (+0.22): BẾP TỪ MẶT KÍNH CERAMIC ĐEN AN TOÀN CHỐNG CHÁY NỔ 100% (Đã thay thế hoàn toàn bếp ga mini nguy hiểm!)
        var indCooktop = new THREE.Group();
        indCooktop.userData.partName = 'Bếp từ mặt kính Ceramic đen an toàn chống cháy nổ cho phòng thuê Tầng 2 (Đã thay thế hoàn toàn bếp ga!)';
        indCooktop.position.set(0.20, hTop + 0.016, -0.25);
        indCooktop.add(h.createBox(0.36, 0.028, 0.32, 0, 0, 0, mats.screenDark, true));
        var indRingOut = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.0035, 8, 24), mats.scooterRed);
        indRingOut.rotation.x = Math.PI / 2;
        indRingOut.position.set(0, 0.015, -0.015);
        indCooktop.add(indRingOut);
        var indRingIn = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0028, 8, 20), mats.scooterRed);
        indRingIn.rotation.x = Math.PI / 2;
        indRingIn.position.set(0, 0.015, -0.015);
        indCooktop.add(indRingIn);
        indCooktop.add(h.createBox(0.20, 0.004, 0.028, 0, 0.015, 0.115, mats.pipeHotOrange, false)); // Bảng điều khiển cảm ứng LED
        kg.add(indCooktop);
        // Chồng bát ăn cơm bằng sứ trắng đặt gọn cạnh bếp từ
        [0, 1, 2].forEach(function (bi) {
          kg.add(h.createCyl(0.056, 0.034, 0.036, 14, 0.48, hTop + 0.02 + bi * 0.024, -0.18, mats.ceramic));
        });

        // Hệ GIÁ TREO BÁT ĐĨA INOX 2 TẦNG CỠ LỚN GẮN TƯỜNG (Rộng 0,78 m × Cao 0,48 m × Sâu 0,25 m):
        // Đã chuẩn hóa hướng xoay để lưng giá áp khít mặt TRONG tường phòng, khay bát đĩa hướng vào trong phòng (TUYỆT ĐỐI KHÔNG THÒ RA NGOÀI TƯỜNG!)
        var rackG = new THREE.Group();
        if (rackOnSideWallSign) {
          // Ví dụ rackOnSideWallSign = -1 (tường trái x=0.14 của Phòng 1, tâm bếp x=0.76 -> lưng giá ở local x = -0.605 => world x = 0.155 sát mặt trong tường, khay quay vào +X!)
          rackG.position.set(rackOnSideWallSign * (w / 2 + 0.035), 1.46, -0.52);
          rackG.rotation.y = rackOnSideWallSign * (Math.PI / 2);
        } else {
          // Gắn áp mặt trong mảng tường đặc phía sau/bên cạnh (ví dụ mảng tường đặc mặt tiền Phòng 2, lệch sang trụ gạch đặc không che cửa sổ!)
          rackG.position.set(-0.78, 1.46, -0.02);
        }
        rackG.add(h.createBox(0.78, 0.48, 0.020, 0, 0, -0.01, mats.oak, true));             // Khung gỗ/inox bắt tường bản lớn 78×48 cm
        rackG.add(h.createBox(0.76, 0.018, 0.25, 0, -0.19, -0.135, mats.stainless, true));  // Khay inox hứng nước & tầng úp bát tô
        rackG.add(h.createBox(0.76, 0.018, 0.25, 0, 0.07, -0.135, mats.stainless, true));   // Giá inox sóng tầng trên cắm đĩa lớn
        rackG.add(h.createBox(0.76, 0.014, 0.25, 0, 0.23, -0.135, mats.stainless, false));  // Đợt nóc để lọ gia vị
        rackG.add(h.createBox(0.018, 0.46, 0.25, -0.375, 0.01, -0.135, mats.stainless, true));
        rackG.add(h.createBox(0.018, 0.46, 0.25, 0.375, 0.01, -0.135, mats.stainless, true));
        // Hàng 10 chiếc đĩa sứ lớn dựng đứng ở tầng trên + 5 chiếc bát sứ lớn ở tầng dưới
        for (var di = 0; di < 10; di++) {
          var plate = h.createCyl(0.098, 0.098, 0.013, 14, -0.27 + di * 0.060, 0.165, -0.135, mats.ceramic);
          plate.rotation.z = Math.PI / 2;
          rackG.add(plate);
        }
        [-0.24, -0.12, 0.0, 0.12, 0.24].forEach(function (bx) {
          rackG.add(h.createCyl(0.052, 0.068, 0.050, 12, bx, -0.145, -0.135, mats.ceramic));
        });
        kg.add(rackG);

        parent.add(kg);
      }

      // Hàm dựng TỦ LẠNH MINI 90L (0,48 × 0,83 × 0,48 m) đặt gọn ở góc phòng cho khách thuê
      function buildMiniFridge(parent, x, y, z, rotY) {
        var fg = new THREE.Group();
        fg.userData.partName = 'Tủ lạnh mini 90L góc phòng';
        fg.position.set(x, y, z);
        fg.rotation.y = rotY || 0;
        fg.add(h.createBox(0.47, 0.82, 0.46, 0, 0.41, 0, mats.steel, true));
        fg.add(h.createBox(0.46, 0.79, 0.028, 0, 0.415, 0.24, mats.fridgeSteel, true)); // Cánh cửa inox xước
        fg.add(h.createBox(0.16, 0.016, 0.025, -0.12, 0.74, 0.258, mats.stainless, false)); // Hộc tay nắm âm trên
        parent.add(fg);
      }

      // 3 Nhóm nội thất Tầng 2 theo công năng + NHÓM ĐẦU CHỜ CẤP – THOÁT NƯỚC BẾP PHÒNG 1 & PHÒNG 2 (LUÔN GIỮ LẠI KHI CHUYỂN SANG CHẾ ĐỘ QUÁN CÀ PHÊ / VĂN PHÒNG!)
      var t2HomeGroup = new THREE.Group();
      var t2CafeGroup = new THREE.Group();
      var t2OfficeGroup = new THREE.Group();
      var t2KitchenStubsGroup = new THREE.Group();
      t2KitchenStubsGroup.visible = false; // Mặc định chế độ Nhà cho thuê đã lắp sẵn Bàn bếp & Chậu rửa; khi chuyển sang Quán cà phê sẽ hiện rõ bộ Đầu chờ có van khóa & nút bịt!
      furnT2Group.add(t2HomeGroup, t2CafeGroup, t2OfficeGroup);
      ctx.groups.archT2Group.add(t2KitchenStubsGroup); // Gắn vào archT2Group để ở chế độ Quán cà phê dù tắt lớp ống nước vẫn thấy rõ các đầu chờ gian bếp P1 & P2!

      // Hàm dựng CỤM ĐẦU CHỜ CẤP NƯỚC PPR (CÓ VAN GÓC & NÚT BỊT REN) + ĐẦU CHỜ THOÁT NƯỚC CHẬU BẾP uPVC Ø60 (CÓ NẮP BỊT CHỐNG MÙI) CHO GIAN BẾP PHÒNG 1 & PHÒNG 2:
      function buildKitchenPlumbingStubs(parent, x, y, z, rotY, roomLabel) {
        var sg = new THREE.Group();
        sg.userData.partName = 'Cụm Đầu chờ Cấp nước PPR Ø25 (có van góc khóa) & Đầu chờ Thoát nước uPVC Ø60 xuyên sàn đi treo dưới sàn T2 đấu chung thoát Lavabo WC ' + roomLabel + ' (có nắp bịt kín mùi) — Giữ nguyên sẵn sàng ở chế độ Quán cà phê!';
        sg.position.set(x, y, z);
        sg.rotation.y = rotY || 0;

        // Bảng đế định vị kỹ thuật ốp sát chân tường đánh dấu vị trí chờ Gian bếp
        sg.add(h.createBox(0.28, 0.34, 0.012, 0.04, 0.48, 0.006, mats.ceramic, true));
        sg.add(h.createBox(0.26, 0.032, 0.015, 0.04, 0.62, 0.008, mats.pipeSupplyBlue, false));

        // 1) Đầu chờ Cấp nước sạch PPR Ø25 (cao y = 0,55 m) + Van khóa góc Inox + Nút bịt ren xanh dương nổi rõ
        var supFlange = h.createCyl(0.026, 0.028, 0.012, 14, -0.03, 0.55, 0.010, mats.stainless);
        supFlange.rotation.x = Math.PI / 2;
        sg.add(supFlange);
        var supPipe = h.createCyl(0.014, 0.014, 0.065, 12, -0.03, 0.55, 0.042, mats.pipeSupplyBlue);
        supPipe.rotation.x = Math.PI / 2;
        sg.add(supPipe);
        sg.add(h.createBox(0.016, 0.046, 0.018, -0.03, 0.582, 0.052, mats.pipeSoilRed, true)); // Tay van khóa chờ màu đỏ
        var supCap = h.createCyl(0.018, 0.018, 0.022, 12, -0.03, 0.55, 0.078, mats.pipeSupplyBlue);
        supCap.rotation.x = Math.PI / 2;
        sg.add(supCap);

        // 2) Đầu chờ Thoát nước chậu bếp uPVC Ø60 (cao y = 0,38 m) + Cút chếch 45°/90° + Nắp bịt ren chống mùi màu xanh lá
        var drnFlange = h.createCyl(0.038, 0.040, 0.014, 16, 0.09, 0.38, 0.010, mats.stainless);
        drnFlange.rotation.x = Math.PI / 2;
        sg.add(drnFlange);
        var drnStub = h.createCyl(0.030, 0.030, 0.070, 16, 0.09, 0.38, 0.045, mats.pipeWasteGreen);
        drnStub.rotation.x = Math.PI / 2;
        sg.add(drnStub);
        var drnCap = h.createCyl(0.034, 0.034, 0.022, 16, 0.09, 0.38, 0.082, mats.kDoorWhite);
        drnCap.rotation.x = Math.PI / 2;
        sg.add(drnCap);
        // Đoạn ống đứng chờ nối xuống sàn để nhìn trực quan ngay vị trí thoát bếp
        sg.add(h.createCyl(0.028, 0.028, 0.36, 14, 0.09, 0.19, 0.026, mats.pipeWasteGreen));

        parent.add(sg);
      }

      // Lắp đặt sẵn 2 Cụm Đầu chờ Cấp – Thoát nước cho Gian bếp Phòng 1 (x=0.48, z=4.165) & Gian bếp Phòng 2 (mặt tiền vát trái lx=-1.74):
      buildKitchenPlumbingStubs(t2KitchenStubsGroup, 0.48, 0.016, 4.165, Math.PI, 'Phòng 1 Tầng 2');
      var p2StubAlign = new THREE.Group();
      p2StubAlign.position.set(9.995, 0.016, 2.305);
      p2StubAlign.rotation.y = Math.PI / 4;
      buildKitchenPlumbingStubs(p2StubAlign, -1.74, 0, -0.145, 0, 'Phòng 2 Tầng 2');
      t2KitchenStubsGroup.add(p2StubAlign);

      function buildSmallRoomTable(parent, x, y, z, roomLabel) {
        var tg = new THREE.Group();
        tg.userData.partName = 'Bàn trà nhỏ ' + roomLabel + ' (Đường kính Ø0,56 × Cao 0,52 m · Kèm 2 đôn ngồi gọn)';
        tg.position.set(x, y, z);
        tg.add(h.createCyl(0.28, 0.28, 0.032, 20, 0, 0.52, 0, mats.oak));
        tg.add(h.createCyl(0.024, 0.024, 0.50, 12, 0, 0.25, 0, mats.steel));
        tg.add(h.createCyl(0.18, 0.18, 0.018, 16, 0, 0.012, 0, mats.steel));
        [-0.44, 0.44].forEach(function (dx) {
          tg.add(h.createCyl(0.15, 0.15, 0.032, 14, dx, 0.36, 0, mats.oakDark));
          tg.add(h.createCyl(0.018, 0.018, 0.35, 10, dx, 0.175, 0, mats.steel));
          tg.add(h.createCyl(0.11, 0.11, 0.014, 12, dx, 0.01, 0, mats.steel));
        });
        parent.add(tg);
      }

      // --- BỐ TRÍ CHUẨN PHÒNG 1 TẦNG 2 (Đúng yêu cầu mới nhất: Hệ Bếp ga + Chậu rửa + Giá bát lớn treo tường ĐẶT BÊN TRONG GÓC TRÁI x=0.76, còn BÀN LÀM VIỆC ĐỂ RA NGOÀI CỬA x=3.42!) ---
      buildBed(t2HomeGroup, 1.95, 0, 1.16, 1.60, 2.00, 0, mats.blanketBlue);                       // Giường sát góc cạnh vách đặc WC P1 (x=1.15..2.75)
      t2HomeGroup.add(h.createBox(0.50, 2.05, 1.16, 0.41, 1.025, 0.76, mats.cabinetWhite, true));  // Tủ áo đẩy gọn sát góc tường bên trong (x=0.16..0.66, z=0.18..1.34)
      buildMiniFridge(t2HomeGroup, 0.42, 0, 2.38, Math.PI / 2);                                    // Tủ lạnh mini góc tường trái cạnh khu bếp
      buildRentalKitchenette(t2HomeGroup, 0.76, 0, 4.15, 0, -1);                                   // BÊN TRONG GÓC (x=0.19..1.33): Bếp ga + Chậu rửa + Giá bát lớn 78cm treo thẳng lên tường góc x=0.16!
      buildWorkDesk(t2HomeGroup, 3.42, 0, 3.74, 1.04, 0.48, Math.PI, 1);                           // BÊN NGOÀI GẦN CỬA VÀO (x=2.90..3.94): Bàn làm việc nhìn thẳng ra cửa sổ phải & ban công!
      buildSmallRoomTable(t2HomeGroup, 2.10, 0, 2.95, 'Phòng 1 Tầng 2');                           // Bàn nhỏ + 2 đôn đặt gọn khoảng trống giữa phòng

      // --- BỐ TRÍ PHÒNG 2 TẦNG 2 (Đã đổi chỗ Bàn làm việc ra cửa sổ mặt ngõ 8m & chuyển Tủ lạnh mini sang bên phải cửa đôi mặt tiền!) ---
      buildBed(t2HomeGroup, 8.22, 0, 1.16, 1.60, 2.00, 0, mats.blanketSage);                       // Giường sát góc cạnh vách WC P2 (x=7.42..9.02)
      t2HomeGroup.add(h.createBox(1.12, 2.05, 0.50, 9.88, 1.025, 0.41, mats.cabinetWhite, true));  // Tủ áo đẩy sát góc tường bên trong Trục B
      buildWorkDesk(t2HomeGroup, 6.84, 0, 3.74, 0.98, 0.48, Math.PI, 1);                           // Bàn làm việc đặt ngay trước cửa sổ mặt ngõ 8m (x=6.36..7.04)
      buildSmallRoomTable(t2HomeGroup, 9.68, 0, 1.42, 'Phòng 2 Tầng 2');                           // Bàn nhỏ + 2 đôn đặt gọn khoảng trống bên phải giường, cách xa khu bếp!
      buildMiniFridge(t2HomeGroup, 11.16, 0, 0.44, -Math.PI / 4);                                  // Tủ lạnh mini 90L kê sát góc nhọn Phòng 2, quay mặt tủ hướng về phía bếp!
      // Đặt Hệ Bếp + Chậu rửa + Giá bát lớn của Phòng 2 ở BÊN TRÁI cửa gỗ đôi (lx = -1.46)
      var p2BalcAlign = new THREE.Group();
      p2BalcAlign.position.set(9.995, 0, 2.305);
      p2BalcAlign.rotation.y = Math.PI / 4;
      buildRentalKitchenette(p2BalcAlign, -1.46, 0, -0.15, 0, 0);                                   // Giá bát lớn treo áp thẳng lên mảng tường đặc 1,04m bên trái cửa sổ P2 (0% lòi tường)!
      t2HomeGroup.add(p2BalcAlign);

      t2CafeGroup.add(h.createBox(0.58, 0.42, 2.65, 0.45, 0.21, 1.75, mats.sofaGreen));
      t2CafeGroup.add(h.createBox(0.14, 0.40, 2.65, 0.23, 0.60, 1.75, mats.sofaGreen));
      buildBoothTable(t2CafeGroup, 1.22, 0, 1.12, 0.95, 0.65, Math.PI / 2);
      buildBoothTable(t2CafeGroup, 1.22, 0, 2.38, 0.95, 0.65, Math.PI / 2);
      buildRoundTeaSet(t2CafeGroup, 3.25, 0, 3.15);

      t2CafeGroup.add(h.createBox(2.40, 0.42, 0.58, 8.95, 0.21, 0.46, mats.sofaGreen));
      t2CafeGroup.add(h.createBox(2.40, 0.40, 0.14, 8.95, 0.60, 0.24, mats.sofaGreen));
      buildBoothTable(t2CafeGroup, 8.35, 0, 1.18, 0.96, 0.64, 0);
      buildBoothTable(t2CafeGroup, 9.55, 0, 1.18, 0.96, 0.64, 0);
      buildRoundTeaSet(t2CafeGroup, 7.45, 0, 3.15);

      buildWorkDesk(t2OfficeGroup, 1.50, 0, 1.55, 1.65, 0.60, Math.PI, 2);
      buildWorkDesk(t2OfficeGroup, 1.50, 0, 2.20, 1.65, 0.60, 0, 2);
      t2OfficeGroup.add(h.createBox(1.20, 1.65, 0.40, 1.50, 0.825, 0.38, mats.cabinetWhite));
      buildWorkDesk(t2OfficeGroup, 9.15, 0, 0.48, 2.80, 0.60, 0, 3);
      buildWorkDesk(t2OfficeGroup, 8.20, 0, 2.40, 1.65, 0.60, -Math.PI / 4, 2);

      ctx.refs.modes = {
        t1HomeGroup: t1HomeGroup,
        t1CafeGroup: t1CafeGroup,
        t1OfficeGroup: t1OfficeGroup,
        t2HomeGroup: t2HomeGroup,
        t2CafeGroup: t2CafeGroup,
        t2OfficeGroup: t2OfficeGroup,
        t2KitchenStubsGroup: t2KitchenStubsGroup
      };
    }
  };
})(window.House3D);
