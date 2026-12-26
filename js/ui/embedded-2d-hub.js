/**
 * TRUNG TÂM ỨNG DỤNG XEM & XUẤT 2D NHÚNG SẴN (EMBEDDED 2D HUB)
 * - Khi mở file chia sẻ độc lập Nha_2_Tang_3D_Chia_Se.html: toàn bộ 7 ứng dụng 2D HTML
 *   và 23 file PDF A4 được nén gzip + base64 bên trong window.__HOUSE3D_EMBEDDED_2D__,
 *   giải nén lười bằng DecompressionStream('gzip') khi người dùng bấm mở / xuất / in.
 * - Khi mở index.html cục bộ trong thư mục dự án: mở trực tiếp các file HTML/PDF cùng thư mục.
 * - Không ảnh hưởng tới cơ chế lưu góc nhìn & trạng thái F5 (nha2tang_view_state_v1).
 */
window.House3D = window.House3D || {};
window.House3D.ui = window.House3D.ui || {};

(function (ns) {
  var APPS_2D = [
    {
      id: 'all16',
      file: 'Ban_Ve_Thi_Cong_2D_Tang_1.html',
      query: '',
      tabLabel: '📐 2D Chung (16 tờ)',
      title: 'Hồ sơ 2D Toàn nhà — 16 tờ Vector A4',
      desc: 'Đủ Tầng 1 (4 tờ), Tầng 2 (4 tờ), Sơ đồ Điện (1 tờ), 3 Tủ điện (TĐ-01..03) & Kết cấu T2 (KC2-01..04). Zoom 800%, tích chọn tờ in & gộp PDF.',
      badge: '16 tờ · Zoom 800%',
      accent: '#047857',
      hasPrintMerge: true
    },
    {
      id: 'merge',
      file: 'Ban_Ve_Thi_Cong_2D_Tang_1.html',
      query: 'print=1',
      tabLabel: '🖨️ Chọn Tờ & Gộp PDF',
      title: 'Chọn Tờ In & Gộp thành 1 File PDF A4',
      desc: 'Mở thẳng hộp thoại tích chọn từng tờ lẻ hoặc theo tổ thợ (Xây, Nước, Điện, Kết cấu) để in hoặc lưu gộp 1 file PDF duy nhất.',
      badge: 'Gộp PDF tùy chọn',
      accent: '#6d28d9',
      hideCard: true
    },
    {
      id: 'kc2',
      file: 'Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.html',
      query: '',
      tabLabel: '🏗️ Kết cấu T2 (4 tờ)',
      title: 'Chi tiết Kết cấu & Đan sắt Tầng 2 (TCVN)',
      desc: 'Bộ 4 bản vẽ KC2-01..KC2-04: MB Dầm–Cột & Téc 1500L, Đan sắt Sàn–Ban công–Lỗ thang, Mặt đứng Khung & Râu chờ T3, Sắt Dầm & Bảng thép.',
      badge: '4 tờ · KC2-01..04',
      accent: '#b45309',
      hasPrintMerge: true
    },
    {
      id: 't2',
      file: 'Ban_Ve_Thi_Cong_2D_Tang_2.html',
      query: '',
      tabLabel: '🏢 Tầng 2 (4 tờ)',
      title: 'Bản vẽ Thi công 2D Tầng 2 (T2-01..04)',
      desc: 'Kiến trúc–Nội thất–Cột T2, Cấp thoát nước & Téc 1500L & Thông gió, Hệ thống Điện & Chống sét, Mặt cắt Mái tôn & Trần giả.',
      badge: '4 tờ · T2-01..04',
      accent: '#be123c',
      hasPrintMerge: true
    },
    {
      id: 'panels',
      file: 'Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.html',
      query: '',
      tabLabel: '🔌 Tủ điện & Bảng mã (3 tờ)',
      title: 'Chi tiết 03 Tủ điện & Bảng mã Thiết bị',
      desc: 'TĐ-01 (Tủ tổng MSB-T1 khoang C6–CB1 & Sạc xe), TĐ-02 (2 Tủ phòng DB-P1/P2 + CT & 17 Át), TĐ-03 (Bảng Công tắc, 29 Đèn, 33 Ổ cắm).',
      badge: '3 tờ · TĐ-01..03',
      accent: '#0f766e',
      hasPrintMerge: false
    },
    {
      id: 'elec',
      file: 'So_Do_Nguyen_Ly_Dien_Toan_Nha.html',
      query: '',
      tabLabel: '⚡ SĐ Nguyên lý Điện',
      title: 'Sơ đồ Nguyên lý Điện & Chống sét Toàn nhà',
      desc: 'Sơ đồ đơn tuyến đầy đủ CT Tổng EVN, 3 CT phòng riêng biệt, SPD, 2 Bãi tiếp địa tách độc lập & tuyến cáp trục chính (A4 ngang Vector).',
      badge: '1 tờ · SĐ-ĐN-00',
      accent: '#a16207',
      hasPrintMerge: false
    },
    {
      id: 'kitchen',
      file: 'Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.html',
      query: '',
      tabLabel: '🍳 Tủ kệ Khu Bếp',
      title: 'Chi tiết Kích thước Tủ kệ & Khu Bếp',
      desc: 'Mặt bằng & mặt đứng KT-BEP-01: Tủ bếp chữ L, khoang chậu đôi âm sâu 22cm, máy lọc RO, tủ trên & tủ kho kịch trần.',
      badge: '1 tờ · KT-BEP-01',
      accent: '#c2410c',
      hasPrintMerge: false
    },
    {
      id: 'boq',
      file: 'Bang_Boc_Tach_Vat_Tu_Mua_Sam.html',
      query: '',
      tabLabel: '💰 Bóc tách & Dự toán',
      title: 'Bảng Bóc tách Vật tư & Dự toán Mua sắm',
      desc: 'Tổng hợp khối lượng vật tư đường ống, thiết bị điện nước, vật liệu hoàn thiện và ước tính chi phí tham khảo theo thị trường.',
      badge: 'Bảng dự toán',
      accent: '#1d4ed8',
      hasPrintMerge: false
    }
  ];

  var PDF_GROUPS = [
    {
      id: 'full',
      title: '📦 1. Trọn bộ PDF Toàn nhà',
      color: '#1e293b',
      items: [
        { file: 'Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf', code: 'FULL-16', label: 'Trọn bộ 16 tờ A4 (T1 + T2 + SĐ Điện + 3 Tủ + KC2)' },
        { file: 'Ban_Ve_Thi_Cong_2D_Toan_Nha_12_To.pdf', code: 'FULL-12', label: 'Bộ 12 tờ A4 (T1 + T2 + SĐ Điện + 3 Tủ điện)' }
      ]
    },
    {
      id: 't1',
      title: '🏠 2. Tầng 1 (Gộp 4 tờ + 4 tờ lẻ)',
      color: '#b91c1c',
      items: [
        { file: 'Ban_Ve_Thi_Cong_2D_Tang_1.pdf', code: 'T1-ALL', label: 'Gộp 4 tờ Tầng 1 (A4 ngang)' },
        { file: 'Ban_Ve_T1_01_Kien_Truc_He_Dam_Bep_WC.pdf', code: 'T1-01', label: 'KT-KC-01: Kiến trúc, Hệ dầm, Bếp & WC1' },
        { file: 'Ban_Ve_T1_02_Duong_Ong_Cap_Thoat_Nuoc.pdf', code: 'T1-02', label: 'CN-01: Đường ống nước, 2 Bể ngầm & Bơm' },
        { file: 'Ban_Ve_T1_03_He_Thong_Dien_4_Cong_To.pdf', code: 'T1-03', label: 'ĐN-01: Điện Tầng 1, Tủ MSB-T1 & Công tơ' },
        { file: 'Ban_Ve_T1_04_Mat_Cat_Chi_Tiet_Tu_Bep.pdf', code: 'T1-04', label: 'MC-01: Mặt cắt đứng A–A & Chi tiết Tủ bếp' }
      ]
    },
    {
      id: 't2',
      title: '🏢 3. Tầng 2 (Gộp 4 tờ + 4 tờ lẻ)',
      color: '#be123c',
      items: [
        { file: 'Ban_Ve_Thi_Cong_2D_Tang_2.pdf', code: 'T2-ALL', label: 'Gộp 4 tờ Tầng 2 (A4 ngang)' },
        { file: 'Ban_Ve_T2_01_Kien_Truc_Noi_That_Dam_San.pdf', code: 'T2-01', label: 'KT-T2-01: Kiến trúc, Nội thất & Hệ cột T2' },
        { file: 'Ban_Ve_T2_02_Cap_Thoat_Nuoc_Thong_Gio.pdf', code: 'T2-02', label: 'CN-T2-02: Cấp thoát nước, Téc 1500L & Thông gió' },
        { file: 'Ban_Ve_T2_03_He_Thong_Dien_Chong_Set.pdf', code: 'T2-03', label: 'ĐN-T2-03: Điện Tầng 2 & Chống sét' },
        { file: 'Ban_Ve_T2_04_Ket_Cau_Mai_Ton_Tran_Gia.pdf', code: 'T2-04', label: 'KC-T2-04: Mặt cắt Mái tôn & Trần giả T2' }
      ]
    },
    {
      id: 'kc2',
      title: '🏗️ 4. Kết cấu & Đan sắt Tầng 2 (TCVN 5574:2018)',
      color: '#b45309',
      items: [
        { file: 'Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.pdf', code: 'KC2-ALL', label: 'Gộp 4 tờ Kết cấu & Đan sắt Tầng 2' },
        { file: 'Ban_Ve_KC2_01_Mat_Bang_Ket_Cau_Dam_Cot_Tang_2.pdf', code: 'KC2-01', label: 'MB Kết cấu Dầm – Cột & Sàn Téc 1500L' },
        { file: 'Ban_Ve_KC2_02_Mat_Bang_Dan_Sat_San_Ban_Cong_Lo_Thang.pdf', code: 'KC2-02', label: 'Đan sắt Sàn · Ban công · Lỗ thang · Đai treo' },
        { file: 'Ban_Ve_KC2_03_Mat_Dung_Khung_Chi_Tiet_Sat_Cot_Rau_Cho.pdf', code: 'KC2-03', label: 'Mặt đứng Khung · Cột · Trụ Téc · Râu chờ T3' },
        { file: 'Ban_Ve_KC2_04_Chi_Tiet_Dan_Sat_Dam_Bang_Thong_Ke_Thep.pdf', code: 'KC2-04', label: 'Chi tiết Sắt Dầm & Bảng Thống kê Thép T2' }
      ]
    },
    {
      id: 'elec',
      title: '⚡ 5. Hệ thống Điện & 03 Tủ điện',
      color: '#0f766e',
      items: [
        { file: 'So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf', code: 'SĐ-ĐN', label: 'Sơ đồ Nguyên lý Điện & Chống sét Toàn nhà' },
        { file: 'Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.pdf', code: 'TĐ-ALL', label: 'Gộp 3 tờ Chi tiết Tủ điện & Bảng Thiết bị' },
        { file: 'Ban_Ve_TD_01_Chi_Tiet_Tu_Tong_MSB_B4.pdf', code: 'TĐ-01', label: 'Chi tiết Tủ tổng MSB-T1 (khoang C6–CB1) & Sạc xe' },
        { file: 'Ban_Ve_TD_02_Chi_Tiet_3_Tu_Nhanh_DB.pdf', code: 'TĐ-02', label: 'Chi tiết 2 Tủ nhánh DB-P1/P2 (+CT) & 17 Át' },
        { file: 'Ban_Ve_TD_03_Bang_Danh_So_O_Cam_Cong_Tac_Den.pdf', code: 'TĐ-03', label: 'Bảng đánh số Công tắc · 29 Đèn · 33 Ổ cắm' }
      ]
    },
    {
      id: 'kitchen',
      title: '🍳 6. Tủ kệ & Khu Bếp',
      color: '#c2410c',
      items: [
        { file: 'Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf', code: 'KT-BEP', label: 'Chi tiết Kích thước Tủ kệ & Khu Bếp (KT-BEP-01)' }
      ]
    }
  ];

  var APP_BY_ID = {};
  var APP_BY_FILE = {};
  for (var ai = 0; ai < APPS_2D.length; ai++) {
    APP_BY_ID[APPS_2D[ai].id] = APPS_2D[ai];
    if (!APPS_2D[ai].query) {
      APP_BY_FILE[APPS_2D[ai].file] = APPS_2D[ai];
    }
  }

  function formatBytes(bytes) {
    if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseLocalHref(rawHref) {
    if (!rawHref) return null;
    var trimmed = rawHref.trim();
    if (!trimmed || trimmed.charAt(0) === '#') return null;
    if (/^(?:https?:|mailto:|tel:|blob:|data:|javascript:)/i.test(trimmed)) return null;
    var noHash = trimmed.split('#')[0];
    var qIdx = noHash.indexOf('?');
    var pathPart = qIdx >= 0 ? noHash.slice(0, qIdx) : noHash;
    var queryStr = qIdx >= 0 ? noHash.slice(qIdx + 1) : '';
    var segs = pathPart.split('/');
    var base = segs[segs.length - 1] || '';
    try {
      base = decodeURIComponent(base);
    } catch (eDec) {}
    return { base: base, query: queryStr };
  }

  function base64ToUint8Array(b64) {
    var bin = atob(b64);
    var len = bin.length;
    var out = new Uint8Array(len);
    for (var i = 0; i < len; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  }

  async function decompressGzipBase64(b64) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Trình duyệt không hỗ trợ DecompressionStream (vui lòng dùng Chrome/Edge/Firefox mới).');
    }
    var bytes = base64ToUint8Array(b64);
    var stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    var reader = stream.getReader();
    var chunks = [];
    var totalLen = 0;
    while (true) {
      var step = await reader.read();
      if (step.done) break;
      chunks.push(step.value);
      totalLen += step.value.byteLength;
    }
    var merged = new Uint8Array(totalLen);
    var offset = 0;
    for (var c = 0; c < chunks.length; c++) {
      merged.set(chunks[c], offset);
      offset += chunks[c].byteLength;
    }
    return merged;
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); } catch (eRm) {}
      URL.revokeObjectURL(url);
    }, 10000);
  }

  function triggerDirectLink(href, downloadName) {
    var a = document.createElement('a');
    a.href = href;
    if (downloadName) a.download = downloadName;
    else a.target = '_blank';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      try { document.body.removeChild(a); } catch (eRm) {}
    }, 1500);
  }

  function buildBridgeScript(opts) {
    var cfg = JSON.stringify({
      inIframe: !!(opts && opts.inIframe),
      autoPrintModal: !!(opts && opts.autoPrintModal)
    });
    var code = [
      '<' + 'script data-house3d-bridge="1">',
      '(function () {',
      '  var CFG = ' + cfg + ';',
      '  function parseHref(raw) {',
      '    if (!raw) return null;',
      '    var t = String(raw).trim();',
      '    if (!t || t.charAt(0) === "#" || /^(?:https?:|mailto:|tel:|blob:|data:|javascript:)/i.test(t)) return null;',
      '    var noHash = t.split("#")[0];',
      '    var qi = noHash.indexOf("?");',
      '    var p = qi >= 0 ? noHash.slice(0, qi) : noHash;',
      '    var q = qi >= 0 ? noHash.slice(qi + 1) : "";',
      '    var segs = p.split("/");',
      '    var base = segs[segs.length - 1] || "";',
      '    try { base = decodeURIComponent(base); } catch (e) {}',
      '    return { base: base, query: q };',
      '  }',
      '  function hostWindow() {',
      '    if (CFG.inIframe && window.parent && window.parent !== window) return window.parent;',
      '    if (!CFG.inIframe && window.opener && !window.opener.closed) return window.opener;',
      '    return null;',
      '  }',
      '  function sendToHost(payload) {',
      '    var target = hostWindow();',
      '    if (!target) return false;',
      '    try { target.postMessage(payload, "*"); return true; } catch (e) { return false; }',
      '  }',
      '  document.addEventListener("click", function (e) {',
      '    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;',
      '    if (!a) return;',
      '    var parsed = parseHref(a.getAttribute("href"));',
      '    if (!parsed || !parsed.base) return;',
      '    var low = parsed.base.toLowerCase();',
      '    if (low.slice(-4) === ".pdf") {',
      '      if (sendToHost({ type: "house3d_download_pdf", file: parsed.base, downloadName: a.getAttribute("download") || parsed.base })) {',
      '        e.preventDefault();',
      '        e.stopPropagation();',
      '      }',
      '      return;',
      '    }',
      '    if (parsed.base === "Nha_2_Tang_3D_Chia_Se.html" || parsed.base === "index.html") {',
      '      if (CFG.inIframe) {',
      '        if (sendToHost({ type: "house3d_close_2d" })) { e.preventDefault(); e.stopPropagation(); }',
      '      } else if (window.opener && !window.opener.closed) {',
      '        e.preventDefault(); e.stopPropagation();',
      '        try { window.opener.focus(); } catch (ef) {}',
      '        window.close();',
      '      }',
      '      return;',
      '    }',
      '    if (low.slice(-5) === ".html") {',
      '      if (sendToHost({ type: "house3d_open_2d_html", file: parsed.base, query: parsed.query })) {',
      '        e.preventDefault();',
      '        e.stopPropagation();',
      '      }',
      '    }',
      '  }, true);',
      '  if (CFG.inIframe && typeof window.print === "function") {',
      '    var origPrint = window.print.bind(window);',
      '    var savedParentTitle = null;',
      '    var restoreTimer = null;',
      '    function restoreTitle() {',
      '      if (restoreTimer) { clearTimeout(restoreTimer); restoreTimer = null; }',
      '      if (savedParentTitle !== null) {',
      '        try { window.parent.document.title = savedParentTitle; } catch (ep) {',
      '          sendToHost({ type: "house3d_print_title_end" });',
      '        }',
      '        savedParentTitle = null;',
      '      } else {',
      '        sendToHost({ type: "house3d_print_title_end" });',
      '      }',
      '    }',
      '    window.addEventListener("afterprint", restoreTitle);',
      '    window.print = function () {',
      '      try {',
      '        if (window.parent && window.parent !== window && window.parent.document) {',
      '          if (savedParentTitle === null) savedParentTitle = window.parent.document.title;',
      '          window.parent.document.title = document.title;',
      '        }',
      '      } catch (ep) {',
      '        sendToHost({ type: "house3d_print_title_start", title: document.title });',
      '      }',
      '      var res;',
      '      try { res = origPrint(); } finally {',
      '        restoreTimer = setTimeout(restoreTitle, 1200);',
      '      }',
      '      return res;',
      '    };',
      '  }',
      '  if (CFG.autoPrintModal) {',
      '    function openPrintDlg() {',
      '      setTimeout(function () {',
      '        var dlg = document.getElementById("print-merge-dialog");',
      '        if (dlg && !dlg.open && typeof dlg.showModal === "function") {',
      '          try { dlg.showModal(); } catch (ed) {}',
      '        }',
      '      }, 80);',
      '    }',
      '    if (document.readyState === "loading") {',
      '      document.addEventListener("DOMContentLoaded", openPrintDlg);',
      '    } else {',
      '      openPrintDlg();',
      '    }',
      '  }',
      '})();',
      '<' + '/script>'
    ].join('\n');
    return code;
  }

  function injectBridgeIntoHtml(rawHtml, opts) {
    var snippet = buildBridgeScript(opts);
    var lower = rawHtml.toLowerCase();
    var bodyIdx = lower.lastIndexOf('</body>');
    if (bodyIdx >= 0) {
      return rawHtml.slice(0, bodyIdx) + snippet + '\n' + rawHtml.slice(bodyIdx);
    }
    var htmlIdx = lower.lastIndexOf('</html>');
    if (htmlIdx >= 0) {
      return rawHtml.slice(0, htmlIdx) + snippet + '\n' + rawHtml.slice(htmlIdx);
    }
    return rawHtml + '\n' + snippet;
  }

  ns.ui.initEmbedded2DHub = function () {
    var BUNDLE = window.__HOUSE3D_EMBEDDED_2D__ || null;
    var isEmbedded = !!(BUNDLE && BUNDLE.html && BUNDLE.pdf);
    var sizes = (BUNDLE && BUNDLE.sizes) ? BUNDLE.sizes : {};

    var pdfBytesCache = {};
    var htmlTextCache = {};
    var pdfInflight = {};
    var htmlInflight = {};

    var dialog = document.getElementById('hub-2d-dialog');
    var tabsWrap = document.getElementById('hub-2d-tabs');
    var dashboardEl = document.getElementById('hub-2d-dashboard');
    var frameWrap = document.getElementById('hub-2d-frame-wrap');
    var frameEl = document.getElementById('hub-2d-frame');
    var loadingEl = document.getElementById('hub-2d-loading');
    var loadingTextEl = document.getElementById('hub-2d-loading-text');
    var toastEl = document.getElementById('hub-2d-toast');
    var modeBadgeEl = document.getElementById('hub-2d-mode-badge');

    var btnOpenHub = document.getElementById('btn-open-2d-hub');
    var btnSidebarOpenHub = document.getElementById('btn-sidebar-open-2d-hub');
    var headerEl = document.getElementById('hub-2d-header');
    var btnToggleTabs = document.getElementById('hub-2d-toggle-tabs');
    var btnHideAll = document.getElementById('hub-2d-hide-all');
    var restorePill = document.getElementById('hub-2d-restore-pill');
    var btnRestore = document.getElementById('hub-2d-restore-btn');
    var btnRestoreClose = document.getElementById('hub-2d-restore-close');
    var btnClose = document.getElementById('hub-2d-close');
    var btnPrintActive = document.getElementById('hub-2d-print');
    var btnPopout = document.getElementById('hub-2d-popout');
    var btnDownloadHtml = document.getElementById('hub-2d-dl-html');

    function setHubTabsCollapsed(collapsed) {
      if (headerEl) headerEl.classList.toggle('is-tabs-collapsed', !!collapsed);
      if (btnToggleTabs) btnToggleTabs.textContent = collapsed ? '🎛️ Hiện thẻ' : '🔼 Thu thẻ';
    }

    function sendInnerHudHidden(hidden) {
      if (!frameEl || !frameEl.contentWindow) return;
      try {
        frameEl.contentWindow.postMessage({ type: 'house3d_2d_set_hud_hidden', hidden: !!hidden }, '*');
      } catch (ePm) {}
    }

    function setHubHeaderHidden(hidden) {
      var isHidden = !!hidden;
      if (dialog) dialog.classList.toggle('is-header-hidden', isHidden);
      if (restorePill) restorePill.classList.toggle('show', isHidden);
      if (activeTabId !== 'hub') {
        sendInnerHudHidden(isHidden);
      }
    }

    var activeTabId = 'hub';
    var activeApp = null;
    var toastTimer = null;
    var hostSavedTitle = null;
    var isExportingBatch = false;
    var loadSeq = 0;

    function showToast(msg, isError) {
      if (!toastEl) return;
      toastEl.textContent = msg;
      toastEl.classList.toggle('is-error', !!isError);
      toastEl.classList.add('show');
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () {
        toastEl.classList.remove('show');
      }, 3200);
    }

    function setLoading(show, msg) {
      if (!loadingEl) return;
      loadingEl.style.display = show ? 'flex' : 'none';
      if (loadingTextEl && msg) loadingTextEl.textContent = msg;
    }

    async function getPdfBytes(filename) {
      if (pdfBytesCache[filename]) return pdfBytesCache[filename];
      if (!BUNDLE || !BUNDLE.pdf || !BUNDLE.pdf[filename]) {
        throw new Error('Không tìm thấy file PDF nhúng: ' + filename);
      }
      if (!pdfInflight[filename]) {
        pdfInflight[filename] = decompressGzipBase64(BUNDLE.pdf[filename]).then(function (bytes) {
          pdfBytesCache[filename] = bytes;
          delete pdfInflight[filename];
          return bytes;
        }).catch(function (err) {
          delete pdfInflight[filename];
          throw err;
        });
      }
      return pdfInflight[filename];
    }

    async function getHtmlText(filename) {
      if (htmlTextCache[filename]) return htmlTextCache[filename];
      if (!BUNDLE || !BUNDLE.html || !BUNDLE.html[filename]) {
        throw new Error('Không tìm thấy ứng dụng HTML 2D nhúng: ' + filename);
      }
      if (!htmlInflight[filename]) {
        htmlInflight[filename] = decompressGzipBase64(BUNDLE.html[filename]).then(function (bytes) {
          var text = new TextDecoder('utf-8').decode(bytes);
          htmlTextCache[filename] = text;
          delete htmlInflight[filename];
          return text;
        }).catch(function (err) {
          delete htmlInflight[filename];
          throw err;
        });
      }
      return htmlInflight[filename];
    }

    async function exportPdf(filename, downloadName) {
      var finalName = downloadName || filename;
      if (isEmbedded && BUNDLE.pdf[filename]) {
        try {
          showToast('⏳ Đang giải nén ' + finalName + '...');
          var bytes = await getPdfBytes(filename);
          var blob = new Blob([bytes], { type: 'application/pdf' });
          downloadBlob(blob, finalName);
          showToast('✅ Đã xuất PDF: ' + finalName);
        } catch (err) {
          showToast('⚠️ Lỗi xuất PDF: ' + (err && err.message ? err.message : err), true);
        }
        return;
      }
      triggerDirectLink(filename, finalName);
      showToast('⬇️ Đang tải PDF: ' + finalName);
    }

    async function previewPdf(filename) {
      if (isEmbedded && BUNDLE.pdf[filename]) {
        // BẮT BUỘC mở tab đồng bộ trước await để tránh trình duyệt chặn popup!
        var tab = window.open('', '_blank');
        try {
          if (tab && tab.document) {
            tab.document.title = filename;
            tab.document.body.innerHTML = '<p style="font-family:sans-serif;padding:24px;">⏳ Đang giải nén ' + escapeHtml(filename) + '...</p>';
          }
          var bytes = await getPdfBytes(filename);
          var url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          if (tab) {
            tab.location.href = url;
          } else {
            downloadBlob(new Blob([bytes], { type: 'application/pdf' }), filename);
            showToast('ℹ️ Trình duyệt chặn tab mới — đã tự động tải về: ' + filename);
          }
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        } catch (err) {
          if (tab) { try { tab.close(); } catch (ec) {} }
          showToast('⚠️ Lỗi mở PDF: ' + (err && err.message ? err.message : err), true);
        }
        return;
      }
      window.open(filename, '_blank');
    }

    async function exportHtml2D(filename) {
      if (isEmbedded && BUNDLE.html[filename]) {
        try {
          showToast('⏳ Đang giải nén ' + filename + '...');
          var rawHtml = await getHtmlText(filename);
          var blob = new Blob([rawHtml], { type: 'text/html;charset=utf-8' });
          downloadBlob(blob, filename);
          showToast('✅ Đã xuất HTML 2D: ' + filename);
        } catch (err) {
          showToast('⚠️ Lỗi xuất HTML 2D: ' + (err && err.message ? err.message : err), true);
        }
        return;
      }
      triggerDirectLink(filename, filename);
      showToast('⬇️ Đang tải HTML 2D: ' + filename);
    }

    async function popoutApp(app) {
      if (!app) return;
      var fullHref = app.file + (app.query ? '?' + app.query : '');
      if (isEmbedded && BUNDLE.html[app.file]) {
        // Mở tab trống đồng bộ trước khi giải nén async để không bị popup blocker chặn
        var tab = window.open('', '_blank');
        if (!tab) {
          showToast('⚠️ Trình duyệt đang chặn mở tab mới. Vui lòng xem trực tiếp trong cửa sổ này.', true);
          return;
        }
        try {
          if (tab.document) {
            tab.document.title = app.title;
            tab.document.body.innerHTML = '<p style="font-family:sans-serif;padding:24px;">⏳ Đang giải nén ứng dụng 2D: ' + escapeHtml(app.title) + '...</p>';
          }
          var rawHtml = await getHtmlText(app.file);
          var bridged = injectBridgeIntoHtml(rawHtml, {
            inIframe: false,
            autoPrintModal: (app.query || '').indexOf('print=1') !== -1
          });
          var url = URL.createObjectURL(new Blob([bridged], { type: 'text/html;charset=utf-8' }));
          tab.location.href = url;
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
        } catch (err) {
          try { tab.close(); } catch (ec) {}
          showToast('⚠️ Không mở được tab riêng: ' + (err && err.message ? err.message : err), true);
        }
        return;
      }
      window.open(fullHref, '_blank');
    }

    function set3DLoopPaused(paused) {
      ns._wantPaused3D = !!paused;
      if (typeof ns.set3DPaused === 'function') {
        ns.set3DPaused(!!paused);
      }
    }

    function openDialogIfClosed() {
      set3DLoopPaused(true);
      if (!dialog) return;
      if (!dialog.open) {
        if (typeof dialog.showModal === 'function') {
          try { dialog.showModal(); } catch (e) { dialog.setAttribute('open', ''); }
        } else {
          dialog.setAttribute('open', '');
        }
      }
    }

    function closeDialog() {
      setHubHeaderHidden(false);
      set3DLoopPaused(false);
      if (!dialog) return;
      if (dialog.open) {
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
      }
    }

    function syncHeaderControls() {
      if (tabsWrap) {
        var btns = tabsWrap.querySelectorAll('.hub-2d-tab');
        for (var i = 0; i < btns.length; i++) {
          btns[i].classList.toggle('active', btns[i].getAttribute('data-hub-tab') === activeTabId);
        }
      }
      var showAppActions = (activeTabId !== 'hub' && !!activeApp);
      if (btnPrintActive) btnPrintActive.style.display = showAppActions ? 'inline-flex' : 'none';
      if (btnPopout) btnPopout.style.display = showAppActions ? 'inline-flex' : 'none';
      if (btnDownloadHtml) btnDownloadHtml.style.display = showAppActions ? 'inline-flex' : 'none';
    }

    function showDashboardTab() {
      activeTabId = 'hub';
      activeApp = null;
      setHubHeaderHidden(false);
      if (window.innerWidth < 768) {
        setHubTabsCollapsed(false);
      }
      if (dashboardEl) dashboardEl.style.display = 'block';
      if (frameWrap) frameWrap.style.display = 'none';
      setLoading(false);
      syncHeaderControls();
    }

    async function activateApp(app, queryOverride) {
      if (!app) return;
      var q = typeof queryOverride === 'string' ? queryOverride : (app.query || '');
      var effectiveApp = {
        id: app.id,
        file: app.file,
        query: q,
        title: app.title
      };
      activeTabId = (q.indexOf('print=1') !== -1 && app.file === 'Ban_Ve_Thi_Cong_2D_Tang_1.html') ? 'merge' : app.id;
      activeApp = effectiveApp;

      openDialogIfClosed();
      setHubHeaderHidden(false);
      if (window.innerWidth < 768) {
        setHubTabsCollapsed(true);
      }
      if (dashboardEl) dashboardEl.style.display = 'none';
      if (frameWrap) frameWrap.style.display = 'block';
      syncHeaderControls();

      var mySeq = ++loadSeq;
      if (isEmbedded && BUNDLE.html[app.file]) {
        setLoading(true, 'Đang mở ' + app.title + '...');
        try {
          var rawHtml = await getHtmlText(app.file);
          if (mySeq !== loadSeq) return;
          var bridged = injectBridgeIntoHtml(rawHtml, {
            inIframe: true,
            autoPrintModal: q.indexOf('print=1') !== -1
          });
          if (frameEl) {
            frameEl.removeAttribute('src');
            frameEl.srcdoc = bridged;
          }
          setTimeout(function () {
            if (mySeq === loadSeq) setLoading(false);
          }, 120);
        } catch (err) {
          if (mySeq === loadSeq) {
            setLoading(false);
            showToast('⚠️ Lỗi giải nén ứng dụng 2D: ' + (err && err.message ? err.message : err), true);
            showDashboardTab();
          }
        }
      } else {
        setLoading(false);
        if (frameEl) {
          frameEl.removeAttribute('srcdoc');
          frameEl.src = app.file + (q ? '?' + q : '');
        }
      }
    }

    function openHubAppByFile(filename, queryStr) {
      var q = queryStr || '';
      if (filename === 'Ban_Ve_Thi_Cong_2D_Tang_1.html' && q.indexOf('print=1') !== -1) {
        activateApp(APP_BY_ID.merge, q);
        return;
      }
      var app = APP_BY_FILE[filename];
      if (!app) {
        app = {
          id: 'all16',
          file: filename,
          query: q,
          title: filename
        };
      }
      activateApp(app, q);
    }

    function renderTabs() {
      if (!tabsWrap) return;
      var html = '<button type="button" class="hub-2d-tab active" data-hub-tab="hub">🗂️ Kho Xuất 2D (Tổng hợp)</button>';
      for (var i = 0; i < APPS_2D.length; i++) {
        var a = APPS_2D[i];
        html += '<button type="button" class="hub-2d-tab" data-hub-tab="' + escapeHtml(a.id) + '">' + escapeHtml(a.tabLabel) + '</button>';
      }
      tabsWrap.innerHTML = html;
      var btns = tabsWrap.querySelectorAll('.hub-2d-tab');
      for (var j = 0; j < btns.length; j++) {
        btns[j].addEventListener('click', function () {
          var id = this.getAttribute('data-hub-tab');
          if (id === 'hub') {
            showDashboardTab();
          } else if (APP_BY_ID[id]) {
            activateApp(APP_BY_ID[id]);
            if (window.innerWidth < 768) {
              setHubTabsCollapsed(true);
            }
          }
        });
      }
    }

    function updateBatchButtonLabel() {
      if (!dashboardEl) return;
      var chks = dashboardEl.querySelectorAll('.hub-pdf-chk:checked');
      var btn = dashboardEl.querySelector('#hub-btn-dl-selected');
      if (btn) {
        btn.disabled = chks.length === 0 || isExportingBatch;
        btn.textContent = isExportingBatch
          ? '⏳ Đang xuất...'
          : '⬇️ Tải các PDF đã chọn (' + chks.length + ' file)';
      }
      var cntEl = dashboardEl.querySelector('#hub-pdf-sel-count');
      if (cntEl) cntEl.textContent = String(chks.length);
    }

    function renderDashboard() {
      if (!dashboardEl) return;
      var htmlCount = isEmbedded ? Object.keys(BUNDLE.html).length : 7;
      var pdfCount = isEmbedded ? Object.keys(BUNDLE.pdf).length : 23;
      var builtAt = (BUNDLE && BUNDLE.builtAt) ? BUNDLE.builtAt : '';

      var bannerHtml = isEmbedded
        ? '<div class="hub-banner is-embedded">' +
            '<div class="hub-banner-title">📦 Chế độ File Chia Sẻ Độc Lập (Offline 100%) — Đã nhúng trọn bộ ' + htmlCount + ' Ứng dụng 2D &amp; ' + pdfCount + ' File PDF A4</div>' +
            '<div class="hub-banner-sub">Bạn có thể copy duy nhất 1 file HTML này sang máy tính/điện thoại khác mà vẫn mở xem Vector 800%, chọn tờ in/gộp PDF và tải lẻ từng file PDF/HTML 2D bình thường' + (builtAt ? ' · Đóng gói: ' + escapeHtml(builtAt) : '') + '.</div>' +
          '</div>'
        : '<div class="hub-banner is-local">' +
            '<div class="hub-banner-title">📁 Chế độ Thư mục Dự án Cục bộ — Sẵn sàng mở &amp; xuất trọn bộ ' + htmlCount + ' Ứng dụng 2D &amp; ' + pdfCount + ' File PDF A4</div>' +
            '<div class="hub-banner-sub">Bấm nút <strong>📦 Tải File Chia Sẻ HTML (3D + Full 2D)</strong> trên thanh công cụ để lấy 1 file duy nhất chứa trọn mô hình 3D kèm toàn bộ kho ứng dụng xuất 2D bên dưới.</div>' +
          '</div>';

      var quickActionsHtml =
        '<div class="hub-quick-row">' +
          '<button type="button" class="hub-cta hub-cta-purple" data-hub-open="merge">🖨️ Chọn Tờ In &amp; Gộp thành 1 File PDF A4 (16 tờ)</button>' +
          '<button type="button" class="hub-cta hub-cta-emerald" data-hub-open="all16">📐 Mở Trình xem 2D Chung (16 tờ Vector)</button>' +
          '<button type="button" class="hub-cta hub-cta-slate" data-hub-dl-pdf="Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf">📦 Tải Trọn bộ 16 Tờ PDF Toàn nhà</button>' +
        '</div>';

      var appsHtml = '<div class="hub-section-title">1. Tất cả Ứng dụng Xem, Zoom Vector &amp; Xuất 2D (7 ứng dụng)</div><div class="hub-apps-grid">';
      for (var i = 0; i < APPS_2D.length; i++) {
        var a = APPS_2D[i];
        if (a.hideCard) continue;
        var szStr = sizes[a.file] ? formatBytes(sizes[a.file]) : '';
        appsHtml +=
          '<div class="hub-app-card" style="border-top: 3px solid ' + a.accent + ';">' +
            '<div class="hub-app-head">' +
              '<span class="hub-app-badge" style="background:' + a.accent + '18;color:' + a.accent + ';border-color:' + a.accent + '44;">' + escapeHtml(a.badge) + '</span>' +
              (szStr ? '<span class="hub-size-pill">HTML ' + escapeHtml(szStr) + '</span>' : '') +
            '</div>' +
            '<div class="hub-app-title">' + escapeHtml(a.title) + '</div>' +
            '<div class="hub-app-desc">' + escapeHtml(a.desc) + '</div>' +
            '<div class="hub-app-actions">' +
              '<button type="button" class="hub-btn hub-btn-primary" style="background:' + a.accent + ';" data-hub-open="' + escapeHtml(a.id) + '">👁️ Mở ứng dụng</button>' +
              (a.hasPrintMerge ? '<button type="button" class="hub-btn hub-btn-soft" data-hub-open="' + escapeHtml(a.id) + '" data-hub-print="1">🖨️ Chọn tờ / In</button>' : '') +
              '<button type="button" class="hub-btn hub-btn-outline" data-hub-dl-html="' + escapeHtml(a.file) + '">⬇️ HTML 2D</button>' +
            '</div>' +
          '</div>';
      }
      appsHtml += '</div>';

      var pdfsHtml =
        '<div class="hub-section-head">' +
          '<div class="hub-section-title" style="margin:0;">2. Xuất nhanh các File PDF Chuẩn Khổ A4 Ngang (' + pdfCount + ' file)</div>' +
          '<div class="hub-batch-bar">' +
            '<button type="button" class="hub-btn hub-btn-outline" id="hub-btn-sel-all">✅ Chọn tất cả</button>' +
            '<button type="button" class="hub-btn hub-btn-outline" id="hub-btn-sel-none">⬜ Bỏ chọn</button>' +
            '<button type="button" class="hub-btn hub-btn-primary" id="hub-btn-dl-selected" style="background:#0f766e;" disabled>⬇️ Tải các PDF đã chọn (<span id="hub-pdf-sel-count">0</span> file)</button>' +
          '</div>' +
        '</div>' +
        '<div class="hub-pdf-groups">';

      for (var gi = 0; gi < PDF_GROUPS.length; gi++) {
        var grp = PDF_GROUPS[gi];
        pdfsHtml += '<div class="hub-pdf-group"><div class="hub-pdf-group-title" style="color:' + grp.color + ';border-left:3px solid ' + grp.color + ';">' + escapeHtml(grp.title) + '</div><div class="hub-pdf-list">';
        for (var pi = 0; pi < grp.items.length; pi++) {
          var item = grp.items[pi];
          var psz = sizes[item.file] ? formatBytes(sizes[item.file]) : '';
          pdfsHtml +=
            '<div class="hub-pdf-row">' +
              '<label class="hub-pdf-label">' +
                '<input type="checkbox" class="hub-pdf-chk" value="' + escapeHtml(item.file) + '" />' +
                '<span class="hub-pdf-code" style="color:' + grp.color + ';border-color:' + grp.color + '44;background:' + grp.color + '10;">' + escapeHtml(item.code) + '</span>' +
                '<span class="hub-pdf-name">' + escapeHtml(item.label) + '</span>' +
              '</label>' +
              '<div class="hub-pdf-row-actions">' +
                (psz ? '<span class="hub-size-pill">' + escapeHtml(psz) + '</span>' : '') +
                '<button type="button" class="hub-btn-mini" data-hub-preview-pdf="' + escapeHtml(item.file) + '">👁️ Xem</button>' +
                '<button type="button" class="hub-btn-mini is-dl" data-hub-dl-pdf="' + escapeHtml(item.file) + '">⬇️ PDF</button>' +
              '</div>' +
            '</div>';
        }
        pdfsHtml += '</div></div>';
      }
      pdfsHtml += '</div>';

      dashboardEl.innerHTML = bannerHtml + quickActionsHtml + appsHtml + pdfsHtml;

      var openBtns = dashboardEl.querySelectorAll('[data-hub-open]');
      for (var oi = 0; oi < openBtns.length; oi++) {
        openBtns[oi].addEventListener('click', function () {
          var id = this.getAttribute('data-hub-open');
          var isPrint = this.getAttribute('data-hub-print') === '1';
          var targetApp = APP_BY_ID[id];
          if (targetApp) {
            activateApp(targetApp, isPrint ? 'print=1' : targetApp.query);
          }
        });
      }

      var dlHtmlBtns = dashboardEl.querySelectorAll('[data-hub-dl-html]');
      for (var hi = 0; hi < dlHtmlBtns.length; hi++) {
        dlHtmlBtns[hi].addEventListener('click', function () {
          exportHtml2D(this.getAttribute('data-hub-dl-html'));
        });
      }

      var dlPdfBtns = dashboardEl.querySelectorAll('[data-hub-dl-pdf]');
      for (var di = 0; di < dlPdfBtns.length; di++) {
        dlPdfBtns[di].addEventListener('click', function () {
          exportPdf(this.getAttribute('data-hub-dl-pdf'));
        });
      }

      var prevPdfBtns = dashboardEl.querySelectorAll('[data-hub-preview-pdf]');
      for (var vi = 0; vi < prevPdfBtns.length; vi++) {
        prevPdfBtns[vi].addEventListener('click', function () {
          previewPdf(this.getAttribute('data-hub-preview-pdf'));
        });
      }

      var pdfChks = dashboardEl.querySelectorAll('.hub-pdf-chk');
      for (var ci = 0; ci < pdfChks.length; ci++) {
        pdfChks[ci].addEventListener('change', updateBatchButtonLabel);
      }

      var btnSelAll = dashboardEl.querySelector('#hub-btn-sel-all');
      var btnSelNone = dashboardEl.querySelector('#hub-btn-sel-none');
      var btnDlSelected = dashboardEl.querySelector('#hub-btn-dl-selected');
      if (btnSelAll) {
        btnSelAll.addEventListener('click', function () {
          for (var k = 0; k < pdfChks.length; k++) pdfChks[k].checked = true;
          updateBatchButtonLabel();
        });
      }
      if (btnSelNone) {
        btnSelNone.addEventListener('click', function () {
          for (var k = 0; k < pdfChks.length; k++) pdfChks[k].checked = false;
          updateBatchButtonLabel();
        });
      }
      if (btnDlSelected) {
        btnDlSelected.addEventListener('click', async function () {
          if (isExportingBatch) return;
          var files = [];
          for (var k = 0; k < pdfChks.length; k++) {
            if (pdfChks[k].checked) files.push(pdfChks[k].value);
          }
          if (!files.length) return;
          isExportingBatch = true;
          updateBatchButtonLabel();
          showToast('⏳ Bắt đầu xuất lần lượt ' + files.length + ' file PDF...');
          for (var fi = 0; fi < files.length; fi++) {
            await exportPdf(files[fi]);
            if (fi < files.length - 1) {
              await new Promise(function (resolve) { setTimeout(resolve, 260); });
            }
          }
          isExportingBatch = false;
          updateBatchButtonLabel();
          showToast('✅ Đã xuất xong ' + files.length + ' file PDF!');
        });
      }

      updateBatchButtonLabel();
    }

    if (modeBadgeEl) {
      modeBadgeEl.textContent = isEmbedded
        ? '📦 Nhúng Offline: ' + Object.keys(BUNDLE.html).length + ' App 2D · ' + Object.keys(BUNDLE.pdf).length + ' PDF'
        : '📁 Chế độ Thư mục Dự án';
      modeBadgeEl.classList.toggle('is-embedded', isEmbedded);
    }

    renderTabs();
    renderDashboard();
    syncHeaderControls();

    function openHubDashboard() {
      openDialogIfClosed();
      showDashboardTab();
    }

    if (btnOpenHub) btnOpenHub.addEventListener('click', openHubDashboard);
    if (btnSidebarOpenHub) btnSidebarOpenHub.addEventListener('click', openHubDashboard);
    if (btnToggleTabs) {
      btnToggleTabs.addEventListener('click', function () {
        setHubTabsCollapsed(!(headerEl && headerEl.classList.contains('is-tabs-collapsed')));
      });
    }
    if (btnHideAll) {
      btnHideAll.addEventListener('click', function () {
        setHubHeaderHidden(true);
      });
    }
    if (btnRestore) {
      btnRestore.addEventListener('click', function () {
        setHubHeaderHidden(false);
      });
    }
    if (btnRestoreClose) {
      btnRestoreClose.addEventListener('click', closeDialog);
    }
    if (btnClose) btnClose.addEventListener('click', closeDialog);

    if (btnPrintActive) {
      btnPrintActive.addEventListener('click', function () {
        if (!frameEl || !frameEl.contentWindow) return;
        try {
          frameEl.contentWindow.focus();
          frameEl.contentWindow.print();
        } catch (err) {
          showToast('⚠️ Không gọi được hộp thoại in. Bạn có thể bấm "↗️ Mở tab riêng" để in.', true);
        }
      });
    }
    if (btnPopout) {
      btnPopout.addEventListener('click', function () {
        if (activeApp) popoutApp(activeApp);
      });
    }
    if (btnDownloadHtml) {
      btnDownloadHtml.addEventListener('click', function () {
        if (activeApp) exportHtml2D(activeApp.file);
      });
    }

    if (dialog) {
      dialog.addEventListener('cancel', function () {
        if (hostSavedTitle !== null) {
          document.title = hostSavedTitle;
          hostSavedTitle = null;
        }
      });
      dialog.addEventListener('close', function () {
        setHubHeaderHidden(false);
        set3DLoopPaused(false);
      });
    }

    // Lắng nghe yêu cầu từ các ứng dụng 2D chạy trong iframe srcdoc hoặc tab Blob riêng
    window.addEventListener('message', function (ev) {
      var d = ev && ev.data;
      if (!d || typeof d !== 'object' || !d.type) return;
      if (d.type === 'house3d_download_pdf' && d.file) {
        exportPdf(d.file, d.downloadName || d.file);
      } else if (d.type === 'house3d_close_2d') {
        closeDialog();
      } else if (d.type === 'house3d_open_2d_html' && d.file) {
        openHubAppByFile(d.file, d.query || '');
      } else if (d.type === 'house3d_print_title_start' && typeof d.title === 'string') {
        if (hostSavedTitle === null) hostSavedTitle = document.title;
        document.title = d.title;
      } else if (d.type === 'house3d_print_title_end') {
        if (hostSavedTitle !== null) {
          document.title = hostSavedTitle;
          hostSavedTitle = null;
        }
      }
    });

    // Chặn toàn bộ liên kết .pdf & .html 2D trong bản chia sẻ độc lập để dùng bản nhúng Offline 100%
    if (isEmbedded) {
      document.addEventListener('click', function (e) {
        var anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!anchor) return;
        if (anchor.closest && anchor.closest('#hub-2d-dashboard') && anchor.hasAttribute('data-hub-action')) {
          return;
        }
        var parsed = parseLocalHref(anchor.getAttribute('href'));
        if (!parsed || !parsed.base) return;
        if (BUNDLE.pdf[parsed.base]) {
          e.preventDefault();
          e.stopPropagation();
          exportPdf(parsed.base, anchor.getAttribute('download') || parsed.base);
        } else if (BUNDLE.html[parsed.base]) {
          e.preventDefault();
          e.stopPropagation();
          openHubAppByFile(parsed.base, parsed.query);
        }
      }, true);

      // Nếu người dùng đổi tên file Nha_2_Tang_3D_Chia_Se.html trên ổ đĩa, tự trỏ nút tải về chính file hiện tại
      try {
        if (window.location.protocol === 'file:' && !/\/index\.html$/i.test(window.location.pathname || '')) {
          var shareLinks = document.querySelectorAll('a[href="Nha_2_Tang_3D_Chia_Se.html"]');
          for (var si = 0; si < shareLinks.length; si++) {
            shareLinks[si].setAttribute('href', window.location.href);
          }
        }
      } catch (eHref) {}
    }

    ns.embedded2DHub = {
      isEmbedded: isEmbedded,
      openDashboard: openHubDashboard,
      openAppById: function (id, query) {
        if (APP_BY_ID[id]) activateApp(APP_BY_ID[id], query);
      },
      openAppByFile: openHubAppByFile,
      exportPdf: exportPdf,
      exportHtml2D: exportHtml2D
    };
  };
})(window.House3D);
