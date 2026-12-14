/**
 * ĐIỂM KHỞI CHẠY CHÍNH (MAIN APPLICATION ENTRY):
 * Khởi tạo WebGLRenderer, cây phân cấp các nhóm mô-đun (Kết cấu, Kiến trúc, Cơ, Điện, Nội thất, Kích thước),
 * gắn bộ điều khiển camera/bảng điều khiển và chạy vòng lặp render 3D 360°.
 */
(function (ns) {
  ns.ui.initSidebarAndModal();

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
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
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
        floor1Group.add(archT1Group, landscapeT1Group, mechT1Group, hvacT1Group, slopesT1Group, elecT1Group, elecNetT1Group, sanT1Group, furnT1Group, dimsT1Group);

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
        var underTanksGroup = new THREE.Group();
        var mepGroup = new THREE.Group();
        var elecRoutesGroup = new THREE.Group();
        var cctvGroup = new THREE.Group();
        var cctvConesGroup = new THREE.Group();
        cctvGroup.add(cctvConesGroup);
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
            cctvGroup: cctvGroup,
            cctvConesGroup: cctvConesGroup,
            elecNetT1Group: elecNetT1Group,
            elecNetT2Group: elecNetT2Group,
            elecT1Group: elecT1Group,
            elecT2Group: elecT2Group,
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
            underTanksGroup: underTanksGroup,
            mepGroup: mepGroup,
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

        // Khởi tạo bộ điều khiển Camera & Bảng điều khiển
        ns.ui.initCameraControls(ctx);
        ns.ui.initPanelControls(ctx);

        if (loadingOverlay) loadingOverlay.style.display = 'none';

        var projVec = new THREE.Vector3();
        var camState = ctx.camState;
        var doors = ctx.refs.doors;
        var annotations = ctx.refs.annotations || [];
        var tagEls = ctx.refs.tagEls || [];

        function animate() {
          requestAnimationFrame(animate);

          if (camState.autoRotate && !camState.isDragging) {
            camState.desiredSpherical.theta += 0.004;
          }
          camState.target.lerp(camState.desiredTarget, 0.14);
          camState.spherical.radius += (camState.desiredSpherical.radius - camState.spherical.radius) * 0.14;
          camState.spherical.phi += (camState.desiredSpherical.phi - camState.spherical.phi) * 0.14;
          camState.spherical.theta += (camState.desiredSpherical.theta - camState.spherical.theta) * 0.14;
          ctx.applyCameraInstant();

          ctx.state.doorsOpenCurrent += (ctx.state.doorsOpenTarget - ctx.state.doorsOpenCurrent) * 0.14;
          var sp = ctx.state.doorsOpenCurrent;
          doors.frontSlideL.position.x = -0.33 - 1.18 * sp;
          doors.frontSlideR.position.x = 0.33 + 1.18 * sp;
          if (doors.frontSlideL2) doors.frontSlideL2.position.x = -0.97 - 0.54 * sp;
          if (doors.frontSlideR2) doors.frontSlideR2.position.x = 0.97 + 0.54 * sp;
          doors.sideDoorLeaf.rotation.y = (Math.PI * 0.48) * sp;
          doors.wc1SwingDoor.rotation.y = (Math.PI * 0.48) * sp;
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
          doors.wcP1SwingDoor.rotation.y = (Math.PI * 0.48) * sp;
          doors.wcP2SwingDoor.rotation.y = -(Math.PI * 0.48) * sp;
          var slideBaseZ = C.T2_SLIDE_DOOR_Z || 2.82;
          doors.leftSlideDoor.position.z = slideBaseZ - 0.82 * sp;
          doors.rightSlideDoor.position.z = slideBaseZ + 0.82 * sp;
          if (doors.kSlideRight) {
            doors.kSlideRight.position.x = 1.59 - 0.36 * sp;
          }
          if (doors.f2WoodDoorL) {
            doors.f2WoodDoorL.rotation.y = -(Math.PI * 0.46) * sp;
          }
          if (doors.f2WoodDoorR) {
            doors.f2WoodDoorR.rotation.y = (Math.PI * 0.46) * sp;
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

          renderer.render(scene, camera);
        }

        animate();
      } catch (err) {
        if (loadingTitle) loadingTitle.textContent = 'Không thể khởi tạo khung hình 3D';
        if (loadingSub) loadingSub.textContent = 'Chi tiết: ' + (err && err.message ? err.message : 'Lỗi WebGL');
      }
    }

    start3D();
  });
})(window.House3D);
