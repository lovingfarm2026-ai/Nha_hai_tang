/**
 * ĐIỂM KHỞI CHẠY CHÍNH (MAIN APPLICATION ENTRY):
 * Khởi tạo WebGLRenderer, cây phân cấp các nhóm mô-đun (Kết cấu, Kiến trúc, Cơ, Điện, Nội thất, Kích thước),
 * gắn bộ điều khiển camera/bảng điều khiển và chạy vòng lặp render 3D 360°.
 */
(function (ns) {
  ns.ui.initSidebarAndModal();
  if (ns.ui.initEmbedded2DHub) ns.ui.initEmbedded2DHub();

  window.addEventListener('load', function () {
    var loadingOverlay = document.getElementById('loading-overlay');
    var loadingTitle = document.getElementById('loading-title');
    var loadingSub = document.getElementById('loading-sub');
    var retryCount = 0;

    function isObjectVisible(obj) {
      var cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    }

    function start3D() {
      try {
        if (typeof THREE === 'undefined') {
          retryCount++;
          if (retryCount > 35) {
            if (loadingTitle) loadingTitle.textContent = 'Không thể tải thư viện đồ họa 3D';
            if (loadingSub) loadingSub.textContent = 'Vui lòng kiểm tra kết nối mạng và tải lại trang.';
            return;
          }
          setTimeout(start3D, 250);
          return;
        }

        var container = document.getElementById('canvas-container');
        var labelsLayer = document.getElementById('labels-layer');
        if (!container || !labelsLayer) return;

        var C = ns.CONSTS;
        var scene = new THREE.Scene();
        scene.background = new THREE.Color(0xeef3f9);

        var width = container.clientWidth || window.innerWidth;
        var height = container.clientHeight || window.innerHeight;
        var camera = new THREE.PerspectiveCamera(42, width / height, 0.05, 160);

        var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
        renderer.setSize(width, height);
        var isSmallMobile = Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallMobile ? 1.25 : 1.5));
        renderer.shadowMap.enabled = false;
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.02;
        container.appendChild(renderer.domElement);

        var coreHelpers = ns.createMaterialsAndHelpers();

        // =====================================================================
        // CÂY PHÂN CẤP CÁC NHÓM MÔ-ĐUN 3D
        // =====================================================================
        var rootGroup = new THREE.Group();
        scene.add(rootGroup);

        var archSiteGroup = new THREE.Group();
        var floor1Group = new THREE.Group();
        var floor2Group = new THREE.Group();
        floor2Group.position.y = C.F1_H;
        var roofGroup = new THREE.Group();
        roofGroup.position.y = C.F1_H + C.F2_H;

        // Các nhóm chuyên ngành thuộc Tầng 1
        var archT1Group = new THREE.Group();
        var landscapeT1Group = new THREE.Group();
        var ceilT1GridGroup = new THREE.Group();
        var ceilT1TilesGroup = new THREE.Group();
        var mechT1Group = new THREE.Group();
        var hvacT1Group = new THREE.Group();
        var exhaustT1Group = new THREE.Group();
        hvacT1Group.add(exhaustT1Group);
        var slopesT1Group = new THREE.Group();
        var elecT1Group = new THREE.Group();
        var elecNetT1Group = new THREE.Group();
        var sanT1Group = new THREE.Group();
        var furnT1Group = new THREE.Group();
        var kitchenAppGroup = new THREE.Group();
        furnT1Group.add(kitchenAppGroup);
        var dimsT1Group = new THREE.Group();
        floor1Group.add(
          archT1Group, landscapeT1Group, ceilT1GridGroup, ceilT1TilesGroup,
          mechT1Group, hvacT1Group, slopesT1Group, elecT1Group, elecNetT1Group,
          sanT1Group, furnT1Group, dimsT1Group
        );

        // Các nhóm chuyên ngành thuộc Tầng 2 (bao gồm Trần thả thạch cao 600×600 & Khung giằng trần)
        var archT2Group = new THREE.Group();
        var landscapeT2Group = new THREE.Group();
        var wc2SlabsGroup = new THREE.Group();
        var wc2TankGroup = new THREE.Group();
        // Gắn Téc nước Inox 1500L & Bơm tăng áp vào archT2Group để luôn hiển thị rõ trên nóc WC P1 kể cả khi bật Trần giả T2 và tắt lớp ống nước!
        archT2Group.add(wc2SlabsGroup, wc2TankGroup);

        var ceilGridGroup = new THREE.Group();
        var ceilTilesGroup = new THREE.Group();

        var mechT2Group = new THREE.Group();
        var hvacT2Group = new THREE.Group();
        var exhaustT2Group = new THREE.Group();
        hvacT2Group.add(exhaustT2Group);

        var slopesT2Group = new THREE.Group();
        var elecT2Group = new THREE.Group();
        var elecRoofLightningGroup = new THREE.Group();
        elecT2Group.add(elecRoofLightningGroup);
        var elecNetT2Group = new THREE.Group();
        var sanT2Group = new THREE.Group();
        var furnT2Group = new THREE.Group();
        var dimsT2Group = new THREE.Group();
        var dimsT2HomeGroup = new THREE.Group();
        dimsT2Group.add(dimsT2HomeGroup);
        floor2Group.add(
          archT2Group, landscapeT2Group, ceilGridGroup, ceilTilesGroup,
          mechT2Group, hvacT2Group, slopesT2Group, elecT2Group, elecNetT2Group,
          sanT2Group, furnT2Group, dimsT2Group
        );

        // Hệ Khung sắt thép đỡ mái tôn (Vì kèo 50×100, Xà gồ 40×80, Giằng bão chữ X) & Tấm lợp mái tôn sóng PU
        var roofSystemGroup = new THREE.Group();
        roofSystemGroup.position.y = C.F1_H;
        var roofFrameGroup = new THREE.Group();
        var roofSheetGroup = new THREE.Group();
        roofSystemGroup.add(roofFrameGroup, roofSheetGroup);

        // Các nhóm xuyên tầng (Kết cấu tách rõ T1 & T2 để xem T1 chỉ hiện cột T1 không bị dầm T2 che, 2 Bể ngầm tách độc lập, Cơ, Điện, Hệ trục)
        var structExistGroup = new THREE.Group();
        var structAddedGroup = new THREE.Group();
        var structAddedT1Group = new THREE.Group();
        var structAddedT2Group = new THREE.Group();
        structAddedGroup.add(structAddedT1Group, structAddedT2Group);
        var structBeamsT2Group = new THREE.Group();
        var beamsCeilDimsGroup = new THREE.Group();
        var underTanksGroup = new THREE.Group();
        var mepGroup = new THREE.Group();
        var mepT1Group = new THREE.Group();
        var mepT2Group = new THREE.Group();
        var mepUnderSlabT2Group = new THREE.Group();
        mepGroup.add(mepT1Group, mepT2Group, mepUnderSlabT2Group);
        var elecRoutesGroup = new THREE.Group();
        var elecRoutesT1Group = new THREE.Group();
        var elecRoutesT2Group = new THREE.Group();
        elecRoutesGroup.add(elecRoutesT1Group, elecRoutesT2Group);
        var cctvGroup = new THREE.Group();
        var cctvT1Group = new THREE.Group();
        var cctvConesT1Group = new THREE.Group();
        cctvT1Group.add(cctvConesT1Group);
        var cctvT2Group = new THREE.Group();
        var cctvConesT2Group = new THREE.Group();
        cctvT2Group.add(cctvConesT2Group);
        cctvGroup.add(cctvT1Group, cctvT2Group);
        var structMepLabelsGroup = new THREE.Group();
        var axesGroup = new THREE.Group();

        rootGroup.add(
          archSiteGroup,
          floor1Group,
          floor2Group,
          roofGroup,
          roofSystemGroup,
          structExistGroup,
          structAddedGroup,
          structBeamsT2Group,
          beamsCeilDimsGroup,
          underTanksGroup,
          mepGroup,
          elecRoutesGroup,
          cctvGroup,
          structMepLabelsGroup,
          axesGroup
        );

        var ctx = {
          scene: scene,
          camera: camera,
          renderer: renderer,
          container: container,
          labelsLayer: labelsLayer,
          mats: coreHelpers.mats,
          helpers: coreHelpers,
          groups: {
            rootGroup: rootGroup,
            archSiteGroup: archSiteGroup,
            floor1Group: floor1Group,
            floor2Group: floor2Group,
            roofGroup: roofGroup,
            roofSystemGroup: roofSystemGroup,
            roofFrameGroup: roofFrameGroup,
            roofSheetGroup: roofSheetGroup,
            ceilT1GridGroup: ceilT1GridGroup,
            ceilT1TilesGroup: ceilT1TilesGroup,
            ceilGridGroup: ceilGridGroup,
            ceilTilesGroup: ceilTilesGroup,
            archT1Group: archT1Group,
            landscapeT1Group: landscapeT1Group,
            archT2Group: archT2Group,
            landscapeT2Group: landscapeT2Group,
            wc2SlabsGroup: wc2SlabsGroup,
            mechT1Group: mechT1Group,
            mechT2Group: mechT2Group,
            hvacT1Group: hvacT1Group,
            hvacT2Group: hvacT2Group,
            exhaustT1Group: exhaustT1Group,
            exhaustT2Group: exhaustT2Group,
            wc2TankGroup: wc2TankGroup,
            slopesT1Group: slopesT1Group,
            slopesT2Group: slopesT2Group,
            elecRoutesGroup: elecRoutesGroup,
            elecRoutesT1Group: elecRoutesT1Group,
            elecRoutesT2Group: elecRoutesT2Group,
            cctvGroup: cctvGroup,
            cctvT1Group: cctvT1Group,
            cctvT2Group: cctvT2Group,
            cctvConesT1Group: cctvConesT1Group,
            cctvConesT2Group: cctvConesT2Group,
            elecNetT1Group: elecNetT1Group,
            elecNetT2Group: elecNetT2Group,
            elecT1Group: elecT1Group,
            elecT2Group: elecT2Group,
            elecRoofLightningGroup: elecRoofLightningGroup,
            sanT1Group: sanT1Group,
            sanT2Group: sanT2Group,
            furnT1Group: furnT1Group,
            kitchenAppGroup: kitchenAppGroup,
            furnT2Group: furnT2Group,
            dimsT1Group: dimsT1Group,
            dimsT2Group: dimsT2Group,
            dimsT2HomeGroup: dimsT2HomeGroup,
            structExistGroup: structExistGroup,
            structAddedGroup: structAddedGroup,
            structAddedT1Group: structAddedT1Group,
            structAddedT2Group: structAddedT2Group,
            structBeamsT2Group: structBeamsT2Group,
            beamsCeilDimsGroup: beamsCeilDimsGroup,
            underTanksGroup: underTanksGroup,
            mepGroup: mepGroup,
            mepT1Group: mepT1Group,
            mepT2Group: mepT2Group,
            mepUnderSlabT2Group: mepUnderSlabT2Group,
            structMepLabelsGroup: structMepLabelsGroup,
            axesGroup: axesGroup
          },
          refs: {
            cabinetDoors: []
          },
          state: {
            currentAppMode: 'home',
            doorsOpenTarget: 1,
            doorsOpenCurrent: 1,
            wcDoorsTarget: 1,
            wcDoorsCurrent: 1,
            mainDoorsTarget: 1,
            mainDoorsCurrent: 1,
            windowsTarget: 1,
            windowsCurrent: 1,
            cabinetOpenTarget: 1,
            cabinetOpenCurrent: 1,
            pvcCurtainTarget: 1,
            pvcCurtainCurrent: 1,
            shutterCloseTarget: null,
            shutterCloseCurrent: 0.24,
            showLabels: false
          }
        };

        // Lắp ghép lần lượt từng mô-đun chuyên ngành
        ns.modules.structure.build(ctx);
        ns.modules.architecture.build(ctx);
        ns.modules.roofCeiling.build(ctx);
        ns.modules.mechanical.build(ctx);
        ns.modules.electrical.build(ctx);
        ns.modules.sanitary.build(ctx);
        ns.modules.furniture.build(ctx);
        ns.modules.dimensions.build(ctx);

        // Khởi tạo bộ điều khiển Camera, Chế độ Buổi tối & Bảng điều khiển
        ns.ui.initCameraControls(ctx);
        if (ns.ui.initNightSwitchMode) ns.ui.initNightSwitchMode(ctx);
        ns.ui.initPanelControls(ctx);

        if (loadingOverlay) loadingOverlay.style.display = 'none';

        var projVec = new THREE.Vector3();
        var camState = ctx.camState;
        var doors = ctx.refs.doors;
        var annotations = ctx.refs.annotations || [];
        var tagEls = ctx.refs.tagEls || [];

        var rafId = null;
        var isPaused3D = !!ns._wantPaused3D;

        function animate() {
          if (isPaused3D || document.visibilityState === 'hidden') {
            rafId = null;
            return;
          }
          rafId = requestAnimationFrame(animate);

          if (camState.autoRotate && !camState.isDragging) {
            camState.desiredSpherical.theta += 0.004;
          }
          camState.target.lerp(camState.desiredTarget, 0.14);
          camState.spherical.radius += (camState.desiredSpherical.radius - camState.spherical.radius) * 0.14;
          camState.spherical.phi += (camState.desiredSpherical.phi - camState.spherical.phi) * 0.14;
          camState.spherical.theta += (camState.desiredSpherical.theta - camState.spherical.theta) * 0.14;
          ctx.applyCameraInstant();

          ctx.state.wcDoorsCurrent += (ctx.state.wcDoorsTarget - ctx.state.wcDoorsCurrent) * 0.14;
          ctx.state.mainDoorsCurrent += (ctx.state.mainDoorsTarget - ctx.state.mainDoorsCurrent) * 0.14;
          ctx.state.windowsCurrent += (ctx.state.windowsTarget - ctx.state.windowsCurrent) * 0.14;
          var spWc = ctx.state.wcDoorsCurrent;
          var spMain = ctx.state.mainDoorsCurrent;
          var spWin = ctx.state.windowsCurrent;
          ctx.state.doorsOpenCurrent = (spWc + spMain + spWin) / 3;

          doors.frontSlideL.position.x = -0.46 - 0.88 * spMain;
          doors.frontSlideR.position.x = 0.46 + 0.88 * spMain;
          doors.sideDoorLeaf.rotation.y = (Math.PI * 0.48) * spMain;
          doors.wc1SwingDoor.rotation.y = (Math.PI * 0.48) * spWc;
          ctx.state.cabinetOpenCurrent += (ctx.state.cabinetOpenTarget - ctx.state.cabinetOpenCurrent) * 0.16;
          var cpOpen = ctx.state.cabinetOpenCurrent;
          var cabList = ctx.refs.cabinetDoors || [];
          for (var cdi = 0; cdi < cabList.length; cdi++) {
            var cd = cabList[cdi];
            cd.pivot.rotation.y = cd.closedRotY + cd.openDeltaY * cpOpen;
          }
          if (ctx.refs.updatePvcPartition) {
            var diffPvc = ctx.state.pvcCurtainTarget - ctx.state.pvcCurtainCurrent;
            if (Math.abs(diffPvc) > 0.001) {
              ctx.state.pvcCurtainCurrent += diffPvc * 0.14;
              ctx.refs.updatePvcPartition(ctx.state.pvcCurtainCurrent);
            }
          }
          // Cả 2 cửa Nhà vệ sinh Tầng 2 (WC P1 & WC P2) đều mở gọn VÀO TRONG áp sát vách trống (0% va chạm Lavabo/Bệt, tiết kiệm 100% không gian phòng ngoài!)
          doors.wcP1SwingDoor.rotation.y = (Math.PI * 0.48) * spWc;
          doors.wcP2SwingDoor.rotation.y = -(Math.PI * 0.48) * spWc;
          // Cửa đi Phòng 1 & Phòng 2 T2: bản lề đặt mặt ngoài Sảnh phía Ban công, xoay mở ra ngoài về phía Ban công
          doors.leftSlideDoor.rotation.y = -(Math.PI * 0.56) * spMain;
          doors.rightSlideDoor.rotation.y = (Math.PI * 0.56) * spMain;
          if (doors.kSlideRight) {
            doors.kSlideRight.position.x = 1.59 - 0.36 * spWin;
          }
          if (doors.winLivingSlideR) {
            doors.winLivingSlideR.position.x = 6.118 - 0.76 * spWin;
          }
          if (doors.f2WoodDoorL) {
            doors.f2WoodDoorL.rotation.y = -(Math.PI * 0.46) * spMain;
          }
          if (doors.f2WoodDoorR) {
            doors.f2WoodDoorR.rotation.y = (Math.PI * 0.46) * spMain;
          }
          var bSwing = doors.balconySwingDoors || [];
          for (var bsi = 0; bsi < bSwing.length; bsi++) {
            bSwing[bsi].pivot.rotation.y = bSwing[bsi].openRotY * spMain;
          }
          var mHoriz = doors.horizMainSlideDoors || [];
          for (var mhi = 0; mhi < mHoriz.length; mhi++) {
            mHoriz[mhi].sash.position.x = mHoriz[mhi].closedX + mHoriz[mhi].deltaX * spMain;
          }
          var wSwing = doors.swingWindows || [];
          for (var wsi = 0; wsi < wSwing.length; wsi++) {
            wSwing[wsi].pivot.rotation.y = wSwing[wsi].openRotY * spWin;
          }
          var wAwning = doors.awningWindows || [];
          for (var wai = 0; wai < wAwning.length; wai++) {
            wAwning[wai].pivot.rotation.x = wAwning[wai].openRotX * spWin;
          }
          var wHoriz = doors.horizSlideWindows || [];
          for (var whi = 0; whi < wHoriz.length; whi++) {
            wHoriz[whi].sash.position.x = wHoriz[whi].closedX + wHoriz[whi].deltaX * spWin;
          }
          var wVert = doors.vertSlideWindows || [];
          for (var wvi = 0; wvi < wVert.length; wvi++) {
            wVert[wvi].sash.position.y = wVert[wvi].closedY + wVert[wvi].deltaY * spWin;
          }

          if (typeof ctx.state.shutterCloseTarget === 'number' && ctx.refs.shutterMesh && ctx.refs.shutterMesh.userData.setCloseRatio) {
            var diffS = ctx.state.shutterCloseTarget - ctx.state.shutterCloseCurrent;
            if (Math.abs(diffS) > 0.002) {
              ctx.state.shutterCloseCurrent += diffS * 0.12;
              ctx.refs.shutterMesh.userData.setCloseRatio(ctx.state.shutterCloseCurrent);
              if (ctx.refs.syncShutterSliderUI) ctx.refs.syncShutterSliderUI(ctx.state.shutterCloseCurrent);
            } else {
              ctx.state.shutterCloseCurrent = ctx.state.shutterCloseTarget;
              ctx.refs.shutterMesh.userData.setCloseRatio(ctx.state.shutterCloseCurrent);
              if (ctx.refs.syncShutterSliderUI) ctx.refs.syncShutterSliderUI(ctx.state.shutterCloseCurrent);
              ctx.state.shutterCloseTarget = null;
            }
          }

          if (ctx.state.showLabels) {
            var cw = container.clientWidth || window.innerWidth;
            var ch = container.clientHeight || window.innerHeight;
            for (var i = 0; i < annotations.length; i++) {
              var a = annotations[i];
              var el = tagEls[i];
              if (!isObjectVisible(a.group)) {
                el.style.opacity = '0';
                continue;
              }
              projVec.copy(a.local).applyMatrix4(a.group.matrixWorld).project(camera);
              if (projVec.z > 1) {
                el.style.opacity = '0';
              } else {
                el.style.opacity = '1';
                el.style.left = ((projVec.x * 0.5 + 0.5) * cw).toFixed(1) + 'px';
                el.style.top = ((-projVec.y * 0.5 + 0.5) * ch).toFixed(1) + 'px';
              }
            }
          }

          if (ctx.refs.updateNightSwitchFrame) {
            ctx.refs.updateNightSwitchFrame();
          }

          renderer.render(scene, camera);
        }

        function startLoop() {
          if (!isPaused3D && document.visibilityState !== 'hidden' && rafId === null) {
            animate();
          }
        }

        ns.set3DPaused = function (paused) {
          ns._wantPaused3D = !!paused;
          isPaused3D = !!paused;
          if (isPaused3D) {
            if (rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          } else {
            startLoop();
          }
        };

        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'hidden') {
            if (rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
          } else {
            startLoop();
          }
        });

        startLoop();
      } catch (err) {
        if (loadingTitle) loadingTitle.textContent = 'Không thể khởi tạo khung hình 3D';
        if (loadingSub) loadingSub.textContent = 'Chi tiết: ' + (err && err.message ? err.message : 'Lỗi WebGL');
      }
    }

    start3D();
  });
})(window.House3D);
