#!/usr/bin/env python3
"""
Đóng gói CỔNG TRANG WEB TRỰC TUYẾN TẤT CẢ MÔ HÌNH (CHẾ ĐỘ CHỈ XEM — KHÓA TẢI FILE GỐC):
  1) Trang_Web_Xem_Truc_Tuyen_Khong_Tai_File.html
  2) web_publish/index.html (Sẵn sàng xuất lên Google Firebase Hosting https://...web.app hoặc nhúng Google Sites)
Gộp trọn 3 mô-đun trong 1 trang web duy nhất:
  - Tab 1: Mô hình 3D 360° (Đã tự ẩn nút tải file HTML/PDF, tự thu gọn thẻ trên điện thoại & chặn Ctrl+S / Ctrl+U / Ctrl+P)
  - Tab 2: Bộ 4 Bản vẽ Kỹ thuật 2D Tầng 1 khổ A4 sắc nét (Chế độ chỉ xem & cuộn/zoom trực tuyến)
  - Tab 3: Bảng Bóc tách Vật tư & Dự toán chi tiết
"""
import base64
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))

VIEW_ONLY_GUARD_SCRIPT = """
<style>
  .only-owner-download, .only-owner-print, #quick-webpublish, #btn-open-2d-hub, #btn-sidebar-open-2d-hub, #hub-2d-dialog, a[download], button[onclick*="print"] {
    display: none !important;
  }
</style>
<script>
  (function () {
    document.addEventListener('keydown', function (e) {
      var k = (e.key || '').toLowerCase();
      if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u' || k === 'p')) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    }, true);
    document.addEventListener('contextmenu', function (e) {
      if (!e.target || e.target.tagName !== 'CANVAS') {
        e.preventDefault();
      }
    });
  })();
</script>
"""


def inject_guard(html_str: str) -> str:
    # Loại bỏ gói nhúng 2D/PDF tải về khỏi bản Cổng Web Chỉ Xem để không tăng dung lượng & khóa tải file gốc
    cleaned = re.sub(
        r'<!-- === EMBEDDED_2D_BUNDLE_START === -->.*?<!-- === EMBEDDED_2D_BUNDLE_END === -->\s*',
        '',
        html_str,
        flags=re.S,
    )
    # Xóa các thẻ <a ... download="..."> trong bản khách chỉ xem
    cleaned = re.sub(r'<a\b[^>]*\bdownload="[^"]*"[^>]*>.*?</a>', '', cleaned, flags=re.S)
    if "</head>" in cleaned:
        return cleaned.replace("</head>", VIEW_ONLY_GUARD_SCRIPT + "\n</head>", 1)
    return VIEW_ONLY_GUARD_SCRIPT + cleaned


def to_b64(s: str) -> str:
    return base64.b64encode(s.encode("utf-8")).decode("ascii")


def main():
    with open(os.path.join(ROOT, "Nha_2_Tang_3D_Chia_Se.html"), "r", encoding="utf-8") as f:
        html_3d = inject_guard(f.read())
    with open(os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_1.html"), "r", encoding="utf-8") as f:
        html_2d = inject_guard(f.read())
    with open(os.path.join(ROOT, "Bang_Boc_Tach_Vat_Tu_Mua_Sam.html"), "r", encoding="utf-8") as f:
        html_boq = inject_guard(f.read())

    b64_3d = to_b64(html_3d)
    b64_2d = to_b64(html_2d)
    b64_boq = to_b64(html_boq)

    portal_html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Cổng Xem Trực Tuyến — Nhà 2 Tầng Lô Góc 45° (3D · Bản vẽ 2D · Dự toán)</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }}
    html, body {{ width: 100%; height: 100%; overflow: hidden; font-family: Inter, system-ui, -apple-system, sans-serif; background: #0f172a; }}
    #portal-nav {{
      height: 40px;
      background: #0f172a;
      color: #f8fafc;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 10px;
      border-bottom: 1px solid #334155;
      gap: 6px;
      z-index: 100;
    }}
    .brand {{ font-size: 12px; font-weight: 800; color: #38bdf8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }}
    .tabs {{ display: flex; align-items: center; gap: 4px; }}
    .tab-btn {{
      border: 1px solid #334155;
      background: #1e293b;
      color: #cbd5e1;
      font-size: 11.5px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 9px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }}
    .tab-btn.active {{
      background: #0284c7;
      border-color: #38bdf8;
      color: #ffffff;
    }}
    .badge-ro {{
      font-size: 10.5px;
      font-weight: 700;
      color: #fde68a;
      background: rgba(217, 119, 6, 0.22);
      border: 1px solid rgba(251, 191, 36, 0.45);
      padding: 3px 8px;
      border-radius: 999px;
      white-space: nowrap;
    }}
    @media (max-width: 640px) {{
      .brand, .badge-ro {{ display: none; }}
      .tabs {{ width: 100%; justify-content: space-around; }}
      .tab-btn {{ flex: 1; text-align: center; padding: 5px 6px; font-size: 11px; }}
    }}
    #frames-wrap {{ width: 100%; height: calc(100% - 40px); position: relative; background: #f1f5f9; }}
    iframe.portal-frame {{ width: 100%; height: 100%; border: 0; display: none; }}
    iframe.portal-frame.active {{ display: block; }}
  </style>
</head>
<body>
  <nav id="portal-nav">
    <div class="brand">🌐 Hồ Sơ Trực Tuyến — Nhà 2 Tầng 12,0×4,31m</div>
    <div class="tabs">
      <button type="button" class="tab-btn active" data-tab="3d">🏠 Mô hình 3D 360°</button>
      <button type="button" class="tab-btn" data-tab="2d">📐 Bản vẽ 2D (16 Tờ A4)</button>
      <button type="button" class="tab-btn" data-tab="boq">💰 Dự toán Vật tư</button>
    </div>
    <div class="badge-ro">🔒 Chế độ Chỉ xem trực tuyến</div>
  </nav>
  <div id="frames-wrap">
    <iframe id="frame-3d" class="portal-frame active" sandbox="allow-scripts allow-same-origin"></iframe>
    <iframe id="frame-2d" class="portal-frame" sandbox="allow-scripts allow-same-origin"></iframe>
    <iframe id="frame-boq" class="portal-frame" sandbox="allow-scripts allow-same-origin"></iframe>
  </div>
  <script>
    (function () {{
      var PAYLOADS = {{
        '3d': '{b64_3d}',
        '2d': '{b64_2d}',
        'boq': '{b64_boq}'
      }};
      var STATE_PREFIX = '__NHA2TANG_STATE__:';
      var STATE_KEYS = ['nha2tang_view_state_v1', 'nha2tang_2d_view_all16_v1'];
      var TAB_KEY = 'nha2tang_portal_tab_v1';
      var stateBag = {{}};
      // Đồng bộ toàn bộ trạng thái 3D & 2D giữa localStorage và window.name để các iframe blob: đọc tức thì khi nhấn F5
      try {{
        if (window.name && window.name.indexOf(STATE_PREFIX) === 0) {{
          stateBag = JSON.parse(window.name.slice(STATE_PREFIX.length)) || {{}};
        }}
      }} catch (eBag) {{ stateBag = {{}}; }}
      try {{
        for (var si = 0; si < STATE_KEYS.length; si++) {{
          var sk = STATE_KEYS[si];
          var rawS = window.localStorage.getItem(sk);
          if (rawS) stateBag[sk] = JSON.parse(rawS);
        }}
        for (var li = 0; li < window.localStorage.length; li++) {{
          var lk = window.localStorage.key(li);
          if (lk && lk.indexOf('nha2tang_') === 0 && lk !== TAB_KEY) {{
            try {{ stateBag[lk] = JSON.parse(window.localStorage.getItem(lk)); }} catch (eLP) {{}}
          }}
        }}
      }} catch (eSync) {{}}
      function syncBagToName() {{
        try {{
          var serialized = STATE_PREFIX + JSON.stringify(stateBag);
          window.name = serialized;
          ['3d', '2d', 'boq'].forEach(function (k) {{
            var fr = document.getElementById('frame-' + k);
            if (fr) {{
              try {{ fr.name = serialized; }} catch (eFr) {{}}
            }}
          }});
        }} catch (eSer) {{}}
      }}
      syncBagToName();
      window.addEventListener('message', function (ev) {{
        var d = ev && ev.data;
        if (!d || typeof d !== 'object') return;
        if (d.type === 'nha2tang_save_view_state' && d.key && typeof d.json === 'string') {{
          try {{ window.localStorage.setItem(d.key, d.json); }} catch (e1) {{}}
          try {{ stateBag[d.key] = JSON.parse(d.json); }} catch (eP) {{}}
          syncBagToName();
        }} else if (d.type === 'nha2tang_clear_view_state' && d.key) {{
          try {{ window.localStorage.removeItem(d.key); }} catch (e2) {{}}
          delete stateBag[d.key];
          syncBagToName();
        }}
      }});
      var loaded = {{}};
      function decodeUtf8(b64) {{
        var bin = atob(b64);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder('utf-8').decode(bytes);
      }}
      function showTab(key) {{
        try {{ window.localStorage.setItem(TAB_KEY, key); }} catch (eTab) {{}}
        document.querySelectorAll('.tab-btn').forEach(function (b) {{
          b.classList.toggle('active', b.getAttribute('data-tab') === key);
        }});
        ['3d', '2d', 'boq'].forEach(function (k) {{
          var fr = document.getElementById('frame-' + k);
          if (!fr) return;
          var isAct = (k === key);
          fr.classList.toggle('active', isAct);
          if (isAct && !loaded[k]) {{
            loaded[k] = true;
            try {{ fr.name = window.name || ''; }} catch (eFN) {{}}
            var blob = new Blob([decodeUtf8(PAYLOADS[k])], {{ type: 'text/html;charset=utf-8' }});
            fr.src = URL.createObjectURL(blob);
          }}
        }});
      }}
      document.querySelectorAll('.tab-btn').forEach(function (btn) {{
        btn.addEventListener('click', function () {{ showTab(btn.getAttribute('data-tab')); }});
      }});
      document.addEventListener('keydown', function (e) {{
        var k = (e.key || '').toLowerCase();
        if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u' || k === 'p')) {{
          e.preventDefault();
          return false;
        }}
      }}, true);
      document.addEventListener('contextmenu', function (e) {{ e.preventDefault(); }});
      var initTab = '3d';
      try {{
        var st = window.localStorage.getItem(TAB_KEY);
        if (st === '3d' || st === '2d' || st === 'boq') initTab = st;
      }} catch (eInitTab) {{}}
      showTab(initTab);
    }})();
  </script>
</body>
</html>
"""

    out_local = os.path.join(ROOT, "Trang_Web_Xem_Truc_Tuyen_Khong_Tai_File.html")
    web_dir = os.path.join(ROOT, "web_publish")
    os.makedirs(web_dir, exist_ok=True)
    out_web = os.path.join(web_dir, "index.html")

    for p in (out_local, out_web):
        with open(p, "w", encoding="utf-8") as out:
            out.write(portal_html)
        print(f"Đã xuất Cổng Web Chỉ Xem: {p} ({os.path.getsize(p):,} bytes)")


if __name__ == "__main__":
    main()
