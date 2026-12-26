/**
 * CÔNG CỤ ĐO KÍCH THƯỚC TRỰC TIẾP TRONG MÔ HÌNH 3D (THƯỚC ĐO 3D TƯƠNG TÁC):
 * - Bắt điểm thông minh CAD (Điểm đo cũ, Đỉnh góc, Trung điểm cạnh — lọc bỏ cạnh chéo mặt hộp, Cạnh, Bề mặt)
 * - 3 chế độ đo: Tự do (3D + chiếu ngang/đứng), Đo Ngang (khóa Y), Đo Đứng (khóa X/Z)
 * - Hỗ trợ giữ Shift khi đang đo Tự do để khóa nhanh theo trục X / Y / Z
 * - Hỗ trợ đo Nối tiếp (Chain), đổi đơn vị m / cm / mm, xóa từng phép đo, phím Esc / Ctrl+Z
 * - Không xung đột với kéo/xoay/zoom camera trên cả máy tính và cảm ứng đa điểm
 */
window.House3D = window.House3D || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  ns.ui.initMeasureTool = function (ctx) {
    var scene = ctx.scene;
    var camera = ctx.camera;
    var renderer = ctx.renderer;
    var container = ctx.container;
    var g = ctx.groups;
    var measureGroup = g.measureGroup;
    var measureLabelsLayer = ctx.measureLabelsLayer || document.getElementById('measure-labels-layer');
    var dom = renderer.domElement;
    var C = ns.CONSTS || { F1_H: 3.60 };

    if (!measureGroup || !measureLabelsLayer) return;

    // =========================================================================
    // TRẠNG THÁI CÔNG CỤ ĐO
    // =========================================================================
    var state = {
      active: false,
      mode: 'free', // 'free' | 'horiz' | 'vert'
      unit: 'm',    // 'm' | 'cm' | 'mm'
      snapEnabled: true,
      chainMode: false,
      showMeasures: true,
      shiftHeld: false,
      collapsed: false,
      pendingStart: null, // THREE.Vector3 | null
      hoverInfo: null,    // { point, rawPoint, snapType } | null
      nextId: 1,
      measurements: []    // { id, p1, p2, rawP2, mode, dist, horiz, dy, dx, dz, group, labelEl, markers }
    };

    var SNAP_COLORS = {
      point: 0x7c3aed,   // Tím - điểm đo sẵn
      vertex: 0xf59e0b,  // Vàng cam - đỉnh góc
      midpoint: 0x06b6d4,// Xanh lơ - trung điểm cạnh
      edge: 0x10b981,    // Xanh lá - cạnh
      surface: 0xe11d48  // Hồng đỏ - bề mặt
    };

    var SNAP_LABELS = {
      point: '🟣 Điểm đo sẵn',
      vertex: '🔶 Đỉnh góc',
      midpoint: '🔷 Trung điểm',
      edge: '🟢 Cạnh',
      surface: '🔴 Bề mặt'
    };

    var EXCLUDED_GROUPS = [
      g.axesGroup,
      g.dimsT1Group,
      g.dimsT2Group,
      g.structMepLabelsGroup,
      g.cctvConesGroup,
      measureGroup
    ];

    // =========================================================================
    // THAM CHIẾU PHẦN TỬ GIAO DIỆN
    // =========================================================================
    var quickMeasureBtn = document.getElementById('quick-measure');
    var toggleMeasureChk = document.getElementById('toggle-measure');
    var hud = document.getElementById('measure-hud');
    var hudBody = document.getElementById('measure-hud-body');
    var btnCollapse = document.getElementById('btn-measure-collapse');
    var btnClose = document.getElementById('btn-measure-close');
    var statusEl = document.getElementById('measure-status');
    var modeBtns = document.querySelectorAll('[data-measure-mode]');
    var unitBtns = document.querySelectorAll('[data-measure-unit]');
    var btnSnap = document.getElementById('btn-measure-snap');
    var btnChain = document.getElementById('btn-measure-chain');
    var liveMainEl = document.getElementById('measure-live-main');
    var liveSubEl = document.getElementById('measure-live-sub');
    var liveCoordEl = document.getElementById('measure-live-coord');
    var snapBadgeEl = document.getElementById('measure-snap-badge');
    var listEl = document.getElementById('measure-list');
    var countEl = document.getElementById('measure-count');
    var btnUndo = document.getElementById('btn-measure-undo');
    var btnToggleVis = document.getElementById('btn-measure-toggle-vis');
    var btnClear = document.getElementById('btn-measure-clear');

    var miniPill = document.getElementById('measure-mini-pill');
    var miniCountEl = document.getElementById('measure-mini-count');
    var btnMiniResume = document.getElementById('btn-mini-resume');
    var btnMiniVis = document.getElementById('btn-mini-vis');
    var btnMiniClear = document.getElementById('btn-mini-clear');

    var topBar = document.getElementById('top-bar');
    var chkXray = document.getElementById('toggle-xray');

    // =========================================================================
    // ĐỊNH DẠNG SỐ CHUẨN VIỆT NAM & TỌA ĐỘ
    // =========================================================================
    function formatIntDots(n) {
      var s = String(Math.round(n));
      return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }

    function formatLen(meters, unit) {
      var u = unit || state.unit;
      var val = Math.max(0, meters || 0);
      if (u === 'mm') {
        return formatIntDots(Math.round(val * 1000)) + ' mm';
      }
      if (u === 'cm') {
        return (val * 100).toFixed(1).replace('.', ',') + ' cm';
      }
      return val.toFixed(2).replace('.', ',') + ' m';
    }

    function formatCoord(y) {
      var f1h = C.F1_H || 3.60;
      var sign = y >= -0.0005 ? '+' : '';
      var str = 'Cao độ Y: ' + sign + y.toFixed(2).replace('.', ',') + ' m';
      if (y >= f1h - 0.01) {
        var relT2 = y - f1h;
        var sign2 = relT2 >= -0.0005 ? '+' : '';
        str += ' (' + sign2 + relT2.toFixed(2).replace('.', ',') + ' m so với sàn T2)';
      } else {
        str += ' (T1)';
      }
      return str;
    }

    function getModeShortLabel(mode) {
      if (mode === 'horiz') return '↔ Ngang';
      if (mode === 'vert') return '↕ Đứng';
      return '📏 Tự do';
    }

    // =========================================================================
    // QUẢN LÝ BỘ NHỚ THREE.JS
    // =========================================================================
    function disposeObject3D(obj) {
      if (!obj) return;
      obj.traverse(function (child) {
        if (child.geometry && typeof child.geometry.dispose === 'function') {
          child.geometry.dispose();
        }
        if (child.material) {
          if (Array.isArray(child.material)) {
            for (var i = 0; i < child.material.length; i++) {
              if (child.material[i] && typeof child.material[i].dispose === 'function') {
                child.material[i].dispose();
              }
            }
          } else if (typeof child.material.dispose === 'function') {
            child.material.dispose();
          }
        }
      });
    }

    function clearGroup(grp) {
      while (grp.children.length > 0) {
        var ch = grp.children[0];
        grp.remove(ch);
        disposeObject3D(ch);
      }
    }

    // =========================================================================
    // THU THẬP MESH & BẮT ĐIỂM THÔNG MINH CAD
    // =========================================================================
    var raycaster = new THREE.Raycaster();
    var mouseNDC = new THREE.Vector2();
    var tmpProj = new THREE.Vector3();

    function isExcludedGroup(node) {
      for (var i = 0; i < EXCLUDED_GROUPS.length; i++) {
        if (EXCLUDED_GROUPS[i] && node === EXCLUDED_GROUPS[i]) return true;
      }
      return false;
    }

    function collectMeasurableMeshes(node, out) {
      if (!node || !node.visible || isExcludedGroup(node)) return;
      if (node.isMesh) {
        out.push(node);
      }
      var children = node.children;
      if (children && children.length) {
        for (var i = 0; i < children.length; i++) {
          collectMeasurableMeshes(children[i], out);
        }
      }
    }

    function isMaterialFaded(mat) {
      if (!mat) return false;
      if (Array.isArray(mat)) {
        for (var i = 0; i < mat.length; i++) {
          if (mat[i] && !(mat[i].transparent && mat[i].opacity < 0.35)) return false;
        }
        return true;
      }
      return !!(mat.transparent && mat.opacity < 0.35);
    }

    function worldToScreenPx(worldPos, rect) {
      tmpProj.copy(worldPos).project(camera);
      if (tmpProj.z > 1 || tmpProj.z < -1) return null;
      return {
        x: (tmpProj.x * 0.5 + 0.5) * rect.width + rect.left,
        y: (-tmpProj.y * 0.5 + 0.5) * rect.height + rect.top
      };
    }

    function closestPointOnSegment(p, a, b, out) {
      var abx = b.x - a.x;
      var aby = b.y - a.y;
      var abz = b.z - a.z;
      var lenSq = abx * abx + aby * aby + abz * abz;
      if (lenSq < 1e-10) return out.copy(a);
      var t = ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / lenSq;
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      return out.set(a.x + abx * t, a.y + aby * t, a.z + abz * t);
    }

    function pickPointAtClient(clientX, clientY) {
      var rect = dom.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;

      mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouseNDC, camera);

      var candidates = [];
      collectMeasurableMeshes(g.rootGroup, candidates);
      var hits = raycaster.intersectObjects(candidates, false);

      // Khi không chạm mesh, vẫn cho phép bắt vào các điểm đo sẵn nếu con trỏ ở gần
      if (state.snapEnabled && state.measurements.length > 0) {
        var bestOldPt = null;
        var bestOldDist = 16;
        for (var mi = 0; mi < state.measurements.length; mi++) {
          var m = state.measurements[mi];
          var ends = [m.p1, m.p2];
          for (var ei = 0; ei < 2; ei++) {
            var sp = worldToScreenPx(ends[ei], rect);
            if (!sp) continue;
            var pxDist = Math.hypot(sp.x - clientX, sp.y - clientY);
            if (pxDist <= bestOldDist) {
              bestOldDist = pxDist;
              bestOldPt = ends[ei].clone();
            }
          }
        }
        if (state.pendingStart) {
          var spStart = worldToScreenPx(state.pendingStart, rect);
          if (spStart) {
            var dStart = Math.hypot(spStart.x - clientX, spStart.y - clientY);
            if (dStart <= bestOldDist) {
              bestOldDist = dStart;
              bestOldPt = state.pendingStart.clone();
            }
          }
        }
        if (bestOldPt) {
          return {
            point: bestOldPt,
            rawPoint: hits.length ? hits[0].point.clone() : bestOldPt.clone(),
            snapType: 'point'
          };
        }
      }

      if (!hits.length) return null;

      // Xử lý ưu tiên mesh không bị làm mờ khi bật chế độ Xuyên thấu
      var chosenHit = hits[0];
      var isXray = !!(chkXray && chkXray.checked);
      if (isXray) {
        for (var hi = 0; hi < hits.length; hi++) {
          if (!isMaterialFaded(hits[hi].object.material)) {
            chosenHit = hits[hi];
            break;
          }
        }
      }

      var rawPoint = chosenHit.point.clone();
      if (!state.snapEnabled || !chosenHit.face || !chosenHit.object || !chosenHit.object.geometry) {
        return { point: rawPoint, rawPoint: rawPoint, snapType: 'surface' };
      }

      var geo = chosenHit.object.geometry;
      var posAttr = geo.attributes && geo.attributes.position;
      if (!posAttr) {
        return { point: rawPoint, rawPoint: rawPoint, snapType: 'surface' };
      }

      var face = chosenHit.face;
      var matW = chosenHit.object.matrixWorld;
      var va = new THREE.Vector3().fromBufferAttribute(posAttr, face.a).applyMatrix4(matW);
      var vb = new THREE.Vector3().fromBufferAttribute(posAttr, face.b).applyMatrix4(matW);
      var vc = new THREE.Vector3().fromBufferAttribute(posAttr, face.c).applyMatrix4(matW);

      // Ưu tiên 2: Đỉnh tam giác (<= 15px)
      var verts = [va, vb, vc];
      var bestVert = null;
      var bestVertPx = 15;
      for (var vi = 0; vi < 3; vi++) {
        var sv = worldToScreenPx(verts[vi], rect);
        if (!sv) continue;
        var dv = Math.hypot(sv.x - clientX, sv.y - clientY);
        if (dv <= bestVertPx) {
          bestVertPx = dv;
          bestVert = verts[vi];
        }
      }
      if (bestVert) {
        return { point: bestVert.clone(), rawPoint: rawPoint, snapType: 'vertex' };
      }

      // Xây dựng 3 cạnh của tam giác và lọc bỏ cạnh huyền của tam giác vuông (đường chéo mặt hộp BoxGeometry)
      var dAB2 = va.distanceToSquared(vb);
      var dBC2 = vb.distanceToSquared(vc);
      var dCA2 = vc.distanceToSquared(va);
      var edges = [
        { a: va, b: vb, len2: dAB2 },
        { a: vb, b: vc, len2: dBC2 },
        { a: vc, b: va, len2: dCA2 }
      ];
      var maxIdx = 0;
      if (edges[1].len2 > edges[maxIdx].len2) maxIdx = 1;
      if (edges[2].len2 > edges[maxIdx].len2) maxIdx = 2;
      var c2 = edges[maxIdx].len2;
      var sumOther2 = edges[(maxIdx + 1) % 3].len2 + edges[(maxIdx + 2) % 3].len2;
      var isRightTriangleHyp = (c2 > 1e-8) && (Math.abs(sumOther2 - c2) < 0.002 * c2);

      // Ưu tiên 3: Trung điểm cạnh (<= 12px) — bỏ qua cạnh huyền tam giác vuông
      var bestMid = null;
      var bestMidPx = 12;
      for (var ei2 = 0; ei2 < 3; ei2++) {
        if (isRightTriangleHyp && ei2 === maxIdx) continue;
        var mid = new THREE.Vector3().addVectors(edges[ei2].a, edges[ei2].b).multiplyScalar(0.5);
        var sm = worldToScreenPx(mid, rect);
        if (!sm) continue;
        var dm = Math.hypot(sm.x - clientX, sm.y - clientY);
        if (dm <= bestMidPx) {
          bestMidPx = dm;
          bestMid = mid;
        }
      }
      if (bestMid) {
        return { point: bestMid, rawPoint: rawPoint, snapType: 'midpoint' };
      }

      // Ưu tiên 4: Điểm gần nhất trên cạnh (<= 10px) — bỏ qua cạnh huyền tam giác vuông
      var bestEdgePt = null;
      var bestEdgePx = 10;
      var tmpClose = new THREE.Vector3();
      for (var ei3 = 0; ei3 < 3; ei3++) {
        if (isRightTriangleHyp && ei3 === maxIdx) continue;
        closestPointOnSegment(rawPoint, edges[ei3].a, edges[ei3].b, tmpClose);
        var se = worldToScreenPx(tmpClose, rect);
        if (!se) continue;
        var de = Math.hypot(se.x - clientX, se.y - clientY);
        if (de <= bestEdgePx) {
          bestEdgePx = de;
          bestEdgePt = tmpClose.clone();
        }
      }
      if (bestEdgePt) {
        return { point: bestEdgePt, rawPoint: rawPoint, snapType: 'edge' };
      }

      // Ưu tiên 5: Điểm bề mặt thô
      return { point: rawPoint, rawPoint: rawPoint, snapType: 'surface' };
    }

    function applyAxisConstraint(p1, rawP2) {
      if (!p1 || !rawP2) return rawP2 ? rawP2.clone() : null;
      var out = rawP2.clone();
      if (state.mode === 'horiz') {
        out.y = p1.y;
        return out;
      }
      if (state.mode === 'vert') {
        out.x = p1.x;
        out.z = p1.z;
        return out;
      }
      if (state.shiftHeld) {
        var dx = Math.abs(out.x - p1.x);
        var dy = Math.abs(out.y - p1.y);
        var dz = Math.abs(out.z - p1.z);
        if (dx >= dy && dx >= dz) {
          out.y = p1.y;
          out.z = p1.z;
        } else if (dy >= dx && dy >= dz) {
          out.x = p1.x;
          out.z = p1.z;
        } else {
          out.x = p1.x;
          out.y = p1.y;
        }
      }
      return out;
    }

    // =========================================================================
    // ĐỐI TƯỢNG HIỂN THỊ 3D: CON TRỎ SNAP, PREVIEW & ĐO ĐÃ LƯU
    // =========================================================================
    var hoverMarkerGroup = new THREE.Group();
    hoverMarkerGroup.visible = false;
    var hoverDotMat = new THREE.MeshBasicMaterial({ color: 0xe11d48, depthTest: false, transparent: true, opacity: 0.96 });
    var hoverRingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
    var hoverDot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), hoverDotMat);
    hoverDot.renderOrder = 1001;
    var hoverRing = new THREE.Mesh(new THREE.RingGeometry(0.038, 0.056, 24), hoverRingMat);
    hoverRing.renderOrder = 1001;
    hoverMarkerGroup.add(hoverDot, hoverRing);
    measureGroup.add(hoverMarkerGroup);

    var previewGroup = new THREE.Group();
    measureGroup.add(previewGroup);
    var previewLabelEl = document.createElement('div');
    previewLabelEl.className = 'measure-tag measure-tag-preview';
    previewLabelEl.style.display = 'none';
    measureLabelsLayer.appendChild(previewLabelEl);

    var previewState = {
      visible: false,
      midPoint: new THREE.Vector3(),
      p1: null,
      p2: null,
      markers: []
    };

    var savedGroup = new THREE.Group();
    measureGroup.add(savedGroup);

    function createEndpointMarker(pos, colorHex) {
      var mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        depthTest: false,
        transparent: true,
        opacity: 0.96
      });
      var mesh = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 14), mat);
      mesh.position.copy(pos);
      mesh.renderOrder = 1000;
      return mesh;
    }

    function createBeamSegment(p1, p2, colorHex, radius, opacity) {
      var grp = new THREE.Group();
      var dist = p1.distanceTo(p2);
      if (dist > 0.0005) {
        var cylGeo = new THREE.CylinderGeometry(radius, radius, dist, 8);
        var cylMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: opacity < 1,
          opacity: opacity
        });
        var cyl = new THREE.Mesh(cylGeo, cylMat);
        var mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
        var dir = new THREE.Vector3().subVectors(p2, p1).normalize();
        cyl.position.copy(mid);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        cyl.renderOrder = 997;
        grp.add(cyl);
      }

      var lineGeo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      var lineMat = new THREE.LineBasicMaterial({
        color: colorHex,
        depthTest: false,
        transparent: true,
        opacity: 0.95
      });
      var line = new THREE.Line(lineGeo, lineMat);
      line.renderOrder = 998;
      grp.add(line);
      return grp;
    }

    function createDashedGuide(p1, p2, colorHex) {
      if (p1.distanceTo(p2) < 0.004) return null;
      var geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
      var mat = new THREE.LineDashedMaterial({
        color: colorHex,
        dashSize: 0.08,
        gapSize: 0.05,
        depthTest: false,
        transparent: true,
        opacity: 0.72
      });
      var line = new THREE.Line(geo, mat);
      line.computeLineDistances();
      line.renderOrder = 996;
      return line;
    }

    function getBadgeColorForMode(mode) {
      if (mode === 'horiz') return { main: 0x0284c7, hex: '#0284c7' };
      if (mode === 'vert') return { main: 0x7c3aed, hex: '#7c3aed' };
      return { main: 0x0d9488, hex: '#0d9488' };
    }

    function computeMetrics(p1, p2) {
      var dx = p2.x - p1.x;
      var dy = p2.y - p1.y;
      var dz = p2.z - p1.z;
      return {
        dist: Math.sqrt(dx * dx + dy * dy + dz * dz),
        horiz: Math.sqrt(dx * dx + dz * dz),
        dy: Math.abs(dy),
        dx: Math.abs(dx),
        dz: Math.abs(dz)
      };
    }

    function rebuildPreviewVisuals() {
      clearGroup(previewGroup);
      previewState.markers = [];
      previewState.visible = false;
      previewLabelEl.style.display = 'none';

      if (!state.active || !state.pendingStart) return;

      var p1 = state.pendingStart;
      var mStart = createEndpointMarker(p1, 0xf59e0b);
      previewGroup.add(mStart);
      previewState.markers.push(mStart);

      if (!state.hoverInfo) return;

      var rawP2 = state.hoverInfo.point;
      var p2 = applyAxisConstraint(p1, rawP2);
      var col = getBadgeColorForMode(state.mode);
      var metrics = computeMetrics(p1, p2);

      var mEnd = createEndpointMarker(p2, col.main);
      previewGroup.add(mEnd);
      previewState.markers.push(mEnd);

      var seg = createBeamSegment(p1, p2, col.main, 0.008, 0.92);
      previewGroup.add(seg);

      // Đường gióng đứt nét hỗ trợ đọc trực quan
      if ((state.mode === 'horiz' || state.mode === 'vert') && rawP2.distanceTo(p2) > 0.015) {
        var guide = createDashedGuide(rawP2, p2, 0x64748b);
        if (guide) previewGroup.add(guide);
      } else if (state.mode === 'free' && metrics.horiz > 0.02 && metrics.dy > 0.02) {
        var corner = new THREE.Vector3(p2.x, p1.y, p2.z);
        var gHoriz = createDashedGuide(p1, corner, 0x0284c7);
        var gVert = createDashedGuide(corner, p2, 0x7c3aed);
        if (gHoriz) previewGroup.add(gHoriz);
        if (gVert) previewGroup.add(gVert);
      }

      previewState.p1 = p1.clone();
      previewState.p2 = p2.clone();
      previewState.midPoint.addVectors(p1, p2).multiplyScalar(0.5);
      previewState.visible = true;

      var subHtml = '';
      if (state.mode === 'free' && metrics.horiz > 0.02 && metrics.dy > 0.02) {
        subHtml = '<div class="measure-tag-sub">↔ ' + formatLen(metrics.horiz) + ' · ↕ ' + formatLen(metrics.dy) + '</div>';
      }
      previewLabelEl.innerHTML =
        '<div class="measure-tag-main" style="color:' + col.hex + ';">' + formatLen(metrics.dist) + '</div>' +
        subHtml;
      previewLabelEl.style.borderColor = col.hex;
    }

    function updateLabelContentForItem(item) {
      var col = getBadgeColorForMode(item.mode);
      var subText = '';
      if (item.mode === 'free' && item.horiz > 0.02 && item.dy > 0.02) {
        subText = '↔ ' + formatLen(item.horiz) + ' · ↕ ' + formatLen(item.dy);
      } else if (item.mode === 'horiz') {
        subText = 'Ngang';
      } else if (item.mode === 'vert') {
        subText = 'Đứng';
      }
      var mainSpan = item.labelEl.querySelector('.measure-tag-main');
      var subDiv = item.labelEl.querySelector('.measure-tag-sub');
      if (mainSpan) {
        mainSpan.textContent = '#' + item.id + ' · ' + formatLen(item.dist);
      }
      if (subDiv) {
        subDiv.textContent = subText;
        subDiv.style.display = subText ? 'block' : 'none';
      }
      item.labelEl.style.borderColor = col.hex;
    }

    function createSavedMeasurement(p1, p2, rawP2, mode) {
      var id = state.nextId++;
      var metrics = computeMetrics(p1, p2);
      var col = getBadgeColorForMode(mode);

      var grp = new THREE.Group();
      var m1 = createEndpointMarker(p1, col.main);
      var m2 = createEndpointMarker(p2, col.main);
      var seg = createBeamSegment(p1, p2, col.main, 0.0085, 0.96);
      grp.add(m1, m2, seg);

      if ((mode === 'horiz' || mode === 'vert') && rawP2 && rawP2.distanceTo(p2) > 0.015) {
        var guide = createDashedGuide(rawP2, p2, 0x94a3b8);
        if (guide) grp.add(guide);
      }

      savedGroup.add(grp);

      var badge = document.createElement('div');
      badge.className = 'measure-tag';
      badge.style.borderColor = col.hex;
      badge.style.display = state.showMeasures ? 'flex' : 'none';

      var textWrap = document.createElement('div');
      textWrap.className = 'measure-tag-body';
      var mainSpan = document.createElement('div');
      mainSpan.className = 'measure-tag-main';
      mainSpan.style.color = col.hex;
      var subDiv = document.createElement('div');
      subDiv.className = 'measure-tag-sub';
      textWrap.appendChild(mainSpan);
      textWrap.appendChild(subDiv);

      var delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'measure-tag-del';
      delBtn.title = 'Xóa phép đo #' + id;
      delBtn.textContent = '✕';
      delBtn.addEventListener('pointerdown', function (ev) {
        ev.stopPropagation();
      });
      delBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        deleteMeasurementById(id);
      });

      badge.appendChild(textWrap);
      badge.appendChild(delBtn);
      measureLabelsLayer.appendChild(badge);

      var item = {
        id: id,
        p1: p1.clone(),
        p2: p2.clone(),
        rawP2: rawP2 ? rawP2.clone() : p2.clone(),
        mid: new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5),
        mode: mode,
        dist: metrics.dist,
        horiz: metrics.horiz,
        dy: metrics.dy,
        dx: metrics.dx,
        dz: metrics.dz,
        group: grp,
        labelEl: badge,
        markers: [m1, m2]
      };
      updateLabelContentForItem(item);
      state.measurements.push(item);

      renderSavedList();
      syncHudUi();
    }

    function deleteMeasurementById(id) {
      for (var i = 0; i < state.measurements.length; i++) {
        if (state.measurements[i].id === id) {
          var item = state.measurements[i];
          savedGroup.remove(item.group);
          disposeObject3D(item.group);
          if (item.labelEl && item.labelEl.parentNode) {
            item.labelEl.parentNode.removeChild(item.labelEl);
          }
          state.measurements.splice(i, 1);
          break;
        }
      }
      renderSavedList();
      syncHudUi();
    }

    function clearAllMeasurements() {
      for (var i = 0; i < state.measurements.length; i++) {
        var item = state.measurements[i];
        savedGroup.remove(item.group);
        disposeObject3D(item.group);
        if (item.labelEl && item.labelEl.parentNode) {
          item.labelEl.parentNode.removeChild(item.labelEl);
        }
      }
      state.measurements = [];
      state.pendingStart = null;
      rebuildPreviewVisuals();
      renderSavedList();
      syncHudUi();
    }

    function undoAction() {
      if (state.pendingStart) {
        state.pendingStart = null;
        rebuildPreviewVisuals();
        syncHudUi();
        return;
      }
      if (state.measurements.length > 0) {
        var last = state.measurements[state.measurements.length - 1];
        deleteMeasurementById(last.id);
      }
    }

    // =========================================================================
    // CẬP NHẬT GIAO DIỆN HUD, DANH SÁCH & MINI PILL
    // =========================================================================
    function renderSavedList() {
      if (!listEl) return;
      listEl.innerHTML = '';
      if (state.measurements.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'text-[10.5px] text-slate-400 italic py-2 text-center';
        empty.textContent = 'Chưa có phép đo nào. Hãy chọn 2 điểm trên mô hình 3D.';
        listEl.appendChild(empty);
        return;
      }

      for (var i = state.measurements.length - 1; i >= 0; i--) {
        (function (item) {
          var row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[11px] transition';

          var left = document.createElement('div');
          left.className = 'min-w-0 flex-1';
          var topLine = document.createElement('div');
          topLine.className = 'flex items-center gap-1.5 font-extrabold text-slate-900 mono';
          topLine.textContent = '#' + item.id + ' · ' + formatLen(item.dist);
          left.appendChild(topLine);

          var meta = document.createElement('div');
          meta.className = 'text-[10px] text-slate-500 truncate';
          var detail = getModeShortLabel(item.mode);
          if (item.mode === 'free' && item.horiz > 0.02 && item.dy > 0.02) {
            detail += ' · ↔ ' + formatLen(item.horiz) + ' · ↕ ' + formatLen(item.dy);
          }
          meta.textContent = detail;
          left.appendChild(meta);

          var del = document.createElement('button');
          del.type = 'button';
          del.className = 'w-5 h-5 rounded-md bg-white hover:bg-rose-100 text-slate-500 hover:text-rose-700 border border-slate-200 text-[10px] font-bold flex items-center justify-center shrink-0 transition';
          del.title = 'Xóa phép đo #' + item.id;
          del.textContent = '✕';
          del.addEventListener('click', function () {
            deleteMeasurementById(item.id);
          });

          row.appendChild(left);
          row.appendChild(del);
          listEl.appendChild(row);
        })(state.measurements[i]);
      }
    }

    function updateLiveReadout() {
      if (!liveMainEl) return;

      if (state.pendingStart && state.hoverInfo) {
        var p1 = state.pendingStart;
        var p2 = applyAxisConstraint(p1, state.hoverInfo.point);
        var m = computeMetrics(p1, p2);
        liveMainEl.textContent = formatLen(m.dist);
        if (state.mode === 'free') {
          liveSubEl.textContent = '↔ Ngang: ' + formatLen(m.horiz) + '  |  ↕ Đứng: ' + formatLen(m.dy);
        } else if (state.mode === 'horiz') {
          liveSubEl.textContent = 'ΔX: ' + formatLen(m.dx) + '  |  ΔZ: ' + formatLen(m.dz) + ' (Khóa Y)';
        } else {
          liveSubEl.textContent = 'Chênh cao ΔY: ' + formatLen(m.dy) + ' (Khóa X, Z)';
        }
        liveCoordEl.textContent = formatCoord(p2.y);
      } else if (state.pendingStart) {
        liveMainEl.textContent = 'Chọn điểm B...';
        liveSubEl.textContent = 'Di chuột hoặc chạm vào điểm kết thúc';
        liveCoordEl.textContent = 'Điểm A: ' + formatCoord(state.pendingStart.y);
      } else if (state.hoverInfo) {
        liveMainEl.textContent = 'Sẵn sàng chọn A';
        liveSubEl.textContent = 'Bấm 1 điểm bất kỳ trên mô hình để bắt đầu đo';
        liveCoordEl.textContent = formatCoord(state.hoverInfo.point.y);
      } else {
        liveMainEl.textContent = '---';
        liveSubEl.textContent = 'Rê chuột lên tường, cột, sàn hoặc thiết bị';
        liveCoordEl.textContent = 'Cao độ Y: ---';
      }

      if (snapBadgeEl) {
        if (!state.snapEnabled) {
          snapBadgeEl.textContent = 'Bắt điểm: Tắt';
        } else if (state.hoverInfo && SNAP_LABELS[state.hoverInfo.snapType]) {
          snapBadgeEl.textContent = SNAP_LABELS[state.hoverInfo.snapType];
        } else {
          snapBadgeEl.textContent = '🧲 Bắt điểm: Bật';
        }
      }
    }

    function syncHudUi() {
      var n = state.measurements.length;
      if (countEl) countEl.textContent = String(n);
      if (miniCountEl) miniCountEl.textContent = String(n);

      if (statusEl) {
        if (state.pendingStart) {
          statusEl.textContent = 'Đang đo từ điểm A — Bấm điểm B để chốt (Chuột phải / Esc để hủy)';
        } else {
          statusEl.textContent = 'Bấm chọn điểm A trên mô hình 3D (Kéo/xoay/zoom bình thường)';
        }
      }

      modeBtns.forEach(function (btn) {
        btn.classList.toggle('measure-pill-active', btn.getAttribute('data-measure-mode') === state.mode);
      });
      unitBtns.forEach(function (btn) {
        btn.classList.toggle('measure-pill-active', btn.getAttribute('data-measure-unit') === state.unit);
      });

      if (btnSnap) {
        btnSnap.classList.toggle('measure-pill-active', state.snapEnabled);
        btnSnap.textContent = state.snapEnabled ? '🧲 Bắt điểm: Bật' : '🧲 Bắt điểm: Tắt';
      }
      if (btnChain) {
        btnChain.classList.toggle('measure-pill-active', state.chainMode);
        btnChain.textContent = state.chainMode ? '🔗 Nối tiếp: Bật' : '🔗 Nối tiếp: Tắt';
      }
      if (btnToggleVis) {
        btnToggleVis.textContent = state.showMeasures ? '👁️ Ẩn nét đo' : '👁️ Hiện nét đo';
      }
      if (btnMiniVis) {
        btnMiniVis.textContent = state.showMeasures ? '👁️ Ẩn' : '👁️ Hiện';
      }
      if (btnUndo) {
        btnUndo.disabled = !state.pendingStart && n === 0;
        btnUndo.style.opacity = btnUndo.disabled ? '0.45' : '1';
      }
      if (btnClear) {
        btnClear.disabled = n === 0 && !state.pendingStart;
        btnClear.style.opacity = btnClear.disabled ? '0.45' : '1';
      }

      savedGroup.visible = state.showMeasures;
      for (var i = 0; i < state.measurements.length; i++) {
        updateLabelContentForItem(state.measurements[i]);
      }

      if (miniPill) {
        miniPill.style.display = (!state.active && n > 0) ? 'flex' : 'none';
      }

      updateLiveReadout();
    }

    function repositionMeasureHud() {
      if (!hud) return;
      var topPx = 8;
      if (topBar && topBar.style.display !== 'none') {
        var h = topBar.offsetHeight || 48;
        topPx = h + 8;
      }
      hud.style.top = topPx + 'px';
      hud.style.right = '12px';
    }

    function setMeasureActive(active) {
      state.active = !!active;
      ctx.state.measureActive = state.active;

      if (quickMeasureBtn) {
        quickMeasureBtn.classList.toggle('btn-active', state.active);
        quickMeasureBtn.textContent = state.active ? '📐 Đang đo 3D' : '📐 Đo kích thước 3D';
      }
      if (toggleMeasureChk) {
        toggleMeasureChk.checked = state.active;
      }
      container.classList.toggle('measure-mode', state.active);

      if (state.active) {
        if (ctx.refs.hideOverlaysForMeasure) ctx.refs.hideOverlaysForMeasure();
        if (!state.showMeasures) state.showMeasures = true;
        repositionMeasureHud();
        if (hud) hud.style.display = 'flex';
      } else {
        state.pendingStart = null;
        state.hoverInfo = null;
        hoverMarkerGroup.visible = false;
        rebuildPreviewVisuals();
        if (hud) hud.style.display = 'none';
      }
      syncHudUi();
    }

    // =========================================================================
    // SỰ KIỆN CHUỘT / CẢM ỨNG & BÀN PHÍM (KHÔNG XUNG ĐỘT CAMERA)
    // =========================================================================
    var activePointers = {};
    var pointerDownPos = { x: 0, y: 0, btn: -1 };
    var wasMultiTouch = false;
    var hoverRafPending = false;
    var lastMoveEvent = null;

    function processHoverMove() {
      hoverRafPending = false;
      if (!state.active || !lastMoveEvent) return;
      if ((ctx.camState && ctx.camState.isDragging) || wasMultiTouch || Object.keys(activePointers).length > 1) {
        return;
      }
      var hitInfo = pickPointAtClient(lastMoveEvent.clientX, lastMoveEvent.clientY);
      state.hoverInfo = hitInfo;
      if (hitInfo) {
        hoverMarkerGroup.visible = true;
        hoverMarkerGroup.position.copy(hitInfo.point);
        var snapCol = SNAP_COLORS[hitInfo.snapType] || SNAP_COLORS.surface;
        hoverDotMat.color.setHex(snapCol);
        hoverRingMat.color.setHex(0xffffff);
      } else {
        hoverMarkerGroup.visible = false;
      }
      rebuildPreviewVisuals();
      updateLiveReadout();
    }

    dom.addEventListener('pointerdown', function (e) {
      activePointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var count = Object.keys(activePointers).length;
      if (count > 1) {
        wasMultiTouch = true;
      } else {
        wasMultiTouch = false;
        pointerDownPos.x = e.clientX;
        pointerDownPos.y = e.clientY;
        pointerDownPos.btn = e.button;
      }
    });

    dom.addEventListener('pointermove', function (e) {
      if (!state.active) return;
      if (e.pointerType === 'touch') return;
      lastMoveEvent = { clientX: e.clientX, clientY: e.clientY };
      if (!hoverRafPending) {
        hoverRafPending = true;
        requestAnimationFrame(processHoverMove);
      }
    });

    dom.addEventListener('pointerleave', function () {
      if (!state.active) return;
      hoverMarkerGroup.visible = false;
    });

    function handlePointerRelease(e, isCancel) {
      delete activePointers[e.pointerId];
      var remaining = Object.keys(activePointers).length;

      if (isCancel || !state.active) {
        if (remaining === 0) wasMultiTouch = false;
        return;
      }

      if (wasMultiTouch) {
        if (remaining === 0) wasMultiTouch = false;
        return;
      }

      var distMoved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (distMoved > 6) return;

      // Chuột phải ngắn -> hủy điểm đang đo
      if (e.button === 2) {
        if (state.pendingStart) {
          state.pendingStart = null;
          rebuildPreviewVisuals();
          syncHudUi();
        }
        return;
      }

      if (e.pointerType === 'mouse' && pointerDownPos.btn !== 0) return;

      var picked = pickPointAtClient(e.clientX, e.clientY);
      if (!picked) return;
      state.hoverInfo = picked;

      if (!state.pendingStart) {
        state.pendingStart = picked.point.clone();
        hoverMarkerGroup.visible = true;
        hoverMarkerGroup.position.copy(picked.point);
        rebuildPreviewVisuals();
        syncHudUi();
      } else {
        var p1 = state.pendingStart.clone();
        var rawP2 = picked.point.clone();
        var p2 = applyAxisConstraint(p1, rawP2);
        if (p1.distanceTo(p2) < 0.003) {
          // Bỏ qua nếu bấm trùng đúng điểm A
          return;
        }
        createSavedMeasurement(p1, p2, rawP2, state.mode);
        if (state.chainMode) {
          state.pendingStart = p2.clone();
        } else {
          state.pendingStart = null;
        }
        rebuildPreviewVisuals();
        syncHudUi();
      }
    }

    dom.addEventListener('pointerup', function (e) { handlePointerRelease(e, false); });
    dom.addEventListener('pointercancel', function (e) { handlePointerRelease(e, true); });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Shift' && !state.shiftHeld) {
        state.shiftHeld = true;
        if (state.active && state.pendingStart && state.hoverInfo) {
          rebuildPreviewVisuals();
          updateLiveReadout();
        }
      }
      if (!state.active) return;

      var tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (state.pendingStart) {
          state.pendingStart = null;
          rebuildPreviewVisuals();
          syncHudUi();
        } else {
          setMeasureActive(false);
        }
      } else if (e.key === 'Backspace' || ((e.ctrlKey || e.metaKey) && (e.key || '').toLowerCase() === 'z')) {
        e.preventDefault();
        undoAction();
      }
    });

    window.addEventListener('keyup', function (e) {
      if (e.key === 'Shift' && state.shiftHeld) {
        state.shiftHeld = false;
        if (state.active && state.pendingStart && state.hoverInfo) {
          rebuildPreviewVisuals();
          updateLiveReadout();
        }
      }
    });

    window.addEventListener('resize', repositionMeasureHud);

    // =========================================================================
    // GẮN SỰ KIỆN NÚT ĐIỀU KHIỂN TRÊN HUD & SIDEBAR
    // =========================================================================
    if (quickMeasureBtn) {
      quickMeasureBtn.addEventListener('click', function () {
        setMeasureActive(!state.active);
      });
    }
    if (toggleMeasureChk) {
      toggleMeasureChk.addEventListener('change', function () {
        setMeasureActive(toggleMeasureChk.checked);
      });
    }
    if (btnClose) {
      btnClose.addEventListener('click', function () {
        setMeasureActive(false);
      });
    }
    if (btnCollapse && hudBody) {
      btnCollapse.addEventListener('click', function () {
        state.collapsed = !state.collapsed;
        hudBody.style.display = state.collapsed ? 'none' : 'flex';
        btnCollapse.textContent = state.collapsed ? '▼' : '▲';
        btnCollapse.title = state.collapsed ? 'Mở rộng bảng thước đo' : 'Thu gọn bảng thước đo';
      });
    }

    modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mode = btn.getAttribute('data-measure-mode') || 'free';
        rebuildPreviewVisuals();
        syncHudUi();
      });
    });

    unitBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.unit = btn.getAttribute('data-measure-unit') || 'm';
        rebuildPreviewVisuals();
        renderSavedList();
        syncHudUi();
      });
    });

    if (btnSnap) {
      btnSnap.addEventListener('click', function () {
        state.snapEnabled = !state.snapEnabled;
        syncHudUi();
      });
    }
    if (btnChain) {
      btnChain.addEventListener('click', function () {
        state.chainMode = !state.chainMode;
        syncHudUi();
      });
    }
    if (btnUndo) {
      btnUndo.addEventListener('click', undoAction);
    }
    if (btnToggleVis) {
      btnToggleVis.addEventListener('click', function () {
        state.showMeasures = !state.showMeasures;
        syncHudUi();
      });
    }
    if (btnClear) {
      btnClear.addEventListener('click', clearAllMeasurements);
    }

    if (btnMiniResume) {
      btnMiniResume.addEventListener('click', function () {
        setMeasureActive(true);
      });
    }
    if (btnMiniVis) {
      btnMiniVis.addEventListener('click', function () {
        state.showMeasures = !state.showMeasures;
        syncHudUi();
      });
    }
    if (btnMiniClear) {
      btnMiniClear.addEventListener('click', clearAllMeasurements);
    }

    // =========================================================================
    // CẬP NHẬT MỖI KHUNG HÌNH RENDER (NHÃN & TỶ LỆ ĐIỂM THEO KHOẢNG CÁCH CAMERA)
    // =========================================================================
    var projVec = new THREE.Vector3();

    function projectToOverlay(worldPos, cw, ch) {
      projVec.copy(worldPos).project(camera);
      if (projVec.z > 1 || projVec.z < -1) return null;
      return {
        x: (projVec.x * 0.5 + 0.5) * cw,
        y: (-projVec.y * 0.5 + 0.5) * ch
      };
    }

    function updateMeasureVisuals() {
      var cw = container.clientWidth || window.innerWidth;
      var ch = container.clientHeight || window.innerHeight;

      if (hoverMarkerGroup.visible) {
        var hd = camera.position.distanceTo(hoverMarkerGroup.position);
        var hScale = Math.max(0.45, Math.min(2.6, hd * 0.095));
        hoverMarkerGroup.scale.setScalar(hScale);
        hoverRing.quaternion.copy(camera.quaternion);
      }

      if (previewState.visible && previewState.markers.length) {
        for (var pi = 0; pi < previewState.markers.length; pi++) {
          var pm = previewState.markers[pi];
          var pd = camera.position.distanceTo(pm.position);
          pm.scale.setScalar(Math.max(0.45, Math.min(2.6, pd * 0.095)));
        }
      }

      if (state.active && previewState.visible) {
        var pScreen = projectToOverlay(previewState.midPoint, cw, ch);
        if (pScreen) {
          previewLabelEl.style.display = 'flex';
          previewLabelEl.style.left = pScreen.x.toFixed(1) + 'px';
          previewLabelEl.style.top = pScreen.y.toFixed(1) + 'px';
        } else {
          previewLabelEl.style.display = 'none';
        }
      } else {
        previewLabelEl.style.display = 'none';
      }

      for (var i = 0; i < state.measurements.length; i++) {
        var item = state.measurements[i];
        if (!state.showMeasures) {
          item.labelEl.style.display = 'none';
          continue;
        }
        for (var mi = 0; mi < item.markers.length; mi++) {
          var mk = item.markers[mi];
          var md = camera.position.distanceTo(mk.position);
          mk.scale.setScalar(Math.max(0.45, Math.min(2.6, md * 0.095)));
        }
        var sc = projectToOverlay(item.mid, cw, ch);
        if (sc) {
          item.labelEl.style.display = 'flex';
          item.labelEl.style.left = sc.x.toFixed(1) + 'px';
          item.labelEl.style.top = sc.y.toFixed(1) + 'px';
        } else {
          item.labelEl.style.display = 'none';
        }
      }
    }

    ctx.refs.updateMeasureVisuals = updateMeasureVisuals;
    ctx.refs.repositionMeasureHud = repositionMeasureHud;
    ns._repositionMeasureHud = repositionMeasureHud;

    renderSavedList();
    syncHudUi();
  };
})(window.House3D);
