"""
Tiện ích bổ sung nút Thu gọn thẻ (🔼 Thu thẻ / 🎛️ Hiện thẻ), Ẩn toàn bộ thanh công cụ
(⛶ Ẩn hết + nút nổi 🎛️ Hiện thẻ) VÀ cơ chế Pinch-to-Zoom 2 ngón 2 pha dùng GPU
(60 FPS mượt mà ngay cả trên điện thoại cấu hình phổ thông như Honor X6c) cho toàn bộ
6 trình xem bản vẽ 2D HTML độc lập.

- Pha 1 (trong lúc chụm/tách 2 ngón): Chỉ phóng bằng GPU `translate3d(...) scale(...)`
  trong `requestAnimationFrame` — 0% re-layout hay vẽ lại đường SVG nặng!
- Pha 2 (khi nhấc tay): Xóa transform và gán kích thước layout thật đúng 1 lần duy nhất
  để SVG sắc nét Vector 100%, tự neo lại đúng điểm chạm dưới ngón tay không giật khung.
- Tối ưu `content-visibility: auto` cho chế độ xem 16 tờ (bỏ qua vẽ các tờ ngoài màn hình,
  tự bật lại `visible` khi in PDF).
- Tự động thu gọn thẻ mặc định khi chiều rộng màn hình < 768 px (điện thoại).
- Tự động căn chỉnh vị trí `top` của vùng cuộn bản vẽ (`#cad-viewport` / `#viewport`).
- Hỗ trợ đồng bộ `postMessage({ type: 'house3d_2d_set_hud_hidden', hidden })` từ Kho Ứng dụng 2D.
- Ẩn hoàn toàn khi in / xuất PDF (`@media print`).
"""

PINCH_ZOOM_JS_SNIPPET = """
  function pickActiveCard(stageEl, clientMidY) {
    if (!stageEl) return null;
    var cards = stageEl.querySelectorAll('.sheet-card:not(.hidden-sheet)');
    if (!cards.length) return stageEl;
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      if (r.height > 0 && clientMidY >= r.top && clientMidY <= r.bottom) {
        return cards[i];
      }
    }
    return cards[0];
  }

  function bindPinchZoom(scrollEl, stageEl, opts) {
    if (!scrollEl || !stageEl || scrollEl.dataset.pinchBound === '1') return;
    scrollEl.dataset.pinchBound = '1';
    var pinching = false;
    var startDist = 1;
    var startScale = 1;
    var startScrollL = 0;
    var startScrollT = 0;
    var startDocX = 0;
    var startDocY = 0;
    var lastMidX = 0;
    var lastMidY = 0;
    var pendingScale = 1;
    var activeCard = null;
    var uCard = 0.5;
    var vCard = 0.5;
    var rafId = null;
    var minS = opts.minScale || 0.22;
    var maxS = opts.maxScale || 8.0;
    var resetBtn = document.getElementById('btn-zoom-reset') || document.getElementById('btn-reset');

    function touchDist(t0, t1) {
      return Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
    }

    function paintTransform() {
      rafId = null;
      if (!pinching) return;
      var relScale = pendingScale / (startScale || 1);
      var tx = lastMidX + startScrollL - startDocX * relScale;
      var ty = lastMidY + startScrollT - startDocY * relScale;
      stageEl.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + relScale.toFixed(4) + ')';
      if (resetBtn) resetBtn.textContent = Math.round(pendingScale * 100) + '%';
    }

    scrollEl.addEventListener('touchstart', function (e) {
      if (e.touches && e.touches.length === 2) {
        var api = window.__house3d2DZoom;
        if (!api || typeof api.getScale !== 'function') return;
        if (e.cancelable) e.preventDefault();
        pinching = true;
        startDist = Math.max(12, touchDist(e.touches[0], e.touches[1]));
        startScale = api.getScale() || 1;
        pendingScale = startScale;
        startScrollL = scrollEl.scrollLeft;
        startScrollT = scrollEl.scrollTop;

        var vpRect = scrollEl.getBoundingClientRect();
        var clientMidX = (e.touches[0].clientX + e.touches[1].clientX) * 0.5;
        var clientMidY = (e.touches[0].clientY + e.touches[1].clientY) * 0.5;
        lastMidX = clientMidX - vpRect.left;
        lastMidY = clientMidY - vpRect.top;
        startDocX = startScrollL + lastMidX;
        startDocY = startScrollT + lastMidY;

        activeCard = pickActiveCard(stageEl, clientMidY);
        if (activeCard) {
          var cr = activeCard.getBoundingClientRect();
          uCard = cr.width > 0 ? (clientMidX - cr.left) / cr.width : 0.5;
          vCard = cr.height > 0 ? (clientMidY - cr.top) / cr.height : 0.5;
        } else {
          uCard = 0.5;
          vCard = 0.5;
        }

        stageEl.style.transformOrigin = '0 0';
        stageEl.classList.add('is-pinching');
      }
    }, { passive: false });

    scrollEl.addEventListener('touchmove', function (e) {
      if (!pinching || !e.touches || e.touches.length !== 2) return;
      if (e.cancelable) e.preventDefault();
      e.stopPropagation();
      var curDist = Math.max(12, touchDist(e.touches[0], e.touches[1]));
      pendingScale = Math.max(minS, Math.min(maxS, startScale * (curDist / startDist)));
      var vpRect = scrollEl.getBoundingClientRect();
      lastMidX = (e.touches[0].clientX + e.touches[1].clientX) * 0.5 - vpRect.left;
      lastMidY = (e.touches[0].clientY + e.touches[1].clientY) * 0.5 - vpRect.top;
      if (rafId === null) {
        rafId = requestAnimationFrame(paintTransform);
      }
    }, { passive: false });

    function endPinch(e) {
      if (!e.touches || e.touches.length < 2) {
        if (!pinching) return;
        pinching = false;
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        var finalScale = pendingScale;
        var anchorCard = activeCard;
        var api = window.__house3d2DZoom;
        stageEl.classList.remove('is-pinching');
        stageEl.style.transform = '';
        stageEl.style.transformOrigin = '';
        activeCard = null;

        if (api && typeof api.setScaleAt === 'function') {
          api.setScaleAt(finalScale, startScrollL, startScrollT);
          if (anchorCard) {
            var vpRect1 = scrollEl.getBoundingClientRect();
            var cr1 = anchorCard.getBoundingClientRect();
            var newDocX = scrollEl.scrollLeft + (cr1.left - vpRect1.left) + uCard * cr1.width;
            var newDocY = scrollEl.scrollTop + (cr1.top - vpRect1.top) + vCard * cr1.height;
            scrollEl.scrollLeft = Math.max(0, newDocX - lastMidX);
            scrollEl.scrollTop = Math.max(0, newDocY - lastMidY);
          }
          if (typeof api.commit === 'function') api.commit();
        }
      }
    }
    scrollEl.addEventListener('touchend', endPinch, { passive: true });
    scrollEl.addEventListener('touchcancel', endPinch, { passive: true });
  }
"""

TOOLBAR_CSS = """
<style id="house3d-2d-mobile-style">
  #cad-viewport, #viewport {
    touch-action: pan-x pan-y;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
  }
  .sheet-card {
    contain: layout style;
    content-visibility: auto;
    contain-intrinsic-size: 900px 636px;
  }
  #cad-stage.is-pinching, #stage.is-pinching {
    will-change: transform;
    pointer-events: none;
  }
  .tb-mobile-ctrl {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }
  .tb-m-btn {
    border: 1px solid #475569;
    border-radius: 7px;
    padding: 5px 9px;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
    background: #1e293b;
    color: #f8fafc;
    line-height: 1.2;
  }
  .tb-m-btn.is-toggle {
    background: #0f766e;
    border-color: #2dd4bf;
  }
  .tb-m-btn.is-toggle:hover { background: #0d9488; }
  .tb-m-btn.is-hide {
    background: #9f1239;
    border-color: #fb7185;
  }
  .tb-m-btn.is-hide:hover { background: #be123c; }
  .tb-active-label {
    display: none;
    font-size: 10.5px;
    font-weight: 800;
    color: #e2e8f0;
    background: #1e293b;
    border: 1px solid #475569;
    border-radius: 6px;
    padding: 4px 7px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 42vw;
  }
  .toolbar.is-tabs-collapsed .tabs {
    display: none !important;
  }
  .toolbar.is-tabs-collapsed .tb-active-label {
    display: inline-block;
  }
  body.is-2d-hud-collapsed .hint-pill,
  body.is-2d-hud-hidden .toolbar,
  body.is-2d-hud-hidden .hint-pill {
    display: none !important;
  }
  #btn-2d-restore-hud {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 95;
    display: none;
    align-items: center;
    gap: 5px;
    background: rgba(15, 23, 42, 0.92);
    color: #ffffff;
    border: 1px solid rgba(255, 255, 255, 0.30);
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 11.5px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 6px 18px rgba(2, 6, 23, 0.45);
    backdrop-filter: blur(6px);
  }
  body.is-2d-hud-hidden #btn-2d-restore-hud {
    display: inline-flex;
  }
  body.is-2d-hud-hidden.is-2d-parent-hidden #btn-2d-restore-hud {
    display: none !important;
  }
  @media (max-width: 767px) {
    .toolbar {
      padding: 5px 8px !important;
      gap: 5px !important;
      max-height: 55vh;
      max-height: 55dvh;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    .toolbar .tabs {
      width: 100%;
    }
    .toolbar.is-tabs-collapsed {
      flex-wrap: nowrap !important;
      overflow: hidden !important;
    }
    .toolbar.is-tabs-collapsed .actions {
      display: none !important;
    }
    #cad-stage, #stage {
      padding: 6px !important;
      gap: 12px !important;
    }
    .hint-pill {
      display: none !important;
    }
  }
  @media print {
    .tb-mobile-ctrl, #btn-2d-restore-hud, .tb-active-label {
      display: none !important;
    }
    .sheet-card {
      content-visibility: visible !important;
      contain: none !important;
    }
  }
</style>
"""

TOOLBAR_JS = """
<script id="house3d-2d-mobile-script">
(function () {
  var toolbar = document.querySelector('.toolbar');
  if (!toolbar) return;
  var vp = document.getElementById('cad-viewport') || document.getElementById('viewport');
  var st = document.getElementById('cad-stage') || document.getElementById('stage');

  var ctrl = document.createElement('div');
  ctrl.className = 'tb-mobile-ctrl';

  var btnToggle = document.createElement('button');
  btnToggle.type = 'button';
  btnToggle.id = 'btn-2d-toggle-tabs';
  btnToggle.className = 'tb-m-btn is-toggle';
  btnToggle.title = 'Thu gọn / Hiện tất cả các thẻ tờ bản vẽ (tự động thu gọn trên điện thoại)';

  var btnHide = document.createElement('button');
  btnHide.type = 'button';
  btnHide.id = 'btn-2d-hide-all';
  btnHide.className = 'tb-m-btn is-hide';
  btnHide.title = 'Ẩn toàn bộ thanh công cụ để xem bản vẽ 2D trọn màn hình 100%';
  btnHide.textContent = '⛶ Ẩn hết';

  var activeLbl = document.createElement('span');
  activeLbl.id = 'btn-2d-active-label';
  activeLbl.className = 'tb-active-label';

  ctrl.appendChild(btnToggle);
  ctrl.appendChild(btnHide);
  ctrl.appendChild(activeLbl);
  toolbar.insertBefore(ctrl, toolbar.firstChild);

  var restoreBtn = document.createElement('button');
  restoreBtn.type = 'button';
  restoreBtn.id = 'btn-2d-restore-hud';
  restoreBtn.textContent = '🎛️ Hiện thẻ';
  restoreBtn.title = 'Hiện lại thanh công cụ và thẻ tờ bản vẽ 2D';
  document.body.appendChild(restoreBtn);

  function updateActiveLabel() {
    var act = toolbar.querySelector('.tab-btn.active');
    if (!act) { activeLbl.textContent = ''; return; }
    var txt = (act.textContent || '').trim().replace(/\\s+/g, ' ');
    activeLbl.textContent = txt.length > 22 ? (txt.slice(0, 21) + '…') : txt;
  }

  function syncViewportTop() {
    if (!vp) return;
    if (document.body.classList.contains('is-2d-hud-hidden')) {
      vp.style.top = '0px';
      return;
    }
    var h = Math.ceil(toolbar.getBoundingClientRect().height || 0);
    if (h > 0) vp.style.top = h + 'px';
  }

  function setTabsCollapsed(collapsed) {
    toolbar.classList.toggle('is-tabs-collapsed', !!collapsed);
    document.body.classList.toggle('is-2d-hud-collapsed', !!collapsed);
    btnToggle.textContent = collapsed ? '🎛️ Hiện thẻ' : '🔼 Thu thẻ';
    updateActiveLabel();
    syncViewportTop();
    setTimeout(syncViewportTop, 40);
  }

  function setHudHidden(hidden, fromParent) {
    document.body.classList.toggle('is-2d-hud-hidden', !!hidden);
    document.body.classList.toggle('is-2d-parent-hidden', !!(hidden && fromParent));
    syncViewportTop();
    setTimeout(syncViewportTop, 40);
  }

  btnToggle.addEventListener('click', function () {
    setTabsCollapsed(!toolbar.classList.contains('is-tabs-collapsed'));
  });
  btnHide.addEventListener('click', function () {
    setHudHidden(true, false);
  });
  restoreBtn.addEventListener('click', function () {
    setHudHidden(false, false);
  });

  var tabBtns = toolbar.querySelectorAll('.tab-btn');
  for (var i = 0; i < tabBtns.length; i++) {
    tabBtns[i].addEventListener('click', function () {
      setTimeout(function () {
        updateActiveLabel();
        if (window.innerWidth < 768) {
          setTabsCollapsed(true);
        } else {
          syncViewportTop();
        }
      }, 30);
    });
  }

  window.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (d && typeof d === 'object' && d.type === 'house3d_2d_set_hud_hidden') {
      setHudHidden(!!d.hidden, true);
    }
  });

  if (typeof ResizeObserver === 'function') {
    try {
      var ro = new ResizeObserver(function () { syncViewportTop(); });
      ro.observe(toolbar);
    } catch (eRo) {}
  }
  window.addEventListener('resize', syncViewportTop);
""" + PINCH_ZOOM_JS_SNIPPET + """
  bindPinchZoom(vp, st, { minScale: 0.22, maxScale: 8.0 });
  updateActiveLabel();
  setTabsCollapsed(window.innerWidth < 768);
  setTimeout(syncViewportTop, 120);
})();
</script>
"""

TOP_CSS = """
<style id="house3d-2d-mobile-style">
  #sheet-scroll {
    touch-action: pan-x pan-y;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
  }
  #svg-wrap.is-pinching {
    will-change: transform;
    pointer-events: none;
  }
  #btn-2d-top-toggle {
    background: #0f766e;
    color: #ffffff;
    border: 1px solid #2dd4bf;
    padding: 2px 7px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
    line-height: 1.4;
    flex-shrink: 0;
  }
  #btn-2d-top-toggle:hover { background: #0d9488; }
  .top.is-collapsed .btns { display: none !important; }
  body.is-2d-parent-hidden .top { display: none !important; }
  @media print {
    #btn-2d-top-toggle { display: none !important; }
  }
</style>
"""

TOP_JS = """
<script id="house3d-2d-mobile-script">
(function () {
  var topBar = document.querySelector('.top');
  if (!topBar) return;
  var sc = document.getElementById('sheet-scroll');
  var wrap = document.getElementById('svg-wrap');

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'btn-2d-top-toggle';
  btn.title = 'Thu gọn / Hiện thanh công cụ thu phóng 2D';
  topBar.insertBefore(btn, topBar.firstChild);

  function setTopCollapsed(collapsed) {
    topBar.classList.toggle('is-collapsed', !!collapsed);
    btn.textContent = collapsed ? '🎛️ Thẻ' : '🔼 Thu';
  }

  btn.addEventListener('click', function () {
    setTopCollapsed(!topBar.classList.contains('is-collapsed'));
  });

  window.addEventListener('message', function (ev) {
    var d = ev && ev.data;
    if (d && typeof d === 'object' && d.type === 'house3d_2d_set_hud_hidden') {
      document.body.classList.toggle('is-2d-parent-hidden', !!d.hidden);
    }
  });
""" + PINCH_ZOOM_JS_SNIPPET + """
  bindPinchZoom(sc, wrap, { minScale: 0.5, maxScale: 6.0 });
  setTopCollapsed(window.innerWidth < 768);
})();
</script>
"""


def _insert_before_last(html_str: str, tag: str, snippet: str) -> str:
    idx = html_str.lower().rfind(tag.lower())
    if idx >= 0:
        return html_str[:idx] + snippet + "\n" + html_str[idx:]
    return html_str + "\n" + snippet


def inject_mobile_toolbar_controls(html_str: str) -> str:
    """Chèn nút thu gọn / ẩn hết thanh công cụ 2D và pinch-to-zoom 2 ngón GPU 60 FPS cho điện thoại."""
    if 'id="house3d-2d-mobile-script"' in html_str:
        return html_str
    if 'class="toolbar"' in html_str:
        out = _insert_before_last(html_str, "</head>", TOOLBAR_CSS)
        out = _insert_before_last(out, "</body>", TOOLBAR_JS)
        return out
    if 'class="top"' in html_str:
        out = _insert_before_last(html_str, "</head>", TOP_CSS)
        out = _insert_before_last(out, "</body>", TOP_JS)
        return out
    return html_str
