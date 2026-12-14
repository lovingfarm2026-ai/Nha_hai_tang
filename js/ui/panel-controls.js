/**
 * BỘ ĐIỀU KHIỂN GIAO DIỆN BẢNG ĐK, MODAL BẢNG KT & ĐỒNG BỘ HIỂN THỊ 5 MÔ-ĐUN.
 */
window.House3D = window.House3D || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  ns.ui.initSidebarAndModal = function () {
    var sidebar = document.getElementById('sidebar-3d');
    var btnToggle = document.getElementById('btn-toggle-sidebar');
    var iconToggle = document.getElementById('sidebar-toggle-icon');
    var textToggle = document.getElementById('sidebar-toggle-text');
    var btnCloseTop = document.getElementById('sidebar-close-btn');
    var btnCloseBottom = document.getElementById('sidebar-bottom-close');
    var specsModal = document.getElementById('specs-modal');
    var btnOpenSpecs = document.getElementById('quick-specs');
    var btnCloseSpecs = document.getElementById('btn-close-specs');

    // Chế độ Thu gọn / Ẩn toàn bộ các thẻ tab trên điện thoại (Tự động thu gọn mặc định khi màn hình < 768px để không che mô hình 3D!)
    var topBar = document.getElementById('top-bar');
    var topbarTabsWrap = document.getElementById('topbar-tabs-wrap');
    var btnToggleTabs = document.getElementById('btn-toggle-topbar-tabs');
    var btnHideAllHud = document.getElementById('btn-hide-all-hud');
    var btnRestoreHud = document.getElementById('btn-restore-hud');
    var legendPill = document.getElementById('legend-pill');

    function setTopbarTabsCollapsed(collapsed) {
      if (!topbarTabsWrap || !btnToggleTabs) return;
      topbarTabsWrap.style.display = collapsed ? 'none' : 'flex';
      btnToggleTabs.innerHTML = collapsed ? '<span>🎛️ Hiện thẻ</span>' : '<span>🔼 Thu thẻ</span>';
      btnToggleTabs.classList.toggle('btn-active', !collapsed);
    }
    if (btnToggleTabs) {
      btnToggleTabs.addEventListener('click', function () {
        setTopbarTabsCollapsed(topbarTabsWrap && topbarTabsWrap.style.display !== 'none');
      });
    }
    if (btnHideAllHud && btnRestoreHud) {
      btnHideAllHud.addEventListener('click', function () {
        if (topBar) topBar.style.display = 'none';
        if (legendPill) legendPill.style.display = 'none';
        if (sidebar) sidebar.classList.add('collapsed');
        btnRestoreHud.style.display = 'block';
      });
      btnRestoreHud.addEventListener('click', function () {
        if (topBar) topBar.style.display = 'flex';
        if (legendPill) legendPill.style.display = 'flex';
        btnRestoreHud.style.display = 'none';
      });
    }
    if (window.innerWidth < 768) {
      setTopbarTabsCollapsed(true);
    }

    // Modal Chế độ Xuất Trang Web Google Trực Tuyến (Chỉ xem — Không tải file)
    var webPublishModal = document.getElementById('webpublish-modal');
    var btnOpenWebPublish = document.getElementById('quick-webpublish');
    var btnCloseWebPublish = document.getElementById('btn-close-webpublish');
    if (btnOpenWebPublish && webPublishModal) {
      btnOpenWebPublish.addEventListener('click', function () { webPublishModal.style.display = 'flex'; });
    }
    if (btnCloseWebPublish && webPublishModal) {
      btnCloseWebPublish.addEventListener('click', function () { webPublishModal.style.display = 'none'; });
    }
    if (webPublishModal) {
      webPublishModal.addEventListener('click', function (e) {
        if (e.target === webPublishModal) webPublishModal.style.display = 'none';
      });
    }
    function bindCopyBtn(btnId, srcId) {
      var b = document.getElementById(btnId);
      var s = document.getElementById(srcId);
      if (b && s) {
        b.addEventListener('click', function () {
          var txt = s.textContent || '';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt);
          }
          var old = b.textContent;
          b.textContent = '✅ Đã chép!';
          setTimeout(function () { b.textContent = old; }, 1600);
        });
      }
    }
    bindCopyBtn('btn-copy-firebase', 'cmd-firebase-deploy');
    bindCopyBtn('btn-copy-gsites', 'code-google-sites');

    function setSidebarCollapsed(collapsed) {
      if (!sidebar) return;
      if (collapsed) {
        sidebar.classList.add('collapsed');
        if (iconToggle) iconToggle.textContent = '☰';
        if (textToggle) textToggle.textContent = 'ĐK';
      } else {
        sidebar.classList.remove('collapsed');
        if (iconToggle) iconToggle.textContent = '✕';
        if (textToggle) textToggle.textContent = 'ĐK';
      }
    }

    if (btnToggle) {
      btnToggle.addEventListener('click', function () {
        setSidebarCollapsed(!sidebar.classList.contains('collapsed'));
      });
    }
    if (btnCloseTop) btnCloseTop.addEventListener('click', function () { setSidebarCollapsed(true); });
    if (btnCloseBottom) btnCloseBottom.addEventListener('click', function () { setSidebarCollapsed(true); });

    if (btnOpenSpecs && specsModal) {
      btnOpenSpecs.addEventListener('click', function () { specsModal.classList.add('open'); });
    }
    if (btnCloseSpecs && specsModal) {
      btnCloseSpecs.addEventListener('click', function () { specsModal.classList.remove('open'); });
    }
    if (specsModal) {
      specsModal.addEventListener('click', function (e) {
        if (e.target === specsModal) specsModal.classList.remove('open');
      });
    }

    setSidebarCollapsed(window.innerWidth < 768);
  };

  ns.ui.initPanelControls = function (ctx) {
    var scene = ctx.scene;
    var camera = ctx.camera;
    var renderer = ctx.renderer;
    var container = ctx.container;
    var g = ctx.groups;
    var mats = ctx.mats;
    var h = ctx.helpers;
    var refs = ctx.refs;
    var camState = ctx.camState;

    var chkCutWall = document.getElementById('toggle-cutwall');
    var rangeCutHeight = document.getElementById('range-cutheight');
    var valCutHeight = document.getElementById('val-cutheight');
    var chkDims = document.getElementById('toggle-dims');
    var chkSlopes = document.getElementById('toggle-slopes');
    var chkHideWc2Roof = document.getElementById('toggle-hide-wc2roof');
    var chkT1 = document.getElementById('toggle-show-t1');
    var chkT2 = document.getElementById('toggle-show-t2');
    var chkRoof = document.getElementById('toggle-show-roof');
    var chkAxes = document.getElementById('toggle-axes');
    var chkLabels = document.getElementById('toggle-labels');
    var chkAuto = document.getElementById('toggle-autorotate');

    var chkStructExist = document.getElementById('toggle-struct-exist');
    var chkStructAdded = document.getElementById('toggle-struct-added');
    var chkStructT2 = document.getElementById('toggle-struct-t2');
    var chkUnderTanks = document.getElementById('toggle-undertanks');
    var chkArch = document.getElementById('toggle-arch');
    var chkStair = document.getElementById('toggle-stair');
    var chkCeilingT2 = document.getElementById('toggle-ceiling-t2');
    var chkHideCeilTiles = document.getElementById('toggle-hide-ceiling-tiles');
    var chkRoofFrame = document.getElementById('toggle-roof-frame');
    var chkMep = document.getElementById('toggle-mep');
    var chkHvac = document.getElementById('toggle-hvac');
    var chkElec = document.getElementById('toggle-elec');
    var chkElecRoutes = document.getElementById('toggle-elec-routes');
    var chkCctv = document.getElementById('toggle-cctv');
    var chkSanitary = document.getElementById('toggle-sanitary');
    var chkFurniture = document.getElementById('toggle-furniture');
    var chkKitchen = document.getElementById('toggle-kitchen');
    var chkCurtains = document.getElementById('toggle-curtains');
    var chkBamboo = document.getElementById('toggle-bamboo');
    var chkXray = document.getElementById('toggle-xray');
    var rangeWallXray = document.getElementById('range-wall-xray');
    var valWallXray = document.getElementById('val-wall-xray');

    var quickStruct = document.getElementById('quick-struct');
    var quickUnderTanks = document.getElementById('quick-undertanks');
    var quickOpenBoxes = document.getElementById('quick-openboxes');
    var quickLandscape = document.getElementById('quick-landscape');
    var showLandscapeState = true;
    var quickPvcCurtain = document.getElementById('quick-pvc-curtain');
    var quickShutter = document.getElementById('quick-shutter');
    var quickArch = document.getElementById('quick-arch');
    var quickCeiling = document.getElementById('quick-ceiling');
    var quickCeilGrid = document.getElementById('quick-ceilgrid');
    var quickRoof = document.getElementById('quick-roof');
    var quickRoofFrame = document.getElementById('quick-roofframe');
    var quickTank1500 = document.getElementById('quick-tank1500');
    var quickMep = document.getElementById('quick-mep');
    var quickHvac = document.getElementById('quick-hvac');
    var quickElec = document.getElementById('quick-elec');
    var quickCctv = document.getElementById('quick-cctv');
    var quickSanitary = document.getElementById('quick-sanitary');
    var quickFurniture = document.getElementById('quick-furniture');
    var quickBamboo = document.getElementById('quick-bamboo');
    var quickXray = document.getElementById('quick-xray');
    var quickDims = document.getElementById('quick-dims');
    var quickCutWall = document.getElementById('quick-cutwall');
    var quickLight = document.getElementById('quick-light');

    var floorPresetBtns = document.querySelectorAll('.floor-preset-btn');
    var lightBtns = document.querySelectorAll('.light-btn');
    var rangeExposure = document.getElementById('range-exposure');
    var valExposure = document.getElementById('val-exposure');
    var rangeEdges = document.getElementById('range-edges');
    var valEdges = document.getElementById('val-edges');

    var currentLightKey = 'balanced';
    var lightRefs = refs.lights;

    function applyLightPreset(key) {
      var cfg = lightRefs.configs[key] || lightRefs.configs.balanced;
      currentLightKey = key;
      scene.background = new THREE.Color(cfg.bg);
      lightRefs.ambientLight.intensity = cfg.amb;
      lightRefs.hemiLight.intensity = cfg.hemi;
      lightRefs.sunLight.intensity = cfg.sun;
      lightRefs.sunLight.color.setHex(cfg.sunColor);
      var userScale = rangeExposure ? Number(rangeExposure.value) / 100 : 1.0;
      renderer.toneMappingExposure = cfg.exp * userScale;
      if (valExposure) valExposure.textContent = Math.round(userScale * 100) + '%';
      if (quickLight) quickLight.textContent = cfg.label;
      lightBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-light') === key);
      });
    }

    function updateEdgeOpacity() {
      var v = rangeEdges ? Number(rangeEdges.value) / 100 : 0.50;
      h.edgeLineMat.opacity = v;
      if (h.wallEdgeMat) h.wallEdgeMat.opacity = Math.min(0.92, v + 0.22);
      h.structEdgeMat.opacity = Math.min(0.88, v + 0.14);
      if (valEdges) valEdges.textContent = Math.round(v * 100) + '%';
    }

    lightBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLightPreset(btn.getAttribute('data-light'));
      });
    });
    if (quickLight) {
      quickLight.addEventListener('click', function () {
        var order = ['balanced', 'warm', 'studio'];
        var next = order[(order.indexOf(currentLightKey) + 1) % order.length];
        applyLightPreset(next);
      });
    }
    if (rangeExposure) {
      rangeExposure.addEventListener('input', function () {
        applyLightPreset(currentLightKey);
      });
    }
    if (rangeEdges) {
      rangeEdges.addEventListener('input', updateEdgeOpacity);
    }

    function applyWallCut() {
      var isCut = !!(chkCutWall && chkCutWall.checked);
      var cutH = rangeCutHeight ? Number(rangeCutHeight.value) / 100 : 1.15;
      if (valCutHeight) valCutHeight.textContent = cutH.toFixed(2) + ' m';
      if (quickCutWall) quickCutWall.classList.toggle('btn-active', isCut);

      var wallEntries = h.wallEntries;
      for (var i = 0; i < wallEntries.length; i++) {
        var w = wallEntries[i];
        if (!isCut) {
          w.mesh.visible = true;
          w.mesh.scale.y = 1;
          w.mesh.position.y = w.origY;
        } else {
          var bottom = w.origY - w.origH / 2;
          var top = w.origY + w.origH / 2;
          if (bottom >= cutH - 0.02) {
            w.mesh.visible = false;
          } else if (top > cutH) {
            var newH = Math.max(0.04, cutH - bottom);
            w.mesh.visible = true;
            w.mesh.scale.y = newH / w.origH;
            w.mesh.position.y = bottom + newH / 2;
          } else {
            w.mesh.visible = true;
            w.mesh.scale.y = 1;
            w.mesh.position.y = w.origY;
          }
        }
      }

      // Ẩn gọn Hộp kỹ thuật lô cuốn cửa cuốn treo cao (2,84 m) khi đang cắt thấp tường để không bị lơ lửng giữa không trung
      var overheads = h.overheadCutMeshes || [];
      for (var j = 0; j < overheads.length; j++) {
        var item = overheads[j];
        item.obj.visible = !isCut || (cutH >= item.minCutH);
      }
      if (refs.shutterMesh && refs.shutterMesh.userData.setCloseRatio) {
        var curSh = (typeof ctx.state.shutterCloseCurrent === 'number') ? ctx.state.shutterCloseCurrent : 0.24;
        if (isCut && cutH < 2.45 && curSh <= 0.28) {
          refs.shutterMesh.visible = false;
        } else {
          refs.shutterMesh.userData.setCloseRatio(curSh);
          if (refs.shutterHeaderGroup && curSh > 0.28) refs.shutterHeaderGroup.visible = true;
        }
      }
      if (refs.updatePvcPartition) {
        refs.updatePvcPartition(ctx.state.pvcCurtainCurrent, isCut, cutH);
      }
    }

    function applyXrayMode() {
      var isXray = !!(chkXray && chkXray.checked);
      var xrayVal = rangeWallXray ? Number(rangeWallXray.value) / 100 : (ns.CONSTS.XRAY_DEFAULT_OPACITY || 0.11);
      if (valWallXray) valWallXray.textContent = Math.round(xrayVal * 100) + '%';

      // Khi TẮT "👻 Xuyên thấu": 100% Tường, Gạch WC, Sàn, Cầu thang, Trần và Mặt đất đều ĐẶC KHỐI TUYỆT ĐỐI (transparent=false, opacity=1.0, depthWrite=true)!
      // Khi BẬT "👻 Xuyên thấu": Toàn bộ chuyển sang trong suốt pha lê (~11%, không còn lớp mù đục) để nhìn xuyên thấu rõ nét Dầm, Cột, Đường ống, Dây điện & Nội thất!
      var opWall = isXray ? xrayVal : 1.0;
      var opSlab = isXray ? Math.max(0.06, xrayVal * 0.92) : 1.0;
      var opCurtain = isXray ? Math.max(0.05, xrayVal * 0.70) : 1.0;
      var opGround = isXray ? 0.10 : 1.0;

      [mats.wallOuter, mats.wallInner, mats.wcTile, mats.backsplashGlass, mats.shutterGray].forEach(function (m) {
        if (!m) return;
        m.transparent = isXray;
        m.opacity = opWall;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      [
        mats.floorTile, mats.woodFloor, mats.balconyTile, mats.concrete, mats.ceilTile,
        mats.stairConcrete, mats.stairRiser, mats.treadCream, mats.treadWood, mats.treadGray,
        mats.roofSheet, mats.roofRib
      ].forEach(function (m) {
        if (!m) return;
        m.transparent = isXray;
        m.opacity = opSlab;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      [mats.curtain, mats.curtainFoldDark].forEach(function (m) {
        if (!m) return;
        m.transparent = isXray;
        m.opacity = opCurtain;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      mats.ground.transparent = isXray;
      mats.ground.opacity = opGround;
      mats.ground.depthWrite = !isXray;
      mats.ground.needsUpdate = true;

      if (h.wallEdgeMat) {
        var baseEdge = rangeEdges ? Number(rangeEdges.value) / 100 : 0.50;
        h.wallEdgeMat.opacity = isXray ? 0.18 : Math.min(0.92, baseEdge + 0.22);
      }

      if (quickXray) quickXray.classList.toggle('btn-active', isXray);
    }

    if (rangeWallXray) {
      rangeWallXray.addEventListener('input', applyXrayMode);
    }

    function syncVisibility() {
      var showT1 = !!(chkT1 && chkT1.checked);
      var showT2 = !!(chkT2 && chkT2.checked);
      var showRoof = !!(chkRoof && chkRoof.checked);
      var showDims = !!(chkDims && chkDims.checked);
      var showSlopes = !!(chkSlopes && chkSlopes.checked);
      var showLabels = !!(chkLabels && chkLabels.checked);
      var hideWc2Roof = !!(chkHideWc2Roof && chkHideWc2Roof.checked);

      var showExist = !!(chkStructExist && chkStructExist.checked);
      var showAdded = !!(chkStructAdded && chkStructAdded.checked);
      var showStructT2 = (!chkStructT2 || chkStructT2.checked) && showT2;
      var showUnderTanks = !chkUnderTanks || chkUnderTanks.checked;
      var showArch = !chkArch || chkArch.checked;
      var showStair = !chkStair || chkStair.checked;
      var showCeilingT2 = !chkCeilingT2 || chkCeilingT2.checked;
      var hideCeilTiles = !!(chkHideCeilTiles && chkHideCeilTiles.checked);
      var showRoofFrame = !!(chkRoofFrame && chkRoofFrame.checked);
      var showMep = !!(chkMep && chkMep.checked);
      var showHvac = !chkHvac || chkHvac.checked;
      var showElec = !chkElec || chkElec.checked;
      var showElecRoutes = !chkElecRoutes || chkElecRoutes.checked;
      var showCctv = !chkCctv || chkCctv.checked;
      var showSanitary = !chkSanitary || chkSanitary.checked;
      var showFurniture = !chkFurniture || chkFurniture.checked;
      var showKitchen = (!chkKitchen || chkKitchen.checked) && showFurniture;
      var showCurtains = !chkCurtains || chkCurtains.checked;
      var showBamboo = !!(chkBamboo && chkBamboo.checked);

      g.floor1Group.visible = showT1;
      g.floor2Group.visible = showT2;
      g.axesGroup.visible = !!(chkAxes && chkAxes.checked);

      // 1. Kết cấu (Tách riêng Kết cấu T1 & Kết cấu T2 để khi chỉ xem Tầng 1 bật Kết cấu chỉ hiện các cột T1 đi lên, không bị khung dầm T2 che!) & 2 Bể ngầm
      g.structExistGroup.visible = showExist;
      g.structAddedGroup.visible = showAdded;
      if (g.structAddedT1Group) g.structAddedT1Group.visible = showAdded && showT1;
      if (g.structAddedT2Group) g.structAddedT2Group.visible = showAdded && showStructT2;
      if (g.underTanksGroup) g.underTanksGroup.visible = showUnderTanks;

      // 2. Kiến trúc, Cảnh quan cây xanh, Cầu thang, Trần thả 600×600 & Khung mái tôn
      g.archSiteGroup.visible = showArch;
      g.archT1Group.visible = showArch;
      g.archT2Group.visible = showArch;
      if (g.landscapeT1Group) g.landscapeT1Group.visible = showLandscapeState;
      if (g.landscapeT2Group) g.landscapeT2Group.visible = showLandscapeState;
      g.roofGroup.visible = showRoof && showArch;
      if (g.ceilGridGroup) g.ceilGridGroup.visible = showCeilingT2 && showArch;
      if (g.ceilTilesGroup) g.ceilTilesGroup.visible = showCeilingT2 && !hideCeilTiles && showArch;
      if (g.roofFrameGroup) g.roofFrameGroup.visible = showRoofFrame || showRoof;
      if (g.roofSheetGroup) g.roofSheetGroup.visible = showRoof;
      g.wc2SlabsGroup.visible = !hideWc2Roof;
      if (refs.stairT1Group) refs.stairT1Group.visible = showStair;
      if (refs.stairT2Group) refs.stairT2Group.visible = showStair;

      // 3. Phần Cơ (Cấp thoát nước, Bể ngầm, Bể phốt & 3 Công tơ nước) — ĐÃ TÁCH RIÊNG NHÓM THÔNG GIÓ & ĐIỀU HÒA (HVAC)!
      g.mepGroup.visible = showMep;
      g.mechT1Group.visible = showMep;
      g.mechT2Group.visible = showMep;
      g.wc2TankGroup.visible = !hideWc2Roof;
      g.slopesT1Group.visible = showMep && showSlopes;
      g.slopesT2Group.visible = showMep && showSlopes;

      // 3b. Nhóm Thông gió & Điều hòa (HVAC: Toàn bộ Ống hút mùi 3 Nhà vệ sinh Ø110, Quạt hút đồng trục, Ống hút mùi Bếp & 2 Bộ Điều hòa Không khí)
      if (g.hvacT1Group) g.hvacT1Group.visible = showHvac;
      if (g.hvacT2Group) g.hvacT2Group.visible = showHvac;
      if (g.exhaustT1Group) g.exhaustT1Group.visible = showHvac;
      if (g.exhaustT2Group) g.exhaustT2Group.visible = showHvac;

      // 4. Phần Điện & Hệ thống Camera An ninh PoE
      g.elecT1Group.visible = showElec;
      g.elecT2Group.visible = showElec;
      if (g.elecNetT1Group) g.elecNetT1Group.visible = showElec && showElecRoutes;
      if (g.elecNetT2Group) g.elecNetT2Group.visible = showElec && showElecRoutes;
      g.elecRoutesGroup.visible = showElec && showElecRoutes && showT2;
      if (g.cctvGroup) g.cctvGroup.visible = showCctv;

      // 5. Thiết bị vệ sinh
      g.sanT1Group.visible = showSanitary;
      g.sanT2Group.visible = showSanitary;

      // 6. Thiết bị Nội thất, Hệ Tủ bếp & Lớp Rèm cửa tách riêng độc lập
      g.furnT1Group.visible = showFurniture;
      g.furnT2Group.visible = showFurniture;
      if (g.kitchenAppGroup) g.kitchenAppGroup.visible = showKitchen;
      if (refs.curtainF1) refs.curtainF1.visible = showCurtains;
      if (refs.f2Curts) {
        refs.f2Curts.forEach(function (c) { if (c) c.visible = showCurtains; });
      }
      if (refs.bambooFront) refs.bambooFront.visible = showBamboo;
      if (refs.bambooLeft) refs.bambooLeft.visible = showBamboo;
      if (quickBamboo) quickBamboo.classList.toggle('btn-active', showBamboo);

      // 7. Kích thước & Nhãn 3D
      var showAnyTechLabel = showExist || showAdded || showMep || showHvac || (showElec && showElecRoutes) || showCctv;
      g.structMepLabelsGroup.visible = showDims && showAnyTechLabel;
      if (refs.structLabelsGroup) refs.structLabelsGroup.visible = showExist || showAdded;
      if (refs.mepLabelsGroup) refs.mepLabelsGroup.visible = showMep;
      if (refs.hvacLabelsGroup) refs.hvacLabelsGroup.visible = showHvac;
      if (refs.elecLabelsGroup) refs.elecLabelsGroup.visible = showElec && showElecRoutes;
      if (refs.cctvLabelsGroup) refs.cctvLabelsGroup.visible = showCctv;
      g.dimsT1Group.visible = showDims && showArch;
      g.dimsT2Group.visible = showDims && showArch;
      if (refs.cardStair) refs.cardStair.visible = showStair;
      g.dimsT2HomeGroup.visible = showDims && showArch && showFurniture && (ctx.state.currentAppMode === 'home');

      if (quickStruct) quickStruct.classList.toggle('btn-active', showExist || showAdded);
      if (quickUnderTanks) quickUnderTanks.classList.toggle('btn-active', showUnderTanks);
      if (quickOpenBoxes) {
        var isBoxesOpen = ctx.state.cabinetOpenTarget > 0.5;
        quickOpenBoxes.classList.toggle('btn-active', isBoxesOpen);
        quickOpenBoxes.textContent = isBoxesOpen ? '🔓 Đang mở Tủ bếp & Điện' : '🔒 Mở cánh Tủ bếp & Điện';
      }
      if (quickLandscape) {
        quickLandscape.classList.toggle('btn-active', showLandscapeState);
        quickLandscape.textContent = showLandscapeState ? '🌿 Cảnh quan' : '🌿 Đã ẩn Cảnh quan';
      }
      if (quickPvcCurtain) {
        var isPvcClosed = ctx.state.pvcCurtainTarget > 0.5;
        quickPvcCurtain.classList.toggle('btn-active', isPvcClosed);
        quickPvcCurtain.textContent = isPvcClosed ? '🧊 Rèm PVC ngăn Bếp' : '🧊 Đã xếp gọn Rèm Bếp';
      }
      if (quickArch) quickArch.classList.toggle('btn-active', showArch);
      if (quickCeiling) {
        quickCeiling.classList.toggle('btn-active', showCeilingT2 && showT2);
        quickCeiling.textContent = showCeilingT2 ? '🏁 Trần giả T2' : '⬜ Đã ẩn Trần T2';
      }
      if (quickCeilGrid) {
        quickCeilGrid.classList.toggle('btn-active', showCeilingT2 && hideCeilTiles && showT2);
      }
      if (quickRoof) quickRoof.classList.toggle('btn-active', showRoof);
      if (quickRoofFrame) quickRoofFrame.classList.toggle('btn-active', showRoofFrame && !showRoof);
      if (quickTank1500) quickTank1500.classList.toggle('btn-active', showT2 && !hideWc2Roof);
      if (quickMep) quickMep.classList.toggle('btn-active', showMep);
      if (quickHvac) quickHvac.classList.toggle('btn-active', showHvac);
      if (quickElec) quickElec.classList.toggle('btn-active', showElec);
      if (quickCctv) quickCctv.classList.toggle('btn-active', showCctv);
      if (quickSanitary) quickSanitary.classList.toggle('btn-active', showSanitary);
      if (quickFurniture) quickFurniture.classList.toggle('btn-active', showFurniture);

      if (quickDims) {
        quickDims.classList.toggle('btn-active', showDims);
        quickDims.textContent = showDims ? '📏 Ẩn KT' : '📏 Hiện KT';
      }

      camState.autoRotate = !!(chkAuto && chkAuto.checked);
      ctx.state.showLabels = showLabels;
      applyXrayMode();

      var tagEls = refs.tagEls || [];
      for (var i = 0; i < tagEls.length; i++) {
        tagEls[i].style.display = showLabels ? 'block' : 'none';
      }
    }

    function applyFloorPreset(preset) {
      floorPresetBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-floor-preset') === preset);
      });
      if (preset === 'all') {
        if (chkT1) chkT1.checked = true;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = true;
        if (chkRoofFrame) chkRoofFrame.checked = true;
        if (chkElecRoutes) chkElecRoutes.checked = false;
        if (chkMep) chkMep.checked = false;
      } else if (preset === 'noroof') {
        // Khi ấn "Cả Tầng 1 + Tầng 2": TỰ ĐỘNG BỎ TRẦN GIẢ T2, ẨN ĐƯỜNG DÂY ĐIỆN & ẨN ĐƯỜNG ỐNG NƯỚC để xem trọn Kiến trúc & Nội thất 2 tầng!
        if (chkT1) chkT1.checked = true;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = false;
        if (chkRoofFrame) chkRoofFrame.checked = false;
        if (chkCeilingT2) chkCeilingT2.checked = false;
        if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
        if (chkElecRoutes) chkElecRoutes.checked = false;
        if (chkMep) chkMep.checked = false;
        if (chkStructExist) chkStructExist.checked = false;
        if (chkStructAdded) chkStructAdded.checked = false;
        if (chkXray) chkXray.checked = false;
        if (chkCutWall) {
          chkCutWall.checked = false;
          applyWallCut();
        }
      } else if (preset === 'onlyT1') {
        if (chkT1) chkT1.checked = true;
        if (chkT2) chkT2.checked = false;
        if (chkRoof) chkRoof.checked = false;
        if (chkRoofFrame) chkRoofFrame.checked = false;
        if (chkElecRoutes) chkElecRoutes.checked = false;
        if (chkMep) chkMep.checked = false;
      } else if (preset === 'onlyT2') {
        // Khi ấn "Chỉ xem Tầng 2": BỎ MÁI TÔN, KHUNG SẮT, TRẦN GIẢ, ẨN DÂY ĐIỆN & ỐNG NƯỚC nhưng VẪN HIỆN TÉC 1500L!
        if (chkT1) chkT1.checked = false;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = false;
        if (chkRoofFrame) chkRoofFrame.checked = false;
        if (chkCeilingT2) chkCeilingT2.checked = false;
        if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
        if (chkStructExist) chkStructExist.checked = false;
        if (chkStructAdded) chkStructAdded.checked = false;
        if (chkElecRoutes) chkElecRoutes.checked = false;
        if (chkMep) chkMep.checked = false;
        if (chkXray) chkXray.checked = false;
        if (chkCutWall) {
          chkCutWall.checked = true;
          if (rangeCutHeight) rangeCutHeight.value = '115';
          applyWallCut();
        }
      }
      syncVisibility();
    }

    floorPresetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFloorPreset(btn.getAttribute('data-floor-preset'));
      });
    });

    [
      chkT1, chkT2, chkRoof, chkAxes, chkLabels, chkAuto, chkHideWc2Roof,
      chkDims, chkSlopes, chkStructExist, chkStructAdded, chkStructT2, chkUnderTanks, chkArch, chkStair,
      chkCeilingT2, chkHideCeilTiles, chkRoofFrame,
      chkMep, chkHvac, chkElec, chkElecRoutes, chkCctv, chkSanitary, chkFurniture, chkKitchen, chkCurtains, chkBamboo, chkXray
    ].forEach(function (el) {
      if (el) el.addEventListener('change', syncVisibility);
    });

    if (quickUnderTanks) {
      quickUnderTanks.addEventListener('click', function () {
        if (chkUnderTanks) chkUnderTanks.checked = !chkUnderTanks.checked;
        syncVisibility();
      });
    }
    if (quickOpenBoxes) {
      quickOpenBoxes.addEventListener('click', function () {
        ctx.state.cabinetOpenTarget = (ctx.state.cabinetOpenTarget > 0.5) ? 0 : 1;
        syncVisibility();
      });
    }
    if (quickLandscape) {
      quickLandscape.addEventListener('click', function () {
        showLandscapeState = !showLandscapeState;
        syncVisibility();
      });
    }
    if (quickPvcCurtain) {
      quickPvcCurtain.addEventListener('click', function () {
        ctx.state.pvcCurtainTarget = (ctx.state.pvcCurtainTarget > 0.5) ? 0 : 1;
        syncVisibility();
      });
    }

    if (chkCutWall) chkCutWall.addEventListener('change', applyWallCut);
    if (rangeCutHeight) rangeCutHeight.addEventListener('input', applyWallCut);

    if (quickStruct) {
      quickStruct.addEventListener('click', function () {
        var nextState = !((chkStructExist && chkStructExist.checked) || (chkStructAdded && chkStructAdded.checked));
        if (chkStructExist) chkStructExist.checked = nextState;
        if (chkStructAdded) chkStructAdded.checked = nextState;
        syncVisibility();
      });
    }
    if (quickArch) {
      quickArch.addEventListener('click', function () {
        if (chkArch) chkArch.checked = !chkArch.checked;
        syncVisibility();
      });
    }
    if (quickCeiling) {
      quickCeiling.addEventListener('click', function () {
        if (chkT2 && !chkT2.checked) {
          chkT2.checked = true;
          if (chkCeilingT2) chkCeilingT2.checked = true;
        } else if (chkCeilingT2) {
          chkCeilingT2.checked = !chkCeilingT2.checked;
        }
        syncVisibility();
      });
    }
    if (quickCeilGrid) {
      quickCeilGrid.addEventListener('click', function () {
        var isGridOnly = !!(chkT2 && chkT2.checked && chkCeilingT2 && chkCeilingT2.checked && chkHideCeilTiles && chkHideCeilTiles.checked);
        if (isGridOnly) {
          chkHideCeilTiles.checked = false;
        } else {
          if (chkT2) chkT2.checked = true;
          if (chkCeilingT2) chkCeilingT2.checked = true;
          if (chkHideCeilTiles) chkHideCeilTiles.checked = true;
        }
        syncVisibility();
      });
    }
    if (quickRoof) {
      quickRoof.addEventListener('click', function () {
        var nextR = !(chkRoof && chkRoof.checked);
        if (chkRoof) chkRoof.checked = nextR;
        if (chkRoofFrame) chkRoofFrame.checked = nextR;
        if (nextR && chkT2 && !chkT2.checked) chkT2.checked = true;
        syncVisibility();
      });
    }
    if (quickRoofFrame) {
      quickRoofFrame.addEventListener('click', function () {
        // 1 chạm: ẨN TẤM MÁI TÔN (chkRoof = false) và CHỈ HIỆN HỆ KHUNG SẮT VÌ KÈO, XÀ GỒ, GIẰNG BÃO & MÓC DÂY AN TOÀN!
        var isOnlyFrame = !!(chkRoofFrame && chkRoofFrame.checked && (!chkRoof || !chkRoof.checked));
        if (isOnlyFrame) {
          if (chkRoofFrame) chkRoofFrame.checked = false;
        } else {
          if (chkT2) chkT2.checked = true;
          if (chkRoof) chkRoof.checked = false;
          if (chkRoofFrame) chkRoofFrame.checked = true;
        }
        syncVisibility();
      });
    }
    if (quickTank1500) {
      quickTank1500.addEventListener('click', function () {
        // Nếu đang ở Tầng 2 và Téc đang hiện -> bấm lần nữa sẽ ẨN Téc nước đi; nếu Téc đang ẩn hoặc đang ở T1 -> MỞ Téc 1500L ngay!
        var currentlyShowingTank = !!(chkT2 && chkT2.checked && chkHideWc2Roof && !chkHideWc2Roof.checked);
        if (currentlyShowingTank) {
          chkHideWc2Roof.checked = true;
        } else {
          if (chkT2) chkT2.checked = true;
          if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
          if (chkCeilingT2) chkCeilingT2.checked = false;
          if (chkRoof) chkRoof.checked = false;
          camState.desiredTarget.set(3.70, 5.85, 1.15);
          camState.desiredSpherical.set(5.2, 0.94, 0.52);
        }
        syncVisibility();
      });
    }
    if (quickBamboo) {
      quickBamboo.addEventListener('click', function () {
        if (chkBamboo) chkBamboo.checked = !chkBamboo.checked;
        if (chkBamboo && chkBamboo.checked && chkT2 && !chkT2.checked) chkT2.checked = true;
        syncVisibility();
      });
    }
    if (quickMep) {
      quickMep.addEventListener('click', function () {
        if (chkMep) chkMep.checked = !chkMep.checked;
        syncVisibility();
      });
    }
    if (quickHvac) {
      quickHvac.addEventListener('click', function () {
        if (chkHvac) chkHvac.checked = !chkHvac.checked;
        syncVisibility();
      });
    }
    if (quickElec) {
      quickElec.addEventListener('click', function () {
        if (chkElec) chkElec.checked = !chkElec.checked;
        syncVisibility();
      });
    }
    if (quickCctv) {
      quickCctv.addEventListener('click', function () {
        if (chkCctv) chkCctv.checked = !chkCctv.checked;
        syncVisibility();
      });
    }
    if (quickSanitary) {
      quickSanitary.addEventListener('click', function () {
        if (chkSanitary) chkSanitary.checked = !chkSanitary.checked;
        syncVisibility();
      });
    }
    if (quickFurniture) {
      quickFurniture.addEventListener('click', function () {
        if (chkFurniture) chkFurniture.checked = !chkFurniture.checked;
        syncVisibility();
      });
    }
    if (quickXray) {
      quickXray.addEventListener('click', function () {
        if (chkXray) chkXray.checked = !chkXray.checked;
        syncVisibility();
      });
    }
    if (quickDims) {
      quickDims.addEventListener('click', function () {
        if (chkDims) chkDims.checked = !chkDims.checked;
        syncVisibility();
      });
    }
    if (quickCutWall) {
      quickCutWall.addEventListener('click', function () {
        if (chkCutWall) chkCutWall.checked = !chkCutWall.checked;
        applyWallCut();
      });
    }

    // Chọn mẫu Đá lát sàn & Nắp thăm âm 600 × 600 mm (3 tông đá sang trọng)
    var stoneBtns = document.querySelectorAll('.stone-btn');
    var stoneTexMap = { cream: mats.floorStoneCream, gold: mats.floorStoneGold, gray: mats.floorStoneGray };
    stoneBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-floor-stone');
        var tex = stoneTexMap[key];
        if (tex && mats.floorTile) {
          mats.floorTile.map = tex;
          mats.floorTile.needsUpdate = true;
        }
        stoneBtns.forEach(function (b) { b.classList.toggle('btn-active', b === btn); });
      });
    });

    // Đổi màu mặt bậc cầu thang
    var treadBtns = document.querySelectorAll('.tread-btn');
    var treadMatMap = { cream: mats.treadCream, wood: mats.treadWood, gray: mats.treadGray };
    treadBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-tread');
        var mat = treadMatMap[key] || mats.treadCream;
        var treads = refs.stairTreadMeshes || [];
        for (var i = 0; i < treads.length; i++) {
          treads[i].material = mat;
        }
        treadBtns.forEach(function (b) { b.classList.toggle('btn-active', b === btn); });
      });
    });

    // Chuyển đổi 3 chế độ công năng Nội thất
    var modeBtns = document.querySelectorAll('.mode-btn');
    var modeDesc = document.getElementById('mode-desc');
    var modeTexts = {
      home: 'T1: Phòng khách, 2 xe máy, tủ bếp chữ L lớn, WC né Cột 1-B. T2: Phòng 1 (vách trên Dầm Trục 2) & Phòng 2 (vách trên Dầm DP-T2A).',
      cafe: 'T1: Quầy bar Espresso & 5 cụm bàn khách. T2: 2 Phòng cà phê dùng sofa booth (giữ nguyên 2 WC & vẫn giữ cụm Đầu chờ nước Gian bếp Phòng 1, Phòng 2!).',
      office: 'T1: Quầy lễ tân, sofa khách & cụm 4 chỗ. T2: Phòng họp 4 chỗ (Phòng 1) & Phòng làm việc 5 chỗ (Phòng 2 · Giữ nguyên Đầu chờ nước Gian bếp).'
    };

    function applyAppMode(mode) {
      ctx.state.currentAppMode = mode;
      if (chkFurniture && !chkFurniture.checked) chkFurniture.checked = true;
      var m = refs.modes;
      m.t1HomeGroup.visible = (mode === 'home');
      m.t2HomeGroup.visible = (mode === 'home');
      m.t1CafeGroup.visible = (mode === 'cafe');
      m.t2CafeGroup.visible = (mode === 'cafe');
      m.t1OfficeGroup.visible = (mode === 'office');
      m.t2OfficeGroup.visible = (mode === 'office');
      if (m.t2KitchenStubsGroup) m.t2KitchenStubsGroup.visible = (mode !== 'home');
      if (modeDesc) modeDesc.textContent = modeTexts[mode] || '';
      modeBtns.forEach(function (b) { b.classList.toggle('btn-active', b.getAttribute('data-mode') === mode); });
      syncVisibility();
    }
    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { applyAppMode(btn.getAttribute('data-mode')); });
    });

    // Đóng / Mở hệ cửa
    var btnDoors = document.getElementById('btn-toggle-doors');
    function setDoorsState(openBool) {
      ctx.state.doorsOpenTarget = openBool ? 1 : 0;
      if (btnDoors) {
        btnDoors.textContent = openBool
          ? '🚪 Đóng tất cả cửa (Trượt T1–T2 & Cửa WC)'
          : '🚪 Mở tất cả cửa (Trượt T1–T2 & Cửa WC)';
      }
    }
    if (btnDoors) {
      btnDoors.addEventListener('click', function () {
        setDoorsState(ctx.state.doorsOpenTarget < 0.5);
      });
    }

    // 12 Góc nhìn nhanh
    var camPresets = ns.ui.CAM_PRESETS;
    var camBtns = document.querySelectorAll('.cam-btn');
    camBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = camPresets[btn.getAttribute('data-cam')];
        if (!p) return;
        camBtns.forEach(function (b) { b.classList.remove('btn-active'); });
        btn.classList.add('btn-active');
        camState.desiredTarget.set(p.t[0], p.t[1], p.t[2]);
        camState.desiredSpherical.set(p.r, p.phi, p.theta);
        if (p.preset) applyFloorPreset(p.preset);
        if (typeof p.xray === 'boolean' && chkXray) chkXray.checked = p.xray;
        if (typeof p.struct === 'boolean') {
          if (chkStructExist) chkStructExist.checked = p.struct;
          if (chkStructAdded) chkStructAdded.checked = p.struct;
        }
        if (typeof p.mep === 'boolean' && chkMep) chkMep.checked = p.mep;
        if (typeof p.elecRoutes === 'boolean') {
          if (chkElec) chkElec.checked = true;
          if (chkElecRoutes) chkElecRoutes.checked = p.elecRoutes;
        }
        if (typeof p.cctv === 'boolean' && chkCctv) {
          chkCctv.checked = p.cctv;
        }
        if (typeof p.roofFrame === 'boolean' && chkRoofFrame) chkRoofFrame.checked = p.roofFrame;
        if (typeof p.roofSheet === 'boolean' && chkRoof) chkRoof.checked = p.roofSheet;
        if (typeof p.ceilT2 === 'boolean' && chkCeilingT2) chkCeilingT2.checked = p.ceilT2;
        if (typeof p.hideCeilTiles === 'boolean' && chkHideCeilTiles) chkHideCeilTiles.checked = p.hideCeilTiles;
        if (typeof p.cutWalls === 'boolean' && chkCutWall) {
          chkCutWall.checked = p.cutWalls;
          if (typeof p.cutH === 'number' && rangeCutHeight) rangeCutHeight.value = String(p.cutH);
          applyWallCut();
        }
        if (typeof p.hideWc2Roof === 'boolean' && chkHideWc2Roof) {
          chkHideWc2Roof.checked = p.hideWc2Roof;
        }
        if (typeof p.openDoors === 'boolean') setDoorsState(p.openDoors);
        if (p.dragMode) {
          camState.primaryDragMode = p.dragMode;
          var qDrag = document.getElementById('quick-dragmode');
          if (qDrag) {
            var isPanMode = (p.dragMode === 'pan');
            qDrag.textContent = isPanMode ? '✋ Kéo nhà' : '🔄 Xoay 360°';
            qDrag.classList.toggle('btn-active', isPanMode);
          }
        }
        syncVisibility();
      });
    });

    // Thanh trượt & Nút bấm tự động Cửa cuốn cửa chính (3,60 m), Mành tre & Rèm cửa xếp ly 3D
    var rangeShutter = document.getElementById('range-shutter');
    var valShutter = document.getElementById('val-shutter');
    var btnShutter = document.getElementById('btn-toggle-shutter');

    function syncShutterUI(v) {
      var pct = Math.round(v * 100);
      if (rangeShutter) rangeShutter.value = String(pct);
      if (valShutter) valShutter.textContent = pct + '%';
      if (btnShutter) {
        btnShutter.textContent = (v > 0.65)
          ? '🕹️ Bấm Mở Cửa cuốn tự động cửa chính'
          : '🕹️ Bấm Đóng kín Cửa cuốn tự động (100%)';
      }
      if (quickShutter) {
        quickShutter.classList.toggle('btn-active', v > 0.65);
        quickShutter.textContent = (v > 0.65)
          ? ('⬆️ Mở Cửa cuốn (' + pct + '%)')
          : ('⬇️ Hạ Cửa cuốn (' + pct + '%)');
      }
    }
    refs.syncShutterSliderUI = syncShutterUI;

    function updateShutter() {
      var v = rangeShutter ? Number(rangeShutter.value) / 100 : 0.24;
      ctx.state.shutterCloseTarget = null;
      ctx.state.shutterCloseCurrent = v;
      if (refs.shutterMesh && refs.shutterMesh.userData.setCloseRatio) {
        refs.shutterMesh.userData.setCloseRatio(v);
      }
      if (refs.shutterHeaderGroup && v > 0.30) {
        refs.shutterHeaderGroup.visible = true;
      }
      syncShutterUI(v);
    }
    if (rangeShutter) {
      rangeShutter.addEventListener('input', function () {
        if (chkCutWall && chkCutWall.checked) {
          chkCutWall.checked = false;
          applyWallCut();
        }
        updateShutter();
      });
    }
    function toggleRollingShutterFull() {
      if (chkT1 && !chkT1.checked) {
        chkT1.checked = true;
        syncVisibility();
      }
      var cur = ctx.state.shutterCloseCurrent;
      var nextTarget = (cur > 0.65) ? 0.18 : 1.0;
      if (nextTarget > 0.5 && refs.shutterHeaderGroup) {
        refs.shutterHeaderGroup.visible = true;
      }
      if (refs.shutterMesh) {
        refs.shutterMesh.visible = true;
      }
      ctx.state.shutterCloseTarget = nextTarget;
    }
    if (btnShutter) {
      btnShutter.addEventListener('click', function () {
        if (chkCutWall && chkCutWall.checked) {
          chkCutWall.checked = false;
          applyWallCut();
        }
        toggleRollingShutterFull();
      });
    }
    if (quickShutter) {
      quickShutter.addEventListener('click', toggleRollingShutterFull);
    }
    updateShutter();

    var rangeBamboo = document.getElementById('range-bamboo');
    var valBamboo = document.getElementById('val-bamboo');
    function updateBamboo() {
      var v = rangeBamboo ? Number(rangeBamboo.value) / 100 : 0.65;
      if (valBamboo) valBamboo.textContent = Math.round(v * 100) + '%';
      var s = Math.max(0.08, v);
      refs.bambooFront.scale.y = s;
      refs.bambooFront.position.y = 2.55 - (2.15 * s) / 2;
      refs.bambooLeft.scale.y = s;
      refs.bambooLeft.position.y = 2.55 - (2.15 * s) / 2;
    }
    if (rangeBamboo) rangeBamboo.addEventListener('input', updateBamboo);
    updateBamboo();

    var rangeCurtain = document.getElementById('range-curtain');
    var valCurtain = document.getElementById('val-curtain');
    function updateCurtains() {
      var v = rangeCurtain ? Number(rangeCurtain.value) / 100 : 0.35;
      if (valCurtain) valCurtain.textContent = Math.round(v * 100) + '%';
      if (refs.curtainF1 && refs.curtainF1.userData.setCloseRatio) {
        refs.curtainF1.userData.setCloseRatio(v);
      }
      refs.f2Curts.forEach(function (c) {
        if (c && c.userData.setCloseRatio) c.userData.setCloseRatio(v);
      });
    }
    if (rangeCurtain) rangeCurtain.addEventListener('input', updateCurtains);
    updateCurtains();

    // =========================================================================
    // TÍNH NĂNG NHẤP CHUỘT PHẢI ĐÁNH DẤU TIẾN ĐỘ THI CÔNG TRỰC TIẾP TRÊN 3D (ĐỔI MÀU + ẨN TẠM + LƯU LOCALSTORAGE)
    // =========================================================================
    var ctxMenu = document.getElementById('context-menu-3d');
    var ctxTitle = document.getElementById('ctx-part-title');
    var btnCtxDone = document.getElementById('ctx-mark-done');
    var btnCtxWip = document.getElementById('ctx-mark-wip');
    var btnCtxReset = document.getElementById('ctx-mark-reset');
    var btnCtxHide = document.getElementById('ctx-hide-part');
    var btnCtxResetAll = document.getElementById('ctx-reset-all');
    var badgeProgress = document.getElementById('quick-progress');

    var matDone = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.42, metalness: 0.12, side: THREE.DoubleSide });
    var matWip = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.10, side: THREE.DoubleSide });
    var STORAGE_KEY = 'nha2tang_progress_v1';
    var savedStatuses = {};
    try {
      var rawS = localStorage.getItem(STORAGE_KEY);
      if (rawS) savedStatuses = JSON.parse(rawS) || {};
    } catch (e) {}

    var partRegistry = {}; // key -> obj3D
    var hiddenParts = [];
    var selectedTarget = null;
    var rDownX = 0, rDownY = 0;
    var raycaster = new THREE.Raycaster();
    var mouseNDC = new THREE.Vector2();

    function inferPartName(obj) {
      var cur = obj;
      while (cur && cur !== g.rootGroup) {
        if (cur.userData && cur.userData.partName) return { node: cur, name: cur.userData.partName };
        if (cur === g.wc2TankGroup) return { node: obj.parent !== g.wc2TankGroup ? obj.parent : obj, name: 'Hạng mục Khu Téc nước 1500L' };
        if (cur === g.cctvGroup) return { node: obj.parent !== g.cctvGroup ? obj.parent : obj, name: 'Hệ thống Camera An ninh PoE & Tủ NVR' };
        if (cur === g.sanT1Group) return { node: obj, name: 'Thiết bị vệ sinh WC Tầng 1' };
        if (cur === g.sanT2Group) return { node: obj, name: 'Thiết bị vệ sinh WC Tầng 2' };
        if (cur === g.furnT1Group) return { node: obj, name: 'Tủ bếp / Nội thất Tầng 1' };
        if (cur === g.furnT2Group) return { node: obj, name: 'Nội thất / Bếp Tầng 2' };
        if (cur === g.structExistGroup) return { node: obj, name: 'Kết cấu BTCT / Bể ngầm Đã đổ' };
        if (cur === g.structAddedGroup) return { node: obj, name: 'Dầm / Cột BTCT Bổ sung T2' };
        if (cur === g.roofFrameGroup) return { node: obj, name: 'Thanh vì kèo / Xà gồ sắt mái' };
        if (cur === g.roofSheetGroup) return { node: obj, name: 'Mái tôn / Máng xối / Cửa thăm mái' };
        if (cur === g.ceilTilesGroup || cur === g.ceilGridGroup) return { node: obj, name: 'Trần giả thạch cao 600×600 T2' };
        if (cur === g.mepGroup || cur === g.mechT1Group || cur === g.mechT2Group) return { node: obj, name: 'Đường ống Cấp thoát nước' };
        if (cur === g.elecT1Group || cur === g.elecT2Group || cur === g.elecRoutesGroup) return { node: obj, name: 'Thiết bị / Lộ dây Điện' };
        if (cur === g.archT1Group) return { node: obj, name: 'Hạng mục Xây dựng Tầng 1' };
        if (cur === g.archT2Group) return { node: obj, name: 'Hạng mục Xây dựng Tầng 2' };
        cur = cur.parent;
      }
      return { node: obj, name: 'Chi tiết Công trình' };
    }

    function getStableKey(node) {
      if (node.userData && node.userData._progKey) return node.userData._progKey;
      var wp = new THREE.Vector3();
      node.getWorldPosition(wp);
      var box = new THREE.Box3().setFromObject(node);
      var sz = new THREE.Vector3();
      box.getSize(sz);
      var key = [
        (node.userData && node.userData.partName) ? node.userData.partName.slice(0, 14) : node.type,
        wp.x.toFixed(2), wp.y.toFixed(2), wp.z.toFixed(2),
        sz.x.toFixed(2), sz.y.toFixed(2)
      ].join('|');
      node.userData._progKey = key;
      return key;
    }

    function setNodeConstructionState(node, status) {
      if (!node) return;
      node.traverse(function (child) {
        if (child.isMesh) {
          if (!child.userData._origMat) child.userData._origMat = child.material;
          if (status === 'done') child.material = matDone;
          else if (status === 'wip') child.material = matWip;
          else child.material = child.userData._origMat;
        }
      });
      var key = getStableKey(node);
      partRegistry[key] = node;
      if (status === 'done' || status === 'wip') {
        savedStatuses[key] = status;
      } else {
        delete savedStatuses[key];
      }
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedStatuses)); } catch (e) {}
      updateProgressBadge();
    }

    function updateProgressBadge() {
      if (!badgeProgress) return;
      var doneCnt = 0, wipCnt = 0;
      Object.keys(savedStatuses).forEach(function (k) {
        if (savedStatuses[k] === 'done') doneCnt++;
        else if (savedStatuses[k] === 'wip') wipCnt++;
      });
      if (doneCnt === 0 && wipCnt === 0 && hiddenParts.length === 0) {
        badgeProgress.textContent = '✅ Chuột phải: Đánh dấu thi công';
      } else {
        badgeProgress.textContent = '✅ Xong: ' + doneCnt + (wipCnt ? ' · 🚧 Đang làm: ' + wipCnt : '') + (hiddenParts.length ? ' · 👁️ Ẩn: ' + hiddenParts.length : '');
      }
    }

    // Khôi phục trạng thái Đã thi công từ lần mở trước (nếu có)
    g.rootGroup.updateMatrixWorld(true);
    g.rootGroup.traverse(function (obj) {
      if (obj.isMesh || (obj.userData && obj.userData.partName)) {
        var k = getStableKey(obj);
        if (savedStatuses[k]) {
          partRegistry[k] = obj;
          setNodeConstructionState(obj, savedStatuses[k]);
        }
      }
    });
    updateProgressBadge();

    function hideCtxMenu() {
      if (ctxMenu) ctxMenu.style.display = 'none';
    }

    renderer.domElement.addEventListener('mousedown', function (e) {
      if (e.button === 2) {
        rDownX = e.clientX;
        rDownY = e.clientY;
      } else {
        hideCtxMenu();
      }
    });

    renderer.domElement.addEventListener('mouseup', function (e) {
      if (e.button !== 2) return;
      if (Math.hypot(e.clientX - rDownX, e.clientY - rDownY) > 6) return; // Đang giữ chuột phải kéo xoay 3D -> không mở menu!
      var rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);

      var candidates = [];
      g.rootGroup.traverseVisible(function (o) {
        if (o.isMesh && o.material !== mats.ground && o.parent !== g.axesGroup && o.parent !== g.dimsT1Group && o.parent !== g.dimsT2Group && o.parent !== g.structMepLabelsGroup) {
          candidates.push(o);
        }
      });
      var hits = raycaster.intersectObjects(candidates, false);
      if (!hits.length) {
        hideCtxMenu();
        return;
      }
      var info = inferPartName(hits[0].object);
      selectedTarget = info.node;
      if (ctxTitle) ctxTitle.textContent = '📌 ' + info.name;
      if (ctxMenu) {
        ctxMenu.style.display = 'block';
        var mx = Math.min(window.innerWidth - 255, Math.max(8, e.clientX + 6));
        var my = Math.min(window.innerHeight - 230, Math.max(58, e.clientY + 6));
        ctxMenu.style.left = mx + 'px';
        ctxMenu.style.top = my + 'px';
      }
    });

    if (btnCtxDone) btnCtxDone.addEventListener('click', function () { setNodeConstructionState(selectedTarget, 'done'); hideCtxMenu(); });
    if (btnCtxWip) btnCtxWip.addEventListener('click', function () { setNodeConstructionState(selectedTarget, 'wip'); hideCtxMenu(); });
    if (btnCtxReset) btnCtxReset.addEventListener('click', function () { setNodeConstructionState(selectedTarget, 'reset'); hideCtxMenu(); });
    if (btnCtxHide) {
      btnCtxHide.addEventListener('click', function () {
        if (selectedTarget) {
          selectedTarget.visible = false;
          hiddenParts.push(selectedTarget);
          updateProgressBadge();
        }
        hideCtxMenu();
      });
    }
    if (btnCtxResetAll) {
      btnCtxResetAll.addEventListener('click', function () {
        Object.keys(partRegistry).forEach(function (k) {
          var n = partRegistry[k];
          if (n) {
            n.traverse(function (c) { if (c.isMesh && c.userData._origMat) c.material = c.userData._origMat; });
          }
        });
        savedStatuses = {};
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        hiddenParts.forEach(function (hp) { hp.visible = true; });
        hiddenParts = [];
        updateProgressBadge();
        hideCtxMenu();
      });
    }
    if (badgeProgress) {
      badgeProgress.addEventListener('click', function () {
        if (hiddenParts.length > 0) {
          hiddenParts.forEach(function (hp) { hp.visible = true; });
          hiddenParts = [];
          updateProgressBadge();
        }
      });
    }

    window.addEventListener('resize', function () {
      var w = container.clientWidth || window.innerWidth;
      var hPx = container.clientHeight || window.innerHeight;
      camera.aspect = w / hPx;
      camera.updateProjectionMatrix();
      renderer.setSize(w, hPx);
    });

    // Nhấp đúp chuột trái (Double-click) vào bất kỳ Tủ điện / Hộp Đồng hồ nước / Hộp bơm nào trên 3D để Đóng / Mở cánh tủ xem chi tiết bên trong!
    renderer.domElement.addEventListener('dblclick', function (e) {
      var rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);
      var cabList = refs.cabinetDoors || [];
      var boxRoots = [];
      for (var bi = 0; bi < cabList.length; bi++) {
        if (cabList[bi].boxNode && boxRoots.indexOf(cabList[bi].boxNode) === -1) {
          boxRoots.push(cabList[bi].boxNode);
        }
      }
      var shutterTargets = [];
      if (refs.shutterSwitchG) shutterTargets.push(refs.shutterSwitchG);
      if (refs.shutterMesh && refs.shutterMesh.visible) shutterTargets.push(refs.shutterMesh);
      if (refs.shutterHeaderGroup && refs.shutterHeaderGroup.visible) shutterTargets.push(refs.shutterHeaderGroup);
      if (shutterTargets.length > 0) {
        var shHits = raycaster.intersectObjects(shutterTargets, true);
        if (shHits.length > 0) {
          toggleRollingShutterFull();
          return;
        }
      }
      if (refs.pvcPartitionGroup) {
        var pvcHits = raycaster.intersectObject(refs.pvcPartitionGroup, true);
        if (pvcHits.length > 0) {
          ctx.state.pvcCurtainTarget = (ctx.state.pvcCurtainTarget > 0.5) ? 0 : 1;
          syncVisibility();
          return;
        }
      }
      if (!boxRoots.length) return;
      var hits = raycaster.intersectObjects(boxRoots, true);
      if (hits.length > 0) {
        ctx.state.cabinetOpenTarget = (ctx.state.cabinetOpenTarget > 0.5) ? 0 : 1;
        syncVisibility();
      }
    });

    // Khởi tạo trạng thái mặc định khi ấn F5
    applyLightPreset('balanced');
    updateEdgeOpacity();
    applyAppMode('home');
    applyFloorPreset('onlyT1');
    applyWallCut();
    setDoorsState(true);
    syncVisibility();
  };
})(window.House3D);
