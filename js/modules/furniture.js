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

      function buildScooter(parent, x, y, z, rotY, bodyMat) {
        var g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY || 0;
        var w1 = h.createCyl(0.22, 0.22, 0.10, 12, 0, 0.22, -0.58, mats.steel);
        var w2 = h.createCyl(0.22, 0.22, 0.10, 12, 0, 0.22, 0.58, mats.steel);
        w1.rotation.z = Math.PI / 2;
        w2.rotation.z = Math.PI / 2;
        g.add(w1);
        g.add(w2);
        g.add(h.createBox(0.36, 0.34, 1.15, 0, 0.48, -0.05, bodyMat));
        g.add(h.createBox(0.34, 0.12, 0.62, 0, 0.72, -0.25, mats.graniteBlack, false));
        g.add(h.createBox(0.32, 0.62, 0.22, 0, 0.66, 0.48, bodyMat, false));
        g.add(h.createBox(0.62, 0.05, 0.06, 0, 0.98, 0.48, mats.stainless, false));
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

      // Bộ 3 Tranh Canvas nghệ thuật đóng khung gỗ sồi & Đèn thả trần ánh vàng ấm ngay trên Bàn ăn (x = 2.75, z = 2.05)
      [3.12, 3.52, 3.92].forEach(function (ax, ai) {
        furnT1Group.add(h.createBox(0.32, 0.44, 0.025, ax, 1.68, 0.16, mats.oakDark, true));
        furnT1Group.add(h.createBox(0.26, 0.38, 0.030, ax, 1.68, 0.165, (ai % 2 === 0) ? mats.artCanvas1 : mats.artCanvas2, false));
      });
      // Đèn thả bàn ăn đôi ánh vàng ấm treo từ trần Tầng 1 (3,60 m) xuống cao độ 2,18 m
      furnT1Group.add(h.createBox(0.56, 0.03, 0.08, 2.75, C.F1_H - 0.02, 2.05, mats.steel, false));
      [-0.18, 0.18].forEach(function (dxL) {
        furnT1Group.add(h.createCyl(0.004, 0.004, C.F1_H - 2.24, 6, 2.75 + dxL, (C.F1_H + 2.24) * 0.5, 2.05, mats.steel));
        furnT1Group.add(h.createCyl(0.05, 0.13, 0.14, 16, 2.75 + dxL, 2.20, 2.05, mats.oakDark));
        furnT1Group.add(h.createCyl(0.045, 0.045, 0.04, 12, 2.75 + dxL, 2.13, 2.05, mats.warmLamp));
      });

      // 3) Kính ốp bếp xanh ngọc (0,81 -> 1,46 m, chừa đúng ô cửa sổ mở hất x = 0.86..1.86) + Đèn LED thanh dưới đáy tủ trên
      furnT1Group.add(h.createBox(0.70, 0.65, 0.015, 0.51, 1.135, 4.08, mats.backsplashGlass, false));
      furnT1Group.add(h.createBox(1.28, 0.65, 0.015, 2.50, 1.135, 4.08, mats.backsplashGlass, false));
      furnT1Group.add(h.createBox(1.90, 0.015, 0.025, 1.12, 1.452, 3.78, mats.ceramic, false));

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
      t1HomeGroup.add(h.createBox(1.30, 0.42, 0.36, 7.45, 0.21, 0.38, mats.oakDark));
      t1HomeGroup.add(h.createBox(1.12, 0.64, 0.04, 7.45, 0.92, 0.26, mats.screenDark));
      buildCafeTable(t1HomeGroup, 2.68, 0, 2.05, 0.92);
      buildScooter(t1HomeGroup, 7.85, 0, 1.25, Math.PI / 2, mats.scooterRed);
      buildScooter(t1HomeGroup, 9.05, 0, 1.25, Math.PI / 2, mats.scooterBlue);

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
      // - Sau khi mở rộng bản sàn BTCT Sảnh Giữa lùi tới z = 1,04 m (thoát đầu Vế 1 đạt 2,14 m không chạm đầu!),
      //   Đẩy gọn Máy giặt sát vào góc tường & lan can mới (x = 4.56, z = 1.36 -> z = 1.07..1.65), mở rộng khoảng sân đứng thao tác phía trước tới 2,51 m!
      var laundryG = new THREE.Group();
      laundryG.userData.partName = 'Máy giặt cửa ngang & Vòi cấp Sảnh T2 (Đã lùi gọn sát bản sàn mở rộng z=1,04m, tăng gấp đôi không gian đứng thao tác phía trước!)';
      laundryG.position.set(4.56, 0.016, 1.36);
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
      // Vòi nước cấp máy giặt mạ Crôm thò rõ ra khỏi tường trái x=4.25 (cao 0,94 m) + Dây cấp xanh & Ống xả sau lưng máy giặt!
      laundryG.add(h.createCyl(0.024, 0.024, 0.016, 12, -0.37, 0.92, -0.14, mats.stainless));
      var wmTap = h.createCyl(0.012, 0.012, 0.09, 10, -0.32, 0.92, -0.14, mats.stainless);
      wmTap.rotation.z = Math.PI / 2;
      laundryG.add(wmTap);
      laundryG.add(h.createBox(0.045, 0.010, 0.016, -0.30, 0.95, -0.14, mats.pipeSupplyBlue, false)); // Tay gạt mở nước cấp máy giặt
      laundryG.add(h.createCyl(0.009, 0.009, 0.18, 8, -0.28, 0.82, -0.16, mats.pipeSupplyBlue));      // Dây cấp nước vào máy
      laundryG.add(h.createCyl(0.015, 0.015, 0.52, 8, -0.26, 0.34, -0.24, mats.pipeWasteGreen));      // Ống xả máy giặt cắm vào cổ thu âm sàn
      furnT2Group.add(laundryG);

      // Hàm dựng BÀN BẾP MINI KHÉP KÍN CHO PHÒNG THUÊ TẦNG 2 (Tủ dưới 1,14×0,48×0,81m + Chậu rửa đơn lõm thật 18cm + Vòi nước + Bếp ga/từ mini + Giá treo bát đĩa 2 tầng)
      // (Gốc tọa độ tại tâm lưng bàn sát tường z=0, mặt trước bếp hướng vào phòng theo trục -Z)
      function buildRentalKitchenette(parent, x, y, z, rotY, rackOnSideWallSign) {
        var kg = new THREE.Group();
        kg.userData.partName = 'Hệ Bàn bếp, Chậu rửa & Giá treo bát đĩa';
        kg.position.set(x, y, z);
        kg.rotation.y = rotY || 0;
        var w = 1.14, d = 0.48, hTop = 0.81;

        // Thùng tủ dưới cánh trắng + chân đế + Mặt bàn đá đen khoét lỗ thật cho Chậu rửa đơn bên trái (-0.28)
        kg.add(h.createBox(w, 0.77, d - 0.02, 0, 0.385, -d / 2, mats.oakDark, true));
        kg.add(h.createBox(0.54, 0.68, 0.02, -0.28, 0.41, -d + 0.01, mats.cabinetWhite, true)); // Cánh khoang dưới chậu rửa
        kg.add(h.createBox(0.54, 0.68, 0.02, 0.28, 0.41, -d + 0.01, mats.cabinetWhite, true));  // Cánh khoang dưới bếp
        kg.add(h.createBox(0.016, 0.12, 0.024, -0.05, 0.48, -d - 0.006, mats.stainless, false));
        kg.add(h.createBox(0.016, 0.12, 0.024, 0.05, 0.48, -d - 0.006, mats.stainless, false));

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
        sg.userData.partName = ' Cụm Đầu chờ Cấp nước PPR Ø25 (có van góc khóa) & Đầu chờ Thoát nước Ø60 (có nắp bịt kín mùi) cho Gian bếp ' + roomLabel + ' — Giữ nguyên sẵn sàng ở chế độ Quán cà phê!';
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

      // --- BỐ TRÍ CHUẨN PHÒNG 1 TẦNG 2 (Đúng yêu cầu mới nhất: Hệ Bếp ga + Chậu rửa + Giá bát lớn treo tường ĐẶT BÊN TRONG GÓC TRÁI x=0.76, còn BÀN LÀM VIỆC ĐỂ RA NGOÀI CỬA x=3.42!) ---
      buildBed(t2HomeGroup, 2.15, 0, 1.16, 1.60, 2.00, 0, mats.blanketBlue);                       // Giường sát góc cạnh vách đặc WC P1 (x=1.35..2.95)
      t2HomeGroup.add(h.createBox(0.50, 2.05, 1.16, 0.41, 1.025, 0.76, mats.cabinetWhite, true));  // Tủ áo đẩy gọn sát góc tường bên trong (x=0.16..0.66, z=0.18..1.34)
      buildMiniFridge(t2HomeGroup, 0.42, 0, 2.38, Math.PI / 2);                                    // Tủ lạnh mini góc tường trái cạnh khu bếp
      buildRentalKitchenette(t2HomeGroup, 0.76, 0, 4.15, 0, -1);                                   // BÊN TRONG GÓC (x=0.19..1.33): Bếp ga + Chậu rửa + Giá bát lớn 78cm treo thẳng lên tường góc x=0.16!
      buildWorkDesk(t2HomeGroup, 3.42, 0, 3.74, 1.04, 0.48, Math.PI, 1);                           // BÊN NGOÀI GẦN CỬA VÀO (x=2.90..3.94): Bàn làm việc nhìn thẳng ra cửa sổ phải & ban công!

      // --- BỐ TRÍ TƯƠNG TỰ ĐỐI VỚI PHÒNG 2 TẦNG 2 (Cửa đôi mặt tiền ở giữa + 2 Cửa sổ 2 bên: Giường sát góc cạnh WC P2 · Tủ đẩy góc tường trong · Trái Bàn làm việc nhìn ra ban công · Phải Bếp + Chậu rửa + Giá bát) ---
      buildBed(t2HomeGroup, 8.22, 0, 1.16, 1.60, 2.00, 0, mats.blanketSage);                       // Giường sát góc cạnh vách WC P2 (x=7.42..9.02)
      t2HomeGroup.add(h.createBox(1.12, 2.05, 0.50, 9.88, 1.025, 0.41, mats.cabinetWhite, true));  // Tủ áo đẩy sát góc tường bên trong Trục B
      buildMiniFridge(t2HomeGroup, 7.62, 0, 3.86, Math.PI);                                        // Tủ lạnh mini góc phòng gần khu bếp
      // Đặt Hệ Bếp + Chậu rửa + Giá bát lớn của Phòng 2 ở BÊN TRÁI cửa gỗ đôi (lx = -1.46, sát góc cột CB1 x=7.96 -> ống thoát chỉ đi 0,8m là thả THẲNG ĐỨNG xuống dưới!)
      // và Bàn làm việc ở BÊN PHẢI cửa gỗ đôi (lx = +1.42) nhìn thẳng ra cửa sổ phải & ban công mặt tiền!
      var p2BalcAlign = new THREE.Group();
      p2BalcAlign.position.set(9.995, 0, 2.305);
      p2BalcAlign.rotation.y = Math.PI / 4;
      buildRentalKitchenette(p2BalcAlign, -1.46, 0, -0.15, 0, 0);                                   // Giá bát lớn treo áp thẳng lên mảng tường đặc 1,04m bên trái cửa sổ P2 (0% lòi tường)!
      buildWorkDesk(p2BalcAlign, 1.42, 0, -0.52, 1.02, 0.48, Math.PI, 1);                           // Bên phải cửa đôi nhìn ra cửa sổ mặt tiền & ban công!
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
