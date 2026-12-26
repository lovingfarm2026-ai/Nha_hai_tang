/**
 * MÔ-ĐUN THIẾT BỊ VỆ SINH CHÂN THỰC TỶ LỆ 1:1 (LIFELIKE SANITARY FIXTURES):
 * - Bồn cầu sứ 1 khối TOTO/INAX kích thước chuẩn (Dài 680 × Rộng 380 × Cao bệ 400 / Két 720 mm):
 *   chân đế bo cong bầu dục, lòng bệt lõm sâu có mặt nước, vành bệ ngồi khoét oval, nắp đậy & 2 nút nhấn xả inox.
 * - Chậu rửa mặt Lavabo sứ treo tường có lòng chậu lõm sâu 14 cm, rốn thoát inox, vòi gật gù nóng lạnh & gương LED viền mảnh.
 * - Bộ sen cây tắm đứng Inox 304 hoàn chỉnh: củ sen nóng lạnh, thanh trượt đứng, bát sen mưa Ø220 có đĩa tia nước,
 *   tay sen cầm tay + dây sen mềm & kệ góc inox để xà phòng/dầu gội.
 */
window.House3D = window.House3D || {};
window.House3D.modules = window.House3D.modules || {};

(function (ns) {
  ns.modules.sanitary = {
    build: function (ctx) {
      var h = ctx.helpers;
      var mats = ctx.mats;
      var sanT1Group = ctx.groups.sanT1Group;
      var sanT2Group = ctx.groups.sanT2Group;

      // 1. Hàm dựng Bồn cầu sứ 1 khối chân thực như ngoài đời (gốc tọa độ tại tâm lưng sát tường z=0, hướng mặt bệt ra +Z)
      function buildRealisticToilet(parent, x, y, z, rotY) {
        var tg = new THREE.Group();
        tg.userData.partName = 'Bồn cầu sứ 1 khối & Vòi xịt';
        tg.position.set(x, y, z);
        tg.rotation.y = rotY || 0;

        // Chân đế sứ 1 khối uốn cong mượt bằng LatheGeometry + bầu bệt bo tròn tỷ lệ thực tế TOTO/INAX (Dài 680 × Rộng 380 × Cao 400/720 mm)
        var lathePts = [
          new THREE.Vector2(0.138, 0.00),
          new THREE.Vector2(0.148, 0.06),
          new THREE.Vector2(0.132, 0.17),
          new THREE.Vector2(0.156, 0.28),
          new THREE.Vector2(0.184, 0.385)
        ];
        var pedestalGeo = new THREE.LatheGeometry(lathePts, 26);
        var pedestal = new THREE.Mesh(pedestalGeo, mats.ceramic);
        pedestal.position.set(0, 0, 0.38);
        pedestal.scale.set(0.98, 1.0, 1.48);
        tg.add(pedestal);
        // Thân sứ liền khối phía sau + uốn cổ ngỗng xi-phông ẩn bên hông như bồn cầu 1 khối ngoài thực tế
        tg.add(h.createBox(0.35, 0.38, 0.26, 0, 0.19, 0.15, mats.ceramic, true));
        var sTrapCurve = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.036, 10, 18, Math.PI * 0.85), mats.ceramic);
        sTrapCurve.rotation.y = Math.PI / 2;
        sTrapCurve.position.set(0, 0.16, 0.22);
        tg.add(sTrapCurve);

        // Két nước sứ bo cạnh phía sau (Rộng 380 × Sâu 185 × Cao từ 380 -> 720 mm) + Nắp két + 2 nút nhấn xả Inox
        tg.add(h.createBox(0.38, 0.33, 0.185, 0, 0.545, 0.115, mats.ceramic, true));
        tg.add(h.createBox(0.39, 0.025, 0.195, 0, 0.72, 0.115, mats.ceramic, true));
        tg.add(h.createCyl(0.032, 0.032, 0.016, 16, 0, 0.736, 0.115, mats.stainless));
        tg.add(h.createCyl(0.013, 0.013, 0.022, 12, -0.012, 0.738, 0.115, mats.stainless)); // Nút xả tiểu
        tg.add(h.createCyl(0.016, 0.016, 0.022, 12, 0.014, 0.738, 0.115, mats.stainless));  // Nút xả đại

        // Lòng bệt bầu dục lõm sâu + Mặt nước xanh trong lòng bệt + Vành bệ ngồi sứ khoét lỗ Oval thật!
        var outerRim = new THREE.Mesh(new THREE.RingGeometry(0.105, 0.182, 24), mats.ceramic);
        outerRim.rotation.x = -Math.PI / 2;
        outerRim.scale.set(1.0, 1.38, 1.0);
        outerRim.position.set(0, 0.392, 0.43);
        tg.add(outerRim);

        // Thành trong lòng phễu sứ sâu xuống + Mặt nước đọng chống mùi trong bệt
        var innerFunnel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.065, 0.16, 20, 1, true),
          mats.WC_INNER || mats.stairConcrete
        );
        innerFunnel.scale.set(1.0, 1.0, 1.32);
        innerFunnel.position.set(0, 0.31, 0.42);
        tg.add(innerFunnel);

        var bowlWater = h.createCyl(0.078, 0.078, 0.01, 18, 0, 0.255, 0.42, mats.waterSurfaceMat);
        bowlWater.scale.set(1.0, 1.0, 1.25);
        tg.add(bowlWater);

        // Nắp bệ ngồi nhựa trắng êm (seat ring) + Nắp đậy mở dựng đứng 82° tựa trước két nước như thật!
        var seatRing = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.032, 10, 24), mats.kDoorWhite);
        seatRing.rotation.x = Math.PI / 2;
        seatRing.scale.set(1.0, 1.36, 0.35);
        seatRing.position.set(0, 0.404, 0.435);
        tg.add(seatRing);

        var openLid = h.createCyl(0.175, 0.175, 0.018, 22, 0, 0.58, 0.225, mats.kDoorWhite);
        openLid.rotation.x = Math.PI * 0.45;
        openLid.scale.set(1.0, 1.0, 1.30);
        tg.add(openLid);

        // Van khóa chữ T chia 2 ngả Inox 304 + Dây cấp két nước + BỘ VÒI XỊT VỆ SINH CẦM TAY INOX 304 CHÂN THỰC (Dây mềm uốn chữ U + Đế gá tường + Súng xịt có cò nhấn tay!)
        // (sprayerSide: -1 = bên tay phải người ngồi, +1 = bên tay trái nếu vách kia sát góc)
        var sSide = -1;
        var tValveX = -0.16;
        var tRosette = h.createCyl(0.022, 0.024, 0.008, 14, tValveX, 0.24, 0.005, mats.stainless);
        tRosette.rotation.x = Math.PI / 2;
        tg.add(tRosette);
        var tBody = h.createCyl(0.011, 0.011, 0.048, 12, tValveX, 0.24, 0.028, mats.stainless);
        tBody.rotation.x = Math.PI / 2;
        tg.add(tBody);
        tg.add(h.createBox(0.028, 0.010, 0.014, tValveX, 0.260, 0.044, mats.pipeSupplyBlue, true)); // Tay vặn khóa van chữ T
        // 1) Dây cấp nước mềm Inox từ nhánh trên van chữ T đi thẳng lên đáy két nước bồn cầu
        tg.add(h.createCyl(0.006, 0.006, 0.15, 8, tValveX, 0.315, 0.042, mats.stainless));

        // 2) Đế cài gá vòi xịt gắn tường ngay tầm tay cạnh bồn cầu (x = -0.245, cao y = 0.54 m)
        var bx = sSide * 0.245;
        var bHolderPlate = h.createCyl(0.020, 0.022, 0.010, 14, bx, 0.53, 0.006, mats.stainless);
        bHolderPlate.rotation.x = Math.PI / 2;
        tg.add(bHolderPlate);
        tg.add(h.createBox(0.024, 0.028, 0.036, bx, 0.53, 0.024, mats.stainless, true)); // Ngàm gá cổ vòi xịt

        // 3) Đầu súng vòi xịt vệ sinh Inox 304 (Thân cầm tròn + Đầu vòi xịt ngang có mặt lưới tia nước + Cần cò bấm xịt phía sau)
        var sprayGun = new THREE.Group();
        sprayGun.userData.partName = 'Vòi xịt vệ sinh cầm tay Inox 304 cạnh bồn cầu (Có cò bấm & dây mềm chống xoắn)';
        sprayGun.position.set(bx, 0.545, 0.040);
        sprayGun.rotation.x = 0.14;
        sprayGun.add(h.createCyl(0.011, 0.013, 0.095, 14, 0, 0.032, 0, mats.stainless)); // Tay cầm súng xịt
        var nozzleHead = h.createCyl(0.016, 0.013, 0.044, 16, 0, 0.082, 0.016, mats.stainless);
        nozzleHead.rotation.x = Math.PI * 0.44;
        sprayGun.add(nozzleHead);
        var nozzleFace = h.createCyl(0.014, 0.014, 0.005, 16, 0, 0.085, 0.038, mats.screenDark); // Mặt lỗ tia nước vòi xịt
        nozzleFace.rotation.x = Math.PI * 0.44;
        sprayGun.add(nozzleFace);
        var triggerLever = h.createBox(0.007, 0.048, 0.014, 0, 0.056, -0.016, mats.stainless, true); // Cò bấm xịt nước
        triggerLever.rotation.x = -0.24;
        sprayGun.add(triggerLever);
        tg.add(sprayGun);

        // 4) Dây vòi xịt mềm bọc Inox uốn võng chữ U tự nhiên từ đáy van chữ T (0,23m) võng xuống (0,11m) rồi vòng lên chuôi súng xịt (0,53m)
        var bidetHoseCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(tValveX, 0.228, 0.034),
          new THREE.Vector3((tValveX + bx) * 0.5, 0.115, 0.048),
          new THREE.Vector3(bx - 0.01, 0.165, 0.056),
          new THREE.Vector3(bx, 0.340, 0.048),
          new THREE.Vector3(bx, 0.530, 0.040)
        ]);
        tg.add(new THREE.Mesh(new THREE.TubeGeometry(bidetHoseCurve, 22, 0.0055, 8, false), mats.stainless));

        parent.add(tg);
      }

      // 2. Hàm dựng Chậu rửa mặt Lavabo sứ lòng lõm thật + Vòi nóng lạnh + Xi-phông chữ P + Gương soi viền LED
      //    (Gốc tọa độ lưng sát tường z=0, hướng ra người dùng +Z, cao mặt chậu chuẩn 820 mm)
      function buildRealisticLavabo(parent, x, y, z, rotY, widthM, depthM) {
        var lg = new THREE.Group();
        lg.userData.partName = 'Chậu rửa mặt Lavabo & Gương LED';
        lg.position.set(x, y, z);
        lg.rotation.y = rotY || 0;
        var w = widthM || 0.45; // Chuẩn 450 × 350/330 mm
        var d = depthM || 0.35;
        var yTop = 0.82;
        var basinH = 0.14;

        // Bàn sứ sau gắn vòi + 3 thành bao tạo lòng chậu lõm sâu 12 cm thật (nhìn thấy đáy lõm & rốn xả!)
        lg.add(h.createBox(w, basinH, 0.085, 0, yTop - basinH / 2, 0.0425, mats.ceramic, true));          // Bệ sau gắn vòi
        lg.add(h.createBox(w, basinH, 0.032, 0, yTop - basinH / 2, d - 0.016, mats.ceramic, true));       // Thành trước mỏng thanh thoát
        lg.add(h.createBox(0.032, basinH, d - 0.11, -w / 2 + 0.016, yTop - basinH / 2, 0.085 + (d - 0.11) / 2, mats.ceramic, true));
        lg.add(h.createBox(0.032, basinH, d - 0.11, w / 2 - 0.016, yTop - basinH / 2, 0.085 + (d - 0.11) / 2, mats.ceramic, true));
        lg.add(h.createBox(w - 0.05, 0.022, d - 0.10, 0, yTop - basinH + 0.011, 0.08 + (d - 0.10) / 2, mats.stairConcrete, true)); // Đáy lòng chậu lõm
        // Rốn thu nước nhấn Inox & lỗ chống tràn
        lg.add(h.createCyl(0.022, 0.020, 0.012, 14, 0, yTop - basinH + 0.024, 0.20, mats.stainless));
        lg.add(h.createBox(0.032, 0.012, 0.012, 0, yTop - 0.04, 0.088, mats.screenDark, false));
        // Ống xi-phông ngăn mùi chữ P mạ Crôm dưới đáy chậu
        lg.add(h.createCyl(0.018, 0.018, 0.15, 10, 0, yTop - basinH - 0.075, 0.20, mats.stainless));
        var pTrap = h.createCyl(0.016, 0.016, 0.20, 10, 0, yTop - basinH - 0.13, 0.10, mats.stainless);
        pTrap.rotation.x = Math.PI / 2;
        lg.add(pTrap);

        // Vòi Lavabo gật gù nóng lạnh mạ Crôm nghiêng 25° ra lòng chậu
        lg.add(h.createCyl(0.020, 0.022, 0.13, 12, 0, yTop + 0.065, 0.05, mats.stainless));
        var spout = h.createBox(0.022, 0.018, 0.11, 0, yTop + 0.11, 0.095, mats.stainless, false);
        spout.rotation.x = 0.22;
        lg.add(spout);
        lg.add(h.createBox(0.020, 0.010, 0.07, 0, yTop + 0.138, 0.06, mats.stainless, false)); // Tay gạt gật gù

        // Gương soi tráng bạc MÀU TRẮNG SÁNG BÓNG bo khung sứ trắng + Viền đèn LED ấm + Kệ kính để bàn chải dưới gương
        lg.add(h.createBox(w, 0.012, 0.11, 0, 1.04, 0.055, mats.glass, true)); // Kệ kính để cốc đánh răng
        var mirrorLedMat = mats.warmLamp.clone();
        var mirrorLedMesh = h.createBox(w + 0.024, 0.624, 0.014, 0, 1.44, 0.009, mirrorLedMat, false); // Viền LED hắt sáng sau gương
        lg.add(mirrorLedMesh);
        ctx.refs.wcMirrorLeds = ctx.refs.wcMirrorLeds || {};
        var wcKey = (parent === sanT1Group) ? 'WC-T1' : ((x < 5.0) ? 'WC-P1' : 'WC-P2');
        ctx.refs.wcMirrorLeds[wcKey] = mirrorLedMat;
        lg.add(h.createBox(w, 0.60, 0.018, 0, 1.44, 0.016, mats.ceramic, true));            // Khung viền gương màu trắng sạch sáng
        lg.add(h.createBox(w - 0.024, 0.576, 0.022, 0, 1.44, 0.019, mats.mirrorWhite || mats.ceramic, false)); // Mặt gương trắng sáng bóng (không bị đen!)

        parent.add(lg);
      }

      // 3. Hàm dựng VÒI HOA SEN CẦM TAY TREO TƯỜNG CHUẨN THỰC TẾ 1:1 (2 Bát chân Z ốp sát tường + Củ sen trộn nóng lạnh + Thanh trượt gài sen + Bát sen tròn hướng tia xuống người tắm + Dây sen Inox uốn cong mượt + Vòi giặt thấp 0,48m)
      function buildRealisticRainShower(parent, x, y, z, rotY) {
        var sg = new THREE.Group();
        sg.userData.partName = 'Bộ Vòi hoa sen cầm tay Inox 304 thực tế & Vòi giặt thấp 0,48m';
        sg.position.set(x, y, z);
        sg.rotation.y = rotY || 0;

        // a) 2 Bát chụp tròn Ø58mm ốp phẳng sát mặt tường (rotation.x = Math.PI/2) + Chân sen chữ Z nối liền khối vào củ sen (cao 0,92 m)
        [-0.075, 0.075].forEach(function (rx) {
          var wallRosette = h.createCyl(0.029, 0.031, 0.012, 18, rx, 0.92, 0.006, mats.stainless);
          wallRosette.rotation.x = Math.PI / 2;
          sg.add(wallRosette);
          var zUnion = h.createCyl(0.014, 0.016, 0.048, 14, rx, 0.92, 0.034, mats.stainless);
          zUnion.rotation.x = Math.PI / 2;
          sg.add(zUnion);
          var hexNut = h.createCyl(0.019, 0.019, 0.014, 6, rx, 0.92, 0.046, mats.stainless);
          hexNut.rotation.x = Math.PI / 2;
          sg.add(hexNut);
        });

        // Thân củ sen ngang trộn nóng lạnh + Bầu van chia nước trung tâm + Tay gạt gật gù (có chấm xanh/đỏ) + Núm rút chuyển sen + Vòi xả phụ hướng xuống
        var mixerBody = h.createCyl(0.022, 0.022, 0.19, 16, 0, 0.92, 0.062, mats.stainless);
        mixerBody.rotation.z = Math.PI / 2;
        sg.add(mixerBody);
        sg.add(h.createCyl(0.024, 0.025, 0.052, 16, 0, 0.946, 0.064, mats.stainless)); // Tháp van trộn trung tâm
        var leverWrap = new THREE.Group();
        leverWrap.position.set(0, 0.974, 0.064);
        leverWrap.rotation.x = -0.18; // Hơi chếch nhẹ tay gạt lên tự nhiên
        leverWrap.add(h.createCyl(0.022, 0.024, 0.016, 16, 0, 0, 0, mats.stainless));
        leverWrap.add(h.createBox(0.026, 0.008, 0.082, 0, 0.004, 0.038, mats.stainless, true)); // Tay gạt dẹt công thái học
        leverWrap.add(h.createBox(0.007, 0.004, 0.008, -0.006, 0.008, 0.018, mats.pipeSoilRed, false));   // Chấm báo Nóng (Trái)
        leverWrap.add(h.createBox(0.007, 0.004, 0.008, 0.006, 0.008, 0.018, mats.pipeSupplyBlue, false)); // Chấm báo Lạnh (Phải)
        sg.add(leverWrap);

        // Núm rút chuyển chế độ Sen tắm / Xả chậu + Vòi xả dưới củ sen có đầu lọc tạo bọt
        sg.add(h.createCyl(0.009, 0.007, 0.022, 12, 0.042, 0.952, 0.064, mats.stainless));
        var tubSpout = h.createBox(0.026, 0.016, 0.088, 0, 0.902, 0.098, mats.stainless, true);
        sg.add(tubSpout);
        sg.add(h.createCyl(0.013, 0.012, 0.016, 14, 0, 0.890, 0.132, mats.stainless)); // Đầu vòi tạo bọt hướng thẳng xuống sàn

        // b) ĐẾ CÀI GÁ VÒI HOA SEN NHỎ GỌN GẮN TRỰC TIẾP VÀO TƯỜNG (y = 1,56 m — ĐÃ BỎ HOÀN TOÀN CÂY TRỤ TRƯỢT CAO RƯỜM RÀ!):
        //    Đúng chuẩn thực tế gia đình Việt Nam: chỉ 1 củ đế tròn Inox Ø48 mm bắt vít vào tường có khe ngàm chữ U đỡ cổ côn tay sen nghiêng ra ngoài!
        var holderBase = h.createCyl(0.024, 0.026, 0.012, 18, 0.045, 1.56, 0.006, mats.stainless);
        holderBase.rotation.x = Math.PI / 2;
        sg.add(holderBase);
        var holderNeck = h.createCyl(0.015, 0.019, 0.034, 16, 0.045, 1.56, 0.026, mats.stainless);
        holderNeck.rotation.x = Math.PI / 2;
        sg.add(holderNeck);
        // 2 Má ngàm khe chữ U gá chặt cổ côn dây sen
        [-0.013, 0.013].forEach(function (fx) {
          var forkJaw = h.createBox(0.007, 0.028, 0.026, 0.045 + fx, 1.564, 0.048, mats.stainless, true);
          forkJaw.rotation.x = 0.24;
          sg.add(forkJaw);
        });

        // c) TAY VÒI HOA SEN CẦM TAY CHÂN THỰC TỶ LỆ 1:1 GÁ TRÊN ĐẾ TƯỜNG (Ốc côn đồng mạ Crôm nằm khít trong ngàm gá + Tay cầm bo thon LatheGeometry + Bát sen tròn dẹt Ø108 mm chúc tia nước 48° về phía người tắm!)
        var wandPivot = new THREE.Group();
        wandPivot.position.set(0.045, 1.564, 0.050);
        wandPivot.rotation.x = 0.34; // Tay cầm nghiêng tự nhiên ra phía người đứng tắm
        wandPivot.add(h.createCyl(0.012, 0.010, 0.026, 14, 0, -0.006, 0, mats.stainless)); // Ốc côn gài khít trong khe đế gá tường
        // Thân tay cầm thuôn mượt công thái học bằng LatheGeometry nối liền lên cổ bát sen
        var handleLathe = new THREE.LatheGeometry([
          new THREE.Vector2(0.011, 0.005),
          new THREE.Vector2(0.013, 0.045),
          new THREE.Vector2(0.015, 0.095),
          new THREE.Vector2(0.018, 0.132)
        ], 18);
        wandPivot.add(new THREE.Mesh(handleLathe, mats.stainless));

        // Bát hoa sen tròn mỏng thanh thoát Ø108 mm nối mượt từ đỉnh tay cầm, mặt phun hướng xuống người tắm
        var headPivot = new THREE.Group();
        headPivot.position.set(0, 0.150, 0.024);
        headPivot.rotation.x = 0.54;
        var domeBack = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.054, 0.016, 26), mats.stainless);
        domeBack.position.y = 0.006;
        headPivot.add(domeBack);
        headPivot.add(h.createCyl(0.054, 0.053, 0.008, 26, 0, -0.004, 0, mats.stainless));   // Vành inox bát sen
        headPivot.add(h.createCyl(0.049, 0.049, 0.005, 26, 0, -0.009, 0, mats.kDoorWhite));  // Đĩa mặt phun nhựa ABS trắng sáng sạch sẽ
        [0.014, 0.026, 0.038].forEach(function (rr) {
          var nozzleRing = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.0022, 8, 24), mats.exhaustCyan);
          nozzleRing.rotation.x = Math.PI / 2;
          nozzleRing.position.y = -0.011;
          headPivot.add(nozzleRing);
        });
        wandPivot.add(headPivot);
        sg.add(wandPivot);

        // d) Dây sen mềm Inox chống xoắn uốn võng tự nhiên chữ U từ đáy củ sen (0,90m) rủ xuống (0,64m) rồi cong mượt lên đúng đế gá tay sen (1,55m)
        sg.add(h.createCyl(0.010, 0.010, 0.020, 10, -0.032, 0.898, 0.062, mats.stainless));
        var hoseCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.032, 0.888, 0.062),
          new THREE.Vector3(-0.028, 0.725, 0.068),
          new THREE.Vector3(0.008, 0.635, 0.075),
          new THREE.Vector3(0.042, 0.745, 0.072),
          new THREE.Vector3(0.047, 1.150, 0.060),
          new THREE.Vector3(0.045, 1.548, 0.046)
        ]);
        var hoseMesh = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 32, 0.0068, 10, false), mats.stainless);
        sg.add(hoseMesh);

        // e) VÒI NƯỚC XẢ THẤP BÊN DƯỚI VÒI HOA SEN (CAO 0,48 M) ĐỂ RỬA CHÂN & XẢ CHẬU GIẶT GIŨ (Bát ốp phẳng sát tường chuẩn thực tế!)
        var lowFlange = h.createCyl(0.025, 0.027, 0.010, 16, 0, 0.48, 0.005, mats.stainless);
        lowFlange.rotation.x = Math.PI / 2;
        sg.add(lowFlange);
        var lowTapBody = h.createCyl(0.012, 0.013, 0.095, 14, 0, 0.48, 0.052, mats.stainless);
        lowTapBody.rotation.x = Math.PI / 2;
        sg.add(lowTapBody);
        var lowSpoutTip = h.createCyl(0.012, 0.010, 0.036, 12, 0, 0.460, 0.094, mats.stainless);
        lowSpoutTip.rotation.x = 0.25;
        sg.add(lowSpoutTip);
        sg.add(h.createCyl(0.010, 0.010, 0.024, 10, 0, 0.502, 0.064, mats.stainless));
        sg.add(h.createBox(0.016, 0.008, 0.058, 0, 0.515, 0.082, mats.pipeSupplyBlue, true));

        // f) Kệ chữ nhật Inox 304 có lan can chắn rơi để xà bông & dầu gội (bắt sát tường bên cạnh củ sen)
        sg.add(h.createBox(0.22, 0.012, 0.105, -0.19, 1.15, 0.054, mats.stainless, true));
        sg.add(h.createBox(0.22, 0.026, 0.006, -0.19, 1.168, 0.104, mats.stainless, false)); // Thanh chắn trước kệ
        sg.add(h.createCyl(0.024, 0.024, 0.12, 12, -0.23, 1.216, 0.054, mats.artCanvas1));
        sg.add(h.createCyl(0.021, 0.021, 0.10, 12, -0.15, 1.206, 0.054, mats.artCanvas2));

        parent.add(sg);
      }

      // 4. Hàm dựng Thanh Móc Treo Quần Áo / Khăn Tắm 5 Chấu Inox 304 gắn tường vùng khô (cao 1,68 m, tránh ướt khi tắm)
      function buildClothesHooks(parent, x, y, z, rotY, towelMat) {
        var hg = new THREE.Group();
        hg.userData.partName = 'Thanh móc treo quần áo Inox 304';
        hg.position.set(x, y, z);
        hg.rotation.y = rotY || 0;
        // Bản đế chữ nhật Inox 304 dài 38 cm bắt cố định vào tường (cao 1,68 m)
        hg.add(h.createBox(0.38, 0.036, 0.012, 0, 1.68, 0.006, mats.stainless, true));
        // 5 Chấu móc cong kép (móc trên treo áo + móc dưới treo quần/khăn)
        for (var i = -2; i <= 2; i++) {
          var hx = i * 0.075;
          hg.add(h.createBox(0.010, 0.012, 0.048, hx, 1.675, 0.032, mats.stainless, false));
          hg.add(h.createCyl(0.008, 0.008, 0.038, 8, hx, 1.695, 0.052, mats.stainless)); // Đầu móc hướng lên giữ áo không tuột
        }
        // Treo mẫu 1 chiếc khăn tắm / áo vải mềm rủ tự nhiên ở chấu ngoài cùng để dễ nhận diện ngay trong 3D!
        hg.add(h.createBox(0.085, 0.34, 0.026, 0.145, 1.50, 0.038, towelMat || mats.blanketBlue, true));
        parent.add(hg);
      }

      // 5. Hàm dựng HỘP LÔ CUỐN GIẤY VỆ SINH INOX 304 CÓ NẮP CHE CHỐNG BẮN NƯỚC & KỆ ĐỂ ĐIỆN THOẠI (gắn cạnh bồn cầu cao 0,64 m vừa tầm tay)
      function buildToiletPaperHolder(parent, x, y, z, rotY) {
        var pg = new THREE.Group();
        pg.userData.partName = 'Lô cuốn giấy vệ sinh Inox 304 có nắp che nước & kệ để điện thoại (Cạnh bồn cầu)';
        pg.position.set(x, y, z);
        pg.rotation.y = rotY || 0;
        var hy = 0.64; // Cao độ chuẩn công thái học 640 mm ngay tầm tay ngồi bồn cầu

        // Bản đế chữ nhật Inox 304 bắt phẳng sát mặt tường + Kệ phẳng trên đỉnh để điện thoại có gờ chống trượt
        pg.add(h.createBox(0.138, 0.082, 0.008, 0, hy, 0.004, mats.stainless, true));
        pg.add(h.createBox(0.146, 0.010, 0.104, 0, hy + 0.044, 0.054, mats.stainless, true));
        pg.add(h.createBox(0.146, 0.014, 0.006, 0, hy + 0.051, 0.103, mats.stainless, false)); // Gờ chắn trượt điện thoại

        // Nắp che chắn nước Inox uốn cong phía trước bảo vệ cuộn giấy luôn khô ráo
        var coverFlap = h.createBox(0.136, 0.048, 0.006, 0, hy + 0.022, 0.104, mats.stainless, true);
        coverFlap.rotation.x = -0.28;
        pg.add(coverFlap);

        // Tay treo & Trục cài lô giấy Inox 304
        pg.add(h.createBox(0.010, 0.014, 0.062, -0.064, hy - 0.012, 0.035, mats.stainless, false));
        var spindle = h.createCyl(0.007, 0.007, 0.124, 10, 0, hy - 0.012, 0.058, mats.stainless);
        spindle.rotation.z = Math.PI / 2;
        pg.add(spindle);

        // Cuộn giấy vệ sinh màu trắng tinh (Ø106 × Rộng 104 mm) + Lõi giấy carton + Tờ giấy trắng rủ nhẹ phía trước
        var paperRoll = h.createCyl(0.052, 0.052, 0.104, 22, 0, hy - 0.012, 0.058, mats.ceramic);
        paperRoll.rotation.z = Math.PI / 2;
        h.addEdges(paperRoll, 28);
        pg.add(paperRoll);
        var coreTube = h.createCyl(0.018, 0.018, 0.108, 14, 0, hy - 0.012, 0.058, mats.oak);
        coreTube.rotation.z = Math.PI / 2;
        pg.add(coreTube);
        pg.add(h.createBox(0.102, 0.072, 0.004, 0, hy - 0.044, 0.109, mats.ceramic, true)); // Tờ giấy rút phía trước

        parent.add(pg);
      }

      // 6. Hàm dựng GA THOÁT SÀN CHỐNG MÙI INOX 304 (120×120 mm) LUÔN HIỂN THỊ RÕ TRONG LÒNG SÀN CẢ 3 PHÒNG WC
      function buildWcFloorDrainGrate(parent, x, y, z) {
        var dg = new THREE.Group();
        dg.userData.partName = 'Ga phễu thoát sàn chống mùi Inox 304 (120×120 mm · Đấu thẳng xuống trục thoát đứng)';
        dg.position.set(x, y, z);
        dg.add(h.createBox(0.125, 0.010, 0.125, 0, 0, 0, mats.stainless, true));
        dg.add(h.createBox(0.092, 0.012, 0.092, 0, 0.001, 0, mats.screenDark, false));
        [-0.028, 0, 0.028].forEach(function (sx) {
          dg.add(h.createBox(0.010, 0.014, 0.088, sx, 0.002, 0, mats.stainless, false));
        });
        dg.add(h.createCyl(0.022, 0.022, 0.015, 14, 0, 0.002, 0, mats.stainless)); // Chén bẫy nước chống mùi trung tâm
        parent.add(dg);
      }

      // =====================================================================
      // 1. LẮP ĐẶT THIẾT BỊ WC TẦNG 1 GÓC TRỤC 1–B (Lọt lòng 1.400 × 1.160 mm)
      // =====================================================================
      buildRealisticToilet(sanT1Group, 0.60, 0.015, 0.15, 0);
      buildToiletPaperHolder(sanT1Group, 0.145, 0.015, 0.52, Math.PI / 2); // Lô cuốn giấy Inox gắn vách bên phải người ngồi bồn cầu WC T1
      buildRealisticLavabo(sanT1Group, 1.22, 0.015, 0.15, 0, 0.43);
      buildRealisticRainShower(sanT1Group, 0.15, 0.015, 0.98, Math.PI / 2);
      buildClothesHooks(sanT1Group, 1.18, 0.015, 1.29, Math.PI, mats.blanketSage);
      buildWcFloorDrainGrate(sanT1Group, 0.38, 0.020, 1.12);

      // =====================================================================
      // 2. LẮP ĐẶT THIẾT BỊ WC PHÒNG 1 TẦNG 2 (Lọt lòng 1.220 × 1.860 mm · Chia rõ khu Khô -> Ướt)
      // =====================================================================
      buildRealisticLavabo(sanT2Group, 4.12, 0.018, 1.62, -Math.PI / 2, 0.45);
      buildRealisticToilet(sanT2Group, 4.12, 0.018, 0.98, -Math.PI / 2);
      buildToiletPaperHolder(sanT2Group, 4.12, 0.018, 1.29, -Math.PI / 2); // Lô cuốn giấy Inox cạnh bồn cầu vùng khô WC Phòng 1
      buildRealisticRainShower(sanT2Group, 3.48, 0.018, 0.15, 0);
      // Móc treo quần áo Inox 5 chấu gắn trên vách trái ngoài vùng mở cánh cửa trong WC P1 (x=2.91, z=1.08)
      buildClothesHooks(sanT2Group, 2.91, 0.018, 1.08, Math.PI / 2, mats.blanketBlue);
      buildWcFloorDrainGrate(sanT2Group, 3.84, 0.023, 0.34);

      // =====================================================================
      // 3. LẮP ĐẶT THIẾT BỊ WC PHÒNG 2 TẦNG 2 (Lọt lòng 970 × 1.850 mm · Kết nối HKT2 góc trái)
      // =====================================================================
      buildRealisticLavabo(sanT2Group, 6.32, 0.018, 1.36, Math.PI / 2, 0.40, 0.28);
      buildRealisticToilet(sanT2Group, 6.32, 0.018, 0.84, Math.PI / 2);
      buildToiletPaperHolder(sanT2Group, 6.32, 0.018, 1.14, Math.PI / 2);  // Lô cuốn giấy Inox cạnh bồn cầu vùng khô WC Phòng 2
      buildRealisticRainShower(sanT2Group, 6.84, 0.018, 0.15, 0);
      // Móc treo quần áo Inox 5 chấu gắn trên vách phải ngoài vùng mở cánh cửa trong WC P2 (x=7.28, z=1.06)
      buildClothesHooks(sanT2Group, 7.28, 0.018, 1.06, -Math.PI / 2, mats.blanketSage);
      buildWcFloorDrainGrate(sanT2Group, 6.58, 0.023, 0.36);
    }
  };
})(window.House3D);
