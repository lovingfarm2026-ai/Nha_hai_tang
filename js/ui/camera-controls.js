/**
 * BỘ ĐIỀU KHIỂN CAMERA XOAY 360° & 12 GÓC NHÌN CHUYÊN SÂU.
 */
window.House3D = window.House3D || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  // ===========================================================================
  // BỘ LƯU & KHÔI PHỤC TRẠNG THÁI 3D KHI NHẤN F5 TRÊN CHROME (GÓC NHÌN + CÁC THẺ)
  // ===========================================================================
  var VIEW_STORAGE_KEY = 'nha2tang_view_state_v1';

  function rawReadViewState() {
    try {
      var raw = window.localStorage.getItem(VIEW_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    try {
      if (window.parent && window.parent !== window && window.parent.localStorage) {
        var rawP = window.parent.localStorage.getItem(VIEW_STORAGE_KEY);
        if (rawP) return JSON.parse(rawP);
      }
    } catch (e2) {}
    try {
      var topWin = window.top || window;
      if (topWin.name && topWin.name.indexOf('__NHA2TANG_STATE__:') === 0) {
        var bag = JSON.parse(topWin.name.slice('__NHA2TANG_STATE__:'.length));
        if (bag && bag[VIEW_STORAGE_KEY]) return bag[VIEW_STORAGE_KEY];
      }
    } catch (e3) {}
    return null;
  }

  function rawWriteViewState(dataObj) {
    if (!dataObj) return;
    var json = '';
    try {
      json = JSON.stringify(dataObj);
    } catch (ej) {
      return;
    }
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, json);
    } catch (e) {}
    try {
      if (window.parent && window.parent !== window) {
        try {
          if (window.parent.localStorage) {
            window.parent.localStorage.setItem(VIEW_STORAGE_KEY, json);
          }
        } catch (ep) {}
        window.parent.postMessage({ type: 'nha2tang_save_view_state', key: VIEW_STORAGE_KEY, json: json }, '*');
      }
    } catch (e2) {}
    try {
      var topWin = window.top || window;
      var bag = {};
      if (topWin.name && topWin.name.indexOf('__NHA2TANG_STATE__:') === 0) {
        try { bag = JSON.parse(topWin.name.slice('__NHA2TANG_STATE__:'.length)) || {}; } catch (eb) { bag = {}; }
      }
      bag[VIEW_STORAGE_KEY] = dataObj;
      topWin.name = '__NHA2TANG_STATE__:' + JSON.stringify(bag);
    } catch (e3) {}
  }

  function rawClearViewState() {
    try { window.localStorage.removeItem(VIEW_STORAGE_KEY); } catch (e) {}
    try {
      if (window.parent && window.parent !== window) {
        try {
          if (window.parent.localStorage) window.parent.localStorage.removeItem(VIEW_STORAGE_KEY);
        } catch (ep) {}
        window.parent.postMessage({ type: 'nha2tang_clear_view_state', key: VIEW_STORAGE_KEY }, '*');
      }
    } catch (e2) {}
    try {
      var topWin = window.top || window;
      if (topWin.name && topWin.name.indexOf('__NHA2TANG_STATE__:') === 0) {
        var bag = JSON.parse(topWin.name.slice('__NHA2TANG_STATE__:'.length)) || {};
        delete bag[VIEW_STORAGE_KEY];
        topWin.name = '__NHA2TANG_STATE__:' + JSON.stringify(bag);
      }
    } catch (e3) {}
  }

  var initialSavedState = rawReadViewState();
  var collectors = { hud: null, camera: null, panel: null };
  var saveTimer = null;
  var persistencePaused = true;

  function collectAndSaveNow() {
    if (persistencePaused) return;
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    var base = initialSavedState || {};
    var payload = {
      v: 1,
      ts: Date.now(),
      hud: collectors.hud ? collectors.hud() : (base.hud || null),
      camera: collectors.camera ? collectors.camera() : (base.camera || null),
      panel: collectors.panel ? collectors.panel() : (base.panel || null)
    };
    initialSavedState = payload;
    rawWriteViewState(payload);
  }

  function scheduleSave(delayMs) {
    if (persistencePaused) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(collectAndSaveNow, typeof delayMs === 'number' ? delayMs : 120);
  }

  // Đảm bảo khi người dùng vừa xoay/zoom xong và nhấn F5 ngay lập tức thì trạng thái mới nhất được ghi đồng bộ trước khi trang tải lại
  window.addEventListener('beforeunload', function () {
    if (!persistencePaused) collectAndSaveNow();
  });
  window.addEventListener('pagehide', function () {
    if (!persistencePaused) collectAndSaveNow();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden' && !persistencePaused) {
      collectAndSaveNow();
    }
  });

  ns.viewState = {
    KEY: VIEW_STORAGE_KEY,
    getInitial: function () { return initialSavedState; },
    registerCollector: function (partName, fn) { collectors[partName] = fn; },
    setPaused: function (paused) { persistencePaused = !!paused; },
    isPaused: function () { return persistencePaused; },
    saveNow: collectAndSaveNow,
    scheduleSave: scheduleSave,
    clear: function () {
      if (saveTimer) {
        clearTimeout(saveTimer);
        saveTimer = null;
      }
      initialSavedState = null;
      rawClearViewState();
    }
  };

  var CAM_PRESETS = {
    t1ArchDefault: { t: [5.35, 0.85, 2.25], r: 12.8, phi: 0.62, theta: 0.28, preset: 'onlyT1', cutWalls: true, cutH: 115, xray: false, struct: false, mep: false, openDoors: true, dragMode: 'pan' },
    insideRoom1T2: { t: [2.05, 5.16, 2.45], r: 0.22, phi: 1.54, theta: 0.45, preset: 'onlyT2', cutWalls: false, xray: false, struct: false, mep: false, ceilT2: true, hideCeilTiles: false, hideWc2Roof: false, roofSheet: true, roofFrame: false, openDoors: true, dragMode: 'orbit' },
    insideRoom2T2: { t: [8.85, 5.16, 2.25], r: 0.22, phi: 1.54, theta: -0.78, preset: 'onlyT2', cutWalls: false, xray: false, struct: false, mep: false, ceilT2: true, hideCeilTiles: false, hideWc2Roof: false, roofSheet: true, roofFrame: false, openDoors: true, dragMode: 'orbit' },
    insideLivingT1: { t: [6.05, 1.58, 2.20], r: 0.24, phi: 1.54, theta: 1.25, preset: 'noroof', cutWalls: false, ceilT1: true, xray: false, struct: false, mep: false, openDoors: true, dragMode: 'orbit' },
    frontGlassDoorT1: { t: [9.89, 1.32, 2.20], r: 5.15, phi: 1.48, theta: 0.80, preset: 'all', cutWalls: false, xray: false, struct: false, mep: false, shutterRatio: 0, mainDoors: false, dragMode: 'orbit' },
    wc1Closeup: { t: [0.78, 0.78, 0.68], r: 2.35, phi: 0.64, theta: -2.42, preset: 'onlyT1', cutWalls: true, cutH: 85, xray: false, struct: false, mep: false, openDoors: true, dragMode: 'orbit' },
    insideWc1: { t: [1.18, 1.42, 0.88], r: 0.20, phi: 1.62, theta: -2.15, preset: 'onlyT1', cutWalls: false, xray: false, struct: false, mep: false, openDoors: true, dragMode: 'orbit' },
    insideWcP1: { t: [3.48, 4.90, 1.38], r: 0.20, phi: 1.62, theta: -0.32, preset: 'onlyT2', cutWalls: false, xray: false, struct: false, mep: false, ceilT2: true, hideCeilTiles: false, hideWc2Roof: false, openDoors: true, dragMode: 'orbit' },
    insideWcP2: { t: [6.86, 4.96, 1.45], r: 0.20, phi: 1.62, theta: 0.38, preset: 'onlyT2', cutWalls: false, xray: false, struct: false, mep: false, ceilT2: true, hideCeilTiles: false, hideWc2Roof: false, openDoors: true, dragMode: 'orbit' },
    elecMetersOverview: { t: [5.95, 2.85, 2.10], r: 15.8, phi: 0.98, theta: 0.52, preset: 'noroof', cutWalls: false, ceilT1: false, xray: true, struct: false, mep: true, elecRoutes: true, openDoors: true },
    cctvOverview: { t: [6.10, 2.95, 2.35], r: 16.4, phi: 0.98, theta: 0.56, preset: 'noroof', cutWalls: false, ceilT1: false, xray: true, struct: false, mep: false, cctv: true, openDoors: true },
    roofCeilingFrame: { t: [5.60, 6.25, 2.50], r: 14.2, phi: 0.92, theta: 0.48, preset: 'onlyT2', cutWalls: false, xray: false, struct: true, mep: false, roofFrame: true, roofSheet: false, ceilT2: true, hideCeilTiles: true },
    structMepOverview: { t: [5.80, 3.05, 2.30], r: 16.5, phi: 1.04, theta: 0.56, preset: 'noroof', cutWalls: false, ceilT1: false, xray: true, struct: true, mep: true, openDoors: true },
    node3AB_WCP2: { t: [6.75, 4.15, 1.35], r: 6.4, phi: 0.92, theta: 0.42, preset: 'noroof', cutWalls: false, xray: true, struct: true, mep: true, hideWc2Roof: true },
    node2B_Tank1500: { t: [3.68, 4.75, 1.15], r: 6.0, phi: 0.96, theta: -0.45, preset: 'noroof', cutWalls: false, xray: true, struct: true, mep: true, hideWc2Roof: false },
    f2SlabBeams: { t: [5.80, 3.55, 2.50], r: 12.8, phi: 0.74, theta: 0.46, preset: 'noroof', cutWalls: false, ceilT1: false, xray: true, struct: true, mep: false },
    foundSeptic: { t: [5.20, -0.55, 2.15], r: 12.4, phi: 0.78, theta: 0.35, preset: 'onlyT1', cutWalls: true, cutH: 60, xray: true, struct: true, mep: true },
    p2DoubleWin: { t: [6.50, 5.15, 3.55], r: 7.8, phi: 1.18, theta: 0.24, preset: 'onlyT2', cutWalls: false, xray: false, struct: true, mep: true },
    planDimT2: { t: [5.60, 4.40, 2.35], r: 13.0, phi: 0.50, theta: 0.08, preset: 'onlyT2', cutWalls: true, cutH: 100, xray: false, struct: true, mep: true, hideWc2Roof: true },
    planDimT1: { t: [5.40, 0.70, 2.25], r: 12.8, phi: 0.52, theta: 0.08, preset: 'onlyT1', cutWalls: true, cutH: 100, xray: false, struct: true, mep: true },
    kitchenDimT1: { t: [1.75, 1.25, 2.95], r: 4.9, phi: 1.02, theta: 2.35, preset: 'onlyT1', cutWalls: false, xray: false, struct: false, mep: false, openDoors: true },
    sideDoorT1: { t: [4.30, 2.25, 3.60], r: 9.6, phi: 1.16, theta: -0.16, preset: 'noroof', cutWalls: false, xray: false, openDoors: true },
    stairClose: { t: [5.40, 2.55, 1.85], r: 6.6, phi: 0.86, theta: 0.38, preset: 'noroof', cutWalls: false, ceilT1: false, xray: true, struct: true, mep: true },
    underCeilingUp: { t: [5.20, 2.80, 2.15], r: 7.5, phi: 2.38, theta: 0.36, preset: 'noroof', cutWalls: false, ceilT1: true, xray: false, struct: true, mep: true, openDoors: true, dragMode: 'orbit' },
    floorXrayPipesT2: { t: [4.85, 3.45, 2.35], r: 12.2, phi: 0.56, theta: 0.14, preset: 'onlyT2', cutWalls: true, cutH: 115, floorXray: true, xray: false, beamsT2: true, mep: true, hideWc2Roof: true, openDoors: true, dragMode: 'pan' },
    beamsCeilT1Check: { t: [5.10, 3.15, 2.05], r: 9.6, phi: 1.44, theta: 0.34, preset: 'onlyT1', cutWalls: true, cutH: 295, beamsT2: true, ceilT1: true, hideCeilTiles: false, mep: true, xray: false, struct: false, openDoors: true, dragMode: 'orbit' },
    exterior: { t: [6.00, 2.75, 2.60], r: 17.8, phi: 1.08, theta: 0.68, preset: 'all', cutWalls: false, xray: false, hideWc2Roof: false }
  };

  ns.ui.CAM_PRESETS = CAM_PRESETS;

  ns.ui.initCameraControls = function (ctx) {
    var camera = ctx.camera;
    var renderer = ctx.renderer;
    var dom = renderer.domElement;

    var camState = {
      target: new THREE.Vector3(5.35, 0.85, 2.25),
      spherical: new THREE.Spherical(12.8, 0.62, 0.28),
      desiredTarget: new THREE.Vector3(5.35, 0.85, 2.25),
      desiredSpherical: new THREE.Spherical(12.8, 0.62, 0.28),
      isDragging: false,
      primaryDragMode: 'pan',
      dragMode: 'pan',
      lastX: 0,
      lastY: 0,
      pinchDist: 0,
      lastMidX: 0,
      lastMidY: 0,
      autoRotate: false
    };

    var quickDragMode = document.getElementById('quick-dragmode');
    function syncDragModeUI() {
      if (!quickDragMode) return;
      var isPan = (camState.primaryDragMode === 'pan');
      quickDragMode.textContent = isPan ? '✋ Kéo nhà' : '🔄 Xoay 360°';
      quickDragMode.classList.toggle('btn-active', isPan);
    }

    // Khôi phục góc nhìn & chế độ kéo/xoay từ trạng thái trước khi nhấn F5 (nếu có)
    var initSnap = ns.viewState && ns.viewState.getInitial();
    if (initSnap && initSnap.camera) {
      var sc = initSnap.camera;
      if (Array.isArray(sc.target) && sc.target.length === 3 &&
          Number.isFinite(sc.target[0]) && Number.isFinite(sc.target[1]) && Number.isFinite(sc.target[2])) {
        camState.target.set(sc.target[0], sc.target[1], sc.target[2]);
        camState.desiredTarget.copy(camState.target);
      }
      if (Array.isArray(sc.spherical) && sc.spherical.length === 3 &&
          Number.isFinite(sc.spherical[0]) && Number.isFinite(sc.spherical[1]) && Number.isFinite(sc.spherical[2])) {
        var rRest = Math.max(0.20, Math.min(34, sc.spherical[0]));
        var phiRest = Math.max(0.03, Math.min(Math.PI - 0.03, sc.spherical[1]));
        camState.spherical.set(rRest, phiRest, sc.spherical[2]);
        camState.desiredSpherical.copy(camState.spherical);
      }
      if (sc.primaryDragMode === 'pan' || sc.primaryDragMode === 'orbit') {
        camState.primaryDragMode = sc.primaryDragMode;
        camState.dragMode = sc.primaryDragMode;
      }
    }
    syncDragModeUI();

    if (ns.viewState) {
      ns.viewState.registerCollector('camera', function () {
        var actCamBtn = document.querySelector('.cam-btn.btn-active');
        return {
          target: [
            Number(camState.desiredTarget.x.toFixed(4)),
            Number(camState.desiredTarget.y.toFixed(4)),
            Number(camState.desiredTarget.z.toFixed(4))
          ],
          spherical: [
            Number(camState.desiredSpherical.radius.toFixed(4)),
            Number(camState.desiredSpherical.phi.toFixed(4)),
            Number(camState.desiredSpherical.theta.toFixed(4))
          ],
          primaryDragMode: camState.primaryDragMode,
          activeCamPreset: actCamBtn ? (actCamBtn.getAttribute('data-cam') || '') : ''
        };
      });
    }

    function applyCameraInstant() {
      var offset = new THREE.Vector3().setFromSpherical(camState.spherical);
      camera.position.copy(camState.target).add(offset);
      camera.lookAt(camState.target);
    }
    applyCameraInstant();

    function panCameraByPixels(dx, dy) {
      camera.updateMatrixWorld();
      var hPx = dom.clientHeight || window.innerHeight || 800;
      var fovRad = (camera.fov * Math.PI) / 180;
      var effRadius = Math.max(1.35, camState.desiredSpherical.radius);
      var worldPerPixel = (2 * effRadius * Math.tan(fovRad * 0.5)) / hPx;
      var right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      var up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      camState.desiredTarget.addScaledVector(right, -dx * worldPerPixel);
      camState.desiredTarget.addScaledVector(up, dy * worldPerPixel);
    }

    dom.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    dom.addEventListener('mousedown', function (e) {
      camState.isDragging = true;
      var isSecondary = (e.button === 2 || e.button === 1 || e.shiftKey || e.ctrlKey || e.altKey);
      if (camState.primaryDragMode === 'pan') {
        camState.dragMode = isSecondary ? 'orbit' : 'pan';
      } else {
        camState.dragMode = isSecondary ? 'pan' : 'orbit';
      }
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
    });
    window.addEventListener('mouseup', function () {
      if (camState.isDragging) {
        camState.isDragging = false;
        if (ns.viewState) ns.viewState.scheduleSave(80);
      }
    });
    window.addEventListener('mousemove', function (e) {
      if (!camState.isDragging) return;
      var dx = e.clientX - camState.lastX;
      var dy = e.clientY - camState.lastY;
      camState.lastX = e.clientX;
      camState.lastY = e.clientY;
      if (camState.dragMode === 'orbit') {
        // Mở khóa hoàn toàn góc xoay dọc phi từ 0.03 -> PI - 0.03 (~178°) để xoay lộn xuống dưới mặt đất ngước nhìn rõ Gầm Trần, Dầm Sàn & Ống dưới trần!
        var maxPhi = Math.PI - 0.03;
        camState.desiredSpherical.theta -= dx * 0.007;
        camState.desiredSpherical.phi = Math.max(0.03, Math.min(maxPhi, camState.desiredSpherical.phi - dy * 0.007));
      } else {
        panCameraByPixels(dx, dy);
      }
      if (ns.viewState) ns.viewState.scheduleSave(180);
    });

    var wheelRayDir = new THREE.Vector3();
    var wheelBackDir = new THREE.Vector3();
    dom.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rawDelta = (e.deltaMode === 1) ? (e.deltaY * 32) : ((e.deltaMode === 2) ? (e.deltaY * 320) : e.deltaY);
      var clampedDelta = Math.max(-240, Math.min(240, rawDelta));
      if (Math.abs(clampedDelta) < 0.01) return;

      var r = camState.desiredSpherical.radius;
      var intensity = Math.min(0.26, Math.abs(clampedDelta) * 0.0014);

      if (clampedDelta < 0) {
        // Lăn tiến (Zoom In): Bay thẳng theo tia con trỏ chuột & tự động đẩy tâm target xuyên qua cửa vào tận trong WC/Phòng
        var rect = dom.getBoundingClientRect();
        var hasPointer = (rect.width > 0 && rect.height > 0 && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom);
        camera.updateMatrixWorld();
        wheelBackDir.setFromSpherical(camState.desiredSpherical).normalize();

        if (hasPointer) {
          var ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          var ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          wheelRayDir.set(ndcX, ndcY, 0.5).unproject(camera).sub(camera.position).normalize();
        } else {
          wheelRayDir.copy(wheelBackDir).negate();
        }

        var minOrbitR = 0.20;
        var newR = Math.max(minOrbitR, r * (1 - intensity));
        var forwardStep = Math.max(r * intensity, 2.25 * intensity);

        camState.desiredTarget
          .addScaledVector(wheelRayDir, forwardStep)
          .addScaledVector(wheelBackDir, r - newR);
        camState.desiredSpherical.radius = newR;
      } else {
        // Lăn lùi (Zoom Out): Lùi mượt khỏi phòng/WC rồi mở rộng bán kính toàn cảnh
        var stepOut = Math.max(r * intensity, 1.60 * intensity);
        camState.desiredSpherical.radius = Math.min(34, r + stepOut);
      }
      if (ns.viewState) ns.viewState.scheduleSave(160);
    }, { passive: false });

    dom.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) {
        camState.isDragging = true;
        camState.dragMode = camState.primaryDragMode;
        camState.lastX = e.touches[0].clientX;
        camState.lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        camState.isDragging = true;
        camState.dragMode = 'twofinger';
        var dx = e.touches[0].clientX - e.touches[1].clientX;
        var dy = e.touches[0].clientY - e.touches[1].clientY;
        camState.pinchDist = Math.hypot(dx, dy);
        camState.lastPinchAngle = Math.atan2(dy, dx);
        camState.lastMidX = (e.touches[0].clientX + e.touches[1].clientX) * 0.5;
        camState.lastMidY = (e.touches[0].clientY + e.touches[1].clientY) * 0.5;
      }
    }, { passive: true });

    dom.addEventListener('touchmove', function (e) {
      if (e.cancelable) e.preventDefault();
      if (e.touches.length === 1 && camState.isDragging && camState.dragMode !== 'twofinger') {
        var dx = e.touches[0].clientX - camState.lastX;
        var dy = e.touches[0].clientY - camState.lastY;
        camState.lastX = e.touches[0].clientX;
        camState.lastY = e.touches[0].clientY;
        if (camState.dragMode === 'orbit') {
          var maxPhiT = Math.PI - 0.03;
          camState.desiredSpherical.theta -= dx * 0.008;
          camState.desiredSpherical.phi = Math.max(0.03, Math.min(maxPhiT, camState.desiredSpherical.phi - dy * 0.008));
        } else {
          panCameraByPixels(dx, dy);
        }
      } else if (e.touches.length === 2) {
        var dx2 = e.touches[0].clientX - e.touches[1].clientX;
        var dy2 = e.touches[0].clientY - e.touches[1].clientY;
        var nd = Math.hypot(dx2, dy2);
        var curAngle = Math.atan2(dy2, dx2);
        var midX = (e.touches[0].clientX + e.touches[1].clientX) * 0.5;
        var midY = (e.touches[0].clientY + e.touches[1].clientY) * 0.5;
        if (camState.dragMode === 'twofinger') {
          // 1) Chụm / tách 2 ngón tay để phóng to / thu nhỏ
          if (camState.pinchDist > 10 && nd > 10) {
            var pinchRatio = camState.pinchDist / nd;
            var curR = camState.desiredSpherical.radius;
            if (pinchRatio < 1) {
              var pInt = Math.min(0.25, 1 - pinchRatio);
              var nextR = Math.max(0.20, curR * (1 - pInt));
              var pStep = Math.max(curR * pInt, 1.75 * pInt);
              wheelBackDir.setFromSpherical(camState.desiredSpherical).normalize();
              camState.desiredTarget.addScaledVector(wheelBackDir, (curR - nextR) - pStep);
              camState.desiredSpherical.radius = nextR;
            } else {
              var outInt = Math.min(0.25, pinchRatio - 1);
              camState.desiredSpherical.radius = Math.min(34, curR + Math.max(curR * outInt, 1.60 * outInt));
            }
          }
          // 2) Xoay (vặn) 2 ngón tay tại chỗ để xoay mô hình 3D chuẩn cảm ứng điện thoại (Honor / Android / Google Maps)
          if (typeof camState.lastPinchAngle === 'number' && nd > 18) {
            var dAngle = curAngle - camState.lastPinchAngle;
            if (dAngle > Math.PI) dAngle -= Math.PI * 2;
            if (dAngle < -Math.PI) dAngle += Math.PI * 2;
            if (Math.abs(dAngle) < 0.6) {
              camState.desiredSpherical.theta -= dAngle * 1.15;
            }
          }
          // 3) Kéo song song 2 ngón tay để dịch chuyển (pan) mặt bằng
          var dMidX = midX - camState.lastMidX;
          var dMidY = midY - camState.lastMidY;
          panCameraByPixels(dMidX, dMidY);
        }
        camState.dragMode = 'twofinger';
        camState.pinchDist = nd;
        camState.lastPinchAngle = curAngle;
        camState.lastMidX = midX;
        camState.lastMidY = midY;
      }
    }, { passive: false });

    dom.addEventListener('touchend', function (e) {
      if (e.touches.length === 1) {
        camState.isDragging = true;
        camState.dragMode = camState.primaryDragMode;
        camState.lastX = e.touches[0].clientX;
        camState.lastY = e.touches[0].clientY;
        camState.pinchDist = 0;
      } else {
        camState.isDragging = false;
        camState.pinchDist = 0;
        if (ns.viewState) ns.viewState.scheduleSave(80);
      }
    });

    if (quickDragMode) {
      quickDragMode.addEventListener('click', function () {
        camState.primaryDragMode = (camState.primaryDragMode === 'pan') ? 'orbit' : 'pan';
        syncDragModeUI();
        if (ns.viewState) ns.viewState.saveNow();
      });
    }

    ctx.camState = camState;
    ctx.applyCameraInstant = applyCameraInstant;
    ctx.resetCameraDefault = function () {
      camState.target.set(5.35, 0.85, 2.25);
      camState.desiredTarget.set(5.35, 0.85, 2.25);
      camState.spherical.set(12.8, 0.62, 0.28);
      camState.desiredSpherical.set(12.8, 0.62, 0.28);
      camState.primaryDragMode = 'pan';
      camState.dragMode = 'pan';
      camState.autoRotate = false;
      syncDragModeUI();
      applyCameraInstant();
    };
  };
})(window.House3D);
