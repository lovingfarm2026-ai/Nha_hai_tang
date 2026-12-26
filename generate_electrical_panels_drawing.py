#!/usr/bin/env python3
"""
Xuất Hồ sơ Bản vẽ Chi tiết 04 Tủ điện & Bảng Thống kê Ổ cắm – Công tắc – Đèn (A4 Ngang Vector):
  - Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.pdf  (Gộp 3 tờ: TĐ-01, TĐ-02, TĐ-03)
  - Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.html (Trình xem Vector SVG tương tác)
  - 3 PDF lẻ:
    + Ban_Ve_TD_01_Chi_Tiet_Tu_Tong_MSB_B4.pdf
    + Ban_Ve_TD_02_Chi_Tiet_3_Tu_Nhanh_DB.pdf
    + Ban_Ve_TD_03_Bang_Danh_So_O_Cam_Cong_Tac_Den.pdf
Đồng bộ 100% với Mô hình 3D (electrical.js), Tờ ĐN-01, ĐN-T2-03 & SĐ-ĐN-00.
"""
import os
import re
import cairo
import generate_2d_drawings as g1

ROOT = os.path.dirname(os.path.abspath(__file__))
MM = g1.MM
PAGE_W = g1.PAGE_W  # 841.89 pt (297 mm)
PAGE_H = g1.PAGE_H  # 595.28 pt (210 mm)

PDF_OUT = os.path.join(ROOT, "Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.pdf")
HTML_OUT = os.path.join(ROOT, "Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.html")

SINGLE_PDFS = [
    os.path.join(ROOT, "Ban_Ve_TD_01_Chi_Tiet_Tu_Tong_MSB_B4.pdf"),
    os.path.join(ROOT, "Ban_Ve_TD_02_Chi_Tiet_3_Tu_Nhanh_DB.pdf"),
    os.path.join(ROOT, "Ban_Ve_TD_03_Bang_Danh_So_O_Cam_Cong_Tac_Den.pdf"),
]


def _draw_table(ctx, x, y, col_widths, headers, rows, header_bg="#0f172a", header_fg="#ffffff",
                border="#94a3b8", row_h=10.8, header_h=12.5, font_pt=4.45, pad_x=2.4):
    """Vẽ bảng vector sắc nét trên trang A4, tự động tô màu xen kẽ và căn chỉnh vừa khít cột."""
    total_w = sum(col_widths)
    # Header
    g1.draw_rect_box(ctx, x, y, total_w, header_h, fill=header_bg, stroke=header_bg, lw=0.7)
    cx = x
    for idx, (cw, (htxt, align)) in enumerate(zip(col_widths, headers)):
        if idx > 0:
            g1.draw_line(ctx, cx, y, cx, y + header_h, "#475569", 0.5)
        tx = cx + cw * 0.5 if align == "center" else (cx + cw - pad_x if align == "right" else cx + pad_x)
        g1.draw_text(ctx, htxt, tx, y + header_h * 0.66, size_pt=font_pt + 0.15, bold=True, color=header_fg,
                     align=align, max_w_pt=cw - 2 * pad_x)
        cx += cw

    cy = y + header_h
    for r_idx, row in enumerate(rows):
        bg = row.get("bg") if isinstance(row, dict) else ("#ffffff" if r_idx % 2 == 0 else "#f8fafc")
        cells = row["cells"] if isinstance(row, dict) else row
        bold_cols = row.get("bold_cols", {0}) if isinstance(row, dict) else {0}
        color_cols = row.get("color_cols", {}) if isinstance(row, dict) else {}
        g1.draw_rect_box(ctx, x, cy, total_w, row_h, fill=bg, stroke=border, lw=0.45)
        cx = x
        for c_idx, (cw, (_, align), val) in enumerate(zip(col_widths, headers, cells)):
            if c_idx > 0:
                g1.draw_line(ctx, cx, cy, cx, cy + row_h, "#cbd5e1", 0.4)
            tx = cx + cw * 0.5 if align == "center" else (cx + cw - pad_x if align == "right" else cx + pad_x)
            col_fg = color_cols.get(c_idx, "#0f172a" if c_idx in bold_cols else "#1e293b")
            g1.draw_text(ctx, str(val), tx, cy + row_h * 0.68, size_pt=font_pt,
                         bold=(c_idx in bold_cols), color=col_fg, align=align, max_w_pt=cw - 2 * pad_x)
            cx += cw
        cy += row_h
    # Khung viền ngoài đậm
    g1.draw_rect_box(ctx, x, y, total_w, header_h + len(rows) * row_h, fill=None, stroke="#334155", lw=0.8)
    return cy


def _draw_din_breaker(ctx, x, y, w, h, code, rating, lever_color="#2563eb", is_rcbo=False, label_sub=None):
    """Vẽ 1 mô-đun Aptomat (MCB/RCBO) trên thanh ray DIN với mã số, cần gạt & nút TEST vàng."""
    g1.draw_rect_box(ctx, x, y, w, h, fill="#ffffff", stroke="#334155", lw=0.75)
    # Thanh gá & nhãn mã số phía trên
    g1.draw_rect_box(ctx, x + 1.0, y + 1.2, w - 2.0, 9.0, fill="#f1f5f9", stroke="#cbd5e1", lw=0.45)
    g1.draw_text(ctx, code, x + w * 0.5, y + 7.4, size_pt=4.2, bold=True, color="#0f172a", align="center", max_w_pt=w - 2.5)
    # Khối cần gạt ON/OFF giữa thân
    ly = y + h * 0.40
    lh = 7.0
    g1.draw_rect_box(ctx, x + 2.6, ly, w - 5.2, lh, fill=lever_color, stroke="#1e293b", lw=0.5)
    # Nút TEST vàng nếu là RCBO
    if is_rcbo:
        g1.draw_rect_box(ctx, x + w - 7.5, y + 12.2, 5.2, 4.8, fill="#facc15", stroke="#a16207", lw=0.45)
        g1.draw_text(ctx, "T", x + w - 4.9, y + 15.8, size_pt=3.4, bold=True, color="#713f12", align="center")
    # Dòng định mức (vd 40A / 25A) dưới cần gạt
    g1.draw_text(ctx, rating, x + w * 0.5, y + h - 8.0, size_pt=3.9, bold=True, color="#334155", align="center", max_w_pt=w - 2.0)
    if label_sub:
        g1.draw_text(ctx, label_sub, x + w * 0.5, y + h - 2.5, size_pt=3.3, bold=False, color="#64748b", align="center", max_w_pt=w - 2.0)


def _draw_wifi_meter(ctx, x, y, w, h, code, sub, accent="#0284c7"):
    """Vẽ 1 Công tơ điện tử Wi-Fi 63A (màn LCD + đèn Wi-Fi + ăng-ten + dải màu lộ)."""
    g1.draw_rect_box(ctx, x, y, w, h, fill="#f8fafc", stroke="#1e293b", lw=0.8)
    # Ăng-ten Wi-Fi
    g1.draw_rect_box(ctx, x + w - 4.2, y - 6.5, 2.2, 6.5, fill="#334155", stroke="#0f172a", lw=0.4)
    # Mã số trên đỉnh
    g1.draw_text(ctx, code, x + w * 0.5, y + 7.5, size_pt=4.4, bold=True, color="#0f172a", align="center", max_w_pt=w - 2.5)
    # Màn hình LCD kWh
    g1.draw_rect_box(ctx, x + 3.0, y + 10.0, w - 6.0, 12.0, fill="#bae6fd", stroke="#0369a1", lw=0.55)
    g1.draw_text(ctx, "kWh Wi-Fi", x + w * 0.5, y + 17.5, size_pt=3.5, bold=True, color="#0c4a6e", align="center")
    # Đèn LED xung đỏ & Wi-Fi xanh
    g1.draw_circle(ctx, x + 6.5, y + 26.0, 1.5, fill="#ef4444", stroke=None)
    g1.draw_circle(ctx, x + w - 6.5, y + 26.0, 1.5, fill="#16a34a", stroke=None)
    # Nhãn màu phân lộ dưới đáy
    g1.draw_rect_box(ctx, x + 2.2, y + h - 10.5, w - 4.4, 8.2, fill=accent, stroke=None)
    g1.draw_text(ctx, sub, x + w * 0.5, y + h - 4.8, size_pt=3.6, bold=True, color="#ffffff", align="center", max_w_pt=w - 4.0)


# =============================================================================
# TỜ TĐ-01: CHI TIẾT TỦ ĐIỆN TỔNG ĐỨNG MSB-T1 (KHOANG C6–CB1), TÍNH TOÁN & SẠC XE
# =============================================================================
def build_sheet_td01_msb(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "TĐ-01",
        "CHI TIẾT TỦ ĐIỆN TỔNG MSB-T1 (KHOANG CỘT C6–CB1 · GỘP DB-T1) · TÍNH DÂY & SẠC XE ĐIỆN",
        "Tủ đứng 3 hàng DIN (460×740×115 mm · H=+1.460 · Cánh mở 105°) · Sau CT tổng EVN: CD Tổng M0, SPD, M-P1/P2, CT-T1, T1-00..06 & CH-01..06",
        1, 3,
    )

    # -------------------------------------------------------------------------
    # KHU VỰC A (TRÁI TRÊN): MẶT ĐỨNG CHI TIẾT TỦ ĐIỆN TỔNG ĐỨNG MSB-T1 (3 HÀNG DIN)
    # -------------------------------------------------------------------------
    ax, ay, aw, ah = 7.5 * MM, 21.0 * MM, 134.0 * MM, 90.0 * MM
    g1.draw_rect_box(ctx, ax, ay, aw, ah, fill="#f8fafc", stroke="#334155", lw=0.85)
    g1.draw_rect_box(ctx, ax, ay, aw, 6.2 * MM, fill="#fefce8", stroke="#ca8a04", lw=0.7)
    g1.draw_text(ctx, "A. MẶT ĐỨNG TỦ TỔNG ĐỨNG MSB-T1 (460×740×115 mm · KHOANG C6–CB1 · H=+1.460)",
                 ax + aw * 0.5, ay + 4.3 * MM, 4.9, True, "#854d0e", "center")

    # Vỏ tủ đứng MSB-T1 (2 cột C6 & CB1 hai bên minh họa hốc 540 mm)
    bx, by, bw, bh = ax + 26.0 * MM, ay + 12.2 * MM, 82.0 * MM, 69.5 * MM
    g1.draw_rect_box(ctx, bx - 10.5 * MM, by - 1.5, 6.5 * MM, bh + 3.0, fill="#fde68a", stroke="#b45309", lw=0.65)
    g1.draw_text(ctx, "C6", bx - 7.25 * MM, by + bh * 0.5, 4.0, True, "#92400e", "center")
    g1.draw_rect_box(ctx, bx + bw + 4.0 * MM, by - 1.5, 6.5 * MM, bh + 3.0, fill="#fde68a", stroke="#b45309", lw=0.65)
    g1.draw_text(ctx, "CB1", bx + bw + 7.25 * MM, by + bh * 0.5, 3.8, True, "#92400e", "center")

    g1.draw_rect_box(ctx, bx, by, bw, bh, fill="#e2e8f0", stroke="#0f172a", lw=1.2)
    g1.draw_rect_box(ctx, bx + 3.5, by + 3.5, bw - 7.0, bh - 7.0, fill="#ffffff", stroke="#475569", lw=0.7)

    # Cánh kính mở 2 bên ký hiệu nét đứt
    g1.draw_rect_box(ctx, bx - 19.0 * MM, by + 3.0, 7.6 * MM, bh - 6.0, fill="#e0f2fe", stroke="#0284c7", lw=0.65, dash=[3, 1.5], alpha=0.55)
    g1.draw_rect_box(ctx, bx + bw + 11.4 * MM, by + 3.0, 7.6 * MM, bh - 6.0, fill="#e0f2fe", stroke="#0284c7", lw=0.65, dash=[3, 1.5], alpha=0.55)
    g1.draw_text(ctx, "Cánh", bx - 15.2 * MM, by + bh * 0.46, 3.3, True, "#0369a1", "center")
    g1.draw_text(ctx, "105°", bx - 15.2 * MM, by + bh * 0.54, 3.3, True, "#0369a1", "center")
    g1.draw_text(ctx, "Cánh", bx + bw + 15.2 * MM, by + bh * 0.46, 3.3, True, "#0369a1", "center")
    g1.draw_text(ctx, "105°", bx + bw + 15.2 * MM, by + bh * 0.54, 3.3, True, "#0369a1", "center")

    # Kích thước vỏ tủ MSB-T1
    g1.draw_dim_h(ctx, bx, bx + bw, by - 4.0, "Rộng 460 mm (hốc 540)", "#0f172a", by, 4.0)
    g1.draw_dim_v(ctx, bx + bw + 21.8 * MM, by, by + bh, "Cao 740", "#0f172a", bx + bw, 4.0)

    # Mũi tên cáp vào từ CT-EVN (dừng đúng mép trên vỏ tủ để không cắt chữ Hàng 1 / M0)
    g1.draw_line(ctx, bx + 22.0, by - 9.5, bx + 22.0, by, "#dc2626", 1.5)
    g1.draw_text(ctx, "CT-EVN 2×16mm²", bx + 26.0, by - 7.5, 3.45, True, "#b91c1c", "left")

    # HÀNG 1: M0 (CD Tổng 80A), F-SPD (MCB 32A-2P), M1 (SPD 40kA), M-P1, M-P2 & Công tơ CT-T1 (y = by + 14)
    r1_y = by + 14.0
    g1.draw_text(ctx, "HÀNG 1: CD TỔNG · F-SPD · SPD · 2 ÁT T2 & CT-T1", bx + 7.5, by + 11.2, 3.3, True, "#475569", "left")
    g1.draw_rect_box(ctx, bx + 6.0, r1_y + 13.5, bw - 12.0, 4.8, fill="#cbd5e1", stroke="#64748b", lw=0.45)
    _draw_din_breaker(ctx, bx + 7.5, r1_y, 28.0, 39.0, "M0", "CD 80A", "#dc2626", False, "Tổng 2P")
    _draw_din_breaker(ctx, bx + 37.5, r1_y, 23.0, 39.0, "F-SPD", "32A-2P", "#b91c1c", False, "Bảo vệ")
    _draw_din_breaker(ctx, bx + 62.5, r1_y, 24.0, 39.0, "M1", "SPD 40k", "#ea580c", False, "Type 2")
    _draw_din_breaker(ctx, bx + 88.5, r1_y, 24.5, 39.0, "M-P1", "40A-2P", "#16a34a", False, "Trục P1")
    _draw_din_breaker(ctx, bx + 115.0, r1_y, 24.5, 39.0, "M-P2", "40A-2P", "#7c3aed", False, "Trục P2")
    _draw_wifi_meter(ctx, bx + 143.0, r1_y - 1.0, 46.0, 40.0, "CT-T1", "TẦNG 1", "#ea580c")

    # Thanh cái đồng chia L-N giữa Hàng 1 & Hàng 2
    g1.draw_rect_box(ctx, bx + 8.0, by + 56.5, bw - 16.0, 4.0, fill="#f59e0b", stroke="#b45309", lw=0.55)
    g1.draw_text(ctx, "THANH CÁI ĐỒNG CHIA L–N (100A)", bx + bw * 0.5, by + 59.6, 3.1, True, "#ffffff", "center")

    # HÀNG 2: 07 Aptomat Khu Tầng 1 & Bếp (đã gộp từ DB-T1 cũ vào MSB-T1)
    r2_y = by + 72.0
    g1.draw_text(ctx, "HÀNG 2: 07 ÁT TẦNG 1 & BẾP (GỘP DB-T1 · SAU CT-T1)", bx + 7.5, by + 68.8, 3.45, True, "#6b21a8", "left")
    g1.draw_rect_box(ctx, bx + 6.0, r2_y + 13.5, bw - 12.0, 4.8, fill="#cbd5e1", stroke="#64748b", lw=0.45)
    t1_specs = [
        ("T1-00", "MCB 63A", "#dc2626", False, "Tổng T1"),
        ("T1-01", "MCB 40A", "#7c3aed", False, "Bếp #1"),
        ("T1-02", "RCBO 40", "#ef4444", True, "Bếp #2"),
        ("T1-03", "RCBO 20", "#b91c1c", True, "BNL WC1"),
        ("T1-04", "MCB 20A", "#0284c7", False, "ĐH PK"),
        ("T1-05", "RCBO 20", "#ea580c", True, "Ổ cắm"),
        ("T1-06", "MCB 10A", "#ca8a04", False, "Đèn T1"),
    ]
    for idx, (cc, cr, cl, irc, csub) in enumerate(t1_specs):
        _draw_din_breaker(ctx, bx + 7.0 + idx * 31.2, r2_y, 29.5, 39.0, cc, cr, cl, irc, csub)

    # HÀNG 3: 06 Aptomat nhánh Điện Chung (sau CD Tổng M0)
    r3_y = by + 123.0
    g1.draw_text(ctx, "HÀNG 3: 06 ÁT ĐIỆN DÙNG CHUNG (SAU CD TỔNG M0)", bx + 7.5, by + 119.8, 3.45, True, "#0369a1", "left")
    g1.draw_rect_box(ctx, bx + 6.0, r3_y + 13.5, bw - 12.0, 4.8, fill="#cbd5e1", stroke="#64748b", lw=0.45)
    ch_specs = [
        ("CH-01", "RCBO 25", "#0d9488", True, "Sạc xe"),
        ("CH-02", "RCBO 20", "#0284c7", True, "MG+BC"),
        ("CH-03", "RCBO 20", "#dc2626", True, "2 Bơm"),
        ("CH-04", "MCB 16A", "#2563eb", False, "C.Cuốn"),
        ("CH-05", "RCBO 10", "#ca8a04", True, "CS+MT"),
        ("CH-06", "MCB 10A", "#7c3aed", False, "Cam+WF"),
    ]
    for idx, (cc, cr, cl, irc, csub) in enumerate(ch_specs):
        _draw_din_breaker(ctx, bx + 7.0 + idx * 36.2, r3_y, 34.0, 39.0, cc, cr, cl, irc, csub)

    # Thanh đồng Trung tính N & Tiếp địa PE dưới đáy tủ
    tb_y = by + 168.0
    g1.draw_rect_box(ctx, bx + 8.0, tb_y, 102.0, 12.0, fill="#dbeafe", stroke="#1d4ed8", lw=0.65)
    g1.draw_text(ctx, "THANH TRUNG TÍNH (N)", bx + 59.0, tb_y + 8.0, 3.5, True, "#1e40af", "center")
    g1.draw_rect_box(ctx, bx + 116.0, tb_y, 108.0, 12.0, fill="#dcfce7", stroke="#15803d", lw=0.65)
    g1.draw_text(ctx, "THANH TIẾP ĐỊA (PE 1×16)", bx + 170.0, tb_y + 8.0, 3.5, True, "#166534", "center")

    g1.draw_text(ctx, "PE 1×16 (0,85m) → HKT-TĐ2 (+0,30m) & Bãi #2 Tam giác PK (Rđ2≤4Ω) · Cách ly Bãi #1",
                 ax + aw * 0.5, ay + ah - 2.6 * MM, 3.75, True, "#065f46", "center", max_w_pt=aw - 8.0)

    # -------------------------------------------------------------------------
    # KHU VỰC B (PHẢI TRÊN): TÍNH TOÁN CÔNG SUẤT & TIẾT DIỆN DÂY DẪN (TCVN 9206)
    # -------------------------------------------------------------------------
    cx_b, cy_b, cw_b, ch_b = 143.5 * MM, 21.0 * MM, 146.0 * MM, 90.0 * MM
    g1.draw_rect_box(ctx, cx_b, cy_b, cw_b, ch_b, fill="#ffffff", stroke="#0f766e", lw=0.85)
    g1.draw_rect_box(ctx, cx_b, cy_b, cw_b, 6.2 * MM, fill="#ecfdf5", stroke="#0f766e", lw=0.7)
    g1.draw_text(ctx, "B. TÍNH TOÁN KỸ CÔNG SUẤT, DÒNG TẢI, CHỌN DÂY & SỤT ÁP (TCVN 9206:2012)",
                 cx_b + cw_b * 0.5, cy_b + 4.3 * MM, 5.0, True, "#065f46", "center")

    calc_headers = [
        ("Tuyến / Mạch cấp", "left"),
        ("Pđặt / Ptt", "center"),
        ("Itt / Itk(1,25×)", "center"),
        ("Dây chọn (Icp)", "center"),
        ("Sụt áp ΔU%", "center"),
        ("Aptomat chọn", "left"),
    ]
    calc_widths = [43.0 * MM, 20.0 * MM, 24.0 * MM, 24.0 * MM, 15.0 * MM, 20.0 * MM]
    calc_rows = [
        {"cells": ["1. Trục tổng EVN → MSB-T1", "42,2 / 15,5 kW", "74,2 A (K=0,37)", "2×16,0 mm² (95A)", "0,40% (L=5m)", "CD/MCCB 80A*"], "bg": "#fef2f2", "bold_cols": {0, 3, 5}, "color_cols": {0: "#991b1b", 3: "#b91c1c"}},
        {"cells": ["2. Sạc xe điện (CH-01) ★", "3,6 / 3,6 kW", "17,2 / 21,5 A", "2×4,0+PE2,5 (32A)", "0,56% (L=7,8m)", "RCBO 25A Type A"], "bg": "#ecfeff", "bold_cols": {0, 2, 3, 5}, "color_cols": {0: "#0f766e", 5: "#0f766e"}},
        {"cells": ["3. Điện chung (sau CD M0)", "7,2 / 5,4 kW", "25,8 A", "Busbar 63A", "—", "EVN − ΣCT phòng"], "bg": "#ffffff"},
        {"cells": ["4. Khu T1 + Bếp (CT-T1→H2)", "20,5 / 12,0 kW", "57,4 A (K=0,58)", "Busbar 63A", "—", "MCB 63A-2P"], "bg": "#fff7ed", "bold_cols": {0, 3, 5}},
        {"cells": ["  • Lộ Bếp #1 (T1-01)", "7,4 / 6,6 kW", "31,6 A", "2×6,0+PE4 (44A)", "0,77% (L=7,5m)", "MCB 40A-2P"], "bg": "#ffffff"},
        {"cells": ["  • Lộ Bếp #2 (T1-02 · 5 ổ 20A)", "8,0 / 6,8 kW", "32,5 A", "2×6,0+PE4 (44A)", "0,84% (L=8,0m)", "RCBO 40A 30mA"], "bg": "#f8fafc"},
        {"cells": ["5. Trục Phòng 1 (M-P1→DB-P1)", "6,6 / 4,9 kW", "23,5 A (K=0,75)", "2×6,0+PE4 (44A)", "0,43% (L=6,5m)", "MCB 40A-2P"], "bg": "#f0fdf4", "bold_cols": {0, 3}},
        {"cells": ["6. Trục Phòng 2 (M-P2→DB-P2)", "6,6 / 4,9 kW", "23,5 A (K=0,75)", "2×6,0+PE4 (44A)", "0,36% (L=5,4m)", "MCB 40A-2P"], "bg": "#faf5ff", "bold_cols": {0, 3}},
        {"cells": ["7. Bình NL 20L / Ổ cắm phòng", "2,5 / 3,0 kW", "11,4 / 14,4 A", "2×2,5+PE2,5 (24A)", "< 1,8%", "RCBO 20A 30mA"], "bg": "#ffffff"},
        {"cells": ["8. Chiếu sáng & Quạt hút WC", "0,16–0,36 kW", "0,8–1,8 A", "2×1,5 mm² (16A)", "< 0,6%", "MCB 10A-1P"], "bg": "#f8fafc"},
    ]
    _draw_table(ctx, cx_b + 1.5 * MM, cy_b + 7.5 * MM,
                [w - 0.5 * MM for w in calc_widths], calc_headers, calc_rows,
                header_bg="#065f46", row_h=14.6, header_h=14.0, font_pt=4.1, pad_x=2.0)

    # Khối công thức minh họa mạch sạc xe điện dưới bảng tính toán
    g1.draw_rect_box(ctx, cx_b + 1.5 * MM, cy_b + 66.2 * MM, cw_b - 3.0 * MM, 22.0 * MM, fill="#f0fdfa", stroke="#0d9488", lw=0.65)
    notes_calc = [
        "★ KIỂM TRA CHI TIẾT MẠCH SẠC XE MÁY ĐIỆN & ĐỐI SOÁT CÔNG TƠ MỚI:",
        "• Sạc đồng thời 2–3 xe máy điện: Ptt = 3.600 W ⇒ Itt = 17,2 A × 1,25 = 21,5 A ⇒ RCBO 25A-2P (30mA Type A lọc xung DC).",
        "• Cáp Cadivi 2×4,0+PE 2,5 mm² từ MSB-T1 (L≈7,8m): ΔU = (2×0,0185×7,8×17,2)/4,0 = 1,24 V = 0,56% ≪ 3% (Rất an toàn!).",
        "• Đối soát điện chung không cần CT riêng: Điện chung = CT-EVN (tổng) − (CT-T1 + CT-P1 + CT-P2).",
        "• *Ghi chú cáp tổng EVN: Dù công tơ EVN giới hạn 63A vẫn đi dây trục 2×16mm² (giảm nóng & sụt áp khi nấu tiệc).",
    ]
    for i, ln in enumerate(notes_calc):
        g1.draw_text(ctx, ln, cx_b + 3.0 * MM, cy_b + (70.0 + i * 4.2) * MM, 3.85,
                     bold=(i == 0), color="#0f766e" if i == 0 else "#1e293b", align="left", max_w_pt=cw_b - 6.0 * MM)

    # -------------------------------------------------------------------------
    # KHU VỰC C (PHẦN DƯỚI): BẢNG TRA CỨU CÁC THIẾT BỊ TRONG TỦ TỔNG MSB-T1
    # -------------------------------------------------------------------------
    g1.draw_text(ctx, "C. BẢNG TRA CỨU CHI TIẾT TỪNG THIẾT BỊ TRONG TỦ ĐIỆN TỔNG ĐỨNG MSB-T1 (HÀNG 1, HÀNG 2 T1/BẾP & HÀNG 3 ĐIỆN CHUNG)",
                 7.5 * MM, 115.6 * MM, 5.1, True, "#0f172a", "left")

    msb_headers = [
        ("Mã hiệu", "center"),
        ("Tên thiết bị & Thông số định mức", "left"),
        ("Vị trí trong tủ", "center"),
        ("Cấp nguồn cho Khu vực / Thiết bị cụ thể", "left"),
        ("Ptt / Itt", "center"),
        ("Dây dẫn & Ghi chú an toàn", "left"),
    ]
    msb_widths = [18.0 * MM, 56.0 * MM, 26.0 * MM, 100.0 * MM, 24.0 * MM, 58.0 * MM]
    msb_rows = [
        {"cells": ["M0", "Cầu dao tổng / MCCB 2P 80A (hoặc 63A EVN)", "Hàng 1 · Cột 1", "Đóng cắt tổng sau Công tơ nhà cung cấp CT-EVN (đặt tại MSB-T1)", "15,5kW / 74A", "Cáp EVN 2×16,0mm² · Busbar 100A"], "bg": "#fef2f2", "color_cols": {0: "#b91c1c"}},
        {"cells": ["F-SPD+M1", "MCB 32A-2P (10kA) + SPD Type 2 (1P+N, 40kA, Up≤1,3kV)", "Hàng 1 · Cột 2–3", "Chống sét lan truyền toàn nhà (cô lập nhánh SPD, không sập M0)", "40 kA (8/20µs)", "Dây a+b≤0,5m · PE 1×16 (0,85m)→HKT-TĐ2 (Rđ2≤4Ω)"], "bg": "#fff7ed", "bold_cols": {0, 1}, "color_cols": {0: "#c2410c"}},
        {"cells": ["M-P1", "MCB 40A-2P (Cấp trục Phòng 1 T2)", "Hàng 1 · Cột 3", "Cấp thẳng lên Tủ & Công tơ riêng Phòng 1 T2 (DB-P1 + CT-P1)", "4,9kW / 23,5A", "Cáp trục 2×6,0 + PE 4,0mm² (ΔU=0,43%)"], "bg": "#f0fdf4", "color_cols": {0: "#15803d"}},
        {"cells": ["M-P2", "MCB 40A-2P (Cấp trục Phòng 2 T2)", "Hàng 1 · Cột 4", "Cấp thẳng lên Tủ & Công tơ riêng Phòng 2 T2 (DB-P2 + CT-P2)", "4,9kW / 23,5A", "Cáp trục 2×6,0 + PE 4,0mm² (ΔU=0,36%)"], "bg": "#faf5ff", "color_cols": {0: "#7c3aed"}},
        {"cells": ["CT-T1", "Công tơ Wi-Fi 1P-63A (Riêng Tầng 1 & Bếp)", "Hàng 1 · Cột 5", "Đo điện Tầng 1 & Khu Bếp -> Cấp thẳng xuống Hàng 2 (T1-00..T1-06)", "12,0kW / 57,4A", "Đặt chung MSB-T1 (bỏ tủ phụ DB-T1)"], "bg": "#fff7ed", "color_cols": {0: "#c2410c"}},
        {"cells": ["T1-00..06", "07 Aptomat Tầng 1 & Bếp (gộp trọn từ DB-T1 cũ)", "Hàng 2 · Cột 1–7", "Tổng 63A · Bếp #1 (40A) · Bếp #2 (RCBO 40A) · BNL · ĐH PK · Ổ cắm · CS T1", "12,0kW / 57A", "Chi tiết từng lộ xem bảng tờ TĐ-02"], "bg": "#f3e8ff", "bold_cols": {0, 1}, "color_cols": {0: "#6b21a8"}},
        {"cells": ["CH-01 ★", "RCBO 25A-2P chống giật 30mA (Type A lọc dòng DC)", "Hàng 3 · Át #1", "Cụm SẠC XE MÁY ĐIỆN gầm cao cầu thang Vế 2: OC-XE-01 & OC-XE-02", "3,6kW / 17,2A", "Cadivi 2×4,0+PE 2,5mm² (ΔU=0,56% · Ø20)"], "bg": "#ccfbf1", "bold_cols": {0, 1, 5}, "color_cols": {0: "#0f766e", 5: "#0f766e"}},
        {"cells": ["CH-02", "RCBO 20A-2P chống giật 30mA", "Hàng 3 · Át #2", "Máy giặt Sảnh chung T2 (OC-CH-01) & Ổ cắm Ban công chung IP66 (OC-CH-02)", "2,2kW / 10,5A", "2×2,5 + PE 2,5mm² · Tách khỏi phòng thuê"], "bg": "#ffffff", "color_cols": {0: "#0284c7"}},
        {"cells": ["CH-03", "RCBO 20A-2P chống giật 30mA", "Hàng 3 · Át #3", "Máy bơm đẩy bể ngầm 370W (Vế 1), Bơm tăng áp 200W (dưới Téc) & Phao ST-70AB", "0,6kW / 3,2A", "2×2,5 + PE 2,5mm² · Chống rò điện ẩm ướt"], "bg": "#f8fafc", "color_cols": {0: "#dc2626"}},
        {"cells": ["CH-04", "MCB 16A-2P", "Hàng 3 · Át #4", "Mô-tơ Cửa cuốn tự động 400kg, Bộ lưu điện UPS & Nút bấm CT-CC", "0,5kW / 2,6A", "2×2,5mm² (Luồn riêng ống Ø20)"], "bg": "#ffffff", "color_cols": {0: "#1d4ed8"}},
        {"cells": ["CH-05", "RCBO 10A-1P+N (30mA)", "Hàng 3 · Át #5", "Chiếu sáng chung, Viền LED BC & Mặt tiền T1 (Đ-CH-01..09) & 3 ĐHN Wi-Fi", "0,36kW / 1,7A", "2×1,5mm² + 2 Nguồn 24VDC IP67"], "bg": "#fefce8", "color_cols": {0: "#a16207"}},
        {"cells": ["CH-06", "MCB 10A-1P", "Hàng 3 · Át #6", "Tủ Đầu ghi Camera NVR PoE (6 Cam) & Router Wi-Fi (giữ tại góc Trục B–4)", "0,15kW / 0,8A", "2×1,5+PE 1,5mm² (nối đất vỏ NVR) + UPS"], "bg": "#f5f3ff", "color_cols": {0: "#6d28d9"}},
    ]
    _draw_table(ctx, 7.5 * MM, 117.2 * MM, msb_widths, msb_headers, msb_rows,
                header_bg="#0f172a", row_h=16.5, header_h=14.0, font_pt=4.25, pad_x=2.4)

    g1.draw_text(ctx, "★ Lưu ý: 03 Công tơ Wi-Fi (CT-T1 tại MSB-T1, CT-P1 tại DB-P1, CT-P2 tại DB-P2) kết nối Router Wi-Fi (góc B–4, nguồn CH-06 + UPS) để chốt kWh từ xa. Bấm TEST RCBO định kỳ 3 tháng/lần.",
                 7.5 * MM, 200.5 * MM, 4.35, True, "#475569", "left", max_w_pt=282.0 * MM)


# =============================================================================
# TỜ TĐ-02: CHI TIẾT 02 TỦ PHÒNG T2 (DB-P1/P2 TÍCH HỢP CÔNG TƠ) & 17 APTOMAT
# =============================================================================
def build_sheet_td02_subpanels(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "TĐ-02",
        "CHI TIẾT 02 TỦ ĐIỆN PHÒNG T2 TÍCH HỢP CÔNG TƠ (DB-P1, DB-P2) & BẢNG 17 APTOMAT",
        "Công tơ riêng đặt tại từng phòng (CT-P1 trong DB-P1 · CT-P2 trong DB-P2) · Toàn bộ 07 Át T1 & Bếp (T1-00..06) đã gộp chung vào Tủ tổng MSB-T1",
        2, 3,
    )

    def draw_room_panel_elevation(x, y, w, h, title, subtitle, hdr_bg, bd_col, feed_lbl, meter_code, meter_sub, meter_col, main_spec, branch_specs, bar_n_lbl, bar_pe_lbl):
        g1.draw_rect_box(ctx, x, y, w, h, fill="#f8fafc", stroke=bd_col, lw=1.0)
        g1.draw_rect_box(ctx, x, y, w, 6.2 * MM, fill=hdr_bg, stroke=bd_col, lw=0.7)
        g1.draw_text(ctx, title, x + w * 0.5, y + 4.3 * MM, 4.85, True, "#ffffff", "center")
        g1.draw_text(ctx, subtitle, x + w * 0.5, y + 9.8 * MM, 3.8, True, "#334155", "center", max_w_pt=w - 4.0)

        ix, iy, iw, ih = x + 4.0 * MM, y + 12.6 * MM, w - 8.0 * MM, h - 17.0 * MM
        g1.draw_rect_box(ctx, ix, iy, iw, ih, fill="#ffffff", stroke="#1e293b", lw=0.9)
        g1.draw_text(ctx, feed_lbl, ix + 3.0, iy + 6.8, 3.7, True, bd_col, "left", max_w_pt=iw - 6.0)

        # Hàng 1: Công tơ Wi-Fi riêng bên trái + Át tổng 40A bên phải (chừa khoảng hở trên đầu ăng-ten Wi-Fi)
        r1_y = iy + 17.5
        _draw_wifi_meter(ctx, ix + iw * 0.16, r1_y, 44.0, 38.0, meter_code, meter_sub, meter_col)
        _draw_din_breaker(ctx, ix + iw * 0.58, r1_y + 1.0, 36.0, 36.0, main_spec[0], main_spec[1], main_spec[2], False, main_spec[3])

        # Hàng 2: 04 Át nhánh trên thanh DIN
        r2_y = iy + 64.0
        g1.draw_rect_box(ctx, ix + 4.0, r2_y + 11.0, iw - 8.0, 4.5, fill="#cbd5e1", stroke="#64748b", lw=0.45)
        n = len(branch_specs)
        slot_w = min(34.0, (iw - 14.0 - (n - 1) * 3.0) / n)
        total_sw = n * slot_w + (n - 1) * 3.0
        sx0 = ix + (iw - total_sw) * 0.5
        for idx, (sc, sr, scl, sirc, ssub) in enumerate(branch_specs):
            _draw_din_breaker(ctx, sx0 + idx * (slot_w + 3.0), r2_y, slot_w, 37.0, sc, sr, scl, sirc, ssub)

        # Thanh N & PE dưới đáy tủ
        by_b = iy + ih - 13.0
        half_w = (iw - 14.0) * 0.5
        g1.draw_rect_box(ctx, ix + 5.0, by_b, half_w, 10.0, fill="#dbeafe", stroke="#1d4ed8", lw=0.6)
        g1.draw_text(ctx, bar_n_lbl, ix + 5.0 + half_w * 0.5, by_b + 6.9, 3.55, True, "#1e40af", "center")
        g1.draw_rect_box(ctx, ix + 9.0 + half_w, by_b, half_w, 10.0, fill="#dcfce7", stroke="#15803d", lw=0.6)
        g1.draw_text(ctx, bar_pe_lbl, ix + 9.0 + half_w * 1.5, by_b + 6.9, 3.55, True, "#166534", "center")

    # Tủ phòng DB-P1 (Trái: rộng 96mm)
    draw_room_panel_elevation(
        7.5 * MM, 21.0 * MM, 96.0 * MM, 64.0 * MM,
        "1. TỦ PHÒNG DB-P1 (+CT-P1 · 280×380 mm)",
        "Cạnh cửa Phòng 1 (x=4,11 · z=3,54 · H=+1.420)",
        "#15803d", "#166534",
        "Nguồn từ M-P1 (MSB-T1): 2×6,0 + PE 4,0 mm²",
        "CT-P1", "PHÒNG 1", "#16a34a",
        ("P1-00", "MCB 40A", "#dc2626", "Tổng P1"),
        [
            ("P1-01", "RCBO 20", "#b91c1c", True, "BNL P1"),
            ("P1-02", "MCB 20A", "#0284c7", False, "ĐH P1"),
            ("P1-03", "RCBO 20", "#ea580c", True, "Ổ P1+BC"),
            ("P1-04", "MCB 10A", "#ca8a04", False, "Đèn P1"),
        ],
        "Thanh N (Xanh)", "Thanh PE 4mm²"
    )

    # Tủ phòng DB-P2 (Giữa: rộng 96mm)
    draw_room_panel_elevation(
        106.5 * MM, 21.0 * MM, 96.0 * MM, 64.0 * MM,
        "2. TỦ PHÒNG DB-P2 (+CT-P2 · 200×380 mm)",
        "Đố trước WC P2 (x=6,42 · z=2,10 · H=+1.480)",
        "#0f766e", "#115e59",
        "Nguồn từ M-P2 (MSB-T1): 2×6,0 + PE 4,0 mm²",
        "CT-P2", "PHÒNG 2", "#7c3aed",
        ("P2-00", "MCB 40A", "#dc2626", "Tổng P2"),
        [
            ("P2-01", "RCBO 20", "#b91c1c", True, "BNL P2"),
            ("P2-02", "MCB 20A", "#0284c7", False, "ĐH P2"),
            ("P2-03", "RCBO 20", "#ea580c", True, "Ổ P2+BC"),
            ("P2-04", "MCB 10A", "#ca8a04", False, "Đèn P2"),
        ],
        "Thanh N (Xanh)", "Thanh PE 4mm²"
    )

    # Khung bên phải (rộng 84mm): Nguyên lý gộp tủ T1 & Công thức đối soát công tơ
    ix_r, iy_r, iw_r, ih_r = 205.5 * MM, 21.0 * MM, 84.0 * MM, 64.0 * MM
    g1.draw_rect_box(ctx, ix_r, iy_r, iw_r, ih_r, fill="#fffbeb", stroke="#ca8a04", lw=1.0)
    g1.draw_rect_box(ctx, ix_r, iy_r, iw_r, 6.2 * MM, fill="#a16207", stroke="#ca8a04", lw=0.7)
    g1.draw_text(ctx, "3. NGUYÊN LÝ ĐỐI SOÁT & TỦ T1", ix_r + iw_r * 0.5, iy_r + 4.3 * MM, 4.8, True, "#ffffff", "center")
    summary_notes = [
        "• ĐÃ BỎ TỦ PHỤ DB-T1 Ở BÀN ĂN:",
        "  Toàn bộ 07 Aptomat T1 & Bếp (T1-00..06)",
        "  và Công tơ CT-T1 đặt chung trong Tủ tổng",
        "  MSB-T1 (khoang C6–CB1 · xem tờ TĐ-01).",
        "• CÔNG TƠ RIÊNG TẠI TỪNG PHÒNG:",
        "  - Tầng 1 & Bếp: CT-T1 (trong MSB-T1).",
        "  - Phòng 1 T2: CT-P1 (trong tủ DB-P1).",
        "  - Phòng 2 T2: CT-P2 (trong tủ DB-P2).",
        "• CÔNG THỨC TÍNH ĐIỆN DÙNG CHUNG:",
        "  Chung = CT-EVN − (CT-T1 + CT-P1 + CT-P2)",
        "• Góc Trục B–4 giữ NVR Camera + Router.",
    ]
    for i_n, line in enumerate(summary_notes):
        g1.draw_text(ctx, line, ix_r + 3.2 * MM, iy_r + (12.2 + i_n * 4.7) * MM, 3.9,
                     bold=(line.startswith("•")), color="#92400e" if line.startswith("•") else "#1e293b",
                     align="left", max_w_pt=iw_r - 6.4 * MM)

    # -------------------------------------------------------------------------
    # PHẦN DƯỚI: BẢNG TRA CỨU 17 APTOMAT (HÀNG 2 MSB-T1, DB-P1 & DB-P2)
    # -------------------------------------------------------------------------
    g1.draw_text(ctx, "BẢNG TRA CỨU CHI TIẾT 17 APTOMAT: TẦNG 1 & BẾP (TRONG MSB-T1) · PHÒNG 1 (DB-P1) · PHÒNG 2 (DB-P2)",
                 7.5 * MM, 89.2 * MM, 5.05, True, "#0f172a", "left")

    sub_headers = [
        ("Tủ", "center"),
        ("Mã Át", "center"),
        ("Loại & Dòng", "center"),
        ("Khu vực & Danh sách Mã Thiết bị / Ổ cắm / Công tắc / Đèn phụ trách", "left"),
        ("Ptt / Itt", "center"),
        ("Dây dẫn & Ống gen", "left"),
    ]
    sub_widths = [18.0 * MM, 18.0 * MM, 32.0 * MM, 144.0 * MM, 22.0 * MM, 48.0 * MM]
    sub_rows = [
        {"cells": ["MSB-T1", "T1-00", "MCB 63A-2P", "Cắt tổng Tầng 1 & Khu Bếp (Đặt chung Hàng 2 MSB-T1 · Sau CT-T1)", "12,0kW / 57A", "Busbar 63A nội tủ MSB-T1"], "bg": "#f3e8ff", "color_cols": {0: "#6b21a8", 1: "#b91c1c"}},
        {"cells": ["MSB-T1", "T1-01", "MCB 40A-2P", "Lộ Bếp #1 (Dây Tím): Bếp từ đôi (AT-B1), Lò nướng/VS (AT-B2, OC-B02), Tủ lạnh SBS (OC-B01), Hút mùi (OC-B03)", "6,6kW / 31,6A", "2×6,0 + PE 4,0mm² (ΔU=0,77%)"], "bg": "#ffffff", "color_cols": {1: "#7c3aed"}},
        {"cells": ["MSB-T1", "T1-02", "RCBO 40A 30mA", "Lộ Bếp #2 (Dây Đỏ): 05 Ổ đôi 20A Bếp từ phụ (OC-B04, B05, B06, B07, B08) + Máy lọc nước RO (OC-B09)", "6,8kW / 32,5A", "2×6,0 + PE 4,0mm² (ΔU=0,84%)"], "bg": "#fff5f5", "color_cols": {1: "#dc2626"}},
        {"cells": ["MSB-T1", "T1-03", "RCBO 20A 30mA", "Bình nóng lạnh WC Tầng 1 -> qua AT-NL-T1 (20A ngoài cửa WC1) -> Ổ chống nước OC-NL-T1 (IP44)", "2,5kW / 11,4A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#ffffff", "color_cols": {1: "#b91c1c"}},
        {"cells": ["MSB-T1", "T1-04", "MCB 20A-2P", "Điều hòa Phòng khách T1 18.000 BTU -> đầu chờ AT-ĐH-T1 tường Trục B (x=8,45; z=0,12; H=+2.580 · GL x=9,05 · CN mặt 8m x=7,13)", "1,8kW / 9,1A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#f0f9ff", "color_cols": {1: "#0369a1"}},
        {"cells": ["MSB-T1", "T1-05", "RCBO 20A 30mA", "Ổ cắm sinh hoạt Tầng 1: Bàn ăn (OC-T1-01), Sofa (OC-T1-02), Dưới MSB-T1 (OC-T1-03), TV treo tường (T1-04), Để xe (T1-05)", "2,5kW / 12,0A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#ffffff", "color_cols": {1: "#c2410c"}},
        {"cells": ["MSB-T1", "T1-06", "MCB 10A-1P", "Chiếu sáng T1 (9 Đèn Đ-T1-01..09 qua CT-T1-01, CT-T1-02, CT-T1-03) & Quạt hút mùi WC1 (QH-WC1)", "0,36kW / 1,8A", "2×1,5mm² (Tách đèn & ổ cắm)"], "bg": "#fefce8", "color_cols": {1: "#a16207"}},
        {"cells": ["DB-P1", "P1-00", "MCB 40A-2P", "Cắt tổng Phòng 1 Tầng 2 (Đặt trong DB-P1 sau Công tơ CT-P1 · Nguồn từ M-P1 MSB-T1)", "4,9kW / 23,5A", "2×6,0 + PE 4,0mm² (Ø20)"], "bg": "#dcfce7", "color_cols": {0: "#166534", 1: "#b91c1c"}},
        {"cells": ["DB-P1", "P1-01", "RCBO 20A 30mA", "Bình nóng lạnh WC Phòng 1 -> qua AT-NL-P1 (20A ngoài cửa WC P1) -> Ổ chống nước OC-NL-P1 (IP44)", "2,5kW / 11,4A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#ffffff", "color_cols": {1: "#b91c1c"}},
        {"cells": ["DB-P1", "P1-02", "MCB 20A-2P", "Điều hòa Phòng 1 9.000 BTU -> Kéo thẳng đến đầu chờ AT-ĐH-P1 (Cục nóng treo cao trên CS2-P1 x=3,38m · Thông thủy BC +2,32m)", "0,9kW / 4,5A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#f0f9ff", "color_cols": {1: "#0369a1"}},
        {"cells": ["DB-P1", "P1-03", "RCBO 20A 30mA", "Ổ cắm Phòng 1 & Ban công: Đầu giường (OC-P1-01, P1-02), Bàn họp (P1-03), TL (P1-04), Bếp (P1-05), Bàn LV (P1-06) & OC-BC-01 IP66", "3,0kW / 14,4A", "2×2,5 + PE 2,5mm² (Chống giật)"], "bg": "#ffffff", "color_cols": {1: "#c2410c"}},
        {"cells": ["DB-P1", "P1-04", "MCB 10A-1P", "Chiếu sáng Phòng 1 (Đ-P1-01..03 qua CT-P1-01) + WC P1 (Đ-P1-04, QH-P1 qua CT-P1-02) + Đèn Ban công P1 (Đ-P1-05 qua CT-P1-03)", "0,18kW / 0,9A", "2×1,5mm²"], "bg": "#fefce8", "color_cols": {1: "#a16207"}},
        {"cells": ["DB-P2", "P2-00", "MCB 40A-2P", "Cắt tổng Phòng 2 Tầng 2 (Đặt trong DB-P2 sau Công tơ CT-P2 · Nguồn từ M-P2 MSB-T1)", "4,9kW / 23,5A", "2×6,0 + PE 4,0mm² (Ø20)"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e", 1: "#b91c1c"}},
        {"cells": ["DB-P2", "P2-01", "RCBO 20A 30mA", "Bình nóng lạnh WC Phòng 2 -> qua AT-NL-P2 (20A ngoài cửa WC P2) -> Ổ chống nước OC-NL-P2 (IP44)", "2,5kW / 11,4A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#ffffff", "color_cols": {1: "#b91c1c"}},
        {"cells": ["DB-P2", "P2-02", "MCB 20A-2P", "Điều hòa Phòng 2 9.000 BTU -> Kéo thẳng đến đầu chờ AT-ĐH-P2 (Cục nóng tường đặc mặt vát x=11,75m)", "0,9kW / 4,5A", "2×2,5 + PE 2,5mm² (Ø20)"], "bg": "#f0f9ff", "color_cols": {1: "#0369a1"}},
        {"cells": ["DB-P2", "P2-03", "RCBO 20A 30mA", "Ổ cắm Phòng 2 & Ban công: Vách WC (OC-P2-01), Khe tủ (P2-02), Mũi vát (P2-03), Bàn LV (P2-04), Bếp (P2-05), TL (P2-06) & OC-BC-03 IP66", "3,0kW / 14,4A", "2×2,5 + PE 2,5mm² (Chống giật)"], "bg": "#ffffff", "color_cols": {1: "#c2410c"}},
        {"cells": ["DB-P2", "P2-04", "MCB 10A-1P", "Chiếu sáng Phòng 2 (Đ-P2-01..03 qua CT-P2-01) + WC P2 (Đ-P2-04, QH-P2 qua CT-P2-02) + 2 Đèn Ban công P2 (Đ-P2-05/06 qua CT-P2-03)", "0,19kW / 0,9A", "2×1,5mm²"], "bg": "#fefce8", "color_cols": {1: "#a16207"}},
    ]
    _draw_table(ctx, 7.5 * MM, 90.8 * MM, sub_widths, sub_headers, sub_rows,
                header_bg="#1e293b", row_h=16.5, header_h=13.5, font_pt=4.15, pad_x=2.2)

    g1.draw_text(ctx, "★ Quy tắc an toàn bắt buộc: Toàn bộ các lộ Ổ cắm (T1-02, T1-05, P1-03, P2-03, CH-01, CH-02) và Bình nóng lạnh (T1-03, P1-01, P2-01) đều dùng RCBO chống giật 30mA kèm dây tiếp địa PE Xanh-Vàng.",
                 7.5 * MM, 200.5 * MM, 4.35, True, "#b91c1c", "left", max_w_pt=282.0 * MM)


# =============================================================================
# TỜ TĐ-03: BẢNG ĐÁNH SỐ TOÀN BỘ CÔNG TẮC, 29 ĐÈN & 36 VỊ TRÍ Ổ CẮM / ĐẦU CHỜ
# =============================================================================
def build_sheet_td03_schedules(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "TĐ-03",
        "BẢNG ĐÁNH SỐ TOÀN BỘ CÔNG TẮC · 29 ĐÈN CHIẾU SÁNG & 33 Ổ CẮM (3 ĐẦU CHỜ ĐH)",
        "Bảng tra cứu 1–1 đồng bộ với ĐN-01 (T1), ĐN-T2-03 (T2) & Mô hình 3D · Đèn ngoại thất T1 & Viền LED Ban công T2 nguồn chung MSB-T1 (RCBO 10A)",
        3, 3,
    )

    # -------------------------------------------------------------------------
    # BẢNG 1 (TRÁI TRÊN): TOÀN BỘ CÔNG TẮC & APTOMAT CỤC BỘ (20 CỤM)
    # -------------------------------------------------------------------------
    g1.draw_text(ctx, "1. BẢNG ĐÁNH SỐ CÔNG TẮC & APTOMAT CỤC BỘ (15 BỘ CÔNG TẮC + 5 AT)",
                 7.5 * MM, 22.8 * MM, 4.55, True, "#0f172a", "left")
    sw_headers = [
        ("Mã hiệu", "center"),
        ("Khu vực · Vị trí (X;Z;H)", "left"),
        ("Điều khiển thiết bị / đèn gì (Chi tiết từng hạt)", "left"),
        ("Thuộc Át", "center"),
    ]
    sw_widths = [18.5 * MM, 42.5 * MM, 68.0 * MM, 14.0 * MM]
    sw_rows = [
        {"cells": ["CT-T1-01", "PK · Cạnh cửa chính (8,22;3,85;H1.200)", "Hạt 1: Đ-T1-05, Đ-T1-06  |  Hạt 2: Đ-T1-07, Đ-T1-08", "T1-06"], "bg": "#ffffff"},
        {"cells": ["CT-T1-02", "Bếp · Cạnh cửa ngách (3,12;4,07;H1.200)", "Hạt 1: Đ-T1-01, Đ-T1-02  |  Hạt 2: Đ-T1-03, Đ-T1-04", "T1-06"], "bg": "#f8fafc"},
        {"cells": ["CT-T1-03", "Ngoài WC T1 (1,65;1,26;H1.080)", "Hạt 1: Đ-T1-09 (WC1)  |  Hạt 2: Quạt hút QH-WC1", "T1-06"], "bg": "#ffffff"},
        {"cells": ["AT-NL-T1", "Ngoài WC T1 (1,65;1,26;H1.280)", "Aptomat 20A-2P cắt nguồn Bình nóng lạnh WC1 (OC-NL-T1)", "T1-03"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["AT-B1", "Bàn đá Bếp T1 (2,84;4,07;H1.060)", "Aptomat nổi 40A-2P đóng/cắt Bếp từ đôi âm bàn", "T1-01"], "bg": "#faf5ff", "color_cols": {0: "#7c3aed"}},
        {"cells": ["AT-B2", "Tủ lò Bếp T1 (0,20;3,16;H1.060)", "Aptomat nổi 25A-2P đóng/cắt Lò nướng & Vi sóng", "T1-01"], "bg": "#faf5ff", "color_cols": {0: "#7c3aed"}},
        {"cells": ["CT-CH-01", "Chân thang T1 (4,46;4,085;H1.080)", "Hạt 1 (2C⇄CT-CH-02): Đ-CH-01,02 | Hạt 2: Đ-CH-04 (Gầm thang)", "CH-05"], "bg": "#ecfeff", "color_cols": {0: "#0369a1"}},
        {"cells": ["CT-CH-02", "Sảnh chung T2 (6,20;3,62;H1.080)", "Hạt 1 (2C⇄CT-CH-01): Đ-CH-01,02 | Hạt 2: Đ-CH-03 (Sảnh T2)", "CH-05"], "bg": "#ecfeff", "color_cols": {0: "#0369a1"}},
        {"cells": ["CT-CH-03 ★", "BC Khu giữa (6,08;4,185;H1.080)", "H1: Đ-CH-05 (BC Sảnh) | H2 (2C⇄CT-CH-04): Đ-CH-09 (Viền BC)", "CH-05"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e"}},
        {"cells": ["CT-CH-04 ★", "Cạnh phải C.cuốn (11,48;0,65;H1.080)", "H1: Đ-CH-06 (Up-Down MT) | H2 (2C⇄CT-CH-03): Đ-CH-09 (Viền BC)", "CH-05"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e"}},
        {"cells": ["CT-CH-05 ★", "Cạnh Cửa ngách (2,96;4,07;H1.280)", "H1: Đ-CH-07 (Cửa ngách) | H2: Đ-CH-08 (Rọi cây & Chân cột)", "CH-05"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e"}},
        {"cells": ["CT-CC", "Cạnh cửa cuốn (10,98;0,22;H1.250)", "Hộp 3 nút LÊN ▲ / DỪNG ■ / XUỐNG ▼ Cửa cuốn + UPS", "CH-04"], "bg": "#f0f9ff", "color_cols": {0: "#0284c7"}},
        {"cells": ["CT-P1-01", "Phòng 1 · Dưới DB-P1 (4,11;3,54;H1.020)", "Hạt 1: Đ-P1-01 (Ngủ)  |  Hạt 2: Đ-P1-02, Đ-P1-03 (Bếp/LV)", "P1-04"], "bg": "#f0fdf4", "color_cols": {0: "#15803d"}},
        {"cells": ["CT-P1-02", "Ngoài WC P1 (4,04;2,125;H1.020)", "Hạt 1: Đ-P1-04 (WC P1)  |  Hạt 2: Quạt hút QH-P1", "P1-04"], "bg": "#f0fdf4", "color_cols": {0: "#15803d"}},
        {"cells": ["CT-P1-03 ★", "Cạnh cửa BC P1 (2,80;4,185;H1.180)", "Phím đơn: Đ-P1-05 (Đèn tường IP65 BC Phòng 1 · Nguồn P1)", "P1-04"], "bg": "#dcfce7", "color_cols": {0: "#166534"}},
        {"cells": ["AT-NL-P1", "Ngoài WC P1 (4,04;2,125;H1.260)", "Aptomat 20A-2P cắt nguồn Bình nóng lạnh WC P1 (OC-NL-P1)", "P1-01"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["CT-P2-01", "Phòng 2 · Dưới DB-P2 (6,47;2,10;H1.020)", "Hạt 1: Đ-P2-01 (Ngủ)  |  Hạt 2: Đ-P2-02, Đ-P2-03 (Bếp/LV)", "P2-04"], "bg": "#f0fdfa", "color_cols": {0: "#0f766e"}},
        {"cells": ["CT-P2-02", "Ngoài WC P2 (6,58;2,10;H0.960)", "Hạt 1: Đ-P2-04 (WC P2)  |  Hạt 2: Quạt hút QH-P2", "P2-04"], "bg": "#f0fdfa", "color_cols": {0: "#0f766e"}},
        {"cells": ["CT-P2-03 ★", "Cạnh cửa BC P2 (10,47;1,65;H1.180)", "Hạt 1: Đ-P2-05 (BC Mặt vát)  |  Hạt 2: Đ-P2-06 (BC Mặt 8m)", "P2-04"], "bg": "#e0f2fe", "color_cols": {0: "#0369a1"}},
        {"cells": ["AT-NL-P2", "Ngoài WC P2 (6,58;2,10;H1.160)", "Aptomat 20A-2P cắt nguồn Bình nóng lạnh WC P2 (OC-NL-P2)", "P2-01"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
    ]
    _draw_table(ctx, 7.5 * MM, 24.0 * MM, sw_widths, sw_headers, sw_rows,
                header_bg="#0f766e", row_h=8.1, header_h=9.5, font_pt=3.45, pad_x=1.5)

    # -------------------------------------------------------------------------
    # BẢNG 2 (PHẢI TRÊN): ĐÁNH SỐ TOÀN BỘ 29 ĐÈN CHIẾU SÁNG & CÔNG TẮC ĐIỀU KHIỂN
    # -------------------------------------------------------------------------
    g1.draw_text(ctx, "2. BẢNG ĐÁNH SỐ TOÀN BỘ 29 ĐÈN CHIẾU SÁNG & CÔNG TẮC ĐIỀU KHIỂN",
                 153.5 * MM, 22.8 * MM, 4.55, True, "#0f172a", "left")
    lt_headers = [
        ("Mã đèn", "center"),
        ("Loại đèn (3000/4000K)", "left"),
        ("Khu vực · Tọa độ (X; Z)", "left"),
        ("Thuộc Công tắc (Hạt)", "left"),
        ("Át", "center"),
    ]
    lt_widths = [18.5 * MM, 33.0 * MM, 39.5 * MM, 33.0 * MM, 12.0 * MM]
    lt_rows = [
        {"cells": ["Đ-T1-01", "LED Panel 600×600 (40W)", "Bếp góc chậu (1,50; 2,70)", "CT-T1-02 (Hạt 1)", "T1-06"], "bg": "#fefce8"},
        {"cells": ["Đ-T1-02", "LED Panel 600×600 (40W)", "Bếp cạnh lò (3,30; 2,70)", "CT-T1-02 (Hạt 1)", "T1-06"], "bg": "#ffffff"},
        {"cells": ["Đ-T1-03", "LED Panel 600×600 (40W)", "Khu Bàn ăn (2,70; 0,90)", "CT-T1-02 (Hạt 2)", "T1-06"], "bg": "#fefce8"},
        {"cells": ["Đ-T1-04", "LED Panel 600×600 (40W)", "Lối đi thang T1 (5,10; 3,30)", "CT-T1-02 (Hạt 2)", "T1-06"], "bg": "#ffffff"},
        {"cells": ["Đ-T1-05", "LED Panel 600×600 (40W)", "PK giữa trái (6,90; 1,50)", "CT-T1-01 (Hạt 1)", "T1-06"], "bg": "#fefce8"},
        {"cells": ["Đ-T1-06", "LED Panel 600×600 (40W)", "PK khu Sofa (6,90; 3,30)", "CT-T1-01 (Hạt 1)", "T1-06"], "bg": "#ffffff"},
        {"cells": ["Đ-T1-07", "LED Panel 600×600 (40W)", "PK cửa chính (8,10; 2,70)", "CT-T1-01 (Hạt 2)", "T1-06"], "bg": "#fefce8"},
        {"cells": ["Đ-T1-08", "LED Panel 600×600 (40W)", "Khu để xe trước (9,30; 0,90)", "CT-T1-01 (Hạt 2)", "T1-06"], "bg": "#ffffff"},
        {"cells": ["Đ-T1-09", "LED Ốp trần 12W IP44", "WC Tầng 1 (0,85; 0,72)", "CT-T1-03 (Hạt 1)", "T1-06"], "bg": "#fefce8"},
        {"cells": ["Đ-CH-01", "LED Gắn tường 12W", "Chiếu nghỉ thang (5,27; 0,17)", "CT-CH-01 ⇄ 02 (H1)", "CH-05"], "bg": "#ecfeff", "color_cols": {0: "#0369a1"}},
        {"cells": ["Đ-CH-02", "LED Ốp trần 12W", "Giếng thang T2 (5,27; 1,20)", "CT-CH-01 ⇄ 02 (H1)", "CH-05"], "bg": "#e0f2fe", "color_cols": {0: "#0369a1"}},
        {"cells": ["Đ-CH-03", "LED Panel 600×600 (40W)", "Sảnh chung T2 (5,10; 3,30)", "CT-CH-02 (Hạt 2)", "CH-05"], "bg": "#ecfeff", "color_cols": {0: "#0369a1"}},
        {"cells": ["Đ-CH-04", "LED Gắn tường 12W ★", "Gầm thang sạc xe (5,85; 0,19)", "CT-CH-01 (Hạt 2)", "CH-05"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e"}},
        {"cells": ["Đ-CH-05 ★", "LED Tường 15W IP65", "BC Khu giữa (5,27; 4,325)", "CT-CH-03 (Hạt 1)", "CH-05"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e"}},
        {"cells": ["Đ-CH-06 ★", "02 Up-Down 10W IP65 (3K)", "2 bên C.cuốn MT vát 45°", "CT-CH-04 (Hạt 1)", "CH-05"], "bg": "#fef3c7", "color_cols": {0: "#b45309"}},
        {"cells": ["Đ-CH-07 ★", "Thanh 12W + Up-Dn 10W", "Cửa ngách ngõ 8m (3,60; 2,98)", "CT-CH-05 (Hạt 1)", "CH-05"], "bg": "#fef3c7", "color_cols": {0: "#b45309"}},
        {"cells": ["Đ-CH-08 ★", "3 Ghim + 4 Âm nền 24VDC", "Rọi chậu & 4 chân cột T1", "CT-CH-05 (Hạt 2)", "CH-05"], "bg": "#fef3c7", "color_cols": {0: "#b45309"}},
        {"cells": ["Đ-CH-09 ★", "LED Thanh 13,5m 24V IP67", "Viền diềm sàn Ban công T2", "CT-CH-04 ⇄ 03 (H2)", "CH-05"], "bg": "#fde68a", "color_cols": {0: "#92400e"}},
        {"cells": ["Đ-P1-01", "LED Panel 600×600 (40W)", "P1 khu Giường (1,50; 1,20)", "CT-P1-01 (Hạt 1)", "P1-04"], "bg": "#f0fdf4"},
        {"cells": ["Đ-P1-02", "LED Panel 600×600 (40W)", "P1 khu Bếp mini (1,50; 3,10)", "CT-P1-01 (Hạt 2)", "P1-04"], "bg": "#ffffff"},
        {"cells": ["Đ-P1-03", "LED Panel 600×600 (40W)", "P1 khu Bàn LV (2,95; 3,10)", "CT-P1-01 (Hạt 2)", "P1-04"], "bg": "#f0fdf4"},
        {"cells": ["Đ-P1-04", "LED Ốp trần 12W IP44", "WC Phòng 1 (3,515; 1,10)", "CT-P1-02 (Hạt 1)", "P1-04"], "bg": "#ffffff"},
        {"cells": ["Đ-P1-05 ★", "LED Tường 15W IP65", "BC Phòng 1 (2,13; 4,325)", "CT-P1-03 (Đơn)", "P1-04"], "bg": "#dcfce7", "color_cols": {0: "#166534"}},
        {"cells": ["Đ-P2-01", "LED Panel 600×600 (40W)", "P2 khu Giường (8,70; 1,20)", "CT-P2-01 (Hạt 1)", "P2-04"], "bg": "#f0fdfa"},
        {"cells": ["Đ-P2-02", "LED Panel 600×600 (40W)", "P2 khu Bếp mini (7,50; 3,00)", "CT-P2-01 (Hạt 2)", "P2-04"], "bg": "#ffffff"},
        {"cells": ["Đ-P2-03", "LED Panel 600×600 (40W)", "P2 khu Mũi vát (9,30; 2,10)", "CT-P2-01 (Hạt 2)", "P2-04"], "bg": "#f0fdfa"},
        {"cells": ["Đ-P2-04", "LED Ốp trần 12W IP44", "WC Phòng 2 (6,82; 1,10)", "CT-P2-02 (Hạt 1)", "P2-04"], "bg": "#ffffff"},
        {"cells": ["Đ-P2-05 ★", "LED Tường 15W IP65", "BC Mặt vát P2 (10,01; 2,32)", "CT-P2-03 (Hạt 1)", "P2-04"], "bg": "#e0f2fe", "color_cols": {0: "#0369a1"}},
        {"cells": ["Đ-P2-06 ★", "LED Tường 15W IP65", "BC Hành lang 8m P2 (7,36; 4,325)", "CT-P2-03 (Hạt 2)", "P2-04"], "bg": "#e0f2fe", "color_cols": {0: "#0369a1"}},
    ]
    _draw_table(ctx, 153.5 * MM, 24.0 * MM, lt_widths, lt_headers, lt_rows,
                header_bg="#a16207", row_h=5.65, header_h=9.5, font_pt=3.25, pad_x=1.4)

    # -------------------------------------------------------------------------
    # BẢNG 3 (PHẦN DƯỚI TRÀN NGANG): TOÀN BỘ 33 Ổ CẮM + 3 ĐẦU CHỜ ĐIỀU HÒA (CHIA 2 CỘT SONG SONG)
    # -------------------------------------------------------------------------
    g1.draw_text(ctx, "3. BẢNG ĐÁNH SỐ TOÀN BỘ 33 Ổ CẮM & 03 ĐẦU CHỜ ĐIỀU HÒA THEO TỪNG KHU VỰC (SẠC XE ĐIỆN · BẾP & PK T1 · PHÒNG 1 & PHÒNG 2 T2)",
                 7.5 * MM, 95.8 * MM, 4.75, True, "#0f172a", "left")

    sk_headers = [
        ("Mã hiệu", "center"),
        ("Khu vực · Vị trí (X;Z;H)", "left"),
        ("Thiết bị / Công dụng", "left"),
        ("Át · Dây", "center"),
    ]
    sk_w = [18.0 * MM, 44.0 * MM, 52.0 * MM, 26.0 * MM]

    # Cột trái (18 dòng): Khu Điện chung & Sạc xe + Khu Bếp & PK T1
    sk_left = [
        {"cells": ["OC-XE-01 ★", "Gầm thang T1 (5,60;0,22;H1.050)", "Đôi 3 chấu IP44 · Sạc xe máy điện #1", "CH-01 · 2×4+PE"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e", 3: "#0f766e"}},
        {"cells": ["OC-XE-02 ★", "Gầm thang T1 (6,10;0,22;H1.050)", "Đôi 3 chấu IP44 · Sạc xe máy điện #2", "CH-01 · 2×4+PE"], "bg": "#ccfbf1", "color_cols": {0: "#0f766e", 3: "#0f766e"}},
        {"cells": ["OC-CH-01", "Sảnh T2 (4,26;1,44;H1.080)", "Đôi IP44 · Máy giặt chung Sảnh T2", "CH-02 · 2×2,5"], "bg": "#ecfeff"},
        {"cells": ["OC-CH-02", "Ban công mặt 8m T2 (7,42;4,315;H0.94)", "Đôi IP66 chống mưa · Máy rửa/đèn cây", "CH-02 · 2×2,5"], "bg": "#ecfeff"},
        {"cells": ["OC-B01", "Bếp T1 · Tủ lạnh (0,20;1,98;H0.65)", "Ổ đôi · Tủ lạnh Side-by-Side", "T1-01 · 2×6,0"], "bg": "#ffffff"},
        {"cells": ["OC-B02", "Bếp T1 · Cột lò (0,20;2,73;H1.18)", "Ổ đôi · Lò nướng & Vi sóng (qua AT-B2)", "T1-01 · 2×6,0"], "bg": "#f8fafc"},
        {"cells": ["OC-B03", "Bếp T1 · Trên bếp (2,72;4,07;H1.95)", "Ổ đôi · Máy hút mùi chữ T Inox", "T1-01 · 2×6,0"], "bg": "#ffffff"},
        {"cells": ["OC-B04", "Bếp T1 · Góc chữ L (0,20;3,38;H1.04)", "Đôi 20A chịu tải · Bếp từ phụ #1", "T1-02 · 2×6,0"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["OC-B05", "Bếp T1 · Trái chậu (0,64;4,07;H1.06)", "Đôi 20A chịu tải · Bếp từ phụ #2", "T1-02 · 2×6,0"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["OC-B06", "Bếp T1 · Giữa chậu-bếp (2,02;4,07;H1.06)", "Đôi 20A chịu tải · Bếp từ phụ #3", "T1-02 · 2×6,0"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["OC-B07", "Bếp T1 · Phải bếp (3,02;4,07;H1.06)", "Đôi 20A chịu tải · Bếp từ phụ #4", "T1-02 · 2×6,0"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["OC-B08", "Bếp T1 · Bàn soạn (3,18;0,225;H0.96)", "Đôi 20A chịu tải · Bếp từ phụ #5", "T1-02 · 2×6,0"], "bg": "#fff5f5", "color_cols": {0: "#b91c1c"}},
        {"cells": ["OC-B09", "Bếp T1 · Gầm chậu (1,18;4,07;H0.42)", "Ổ đôi · Máy lọc nước RO 24V", "T1-02 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-NL-T1", "Trong WC T1 (1,32;0,155;H2.16)", "IP44 · Bình nóng lạnh WC1 (qua AT-NL-T1)", "T1-03 · 2×2,5"], "bg": "#f8fafc"},
        {"cells": ["OC-T1-01", "Bàn ăn T1 (2,46;0,225;H0.86)", "Ổ đôi · Quầy Cafe / Nồi lẩu bàn ăn", "T1-05 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-T1-02", "PK · Trái Sofa (5,18;4,085;H0.65)", "Ổ đôi · Sạc thiết bị / Đèn cây Sofa", "T1-05 · 2×2,5"], "bg": "#f8fafc"},
        {"cells": ["OC-T1-03", "PK · Dưới MSB-T1 (7,56;4,188;H0.65)", "Ổ đôi · Sạc thiết bị / Quạt đứng", "T1-05 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-T1-04", "PK · Sau TV treo Cột C5 (7,44;0,122;H1.04 · Né cột)", "Ổ đôi âm · Tivi treo Cột C5 & Đầu thu", "T1-05 · 2×2,5"], "bg": "#f8fafc"},
    ]

    # Cột phải (18 dòng): PK/ĐH T1 còn lại + Phòng 1 T2 + Phòng 2 T2
    sk_right = [
        {"cells": ["OC-T1-05", "Khu để xe T1 (9,55;0,225;H0.65)", "Ổ đôi · Máy in / Hút bụi / Quạt sàn", "T1-05 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["AT-ĐH-T1", "PK · Tường Trục B (8,45;0,12;H2.58)", "Đầu chờ ĐH PK 18.000 BTU (GL x=9,05 · CN 8m)", "T1-04 · 2×2,5"], "bg": "#f0f9ff"},
        {"cells": ["OC-P1-01", "P1 · Đầu giường trái (0,90;0,155;H0.65)", "Ổ đôi · Sạc điện thoại / Đèn ngủ", "P1-03 · 2×2,5"], "bg": "#f0fdf4"},
        {"cells": ["OC-P1-02", "P1 · Sườn phải giường (2,78;1,55;H0.68)", "Ổ đôi · Vách WC / Bàn họp P1", "P1-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-P1-03", "P1 · Tường hồi trái (0,155;1,75;H0.86)", "Ổ đôi · Bàn họp / Ghế Booth Cafe", "P1-03 · 2×2,5"], "bg": "#f0fdf4"},
        {"cells": ["OC-P1-04", "P1 · Sát tủ lạnh (0,155;2,74;H0.86)", "Ổ đôi · Tủ lạnh mini 90L P1", "P1-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-P1-05", "P1 · Bếp mini (1,46;4,155;H1.02)", "Ổ đôi · Bếp từ đơn / Ấm siêu tốc P1", "P1-03 · 2×2,5"], "bg": "#f0fdf4"},
        {"cells": ["OC-P1-06", "P1 · Bàn làm việc (2,80;4,155;H0.86)", "Ổ đôi · Laptop & Màn hình làm việc", "P1-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-BC-01", "Ban công P1 (0,33;4,315;H0.94)", "Đôi IP66 chống mưa · Đèn/Tiện ích BC", "P1-03 · 2×2,5"], "bg": "#ecfeff"},
        {"cells": ["OC-NL-P1", "Trong WC P1 (2,915;1,14;H1.98)", "IP44 · Bình NL P1 (qua AT-NL-P1)", "P1-01 · 2×2,5"], "bg": "#f8fafc"},
        {"cells": ["AT-ĐH-P1", "P1 · Trên cửa BC (2,13;4,08;H2.50)", "Đầu chờ ĐH 9.000 BTU Phòng 1", "P1-02 · 2×2,5"], "bg": "#f0f9ff"},
        {"cells": ["OC-P2-01", "P2 · Sườn trái giường (7,36;1,52;H0.68)", "Ổ đôi · Vách WC / Bàn giữa P2", "P2-03 · 2×2,5"], "bg": "#f0fdfa"},
        {"cells": ["OC-P2-02", "P2 · Khe giường-tủ (9,17;0,155;H0.86)", "Ổ đôi · Bàn dài / Sofa đầu giường", "P2-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-P2-03", "P2 · Góc mũi vát (10,78;0,155;H0.86)", "Ổ đôi · Bàn dài 3 chỗ / Thiết bị góc", "P2-03 · 2×2,5"], "bg": "#f0fdfa"},
        {"cells": ["OC-P2-04", "P2 · Bàn làm việc (6,72;4,155;H0.68)", "Ổ đôi · Laptop (đã né Cột C6 45cm)", "P2-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-P2-05", "P2 · Bếp mini (9,32;2,761;H1.02)", "Ổ đôi · Bếp từ đơn / Ấm siêu tốc P2", "P2-03 · 2×2,5"], "bg": "#f0fdfa"},
        {"cells": ["OC-P2-06", "P2 · Sát tủ lạnh (10,451;1,630;H0.86)", "Ổ đôi · Tủ lạnh mini P2 / Bàn LV", "P2-03 · 2×2,5"], "bg": "#ffffff"},
        {"cells": ["OC-BC-03", "BC P2 cạnh BH3 (11,57;0,74;H1.18)", "Đôi IP66 chống mưa · Cách V-BC3 55 cm", "P2-03 · 2×2,5"], "bg": "#ecfeff"},
    ]
    _draw_table(ctx, 7.5 * MM, 97.0 * MM, sk_w, sk_headers, sk_left,
                header_bg="#c2410c", row_h=7.45, header_h=10.5, font_pt=3.75, pad_x=1.6)
    _draw_table(ctx, 149.5 * MM, 97.0 * MM, sk_w, sk_headers, sk_right,
                header_bg="#0369a1", row_h=7.45, header_h=10.5, font_pt=3.75, pad_x=1.6)

    # Bổ sung 2 mục cuối P2 (OC-NL-P2 & AT-ĐH-P2) ngay dưới bảng 3 để đủ 36/36 đầu ra
    g1.draw_rect_box(ctx, 7.5 * MM, 194.2 * MM, 282.0 * MM, 7.8 * MM, fill="#f8fafc", stroke="#94a3b8", lw=0.6)
    g1.draw_text(
        ctx,
        "★ Bổ sung 2 đầu cấp cuối Phòng 2 T2:  [OC-NL-P2] Trong WC P2 (7,275; 1,54; H2.100) — Ổ IP44 Bình nóng lạnh P2 (qua AT-NL-P2 · Lộ P2-01 · 2×2,5+PE)   |   [AT-ĐH-P2] Trên cửa gỗ đôi P2 (9,85; 2,16; H2.500) — Đầu chờ Điều hòa 9.000 BTU P2 (Lộ P2-02 · 2×2,5+PE).",
        9.2 * MM, 198.2 * MM, 4.05, True, "#0f172a", "left", max_w_pt=278.5 * MM
    )
    g1.draw_text(
        ctx,
        "TỔNG CỘNG ĐẦY ĐỦ:  03 Tủ điện (MSB-T1 khoang C6–CB1, DB-P1, DB-P2) · 01 CT Tổng EVN + 03 CT Wi-Fi phòng (CT-T1/P1/P2) · 25 Aptomat nhánh · 15 Bộ Công tắc + 5 AT cục bộ · 29 Đèn · 33 Ổ cắm + 03 Đầu chờ ĐH.",
        9.2 * MM, 201.2 * MM, 4.05, True, "#0f766e", "left", max_w_pt=278.5 * MM
    )


def generate_all():
    builders = [
        build_sheet_td01_msb,
        build_sheet_td02_subpanels,
        build_sheet_td03_schedules,
    ]
    # 1) PDF tổng hợp 3 tờ
    pdf_surf = cairo.PDFSurface(PDF_OUT, PAGE_W, PAGE_H)
    pdf_ctx = cairo.Context(pdf_surf)
    for idx, fn in enumerate(builders):
        if idx > 0:
            pdf_ctx.show_page()
        fn(pdf_ctx)
    pdf_surf.finish()
    print(f"PDF_PANELS_OK: {PDF_OUT} ({os.path.getsize(PDF_OUT):,} bytes)")

    # 2) 3 PDF lẻ + 3 SVG nhúng HTML Viewer
    svg_pages = []
    for idx, (fn, out_pdf) in enumerate(zip(builders, SINGLE_PDFS)):
        s_surf = cairo.PDFSurface(out_pdf, PAGE_W, PAGE_H)
        fn(cairo.Context(s_surf))
        s_surf.finish()
        print(f"  + {os.path.basename(out_pdf)} ({os.path.getsize(out_pdf):,} bytes)")

        tmp_svg = out_pdf.replace(".pdf", ".tmp.svg")
        svg_surf = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
        fn(cairo.Context(svg_surf))
        svg_surf.finish()
        with open(tmp_svg, "r", encoding="utf-8") as sf:
            svg_txt = sf.read()
        os.remove(tmp_svg)
        svg_txt = re.sub(r"<\?xml[^>]*\?>", "", svg_txt).strip()
        pfx = f"td{idx}_"
        svg_txt = re.sub(r'\bid="([^"]+)"', rf'id="{pfx}\1"', svg_txt)
        svg_txt = re.sub(r'(\b(?:xlink:)?href="#)([^"]+)"', rf'\1{pfx}\2"', svg_txt)
        svg_txt = re.sub(r'(url\(#)([^)]+)\)', rf'\1{pfx}\2)', svg_txt)
        svg_txt = re.sub(r"<svg\b", '<svg class="cad-sheet-svg"', svg_txt, count=1)
        svg_pages.append(svg_txt)

    meta = [
        ("TĐ-01", "Chi tiết Tủ Tổng MSB-T1 (C6–CB1) · Tính dây & Sạc xe điện", os.path.basename(SINGLE_PDFS[0])),
        ("TĐ-02", "Chi tiết 2 Tủ phòng DB-P1/P2 (+CT) & 17 Aptomat", os.path.basename(SINGLE_PDFS[1])),
        ("TĐ-03", "Bảng đánh số Công tắc · 29 Đèn · 33 Ổ cắm + 3 ĐH", os.path.basename(SINGLE_PDFS[2])),
    ]
    cards_html = "\n".join(
        f"""      <section class="sheet-card{'' if i == 0 else ' hidden-sheet'}" data-idx="{i}">
        {svg_pages[i]}
      </section>"""
        for i in range(3)
    )
    single_js = ", ".join(f"'{m[2]}'" for m in meta)

    html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bản vẽ Chi tiết 03 Tủ điện (MSB-T1, DB-P1/P2) &amp; Bảng Thiết bị (A4 Vector)</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ font-family: Inter, system-ui, sans-serif; background: #0f172a; color: #f8fafc; }}
    .toolbar {{ position: fixed; top: 0; left: 0; right: 0; z-index: 40; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; padding: 7px 12px; background: #0f172a; border-bottom: 1px solid #334155; }}
    .tabs, .actions {{ display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }}
    .tab-btn {{ border: 1px solid #475569; background: #1e293b; color: #e2e8f0; border-radius: 7px; padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer; }}
    .tab-btn.active {{ background: #0d9488; border-color: #14b8a6; color: #fff; }}
    .btn {{ border: none; border-radius: 7px; padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: none; color: #fff; background: #334155; }}
    .btn-pdf {{ background: #dc2626; }}
    .btn-print {{ background: #2563eb; }}
    .btn-back {{ background: #059669; }}
    #viewport {{ position: fixed; top: 46px; left: 0; right: 0; bottom: 0; overflow: auto; background: #334155; cursor: grab; }}
    #viewport.dragging {{ cursor: grabbing; }}
    #stage {{ min-width: 100%; padding: 16px; display: flex; flex-direction: column; align-items: center; gap: 18px; }}
    .sheet-card {{ width: 1260px; background: #fff; border-radius: 6px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); overflow: hidden; }}
    .sheet-card.hidden-sheet {{ display: none; }}
    .cad-sheet-svg {{ width: 100%; height: auto; display: block; }}
    @media print {{
      body {{ background: #fff; }}
      .toolbar {{ display: none !important; }}
      #viewport {{ position: static; overflow: visible; background: #fff; }}
      #stage {{ padding: 0; gap: 0; }}
      .sheet-card {{ width: 297mm !important; box-shadow: none; border-radius: 0; break-after: page; }}
      .sheet-card.hidden-sheet {{ display: block !important; }}
    }}
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="tabs">
      <button type="button" class="tab-btn active" data-sheet="0">TĐ-01: Tủ Tổng MSB-T1 (C6–CB1) &amp; Sạc Xe</button>
      <button type="button" class="tab-btn" data-sheet="1">TĐ-02: 2 Tủ Phòng DB-P1/P2 (+CT) &amp; 17 Át</button>
      <button type="button" class="tab-btn" data-sheet="2">TĐ-03: Bảng Công tắc · Đèn · Ổ cắm</button>
      <button type="button" class="tab-btn" data-sheet="all">📚 Tất cả (3 tờ)</button>
    </div>
    <div class="actions">
      <button type="button" class="btn" id="btn-out">➖</button>
      <button type="button" class="btn" id="btn-reset">100%</button>
      <button type="button" class="btn" id="btn-in">➕</button>
      <a class="btn btn-pdf only-owner-download" id="btn-dl" href="{meta[0][2]}" download="{meta[0][2]}">⬇️ PDF Tờ này</a>
      <a class="btn btn-pdf only-owner-download" href="{os.path.basename(PDF_OUT)}" download="{os.path.basename(PDF_OUT)}">📦 PDF Trọn 3 tờ</a>
      <button type="button" class="btn btn-print only-owner-print" onclick="window.print()">🖨️ In A4</button>
      <a class="btn btn-back" href="Nha_2_Tang_3D_Chia_Se.html">🏠 Mở 3D</a>
    </div>
  </header>
  <div id="viewport"><div id="stage">{cards_html}</div></div>
  <script>
    (function () {{
      var vp = document.getElementById('viewport'), st = document.getElementById('stage');
      var cards = document.querySelectorAll('.sheet-card'), tabs = document.querySelectorAll('.tab-btn');
      var btnReset = document.getElementById('btn-reset'), btnDl = document.getElementById('btn-dl');
      var singleFiles = [{single_js}];
      var scale = 1.0, BASE_W = 1260, mode = '0';
      var hasCustomView = false, isRestoring = true, saveTimer = null;
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_td_v1';
      var STATE_PREFIX = '__NHA2TANG_STATE__:';
      if ('scrollRestoration' in history) {{
        try {{ history.scrollRestoration = 'manual'; }} catch (eSR) {{}}
      }}
      function readViewState() {{
        try {{
          var raw = window.localStorage.getItem(VIEW_STORAGE_KEY);
          if (raw) return JSON.parse(raw);
        }} catch (e) {{}}
        try {{
          if (window.parent && window.parent !== window && window.parent.localStorage) {{
            var rawP = window.parent.localStorage.getItem(VIEW_STORAGE_KEY);
            if (rawP) return JSON.parse(rawP);
          }}
        }} catch (e2) {{}}
        try {{
          if (window.name && window.name.indexOf(STATE_PREFIX) === 0) {{
            var bagSelf = JSON.parse(window.name.slice(STATE_PREFIX.length));
            if (bagSelf && bagSelf[VIEW_STORAGE_KEY]) return bagSelf[VIEW_STORAGE_KEY];
          }}
        }} catch (e3) {{}}
        try {{
          var topWin = window.top || window;
          if (topWin !== window && topWin.name && topWin.name.indexOf(STATE_PREFIX) === 0) {{
            var bagTop = JSON.parse(topWin.name.slice(STATE_PREFIX.length));
            if (bagTop && bagTop[VIEW_STORAGE_KEY]) return bagTop[VIEW_STORAGE_KEY];
          }}
        }} catch (e4) {{}}
        return null;
      }}
      function writeNameBag(winObj, dataObj) {{
        if (!winObj) return;
        var bag = {{}};
        if (winObj.name && winObj.name.indexOf(STATE_PREFIX) === 0) {{
          try {{ bag = JSON.parse(winObj.name.slice(STATE_PREFIX.length)) || {{}}; }} catch (eb) {{ bag = {{}}; }}
        }}
        bag[VIEW_STORAGE_KEY] = dataObj;
        winObj.name = STATE_PREFIX + JSON.stringify(bag);
      }}
      function writeViewState(dataObj) {{
        if (!dataObj) return;
        var json = '';
        try {{ json = JSON.stringify(dataObj); }} catch (ej) {{ return; }}
        try {{ window.localStorage.setItem(VIEW_STORAGE_KEY, json); }} catch (e) {{}}
        try {{
          if (window.parent && window.parent !== window) {{
            try {{
              if (window.parent.localStorage) window.parent.localStorage.setItem(VIEW_STORAGE_KEY, json);
            }} catch (ep) {{}}
            window.parent.postMessage({{ type: 'nha2tang_save_view_state', key: VIEW_STORAGE_KEY, json: json }}, '*');
          }}
        }} catch (e2) {{}}
        try {{ writeNameBag(window, dataObj); }} catch (e3) {{}}
        try {{
          var topWin = window.top || window;
          if (topWin !== window) writeNameBag(topWin, dataObj);
        }} catch (e4) {{}}
      }}
      function saveStateNow() {{
        if (isRestoring) return;
        if (saveTimer) {{ clearTimeout(saveTimer); saveTimer = null; }}
        writeViewState({{
          v: 1,
          mode: mode,
          scale: scale,
          scrollLeft: Math.round(vp.scrollLeft),
          scrollTop: Math.round(vp.scrollTop),
          hasCustomView: hasCustomView
        }});
      }}
      function scheduleSave(delayMs) {{
        if (isRestoring) return;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(saveStateNow, typeof delayMs === 'number' ? delayMs : 60);
      }}
      function applyW() {{
        var w = Math.round(BASE_W * scale);
        cards.forEach(function (c) {{ c.style.width = w + 'px'; }});
        var padBuf = (vp.clientWidth < 768) ? 14 : 32;
        st.style.alignItems = (w + padBuf > vp.clientWidth) ? 'flex-start' : 'center';
        btnReset.textContent = Math.round(scale * 100) + '%';
      }}
      function fit() {{
        var marginX = vp.clientWidth < 768 ? 14 : 40;
        scale = Math.max(0.22, Math.min(1.3, (vp.clientWidth - marginX) / BASE_W));
        applyW();
        vp.scrollLeft = 0;
        vp.scrollTop = 0;
      }}
      window.__house3d2DZoom = {{
        getScale: function () {{ return scale; }},
        setScaleAt: function (nextS, scrollX, scrollY) {{
          scale = Math.max(0.22, Math.min(6.0, nextS));
          hasCustomView = true;
          applyW();
          vp.scrollLeft = Math.max(0, scrollX);
          vp.scrollTop = Math.max(0, scrollY);
        }},
        commit: function () {{ scheduleSave(80); }}
      }};
      function applyActiveTab(k) {{
        mode = k;
        tabs.forEach(function (x) {{ x.classList.toggle('active', x.getAttribute('data-sheet') === mode); }});
        cards.forEach(function (c) {{ c.classList.toggle('hidden-sheet', mode !== 'all' && c.getAttribute('data-idx') !== mode); }});
        if (mode === 'all') {{ btnDl.href = '{os.path.basename(PDF_OUT)}'; btnDl.setAttribute('download', '{os.path.basename(PDF_OUT)}'); }}
        else {{ var idx = Number(mode); btnDl.href = singleFiles[idx]; btnDl.setAttribute('download', singleFiles[idx]); }}
      }}
      tabs.forEach(function (b) {{
        b.addEventListener('click', function () {{
          applyActiveTab(b.getAttribute('data-sheet'));
          hasCustomView = false;
          fit();
          saveStateNow();
        }});
      }});
      document.getElementById('btn-in').addEventListener('click', function () {{ scale = Math.min(6, scale * 1.22); hasCustomView = true; applyW(); scheduleSave(60); }});
      document.getElementById('btn-out').addEventListener('click', function () {{ scale = Math.max(0.22, scale / 1.22); hasCustomView = true; applyW(); scheduleSave(60); }});
      btnReset.addEventListener('click', function () {{ hasCustomView = false; fit(); saveStateNow(); }});
      vp.addEventListener('scroll', function () {{
        if (isRestoring) return;
        hasCustomView = true;
        scheduleSave(60);
      }}, {{ passive: true }});
      var drag = false, sx = 0, sy = 0, sl = 0, st0 = 0;
      vp.addEventListener('mousedown', function (e) {{ if (e.button === 0) {{ drag = true; vp.classList.add('dragging'); sx = e.clientX; sy = e.clientY; sl = vp.scrollLeft; st0 = vp.scrollTop; }} }});
      window.addEventListener('mousemove', function (e) {{ if (drag) {{ vp.scrollLeft = sl - (e.clientX - sx); vp.scrollTop = st0 - (e.clientY - sy); }} }});
      window.addEventListener('mouseup', function () {{ drag = false; vp.classList.remove('dragging'); }});
      window.addEventListener('keydown', function (e) {{
        if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'))) {{
          if (!isRestoring) saveStateNow();
        }}
      }}, true);
      window.addEventListener('beforeunload', function () {{ if (!isRestoring) saveStateNow(); }});
      window.addEventListener('pagehide', function () {{ if (!isRestoring) saveStateNow(); }});
      document.addEventListener('visibilitychange', function () {{
        if (document.visibilityState === 'hidden' && !isRestoring) saveStateNow();
      }});
      window.addEventListener('resize', function () {{
        if (isRestoring) return;
        if (!hasCustomView) fit();
        else applyW();
      }});
      var saved = readViewState();
      if (saved && typeof saved === 'object') {{
        if (typeof saved.mode === 'string' && document.querySelector('.tab-btn[data-sheet="' + saved.mode + '"]')) {{
          applyActiveTab(saved.mode);
        }}
        var targetSL = Math.max(0, Number(saved.scrollLeft) || 0);
        var targetST = Math.max(0, Number(saved.scrollTop) || 0);
        if (typeof saved.scale === 'number' && isFinite(saved.scale) && saved.scale >= 0.20 && saved.scale <= 6.0) {{
          hasCustomView = !!saved.hasCustomView || targetSL > 0 || targetST > 0;
          if (hasCustomView) {{ scale = saved.scale; applyW(); }}
          else fit();
        }} else {{
          fit();
        }}
        vp.scrollLeft = targetSL;
        vp.scrollTop = targetST;
        var userInteracted = false;
        function markUserInteracted() {{
          userInteracted = true;
          isRestoring = false;
          window.removeEventListener('wheel', markUserInteracted, true);
          window.removeEventListener('mousedown', markUserInteracted, true);
          window.removeEventListener('touchstart', markUserInteracted, true);
          window.removeEventListener('keydown', markUserInteracted, true);
        }}
        window.addEventListener('wheel', markUserInteracted, true);
        window.addEventListener('mousedown', markUserInteracted, true);
        window.addEventListener('touchstart', markUserInteracted, true);
        window.addEventListener('keydown', markUserInteracted, true);
        requestAnimationFrame(function () {{
          requestAnimationFrame(function () {{
            if (!userInteracted) {{ vp.scrollLeft = targetSL; vp.scrollTop = targetST; }}
            isRestoring = false;
          }});
        }});
        if (document.readyState !== 'complete') {{
          window.addEventListener('load', function () {{
            if (!userInteracted) {{ vp.scrollLeft = targetSL; vp.scrollTop = targetST; }}
            isRestoring = false;
          }});
        }}
      }} else {{
        fit();
        isRestoring = false;
      }}
    }})();
  </script>
</body>
</html>"""
    from viewer_2d_mobile_helper import inject_mobile_toolbar_controls
    html = inject_mobile_toolbar_controls(html)
    with open(HTML_OUT, "w", encoding="utf-8") as hf:
        hf.write(html)
    print(f"HTML_PANELS_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
