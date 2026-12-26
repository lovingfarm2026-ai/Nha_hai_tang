/**
 * CHẾ ĐỘ BUỔI TỐI & TƯƠNG TÁC BẬT / TẮT TỪNG CÔNG TẮC — ĐÈN CHIẾU SÁNG 3D:
 * - Đồng bộ đầy đủ 9 bộ công tắc 2 hạt, 16 mạch điều khiển, 21 đèn chiếu sáng & 3 quạt hút mùi WC (chuẩn TĐ-03).
 * - Mô phỏng chính xác mạch công tắc đảo chiều 2 chiều cầu thang CT-CH-01 (T1) ⇄ CT-CH-02 (T2).
 * - Khi ở Chế độ Buổi tối:
 *   + Đèn sáng thật bằng 15 PointLight + mặt đèn phát quang + nón sáng dịu + cánh quạt hút WC quay thực tế.
 *   + Đường tia sáng dẫn hướng 3D nối trực tiếp từ công tắc vừa nhấn tới đúng các bóng đèn / quạt hút mà nó bật.
 *   + Nhãn nút bấm nổi 3D [CT-...] [H1] [H2] tại vị trí từng công tắc & nhãn trạng thái tại từng đèn đích.
 *   + Bảng điều khiển #night-switch-hud gọn đẹp ở góc phải để bấm thử nhanh, xem chi tiết, Bật/Tắt hết & định vị camera.
 */
window.House3D = window.House3D || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  ns.ui.initNightSwitchMode = function (ctx) {
    var scene = ctx.scene;
    var camera = ctx.camera;
    var container = ctx.container;
    var g = ctx.groups;
    var refs = ctx.refs;
    var camState = ctx.camState;
    var ls = refs.lightingSystem;
    if (!ls) return;

    var pinsLayer = document.getElementById('switch-pins-layer');
    var hud = document.getElementById('night-switch-hud');
    var hudBody = document.getElementById('night-hud-body');
    var hudCountBadge = document.getElementById('night-hud-count');
    var btnCollapse = document.getElementById('btn-night-collapse');
    var btnExitNight = document.getElementById('btn-night-exit');
    var btnAllOff = document.getElementById('btn-night-all-off');
    var btnAllOn = document.getElementById('btn-night-all-on');
    var btnFacadeShow = document.getElementById('btn-night-facade-show');
    var btnTogglePins = document.getElementById('btn-night-toggle-pins');
    var btnToggleTraces = document.getElementById('btn-night-toggle-traces');
    var selectedBox = document.getElementById('night-selected-box');
    var listEl = document.getElementById('night-switch-list');
    var filterBtns = document.querySelectorAll('[data-night-filter]');
    var measureHud = document.getElementById('measure-hud');

    var chkT1 = document.getElementById('toggle-show-t1');
    var chkT2 = document.getElementById('toggle-show-t2');
    var chkRoof = document.getElementById('toggle-show-roof');
    var chkRoofFrame = document.getElementById('toggle-roof-frame');
    var chkCutWall = document.getElementById('toggle-cutwall');
    var chkXray = document.getElementById('toggle-xray');

    var noRaycast = function () {};

    var CIRCUIT_IDS = Object.keys(ls.circuitsMeta);
    var ALL_LIGHT_CODES = Object.keys(ls.lightsByCode);

    // Góc nhìn gợi ý để soi rõ công tắc và toàn bộ bóng đèn tương ứng
    var SWITCH_CAMERA_FOCUS = {
      'CT-T1-01': { t: [7.95, 1.55, 2.35], r: 7.4, phi: 0.72, theta: 0.42 },
      'CT-T1-02': { t: [2.85, 1.45, 2.40], r: 7.2, phi: 0.68, theta: 0.18 },
      'CT-T1-03': { t: [0.95, 1.45, 0.85], r: 4.0, phi: 0.76, theta: 0.68 },
      'CT-CH-01': { t: [5.25, 1.90, 1.95], r: 7.8, phi: 0.86, theta: 0.34 },
      'CT-CH-02': { t: [5.25, 4.95, 2.15], r: 7.4, phi: 0.84, theta: 0.28 },
      'CT-P1-01': { t: [2.45, 5.00, 2.55], r: 6.8, phi: 0.66, theta: 0.22 },
      'CT-P1-02': { t: [3.65, 4.85, 1.55], r: 4.2, phi: 0.74, theta: 0.32 },
      'CT-P2-01': { t: [8.25, 5.00, 2.25], r: 6.8, phi: 0.68, theta: -0.24 },
      'CT-P2-02': { t: [6.68, 4.90, 1.45], r: 4.2, phi: 0.74, theta: 0.28 },
      'CT-P1-03': { t: [2.25, 5.10, 4.35], r: 5.8, phi: 1.08, theta: 0.12 },
      'CT-CH-03': { t: [5.35, 5.10, 4.35], r: 5.4, phi: 1.08, theta: 0.06 },
      'CT-P2-03': { t: [9.35, 5.10, 3.10], r: 6.6, phi: 1.08, theta: 0.62 },
      'CT-CH-04': { t: [10.05, 1.95, 2.50], r: 9.2, phi: 1.12, theta: 0.85 },
      'CT-CH-05': { t: [3.45, 1.50, 4.25], r: 6.4, phi: 1.10, theta: 0.12 }
    };

    // Trạng thái hệ thống công tắc buổi tối
    var state = {
      isNight: false,
      circuits: {},
      stairRockerT1: false,
      stairRockerT2: false,
      balcStripRockerT1: false,
      balcStripRockerT2: false,
      selectedSwitchCode: '',
      selectedGang: 0, // 0 = cả bộ, 1 = hạt 1, 2 = hạt 2
      dayTraceActive: false,
      filterFloor: 'all', // 'all' | 'T1' | 'T2' | 'BC'
      showPins: true,
      showTraces: true,
      hudCollapsed: false,
      hasCustomToggles: false
    };

    CIRCUIT_IDS.forEach(function (cid) {
      state.circuits[cid] = false;
    });

    // Nhóm đường tia sáng dẫn hướng 3D (gắn thẳng vào scene để nối xuyên tầng T1 ⇄ T2 chuẩn tọa độ thế giới)
    var traceGroup = new THREE.Group();
    traceGroup.name = 'switchTraceGroup';
    scene.add(traceGroup);

    // Dựng sẵn DOM Pin công tắc 3D & nhãn đèn đích
    var switchPinMap = {}; // code -> { el, mainBtn, h1Btn, h2Btn }
    var targetTagMap = {}; // targetCode -> { el }
    var projVec = new THREE.Vector3();
    var tmpVecA = new THREE.Vector3();
    var tmpVecB = new THREE.Vector3();
    var lastFrameTime = performance.now();

    function isObjectVisible(obj) {
      var cur = obj;
      while (cur) {
        if (!cur.visible) return false;
        cur = cur.parent;
      }
      return true;
    }

    function isFloorShown(floorKey) {
      if (floorKey === 'T1') return !!(g.floor1Group && g.floor1Group.visible);
      if (floorKey === 'T2') return !!(g.floor2Group && g.floor2Group.visible);
      return true;
    }

    function getTargetWorldInfo(code) {
      if (ls.lightsByCode[code]) {
        var le = ls.lightsByCode[code];
        le.node.getWorldPosition(tmpVecB);
        return {
          code: code,
          kind: 'light',
          title: le.meta.title,
          floor: le.meta.floor,
          circuitId: le.meta.circuitId,
          node: le.node,
          pos: tmpVecB.clone()
        };
      }
      if (refs.exhaustFans && refs.exhaustFans[code]) {
        var fe = refs.exhaustFans[code];
        fe.getWorldPosition(tmpVecB);
        var fFloor = (code === 'QH-WC1') ? 'T1' : 'T2';
        var fCid = code === 'QH-WC1' ? 'T1_WC_H2' : (code === 'QH-P1' ? 'P1_WC_H2' : 'P2_WC_H2');
        return {
          code: code,
          kind: 'fan',
          title: code === 'QH-WC1' ? 'Quạt hút WC1' : (code === 'QH-P1' ? 'Quạt hút WC P1' : 'Quạt hút WC P2'),
          floor: fFloor,
          circuitId: fCid,
          node: fe,
          pos: tmpVecB.clone()
        };
      }
      return null;
    }

    function isCircuitOn(circuitId) {
      return !!state.circuits[circuitId];
    }

    // Đặt trạng thái cho 1 mạch (giữ nhất quán vật lý 2 cặp công tắc đảo chiều: cầu thang & viền LED ban công!)
    function setCircuitState(circuitId, nextOn, sourceSwitchCode) {
      if (!ls.circuitsMeta[circuitId]) return;
      state.hasCustomToggles = true;
      var targetBool = !!nextOn;
      if (circuitId === 'CH_STAIR_2WAY') {
        var curOn = !!state.circuits.CH_STAIR_2WAY;
        if (curOn !== targetBool) {
          if (sourceSwitchCode === 'CT-CH-02') {
            state.stairRockerT2 = !state.stairRockerT2;
          } else {
            state.stairRockerT1 = !state.stairRockerT1;
          }
          state.circuits.CH_STAIR_2WAY = (state.stairRockerT1 !== state.stairRockerT2);
        }
      } else if (circuitId === 'CH_BC_STRIP_2WAY') {
        var curStripOn = !!state.circuits.CH_BC_STRIP_2WAY;
        if (curStripOn !== targetBool) {
          if (sourceSwitchCode === 'CT-CH-03') {
            state.balcStripRockerT2 = !state.balcStripRockerT2;
          } else {
            state.balcStripRockerT1 = !state.balcStripRockerT1;
          }
          state.circuits.CH_BC_STRIP_2WAY = (state.balcStripRockerT1 !== state.balcStripRockerT2);
        }
      } else {
        state.circuits[circuitId] = targetBool;
      }
    }

    function toggleCircuit(circuitId, sourceSwitchCode) {
      setCircuitState(circuitId, !isCircuitOn(circuitId), sourceSwitchCode);
    }

    function setAllCircuits(onBool) {
      state.hasCustomToggles = true;
      CIRCUIT_IDS.forEach(function (cid) {
        state.circuits[cid] = !!onBool;
      });
      if (onBool) {
        state.stairRockerT1 = true;
        state.stairRockerT2 = false;
        state.balcStripRockerT1 = true;
        state.balcStripRockerT2 = false;
      } else {
        state.stairRockerT1 = false;
        state.stairRockerT2 = false;
        state.balcStripRockerT1 = false;
        state.balcStripRockerT2 = false;
      }
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    // 1 chạm mở Phối cảnh Mặt tiền Đêm (Đủ 2 tầng + Mái tôn + Toàn bộ đèn trang trí ngoài nhà & ánh sáng ấm trong phòng hắt qua kính!)
    function applyNightFacadeShowcase() {
      state.hasCustomToggles = true;
      var showIds = [
        'CH_EXT_FRONT_H1', 'CH_EXT_ALLEY_H1', 'CH_EXT_LAND_H2',
        'CH_BC_STRIP_2WAY', 'P1_BC_H1', 'CH_BC_H1', 'P2_BC_H1', 'P2_BC_H2',
        'T1_PK_H1', 'T1_PK_H2', 'T1_BEP_H1', 'T1_BEP_H2',
        'P1_MAIN_H1', 'P1_MAIN_H2', 'P2_MAIN_H1', 'P2_MAIN_H2', 'CH_SANH_H2'
      ];
      CIRCUIT_IDS.forEach(function (cid) { state.circuits[cid] = false; });
      showIds.forEach(function (cid) {
        if (ls.circuitsMeta[cid]) state.circuits[cid] = true;
      });
      state.stairRockerT1 = false;
      state.stairRockerT2 = false;
      state.balcStripRockerT1 = true;
      state.balcStripRockerT2 = false;
      state.selectedSwitchCode = '';
      state.selectedGang = 0;
      state.showTraces = false;
      state.showPins = false;

      if (chkT1) chkT1.checked = true;
      if (chkT2) chkT2.checked = true;
      if (chkRoof) chkRoof.checked = true;
      if (chkRoofFrame) chkRoofFrame.checked = true;
      if (chkCutWall) chkCutWall.checked = false;
      if (chkXray) chkXray.checked = false;
      if (chkT1) chkT1.dispatchEvent(new Event('change'));
      if (chkCutWall) chkCutWall.dispatchEvent(new Event('change'));

      if (camState) {
        camState.desiredTarget.set(6.2, 2.5, 2.2);
        camState.desiredSpherical.set(17.8, 1.05, 0.72);
      }
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    // Cập nhật ánh sáng PointLight, màu mặt đèn, nón sáng, đèn gương WC, đèn bàn ăn, đèn bếp
    function syncNightLighting() {
      var isNight = !!state.isNight;
      var t1Vis = isFloorShown('T1');
      var t2Vis = isFloorShown('T2');

      // 1) PointLight thế giới (giữ visible=true cố định, chỉ đổi intensity -> 0ms không giật! Tự tắt theo tầng & Phần Điện)
      var elecT1Vis = !g.elecT1Group || !!g.elecT1Group.visible;
      var elecT2Vis = !g.elecT2Group || !!g.elecT2Group.visible;
      for (var pi = 0; pi < ls.pointLights.length; pi++) {
        var entry = ls.pointLights[pi];
        var flVis = entry.floor === 'T1' ? (t1Vis && elecT1Vis) : (t2Vis && elecT2Vis);
        entry.light.intensity = (isNight && flVis && isCircuitOn(entry.circuitId)) ? entry.maxIntensity : 0;
      }

      // 2) Từng bóng đèn Đ-* (chỉ sửa thuộc tính color/emissive tại chỗ để không đè _origMat của chuột phải!)
      ALL_LIGHT_CODES.forEach(function (code) {
        var le = ls.lightsByCode[code];
        var on = isCircuitOn(le.meta.circuitId);
        if (isNight) {
          if (on) {
            le.lampMat.color.setHex(0xfffef0);
            le.lampMat.emissive.setHex(0xfbbf24);
            le.lampMat.emissiveIntensity = 1.35;
          } else {
            le.lampMat.color.setHex(0x334155);
            le.lampMat.emissive.setHex(0x0f172a);
            le.lampMat.emissiveIntensity = 0.05;
          }
          if (le.haloGroup) le.haloGroup.visible = on;
        } else {
          var showDimOff = state.hasCustomToggles && !on;
          if (showDimOff) {
            le.lampMat.color.setHex(0x94a3b8);
            le.lampMat.emissive.setHex(0x1e293b);
            le.lampMat.emissiveIntensity = 0.08;
          } else {
            le.lampMat.color.setHex(0xfef08a);
            le.lampMat.emissive.setHex(0xf59e0b);
            le.lampMat.emissiveIntensity = 0.45;
          }
          if (le.haloGroup) le.haloGroup.visible = false;
        }
      });

      // 3) Viền LED gương 3 WC
      var wcMap = {
        'WC-T1': 'T1_WC_H1',
        'WC-P1': 'P1_WC_H1',
        'WC-P2': 'P2_WC_H1'
      };
      if (refs.wcMirrorLeds) {
        Object.keys(wcMap).forEach(function (wk) {
          var m = refs.wcMirrorLeds[wk];
          if (!m) return;
          var on = isCircuitOn(wcMap[wk]);
          if (isNight) {
            m.color.setHex(on ? 0xe0f2fe : 0x1e293b);
            m.emissive.setHex(on ? 0x7dd3fc : 0x0f172a);
            m.emissiveIntensity = on ? 1.1 : 0.04;
          } else {
            m.color.setHex(state.hasCustomToggles && !on ? 0x94a3b8 : 0xfef08a);
            m.emissive.setHex(state.hasCustomToggles && !on ? 0x1e293b : 0xf59e0b);
            m.emissiveIntensity = state.hasCustomToggles && !on ? 0.06 : 0.45;
          }
        });
      }

      // 4) Thanh LED dưới đáy tủ bếp trên & 02 đèn LED âm gầm máy hút mùi chữ T (đi theo CT-T1-02 Hạt 1)
      if (refs.kitchenStripMat) {
        var kOn = isCircuitOn('T1_BEP_H1');
        if (isNight) {
          refs.kitchenStripMat.color.setHex(kOn ? 0xfffbeb : 0x475569);
          refs.kitchenStripMat.emissive.setHex(kOn ? 0xfde68a : 0x0f172a);
          refs.kitchenStripMat.emissiveIntensity = kOn ? 1.45 : 0.02;
        } else {
          refs.kitchenStripMat.color.setHex(kOn ? 0xfef3c7 : 0x94a3b8);
          refs.kitchenStripMat.emissive.setHex(kOn ? 0xf59e0b : 0x1e293b);
          refs.kitchenStripMat.emissiveIntensity = kOn ? 0.60 : 0.02;
        }
      }
      if (refs.hoodLampMat) {
        var hOn = isCircuitOn('T1_BEP_H1');
        if (isNight) {
          refs.hoodLampMat.color.setHex(hOn ? 0xfffbeb : 0x475569);
          refs.hoodLampMat.emissive.setHex(hOn ? 0xfde68a : 0x0f172a);
          refs.hoodLampMat.emissiveIntensity = hOn ? 1.60 : 0.02;
        } else {
          refs.hoodLampMat.color.setHex(hOn ? 0xfef3c7 : 0x94a3b8);
          refs.hoodLampMat.emissive.setHex(hOn ? 0xf59e0b : 0x1e293b);
          refs.hoodLampMat.emissiveIntensity = hOn ? 0.65 : 0.02;
        }
      }

      // 5) Đèn LED báo trên từng phím công tắc
      ls.switches.forEach(function (sw) {
        sw.gangs.forEach(function (gr) {
          var isOn = isCircuitOn(gr.circuitId);
          var rockerState = isOn;
          if (sw.code === 'CT-CH-01' && gr.gang === 1) rockerState = state.stairRockerT1;
          if (sw.code === 'CT-CH-02' && gr.gang === 1) rockerState = state.stairRockerT2;
          if (sw.code === 'CT-CH-04' && gr.gang === 2) rockerState = state.balcStripRockerT1;
          if (sw.code === 'CT-CH-03' && gr.gang === 2) rockerState = state.balcStripRockerT2;
          gr.targetRotX = rockerState ? -0.16 : 0.16;

          if (isOn) {
            gr.ledMat.color.setHex(gr.gang === 1 ? 0xfef08a : 0x7dd3fc);
            gr.ledMat.emissive.setHex(gr.gang === 1 ? 0xf59e0b : 0x0ea5e9);
            gr.ledMat.emissiveIntensity = isNight ? 1.25 : 0.7;
            gr.rockerMat.color.setHex(gr.gang === 1 ? 0xfffbeb : 0xf0f9ff);
          } else {
            gr.ledMat.color.setHex(0xef4444);
            gr.ledMat.emissive.setHex(0xdc2626);
            gr.ledMat.emissiveIntensity = isNight ? 0.85 : 0.25;
            gr.rockerMat.color.setHex(sw.meta.isTwoWay && gr.gang === 1 ? 0xfef3c7 : 0xf8fafc);
          }
        });
      });

      syncHudVisibility();
    }

    // Xóa toàn bộ tia dẫn hướng 3D cũ & giải phóng bộ nhớ GPU
    function clearTraceLines() {
      while (traceGroup.children.length > 0) {
        var ch = traceGroup.children[0];
        traceGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) ch.material.dispose();
      }
    }

    // Vẽ đường tia sáng 3D cong nối từ công tắc đang chọn tới đúng các bóng đèn / quạt hút mà nó bật
    function rebuildTraceLines() {
      clearTraceLines();
      var code = state.selectedSwitchCode;
      if (!code || !ls.switchesByCode[code]) return;
      var shouldDraw = state.isNight ? state.showTraces : state.dayTraceActive;
      if (!shouldDraw) return;

      var swRec = ls.switchesByCode[code];
      if (!isFloorShown(swRec.meta.floor)) return;

      g.rootGroup.updateMatrixWorld(true);
      swRec.node.getWorldPosition(tmpVecA);
      var startPos = tmpVecA.clone();

      // Chấm phát sáng tại công tắc
      var startDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 14, 10),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthTest: false })
      );
      startDot.position.copy(startPos);
      startDot.renderOrder = 945;
      startDot.raycast = noRaycast;
      traceGroup.add(startDot);

      swRec.meta.gangs.forEach(function (gInfo) {
        if (state.selectedGang && state.selectedGang !== gInfo.gang) return;
        var gOn = isCircuitOn(gInfo.circuitId);
        var lineColor = gOn ? (gInfo.gang === 1 ? 0xfbbf24 : 0x38bdf8) : 0x94a3b8;
        var lineOp = gOn ? 0.92 : 0.42;

        (gInfo.targetCodes || []).forEach(function (tCode) {
          var tInfo = getTargetWorldInfo(tCode);
          if (!tInfo || !isFloorShown(tInfo.floor)) return;

          var leObj = ls.lightsByCode[tCode];
          var targetPoints = [];
          if (leObj && leObj.subTargets && leObj.subTargets.length) {
            leObj.subTargets.forEach(function (stNode) {
              if (!isObjectVisible(stNode)) return;
              stNode.getWorldPosition(tmpVecB);
              targetPoints.push(tmpVecB.clone());
            });
          }
          if (!targetPoints.length) targetPoints.push(tInfo.pos);

          targetPoints.forEach(function (ptEnd) {
            var mid = startPos.clone().lerp(ptEnd, 0.5);
            mid.y = Math.max(startPos.y, ptEnd.y) + 0.24;
            var curve = new THREE.QuadraticBezierCurve3(startPos, mid, ptEnd);
            var tubeGeo = new THREE.TubeGeometry(curve, 24, gOn ? 0.015 : 0.009, 8, false);
            var tubeMat = new THREE.MeshBasicMaterial({
              color: lineColor,
              transparent: true,
              opacity: lineOp,
              depthTest: false
            });
            var tube = new THREE.Mesh(tubeGeo, tubeMat);
            tube.renderOrder = 940;
            tube.raycast = noRaycast;
            traceGroup.add(tube);

            var endBall = new THREE.Mesh(
              new THREE.SphereGeometry(gOn ? 0.068 : 0.044, 14, 10),
              new THREE.MeshBasicMaterial({
                color: lineColor,
                transparent: true,
                opacity: gOn ? 0.96 : 0.55,
                depthTest: false
              })
            );
            endBall.position.copy(ptEnd);
            endBall.renderOrder = 946;
            endBall.raycast = noRaycast;
            traceGroup.add(endBall);
          });
        });
      });

      // Nếu là công tắc đảo chiều 2 chiều cầu thang: vẽ thêm tia liên động tới công tắc đối diện khi cả 2 tầng đang hiển thị
      if (swRec.meta.isTwoWay && swRec.meta.partnerCode && ls.switchesByCode[swRec.meta.partnerCode]) {
        var partner = ls.switchesByCode[swRec.meta.partnerCode];
        if (isFloorShown(partner.meta.floor)) {
          partner.node.getWorldPosition(tmpVecB);
          var pMid = startPos.clone().lerp(tmpVecB, 0.5);
          pMid.x -= 0.45;
          var pCurve = new THREE.QuadraticBezierCurve3(startPos, pMid, tmpVecB.clone());
          var pGeo = new THREE.TubeGeometry(pCurve, 24, 0.009, 8, false);
          var pMat = new THREE.MeshBasicMaterial({
            color: 0x2dd4bf,
            transparent: true,
            opacity: 0.72,
            depthTest: false
          });
          var pTube = new THREE.Mesh(pGeo, pMat);
          pTube.renderOrder = 939;
          pTube.raycast = noRaycast;
          traceGroup.add(pTube);
        }
      }
    }

    function syncHudVisibility() {
      var measureOpen = !!(measureHud && measureHud.style.display !== 'none');
      if (hud) {
        hud.style.display = (state.isNight && !measureOpen) ? 'flex' : 'none';
      }
      if (hudBody) {
        hudBody.style.display = state.hudCollapsed ? 'none' : 'flex';
      }
      if (btnCollapse) {
        btnCollapse.textContent = state.hudCollapsed ? '▼' : '▲';
      }
    }

    function getLightStats() {
      var onCount = 0;
      ALL_LIGHT_CODES.forEach(function (c) {
        if (isCircuitOn(ls.lightsByCode[c].meta.circuitId)) onCount++;
      });
      var fansOn = 0;
      ['T1_WC_H2', 'P1_WC_H2', 'P2_WC_H2'].forEach(function (fc) {
        if (isCircuitOn(fc)) fansOn++;
      });
      return { onCount: onCount, total: ALL_LIGHT_CODES.length, fansOn: fansOn };
    }

    function buildPinDomElements() {
      if (!pinsLayer) return;
      pinsLayer.innerHTML = '';
      switchPinMap = {};
      targetTagMap = {};

      ls.switches.forEach(function (sw) {
        var wrap = document.createElement('div');
        wrap.className = 'switch-pin-3d';
        wrap.style.display = 'none';

        var isSingle = (sw.meta.gangs.length === 1);
        var mainBtn = document.createElement('button');
        mainBtn.type = 'button';
        mainBtn.className = 'switch-pin-main';
        mainBtn.textContent = (sw.meta.isTwoWay ? '🔀 ' : (sw.meta.isBalcony || sw.meta.isExterior ? '💡 ' : '🔘 ')) + sw.code;
        mainBtn.title = sw.meta.title + (isSingle ? ' (Nhấn để Bật/Tắt)' : ' (Nhấn để chuyển vòng H1 → H2 → Cả 2 → Tắt)');
        mainBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          cycleSwitch(sw.code);
        });

        var h1Btn = document.createElement('button');
        h1Btn.type = 'button';
        h1Btn.className = 'switch-pin-gang';
        h1Btn.textContent = isSingle ? (sw.meta.isBalcony ? 'BC' : 'H1') : 'H1';
        h1Btn.title = (isSingle ? 'Phím đơn: ' : 'Hạt 1: ') + (sw.meta.gangs[0] ? sw.meta.gangs[0].desc : '');
        h1Btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          toggleSwitchGang(sw.code, 1);
        });

        wrap.appendChild(mainBtn);
        wrap.appendChild(h1Btn);

        var h2Btn = null;
        if (!isSingle) {
          h2Btn = document.createElement('button');
          h2Btn.type = 'button';
          h2Btn.className = 'switch-pin-gang';
          h2Btn.textContent = 'H2';
          h2Btn.title = 'Hạt 2: ' + (sw.meta.gangs[1] ? sw.meta.gangs[1].desc : '');
          h2Btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            toggleSwitchGang(sw.code, 2);
          });
          wrap.appendChild(h2Btn);
        }

        pinsLayer.appendChild(wrap);
        switchPinMap[sw.code] = { el: wrap, mainBtn: mainBtn, h1Btn: h1Btn, h2Btn: h2Btn };
      });

      var allCodes = ALL_LIGHT_CODES.concat(['QH-WC1', 'QH-P1', 'QH-P2']);
      allCodes.forEach(function (tCode) {
        var el = document.createElement('div');
        el.className = 'light-target-tag-3d';
        el.style.display = 'none';
        pinsLayer.appendChild(el);
        targetTagMap[tCode] = { el: el };
      });
    }
    buildPinDomElements();

    function syncPinStyles() {
      ls.switches.forEach(function (sw) {
        var pm = switchPinMap[sw.code];
        if (!pm) return;
        var g1On = sw.meta.gangs[0] ? isCircuitOn(sw.meta.gangs[0].circuitId) : false;
        var g2On = sw.meta.gangs[1] ? isCircuitOn(sw.meta.gangs[1].circuitId) : false;
        var isSel = state.selectedSwitchCode === sw.code;
        pm.el.classList.toggle('is-selected', isSel);
        pm.el.classList.toggle('is-any-on', g1On || g2On);
        pm.h1Btn.classList.toggle('is-on-h1', g1On);
        if (pm.h2Btn) pm.h2Btn.classList.toggle('is-on-h2', g2On);
      });
    }

    function renderSelectedPanel() {
      if (!selectedBox) return;
      selectedBox.innerHTML = '';
      var code = state.selectedSwitchCode;
      if (!code || !ls.switchesByCode[code]) {
        var hint = document.createElement('div');
        hint.className = 'text-[11px] text-slate-300 leading-snug';
        hint.textContent = 'Nhấn vào bất kỳ công tắc nào trên mô hình 3D, trên nhãn [🔘 CT-...] hoặc danh sách bên dưới để xem nó bật những đèn nào.';
        selectedBox.appendChild(hint);
        return;
      }

      var sw = ls.switchesByCode[code];
      var m = sw.meta;

      var head = document.createElement('div');
      head.className = 'flex items-start justify-between gap-2';
      var hLeft = document.createElement('div');
      hLeft.className = 'min-w-0';
      var titleEl = document.createElement('div');
      titleEl.className = 'text-[11.5px] font-extrabold text-amber-300 leading-snug';
      titleEl.textContent = (m.isTwoWay ? '🔀 ' : '🔘 ') + m.code + ' — ' + m.shortName;
      var subEl = document.createElement('div');
      subEl.className = 'text-[10px] text-slate-300 leading-snug';
      subEl.textContent = m.posDesc + ' · ' + m.breaker + ' · ' + m.meter;
      hLeft.appendChild(titleEl);
      hLeft.appendChild(subEl);

      var btnFocus = document.createElement('button');
      btnFocus.type = 'button';
      btnFocus.className = 'px-2 py-1 rounded-lg bg-slate-700 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold text-white shrink-0 transition';
      btnFocus.textContent = '🎯 Soi';
      btnFocus.addEventListener('click', function () { focusSwitch(m.code); });

      head.appendChild(hLeft);
      head.appendChild(btnFocus);
      selectedBox.appendChild(head);

      var gangsWrap = document.createElement('div');
      gangsWrap.className = 'grid grid-cols-1 gap-1.5 mt-1.5';
      var hiddenFloorNeeded = null;

      m.gangs.forEach(function (gInfo) {
        var on = isCircuitOn(gInfo.circuitId);
        var card = document.createElement('button');
        card.type = 'button';
        var isH1 = gInfo.gang === 1;
        card.className = 'w-full text-left px-2.5 py-1.5 rounded-xl border transition flex items-start justify-between gap-2 ' + (
          on
            ? (isH1 ? 'bg-amber-500/20 border-amber-400 text-amber-100' : 'bg-sky-500/20 border-sky-400 text-sky-100')
            : 'bg-slate-800/80 border-slate-600 text-slate-300 hover:bg-slate-800'
        );

        var left = document.createElement('div');
        left.className = 'min-w-0';
        var lbl = document.createElement('div');
        lbl.className = 'text-[10.5px] font-extrabold';
        lbl.textContent = (m.gangs.length === 1 ? 'Phím đơn' : ('Hạt ' + gInfo.gang + (gInfo.isTwoWay ? ' (2 chiều)' : ''))) + ': ' + gInfo.label;
        var desc = document.createElement('div');
        desc.className = 'text-[10px] opacity-90 leading-snug mt-0.5';
        desc.textContent = '→ ' + gInfo.desc;
        left.appendChild(lbl);
        left.appendChild(desc);

        var badge = document.createElement('span');
        badge.className = 'px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold shrink-0 ' + (
          on ? (isH1 ? 'bg-amber-400 text-slate-950' : 'bg-sky-400 text-slate-950') : 'bg-slate-700 text-slate-300'
        );
        badge.textContent = on ? 'BẬT' : 'TẮT';

        card.appendChild(left);
        card.appendChild(badge);
        card.addEventListener('click', function () {
          toggleSwitchGang(m.code, gInfo.gang);
        });
        gangsWrap.appendChild(card);

        (gInfo.targetCodes || []).forEach(function (tc) {
          var ti = getTargetWorldInfo(tc);
          if (ti && !isFloorShown(ti.floor)) hiddenFloorNeeded = ti.floor;
        });
      });

      selectedBox.appendChild(gangsWrap);

      if (hiddenFloorNeeded) {
        var warnBtn = document.createElement('button');
        warnBtn.type = 'button';
        warnBtn.className = 'mt-1.5 w-full px-2 py-1 rounded-lg bg-cyan-900/70 hover:bg-cyan-800 border border-cyan-500/60 text-cyan-200 text-[10px] font-bold transition';
        warnBtn.textContent = '👁️ Có đèn ở ' + (hiddenFloorNeeded === 'T2' ? 'Tầng 2' : 'Tầng 1') + ' đang ẩn — Bấm để hiện cả 2 tầng';
        warnBtn.addEventListener('click', function () {
          if (chkT1) chkT1.checked = true;
          if (chkT2) chkT2.checked = true;
          if (chkRoof && hiddenFloorNeeded === 'T2') chkRoof.checked = false;
          if (chkT1) chkT1.dispatchEvent(new Event('change'));
          rebuildTraceLines();
          renderSelectedPanel();
        });
        selectedBox.appendChild(warnBtn);
      }
    }

    function renderSwitchList() {
      if (!listEl) return;
      listEl.innerHTML = '';

      ls.switches.forEach(function (sw) {
        var m = sw.meta;
        if (state.filterFloor === 'BC') {
          if (!m.isBalcony && !m.isExterior) return;
        } else if (state.filterFloor !== 'all' && m.floor !== state.filterFloor) {
          return;
        }

        var g1 = m.gangs[0];
        var g2 = m.gangs[1];
        var isSingle = !g2;
        var g1On = g1 ? isCircuitOn(g1.circuitId) : false;
        var g2On = g2 ? isCircuitOn(g2.circuitId) : false;
        var isSel = state.selectedSwitchCode === m.code;

        var row = document.createElement('div');
        row.className = 'p-2 rounded-xl border transition ' + (
          isSel ? 'bg-slate-800 border-amber-400/90 shadow-md' : 'bg-slate-900/70 border-slate-700/80 hover:border-slate-500'
        );

        var top = document.createElement('div');
        top.className = 'flex items-center justify-between gap-1.5';

        var infoBtn = document.createElement('button');
        infoBtn.type = 'button';
        infoBtn.className = 'text-left min-w-0 flex-1';
        infoBtn.innerHTML = '';
        var tLine = document.createElement('div');
        tLine.className = 'text-[10.5px] font-extrabold text-white truncate';
        tLine.textContent = (m.isTwoWay ? '🔀 ' : (m.isBalcony || m.isExterior ? '💡 ' : '🔘 ')) + m.code + ' · ' + m.shortName;
        var fLine = document.createElement('div');
        fLine.className = 'text-[9.5px] text-slate-400 truncate';
        fLine.textContent = (m.floor === 'T1' ? 'Tầng 1' : 'Tầng 2') + ' · ' + m.breaker + ((m.isBalcony || m.isExterior) ? ' · ' + m.meter : '');
        infoBtn.appendChild(tLine);
        infoBtn.appendChild(fLine);
        infoBtn.addEventListener('click', function () {
          cycleSwitch(m.code);
        });

        var actions = document.createElement('div');
        actions.className = 'flex items-center gap-1 shrink-0';

        var bH1 = document.createElement('button');
        bH1.type = 'button';
        bH1.className = 'px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold border transition ' + (
          g1On ? 'bg-amber-400 text-slate-950 border-amber-300' : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'
        );
        bH1.textContent = isSingle ? (g1On ? 'BẬT' : (m.isBalcony ? 'BC' : 'H1')) : 'H1';
        bH1.title = g1 ? ((isSingle ? 'Phím đơn: ' : 'Hạt 1: ') + g1.desc) : '';
        bH1.addEventListener('click', function (ev) {
          ev.stopPropagation();
          toggleSwitchGang(m.code, 1);
        });

        var bAim = document.createElement('button');
        bAim.type = 'button';
        bAim.className = 'w-6 h-6 rounded-md bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 border border-slate-600 text-[10px] flex items-center justify-center transition';
        bAim.textContent = '🎯';
        bAim.title = 'Đưa góc nhìn 3D tới công tắc ' + m.code;
        bAim.addEventListener('click', function (ev) {
          ev.stopPropagation();
          focusSwitch(m.code);
        });

        actions.appendChild(bH1);
        if (!isSingle) {
          var bH2 = document.createElement('button');
          bH2.type = 'button';
          bH2.className = 'px-1.5 py-0.5 rounded-md text-[9.5px] font-extrabold border transition ' + (
            g2On ? 'bg-sky-400 text-slate-950 border-sky-300' : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'
          );
          bH2.textContent = 'H2';
          bH2.title = g2 ? ('Hạt 2: ' + g2.desc) : '';
          bH2.addEventListener('click', function (ev) {
            ev.stopPropagation();
            toggleSwitchGang(m.code, 2);
          });
          actions.appendChild(bH2);
        }
        actions.appendChild(bAim);
        top.appendChild(infoBtn);
        top.appendChild(actions);
        row.appendChild(top);
        listEl.appendChild(row);
      });
    }

    function renderHud() {
      var stats = getLightStats();
      if (hudCountBadge) {
        hudCountBadge.textContent = 'Đang sáng: ' + stats.onCount + '/' + stats.total + ' đèn' + (stats.fansOn ? ' · ' + stats.fansOn + ' quạt' : '');
      }
      if (btnTogglePins) {
        btnTogglePins.textContent = state.showPins ? '📍 Nhãn 3D: Bật' : '📍 Nhãn 3D: Tắt';
        btnTogglePins.classList.toggle('night-chip-active', state.showPins);
      }
      if (btnToggleTraces) {
        btnToggleTraces.textContent = state.showTraces ? '🔦 Tia nối: Bật' : '🔦 Tia nối: Tắt';
        btnToggleTraces.classList.toggle('night-chip-active', state.showTraces);
      }
      filterBtns.forEach(function (b) {
        b.classList.toggle('night-chip-active', b.getAttribute('data-night-filter') === state.filterFloor);
      });
      syncPinStyles();
      renderSelectedPanel();
      renderSwitchList();
    }

    function toggleSwitchGang(code, gangNum) {
      var sw = ls.switchesByCode[code];
      if (!sw) return;
      var gInfo = sw.meta.gangs[gangNum - 1];
      if (!gInfo) return;
      state.selectedSwitchCode = code;
      state.selectedGang = gangNum;
      if (!state.isNight) state.dayTraceActive = true;
      toggleCircuit(gInfo.circuitId, code);
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    // Chuyển vòng thông minh: Hạt 1 BẬT -> Hạt 2 BẬT -> Cả 2 BẬT -> Tắt cả 2
    function cycleSwitch(code) {
      var sw = ls.switchesByCode[code];
      if (!sw) return;
      if (sw.meta.gangs.length === 1) {
        toggleSwitchGang(code, 1);
        return;
      }
      var g1 = sw.meta.gangs[0];
      var g2 = sw.meta.gangs[1];
      var on1 = g1 ? isCircuitOn(g1.circuitId) : false;
      var on2 = g2 ? isCircuitOn(g2.circuitId) : false;
      var next1, next2, selGang;

      if (!on1 && !on2) {
        next1 = true; next2 = false; selGang = 1;
      } else if (on1 && !on2) {
        next1 = false; next2 = true; selGang = 2;
      } else if (!on1 && on2) {
        next1 = true; next2 = true; selGang = 0;
      } else {
        next1 = false; next2 = false; selGang = 0;
      }
      state.selectedSwitchCode = code;
      state.selectedGang = selGang;
      if (!state.isNight) state.dayTraceActive = true;
      if (g1) setCircuitState(g1.circuitId, next1, code);
      if (g2) setCircuitState(g2.circuitId, next2, code);
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    function handle3DSwitchClick(switchMeta, gangHit) {
      if (!switchMeta || !ls.switchesByCode[switchMeta.code]) return;
      var sw = ls.switchesByCode[switchMeta.code];
      g.rootGroup.updateMatrixWorld(true);
      sw.node.getWorldPosition(tmpVecA);
      var dist = camera.position.distanceTo(tmpVecA);
      if (dist < 3.2 && (gangHit === 1 || gangHit === 2)) {
        toggleSwitchGang(switchMeta.code, gangHit);
      } else {
        cycleSwitch(switchMeta.code);
      }
    }

    function focusSwitch(code) {
      var sw = ls.switchesByCode[code];
      if (!sw) return;
      state.selectedSwitchCode = code;
      state.selectedGang = 0;
      var fl = sw.meta.floor;
      var changedLayer = false;
      if (fl === 'T1' && chkT1 && !chkT1.checked) {
        chkT1.checked = true;
        changedLayer = true;
      }
      if (fl === 'T2' && chkT2 && !chkT2.checked) {
        chkT2.checked = true;
        changedLayer = true;
      }
      if (fl === 'T2' && chkRoof && chkRoof.checked) {
        chkRoof.checked = false;
        changedLayer = true;
      }
      if (sw.meta.isTwoWay) {
        if (chkT1 && !chkT1.checked) { chkT1.checked = true; changedLayer = true; }
        if (chkT2 && !chkT2.checked) { chkT2.checked = true; changedLayer = true; }
        if (chkRoof && chkRoof.checked) { chkRoof.checked = false; changedLayer = true; }
      }
      if (changedLayer && chkT1) {
        chkT1.dispatchEvent(new Event('change'));
      }
      // Nếu là công tắc ngoại thất/ban công thì tắt tạm cắt tường để thấy trọn đèn tường cao 1,72–2,34 m!
      if ((sw.meta.isBalcony || sw.meta.isExterior) && chkCutWall && chkCutWall.checked) {
        chkCutWall.checked = false;
        chkCutWall.dispatchEvent(new Event('change'));
      } else if (chkCutWall && chkCutWall.checked) {
        var rCut = document.getElementById('range-cutheight');
        if (rCut && Number(rCut.value) < 115) {
          rCut.value = '115';
          rCut.dispatchEvent(new Event('input'));
        }
      }
      var preset = SWITCH_CAMERA_FOCUS[code];
      if (preset && camState) {
        camState.desiredTarget.set(preset.t[0], preset.t[1], preset.t[2]);
        camState.desiredSpherical.set(preset.r, preset.phi, preset.theta);
      }
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
      if (ns.viewState) ns.viewState.scheduleSave(80);
    }

    function onLightPresetChanged(key) {
      var enteringNight = (key === 'night');
      var wasNight = state.isNight;
      state.isNight = enteringNight;
      if (enteringNight && !wasNight && !state.hasCustomToggles) {
        CIRCUIT_IDS.forEach(function (cid) { state.circuits[cid] = false; });
        state.stairRockerT1 = false;
        state.stairRockerT2 = false;
        state.balcStripRockerT1 = false;
        state.balcStripRockerT2 = false;
      }
      if (!enteringNight) {
        state.dayTraceActive = false;
      }
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
    }

    // Gắn sự kiện nút trên #night-switch-hud
    if (btnCollapse) {
      btnCollapse.addEventListener('click', function () {
        state.hudCollapsed = !state.hudCollapsed;
        syncHudVisibility();
        if (ns.viewState) ns.viewState.scheduleSave(80);
      });
    }
    if (btnExitNight) {
      btnExitNight.addEventListener('click', function () {
        if (refs.exitNightModeToDay) refs.exitNightModeToDay();
      });
    }
    if (btnAllOff) btnAllOff.addEventListener('click', function () { setAllCircuits(false); });
    if (btnAllOn) btnAllOn.addEventListener('click', function () { setAllCircuits(true); });
    if (btnFacadeShow) btnFacadeShow.addEventListener('click', applyNightFacadeShowcase);
    if (btnTogglePins) {
      btnTogglePins.addEventListener('click', function () {
        state.showPins = !state.showPins;
        renderHud();
        if (ns.viewState) ns.viewState.scheduleSave(80);
      });
    }
    if (btnToggleTraces) {
      btnToggleTraces.addEventListener('click', function () {
        state.showTraces = !state.showTraces;
        rebuildTraceLines();
        renderHud();
        if (ns.viewState) ns.viewState.scheduleSave(80);
      });
    }
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filterFloor = btn.getAttribute('data-night-filter') || 'all';
        renderHud();
        if (ns.viewState) ns.viewState.scheduleSave(80);
      });
    });

    // Vòng lặp cập nhật từng khung hình: xoay phím công tắc, quay cánh quạt hút WC & chiếu tọa độ Pin nổi 3D
    function updateNightSwitchFrame() {
      var now = performance.now();
      var dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      // 1) Hoạt ảnh gạt phím công tắc & quay cánh quạt hút mùi WC
      for (var si = 0; si < ls.switches.length; si++) {
        var sw = ls.switches[si];
        for (var gi = 0; gi < sw.gangs.length; gi++) {
          var gr = sw.gangs[gi];
          if (Math.abs(gr.targetRotX - gr.currentRotX) > 0.002) {
            gr.currentRotX += (gr.targetRotX - gr.currentRotX) * 0.22;
            gr.pivot.rotation.x = gr.currentRotX;
          }
        }
      }
      if (refs.exhaustFans) {
        var fanSpeeds = [
          ['QH-WC1', 'T1_WC_H2'],
          ['QH-P1', 'P1_WC_H2'],
          ['QH-P2', 'P2_WC_H2']
        ];
        for (var fi = 0; fi < fanSpeeds.length; fi++) {
          var fn = refs.exhaustFans[fanSpeeds[fi][0]];
          if (fn && fn.userData.rotorGroup && isCircuitOn(fanSpeeds[fi][1])) {
            fn.userData.rotorGroup.rotation.z += dt * 11.5;
          }
        }
      }

      syncHudVisibility();

      // 2) Chiếu tọa độ 2D cho Pin Công tắc & Nhãn Đèn Đích (chỉ hiện khi ở Chế độ Buổi tối)
      if (!pinsLayer) return;
      if (!state.isNight) {
        if (pinsLayer.style.display !== 'none') pinsLayer.style.display = 'none';
        return;
      }
      if (pinsLayer.style.display !== 'block') pinsLayer.style.display = 'block';

      var cw = container.clientWidth || window.innerWidth;
      var ch = container.clientHeight || window.innerHeight;
      var topCutoff = 54;

      // Pin công tắc
      ls.switches.forEach(function (sw) {
        var pm = switchPinMap[sw.code];
        if (!pm) return;
        if (!state.showPins || !isObjectVisible(sw.node)) {
          pm.el.style.display = 'none';
          return;
        }
        sw.node.getWorldPosition(projVec);
        projVec.y += 0.24;
        projVec.project(camera);
        if (projVec.z > 1 || projVec.z < -1) {
          pm.el.style.display = 'none';
          return;
        }
        var sx = (projVec.x * 0.5 + 0.5) * cw;
        var sy = (-projVec.y * 0.5 + 0.5) * ch;
        if (sx < -40 || sx > cw + 40 || sy < topCutoff || sy > ch + 20) {
          pm.el.style.display = 'none';
          return;
        }
        pm.el.style.display = 'flex';
        pm.el.style.left = sx.toFixed(1) + 'px';
        pm.el.style.top = sy.toFixed(1) + 'px';
      });

      // Nhãn các bóng đèn / quạt hút thuộc công tắc đang chọn
      var activeTargetSet = {};
      if (state.selectedSwitchCode && ls.switchesByCode[state.selectedSwitchCode]) {
        var selSw = ls.switchesByCode[state.selectedSwitchCode];
        selSw.meta.gangs.forEach(function (gInfo) {
          if (state.selectedGang && state.selectedGang !== gInfo.gang) return;
          (gInfo.targetCodes || []).forEach(function (tc) {
            activeTargetSet[tc] = { gang: gInfo.gang, on: isCircuitOn(gInfo.circuitId) };
          });
        });
      }

      Object.keys(targetTagMap).forEach(function (tCode) {
        var tagObj = targetTagMap[tCode];
        var activeMeta = activeTargetSet[tCode];
        if (!activeMeta) {
          tagObj.el.style.display = 'none';
          return;
        }
        var ti = getTargetWorldInfo(tCode);
        if (!ti || !isObjectVisible(ti.node)) {
          tagObj.el.style.display = 'none';
          return;
        }
        ti.node.getWorldPosition(projVec);
        projVec.y += (ti.kind === 'fan' ? 0.22 : 0.16);
        projVec.project(camera);
        if (projVec.z > 1 || projVec.z < -1) {
          tagObj.el.style.display = 'none';
          return;
        }
        var tx = (projVec.x * 0.5 + 0.5) * cw;
        var ty = (-projVec.y * 0.5 + 0.5) * ch;
        if (tx < -40 || tx > cw + 40 || ty < topCutoff || ty > ch + 20) {
          tagObj.el.style.display = 'none';
          return;
        }
        tagObj.el.style.display = 'block';
        tagObj.el.style.left = tx.toFixed(1) + 'px';
        tagObj.el.style.top = ty.toFixed(1) + 'px';
        var icon = ti.kind === 'fan' ? (activeMeta.on ? '🌀 ' : '⭕ ') : (activeMeta.on ? '💡 ' : '🌑 ');
        var statusTxt = ti.kind === 'fan' ? (activeMeta.on ? 'CHẠY' : 'TẮT') : (activeMeta.on ? 'BẬT' : 'TẮT');
        tagObj.el.textContent = icon + ti.code + ' · ' + ti.title + ' (' + statusTxt + ')';
        tagObj.el.className = 'light-target-tag-3d ' + (
          activeMeta.on ? (activeMeta.gang === 1 ? 'is-on-h1' : 'is-on-h2') : 'is-off'
        );
      });
    }

    // Lưu / Khôi phục / Đặt lại mặc định
    function getNightSwitchSnapshot() {
      return {
        circuits: Object.assign({}, state.circuits),
        stairRockerT1: !!state.stairRockerT1,
        stairRockerT2: !!state.stairRockerT2,
        balcStripRockerT1: !!state.balcStripRockerT1,
        balcStripRockerT2: !!state.balcStripRockerT2,
        selectedSwitchCode: state.selectedSwitchCode || '',
        selectedGang: state.selectedGang || 0,
        filterFloor: state.filterFloor || 'all',
        showPins: !!state.showPins,
        showTraces: !!state.showTraces,
        hudCollapsed: !!state.hudCollapsed,
        hasCustomToggles: !!state.hasCustomToggles
      };
    }

    function restoreNightSwitchSnapshot(snap) {
      if (!snap || typeof snap !== 'object') return;
      if (snap.circuits && typeof snap.circuits === 'object') {
        CIRCUIT_IDS.forEach(function (cid) {
          if (typeof snap.circuits[cid] === 'boolean') {
            state.circuits[cid] = snap.circuits[cid];
          }
        });
      }
      if (typeof snap.stairRockerT1 === 'boolean') state.stairRockerT1 = snap.stairRockerT1;
      if (typeof snap.stairRockerT2 === 'boolean') state.stairRockerT2 = snap.stairRockerT2;
      if (typeof snap.balcStripRockerT1 === 'boolean') state.balcStripRockerT1 = snap.balcStripRockerT1;
      if (typeof snap.balcStripRockerT2 === 'boolean') state.balcStripRockerT2 = snap.balcStripRockerT2;
      if (typeof snap.selectedSwitchCode === 'string') state.selectedSwitchCode = snap.selectedSwitchCode;
      if (typeof snap.selectedGang === 'number') state.selectedGang = snap.selectedGang;
      if (typeof snap.filterFloor === 'string') state.filterFloor = snap.filterFloor;
      if (typeof snap.showPins === 'boolean') state.showPins = snap.showPins;
      if (typeof snap.showTraces === 'boolean') state.showTraces = snap.showTraces;
      if (typeof snap.hudCollapsed === 'boolean') state.hudCollapsed = snap.hudCollapsed;
      if (typeof snap.hasCustomToggles === 'boolean') state.hasCustomToggles = snap.hasCustomToggles;
      syncNightLighting();
      rebuildTraceLines();
      renderHud();
    }

    function resetNightSwitchDefaults() {
      CIRCUIT_IDS.forEach(function (cid) { state.circuits[cid] = false; });
      state.stairRockerT1 = false;
      state.stairRockerT2 = false;
      state.balcStripRockerT1 = false;
      state.balcStripRockerT2 = false;
      state.selectedSwitchCode = '';
      state.selectedGang = 0;
      state.dayTraceActive = false;
      state.filterFloor = 'all';
      state.showPins = true;
      state.showTraces = true;
      state.hudCollapsed = false;
      state.hasCustomToggles = false;
      syncNightLighting();
      clearTraceLines();
      renderHud();
    }

    // Đăng ký giao diện lập trình cho panel-controls.js & main.js
    refs.onLightPresetChanged = onLightPresetChanged;
    refs.syncNightLighting = syncNightLighting;
    refs.rebuildSwitchTrace = rebuildTraceLines;
    refs.updateNightSwitchFrame = updateNightSwitchFrame;
    refs.handle3DSwitchClick = handle3DSwitchClick;
    refs.toggleSwitchGang = toggleSwitchGang;
    refs.selectAndTraceSwitch = function (code, gang) {
      state.selectedSwitchCode = code || '';
      state.selectedGang = gang || 0;
      state.dayTraceActive = !state.isNight;
      rebuildTraceLines();
      renderHud();
    };
    refs.selectAndTraceLight = function (lightMeta) {
      if (!lightMeta || !lightMeta.switchCodes || !lightMeta.switchCodes.length) return;
      var sc = lightMeta.switchCodes[0];
      var sw = ls.switchesByCode[sc];
      var gNum = 0;
      if (sw) {
        sw.meta.gangs.forEach(function (gi) {
          if (gi.circuitId === lightMeta.circuitId) gNum = gi.gang;
        });
      }
      state.selectedSwitchCode = sc;
      state.selectedGang = gNum;
      state.dayTraceActive = !state.isNight;
      rebuildTraceLines();
      renderHud();
    };
    refs.clearSwitchTrace = function () {
      state.dayTraceActive = false;
      if (!state.isNight) {
        state.selectedSwitchCode = '';
        state.selectedGang = 0;
        clearTraceLines();
        renderHud();
      }
    };
    refs.isNightCircuitOn = isCircuitOn;
    refs.getNightSwitchSnapshot = getNightSwitchSnapshot;
    refs.restoreNightSwitchSnapshot = restoreNightSwitchSnapshot;
    refs.resetNightSwitchDefaults = resetNightSwitchDefaults;

    // Khởi tạo trạng thái ban đầu
    syncNightLighting();
    renderHud();
  };
})(window.House3D);
