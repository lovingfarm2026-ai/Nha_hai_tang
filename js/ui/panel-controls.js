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
    var sidebarScroll = document.getElementById('sidebar-scroll');
    var sidebarDetails = sidebar ? sidebar.querySelectorAll('details') : [];

    function setTopbarTabsCollapsed(collapsed) {
      if (!topbarTabsWrap || !btnToggleTabs) return;
      topbarTabsWrap.style.display = collapsed ? 'none' : 'flex';
      btnToggleTabs.innerHTML = collapsed ? '<span>🎛️ Hiện thẻ</span>' : '<span>🔼 Thu thẻ</span>';
      btnToggleTabs.classList.toggle('btn-active', !collapsed);
    }
    function setHudAllHidden(hidden) {
      if (hidden) {
        if (topBar) topBar.style.display = 'none';
        if (legendPill) legendPill.style.display = 'none';
        if (sidebar) sidebar.classList.add('collapsed');
        if (btnRestoreHud) btnRestoreHud.style.display = 'block';
      } else {
        if (topBar) topBar.style.display = 'flex';
        if (legendPill) legendPill.style.display = 'flex';
        if (btnRestoreHud) btnRestoreHud.style.display = 'none';
      }
    }
    if (btnToggleTabs) {
      btnToggleTabs.addEventListener('click', function () {
        setTopbarTabsCollapsed(topbarTabsWrap && topbarTabsWrap.style.display !== 'none');
        if (ns.viewState) ns.viewState.saveNow();
      });
    }
    if (btnHideAllHud && btnRestoreHud) {
      btnHideAllHud.addEventListener('click', function () {
        setHudAllHidden(true);
        if (ns.viewState) ns.viewState.saveNow();
      });
      btnRestoreHud.addEventListener('click', function () {
        setHudAllHidden(false);
        if (ns.viewState) ns.viewState.saveNow();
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
        if (ns.viewState) ns.viewState.saveNow();
      });
    }
    if (btnCloseTop) {
      btnCloseTop.addEventListener('click', function () {
        setSidebarCollapsed(true);
        if (ns.viewState) ns.viewState.saveNow();
      });
    }
    if (btnCloseBottom) {
      btnCloseBottom.addEventListener('click', function () {
        setSidebarCollapsed(true);
        if (ns.viewState) ns.viewState.saveNow();
      });
    }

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

    // Khôi phục trạng thái ẩn/hiện thanh thẻ công cụ, bảng điều khiển & mục mở rộng trước khi nhấn F5
    var initSnapHud = ns.viewState && ns.viewState.getInitial();
    if (initSnapHud && initSnapHud.hud) {
      var sh = initSnapHud.hud;
      if (typeof sh.topbarTabsCollapsed === 'boolean') {
        setTopbarTabsCollapsed(sh.topbarTabsCollapsed);
      }
      if (typeof sh.sidebarCollapsed === 'boolean') {
        setSidebarCollapsed(sh.sidebarCollapsed);
      }
      if (typeof sh.hudAllHidden === 'boolean') {
        setHudAllHidden(sh.hudAllHidden);
      }
      if (Array.isArray(sh.detailsOpen)) {
        for (var di = 0; di < sidebarDetails.length && di < sh.detailsOpen.length; di++) {
          sidebarDetails[di].open = !!sh.detailsOpen[di];
        }
      }
      if (sidebarScroll && typeof sh.sidebarScrollTop === 'number') {
        var savedScroll = sh.sidebarScrollTop;
        requestAnimationFrame(function () {
          sidebarScroll.scrollTop = savedScroll;
        });
      }
    }

    for (var dIdx = 0; dIdx < sidebarDetails.length; dIdx++) {
      sidebarDetails[dIdx].addEventListener('toggle', function () {
        if (ns.viewState) ns.viewState.scheduleSave(80);
      });
    }
    if (sidebarScroll) {
      sidebarScroll.addEventListener('scroll', function () {
        if (ns.viewState) ns.viewState.scheduleSave(200);
      }, { passive: true });
    }

    if (ns.viewState) {
      ns.viewState.registerCollector('hud', function () {
        var detArr = [];
        for (var k = 0; k < sidebarDetails.length; k++) {
          detArr.push(!!sidebarDetails[k].open);
        }
        return {
          topbarTabsCollapsed: !!(topbarTabsWrap && topbarTabsWrap.style.display === 'none'),
          hudAllHidden: !!(topBar && topBar.style.display === 'none'),
          sidebarCollapsed: !!(sidebar && sidebar.classList.contains('collapsed')),
          sidebarScrollTop: sidebarScroll ? Math.round(sidebarScroll.scrollTop) : 0,
          detailsOpen: detArr
        };
      });
    }

    ns.ui._resetHudDefault = function () {
      setHudAllHidden(false);
      setTopbarTabsCollapsed(window.innerWidth < 768);
      setSidebarCollapsed(window.innerWidth < 768);
      if (sidebarDetails.length > 0) sidebarDetails[0].open = true;
      for (var rdi = 1; rdi < sidebarDetails.length; rdi++) {
        sidebarDetails[rdi].open = false;
      }
      if (sidebarScroll) sidebarScroll.scrollTop = 0;
    };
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
    var chkBeamsT2 = document.getElementById('toggle-beams-t2');
    var chkUnderTanks = document.getElementById('toggle-undertanks');
    var chkArch = document.getElementById('toggle-arch');
    var chkStair = document.getElementById('toggle-stair');
    var chkCeilingT1 = document.getElementById('toggle-ceiling-t1');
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
    var chkFloorXray = document.getElementById('toggle-floor-xray');
    var rangeFloorXray = document.getElementById('range-floor-xray');
    var valFloorXray = document.getElementById('val-floor-xray');

    var quickStruct = document.getElementById('quick-struct');
    var quickUnderTanks = document.getElementById('quick-undertanks');
    var quickOpenBoxes = document.getElementById('quick-openboxes');
    var quickLandscape = document.getElementById('quick-landscape');
    var showLandscapeState = true;
    var quickPvcCurtain = document.getElementById('quick-pvc-curtain');
    var quickDoorsAll = document.getElementById('quick-doors-all');
    var quickDoorsWc = document.getElementById('quick-doors-wc');
    var quickDoorsMain = document.getElementById('quick-doors-main');
    var quickWindows = document.getElementById('quick-windows');
    var quickShutterUp = document.getElementById('quick-shutter-up');
    var quickShutter = document.getElementById('quick-shutter');
    var quickGlassDoorView = document.getElementById('quick-glass-door-view');
    var quickArch = document.getElementById('quick-arch');
    var quickCeilingT1 = document.getElementById('quick-ceiling-t1');
    var quickBeamsT2 = document.getElementById('quick-beams-t2');
    var quickCeiling = document.getElementById('quick-ceiling');
    var quickCeilGrid = document.getElementById('quick-ceilgrid');
    var quickRoof = document.getElementById('quick-roof');
    var quickRoofFrame = document.getElementById('quick-roofframe');
    var quickTank1500 = document.getElementById('quick-tank1500');
    var quickMep = document.getElementById('quick-mep');
    var quickHvac = document.getElementById('quick-hvac');
    var quickElec = document.getElementById('quick-elec');
    var quickNightMode = document.getElementById('quick-night-mode');
    var btnSidebarNightMode = document.getElementById('btn-sidebar-night-mode');
    var quickElecRoutes = document.getElementById('quick-elec-routes');
    var quickCctv = document.getElementById('quick-cctv');
    var quickSanitary = document.getElementById('quick-sanitary');
    var quickFurniture = document.getElementById('quick-furniture');
    var quickBamboo = document.getElementById('quick-bamboo');
    var quickFloorXray = document.getElementById('quick-floor-xray');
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
    var lastDayLightKey = 'balanced';
    var lightRefs = refs.lights;

    function syncNightModeButtons(isNight) {
      if (quickNightMode) {
        quickNightMode.classList.toggle('night-btn-active', isNight);
        quickNightMode.textContent = isNight ? '☀️ Về Ban ngày' : '🌙 Buổi tối: Thử công tắc';
      }
      if (btnSidebarNightMode) {
        btnSidebarNightMode.classList.toggle('night-btn-active', isNight);
        btnSidebarNightMode.textContent = isNight
          ? '☀️ Đang ở Buổi tối — Bấm để về Ban ngày'
          : '🌙 Chế độ Buổi tối — Nhấn thử từng Công tắc & Đèn';
      }
    }

    function applyLightPreset(key) {
      var cfg = lightRefs.configs[key] || lightRefs.configs.balanced;
      var effectiveKey = lightRefs.configs[key] ? key : 'balanced';
      if (effectiveKey !== 'night') lastDayLightKey = effectiveKey;
      currentLightKey = effectiveKey;
      scene.background = new THREE.Color(cfg.bg);
      lightRefs.ambientLight.intensity = cfg.amb;
      lightRefs.hemiLight.intensity = cfg.hemi;
      if (cfg.hemiSky) lightRefs.hemiLight.color.setHex(cfg.hemiSky);
      if (cfg.hemiGround) lightRefs.hemiLight.groundColor.setHex(cfg.hemiGround);
      lightRefs.sunLight.intensity = cfg.sun;
      lightRefs.sunLight.color.setHex(cfg.sunColor);
      if (lightRefs.fillLight) {
        lightRefs.fillLight.intensity = (typeof cfg.fill === 'number') ? cfg.fill : 0.36;
      }
      var userScale = rangeExposure ? Number(rangeExposure.value) / 100 : 1.0;
      renderer.toneMappingExposure = cfg.exp * userScale;
      if (valExposure) valExposure.textContent = Math.round(userScale * 100) + '%';
      if (quickLight) quickLight.textContent = cfg.label;
      lightBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-light') === effectiveKey);
      });
      syncNightModeButtons(effectiveKey === 'night');
      if (refs.onLightPresetChanged) refs.onLightPresetChanged(effectiveKey);
      if (ns.viewState) ns.viewState.scheduleSave(100);
    }

    refs.exitNightModeToDay = function () {
      applyLightPreset(lastDayLightKey || 'balanced');
    };
    function toggleNightMode() {
      if (currentLightKey === 'night') {
        applyLightPreset(lastDayLightKey || 'balanced');
      } else {
        applyLightPreset('night');
      }
    }
    if (quickNightMode) quickNightMode.addEventListener('click', toggleNightMode);
    if (btnSidebarNightMode) btnSidebarNightMode.addEventListener('click', toggleNightMode);

    function updateEdgeOpacity() {
      var v = rangeEdges ? Number(rangeEdges.value) / 100 : 0.50;
      h.edgeLineMat.opacity = v;
      if (h.wallEdgeMat) h.wallEdgeMat.opacity = Math.min(0.92, v + 0.22);
      h.structEdgeMat.opacity = Math.min(0.88, v + 0.14);
      if (valEdges) valEdges.textContent = Math.round(v * 100) + '%';
      if (ns.viewState) ns.viewState.scheduleSave(100);
    }

    lightBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLightPreset(btn.getAttribute('data-light'));
      });
    });
    if (quickLight) {
      quickLight.addEventListener('click', function () {
        var order = ['balanced', 'warm', 'studio', 'night'];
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
      syncCeilingT1State();
      if (ns.viewState) ns.viewState.scheduleSave(100);
    }

    function syncCeilingT1State() {
      var showT1 = !!(chkT1 && chkT1.checked);
      var showArch = !chkArch || chkArch.checked;
      var showCeilingT1 = !chkCeilingT1 || chkCeilingT1.checked;
      var hideCeilTiles = !!(chkHideCeilTiles && chkHideCeilTiles.checked);
      var isCut = !!(chkCutWall && chkCutWall.checked);
      var cutH = rangeCutHeight ? Number(rangeCutHeight.value) / 100 : 1.15;
      var wallBlocksCeilT1 = isCut && (cutH < 2.95);
      var activeCeilT1 = showCeilingT1 && showArch && !wallBlocksCeilT1;

      if (g.ceilT1GridGroup) g.ceilT1GridGroup.visible = activeCeilT1;
      if (g.ceilT1TilesGroup) g.ceilT1TilesGroup.visible = activeCeilT1 && !hideCeilTiles;

      if (quickCeilingT1) {
        quickCeilingT1.classList.toggle('btn-active', showT1 && activeCeilT1);
        quickCeilingT1.textContent = (showCeilingT1 && !wallBlocksCeilT1) ? '🏁 Trần giả T1 (3m)' : '⬜ Đã ẩn Trần T1';
      }
      if (g.beamsCeilDimsGroup) {
        g.beamsCeilDimsGroup.visible = !!(g.structBeamsT2Group && g.structBeamsT2Group.visible && g.ceilT1GridGroup && g.ceilT1GridGroup.visible);
      }
      return { showCeilingT1: showCeilingT1, wallBlocksCeilT1: wallBlocksCeilT1 };
    }

    function applyXrayMode() {
      var isXray = !!(chkXray && chkXray.checked);
      var isFloorXray = !!(chkFloorXray && chkFloorXray.checked);
      var anySlabXray = isFloorXray || isXray;
      var xrayVal = rangeWallXray ? Number(rangeWallXray.value) / 100 : (ns.CONSTS.XRAY_DEFAULT_OPACITY || 0.11);
      var floorXrayVal = rangeFloorXray ? Number(rangeFloorXray.value) / 100 : 0.10;
      if (valWallXray) valWallXray.textContent = Math.round(xrayVal * 100) + '%';
      if (valFloorXray) valFloorXray.textContent = Math.round(floorXrayVal * 100) + '%';

      // Tường, mái, cầu thang & rèm: CHỈ trong suốt khi bật "👻 Xuyên thấu"
      var opWall = isXray ? xrayVal : 1.0;
      var opCurtain = isXray ? Math.max(0.05, xrayVal * 0.70) : 1.0;
      // Sàn, nền BTCT, sàn WC, sàn ban công, tấm trần thả & mặt đất: trong suốt khi bật "🔍 Xuyên thấu sàn" HOẶC "👻 Xuyên thấu"
      var opSlab = isFloorXray ? floorXrayVal : (isXray ? Math.max(0.06, xrayVal * 0.92) : 1.0);
      var opGround = anySlabXray ? Math.min(0.12, opSlab) : 1.0;

      [
        mats.wallOuter, mats.wallInner, mats.backsplashGlass, mats.shutterGray,
        mats.stairConcrete, mats.stairRiser, mats.treadCream, mats.treadWood, mats.treadGray,
        mats.roofSheet, mats.roofRib
      ].forEach(function (m) {
        if (!m) return;
        m.transparent = isXray;
        m.opacity = opWall;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      [mats.floorTile, mats.woodFloor, mats.balconyTile, mats.wcTile, mats.concrete, mats.ceilTile].forEach(function (m) {
        if (!m) return;
        m.transparent = anySlabXray;
        m.opacity = opSlab;
        m.depthWrite = !anySlabXray;
        m.needsUpdate = true;
      });
      [mats.curtain, mats.curtainFoldDark].forEach(function (m) {
        if (!m) return;
        m.transparent = isXray;
        m.opacity = opCurtain;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      mats.ground.transparent = anySlabXray;
      mats.ground.opacity = opGround;
      mats.ground.depthWrite = !anySlabXray;
      mats.ground.needsUpdate = true;

      // Ẩn đường viền cạnh của các tấm trần thả khi xuyên thấu để không bị rối lưới kép (khung xương ceilTee vẫn hiện rõ!)
      [g.ceilT1TilesGroup, g.ceilTilesGroup].forEach(function (tg) {
        if (!tg) return;
        tg.traverse(function (o) {
          if (o.isLineSegments) o.visible = !anySlabXray;
        });
      });

      if (h.wallEdgeMat) {
        var baseEdge = rangeEdges ? Number(rangeEdges.value) / 100 : 0.50;
        h.wallEdgeMat.opacity = isXray ? 0.18 : Math.min(0.92, baseEdge + 0.22);
      }

      if (quickXray) quickXray.classList.toggle('btn-active', isXray);
      if (quickFloorXray) quickFloorXray.classList.toggle('btn-active', isFloorXray);
      if (ns.viewState) ns.viewState.scheduleSave(100);
    }

    if (rangeWallXray) {
      rangeWallXray.addEventListener('input', applyXrayMode);
    }
    if (rangeFloorXray) {
      rangeFloorXray.addEventListener('input', applyXrayMode);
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
      var showBeamsT2 = !!(chkBeamsT2 && chkBeamsT2.checked);
      var showUnderTanks = !chkUnderTanks || chkUnderTanks.checked;
      var showArch = !chkArch || chkArch.checked;
      var showStair = !chkStair || chkStair.checked;
      var showCeilingT2 = !chkCeilingT2 || chkCeilingT2.checked;
      var hideCeilTiles = !!(chkHideCeilTiles && chkHideCeilTiles.checked);
      var t1CeilState = syncCeilingT1State();
      var showCeilingT1 = t1CeilState.showCeilingT1;
      var wallBlocksCeilT1 = t1CeilState.wallBlocksCeilT1;
      var showRoofFrame = !!(chkRoofFrame && chkRoofFrame.checked);
      var showMep = !!(chkMep && chkMep.checked);
      var showHvac = !chkHvac || chkHvac.checked;
      var showElec = !chkElec || chkElec.checked;
      var showElecRoutes = !!(chkElecRoutes && chkElecRoutes.checked);
      var showCctv = !chkCctv || chkCctv.checked;
      var showSanitary = !chkSanitary || chkSanitary.checked;
      var showFurniture = !chkFurniture || chkFurniture.checked;
      var showKitchen = (!chkKitchen || chkKitchen.checked) && showFurniture;
      var showCurtains = !chkCurtains || chkCurtains.checked;
      var showBamboo = !!(chkBamboo && chkBamboo.checked);

      g.floor1Group.visible = showT1;
      g.floor2Group.visible = showT2;
      g.axesGroup.visible = !!(chkAxes && chkAxes.checked);

      // 1. Kết cấu (Tách riêng Kết cấu T1, Kết cấu T2 & Hệ Dầm Đỡ Sàn T2 để soi khe hở trần giả T1) & 2 Bể ngầm
      g.structExistGroup.visible = showExist;
      g.structAddedGroup.visible = showAdded;
      if (g.structAddedT1Group) g.structAddedT1Group.visible = showAdded && showT1;
      if (g.structAddedT2Group) g.structAddedT2Group.visible = showAdded && showStructT2;
      if (g.structBeamsT2Group) g.structBeamsT2Group.visible = showBeamsT2 || (showAdded && showStructT2);
      if (g.beamsCeilDimsGroup) {
        g.beamsCeilDimsGroup.visible = !!(g.structBeamsT2Group && g.structBeamsT2Group.visible && g.ceilT1GridGroup && g.ceilT1GridGroup.visible);
      }
      if (g.underTanksGroup) g.underTanksGroup.visible = showUnderTanks && showT1;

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

      // 3. Phần Cơ (Cấp thoát nước, Bể ngầm, Bể phốt & 3 Công tơ nước) — Tự động bật/tắt theo Tầng 1 & Tầng 2!
      g.mepGroup.visible = showMep;
      if (g.mepT1Group) g.mepT1Group.visible = showMep && showT1;
      if (g.mepT2Group) g.mepT2Group.visible = showMep && showT2;
      if (g.mepUnderSlabT2Group) g.mepUnderSlabT2Group.visible = showMep && (showT2 || showBeamsT2);
      g.mechT1Group.visible = showMep && showT1;
      g.mechT2Group.visible = showMep && showT2;
      g.wc2TankGroup.visible = !hideWc2Roof;
      g.slopesT1Group.visible = showMep && showSlopes;
      g.slopesT2Group.visible = showMep && showSlopes;

      // 3b. Nhóm Thông gió & Điều hòa (HVAC: Toàn bộ Ống hút mùi 3 Nhà vệ sinh Ø110, Quạt hút đồng trục, Ống hút mùi Bếp & 2 Bộ Điều hòa Không khí)
      if (g.hvacT1Group) g.hvacT1Group.visible = showHvac;
      if (g.hvacT2Group) g.hvacT2Group.visible = showHvac;
      if (g.exhaustT1Group) g.exhaustT1Group.visible = showHvac;
      if (g.exhaustT2Group) g.exhaustT2Group.visible = showHvac;

      // 4. Phần Điện (MSB-T1 khoang C6–CB1, 3 Công tơ phòng CT-T1/P1/P2, Bình NL, Đèn, Chống sét), Dây dẫn điện & Camera An ninh PoE — Đồng bộ theo Tầng 1 & Tầng 2!
      g.elecT1Group.visible = showElec && showT1;
      g.elecT2Group.visible = showElec && showT2;
      if (g.elecRoofLightningGroup) g.elecRoofLightningGroup.visible = showElec && showT2 && (showRoof || showRoofFrame);
      if (g.elecNetT1Group) g.elecNetT1Group.visible = showElecRoutes && showT1;
      if (g.elecNetT2Group) g.elecNetT2Group.visible = showElecRoutes && showT2;
      g.elecRoutesGroup.visible = showElecRoutes;
      if (g.elecRoutesT1Group) g.elecRoutesT1Group.visible = showElecRoutes && showT1;
      if (g.elecRoutesT2Group) g.elecRoutesT2Group.visible = showElecRoutes && showT2;
      if (g.cctvGroup) g.cctvGroup.visible = showCctv;
      if (g.cctvT1Group) g.cctvT1Group.visible = showCctv && showT1;
      if (g.cctvT2Group) g.cctvT2Group.visible = showCctv && showT2;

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

      // 7. Kích thước & Nhãn 3D (Tự động bật/tắt theo Tầng 1 & Tầng 2)
      var showAnyTechLabel = showExist || showAdded || showMep || showHvac || showElecRoutes || showCctv;
      g.structMepLabelsGroup.visible = showDims && showAnyTechLabel;
      if (refs.structLabelsGroup) refs.structLabelsGroup.visible = showExist || showAdded;
      if (refs.structLabelsT1Group) refs.structLabelsT1Group.visible = (showExist || showAdded) && showT1;
      if (refs.structLabelsT2Group) refs.structLabelsT2Group.visible = showAdded && showStructT2;
      if (refs.balcPostStructDimsGroup) refs.balcPostStructDimsGroup.visible = !!(showAdded && showStructT2 && !(showT2 && showArch));
      if (refs.mepLabelsGroup) refs.mepLabelsGroup.visible = showMep;
      if (refs.mepLabelsT1Group) refs.mepLabelsT1Group.visible = showMep && showT1;
      if (refs.mepLabelsT2Group) refs.mepLabelsT2Group.visible = showMep && showT2;
      if (refs.mepLabelsUnderT2Group) refs.mepLabelsUnderT2Group.visible = showMep && (showT2 || showBeamsT2);
      if (refs.hvacLabelsGroup) refs.hvacLabelsGroup.visible = showHvac;
      if (refs.hvacLabelsT1Group) refs.hvacLabelsT1Group.visible = showHvac && showT1;
      if (refs.hvacLabelsT2Group) refs.hvacLabelsT2Group.visible = showHvac && showT2;
      if (refs.elecLabelsGroup) refs.elecLabelsGroup.visible = showElecRoutes;
      if (refs.elecLabelsT1Group) refs.elecLabelsT1Group.visible = showElecRoutes && showT1;
      if (refs.elecLabelsT2Group) refs.elecLabelsT2Group.visible = showElecRoutes && showT2;
      if (refs.cctvLabelsGroup) refs.cctvLabelsGroup.visible = showCctv;
      if (refs.cctvLabelsT1Group) refs.cctvLabelsT1Group.visible = showCctv && showT1;
      if (refs.cctvLabelsT2Group) refs.cctvLabelsT2Group.visible = showCctv && showT2;
      g.dimsT1Group.visible = showDims && showArch;
      g.dimsT2Group.visible = showDims && showArch;
      if (refs.cardStair) refs.cardStair.visible = showStair;
      g.dimsT2HomeGroup.visible = showDims && showArch && showFurniture && (ctx.state.currentAppMode === 'home');

      var curFloorPresetKey = '';
      if (showT1 && showT2 && showRoof) curFloorPresetKey = 'all';
      else if (showT1 && showT2 && !showRoof) curFloorPresetKey = 'noroof';
      else if (showT1 && !showT2 && !showRoof) curFloorPresetKey = 'onlyT1';
      else if (!showT1 && showT2 && !showRoof) curFloorPresetKey = 'onlyT2';
      floorPresetBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-floor-preset') === curFloorPresetKey);
      });

      if (quickStruct) quickStruct.classList.toggle('btn-active', showExist || showAdded);
      if (quickBeamsT2) quickBeamsT2.classList.toggle('btn-active', showBeamsT2 || (showAdded && showStructT2));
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
        var isT1Grid = !!(showT1 && showCeilingT1 && !wallBlocksCeilT1 && hideCeilTiles);
        var isT2Grid = !!(showT2 && showCeilingT2 && hideCeilTiles);
        quickCeilGrid.classList.toggle('btn-active', isT1Grid || isT2Grid);
      }
      if (quickRoof) quickRoof.classList.toggle('btn-active', showRoof);
      if (quickRoofFrame) quickRoofFrame.classList.toggle('btn-active', showRoofFrame && !showRoof);
      if (quickTank1500) quickTank1500.classList.toggle('btn-active', showT2 && !hideWc2Roof);
      if (quickMep) quickMep.classList.toggle('btn-active', showMep);
      if (quickHvac) quickHvac.classList.toggle('btn-active', showHvac);
      if (quickElec) quickElec.classList.toggle('btn-active', showElec);
      if (quickElecRoutes) quickElecRoutes.classList.toggle('btn-active', showElecRoutes);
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
      if (refs.syncNightLighting) refs.syncNightLighting();
      if (refs.rebuildSwitchTrace) refs.rebuildSwitchTrace();

      var tagEls = refs.tagEls || [];
      for (var i = 0; i < tagEls.length; i++) {
        tagEls[i].style.display = showLabels ? 'block' : 'none';
      }
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    function applyFloorPreset(preset, resetTechLayers) {
      var shouldResetTech = (resetTechLayers !== false);
      var keepFloorXray = !!(chkFloorXray && chkFloorXray.checked);
      floorPresetBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-floor-preset') === preset);
      });
      if (preset === 'all') {
        if (chkT1) chkT1.checked = true;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = true;
        if (chkRoofFrame) chkRoofFrame.checked = true;
        if (shouldResetTech) {
          if (chkElecRoutes) chkElecRoutes.checked = false;
          if (chkMep) chkMep.checked = keepFloorXray;
        }
      } else if (preset === 'noroof') {
        // Khi ấn "Cả Tầng 1 + Tầng 2": TỰ ĐỘNG BỎ TRẦN GIẢ T2 để xem trọn Kiến trúc & Nội thất 2 tầng (giữ nguyên Cơ/Dây điện nếu người dùng đang bật)
        if (chkT1) chkT1.checked = true;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = false;
        if (chkRoofFrame) chkRoofFrame.checked = false;
        if (chkCeilingT2) chkCeilingT2.checked = false;
        if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
        if (shouldResetTech) {
          if (chkElecRoutes) chkElecRoutes.checked = false;
          if (chkMep) chkMep.checked = keepFloorXray;
        }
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
        if (shouldResetTech) {
          if (chkElecRoutes) chkElecRoutes.checked = false;
          if (chkMep) chkMep.checked = keepFloorXray;
        }
      } else if (preset === 'onlyT2') {
        // Khi ấn "Chỉ xem Tầng 2": BỎ MÁI TÔN, KHUNG SẮT, TRẦN GIẢ nhưng VẪN HIỆN TÉC 1500L (giữ nguyên Cơ/Dây điện nếu người dùng đang bật)
        if (chkT1) chkT1.checked = false;
        if (chkT2) chkT2.checked = true;
        if (chkRoof) chkRoof.checked = false;
        if (chkRoofFrame) chkRoofFrame.checked = false;
        if (chkCeilingT2) chkCeilingT2.checked = false;
        if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
        if (chkStructExist) chkStructExist.checked = false;
        if (chkStructAdded) chkStructAdded.checked = false;
        if (shouldResetTech) {
          if (chkElecRoutes) chkElecRoutes.checked = false;
          if (chkMep) chkMep.checked = keepFloorXray;
        }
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
        applyFloorPreset(btn.getAttribute('data-floor-preset'), false);
      });
    });

    [
      chkT1, chkT2, chkRoof, chkAxes, chkLabels, chkAuto, chkHideWc2Roof,
      chkDims, chkSlopes, chkStructExist, chkStructAdded, chkStructT2, chkBeamsT2, chkUnderTanks, chkArch, chkStair,
      chkCeilingT1, chkCeilingT2, chkHideCeilTiles, chkRoofFrame,
      chkMep, chkHvac, chkElec, chkElecRoutes, chkCctv, chkSanitary, chkFurniture, chkKitchen, chkCurtains, chkBamboo, chkXray
    ].forEach(function (el) {
      if (el) el.addEventListener('change', syncVisibility);
    });

    if (quickUnderTanks) {
      quickUnderTanks.addEventListener('click', function () {
        if (chkUnderTanks) {
          chkUnderTanks.checked = !chkUnderTanks.checked;
          if (chkUnderTanks.checked && chkT1 && !chkT1.checked) chkT1.checked = true;
        }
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
    if (quickCeilingT1) {
      quickCeilingT1.addEventListener('click', function () {
        var isCut = !!(chkCutWall && chkCutWall.checked);
        var cutH = rangeCutHeight ? Number(rangeCutHeight.value) / 100 : 1.15;
        var wallBlocks = isCut && (cutH < 2.95);
        var currentlyVisible = !!(chkT1 && chkT1.checked && (!chkCeilingT1 || chkCeilingT1.checked) && !wallBlocks);
        if (currentlyVisible) {
          if (chkCeilingT1) chkCeilingT1.checked = false;
        } else {
          if (chkT1) chkT1.checked = true;
          if (chkCeilingT1) chkCeilingT1.checked = true;
          if (wallBlocks && chkCutWall) {
            chkCutWall.checked = false;
            applyWallCut();
          }
        }
        syncVisibility();
      });
    }
    if (quickBeamsT2) {
      quickBeamsT2.addEventListener('click', function () {
        var nextState = !(chkBeamsT2 && chkBeamsT2.checked);
        if (chkBeamsT2) chkBeamsT2.checked = nextState;
        if (nextState) {
          var isT1Only = !!(chkT1 && chkT1.checked && (!chkT2 || !chkT2.checked));
          var isCut = !!(chkCutWall && chkCutWall.checked);
          var cutH = rangeCutHeight ? Number(rangeCutHeight.value) / 100 : 1.15;
          if (isT1Only && isCut && cutH < 2.95) {
            if (rangeCutHeight) rangeCutHeight.value = '295';
            applyWallCut();
          }
          if (chkCeilingT1) chkCeilingT1.checked = true;
        }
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
        var isT1Visible = !!(chkT1 && chkT1.checked);
        var isT2Visible = !!(chkT2 && chkT2.checked);
        var isCut = !!(chkCutWall && chkCutWall.checked);
        var cutH = rangeCutHeight ? Number(rangeCutHeight.value) / 100 : 1.15;
        var wallBlocksT1 = isCut && (cutH < 2.95);
        var isT1GridOnly = !!(isT1Visible && !isT2Visible && (!chkCeilingT1 || chkCeilingT1.checked) && !wallBlocksT1 && chkHideCeilTiles && chkHideCeilTiles.checked);
        var isT2GridOnly = !!(isT2Visible && chkCeilingT2 && chkCeilingT2.checked && chkHideCeilTiles && chkHideCeilTiles.checked);

        if (isT1GridOnly || isT2GridOnly) {
          chkHideCeilTiles.checked = false;
        } else if (isT1Visible && !isT2Visible) {
          if (chkCeilingT1) chkCeilingT1.checked = true;
          if (wallBlocksT1 && chkCutWall) {
            chkCutWall.checked = false;
            applyWallCut();
          }
          if (chkHideCeilTiles) chkHideCeilTiles.checked = true;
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
    if (quickElecRoutes) {
      quickElecRoutes.addEventListener('click', function () {
        if (chkElecRoutes) chkElecRoutes.checked = !chkElecRoutes.checked;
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
    if (chkFloorXray) {
      chkFloorXray.addEventListener('change', function () {
        if (chkFloorXray.checked && chkMep && !chkMep.checked) chkMep.checked = true;
        syncVisibility();
      });
    }
    if (quickFloorXray) {
      quickFloorXray.addEventListener('click', function () {
        if (chkFloorXray) {
          chkFloorXray.checked = !chkFloorXray.checked;
          if (chkFloorXray.checked && chkMep && !chkMep.checked) chkMep.checked = true;
        }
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
    var currentFloorStone = 'cream';
    function applyFloorStone(key) {
      var k = stoneTexMap[key] ? key : 'cream';
      currentFloorStone = k;
      var tex = stoneTexMap[k];
      if (tex && mats.floorTile) {
        mats.floorTile.map = tex;
        mats.floorTile.needsUpdate = true;
      }
      stoneBtns.forEach(function (b) { b.classList.toggle('btn-active', b.getAttribute('data-floor-stone') === k); });
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }
    stoneBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFloorStone(btn.getAttribute('data-floor-stone'));
      });
    });

    // Đổi màu mặt bậc cầu thang
    var treadBtns = document.querySelectorAll('.tread-btn');
    var treadMatMap = { cream: mats.treadCream, wood: mats.treadWood, gray: mats.treadGray };
    var currentStairTread = 'cream';
    function applyStairTread(key) {
      var k = treadMatMap[key] ? key : 'cream';
      currentStairTread = k;
      var mat = treadMatMap[k] || mats.treadCream;
      var treads = refs.stairTreadMeshes || [];
      for (var i = 0; i < treads.length; i++) {
        treads[i].material = mat;
      }
      treadBtns.forEach(function (b) { b.classList.toggle('btn-active', b.getAttribute('data-tread') === k); });
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }
    treadBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyStairTread(btn.getAttribute('data-tread'));
      });
    });

    // Chuyển đổi 2 phương án Bồn nước Tân Á trên nóc WC Phòng 1 T2 (1500L F1140 vs 1200N Ø980)
    var tankOptBtns = document.querySelectorAll('.tank-opt-btn');
    var tankOptDesc = document.getElementById('tank-opt-desc');
    var tankOptTexts = {
      '1500': 'PA1 1500L (F1140): Ø1.140 · 1.525×1.200×1.360 mm · Nặng ~1,55 tấn · Hở kèo 34cm / Hở tôn 48cm · Hông thoáng 14cm.',
      '1200': 'PA2 1200L (1200N Ø980): Ø980 · 1.445×1.020×1.195 mm · Nặng ~1,24 tấn · Hở kèo 50,5cm / Hở tôn 65cm · Hông phải thoáng tới 31cm!'
    };
    function applyTankOption(opt, focusCamera) {
      var is1200 = (String(opt) === '1200');
      var key = is1200 ? '1200' : '1500';
      ctx.state.tankOption = key;
      var tOpts = refs.tankOptions || {};
      if (tOpts.tank1500Group) tOpts.tank1500Group.visible = !is1200;
      if (tOpts.tank1200Group) tOpts.tank1200Group.visible = is1200;
      if (tOpts.mepTank1500Group) tOpts.mepTank1500Group.visible = !is1200;
      if (tOpts.mepTank1200Group) tOpts.mepTank1200Group.visible = is1200;
      if (tOpts.elecFloat1500Group) tOpts.elecFloat1500Group.visible = !is1200;
      if (tOpts.elecFloat1200Group) tOpts.elecFloat1200Group.visible = is1200;
      if (tOpts.tank1500LabelGroup) tOpts.tank1500LabelGroup.visible = !is1200;
      if (tOpts.tank1200LabelGroup) tOpts.tank1200LabelGroup.visible = is1200;
      if (tOpts.tank1500DimGroup) tOpts.tank1500DimGroup.visible = !is1200;
      if (tOpts.tank1200DimGroup) tOpts.tank1200DimGroup.visible = is1200;

      tankOptBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-tank-opt') === key);
      });
      if (tankOptDesc) tankOptDesc.textContent = tankOptTexts[key] || '';

      if (focusCamera) {
        var needFocus = !((chkT2 && chkT2.checked) && (!chkHideWc2Roof || !chkHideWc2Roof.checked));
        if (needFocus) {
          if (chkT2) chkT2.checked = true;
          if (chkHideWc2Roof) chkHideWc2Roof.checked = false;
          if (chkCeilingT2) chkCeilingT2.checked = false;
          if (chkRoof) chkRoof.checked = false;
          if (chkRoofFrame) chkRoofFrame.checked = true;
          camState.desiredTarget.set(3.56, 5.85, 1.15);
          camState.desiredSpherical.set(4.8, 0.98, 0.56);
        }
      }
      syncVisibility();
    }
    tankOptBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyTankOption(btn.getAttribute('data-tank-opt'), true);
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

    function applyAppMode(mode, preserveFurnitureChk) {
      var mKey = modeTexts[mode] ? mode : 'home';
      ctx.state.currentAppMode = mKey;
      if (!preserveFurnitureChk && chkFurniture && !chkFurniture.checked) chkFurniture.checked = true;
      var m = refs.modes;
      m.t1HomeGroup.visible = (mKey === 'home');
      m.t2HomeGroup.visible = (mKey === 'home');
      m.t1CafeGroup.visible = (mKey === 'cafe');
      m.t2CafeGroup.visible = (mKey === 'cafe');
      m.t1OfficeGroup.visible = (mKey === 'office');
      m.t2OfficeGroup.visible = (mKey === 'office');
      if (m.t2KitchenStubsGroup) m.t2KitchenStubsGroup.visible = (mKey !== 'home');
      if (modeDesc) modeDesc.textContent = modeTexts[mKey] || '';
      modeBtns.forEach(function (b) { b.classList.toggle('btn-active', b.getAttribute('data-mode') === mKey); });
      syncVisibility();
    }
    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { applyAppMode(btn.getAttribute('data-mode')); });
    });

    // Đóng / Mở hệ cửa (Tổng hợp + Tách riêng 3 nhóm: Cửa WC, Cửa chính & Cửa đi, Cửa sổ)
    var btnDoors = document.getElementById('btn-toggle-doors');
    var btnWcDoors = document.getElementById('btn-toggle-wc-doors');
    var btnMainDoors = document.getElementById('btn-toggle-main-doors');
    var btnWindows = document.getElementById('btn-toggle-windows');

    function syncDoorsUI() {
      var wcOpen = ctx.state.wcDoorsTarget > 0.5;
      var mainOpen = ctx.state.mainDoorsTarget > 0.5;
      var winOpen = ctx.state.windowsTarget > 0.5;
      var allOpen = wcOpen && mainOpen && winOpen;
      var anyOpen = wcOpen || mainOpen || winOpen;
      ctx.state.doorsOpenTarget = anyOpen ? 1 : 0;

      if (quickDoorsAll) {
        quickDoorsAll.classList.toggle('btn-active', allOpen);
        quickDoorsAll.setAttribute('aria-pressed', anyOpen ? 'true' : 'false');
        quickDoorsAll.textContent = allOpen
          ? '🚪 Tất cả cửa: Mở'
          : (anyOpen ? '🚪 Tất cả cửa: Một phần' : '🚪 Tất cả cửa: Đóng');
      }
      if (quickDoorsWc) {
        quickDoorsWc.classList.toggle('btn-active', wcOpen);
        quickDoorsWc.setAttribute('aria-pressed', wcOpen ? 'true' : 'false');
        quickDoorsWc.textContent = wcOpen ? '🚽 Cửa WC: Mở' : '🚽 Cửa WC: Đóng';
      }
      if (quickDoorsMain) {
        quickDoorsMain.classList.toggle('btn-active', mainOpen);
        quickDoorsMain.setAttribute('aria-pressed', mainOpen ? 'true' : 'false');
        quickDoorsMain.textContent = mainOpen ? '🚪 Cửa chính: Mở' : '🚪 Cửa chính: Đóng';
      }
      if (quickWindows) {
        quickWindows.classList.toggle('btn-active', winOpen);
        quickWindows.setAttribute('aria-pressed', winOpen ? 'true' : 'false');
        quickWindows.textContent = winOpen ? '🪟 Cửa sổ: Mở' : '🪟 Cửa sổ: Đóng';
      }
      if (btnDoors) {
        btnDoors.setAttribute('aria-pressed', anyOpen ? 'true' : 'false');
        btnDoors.textContent = anyOpen
          ? '🚪 Đóng tất cả cửa (WC · Cửa chính · Cửa sổ)'
          : '🚪 Mở tất cả cửa (WC · Cửa chính · Cửa sổ)';
      }
      if (btnWcDoors) {
        btnWcDoors.classList.toggle('btn-active', wcOpen);
        btnWcDoors.setAttribute('aria-pressed', wcOpen ? 'true' : 'false');
        btnWcDoors.textContent = wcOpen ? '🚽 WC: Mở' : '🚽 WC: Đóng';
      }
      if (btnMainDoors) {
        btnMainDoors.classList.toggle('btn-active', mainOpen);
        btnMainDoors.setAttribute('aria-pressed', mainOpen ? 'true' : 'false');
        btnMainDoors.textContent = mainOpen ? '🚪 Chính: Mở' : '🚪 Chính: Đóng';
      }
      if (btnWindows) {
        btnWindows.classList.toggle('btn-active', winOpen);
        btnWindows.setAttribute('aria-pressed', winOpen ? 'true' : 'false');
        btnWindows.textContent = winOpen ? '🪟 Sổ: Mở' : '🪟 Sổ: Đóng';
      }
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    function setWcDoorsState(openBool) {
      ctx.state.wcDoorsTarget = openBool ? 1 : 0;
      syncDoorsUI();
    }
    function setMainDoorsState(openBool) {
      ctx.state.mainDoorsTarget = openBool ? 1 : 0;
      syncDoorsUI();
    }
    function setWindowsState(openBool) {
      ctx.state.windowsTarget = openBool ? 1 : 0;
      syncDoorsUI();
    }
    function setDoorsState(openBool) {
      var val = openBool ? 1 : 0;
      ctx.state.wcDoorsTarget = val;
      ctx.state.mainDoorsTarget = val;
      ctx.state.windowsTarget = val;
      syncDoorsUI();
    }

    function toggleAllDoors() {
      var anyOpen = (ctx.state.wcDoorsTarget > 0.5) || (ctx.state.mainDoorsTarget > 0.5) || (ctx.state.windowsTarget > 0.5);
      setDoorsState(!anyOpen);
    }
    if (btnDoors) btnDoors.addEventListener('click', toggleAllDoors);
    if (quickDoorsAll) quickDoorsAll.addEventListener('click', toggleAllDoors);
    if (btnWcDoors) btnWcDoors.addEventListener('click', function () { setWcDoorsState(ctx.state.wcDoorsTarget < 0.5); });
    if (quickDoorsWc) quickDoorsWc.addEventListener('click', function () { setWcDoorsState(ctx.state.wcDoorsTarget < 0.5); });
    if (btnMainDoors) btnMainDoors.addEventListener('click', function () { setMainDoorsState(ctx.state.mainDoorsTarget < 0.5); });
    if (quickDoorsMain) quickDoorsMain.addEventListener('click', function () { setMainDoorsState(ctx.state.mainDoorsTarget < 0.5); });
    if (btnWindows) btnWindows.addEventListener('click', function () { setWindowsState(ctx.state.windowsTarget < 0.5); });
    if (quickWindows) quickWindows.addEventListener('click', function () { setWindowsState(ctx.state.windowsTarget < 0.5); });

    // 12 Góc nhìn nhanh
    var camPresets = ns.ui.CAM_PRESETS;
    var camBtns = document.querySelectorAll('.cam-btn');
    var activeCamKey = '';
    function applyCamPreset(camKey) {
      var p = camPresets[camKey];
      if (!p) return;
      activeCamKey = camKey;
      camBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-cam') === camKey);
      });
      camState.desiredTarget.set(p.t[0], p.t[1], p.t[2]);
      camState.desiredSpherical.set(p.r, p.phi, p.theta);
      if (chkFloorXray) chkFloorXray.checked = !!p.floorXray;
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
      if (typeof p.beamsT2 === 'boolean' && chkBeamsT2) {
        chkBeamsT2.checked = p.beamsT2;
      } else if (p.preset === 'onlyT1' && chkBeamsT2) {
        chkBeamsT2.checked = false;
      }
      if (typeof p.ceilT1 === 'boolean' && chkCeilingT1) chkCeilingT1.checked = p.ceilT1;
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
      if (typeof p.mainDoors === 'boolean') setMainDoorsState(p.mainDoors);
      if (typeof p.shutterRatio === 'number' && typeof setShutterTargetRatio === 'function') {
        setShutterTargetRatio(p.shutterRatio, false);
      }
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
    }
    camBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyCamPreset(btn.getAttribute('data-cam'));
      });
    });

    // Thanh trượt & Nút bấm tự động Cửa cuốn cửa chính (3,60 m), Mành tre & Rèm cửa xếp ly 3D
    var rangeShutter = document.getElementById('range-shutter');
    var valShutter = document.getElementById('val-shutter');
    var btnShutter = document.getElementById('btn-toggle-shutter');
    var shutterPresetBtns = document.querySelectorAll('.shutter-preset-btn');
    var btnInspectGlassDoor = document.getElementById('btn-inspect-glass-door');

    function syncShutterUI(v) {
      var pct = Math.round(v * 100);
      if (rangeShutter) rangeShutter.value = String(pct);
      if (valShutter) valShutter.textContent = pct + '%';
      if (btnShutter) {
        btnShutter.textContent = (v > 0.65)
          ? '🕹️ Bấm Kéo hết Cửa cuốn tự động (0%)'
          : '🕹️ Bấm Đóng kín Cửa cuốn tự động (100%)';
      }
      if (quickShutterUp) {
        quickShutterUp.classList.toggle('btn-active', pct <= 2);
      }
      if (quickShutter) {
        quickShutter.classList.toggle('btn-active', pct >= 98);
        quickShutter.textContent = (v > 0.65)
          ? ('⬆️ Kéo hết (' + pct + '%)')
          : ('⬇️ Hạ kín (' + pct + '%)');
      }
      shutterPresetBtns.forEach(function (b) {
        var targetPct = Number(b.getAttribute('data-shutter-preset'));
        b.classList.toggle('btn-active', Math.abs(pct - targetPct) <= 2);
      });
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
      if (ns.viewState) ns.viewState.scheduleSave(100);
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
    function setShutterTargetRatio(targetRatio, disableWallCut) {
      var clamped = Math.max(0, Math.min(1, targetRatio));
      if (chkT1 && !chkT1.checked) {
        chkT1.checked = true;
        syncVisibility();
      }
      if (disableWallCut && chkCutWall && chkCutWall.checked) {
        chkCutWall.checked = false;
        applyWallCut();
      }
      if (clamped > 0.5 && refs.shutterHeaderGroup) {
        refs.shutterHeaderGroup.visible = true;
      }
      if (refs.shutterMesh) {
        refs.shutterMesh.visible = true;
      }
      ctx.state.shutterCloseTarget = clamped;
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }
    function toggleRollingShutterFull() {
      var cur = ctx.state.shutterCloseCurrent;
      var nextTarget = (cur > 0.65) ? 0.0 : 1.0;
      setShutterTargetRatio(nextTarget, false);
    }
    function inspectFrontGlassDoor() {
      var curShutter = (typeof ctx.state.shutterCloseTarget === 'number')
        ? ctx.state.shutterCloseTarget
        : ctx.state.shutterCloseCurrent;
      if (activeCamKey !== 'frontGlassDoorT1' || curShutter > 0.02) {
        applyCamPreset('frontGlassDoorT1');
      } else {
        setMainDoorsState(ctx.state.mainDoorsTarget < 0.5);
      }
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
    if (quickShutterUp) {
      quickShutterUp.addEventListener('click', function () {
        setShutterTargetRatio(0.0, true);
      });
    }
    shutterPresetBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        var presetVal = Number(b.getAttribute('data-shutter-preset')) / 100;
        if (Number.isFinite(presetVal)) {
          setShutterTargetRatio(presetVal, true);
        }
      });
    });
    if (quickGlassDoorView) {
      quickGlassDoorView.addEventListener('click', inspectFrontGlassDoor);
    }
    if (btnInspectGlassDoor) {
      btnInspectGlassDoor.addEventListener('click', inspectFrontGlassDoor);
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
      if (ns.viewState) ns.viewState.scheduleSave(100);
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
      if (ns.viewState) ns.viewState.scheduleSave(100);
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
      var foundGang = null;
      while (cur && cur !== g.rootGroup) {
        if (foundGang === null && cur.userData && typeof cur.userData.switchGang === 'number') {
          foundGang = cur.userData.switchGang;
        }
        if (cur.userData && (cur.userData.partName || cur.userData.switchMeta || cur.userData.lightMeta)) {
          return {
            node: cur,
            name: cur.userData.partName || '',
            structMeta: cur.userData.structMeta || null,
            winMeta: cur.userData.winMeta || null,
            doorMeta: cur.userData.doorMeta || null,
            slabMeta: cur.userData.slabMeta || null,
            switchMeta: cur.userData.switchMeta || null,
            switchGang: foundGang,
            lightMeta: cur.userData.lightMeta || null
          };
        }
        if (cur === g.wc2TankGroup) return { node: obj.parent !== g.wc2TankGroup ? obj.parent : obj, name: 'Hạng mục Khu Téc nước Inox (1500L / 1200L)' };
        if (cur === g.cctvT1Group || cur === g.cctvT2Group || cur === g.cctvGroup) return { node: (obj.parent && obj.parent !== cur) ? obj.parent : obj, name: 'Hệ thống Camera An ninh PoE & Tủ NVR' };
        if (cur === g.sanT1Group) return { node: obj, name: 'Thiết bị vệ sinh WC Tầng 1' };
        if (cur === g.sanT2Group) return { node: obj, name: 'Thiết bị vệ sinh WC Tầng 2' };
        if (cur === g.furnT1Group) return { node: obj, name: 'Tủ bếp / Nội thất Tầng 1' };
        if (cur === g.furnT2Group) return { node: obj, name: 'Nội thất / Bếp Tầng 2' };
        if (cur === g.structExistGroup) return { node: obj, name: 'Kết cấu BTCT Đã đổ' };
        if (cur === g.structBeamsT2Group) return { node: obj, name: 'Hệ Dầm Đỡ Sàn Tầng 2 (BTCT cốt +3,60m)' };
        if (cur === g.structAddedGroup) return { node: obj, name: 'Dầm / Cột BTCT Bổ sung T2' };
        if (cur === g.roofFrameGroup) return { node: obj, name: 'Thanh vì kèo / Xà gồ sắt mái' };
        if (cur === g.roofSheetGroup) return { node: obj, name: 'Mái tôn / Máng xối / Cửa thăm mái' };
        if (cur === g.ceilT1TilesGroup || cur === g.ceilT1GridGroup) return { node: obj, name: 'Trần thả thạch cao kiểu tấm 600×600 Tầng 1 (+3,00 m)' };
        if (cur === g.ceilTilesGroup || cur === g.ceilGridGroup) return { node: obj, name: 'Trần giả thạch cao 600×600 T2' };
        if (cur === g.mepUnderSlabT2Group) return { node: obj, name: 'Đường ống thoát nước treo dưới đáy sàn T2' };
        if (cur === g.mepT1Group || cur === g.mepT2Group || cur === g.mepGroup || cur === g.mechT1Group || cur === g.mechT2Group) return { node: obj, name: 'Đường ống Cấp thoát nước' };
        if (cur === g.elecNetT1Group || cur === g.elecNetT2Group || cur === g.elecRoutesT1Group || cur === g.elecRoutesT2Group || cur === g.elecRoutesGroup) return { node: obj, name: 'Đường dây dẫn điện' };
        if (cur === g.elecRoofLightningGroup) return { node: obj, name: 'Hệ thống Chống sét mái tôn' };
        if (cur === g.elecT1Group || cur === g.elecT2Group) return { node: obj, name: 'Thiết bị Điện (Tủ, Công tơ, Đèn)' };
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

    function pickHitThroughTransparentFloor(hits) {
      if (!hits || !hits.length) return null;
      var passThrough = !!((chkFloorXray && chkFloorXray.checked) || (chkXray && chkXray.checked));
      if (!passThrough) return hits[0];
      var slabMats = [mats.floorTile, mats.woodFloor, mats.balconyTile, mats.wcTile, mats.concrete, mats.ceilTile];
      for (var i = 0; i < hits.length; i++) {
        var o = hits[i].object;
        if (o && slabMats.indexOf(o.material) === -1) return hits[i];
      }
      return hits[0];
    }

    renderer.domElement.addEventListener('mouseup', function (e) {
      if (e.button !== 2) return;
      if (Math.hypot(e.clientX - rDownX, e.clientY - rDownY) > 6) return; // Đang giữ chuột phải kéo xoay 3D -> không mở menu!
      var rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);

      var candidates = [];
      g.rootGroup.traverseVisible(function (o) {
        if (o.isMesh && (!o.material || o.material.visible !== false) && o.material !== mats.ground && o.parent !== g.axesGroup && o.parent !== g.dimsT1Group && o.parent !== g.dimsT2Group && o.parent !== g.structMepLabelsGroup) {
          candidates.push(o);
        }
      });
      var hits = raycaster.intersectObjects(candidates, false);
      if (!hits.length) {
        hideCtxMenu();
        return;
      }
      var chosenHit = pickHitThroughTransparentFloor(hits);
      var info = inferPartName(chosenHit.object);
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
          if (ns.viewState) ns.viewState.saveNow();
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
        if (ns.viewState) ns.viewState.saveNow();
        hideCtxMenu();
      });
    }
    if (badgeProgress) {
      badgeProgress.addEventListener('click', function () {
        if (hiddenParts.length > 0) {
          hiddenParts.forEach(function (hp) { hp.visible = true; });
          hiddenParts = [];
          updateProgressBadge();
          if (ns.viewState) ns.viewState.saveNow();
        }
      });
    }

    // CHẾ ĐỘ KÍCH CHUỘT / CHẠM VÀO ĐỐI TƯỢNG 3D ĐỂ HIỆN THẺ THÔNG TIN & KÝ HIỆU DẦM–CỘT ĐỒNG BỘ 2D
    var selectionHighlightGroup = new THREE.Group();
    selectionHighlightGroup.name = 'selectionHighlightGroup';
    scene.add(selectionHighlightGroup);
    var highlightLineMat = new THREE.LineBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.94,
      depthTest: false
    });

    function highlightSelectedNode(node) {
      while (selectionHighlightGroup.children.length > 0) {
        var oldChild = selectionHighlightGroup.children[0];
        selectionHighlightGroup.remove(oldChild);
        if (oldChild.geometry) oldChild.geometry.dispose();
      }
      if (!node) return;
      g.rootGroup.updateMatrixWorld(true);
      node.traverse(function (child) {
        if (child.isMesh && child.geometry && (!child.material || child.material.visible !== false)) {
          var edgesGeo = new THREE.EdgesGeometry(child.geometry, 18);
          var edgeLine = new THREE.LineSegments(edgesGeo, highlightLineMat);
          edgeLine.matrixAutoUpdate = false;
          edgeLine.matrix.copy(child.matrixWorld);
          edgeLine.renderOrder = 999;
          selectionHighlightGroup.add(edgeLine);
        }
      });
    }

    var clickTip = document.createElement('div');
    clickTip.id = 'click-part-tooltip';
    clickTip.style.cssText = 'display:none;position:fixed;z-index:65;max-width:min(360px,calc(100vw - 24px));background:rgba(255,255,255,0.97);backdrop-filter:blur(8px);border:2px solid #0d9488;border-radius:14px;padding:10px 30px 10px 12px;box-shadow:0 12px 28px rgba(15,23,42,0.24);pointer-events:auto;font-family:Inter,sans-serif;';
    var tipLine1 = document.createElement('div');
    tipLine1.style.cssText = 'font-size:12.5px;font-weight:800;color:#0f172a;line-height:1.3;';
    var tipLine2 = document.createElement('div');
    tipLine2.style.cssText = 'font-size:11.5px;font-weight:600;color:#0f766e;line-height:1.35;margin-top:2px;';

    // Khối hiển thị chuyên biệt cho Cấu kiện Kết cấu (Dầm – Cột – Giằng – Đài cọc) đồng bộ mã hiệu Bản vẽ 2D
    var tipStructBox = document.createElement('div');
    tipStructBox.style.cssText = 'display:none;font-size:11.5px;line-height:1.42;color:#1e293b;';
    var tipStructHeader = document.createElement('div');
    tipStructHeader.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;';
    var tipCodeBadge = document.createElement('span');
    tipCodeBadge.style.cssText = 'display:inline-block;padding:2px 8px;border-radius:7px;font-size:11.5px;font-weight:800;color:#fff;background:#d97706;letter-spacing:0.02em;';
    var tipKindText = document.createElement('span');
    tipKindText.style.cssText = 'font-size:12px;font-weight:800;color:#0f172a;';
    tipStructHeader.appendChild(tipCodeBadge);
    tipStructHeader.appendChild(tipKindText);
    var tipStructRows = document.createElement('div');
    tipStructRows.style.cssText = 'display:flex;flex-direction:column;gap:2.5px;border-top:1px solid #e2e8f0;padding-top:5px;';
    tipStructBox.appendChild(tipStructHeader);
    tipStructBox.appendChild(tipStructRows);

    function addStructRow(icon, label, value, colorHex) {
      var row = document.createElement('div');
      var lbl = document.createElement('span');
      lbl.textContent = icon + ' ' + label + ': ';
      lbl.style.cssText = 'font-weight:700;color:#475569;';
      var val = document.createElement('span');
      val.textContent = value;
      val.style.cssText = 'font-weight:600;color:' + (colorHex || '#0f172a') + ';';
      row.appendChild(lbl);
      row.appendChild(val);
      tipStructRows.appendChild(row);
    }

    var tipClose = document.createElement('button');
    tipClose.type = 'button';
    tipClose.textContent = '✕';
    tipClose.style.cssText = 'position:absolute;top:5px;right:7px;background:none;border:none;font-size:12px;font-weight:800;color:#64748b;cursor:pointer;padding:2px 4px;';
    tipClose.addEventListener('click', function () {
      clickTip.style.display = 'none';
      highlightSelectedNode(null);
      if (refs.clearSwitchTrace) refs.clearSwitchTrace();
    });
    clickTip.appendChild(tipLine1);
    clickTip.appendChild(tipLine2);
    clickTip.appendChild(tipStructBox);
    clickTip.appendChild(tipClose);
    document.body.appendChild(clickTip);

    function formatPartTwoLines(name, node) {
      var raw = (name || 'Chi tiết Công trình').trim();
      var parenIdx = raw.indexOf('(');
      if (parenIdx > 3) {
        var l1 = raw.slice(0, parenIdx).trim();
        var l2 = raw.slice(parenIdx).replace(/^\(|\)$/g, '').trim();
        return [l1, l2];
      }
      var dotIdx = raw.indexOf('·');
      if (dotIdx > 3) {
        return [raw.slice(0, dotIdx).trim(), raw.slice(dotIdx + 1).trim()];
      }
      var box = new THREE.Box3().setFromObject(node);
      var sz = new THREE.Vector3();
      box.getSize(sz);
      var dimStr = 'KT: ' + sz.x.toFixed(2).replace('.', ',') + ' × ' + sz.z.toFixed(2).replace('.', ',') + ' × C ' + sz.y.toFixed(2).replace('.', ',') + ' m';
      return [raw, dimStr];
    }

    var lDownX = 0, lDownY = 0, lDownBtn = -1;
    renderer.domElement.addEventListener('pointerdown', function (e) {
      lDownBtn = e.button;
      lDownX = e.clientX;
      lDownY = e.clientY;
    });
    function pickHitForLeftClick(hits) {
      if (!hits || !hits.length) return null;
      var passFloor = !!((chkFloorXray && chkFloorXray.checked) || (chkXray && chkXray.checked));
      var slabMats = [mats.floorTile, mats.woodFloor, mats.balconyTile, mats.wcTile, mats.concrete, mats.ceilTile];
      // Ưu tiên chọn công tắc xuyên qua kính / rèm nhựa PVC trong suốt (hoặc sàn khi bật xuyên thấu)
      for (var si = 0; si < hits.length; si++) {
        var so = hits[si].object;
        if (so && so.userData && so.userData.switchCode) {
          return hits[si];
        }
        var sm = so && so.material;
        var isTransparentPane = !!(sm && sm.transparent && typeof sm.opacity === 'number' && sm.opacity < 0.65);
        var isPassableSlab = passFloor && slabMats.indexOf(sm) !== -1;
        if (!isTransparentPane && !isPassableSlab) break;
      }
      return pickHitThroughTransparentFloor(hits);
    }

    renderer.domElement.addEventListener('pointerup', function (e) {
      if (lDownBtn !== 0 && e.pointerType === 'mouse') return;
      if (container.classList.contains('measure-mode')) return;
      if (Math.hypot(e.clientX - lDownX, e.clientY - lDownY) > 6) return;
      var rect = renderer.domElement.getBoundingClientRect();
      mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);
      var candidates = [];
      g.rootGroup.traverseVisible(function (o) {
        if (o.isMesh && o.material !== mats.ground && o.parent !== g.axesGroup && o.parent !== g.dimsT1Group && o.parent !== g.dimsT2Group && o.parent !== g.structMepLabelsGroup && o.parent !== g.cctvConesT1Group && o.parent !== g.cctvConesT2Group) {
          candidates.push(o);
        }
      });
      var hits = raycaster.intersectObjects(candidates, false);
      if (!hits.length) {
        clickTip.style.display = 'none';
        highlightSelectedNode(null);
        if (refs.clearSwitchTrace) refs.clearSwitchTrace();
        return;
      }
      var chosenLeftHit = pickHitForLeftClick(hits);
      var info = inferPartName(chosenLeftHit.object);
      if (info.switchMeta) {
        var swm = info.switchMeta;
        if (currentLightKey === 'night') {
          clickTip.style.display = 'none';
          highlightSelectedNode(info.node);
          if (refs.handle3DSwitchClick) refs.handle3DSwitchClick(swm, info.switchGang);
          return;
        }
        // Chế độ Ban ngày: hiện thẻ chi tiết công tắc + nút bật/tắt nhanh Hạt 1/Hạt 2 + tia nối đèn + nút vào Buổi tối!
        if (refs.selectAndTraceSwitch) refs.selectAndTraceSwitch(swm.code, 0);
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'CÔNG TẮC: ' + swm.code;
        tipCodeBadge.style.background = swm.isTwoWay ? '#0284c7' : '#d97706';
        clickTip.style.borderColor = swm.isTwoWay ? '#0284c7' : '#d97706';
        tipKindText.textContent = swm.title || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        addStructRow('🧭', 'Vị trí', swm.posDesc || '', '#334155');
        addStructRow('⚡', 'Át / Công tơ', (swm.breaker || '') + ' · ' + (swm.meter || ''), '#0f766e');
        (swm.gangs || []).forEach(function (gi) {
          var isOn = refs.isNightCircuitOn ? refs.isNightCircuitOn(gi.circuitId) : false;
          var btnRow = document.createElement('button');
          btnRow.type = 'button';
          btnRow.style.cssText = 'margin-top:4px;width:100%;text-align:left;padding:5px 8px;border-radius:9px;font-size:11px;font-weight:700;border:1px solid ' + (isOn ? '#f59e0b' : '#cbd5e1') + ';background:' + (isOn ? '#fef3c7' : '#f8fafc') + ';color:#0f172a;cursor:pointer;';
          btnRow.textContent = 'Hạt ' + gi.gang + (gi.isTwoWay ? ' (2C)' : '') + ': ' + gi.desc + ' [' + (isOn ? 'ĐANG BẬT' : 'ĐANG TẮT') + ']';
          btnRow.addEventListener('click', function () {
            if (refs.toggleSwitchGang) refs.toggleSwitchGang(swm.code, gi.gang);
            var nowOn = refs.isNightCircuitOn ? refs.isNightCircuitOn(gi.circuitId) : false;
            btnRow.style.borderColor = nowOn ? '#f59e0b' : '#cbd5e1';
            btnRow.style.background = nowOn ? '#fef3c7' : '#f8fafc';
            btnRow.textContent = 'Hạt ' + gi.gang + (gi.isTwoWay ? ' (2C)' : '') + ': ' + gi.desc + ' [' + (nowOn ? 'ĐANG BẬT' : 'ĐANG TẮT') + ']';
          });
          tipStructRows.appendChild(btnRow);
        });
        var nightBtnRow = document.createElement('button');
        nightBtnRow.type = 'button';
        nightBtnRow.style.cssText = 'margin-top:6px;width:100%;padding:6px 10px;border-radius:9px;font-size:11px;font-weight:800;border:1px solid #6366f1;background:#0f172a;color:#fde047;cursor:pointer;';
        nightBtnRow.textContent = '🌙 Chuyển sang Chế độ Buổi tối để thử sáng đèn';
        nightBtnRow.addEventListener('click', function () {
          clickTip.style.display = 'none';
          applyLightPreset('night');
          if (refs.selectAndTraceSwitch) refs.selectAndTraceSwitch(swm.code, 0);
        });
        tipStructRows.appendChild(nightBtnRow);
        highlightSelectedNode(info.node);
      } else if (info.lightMeta) {
        var lm = info.lightMeta;
        if (refs.selectAndTraceLight) refs.selectAndTraceLight(lm);
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'ĐÈN: ' + lm.code;
        tipCodeBadge.style.background = '#eab308';
        clickTip.style.borderColor = '#eab308';
        tipKindText.textContent = lm.title || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        addStructRow('💡', 'Loại đèn', lm.type || '', '#0f172a');
        addStructRow('🔘', 'Bật bởi', (lm.switchCodes || []).join(' ⇄ ') + ' (' + (lm.gangLabel || '') + ')', '#b45309');
        addStructRow('⚡', 'Át bảo vệ', lm.breaker || '', '#047857');
        var lOn = refs.isNightCircuitOn ? refs.isNightCircuitOn(lm.circuitId) : false;
        var lToggleBtn = document.createElement('button');
        lToggleBtn.type = 'button';
        lToggleBtn.style.cssText = 'margin-top:5px;width:100%;padding:5px 10px;border-radius:9px;font-size:11px;font-weight:800;border:1px solid #f59e0b;background:' + (lOn ? '#fef3c7' : '#f1f5f9') + ';color:#0f172a;cursor:pointer;';
        lToggleBtn.textContent = lOn ? '💡 Đang BẬT — Nhấn để Tắt mạch đèn này' : '🌑 Đang TẮT — Nhấn để Bật mạch đèn này';
        lToggleBtn.addEventListener('click', function () {
          var sw0 = lm.switchCodes && lm.switchCodes[0];
          var g0 = (lm.gangLabel && lm.gangLabel.indexOf('2') !== -1) ? 2 : 1;
          if (sw0 && refs.toggleSwitchGang) refs.toggleSwitchGang(sw0, g0);
          var nowLOn = refs.isNightCircuitOn ? refs.isNightCircuitOn(lm.circuitId) : false;
          lToggleBtn.style.background = nowLOn ? '#fef3c7' : '#f1f5f9';
          lToggleBtn.textContent = nowLOn ? '💡 Đang BẬT — Nhấn để Tắt mạch đèn này' : '🌑 Đang TẮT — Nhấn để Bật mạch đèn này';
        });
        tipStructRows.appendChild(lToggleBtn);
        if (currentLightKey !== 'night') {
          var lNightBtn = document.createElement('button');
          lNightBtn.type = 'button';
          lNightBtn.style.cssText = 'margin-top:4px;width:100%;padding:5px 10px;border-radius:9px;font-size:11px;font-weight:800;border:1px solid #6366f1;background:#0f172a;color:#fde047;cursor:pointer;';
          lNightBtn.textContent = '🌙 Bật Chế độ Buổi tối để xem rõ ánh sáng';
          lNightBtn.addEventListener('click', function () {
            clickTip.style.display = 'none';
            applyLightPreset('night');
            if (refs.selectAndTraceLight) refs.selectAndTraceLight(lm);
          });
          tipStructRows.appendChild(lNightBtn);
        }
        highlightSelectedNode(info.node);
      } else if (info.structMeta) {
        var sm = info.structMeta;
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'MÃ: ' + sm.code;
        tipCodeBadge.style.background = sm.existing ? '#334155' : '#d97706';
        clickTip.style.borderColor = sm.existing ? '#475569' : '#d97706';
        tipKindText.textContent = sm.kind || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        if (sm.section) addStructRow('📐', 'Tiết diện', sm.section, '#b45309');
        if (sm.axis) addStructRow('🧭', 'Trục / Vị trí', sm.axis, '#0f172a');
        if (sm.elev) addStructRow('📏', 'Cao độ', sm.elev, '#0369a1');
        if (sm.rebar) addStructRow('🔩', 'Cấu tạo TCVN', sm.rebar, '#334155');
        if (sm.sheet2d) addStructRow('📄', 'Bản vẽ 2D', sm.sheet2d, '#047857');
        highlightSelectedNode(info.node);
      } else if (info.winMeta) {
        var wm = info.winMeta;
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'CỬA SỔ: ' + wm.code;
        tipCodeBadge.style.background = '#0284c7';
        clickTip.style.borderColor = '#0284c7';
        tipKindText.textContent = wm.title || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        if (wm.openType) addStructRow('🪟', 'Kiểu mở', wm.openType, '#0369a1');
        if (wm.size) addStructRow('📐', 'Kích thước', wm.size, '#0f172a');
        if (wm.sill) addStructRow('📏', 'Đáy CS so với sàn', wm.sill, '#b91c1c');
        if (wm.pos) addStructRow('🧭', 'Vị trí', wm.pos, '#334155');
        if (wm.sheet2d) addStructRow('📄', 'Bản vẽ 2D', wm.sheet2d, '#047857');
        addStructRow('💡', 'Thao tác', 'Nhấp đúp chuột vào cửa sổ để Trượt Đóng / Mở', '#64748b');
        highlightSelectedNode(info.node);
      } else if (info.doorMeta) {
        var dm = info.doorMeta;
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'CỬA: ' + dm.code;
        tipCodeBadge.style.background = '#059669';
        clickTip.style.borderColor = '#059669';
        tipKindText.textContent = dm.title || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        if (dm.openType) addStructRow('🚪', 'Kiểu mở', dm.openType, '#047857');
        if (dm.size) addStructRow('📐', 'Kích thước & Ô chờ', dm.size, '#b91c1c');
        if (dm.pos) addStructRow('🧭', 'Vị trí', dm.pos, '#334155');
        if (dm.sheet2d) addStructRow('📄', 'Bản vẽ 2D', dm.sheet2d, '#0369a1');
        addStructRow('💡', 'Thao tác', 'Nhấp đúp chuột vào cửa để Đóng / Mở', '#64748b');
        highlightSelectedNode(info.node);
      } else if (info.slabMeta) {
        var slm = info.slabMeta;
        tipLine1.style.display = 'none';
        tipLine2.style.display = 'none';
        tipStructBox.style.display = 'block';
        tipCodeBadge.textContent = 'SÀN: ' + slm.code;
        tipCodeBadge.style.background = '#0f766e';
        clickTip.style.borderColor = '#0f766e';
        tipKindText.textContent = slm.title || '';
        while (tipStructRows.firstChild) tipStructRows.removeChild(tipStructRows.firstChild);
        if (slm.elev) addStructRow('📏', 'Cao độ mặt sàn', slm.elev, '#b91c1c');
        if (slm.stepNote) addStructRow('📉', 'Chênh cốt chống tràn', slm.stepNote, '#047857');
        if (slm.thickness) addStructRow('📐', 'Chiều dày & Cấu tạo', slm.thickness, '#0369a1');
        if (slm.zone) addStructRow('🧭', 'Khu vực', slm.zone, '#0f172a');
        if (slm.rebar) addStructRow('🔩', 'Kết cấu TCVN', slm.rebar, '#334155');
        if (slm.sheet2d) addStructRow('📄', 'Bản vẽ 2D', slm.sheet2d, '#0f766e');
        highlightSelectedNode(info.node);
      } else {
        if (refs.clearSwitchTrace) refs.clearSwitchTrace();
        tipStructBox.style.display = 'none';
        tipLine1.style.display = 'block';
        clickTip.style.borderColor = '#0d9488';
        var lines = formatPartTwoLines(info.name, info.node);
        tipLine1.textContent = '📌 ' + lines[0];
        tipLine2.textContent = lines[1] || '';
        tipLine2.style.display = lines[1] ? 'block' : 'none';
        highlightSelectedNode(null);
      }
      clickTip.style.display = 'block';
      var tw = clickTip.offsetWidth || 280;
      var th = clickTip.offsetHeight || 90;
      var tx = Math.min(window.innerWidth - tw - 12, Math.max(12, e.clientX - tw / 2));
      var ty = e.clientY - th - 14;
      if (ty < 56) ty = Math.min(window.innerHeight - th - 12, e.clientY + 16);
      clickTip.style.left = tx + 'px';
      clickTip.style.top = ty + 'px';
    });

    window.addEventListener('resize', function () {
      var w = container.clientWidth || window.innerWidth;
      var hPx = container.clientHeight || window.innerHeight;
      camera.aspect = w / hPx;
      camera.updateProjectionMatrix();
      renderer.setSize(w, hPx);
    });

    function filterVisibleObjects(list) {
      var res = [];
      if (!list) return res;
      for (var i = 0; i < list.length; i++) {
        var obj = list[i];
        if (!obj) continue;
        var cur = obj;
        var vis = true;
        while (cur) {
          if (!cur.visible) {
            vis = false;
            break;
          }
          cur = cur.parent;
        }
        if (vis) res.push(obj);
      }
      return res;
    }

    // Nhấp đúp chuột trái (Double-click) vào bất kỳ Tủ điện / Hộp Đồng hồ nước / Hộp bơm / Cửa WC / Cửa chính / Cửa sổ nào trên 3D để Đóng / Mở nhanh!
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
          var hitObj = shHits[0].object;
          var targetRatio = null;
          while (hitObj && hitObj !== g.rootGroup) {
            if (hitObj.userData && typeof hitObj.userData.shutterTargetRatio === 'number') {
              targetRatio = hitObj.userData.shutterTargetRatio;
              break;
            }
            hitObj = hitObj.parent;
          }
          if (typeof targetRatio === 'number') {
            setShutterTargetRatio(targetRatio, true);
          } else {
            toggleRollingShutterFull();
          }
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
      if (refs.doors) {
        var visWc = filterVisibleObjects(refs.doors.wcTargets);
        if (visWc.length > 0 && raycaster.intersectObjects(visWc, true).length > 0) {
          setWcDoorsState(ctx.state.wcDoorsTarget < 0.5);
          return;
        }
        var visMain = filterVisibleObjects(refs.doors.mainTargets);
        if (visMain.length > 0 && raycaster.intersectObjects(visMain, true).length > 0) {
          setMainDoorsState(ctx.state.mainDoorsTarget < 0.5);
          return;
        }
        var visWin = filterVisibleObjects(refs.doors.windowTargets);
        if (visWin.length > 0 && raycaster.intersectObjects(visWin, true).length > 0) {
          setWindowsState(ctx.state.windowsTarget < 0.5);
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

    // =========================================================================
    // ĐĂNG KÝ THU THẬP & KHÔI PHỤC TRẠNG THÁI CÁC THẺ ẨN/HIỆN KHI NHẤN F5
    // =========================================================================
    function applyFactoryDefaults() {
      document.querySelectorAll('input[type="checkbox"][id]').forEach(function (el) {
        if (el.id === 'toggle-measure') return;
        el.checked = el.defaultChecked;
      });
      document.querySelectorAll('input[type="range"][id]').forEach(function (el) {
        el.value = el.defaultValue;
      });
      showLandscapeState = true;
      ctx.state.cabinetOpenTarget = 1;
      ctx.state.cabinetOpenCurrent = 1;
      ctx.state.pvcCurtainTarget = 1;
      ctx.state.pvcCurtainCurrent = 1;
      applyLightPreset('balanced');
      if (refs.resetNightSwitchDefaults) refs.resetNightSwitchDefaults();
      updateEdgeOpacity();
      applyFloorStone('cream');
      applyStairTread('cream');
      applyAppMode('home', false);
      applyTankOption('1500', false);
      applyFloorPreset('onlyT1');
      updateShutter();
      updateBamboo();
      updateCurtains();
      setDoorsState(true);
      ctx.state.wcDoorsCurrent = 1;
      ctx.state.mainDoorsCurrent = 1;
      ctx.state.windowsCurrent = 1;
      applyWallCut();
      syncVisibility();
      activeCamKey = 't1ArchDefault';
      camBtns.forEach(function (b) {
        b.classList.toggle('btn-active', b.getAttribute('data-cam') === 't1ArchDefault');
      });
      if (hiddenParts.length > 0) {
        hiddenParts.forEach(function (hp) { hp.visible = true; });
        hiddenParts = [];
        updateProgressBadge();
      }
    }

    if (ns.viewState) {
      ns.viewState.registerCollector('panel', function () {
        var checkboxes = {};
        document.querySelectorAll('input[type="checkbox"][id]').forEach(function (el) {
          if (el.id === 'toggle-measure') return;
          checkboxes[el.id] = !!el.checked;
        });
        var ranges = {};
        document.querySelectorAll('input[type="range"][id]').forEach(function (el) {
          ranges[el.id] = String(el.value);
        });
        var actFloorBtn = document.querySelector('.floor-preset-btn.btn-active');
        var effShutter = (typeof ctx.state.shutterCloseTarget === 'number')
          ? ctx.state.shutterCloseTarget
          : ctx.state.shutterCloseCurrent;
        var hiddenKeys = [];
        for (var hi = 0; hi < hiddenParts.length; hi++) {
          if (hiddenParts[hi] && !hiddenParts[hi].visible) {
            hiddenKeys.push(getStableKey(hiddenParts[hi]));
          }
        }
        return {
          checkboxes: checkboxes,
          ranges: ranges,
          options: {
            activeFloorPreset: actFloorBtn ? (actFloorBtn.getAttribute('data-floor-preset') || '') : '',
            lightKey: currentLightKey,
            lastDayLightKey: lastDayLightKey,
            nightState: refs.getNightSwitchSnapshot ? refs.getNightSwitchSnapshot() : null,
            floorStone: currentFloorStone,
            stairTread: currentStairTread,
            appMode: ctx.state.currentAppMode || 'home',
            tankOption: ctx.state.tankOption || '1500',
            showLandscape: !!showLandscapeState,
            cabinetOpenTarget: ctx.state.cabinetOpenTarget > 0.5 ? 1 : 0,
            pvcCurtainTarget: ctx.state.pvcCurtainTarget > 0.5 ? 1 : 0,
            wcDoorsTarget: ctx.state.wcDoorsTarget > 0.5 ? 1 : 0,
            mainDoorsTarget: ctx.state.mainDoorsTarget > 0.5 ? 1 : 0,
            windowsTarget: ctx.state.windowsTarget > 0.5 ? 1 : 0,
            shutterRatio: Number((typeof effShutter === 'number' ? effShutter : 0.24).toFixed(4))
          },
          hiddenPartKeys: hiddenKeys
        };
      });
    }

    // Khởi tạo mặc định trước, sau đó áp đè toàn bộ trạng thái đã lưu từ lần xem trước (nếu có)
    applyFactoryDefaults();

    var savedSnap = ns.viewState && ns.viewState.getInitial();
    if (savedSnap && savedSnap.panel) {
      var sp = savedSnap.panel;
      var sOpts = sp.options || {};

      // 1. Khôi phục thanh trượt (ranges)
      if (sp.ranges && typeof sp.ranges === 'object') {
        Object.keys(sp.ranges).forEach(function (rId) {
          var rEl = document.getElementById(rId);
          if (rEl && rEl.type === 'range') {
            rEl.value = String(sp.ranges[rId]);
          }
        });
      }

      // 2. Khôi phục tùy chọn ánh sáng, vật liệu, công năng & téc nước
      if (sOpts.lastDayLightKey && sOpts.lastDayLightKey !== 'night') lastDayLightKey = sOpts.lastDayLightKey;
      if (sOpts.nightState && refs.restoreNightSwitchSnapshot) refs.restoreNightSwitchSnapshot(sOpts.nightState);
      if (sOpts.lightKey) applyLightPreset(sOpts.lightKey);
      updateEdgeOpacity();
      if (sOpts.floorStone) applyFloorStone(sOpts.floorStone);
      if (sOpts.stairTread) applyStairTread(sOpts.stairTread);
      if (sOpts.appMode) applyAppMode(sOpts.appMode, true);
      if (sOpts.tankOption) applyTankOption(sOpts.tankOption, false);

      if (typeof sOpts.activeFloorPreset === 'string') {
        floorPresetBtns.forEach(function (b) {
          b.classList.toggle('btn-active', b.getAttribute('data-floor-preset') === sOpts.activeFloorPreset);
        });
      }
      if (savedSnap.camera && typeof savedSnap.camera.activeCamPreset === 'string') {
        activeCamKey = savedSnap.camera.activeCamPreset;
        camBtns.forEach(function (b) {
          b.classList.toggle('btn-active', b.getAttribute('data-cam') === savedSnap.camera.activeCamPreset);
        });
      }

      // 3. Khôi phục chính xác từng công tắc lớp mô-đun (checkboxes)
      if (sp.checkboxes && typeof sp.checkboxes === 'object') {
        Object.keys(sp.checkboxes).forEach(function (cId) {
          if (cId === 'toggle-measure') return;
          var cEl = document.getElementById(cId);
          if (cEl && cEl.type === 'checkbox' && typeof sp.checkboxes[cId] === 'boolean') {
            cEl.checked = sp.checkboxes[cId];
          }
        });
      }

      // 4. Khôi phục các thẻ trạng thái không dùng checkbox & đồng bộ tức thì (không bị giật chuyển động khi nhấn F5)
      if (typeof sOpts.showLandscape === 'boolean') {
        showLandscapeState = sOpts.showLandscape;
      }
      if (typeof sOpts.cabinetOpenTarget === 'number') {
        ctx.state.cabinetOpenTarget = sOpts.cabinetOpenTarget > 0.5 ? 1 : 0;
        ctx.state.cabinetOpenCurrent = ctx.state.cabinetOpenTarget;
      }
      if (typeof sOpts.pvcCurtainTarget === 'number') {
        ctx.state.pvcCurtainTarget = sOpts.pvcCurtainTarget > 0.5 ? 1 : 0;
        ctx.state.pvcCurtainCurrent = ctx.state.pvcCurtainTarget;
      }
      if (typeof sOpts.wcDoorsTarget === 'number') {
        ctx.state.wcDoorsTarget = sOpts.wcDoorsTarget > 0.5 ? 1 : 0;
        ctx.state.wcDoorsCurrent = ctx.state.wcDoorsTarget;
      }
      if (typeof sOpts.mainDoorsTarget === 'number') {
        ctx.state.mainDoorsTarget = sOpts.mainDoorsTarget > 0.5 ? 1 : 0;
        ctx.state.mainDoorsCurrent = ctx.state.mainDoorsTarget;
      }
      if (typeof sOpts.windowsTarget === 'number') {
        ctx.state.windowsTarget = sOpts.windowsTarget > 0.5 ? 1 : 0;
        ctx.state.windowsCurrent = ctx.state.windowsTarget;
      }
      syncDoorsUI();

      if (typeof sOpts.shutterRatio === 'number' && Number.isFinite(sOpts.shutterRatio)) {
        var clampedSh = Math.max(0, Math.min(1, sOpts.shutterRatio));
        if (rangeShutter) rangeShutter.value = String(Math.round(clampedSh * 100));
      }
      updateShutter();
      updateBamboo();
      updateCurtains();
      applyWallCut();
      syncVisibility();
      if (refs.rebuildSwitchTrace) refs.rebuildSwitchTrace();

      // 5. Khôi phục các chi tiết 3D đang ẩn tạm bằng chuột phải (nếu có)
      if (Array.isArray(sp.hiddenPartKeys) && sp.hiddenPartKeys.length > 0) {
        var hiddenKeyMap = {};
        for (var hki = 0; hki < sp.hiddenPartKeys.length; hki++) {
          hiddenKeyMap[sp.hiddenPartKeys[hki]] = true;
        }
        g.rootGroup.updateMatrixWorld(true);
        g.rootGroup.traverse(function (obj) {
          if (obj.isMesh || (obj.userData && obj.userData.partName)) {
            var hk = getStableKey(obj);
            if (hiddenKeyMap[hk] && hiddenParts.indexOf(obj) === -1) {
              obj.visible = false;
              hiddenParts.push(obj);
            }
          }
        });
        updateProgressBadge();
      }
    }

    // Nút đặt lại về góc nhìn & thẻ mặc định ban đầu (khi người dùng chủ động bấm)
    function handleResetDefaultView() {
      if (ns.viewState) {
        ns.viewState.setPaused(true);
        ns.viewState.clear();
      }
      if (ns.ui._resetHudDefault) ns.ui._resetHudDefault();
      if (ctx.resetCameraDefault) ctx.resetCameraDefault();
      applyFactoryDefaults();
      if (ns.viewState) {
        ns.viewState.setPaused(false);
      }
    }
    var btnResetTop = document.getElementById('btn-reset-default-view');
    var btnResetSidebar = document.getElementById('btn-sidebar-reset-view');
    if (btnResetTop) btnResetTop.addEventListener('click', handleResetDefaultView);
    if (btnResetSidebar) btnResetSidebar.addEventListener('click', handleResetDefaultView);

    // Kích hoạt tự động lưu trạng thái từ thời điểm này trở đi
    if (ns.viewState) {
      ns.viewState.setPaused(false);
    }
  };
})(window.House3D);
