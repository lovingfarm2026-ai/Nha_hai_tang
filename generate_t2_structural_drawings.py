#!/usr/bin/env python3
"""
Xuất Hồ sơ 4 Bản vẽ Kỹ thuật Thi công 2D Chi tiết Kết cấu & Đan sắt Tầng 2 — CHUẨN KHUNG GIẤY ISO A4 NGANG (297 × 210 mm):
  - Đồng bộ 100% tọa độ, mã hiệu cấu kiện & cao độ với Mô hình 3D (constants.js, structure.js, architecture.js, QUY_TAC_CHUNG.md)
  - Tuân thủ đầy đủ TCVN 5574:2018 · TCVN 2737:2023 · TCVN 4453:1995 & quy_tac_TCVN.md
  - Đầu ra:
      + PDF tổng hợp 4 tờ A4: Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.pdf
      + 4 PDF xuất lẻ từng tờ:
          1) Ban_Ve_KC2_01_Mat_Bang_Ket_Cau_Dam_Cot_Tang_2.pdf
          2) Ban_Ve_KC2_02_Mat_Bang_Dan_Sat_San_Ban_Cong_Lo_Thang.pdf
          3) Ban_Ve_KC2_03_Mat_Dung_Khung_Chi_Tiet_Sat_Cot_Rau_Cho.pdf
          4) Ban_Ve_KC2_04_Chi_Tiet_Dan_Sat_Dam_Bang_Thong_Ke_Thep.pdf
      + Trình xem CAD Vector tương tác (Zoom 800% không mờ, Chọn tờ & Gộp PDF A4):
          Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.html
"""
import math
import os
import re
import cairo

import generate_2d_drawings as g1

ROOT = os.path.dirname(os.path.abspath(__file__))
MM = g1.MM
PAGE_W = g1.PAGE_W  # 297 mm
PAGE_H = g1.PAGE_H  # 210 mm

PDF_ALL_OUT = os.path.join(ROOT, "Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.pdf")
SINGLE_PDFS = [
    os.path.join(ROOT, "Ban_Ve_KC2_01_Mat_Bang_Ket_Cau_Dam_Cot_Tang_2.pdf"),
    os.path.join(ROOT, "Ban_Ve_KC2_02_Mat_Bang_Dan_Sat_San_Ban_Cong_Lo_Thang.pdf"),
    os.path.join(ROOT, "Ban_Ve_KC2_03_Mat_Dung_Khung_Chi_Tiet_Sat_Cot_Rau_Cho.pdf"),
    os.path.join(ROOT, "Ban_Ve_KC2_04_Chi_Tiet_Dan_Sat_Dam_Bang_Thong_Ke_Thep.pdf"),
]
HTML_OUT = os.path.join(ROOT, "Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.html")

# Tọa độ cột/trụ đồng bộ 100% từ js/modules/structure.js & js/core/constants.js
MAIN_COLS = [
    ("C1", 0.11, 0.11, True, 1),
    ("C2", 0.11, 4.20, False, 1),
    ("C3", 4.23, 0.11, True, 1),
    ("C4", 4.23, 4.20, False, 1),
    ("C5", 7.18, 0.11, True, -1),
    ("C6", 7.18, 4.20, False, 1),
    ("C7", 11.17, 0.11, False, -1),
]
CORNER_COLS = [
    ("CB1", 7.94, 4.20, False, -1),
    ("CB2", 11.88, 0.22, False, -1),
]
TANK_PIERS = [
    ("CB5", 2.85, 0.11),
    ("CB4", 2.85, 2.06),
    ("CB6", 4.23, 2.06),
]


def _draw_table(ctx, x, y, col_widths, headers, rows, header_bg="#0f172a", header_fg="#ffffff",
                border="#94a3b8", row_h=9.6, header_h=11.0, font_pt=4.05, pad_x=1.8):
    """Vẽ bảng vector sắc nét căn khít cột (phong cách generate_electrical_panels_drawing.py)."""
    total_w = sum(col_widths)
    g1.draw_rect_box(ctx, x, y, total_w, header_h, fill=header_bg, stroke=header_bg, lw=0.7)
    cx = x
    for idx, (cw, (htxt, align)) in enumerate(zip(col_widths, headers)):
        if idx > 0:
            g1.draw_line(ctx, cx, y, cx, y + header_h, "#475569", 0.45)
        tx = cx + cw * 0.5 if align == "center" else (cx + cw - pad_x if align == "right" else cx + pad_x)
        g1.draw_text(ctx, htxt, tx, y + header_h * 0.68, size_pt=font_pt + 0.1, bold=True,
                     color=header_fg, align=align, max_w_pt=cw - 2 * pad_x)
        cx += cw

    cy = y + header_h
    for r_idx, row in enumerate(rows):
        if isinstance(row, dict):
            bg = row.get("bg", "#ffffff" if r_idx % 2 == 0 else "#f8fafc")
            cells = row["cells"]
            bold_cols = row.get("bold_cols", {0})
            color_cols = row.get("color_cols", {})
        else:
            bg = "#ffffff" if r_idx % 2 == 0 else "#f8fafc"
            cells = row
            bold_cols = {0}
            color_cols = {}
        g1.draw_rect_box(ctx, x, cy, total_w, row_h, fill=bg, stroke=border, lw=0.4)
        cx = x
        for c_idx, (cw, (_, align), val) in enumerate(zip(col_widths, headers, cells)):
            if c_idx > 0:
                g1.draw_line(ctx, cx, cy, cx, cy + row_h, "#cbd5e1", 0.35)
            tx = cx + cw * 0.5 if align == "center" else (cx + cw - pad_x if align == "right" else cx + pad_x)
            col_fg = color_cols.get(c_idx, "#0f172a" if c_idx in bold_cols else "#1e293b")
            g1.draw_text(ctx, str(val), tx, cy + row_h * 0.68, size_pt=font_pt,
                         bold=(c_idx in bold_cols), color=col_fg, align=align, max_w_pt=cw - 2 * pad_x)
            cx += cw
        cy += row_h
    g1.draw_rect_box(ctx, x, y, total_w, header_h + len(rows) * row_h, fill=None, stroke="#334155", lw=0.8)
    return cy


def _draw_beam_strip(ctx, tr, x1, z1, x2, z2, bw, fill="#fed7aa", stroke="#c2410c", lw=0.65, dash=None):
    dx, dz = x2 - x1, z2 - z1
    L = math.hypot(dx, dz)
    if L < 1e-6:
        return
    nx, nz = -dz / L * (bw * 0.5), dx / L * (bw * 0.5)
    pts = [
        tr.pt(x1 - nx, z1 - nz),
        tr.pt(x2 - nx, z2 - nz),
        tr.pt(x2 + nx, z2 + nz),
        tr.pt(x1 + nx, z1 + nz),
    ]
    g1.draw_poly(ctx, pts, fill=fill, stroke=stroke, lw=lw, dash=dash, close=True)


def _draw_alert_badge(ctx, x, y, text, w=None, size_pt=3.65):
    """Nhãn cảnh báo đỏ [CẦN KỸ SƯ KIỂM TRA CHÉO] nổi bật."""
    tw = (w if w is not None else g1._measure_text_w(ctx, text, size_pt, True) + 4.8)
    th = size_pt + 2.8
    g1.draw_rect_box(ctx, x, y, tw, th, fill="#fef2f2", stroke="#dc2626", lw=0.7)
    g1.draw_text(ctx, text, x + tw * 0.5, y + th * 0.72, size_pt=size_pt, bold=True,
                 color="#b91c1c", align="center", max_w_pt=tw - 2.0)


def _draw_grid_axes(ctx, tr, z_top=-0.55, z_bot=5.55, x_left=-0.48, x_right=12.40,
                    show_dims=True, dim_font=4.9, bubble_r=5.0, show_balc_dim=True):
    axes_x = [("1", 0.11), ("2", 4.23), ("3", 7.18), ("4", 11.17)]
    axes_z = [("B", 0.11), ("A", 4.20)]

    for aid, ax in axes_x:
        p1 = tr.pt(ax, z_top)
        p2 = tr.pt(ax, z_bot)
        g1.draw_line(ctx, p1[0], p1[1], p2[0], p2[1], color="#2563eb", lw=0.45, dash=[5.5, 2.0, 1.3, 2.0])
        for yb in (p1[1] - bubble_r, p2[1] + bubble_r):
            g1.draw_circle(ctx, p1[0], yb, bubble_r, fill="#eff6ff", stroke="#1d4ed8", lw=0.8)
            g1.draw_text(ctx, aid, p1[0], yb + bubble_r * 0.36, size_pt=bubble_r * 1.08, bold=True, color="#1d4ed8", align="center")

    for zid, az in axes_z:
        p1 = tr.pt(x_left, az)
        p2 = tr.pt(x_right, az)
        g1.draw_line(ctx, p1[0], p1[1], p2[0], p2[1], color="#dc2626", lw=0.45, dash=[5.5, 2.0, 1.3, 2.0])
        for xb in (p1[0] - bubble_r, p2[0] + bubble_r):
            g1.draw_circle(ctx, xb, p1[1], bubble_r, fill="#fef2f2", stroke="#b91c1c", lw=0.8)
            g1.draw_text(ctx, zid, xb, p1[1] + bubble_r * 0.36, size_pt=bubble_r * 1.08, bold=True, color="#b91c1c", align="center")

    if show_dims:
        y_ref = tr.pt(0, 0)[1]
        y_d1 = tr.pt(0, -0.92)[1]
        y_d2 = tr.pt(0, -1.24)[1]
        g1.draw_dim_h(ctx, tr.pt(0.11, 0)[0], tr.pt(4.23, 0)[0], y_d1, "4.120", "#1d4ed8", y_ref, dim_font)
        g1.draw_dim_h(ctx, tr.pt(4.23, 0)[0], tr.pt(7.18, 0)[0], y_d1, "2.950", "#1d4ed8", y_ref, dim_font)
        g1.draw_dim_h(ctx, tr.pt(7.18, 0)[0], tr.pt(11.17, 0)[0], y_d1, "3.990", "#1d4ed8", y_ref, dim_font)
        g1.draw_dim_h(ctx, tr.pt(11.17, 0)[0], tr.pt(12.00, 0)[0], y_d1, "830", "#1d4ed8", y_ref, dim_font)
        g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(12.00, 0)[0], y_d2, "TỔNG CHIỀU DÀI ĐẤT: 12.000 mm", "#0f172a", y_ref, dim_font + 0.3)

        x_ref = tr.pt(0, 0)[0]
        x_d1 = tr.pt(-0.82, 0)[0]
        x_d2 = tr.pt(-1.18, 0)[0]
        g1.draw_dim_v(ctx, x_d1, tr.pt(0, 0.11)[1], tr.pt(0, 4.20)[1], "4.090 (B–A)", "#b91c1c", x_ref, dim_font - 0.1)
        if show_balc_dim:
            g1.draw_dim_v(ctx, x_d1, tr.pt(0, 4.31)[1], tr.pt(0, 5.21)[1], "BC 900", "#15803d", x_ref, dim_font - 0.2)
        g1.draw_dim_v(ctx, x_d2, tr.pt(0, 0.00)[1], tr.pt(0, 4.31)[1], "4.310", "#0f172a", x_ref, dim_font)


def _draw_level_mark(ctx, x, y, elev_text, side="left", color="#0f172a", size_pt=3.9):
    """Ký hiệu cao độ chuẩn TCVN (tam giác ngược + gạch ngang + số mét)."""
    sgn = -1 if side == "left" else 1
    g1.draw_poly(ctx, [(x, y), (x - 2.6, y - 3.0), (x + 2.6, y - 3.0)], fill="#ffffff", stroke=color, lw=0.65)
    g1.draw_line(ctx, x, y - 3.0, x + sgn * 18.0, y - 3.0, color=color, lw=0.55)
    tx = x + sgn * 2.5
    g1.draw_text(ctx, elev_text, tx, y - 4.0, size_pt=size_pt, bold=True, color=color,
                 align="right" if side == "left" else "left")


def _draw_stirrup_rect(ctx, x, y, w, h, stroke="#2563eb", lw=1.0, hook_corner="tr", hook_len=4.2):
    """Vẽ khung thép đai chữ nhật có bo góc và móc uốn 135° neo vào lõi bê tông."""
    r = min(2.4, w * 0.14, h * 0.14)
    g1.draw_round_rect(ctx, x, y, w, h, r, fill=None, stroke=stroke, lw=lw)
    if hook_corner == "tr":
        hx, hy = x + w - r * 0.65, y + r * 0.65
        g1.draw_line(ctx, hx, hy, hx - hook_len * 0.72, hy + hook_len * 0.72, stroke, lw)
        g1.draw_line(ctx, hx + 0.9, hy + 0.9, hx + 0.9 - hook_len * 0.72, hy + 0.9 + hook_len * 0.72, stroke, lw)
    elif hook_corner == "tl":
        hx, hy = x + r * 0.65, y + r * 0.65
        g1.draw_line(ctx, hx, hy, hx + hook_len * 0.72, hy + hook_len * 0.72, stroke, lw)
        g1.draw_line(ctx, hx - 0.9, hy + 0.9, hx - 0.9 + hook_len * 0.72, hy + 0.9 + hook_len * 0.72, stroke, lw)


def _draw_rebar_hook_h(ctx, x1, x2, y, hook_dir="down", hook_len=4.5, color="#dc2626", lw=1.15):
    sgn = 1 if hook_dir == "down" else -1
    g1.draw_line(ctx, x1, y, x2, y, color, lw)
    g1.draw_line(ctx, x1, y, x1, y + sgn * hook_len, color, lw)
    g1.draw_line(ctx, x2, y, x2, y + sgn * hook_len, color, lw)


def _draw_rebar_hook_v(ctx, x, y1, y2, hook_dir="right", hook_len=4.5, color="#0284c7", lw=1.05):
    sgn = 1 if hook_dir == "right" else -1
    g1.draw_line(ctx, x, y1, x, y2, color, lw)
    g1.draw_line(ctx, x, y1, x + sgn * hook_len, y1, color, lw)
    g1.draw_line(ctx, x, y2, x + sgn * hook_len, y2, color, lw)


def _draw_rebar_circle_num(ctx, x, y, num, bg="#ffffff", fg="#0f172a", r=3.1):
    g1.draw_circle(ctx, x, y, r, fill=bg, stroke=fg, lw=0.65)
    g1.draw_text(ctx, str(num), x, y + r * 0.36, size_pt=r * 1.18, bold=True, color=fg, align="center")


def _draw_beam_section(ctx, cx, cy, box_w, box_h, b_mm, h_mm, title, sub_tcvn,
                       top_bars, bot_bars, side_bars=0, top_lbl="", bot_lbl="",
                       side_lbl="", stirrup_lbl="", cover_mm=25, is_warn=False,
                       accent="#0f172a", fill_conc="#f1f5f9", bar_r=2.15):
    """Vẽ 1 mặt cắt ngang dầm chuẩn CAD với đúng chấm thép, đai móc 135°, kích thước b×h và nhãn thép."""
    # Tự tỷ lệ giữ đúng dáng b×h trong hộp box_w × box_h
    sc = min((box_w - 22.0) / b_mm, (box_h - 32.0) / h_mm)
    rw = b_mm * sc
    rh = h_mm * sc
    rx = cx - rw * 0.5
    ry = cy - rh * 0.5 + 1.5

    # Hộp nền nhẹ
    border_c = "#dc2626" if is_warn else "#cbd5e1"
    g1.draw_rect_box(ctx, cx - box_w * 0.5, cy - box_h * 0.5, box_w, box_h,
                     fill="#fff5f5" if is_warn else "#f8fafc", stroke=border_c, lw=0.8 if is_warn else 0.55)
    # Tiêu đề mặt cắt
    g1.draw_text(ctx, title, cx, cy - box_h * 0.5 + 7.2, size_pt=4.4, bold=True,
                 color="#b91c1c" if is_warn else accent, align="center", max_w_pt=box_w - 5.0)
    if sub_tcvn:
        g1.draw_text(ctx, sub_tcvn, cx, cy - box_h * 0.5 + 12.2, size_pt=3.45, bold=is_warn,
                     color="#dc2626" if is_warn else "#475569", align="center", max_w_pt=box_w - 5.0)

    # Khối bê tông + đai + móc 135°
    g1.draw_rect_box(ctx, rx, ry, rw, rh, fill=fill_conc, stroke="#0f172a", lw=0.95)
    cov = max(2.8, cover_mm * sc)
    _draw_stirrup_rect(ctx, rx + cov, ry + cov, rw - 2 * cov, rh - 2 * cov,
                       stroke="#dc2626" if is_warn else "#2563eb", lw=0.95, hook_corner="tr", hook_len=4.0)

    # Cốt thép lớp trên
    r_dot = max(1.4, min(bar_r, rw * 0.08))
    inset = cov + r_dot + 0.55
    if top_bars > 0:
        for i in range(top_bars):
            px = rx + rw * 0.5 if top_bars == 1 else (rx + inset + (rw - 2 * inset) * i / (top_bars - 1))
            g1.draw_circle(ctx, px, ry + inset, r_dot, fill="#b91c1c", stroke="#7f1d1d", lw=0.4)
    # Cốt thép lớp dưới
    if bot_bars > 0:
        for i in range(bot_bars):
            px = rx + rw * 0.5 if bot_bars == 1 else (rx + inset + (rw - 2 * inset) * i / (bot_bars - 1))
            g1.draw_circle(ctx, px, ry + rh - inset, r_dot, fill="#1d4ed8", stroke="#1e3a8a", lw=0.4)
    # Cốt giá / chống xoắn giữa 2 sườn
    if side_bars >= 2:
        g1.draw_circle(ctx, rx + inset, ry + rh * 0.5, r_dot * 0.85, fill="#0f766e", stroke="#134e4a", lw=0.35)
        g1.draw_circle(ctx, rx + rw - inset, ry + rh * 0.5, r_dot * 0.85, fill="#0f766e", stroke="#134e4a", lw=0.35)

    # Kích thước b (dưới) & h (phải)
    g1.draw_text(ctx, f"{b_mm}", cx, ry + rh + 5.6, size_pt=3.6, bold=True, color="#0f172a", align="center")
    g1.draw_line(ctx, rx, ry + rh + 2.2, rx + rw, ry + rh + 2.2, "#475569", 0.45)
    g1.draw_line(ctx, rx, ry + rh + 1.0, rx, ry + rh + 3.4, "#475569", 0.55)
    g1.draw_line(ctx, rx + rw, ry + rh + 1.0, rx + rw, ry + rh + 3.4, "#475569", 0.55)

    ctx.save()
    ctx.translate(rx + rw + 5.8, ry + rh * 0.5)
    ctx.rotate(-math.pi / 2)
    g1.draw_text(ctx, f"{h_mm}", 0, 0.8, size_pt=3.6, bold=True, color="#0f172a", align="center")
    ctx.restore()
    g1.draw_line(ctx, rx + rw + 2.2, ry, rx + rw + 2.2, ry + rh, "#475569", 0.45)
    g1.draw_line(ctx, rx + rw + 1.0, ry, rx + rw + 3.4, ry, "#475569", 0.55)
    g1.draw_line(ctx, rx + rw + 1.0, ry + rh, rx + rw + 3.4, ry + rh, "#475569", 0.55)

    # Ghi chú thép trên / giá / dưới / đai bên trái & dưới
    lx = rx - 2.6
    if top_lbl:
        g1.draw_text(ctx, top_lbl, lx, ry + inset + 1.0, size_pt=3.35, bold=True, color="#b91c1c", align="right", max_w_pt=box_w * 0.40 - 4)
    if side_lbl:
        g1.draw_text(ctx, side_lbl, lx, ry + rh * 0.5 + 1.0, size_pt=3.15, bold=True, color="#0f766e", align="right", max_w_pt=box_w * 0.40 - 4)
    if bot_lbl:
        g1.draw_text(ctx, bot_lbl, lx, ry + rh - inset + 1.1, size_pt=3.35, bold=True, color="#1d4ed8", align="right", max_w_pt=box_w * 0.40 - 4)
    if stirrup_lbl:
        g1.draw_text(ctx, stirrup_lbl, cx, cy + box_h * 0.5 - 3.0, size_pt=3.35, bold=True,
                     color="#334155", align="center", max_w_pt=box_w - 4.0)


# =============================================================================
# TỜ 1: KC2-01 — MẶT BẰNG KẾT CẤU ĐỊNH VỊ CỘT, HỆ DẦM SÀN T2 & KHUNG TÉC 1500L
# =============================================================================
def build_kc2_sheet_1_plan(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KC2-01",
        "MẶT BẰNG KẾT CẤU ĐỊNH VỊ CỘT, HỆ DẦM SÀN TẦNG 2 (+3,600) & KHUNG ĐỠ TÉC 1500L",
        "Đồng bộ Mô hình 3D · BT B20 (M250) · CB400-V / CB300-V / CB240-T · TCVN 5574:2018 · TCVN 2737:2023 · TCVN 4453:1995 · Đã khóa góc vát 45°",
        1, 4,
    )

    tr = g1.PlanTransform(ox_mm=28.0, oy_mm=43.0, scale_mm_per_m=17.4)

    # 1. Đường bao sàn trong nhà (+3,600) & Ban công hạ cốt -55mm (+3,545)
    balc_poly = [
        tr.pt(0.0, 4.31), tr.pt(7.99, 4.31), tr.pt(12.00, 0.30),
        tr.pt(12.00, 1.573), tr.pt(8.363, 5.21), tr.pt(0.0, 5.21),
    ]
    g1.draw_poly(ctx, balc_poly, fill="#f0fdf4", stroke="#15803d", lw=0.75, dash=[4, 2.2], close=True)

    floor_poly = [
        tr.pt(0.0, 0.0), tr.pt(12.00, 0.0), tr.pt(12.00, 0.30),
        tr.pt(7.99, 4.31), tr.pt(0.0, 4.31),
    ]
    g1.draw_poly(ctx, floor_poly, fill="#fffdf7", stroke="#334155", lw=0.75, close=True)

    # 2. Lưới trục + dim
    _draw_grid_axes(ctx, tr, z_top=-0.52, z_bot=5.32, x_left=-0.42, x_right=12.40,
                    show_dims=True, dim_font=4.9, bubble_r=5.0, show_balc_dim=True)

    # 3. Ô khoét lỗ cầu thang chữ L (gạch chéo mảnh)
    hole_pts = [
        tr.pt(4.34, 0.14), tr.pt(6.20, 0.14), tr.pt(6.20, 2.58),
        tr.pt(5.27, 2.58), tr.pt(5.27, 1.26), tr.pt(4.34, 1.26),
    ]
    g1.draw_poly(ctx, hole_pts, fill="#fef2f2", stroke="#be123c", lw=0.7, close=True)
    # Gạch chéo chữ X bên trong ô lỗ thang
    g1.draw_line(ctx, tr.pt(4.34, 0.14)[0], tr.pt(4.34, 0.14)[1], tr.pt(6.20, 1.26)[0], tr.pt(6.20, 1.26)[1], "#e11d48", 0.45, dash=[2.5, 1.5])
    g1.draw_line(ctx, tr.pt(6.20, 0.14)[0], tr.pt(6.20, 0.14)[1], tr.pt(4.34, 1.26)[0], tr.pt(4.34, 1.26)[1], "#e11d48", 0.45, dash=[2.5, 1.5])
    g1.draw_line(ctx, tr.pt(5.27, 1.26)[0], tr.pt(5.27, 1.26)[1], tr.pt(6.20, 2.58)[0], tr.pt(6.20, 2.58)[1], "#e11d48", 0.45, dash=[2.5, 1.5])
    g1.draw_line(ctx, tr.pt(6.20, 1.26)[0], tr.pt(6.20, 1.26)[1], tr.pt(5.27, 2.58)[0], tr.pt(5.27, 2.58)[1], "#e11d48", 0.45, dash=[2.5, 1.5])

    # 4. Hệ dầm sàn Tầng 2 (+3,600) — phân màu rõ từng loại dầm
    # 4a) Dầm khung chính chu vi 220×440 (cam đậm)
    main_c = ("#fed7aa", "#c2410c", 0.75)
    g1.draw_poly(ctx, [tr.pt(0, 0), tr.pt(12.00, 0), tr.pt(11.77, 0.22), tr.pt(0.22, 0.22)],
                 fill=main_c[0], stroke=main_c[1], lw=main_c[2])  # DC-B
    g1.draw_poly(ctx, [tr.pt(0, 0), tr.pt(0.22, 0.22), tr.pt(0.22, 4.09), tr.pt(0, 4.31)],
                 fill=main_c[0], stroke=main_c[1], lw=main_c[2])  # DC1
    g1.draw_poly(ctx, [tr.pt(0, 4.31), tr.pt(0.22, 4.09), tr.pt(7.94, 4.09), tr.pt(8.05, 4.31)],
                 fill=main_c[0], stroke=main_c[1], lw=main_c[2])  # DC-A
    g1.draw_poly(ctx, [tr.pt(8.05, 4.31), tr.pt(7.94, 4.09), tr.pt(11.69, 0.34), tr.pt(11.77, 0.34),
                       tr.pt(11.77, 0.22), tr.pt(12.00, 0.00), tr.pt(12.00, 0.34)],
                 fill="#fecaca", stroke="#b91c1c", lw=0.9)  # DC-Vát (cảnh báo xoắn 45°)

    # 4b) Dầm khung ngang chính trong nhà 220×400 (DC2, DC3)
    _draw_beam_strip(ctx, tr, 4.23, 0.22, 4.23, 4.09, 0.22, "#fdba74", "#c2410c", 0.7)
    _draw_beam_strip(ctx, tr, 7.18, 0.22, 7.18, 4.09, 0.22, "#fdba74", "#c2410c", 0.7)

    # 4c) Dầm phụ trong nhà & bo lỗ cầu thang (vàng nhạt)
    _draw_beam_strip(ctx, tr, 2.85, 0.22, 2.85, 4.09, 0.20, "#fef08a", "#a16207", 0.65)   # DP-WC1
    _draw_beam_strip(ctx, tr, 2.95, 2.06, 4.12, 2.06, 0.20, "#fef08a", "#a16207", 0.65)   # DP-WC1B
    _draw_beam_strip(ctx, tr, 6.26, 0.22, 6.26, 4.09, 0.22, "#fef08a", "#a16207", 0.65)   # DP-T2A
    _draw_beam_strip(ctx, tr, 4.34, 2.67, 6.15, 2.67, 0.18, "#fde68a", "#b45309", 0.65)   # DP-T2B
    _draw_beam_strip(ctx, tr, 4.34, 1.34, 5.13, 1.34, 0.16, "#fde68a", "#b45309", 0.6)    # DP-MG
    _draw_beam_strip(ctx, tr, 5.05, 1.42, 5.05, 2.58, 0.16, "#fde68a", "#b45309", 0.6)    # DP-TH

    # 4d) Hệ dầm công-xôn & bo ban công (xanh lá)
    _draw_beam_strip(ctx, tr, 0.11, 4.31, 0.11, 5.06, 0.22, "#bbf7d0", "#15803d", 0.65)   # CX-1
    _draw_beam_strip(ctx, tr, 4.23, 4.31, 4.23, 5.06, 0.22, "#bbf7d0", "#15803d", 0.65)   # CX-2
    _draw_beam_strip(ctx, tr, 7.18, 4.31, 7.18, 5.06, 0.22, "#bbf7d0", "#15803d", 0.65)   # CX-3
    _draw_beam_strip(ctx, tr, 10.02, 2.28, 10.60, 2.86, 0.22, "#bbf7d0", "#15803d", 0.65) # CX-V1
    # CX-A
    g1.draw_poly(ctx, [tr.pt(8.050, 4.31), tr.pt(9.051, 4.31), tr.pt(9.271, 4.09), tr.pt(8.269, 4.09)],
                 fill="#bbf7d0", stroke="#15803d", lw=0.65)
    # CX-V2 (nhịp đeo đối trọng trong + vươn ngoài)
    g1.draw_poly(ctx, [tr.pt(10.447, 0.22), tr.pt(10.759, 0.22), tr.pt(11.284, 0.746), tr.pt(11.129, 0.901)],
                 fill="#86efac", stroke="#166534", lw=0.65)
    g1.draw_poly(ctx, [tr.pt(11.286, 1.058), tr.pt(11.441, 0.902), tr.pt(11.850, 1.311), tr.pt(11.850, 1.511), tr.pt(11.794, 1.567)],
                 fill="#86efac", stroke="#166534", lw=0.65)
    # Dầm bo viền ngoài DB-BC1 & DB-BC2 (150×250)
    g1.draw_poly(ctx, [tr.pt(0.00, 5.21), tr.pt(8.363, 5.21), tr.pt(8.301, 5.06), tr.pt(0.00, 5.06)],
                 fill="#dcfce7", stroke="#166534", lw=0.65)
    g1.draw_poly(ctx, [tr.pt(8.363, 5.21), tr.pt(12.00, 1.573), tr.pt(12.00, 0.34), tr.pt(11.85, 0.34),
                       tr.pt(11.85, 1.511), tr.pt(8.301, 5.06)],
                 fill="#dcfce7", stroke="#166534", lw=0.65)

    # 4e) Bản sàn đỡ Téc 1500L trên nóc WC P1 (+5,880 → +6,000, mở rộng 1.600×2.100) + Khung dầm DT-1..4 nét đứt tím
    tp_p1, tp_p2 = tr.pt(2.74, 0.05), tr.pt(4.34, 2.15)
    g1.draw_rect_box(ctx, tp_p1[0], tp_p1[1], tp_p2[0] - tp_p1[0], tp_p2[1] - tp_p1[1],
                     fill="#ede9fe", stroke="#6d28d9", lw=0.8, dash=[3.5, 1.8], alpha=0.58)
    _draw_beam_strip(ctx, tr, 2.76, 2.06, 4.32, 2.06, 0.18, "#ddd6fe", "#5b21b6", 0.65, dash=[2.2, 1.2])  # DT-1
    _draw_beam_strip(ctx, tr, 2.76, 0.11, 4.32, 0.11, 0.18, "#ddd6fe", "#5b21b6", 0.65, dash=[2.2, 1.2])  # DT-2
    _draw_beam_strip(ctx, tr, 2.85, 0.20, 2.85, 1.97, 0.18, "#ddd6fe", "#5b21b6", 0.65, dash=[2.2, 1.2])  # DT-3
    _draw_beam_strip(ctx, tr, 4.23, 0.20, 4.23, 1.97, 0.18, "#ddd6fe", "#5b21b6", 0.65, dash=[2.2, 1.2])  # DT-4

    # 5. Cột chính C1..C7 (220×220), Cột góc CB1–CB2 (220×220) & Trụ đỡ Téc CB4–CB6 (180×180)
    for code, cx, cz, _, _ in MAIN_COLS:
        p1, p2 = tr.pt(cx - 0.11, cz - 0.11), tr.pt(cx + 0.11, cz + 0.11)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#dc2626", stroke="#450a0a", lw=0.7)
    for code, cx, cz, _, _ in CORNER_COLS:
        p1, p2 = tr.pt(cx - 0.11, cz - 0.11), tr.pt(cx + 0.11, cz + 0.11)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#ea580c", stroke="#7c2d12", lw=0.7)
    for code, cx, cz in TANK_PIERS:
        p1, p2 = tr.pt(cx - 0.09, cz - 0.09), tr.pt(cx + 0.09, cz + 0.09)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#6d28d9", stroke="#2e1065", lw=0.7)

    # 5b. 6 Trụ BTCT ban công trên DB-BC1/2 & CX-1/A/V2: 3 trụ góc TG-1..3 + 3 trụ giữa nhịp TB-BC1..3 (150×150, lõi 130×130)
    def _rot_sq_pts(cx, cz, half_m, ang_rad):
        ca, sa = math.cos(ang_rad), math.sin(ang_rad)
        corners = [(-half_m, -half_m), (half_m, -half_m), (half_m, half_m), (-half_m, half_m)]
        return [tr.pt(cx + dx * ca + dz * sa, cz - dx * sa + dz * ca) for dx, dz in corners]

    for px_g, pz_g, ang_g, gid, lx_g, lz_g, al_g in [
        (0.14, 5.13, 0.0, "TG-1 (150²)", 0.26, 4.96, "left"),
        (8.32, 5.13, math.pi / 8.0, "TG-2 (150²)", 8.14, 4.96, "right"),
        (11.88, 1.57, math.pi / 4.0, "TG-3 (150²)", 11.70, 1.66, "right"),
    ]:
        g1.draw_poly(ctx, _rot_sq_pts(px_g, pz_g, 0.075, ang_g), fill="#fb923c", stroke="#9a3412", lw=0.75, close=True)
        g1.draw_poly(ctx, _rot_sq_pts(px_g, pz_g, 0.065, ang_g), fill=None, stroke="#7c2d12", lw=0.4, close=True)
        g1.draw_text(ctx, gid, *tr.pt(lx_g, lz_g), 2.95, True, "#9a3412", al_g)

    for px_b, pz_b, bid in [(2.64, 5.13, "TB-BC1"), (5.82, 5.13, "TB-BC2")]:
        g1.draw_poly(ctx, _rot_sq_pts(px_b, pz_b, 0.075, 0.0), fill="#fb923c", stroke="#9a3412", lw=0.75, close=True)
        g1.draw_poly(ctx, _rot_sq_pts(px_b, pz_b, 0.065, 0.0), fill=None, stroke="#7c2d12", lw=0.4, close=True)
        g1.draw_text(ctx, f"{bid} (150²)", *tr.pt(px_b, 4.96), 3.05, True, "#9a3412", "center")
    # Trụ BTCT TB-BC3 xoay 45° tại mặt tiền vát (10,0878; 3,3622)
    g1.draw_poly(ctx, _rot_sq_pts(10.0878, 3.3622, 0.075, math.pi / 4.0), fill="#fb923c", stroke="#9a3412", lw=0.75, close=True)
    g1.draw_poly(ctx, _rot_sq_pts(10.0878, 3.3622, 0.065, math.pi / 4.0), fill=None, stroke="#7c2d12", lw=0.4, close=True)
    g1.draw_text(ctx, "TB-BC3 (150²)", *tr.pt(9.86, 3.24), 2.95, True, "#9a3412", "right")

    # Nhãn cột (đặt lệch thông minh tránh đè dầm)
    col_lbls = [
        ("C1 (220²)", 0.34, 0.44, "left", "#991b1b"),
        ("C2 (220²)", 0.34, 3.92, "left", "#991b1b"),
        ("C3 (220²)", 4.46, 0.44, "left", "#991b1b"),
        ("C4 (220²)", 4.46, 3.92, "left", "#991b1b"),
        ("C5 (220²)", 7.36, 0.44, "left", "#991b1b"),
        ("C6 (220²)", 7.32, 3.92, "left", "#991b1b"),
        ("C7 (220²)", 11.17, 0.46, "center", "#991b1b"),
        ("CB1", 8.10, 4.54, "left", "#9a3412"),
        ("CB2", 11.88, -0.06, "right", "#9a3412"),
        ("CB5 (180²)", 2.68, 0.44, "right", "#4c1d95"),
        ("CB4 (180²)", 2.66, 2.02, "right", "#4c1d95"),
        ("CB6 (180²)", 4.02, 1.88, "right", "#4c1d95"),
    ]
    for txt, lx, lz, al, col in col_lbls:
        px, py = tr.pt(lx, lz)
        g1.draw_text(ctx, txt, px, py, size_pt=3.6, bold=True, color=col, align=al)

    # 6. Nhãn dầm đầy đủ mã hiệu & tiết diện (khớp 100% 3D)
    g1.draw_text(ctx, "DC-B 220×440", *tr.pt(1.90, 0.14), 3.7, True, "#9a3412", "center")
    g1.draw_text(ctx, "DC-B 220×440", *tr.pt(9.10, 0.14), 3.7, True, "#9a3412", "center")
    g1.draw_text(ctx, "DC-A 220×440", *tr.pt(1.38, 4.24), 3.6, True, "#9a3412", "center")
    g1.draw_text(ctx, "DC-A", *tr.pt(5.70, 4.24), 3.6, True, "#9a3412", "center")
    g1.draw_text(ctx, "DC1 220×440", tr.pt(0.32, 2.25)[0], tr.pt(0.32, 2.25)[1], 3.55, True, "#9a3412", "left")
    g1.draw_text(ctx, "DC2 220×400", tr.pt(4.42, 3.30)[0], tr.pt(4.42, 3.30)[1], 3.4, True, "#9a3412", "left")
    g1.draw_text(ctx, "DC3 220×400", tr.pt(7.35, 2.40)[0], tr.pt(7.35, 2.40)[1], 3.4, True, "#9a3412", "left")
    g1.draw_text(ctx, "DP-WC1 (200×350)", *tr.pt(2.68, 3.12), 3.35, True, "#854d0e", "right")
    g1.draw_text(ctx, "DP-WC1B", *tr.pt(3.54, 2.26), 3.25, True, "#854d0e", "center")
    g1.draw_text(ctx, "DP-T2A (220×350)", *tr.pt(6.42, 3.30), 3.25, True, "#854d0e", "left")
    g1.draw_text(ctx, "DP-T2B (180×300)", *tr.pt(5.28, 2.86), 3.25, True, "#92400e", "center")
    g1.draw_text(ctx, "DP-MG 160×220", *tr.pt(4.74, 1.54), 2.95, True, "#92400e", "center")
    g1.draw_text(ctx, "DP-TH", *tr.pt(5.22, 2.08), 2.95, True, "#92400e", "left")

    # Nhãn DC-Vát xoay dọc 45°
    pv_lbl = tr.pt(9.88, 2.20)
    ctx.save()
    ctx.translate(pv_lbl[0], pv_lbl[1])
    ctx.rotate(-math.pi / 4)
    g1.draw_text(ctx, "DC-Vát 220×440 (Xoắn 45°)", 0, -2.6, 3.55, True, "#b91c1c", "center")
    ctx.restore()

    # Nhãn Công-xôn & Dầm bo ban công
    g1.draw_text(ctx, "CX-1", *tr.pt(0.32, 4.76), 3.2, True, "#166534", "left")
    g1.draw_text(ctx, "CX-2", *tr.pt(4.42, 4.76), 3.2, True, "#166534", "left")
    g1.draw_text(ctx, "CX-3", *tr.pt(7.38, 4.76), 3.2, True, "#166534", "left")
    g1.draw_text(ctx, "CX-A", *tr.pt(8.88, 4.24), 3.15, True, "#166534", "center")
    g1.draw_text(ctx, "CX-V1", *tr.pt(10.50, 2.52), 3.1, True, "#166534", "left")
    g1.draw_text(ctx, "CX-V2 (Đối trọng)", *tr.pt(10.85, 0.90), 2.95, True, "#166534", "right")
    g1.draw_text(ctx, "DB-BC1 150×250", *tr.pt(1.48, 5.16), 3.15, True, "#14532d", "center")
    g1.draw_text(ctx, "DB-BC2 150×250", *tr.pt(10.88, 3.52), 3.15, True, "#14532d", "left")

    # Nhãn ô sàn & cốt cao độ
    g1.draw_text(ctx, "SÀN PHÒNG 1", *tr.pt(1.48, 1.85), 4.0, True, "#334155", "center")
    g1.draw_text(ctx, "hs=120 · Cốt +3,600", *tr.pt(1.48, 2.20), 3.35, False, "#475569", "center")
    g1.draw_text(ctx, "SÀN TÉC 1500L", *tr.pt(3.54, 0.92), 3.55, True, "#5b21b6", "center")
    g1.draw_text(ctx, "DT-1..4 · 180×250", *tr.pt(3.54, 1.24), 3.1, True, "#6d28d9", "center")
    g1.draw_text(ctx, "hs=120 · Cốt +6,000", *tr.pt(3.54, 1.54), 3.05, False, "#5b21b6", "center")
    g1.draw_text(ctx, "Ô LỖ THANG CHỮ L", *tr.pt(5.28, 0.62), 3.25, True, "#be123c", "center")
    g1.draw_text(ctx, "1860×2440/1120", *tr.pt(5.28, 0.92), 3.0, False, "#be123c", "center")
    g1.draw_text(ctx, "SÀN PHÒNG 2 (+3,600)", *tr.pt(8.62, 1.48), 3.7, True, "#334155", "center")
    g1.draw_text(ctx, "BAN CÔNG ĐUA 900 mm · CỐT +3,545 (Hạ -55 · hs=120 · dốc 2%)", *tr.pt(2.17, 4.69), 2.95, True, "#15803d", "center")

    # 7. Dấu cắt Mặt đứng Khung K1–K1 (dọc Trục B) & K2–K2 (ngang Trục 2) -> Xem KC2-03
    g1.draw_line(ctx, tr.pt(-0.20, 0.11)[0], tr.pt(-0.20, 0.11)[1] - 6.0, tr.pt(12.22, 0.11)[0], tr.pt(12.22, 0.11)[1] - 6.0, "#7c2d12", 0.55, dash=[5, 2, 1, 2])
    g1.draw_text(ctx, "K1–K1: Mặt đứng khung dọc (Xem KC2-03)", tr.pt(5.80, -0.32)[0], tr.pt(5.80, -0.32)[1], 3.35, True, "#7c2d12", "center")
    g1.draw_line(ctx, tr.pt(4.23, 0.00)[0] + 6.0, tr.pt(4.23, 0.00)[1], tr.pt(4.23, 5.25)[0] + 6.0, tr.pt(4.23, 5.25)[1], "#0f766e", 0.55, dash=[5, 2, 1, 2])
    g1.draw_text(ctx, "K2–K2", tr.pt(4.62, 5.42)[0], tr.pt(4.62, 5.42)[1], 3.1, True, "#0f766e", "left")

    # 8. 4 Cảnh báo đỏ [CẦN KỸ SƯ KIỂM TRA CHÉO] đặt tại 4 vùng thoáng (vẽ trước dim trụ để chữ dim không bị gạch ngang)
    g1.draw_leader_badge(ctx, *tr.pt(3.54, 1.82), 34.0 * MM, 146.6 * MM, "① [KT CHÉO] Sàn Téc 1500L (CB4–6 · DT1–4)", "#fef2f2", "#dc2626", "#b91c1c", 3.5)
    g1.draw_leader_badge(ctx, *tr.pt(5.68, 2.58), 99.0 * MM, 146.6 * MM, "② [KT CHÉO] Ô khoét lỗ thang (DP-T2B/TH)", "#fef2f2", "#dc2626", "#b91c1c", 3.5)
    g1.draw_leader_badge(ctx, *tr.pt(7.18, 4.92), 165.0 * MM, 146.6 * MM, "③ [KT CHÉO] Ban công & Công-xôn CX (neo 1,7m)", "#fef2f2", "#dc2626", "#b91c1c", 3.5)
    g1.draw_leader_badge(ctx, *tr.pt(10.05, 2.15), 229.0 * MM, 146.6 * MM, "④ [KT CHÉO] Dầm DC-Vát 45° (uốn + xoắn)", "#fef2f2", "#dc2626", "#b91c1c", 3.5)

    # Chuỗi dim ngang định vị khoảng cách trụ ban công mặt ngõ 8m & dim chéo 2 khoang mặt tiền vát 45°
    y_post_kc = 142.8 * MM
    y_post_ref_kc = tr.pt(0, 5.21)[1]
    g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(0.14, 0)[0], y_post_kc, "140", "#c2410c", y_post_ref_kc, 3.6)
    g1.draw_dim_h(ctx, tr.pt(0.14, 0)[0], tr.pt(2.64, 0)[0], y_post_kc, "2.500 (TB-BC1: x=2.640)", "#c2410c", y_post_ref_kc, 3.9)
    g1.draw_dim_h(ctx, tr.pt(2.64, 0)[0], tr.pt(5.82, 0)[0], y_post_kc, "3.180 (TB-BC2: x=5.820)", "#c2410c", y_post_ref_kc, 3.9)
    g1.draw_dim_h(ctx, tr.pt(5.82, 0)[0], tr.pt(8.32, 0)[0], y_post_kc, "2.500 (TG-2)", "#c2410c", y_post_ref_kc, 3.9)
    n_vat_kc = 0.70710678 * 0.34
    g1.draw_dim_aligned(
        ctx,
        tr.pt(8.32 + n_vat_kc, 5.13 + n_vat_kc),
        tr.pt(10.0878 + n_vat_kc, 3.3622 + n_vat_kc),
        "Vát 1: 2.500 (TB-BC3)",
        "#c2410c",
        tr.pt(8.32, 5.13),
        tr.pt(10.0878, 3.3622),
        font_pt=3.7,
        text_offset=5.6,
    )
    g1.draw_dim_aligned(
        ctx,
        tr.pt(10.0878 + n_vat_kc, 3.3622 + n_vat_kc),
        tr.pt(11.88 + n_vat_kc, 1.57 + n_vat_kc),
        "Vát 2: 2.535 (TG-3)",
        "#c2410c",
        tr.pt(10.0878, 3.3622),
        tr.pt(11.88, 1.57),
        font_pt=3.7,
        text_offset=5.6,
    )

    # 9. Hộp chú giải màu bên phải (x = 247..289.5 mm, y = 21..132 mm)
    lx, ly, lw, lh = 247.5 * MM, 22.0 * MM, 42.0 * MM, 111.0 * MM
    g1.draw_rect_box(ctx, lx, ly, lw, lh, fill="#f8fafc", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, lx, ly, lw, 6.0 * MM, fill="#0f172a", stroke="#0f172a", lw=0.6)
    g1.draw_text(ctx, "KÝ HIỆU KẾT CẤU T2", lx + lw * 0.5, ly + 4.1 * MM, 3.85, True, "#ffffff", "center")

    legend_items = [
        ("#dc2626", "#450a0a", "Cột chính C1–C7 (220×220)", "4Ø18 · Đai Ø8a100/150"),
        ("#ea580c", "#7c2d12", "Cột góc CB1, CB2 (220×220)", "4Ø18 · Xuống đế Hilti"),
        ("#6d28d9", "#2e1065", "Trụ Téc CB4–CB6 (180×180)", "4Ø14 · Đai Ø6a100/150"),
        ("#fed7aa", "#c2410c", "Dầm chính DC (220×440/400)", "3Ø18 trên/dưới · Ø8"),
        ("#fecaca", "#b91c1c", "Dầm DC-Vát 45° (220×440)", "3Ø20 · Đai kín xoắn a100"),
        ("#fef08a", "#a16207", "Dầm phụ DP (160–220×220–350)", "2–3Ø16/Ø14 · Đai treo"),
        ("#bbf7d0", "#15803d", "Công-xôn CX & DB-BC", "Trên 3Ø16 neo ≥1.700"),
        ("#ddd6fe", "#5b21b6", "Khung Téc DT-1..4 (+6,000)", "180×250 · Sàn dày 120"),
    ]
    for i, (fcol, scol, l1, l2) in enumerate(legend_items):
        iy = ly + (9.0 + i * 9.5) * MM
        g1.draw_rect_box(ctx, lx + 2.2 * MM, iy, 5.2 * MM, 4.0 * MM, fill=fcol, stroke=scol, lw=0.65)
        g1.draw_text(ctx, l1, lx + 8.5 * MM, iy + 2.0 * MM, 3.05, True, "#0f172a", "left", max_w_pt=32.0 * MM)
        g1.draw_text(ctx, l2, lx + 8.5 * MM, iy + 4.8 * MM, 2.8, False, "#475569", "left", max_w_pt=32.0 * MM)

    # Khối ghi chú TCVN nhanh trong hộp chú giải
    g1.draw_line(ctx, lx + 1.5 * MM, ly + 86.0 * MM, lx + lw - 1.5 * MM, ly + 86.0 * MM, "#94a3b8", 0.5)
    g1.draw_text(ctx, "LƯU Ý ĐỒNG BỘ MÔ HÌNH:", lx + 2.2 * MM, ly + 90.2 * MM, 3.1, True, "#0f766e", "left")
    mini_notes = [
        "• Đã bỏ hoàn toàn trụ CB3.",
        "• Giằng đỉnh GT (110×150)",
        "  đồng phẳng cột T2 +6,460.",
        "• Ban công 3D hiện đua 900.",
        "  (Nếu đua 1,10m: tăng neo",
        "  thép mũ ≥ 1.700 mm).",
        "• 6 trụ BC (TG-1..3 & TB-BC1..3",
        "  150²): lõi BT 130², 4Ø12 neo",
        "  CX/DB-BC + bản mã M12 ở TG.",
    ]
    for i, mn in enumerate(mini_notes):
        g1.draw_text(ctx, mn, lx + 2.2 * MM, ly + (92.6 + i * 2.10) * MM, 2.65, i == 0, "#334155", "left", max_w_pt=38.0 * MM)

    # 10. Dải dưới trang (TCVN + Giả định hiện trạng)
    g1.draw_a4_bottom_strip(
        ctx, "KC2-01", "MẶT BẰNG KẾT CẤU DẦM – CỘT TẦNG 2",
        "1. VẬT LIỆU, LỚP BẢO VỆ a0 & TẢI TRỌNG ĐẦU VÀO",
        [
            "• Bê tông B20 (M250): Rb=11,5 MPa; Rbt=0,90 MPa; Eb=27.500 MPa (TCVN 5574:2018).",
            "• Thép chịu lực chính: CB400-V (Rs=350 MPa) · Cấu tạo/giằng: CB300-V (Rs=260 MPa).",
            "• Thép đai tròn trơn (Ø6, Ø8): CB240-T (Rsw=170 MPa), bẻ móc 135° neo lõi BT.",
            "• Lớp bảo vệ a0 (TCVN 5574:2018 Đ.10.3.1, Bảng 19): Sàn trong nhà 20 mm; Cột & dầm",
            "  trong nhà 25 mm; Ban công, sàn WC, trụ & dầm đỡ Téc 25–30 mm; Đế móng ≥40 mm.",
            "• Tải trọng (TCVN 2737:2023 Bảng 4): BTCT 25 kN/m³ (γf=1,1); hoàn thiện 1,35 kN/m²;",
            "  tải phòng 1,5–3,0 kN/m²; cầu thang/sảnh 3,0 kN/m²; ban công 2,0–4,0 kN/m² (γf=1,3);",
            "  dải chậu cây 0,8–1,5 kN/m; Téc 1500L đầy nước + vỏ + khung ≈ 17,0 kN (~1,7 tấn).",
        ],
        "2. GIẢ ĐỊNH HIỆN TRẠNG & CẢNH BÁO KỸ SƯ (MỤC 7.4)",
        [
            "★ [CẦN KỸ SƯ KIỂM TRA CHÉO] 4 vị trí phức tạp đã gắn nhãn đỏ ①②③④ ở trên.",
            "• Giả định hiện trạng cần đối chiếu hồ sơ ép cọc thực tế trước khi đổ bê tông:",
            "  - Sức chịu tải 7 đài cọc ép DC1–DC4 & chiều sâu/đường kính cọc 200×200 đã thi công.",
            "  - Mác bê tông cổ cột & đường kính thực tế râu thép chờ C1–C7 (giả định 4Ø18).",
            "  - Khoan cấy hóa chất Hilti RE-500 cho 2 đế mở rộng GM-CB1/CB2 (chịu CB1 & CB2).",
            "  - Nâng Tầng 3 tương lai giả định 1 tầng thông thường (mặt sàn T3 +6,900, mái nhẹ).",
            "• Mọi thay đổi khẩu độ ban công (0,90 m ↔ 1,10 m) hoặc thêm tầng đều phải tính lại!",
            "• Ký hiệu mặt bằng đồng bộ 100% với userData.structMeta trên mô hình 3D.",
        ],
        bg1="#fffbeb", bd1="#d97706", bg2="#fef2f2", bd2="#dc2626",
    )


# =============================================================================
# TỜ 2: KC2-02 — MẶT BẰNG ĐAN SẮT SÀN TẦNG 2 (2 LỚP) & BAN CÔNG / LỖ THANG
# =============================================================================
def build_kc2_sheet_2_slab(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KC2-02",
        "MẶT BẰNG ĐAN SẮT SÀN TẦNG 2 (2 LỚP), BAN CÔNG CÔNG-XÔN, LỖ THANG & ĐAI TREO",
        "Thứ tự đan thép bắt buộc (TCVN 5574:2018 Đ.10.4) · Hạ cốt Ban công -55 mm · Neo thép mũ ≥ 1.700 mm · Chống nứt xiên 45° lỗ thang",
        2, 4,
    )

    # KHU VỰC A (BÊN TRÁI): MẶT BẰNG ĐAN SẮT SÀN TẦNG 2 (x = 7.5..184 mm, y = 20.5..150.5 mm)
    ax, ay, aw, ah = 7.5 * MM, 20.8 * MM, 177.0 * MM, 129.7 * MM
    g1.draw_rect_box(ctx, ax, ay, aw, ah, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, ax, ay, aw, 5.8 * MM, fill="#ecfeff", stroke="#0891b2", lw=0.6)
    g1.draw_text(ctx, "A. MẶT BẰNG ĐAN SẮT SÀN TẦNG 2 (hs=120mm · 2 LỚP) · SÀN TÉC 1500L (+6,000) · LỖ CẦU THANG",
                 ax + aw * 0.5, ay + 4.0 * MM, 4.15, True, "#0e7490", "center")

    tr = g1.PlanTransform(ox_mm=24.0, oy_mm=47.0, scale_mm_per_m=12.4)

    # Nền sàn ban công & trong nhà
    balc_poly = [
        tr.pt(0.0, 4.31), tr.pt(7.99, 4.31), tr.pt(12.00, 0.30),
        tr.pt(12.00, 1.573), tr.pt(8.363, 5.21), tr.pt(0.0, 5.21),
    ]
    g1.draw_poly(ctx, balc_poly, fill="#f0fdf4", stroke="#15803d", lw=0.7, close=True)
    floor_poly = [
        tr.pt(0.0, 0.0), tr.pt(12.00, 0.0), tr.pt(12.00, 0.30),
        tr.pt(7.99, 4.31), tr.pt(0.0, 4.31),
    ]
    g1.draw_poly(ctx, floor_poly, fill="#ffffff", stroke="#334155", lw=0.75, close=True)

    _draw_grid_axes(ctx, tr, z_top=-0.42, z_bot=5.55, x_left=-0.38, x_right=12.35,
                    show_dims=True, dim_font=4.1, bubble_r=4.1, show_balc_dim=True)

    # Vẽ nền dầm mảnh màu cam nhạt để thấy gối tựa của thép sàn
    for x1, z1, x2, z2, bw in [
        (0.11, 0.11, 11.88, 0.11, 0.22), (0.11, 4.20, 7.98, 4.20, 0.22),
        (0.11, 0.11, 0.11, 4.20, 0.22), (4.23, 0.11, 4.23, 4.20, 0.22),
        (7.18, 0.11, 7.18, 4.20, 0.22), (2.85, 0.11, 2.85, 4.20, 0.20),
        (6.26, 0.11, 6.26, 4.20, 0.22), (4.23, 2.67, 6.26, 2.67, 0.18),
        (4.23, 1.34, 5.10, 1.34, 0.16), (5.05, 1.34, 5.05, 2.67, 0.16),
        (2.85, 2.06, 4.23, 2.06, 0.20),
    ]:
        _draw_beam_strip(ctx, tr, x1, z1, x2, z2, bw, "#ffedd5", "#fdba74", 0.35)
    _draw_beam_strip(ctx, tr, 7.94, 4.20, 11.88, 0.22, 0.22, "#fee2e2", "#fca5a5", 0.35)

    # Ô lỗ thang chữ L
    hole_pts = [
        tr.pt(4.34, 0.14), tr.pt(6.20, 0.14), tr.pt(6.20, 2.58),
        tr.pt(5.27, 2.58), tr.pt(5.27, 1.26), tr.pt(4.34, 1.26),
    ]
    g1.draw_poly(ctx, hole_pts, fill="#fff1f2", stroke="#be123c", lw=0.75, close=True)
    # Thanh bo mép lỗ thang 2Ø14 + 4 bó thép xiên 45° (3Ø12 L=1.200)
    g1.draw_line(ctx, *tr.pt(4.30, 1.30), *tr.pt(5.30, 1.30), "#9f1239", 1.1)
    g1.draw_line(ctx, *tr.pt(5.24, 1.24), *tr.pt(5.24, 2.62), "#9f1239", 1.1)
    g1.draw_line(ctx, *tr.pt(4.30, 2.62), *tr.pt(6.24, 2.62), "#9f1239", 1.1)
    for (gx, gz, dx, dz) in [
        (4.34, 1.26, -0.55, 0.55),
        (5.27, 2.58, -0.50, 0.50),
        (6.20, 2.58, 0.52, 0.52),
        (6.20, 0.14, 0.45, 0.45),
    ]:
        for off in (-0.06, 0.0, 0.06):
            p1 = tr.pt(gx - dx * 0.45 + off, gz + dz * 0.45 + off)
            p2 = tr.pt(gx + dx * 0.65 + off, gz - dz * 0.65 + off)
            g1.draw_line(ctx, p1[0], p1[1], p2[0], p2[1], "#be123c", 0.9)

    # Cột
    for _, cx, cz, _, _ in MAIN_COLS:
        p1, p2 = tr.pt(cx - 0.11, cz - 0.11), tr.pt(cx + 0.11, cz + 0.11)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#475569", stroke="#0f172a", lw=0.45)

    # --- THANH THÉP LỚP DƯỚI (XANH DƯƠNG) ---
    # Phòng 1: Thanh ① phương ngắn (Z) đặt dưới cùng + Thanh ② phương dài (X) đặt trên
    p_x1 = tr.pt(1.15, 0.18)[0]
    _draw_rebar_hook_v(ctx, p_x1, tr.pt(1.15, 0.16)[1], tr.pt(1.15, 4.14)[1], "right", 3.6, "#1d4ed8", 1.15)
    _draw_rebar_circle_num(ctx, p_x1, tr.pt(1.15, 1.40)[1], 1, "#eff6ff", "#1d4ed8", 2.8)
    g1.draw_text(ctx, "Ø10a150", p_x1 + 3.8, tr.pt(1.15, 1.44)[1], 3.05, True, "#1d4ed8", "left")

    p_y2 = tr.pt(0.18, 2.28)[1]
    _draw_rebar_hook_h(ctx, tr.pt(0.16, 2.28)[0], tr.pt(2.78, 2.28)[0], p_y2, "up", 3.6, "#0284c7", 1.1)
    _draw_rebar_circle_num(ctx, tr.pt(1.55, 2.28)[0], p_y2, 2, "#f0f9ff", "#0369a1", 2.8)
    g1.draw_text(ctx, "Ø10a180 (trên ①)", tr.pt(1.55, 2.28)[0], p_y2 + 6.4, 2.95, True, "#0369a1", "center")

    # Khoang 2–DP-T2A dưới lỗ thang
    _draw_rebar_hook_v(ctx, tr.pt(4.85, 2.75)[0], tr.pt(4.85, 2.72)[1], tr.pt(4.85, 4.14)[1], "right", 3.0, "#1d4ed8", 1.05)
    _draw_rebar_hook_h(ctx, tr.pt(4.28, 3.38)[0], tr.pt(6.20, 3.38)[0], tr.pt(4.28, 3.38)[1], "up", 3.0, "#0284c7", 1.05)
    g1.draw_text(ctx, "① Ø10a150 / ② a180", tr.pt(5.25, 3.68)[0], tr.pt(5.25, 3.68)[1], 2.75, True, "#1e40af", "center")

    # Khoang Phòng 2
    _draw_rebar_hook_v(ctx, tr.pt(8.08, 0.22)[0], tr.pt(8.08, 0.20)[1], tr.pt(8.08, 3.88)[1], "right", 3.4, "#1d4ed8", 1.1)
    _draw_rebar_hook_h(ctx, tr.pt(7.24, 1.48)[0], tr.pt(10.55, 1.48)[0], tr.pt(7.24, 1.48)[1], "up", 3.4, "#0284c7", 1.1)
    _draw_rebar_circle_num(ctx, tr.pt(8.08, 1.10)[0], tr.pt(8.08, 1.10)[1], 1, "#eff6ff", "#1d4ed8", 2.7)
    _draw_rebar_circle_num(ctx, tr.pt(9.10, 1.48)[0], tr.pt(9.10, 1.48)[1], 2, "#f0f9ff", "#0369a1", 2.7)
    g1.draw_text(ctx, "① Ø10a150 (dưới)", tr.pt(8.18, 0.85)[0], tr.pt(8.18, 0.85)[1], 2.75, True, "#1d4ed8", "left")
    g1.draw_text(ctx, "② Ø10a180", tr.pt(9.15, 1.24)[0], tr.pt(9.15, 1.24)[1], 2.75, True, "#0369a1", "center")

    # --- THANH THÉP MŨ LỚP TRÊN BAN CÔNG (ĐỎ ĐẬM · NEO ≥ 1.700 mm VÀO TRONG!) ---
    # Mặt ngõ 8m: 3 thanh đại diện vuông góc dầm DC-A từ z=5.12 kéo neo vào trong đến z=2.50 (1,70m từ tim dầm DC-A)
    for bx_bar in (1.92, 3.45, 6.72):
        px_b = tr.pt(bx_bar, 0)[0]
        _draw_rebar_hook_v(ctx, px_b, tr.pt(bx_bar, 2.50)[1], tr.pt(bx_bar, 5.10)[1], "left", 3.2, "#dc2626", 1.25)
    _draw_rebar_circle_num(ctx, tr.pt(3.45, 3.55)[0], tr.pt(3.45, 3.55)[1], 3, "#fef2f2", "#dc2626", 2.8)
    g1.draw_text(ctx, "③ Mũ BC Ø12a150 (CB400-V)", tr.pt(2.58, 3.22)[0], tr.pt(2.58, 3.22)[1], 2.85, True, "#b91c1c", "center")
    # Dim chiều dài neo 1.700 mm từ dầm biên DC-A (z=4.20) vào sàn trong (z=2.50)
    g1.draw_dim_v(ctx, tr.pt(3.75, 0)[0], tr.pt(3.75, 2.50)[1], tr.pt(3.75, 4.20)[1], "Lneo ≥ 1.700", "#b91c1c", tr.pt(3.45, 2.50)[0], 3.35)

    # Thanh phân bố ④ trên ban công (dọc X)
    _draw_rebar_hook_h(ctx, tr.pt(0.18, 4.78)[0], tr.pt(8.22, 4.78)[0], tr.pt(0.18, 4.78)[1], "down", 3.0, "#ea580c", 1.0)
    _draw_rebar_circle_num(ctx, tr.pt(2.35, 4.78)[0], tr.pt(2.35, 4.78)[1], 4, "#fff7ed", "#c2410c", 2.65)
    g1.draw_text(ctx, "④ Phân bố Ø10a180 (CB300-V · dưới ③)", tr.pt(4.80, 4.98)[0], tr.pt(4.80, 4.98)[1], 2.85, True, "#c2410c", "center")

    # Mặt tiền vát 45°: 2 thanh mũ vuông góc DC-Vát kéo neo sâu ≥ 1.700 mm
    for s_off in (-1.2, 0.5):
        mx = 9.95 + s_off * 0.7071
        mz = 2.35 - s_off * 0.7071
        p_out = tr.pt(mx + 0.62 * 0.7071, mz + 0.62 * 0.7071)
        p_in = tr.pt(mx - 1.70 * 0.7071, mz - 1.70 * 0.7071)
        g1.draw_line(ctx, p_out[0], p_out[1], p_in[0], p_in[1], "#dc2626", 1.25)
        g1.draw_line(ctx, p_out[0], p_out[1], p_out[0] - 2.2, p_out[1] - 2.2, "#dc2626", 1.1)
        g1.draw_line(ctx, p_in[0], p_in[1], p_in[0] + 2.2, p_in[1] + 2.2, "#dc2626", 1.1)
    g1.draw_text(ctx, "③ Ø12a150 neo 1.700", *tr.pt(9.35, 3.65), 2.8, True, "#b91c1c", "left")

    # Sàn nóc WC P1 đỡ Téc 1500L (tô tím nét đứt)
    tp1, tp2 = tr.pt(2.74, 0.05), tr.pt(4.34, 2.15)
    g1.draw_rect_box(ctx, tp1[0], tp1[1], tp2[0] - tp1[0], tp2[1] - tp1[1],
                     fill="#ede9fe", stroke="#6d28d9", lw=0.75, dash=[2.8, 1.5], alpha=0.65)
    g1.draw_text(ctx, "SÀN TÉC 1500L", *tr.pt(3.54, 0.68), 3.0, True, "#4c1d95", "center")
    g1.draw_text(ctx, "hs=120 · 2 LỚP", *tr.pt(3.54, 0.98), 2.85, True, "#5b21b6", "center")
    g1.draw_text(ctx, "Ø10a120 CB400-V", *tr.pt(3.54, 1.28), 2.8, True, "#5b21b6", "center")
    g1.draw_text(ctx, "(Cốt +6,000)", *tr.pt(3.54, 1.58), 2.7, False, "#6d28d9", "center")

    # 04 lỗ chờ ống lồng Sleeve uPVC Ø90 xuyên bản sàn BTCT T2 (né 100% dầm) — Thoát Bếp mini & Lavabo P1/P2
    for sx, sz, slbl, ox_s, oy_s in [
        (0.66, 3.92, "SL1 Ø90", 0, -4.6),
        (4.03, 1.62, "SL2 Ø90", -12.5, 5.2),
        (8.62, 3.14, "SL3 Ø90", -1.5, -5.0),
        (6.42, 1.36, "SL4 Ø90", 12.0, 3.6),
    ]:
        psl = tr.pt(sx, sz)
        g1.draw_circle(ctx, psl[0], psl[1], 1.85, fill="#dcfce7", stroke="#15803d", lw=0.85)
        g1.draw_circle(ctx, psl[0], psl[1], 0.7, fill="#15803d", stroke=None)
        g1.draw_text(ctx, slbl, psl[0] + ox_s, psl[1] + oy_s, 2.35, True, "#15803d", "center")

    # Chú giải ngắn ngay trong góc dưới Khu A
    ly_leg = 119.5 * MM
    g1.draw_rect_box(ctx, ax + 2.0 * MM, ly_leg, aw - 4.0 * MM, 28.5 * MM, fill="#f8fafc", stroke="#cbd5e1", lw=0.55)
    leg_rows = [
        ("① Lớp dưới (phương ngắn Z — DƯỚI CÙNG):", "Ø10a150 CB400-V · Con kê bê tông a0=20 mm", "#1d4ed8"),
        ("② Lớp dưới (phương dài X — TRÊN ①):", "Ø10a180 CB400-V · Buộc dây thép đen 100% nút biên", "#0369a1"),
        ("③ Lớp trên / Thép mũ Ban công (TRÊN CÙNG):", "Ban công Ø12a150 CB400-V (neo ≥1.700); Sàn trong Ø10a150–180", "#b91c1c"),
        ("④ Lớp trên phân bố (DƯỚI ③):", "Ø10a180 CB300-V · Kê chân chó Ø10 @800×800 mm", "#c2410c"),
        ("★ Quanh ô lỗ cầu thang [CẦN KT CHÉO]:", "Bo mép 2Ø14 CB400-V + 4 bó xiên góc 45° (3Ø12 L=1.200 mm)", "#9f1239"),
        ("★ Nóc WC P2 (+6,080, dày 100 mm):", "Thép 1 lớp Ø8a150 CB300-V (2 phương) · Không đặt tải nặng", "#475569"),
    ]
    for i, (lt, rt, col) in enumerate(leg_rows):
        g1.draw_text(ctx, lt, ax + 4.0 * MM, ly_leg + (4.8 + i * 4.25) * MM, 3.25, True, col, "left")
        g1.draw_text(ctx, rt, ax + 78.0 * MM, ly_leg + (4.8 + i * 4.25) * MM, 3.2, False, "#1e293b", "left", max_w_pt=96.0 * MM)

    # KHU VỰC B (BÊN PHẢI): 3 CHI TIẾT PHÓNG TO (x = 186.5..289.5 mm)
    bx, bw = 186.5 * MM, 103.0 * MM

    # --- CHI TIẾT B1: THỨ TỰ ĐAN SẮT SÀN 2 LỚP + CHÂN CHÓ (y = 20.8..60.0 mm) ---
    b1y, b1h = 20.8 * MM, 39.2 * MM
    g1.draw_rect_box(ctx, bx, b1y, bw, b1h, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, bx, b1y, bw, 5.5 * MM, fill="#1e293b", stroke="#1e293b", lw=0.5)
    g1.draw_text(ctx, "B1. THỨ TỰ ĐAN SÀN 2 LỚP (hs=120mm) & CHÂN CHÓ", bx + bw * 0.5, b1y + 3.8 * MM, 3.9, True, "#ffffff", "center")

    sy0 = b1y + 12.0 * MM
    sh = 16.5 * MM
    # Ván khuôn đáy + con kê
    g1.draw_rect_box(ctx, bx + 9.0 * MM, sy0 + sh, bw - 18.0 * MM, 2.2 * MM, fill="#cbd5e1", stroke="#475569", lw=0.55)
    g1.draw_rect_box(ctx, bx + 9.0 * MM, sy0, bw - 18.0 * MM, sh, fill="#f1f5f9", stroke="#0f172a", lw=0.85)
    # Con kê bê tông 20mm
    for kx in (20.0, 52.0, 80.0):
        g1.draw_rect_box(ctx, bx + kx * MM, sy0 + sh - 2.6 * MM, 3.4 * MM, 2.6 * MM, fill="#94a3b8", stroke="#334155", lw=0.4)
    # Lớp dưới: ① (chấm xanh dưới cùng) + ② (thanh ngang trên ①)
    g1.draw_line(ctx, bx + 11.0 * MM, sy0 + sh - 4.4 * MM, bx + bw - 11.0 * MM, sy0 + sh - 4.4 * MM, "#0284c7", 1.2)
    for dx in range(15, 90, 9):
        g1.draw_circle(ctx, bx + dx * MM, sy0 + sh - 3.1 * MM, 1.35, fill="#1d4ed8", stroke="#1e3a8a", lw=0.35)
    # Thép chân chó Ø10 @800×800
    g1.draw_poly(ctx, [
        (bx + 42.0 * MM, sy0 + sh - 2.6 * MM),
        (bx + 47.0 * MM, sy0 + sh - 2.6 * MM),
        (bx + 49.0 * MM, sy0 + 4.3 * MM),
        (bx + 59.0 * MM, sy0 + 4.3 * MM),
        (bx + 61.0 * MM, sy0 + sh - 2.6 * MM),
        (bx + 66.0 * MM, sy0 + sh - 2.6 * MM),
    ], fill=None, stroke="#7c3aed", lw=1.25, close=False)
    # Lớp trên: ④ (thanh ngang dưới ③) + ③ (chấm đỏ trên cùng)
    g1.draw_line(ctx, bx + 11.0 * MM, sy0 + 4.4 * MM, bx + bw - 11.0 * MM, sy0 + 4.4 * MM, "#ea580c", 1.2)
    for dx in range(15, 90, 9):
        g1.draw_circle(ctx, bx + dx * MM, sy0 + 3.0 * MM, 1.45, fill="#dc2626", stroke="#7f1d1d", lw=0.35)

    g1.draw_dim_v(ctx, bx + 6.0 * MM, sy0, sy0 + sh, "120", "#0f172a", bx + 9.0 * MM, 3.6)
    g1.draw_text(ctx, "③ Lớp trên chịu lực (TRÊN CÙNG · a0=20–25)", bx + 10.0 * MM, sy0 - 1.8 * MM, 3.1, True, "#b91c1c", "left")
    g1.draw_text(ctx, "④ Phân bố trên (DƯỚI ③)", bx + 68.0 * MM, sy0 + 7.2 * MM, 2.95, True, "#c2410c", "left", max_w_pt=32.0 * MM)
    g1.draw_text(ctx, "Chân chó Ø10 @800", bx + 54.0 * MM, sy0 + 9.5 * MM, 2.95, True, "#6d28d9", "center")
    g1.draw_text(ctx, "① Cạnh ngắn (DƯỚI CÙNG) · ② Cạnh dài (TRÊN ①) · Con kê a0=20 mm",
                 bx + bw * 0.5, b1y + b1h - 3.0 * MM, 3.0, True, "#1d4ed8", "center", max_w_pt=bw - 4.0 * MM)

    # --- CHI TIẾT B2: MẶT CẮT BAN CÔNG CÔNG-XÔN + HẠ CỐT -55 + GỜ + NGẮT NƯỚC (y = 62.0..113.0 mm) ---
    b2y, b2h = 62.0 * MM, 51.0 * MM
    g1.draw_rect_box(ctx, bx, b2y, bw, b2h, fill="#fff5f5", stroke="#dc2626", lw=0.8)
    g1.draw_rect_box(ctx, bx, b2y, bw, 5.5 * MM, fill="#b91c1c", stroke="#b91c1c", lw=0.5)
    g1.draw_text(ctx, "B2. MẶT CẮT BAN CÔNG · [CẦN KỸ SƯ KIỂM TRA CHÉO]", bx + bw * 0.5, b2y + 3.8 * MM, 3.75, True, "#ffffff", "center")

    # Vẽ dầm biên DC-A/DC-Vát + sàn trong nhà + hạ cốt -55mm + ban công đua + gờ bê tông liền khối 60×120
    by_s = b2y + 20.5 * MM
    # Sàn trong nhà (từ bx+4 đến bx+52)
    g1.draw_rect_box(ctx, bx + 4.0 * MM, by_s, 48.0 * MM, 7.6 * MM, fill="#e2e8f0", stroke="#0f172a", lw=0.75)
    # Dầm biên DC-A (x = bx+48..57)
    g1.draw_rect_box(ctx, bx + 48.0 * MM, by_s, 9.2 * MM, 21.0 * MM, fill="#fed7aa", stroke="#9a3412", lw=0.85)
    # Sàn ban công hạ cốt -55mm (cao hơn 3.2mm thấp hơn sàn phòng) + dốc ngược 2% từ mép ngoài vào trong
    g1.draw_poly(ctx, [
        (bx + 57.2 * MM, by_s + 2.8 * MM),
        (bx + 94.0 * MM, by_s + 2.1 * MM),
        (bx + 94.0 * MM, by_s + 10.2 * MM),
        (bx + 57.2 * MM, by_s + 10.2 * MM),
    ], fill="#dcfce7", stroke="#15803d", lw=0.8)
    # Gờ bê tông mép ngoài đổ liền khối (cao 120mm × dày 60mm)
    g1.draw_rect_box(ctx, bx + 91.6 * MM, by_s - 4.0 * MM, 2.4 * MM, 6.2 * MM, fill="#86efac", stroke="#166534", lw=0.75)
    # Rãnh chỉ ngắt nước 15×10 mm mặt dưới mép ngoài
    g1.draw_rect_box(ctx, bx + 90.0 * MM, by_s + 9.2 * MM, 1.3 * MM, 1.1 * MM, fill="#ffffff", stroke="#0f172a", lw=0.45)
    # Lan can sắt hở chân 50–70 mm (thoát nước từ dải chậu cây chảy ngược vào phễu thu)
    g1.draw_line(ctx, bx + 84.5 * MM, by_s - 10.5 * MM, bx + 84.5 * MM, by_s + 2.3 * MM, "#334155", 1.1)
    g1.draw_line(ctx, bx + 81.8 * MM, by_s - 1.2 * MM, bx + 87.2 * MM, by_s - 1.2 * MM, "#0f172a", 0.9)
    # Chậu cây ngoài lan can (dải 0,20–0,25 m)
    g1.draw_rect_box(ctx, bx + 86.2 * MM, by_s - 3.6 * MM, 4.9 * MM, 5.7 * MM, fill="#bbf7d0", stroke="#15803d", lw=0.55)
    g1.draw_text(ctx, "Cây", bx + 88.6 * MM, by_s - 0.1 * MM, 2.5, True, "#14532d", "center")

    # Thanh thép mũ ③ Ø12a150 CB400-V trên cùng kéo neo L_neo = 1.700 mm vào sàn trong nhà!
    g1.draw_poly(ctx, [
        (bx + 92.6 * MM, by_s - 2.6 * MM),
        (bx + 92.6 * MM, by_s + 3.4 * MM),
        (bx + 54.0 * MM, by_s + 3.4 * MM),
        (bx + 51.0 * MM, by_s + 1.2 * MM),
        (bx + 8.0 * MM, by_s + 1.2 * MM),
        (bx + 8.0 * MM, by_s + 5.8 * MM),
    ], fill=None, stroke="#dc2626", lw=1.45, close=False)
    # Thanh thép dưới ban công Ø10a150
    g1.draw_line(ctx, bx + 49.0 * MM, by_s + 8.8 * MM, bx + 92.5 * MM, by_s + 8.8 * MM, "#1d4ed8", 1.0)
    # Dim neo 1.700 & hạ cốt -55
    g1.draw_dim_h(ctx, bx + 8.0 * MM, bx + 52.0 * MM, by_s - 4.8 * MM, "Lneo ≥ 1.700 mm (1,5×Lđua)", "#b91c1c", by_s, 3.35)
    g1.draw_text(ctx, "Hạ -55", bx + 61.5 * MM, by_s - 1.2 * MM, 2.95, True, "#0369a1", "left")
    g1.draw_text(ctx, "Dốc 2% ◀", bx + 72.5 * MM, by_s + 1.6 * MM, 2.75, True, "#0284c7", "center")
    g1.draw_text(ctx, "Hở chân 50–70", bx + 83.0 * MM, by_s - 9.4 * MM, 2.55, True, "#334155", "right")
    g1.draw_text(ctx, "Gờ BT 60×120", bx + 94.8 * MM, by_s - 6.0 * MM, 2.55, True, "#166534", "right")
    g1.draw_text(ctx, "DC-A", bx + 52.6 * MM, by_s + 14.5 * MM, 3.0, True, "#9a3412", "center")
    g1.draw_text(ctx, "Chỉ ngắt nước 15×10", bx + 92.5 * MM, by_s + 14.0 * MM, 2.7, True, "#0f172a", "right")
    g1.draw_text(ctx, "Lõi 900 mm (3D) · nếu đua 1,10 m: lối đi 0,85–0,90 + chậu 0,20–0,25 m",
                 bx + bw * 0.5, by_s + 18.8 * MM, 2.65, False, "#475569", "center", max_w_pt=bw - 4.0 * MM)
    g1.draw_text(ctx, "★ THÁO CHỐNG BAN CÔNG: ĐẠT 100% CƯỜNG ĐỘ (28 NGÀY — TCVN 4453:1995)!",
                 bx + bw * 0.5, b2y + b2h - 2.8 * MM, 2.95, True, "#b91c1c", "center", max_w_pt=bw - 4.0 * MM)

    # --- CHI TIẾT B3: ĐAI TREO & VAI BÒ NÚT GIAO DẦM PHỤ (y = 115.0..150.5 mm) ---
    b3y, b3h = 115.0 * MM, 35.5 * MM
    g1.draw_rect_box(ctx, bx, b3y, bw, b3h, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, bx, b3y, bw, 5.5 * MM, fill="#0f766e", stroke="#0f766e", lw=0.5)
    g1.draw_text(ctx, "B3. ĐAI TREO GIA CƯỜNG NÚT GIAO DẦM (TCVN 5574 Đ.10.3.4)", bx + bw * 0.5, b3y + 3.8 * MM, 3.65, True, "#ffffff", "center")

    dc_y = b3y + 10.5 * MM
    dc_h = 14.5 * MM
    g1.draw_rect_box(ctx, bx + 8.0 * MM, dc_y, bw - 16.0 * MM, dc_h, fill="#fed7aa", stroke="#9a3412", lw=0.75)
    # Dầm phụ cắt ngang giữa
    dp_x, dp_w = bx + 44.5 * MM, 14.0 * MM
    g1.draw_rect_box(ctx, dp_x, dc_y, dp_w, dc_h - 3.0 * MM, fill="#fef08a", stroke="#a16207", lw=0.75)
    # 3 đai treo mỗi bên mép dầm phụ (Ø8a50)
    for sx in (dp_x - 7.5, dp_x - 4.8, dp_x - 2.1, dp_x + dp_w + 2.1, dp_x + dp_w + 4.8, dp_x + dp_w + 7.5):
        g1.draw_line(ctx, sx, dc_y + 1.0, sx, dc_y + dc_h - 1.0, "#dc2626", 1.15)
    # Thép vai bò chữ V đỡ dưới đáy dầm phụ
    g1.draw_poly(ctx, [
        (dp_x - 16.0, dc_y + 2.2),
        (dp_x - 2.0, dc_y + dc_h - 1.8),
        (dp_x + dp_w + 2.0, dc_y + dc_h - 1.8),
        (dp_x + dp_w + 16.0, dc_y + 2.2),
    ], fill=None, stroke="#1d4ed8", lw=1.2, close=False)

    g1.draw_text(ctx, "Dầm phụ", dp_x + dp_w * 0.5, dc_y + 6.5 * MM, 2.8, True, "#854d0e", "center")
    g1.draw_text(ctx, "3Ø8a50", dp_x - 14.0, dc_y + dc_h + 4.2, 2.9, True, "#b91c1c", "right")
    g1.draw_text(ctx, "3Ø8a50", dp_x + dp_w + 14.0, dc_y + dc_h + 4.2, 2.9, True, "#b91c1c", "left")
    g1.draw_text(ctx, "Áp dụng: DP-T2B→DC2/DP-T2A · DP-WC1B→DP-WC1/DC2 · DP-TH→DP-T2B",
                 bx + bw * 0.5, b3y + b3h - 5.8 * MM, 2.85, True, "#0f172a", "center", max_w_pt=bw - 4.0 * MM)
    g1.draw_text(ctx, "Vai bò 2Ø12/Ø14 neo góc 45° chống xé bụng dầm chính.",
                 bx + bw * 0.5, b3y + b3h - 2.4 * MM, 2.8, False, "#475569", "center", max_w_pt=bw - 4.0 * MM)

    # DẢI DƯỚI TRANG
    g1.draw_a4_bottom_strip(
        ctx, "KC2-02", "ĐAN SẮT SÀN T2, BAN CÔNG & LỖ THANG",
        "1. QUY TẮC ĐAN SẮT SÀN & NGHIỆM THU (TCVN 5574:2018)",
        [
            "• Lớp dưới: Phương cạnh ngắn (dọc Z) ĐẶT DƯỚI CÙNG; cạnh dài (X) đặt trên.",
            "• Lớp trên: Phương chịu lực chính (vuông góc dầm biên với ban công) ĐẶT TRÊN CÙNG;",
            "  thép phân bố Ø10a180 đặt ngay dưới nó. Không giẫm bẹp thép lớp trên khi đổ BT!",
            "• Bắt buộc kê con kê bê tông a0=20mm dưới đáy (25mm ngoài ban công/sàn Téc)",
            "  và đặt thép chân chó Ø10 @800–1000mm để khóa cứng 2 lớp thép suốt quá trình đổ.",
            "• Thép mũ ban công kéo thẳng qua dầm biên vào sàn trong ≥ 1.700 mm (1,5×Lđua).",
            "• Quanh ô thang: bo mép 2Ø14 + 4 bó xiên 45° (3Ø12 L=1.200) chống nứt góc lỗ.",
            "• Chống thấm ban công: quét từ chân cửa tràn đỉnh gờ ngoài; 2 phễu thu Ø76 trở lên.",
        ],
        "2. THI CÔNG, MẠCH NGỪNG & THÁO CỐP PHA (TCVN 4453:1995)",
        [
            "• Mạch ngừng đổ bê tông (nếu phải dừng): CHỈ đặt ở vùng lực cắt nhỏ (1/3 giữa nhịp).",
            "  TUYỆT ĐỐI KHÔNG dừng đổ sát đầu cột hoặc tại gốc ban công công-xôn!",
            "• Bảo dưỡng bê tông: che phủ giữ ẩm liên tục tối thiểu 7 ngày đầu sau khi đổ.",
            "• Thời gian tháo cốp pha chịu lực (TCVN 4453:1995 Bảng 4):",
            "  - Dầm & sàn trong nhà (nhịp 2–8 m): đạt ≥ 70% cường độ (14–21 ngày thường).",
            "  - BAN CÔNG CÔNG-XÔN (và dầm CX): đạt 100% cường độ thiết kế (đủ 28 ngày!).",
            "• Đổ đồng thời Sàn T2 (hạ cốt ban công -55 mm) liền khối với gờ bê tông mép ngoài.",
            "• Kiểm tra râu chờ Ø6a200 neo gờ mép ngoài & đặt sẵn 04 ống lồng chờ uPVC Ø90 (SL1–SL4)",
            "  thoát Bếp mini + Lavabo P1/P2 (né 100% dầm BTCT — TCVN 4453:1995) trước khi đổ.",
        ],
        bg1="#ecfeff", bd1="#0891b2", bg2="#fffbeb", bd2="#d97706",
    )


# =============================================================================
# TỜ 3: KC2-03 — MẶT ĐỨNG KHUNG KẾT CẤU T2 & CHI TIẾT CỘT / TRỤ / RÂU CHỜ T3
# =============================================================================
def build_kc2_sheet_3_elevation_columns(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KC2-03",
        "MẶT ĐỨNG KHUNG KẾT CẤU TẦNG 2, CHI TIẾT ĐAN SẮT CỘT – TRỤ TÉC – GIẰNG GT & RÂU CHỜ T3",
        "Đổ 9 cột T2 dừng đúng đáy dầm Sàn T3 (+6,460 · Cao 2,86 m) · TCVN 4453:1995 Đ.6.6.3 · Râu chờ 4Ø18 L=1.200 mm (440 + 760 mm = 42d)",
        3, 4,
    )

    # KHU VỰC A (TRÁI TRÊN): MẶT ĐỨNG KHUNG DỌC K1–K1 (Trục B: 1 → 2 → 3 → 4 → CB2)
    ax, ay, aw, ah = 7.5 * MM, 20.8 * MM, 152.0 * MM, 91.5 * MM
    g1.draw_rect_box(ctx, ax, ay, aw, ah, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, ax, ay, aw, 5.5 * MM, fill="#0f172a", stroke="#0f172a", lw=0.5)
    g1.draw_text(ctx, "A. MẶT ĐỨNG KHUNG DỌC K1–K1 (TRỤC B: 1 → 2 → 3 → 4 → CB2)", ax + aw * 0.5, ay + 3.8 * MM, 3.9, True, "#ffffff", "center")

    ox_a = ax + 22.0 * MM
    oy_a = ay + 75.5 * MM  # y tương ứng cốt +3,600 (mặt sàn T2)
    sx_a = 9.9 * MM        # 1m ngang = 9.9 mm
    sy_a = 13.0 * MM       # 1m cao = 13.0 mm

    def pa(xm, ym_abs):
        return (ox_a + xm * sx_a, oy_a - (ym_abs - 3.60) * sy_a)

    # Đường tham chiếu cao độ Sàn T3 tương lai (+6,900)
    g1.draw_line(ctx, ax + 14.0 * MM, pa(0, 6.90)[1], ax + aw - 4.0 * MM, pa(0, 6.90)[1], "#ea580c", 0.65, dash=[3.5, 2.0])
    g1.draw_text(ctx, "Sàn T3 TL (+6,900)", pa(9.18, 6.90)[0], pa(9.18, 6.90)[1] - 1.5, 2.95, True, "#c2410c", "center")

    # Dầm sàn T2 DC-B (220×440: +3,160 → +3,600)
    p1, p2 = pa(0.0, 3.60), pa(12.00, 3.16)
    g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#fed7aa", stroke="#9a3412", lw=0.75)
    g1.draw_text(ctx, "DẦM DC-B (220×440 · +3,160 → +3,600)", pa(6.8, 3.38)[0], pa(6.8, 3.38)[1] + 1.0, 3.05, True, "#7c2d12", "center")

    # Giằng khóa tường bao GT-B (110×150: +6,310 → +6,460)
    pg1, pg2 = pa(0.0, 6.46), pa(12.00, 6.31)
    g1.draw_rect_box(ctx, pg1[0], pg1[1], pg2[0] - pg1[0], pg2[1] - pg1[1], fill="#fde68a", stroke="#b45309", lw=0.65)
    g1.draw_text(ctx, "GT-B 110×150 (+6,310→+6,460)", pa(8.55, 6.385)[0], pa(8.55, 6.385)[1] - 2.6, 2.9, True, "#92400e", "center")

    # Tường gạch M50 290mm trên GT-B lên chân kèo (+6,750)
    pw1, pw2 = pa(0.0, 6.75), pa(12.00, 6.46)
    g1.draw_rect_box(ctx, pw1[0], pw1[1], pw2[0] - pw1[0], pw2[1] - pw1[1], fill="#f8fafc", stroke="#94a3b8", lw=0.45, dash=[2, 1.5])

    # Khung đỡ Téc 1500L (CB5 ở 2,85 -> C3 ở 4,23, dầm DT-2 +5,75→+6,00, sàn 120mm)
    p_cb5_1, p_cb5_2 = pa(2.85 - 0.09, 5.88), pa(2.85 + 0.09, 3.60)
    g1.draw_rect_box(ctx, p_cb5_1[0], p_cb5_1[1], p_cb5_2[0] - p_cb5_1[0], p_cb5_2[1] - p_cb5_1[1], fill="#ddd6fe", stroke="#5b21b6", lw=0.7)
    p_dt2_1, p_dt2_2 = pa(2.74, 6.00), pa(4.34, 5.75)
    g1.draw_rect_box(ctx, p_dt2_1[0], p_dt2_1[1], p_dt2_2[0] - p_dt2_1[0], p_dt2_2[1] - p_dt2_1[1], fill="#c4b5fd", stroke="#4c1d95", lw=0.7)
    g1.draw_text(ctx, "CB5", pa(2.85, 4.75)[0] - 2.6, pa(2.85, 4.75)[1], 2.9, True, "#4c1d95", "right")
    g1.draw_text(ctx, "DT-2 (+6,000)", pa(3.52, 6.18)[0], pa(3.52, 6.18)[1], 2.75, True, "#4c1d95", "center")

    # 5 Cột trên K1–K1 (C1, C3, C5, C7, CB2) cao 2,86 m (+3,60 → +6,46) + Râu chờ 4Ø18 L=1,20 m
    k1_cols = [
        ("C1", 0.11, True, 1),
        ("C3", 4.23, True, 1),
        ("C5", 7.18, True, -1),
        ("C7", 11.17, False, -1),
        ("CB2", 11.88, False, -1),
    ]
    for code, xm, is_straight, fdir in k1_cols:
        pc1, pc2 = pa(xm - 0.11, 6.46), pa(xm + 0.11, 3.60)
        g1.draw_rect_box(ctx, pc1[0], pc1[1], pc2[0] - pc1[0], pc2[1] - pc1[1], fill="#fecaca", stroke="#991b1b", lw=0.7)
        # Vùng đai dày chân cột (+3,60→+4,32) & đỉnh cột (+5,86→+6,46)
        g1.draw_rect_box(ctx, pc1[0], pa(xm, 4.32)[1], pc2[0] - pc1[0], pa(xm, 3.60)[1] - pa(xm, 4.32)[1], fill="#f87171", stroke="#991b1b", lw=0.45, alpha=0.55)
        g1.draw_rect_box(ctx, pc1[0], pa(xm, 6.46)[1], pc2[0] - pc1[0], pa(xm, 5.86)[1] - pa(xm, 6.46)[1], fill="#f87171", stroke="#991b1b", lw=0.45, alpha=0.55)
        # Râu thép chờ nâng Tầng 3
        rx = pa(xm, 6.46)[0]
        ry0 = pa(xm, 6.46)[1]
        if is_straight:
            ry1 = pa(xm, 7.66)[1]
            g1.draw_line(ctx, rx - 0.9, ry0, rx - 0.9, ry1, "#dc2626", 1.0)
            g1.draw_line(ctx, rx + 0.9, ry0, rx + 0.9, ry1, "#dc2626", 1.0)
            if code == "C1":
                g1.draw_text(ctx, "1.200", rx + 2.8, ry1 + 2.0, 2.65, True, "#b91c1c", "left")
            else:
                g1.draw_text(ctx, "1.200", rx, ry1 - 1.6, 2.65, True, "#b91c1c", "center")
        else:
            ry1 = pa(xm, 6.96)[1]
            ex = pa(xm + fdir * 0.70, 6.96)[0]
            g1.draw_line(ctx, rx, ry0, rx, ry1, "#dc2626", 0.95)
            g1.draw_line(ctx, rx, ry1, ex, ry1, "#dc2626", 0.95)
            g1.draw_text(ctx, "500+L700", (rx + ex) * 0.5, ry1 - 1.5, 2.5, True, "#b91c1c", "center")
        # Trục & nhãn dưới đáy
        g1.draw_line(ctx, rx, pa(xm, 3.16)[1], rx, pa(xm, 2.86)[1], "#2563eb", 0.4, dash=[2.5, 1.2])
        lbl_txt = code if code != "CB2" else "CB2"
        g1.draw_text(ctx, lbl_txt, rx + (2.5 if code == "CB2" else 0), pa(xm, 2.72)[1] + 2.0, 3.1, True, "#1d4ed8", "center")

    # Vùng đai phân đoạn trên C3 & chú thích T2 = 2.860
    g1.draw_text(ctx, "Ø8a100", pa(4.42, 4.00)[0], pa(4.42, 4.00)[1], 2.75, True, "#991b1b", "left")
    g1.draw_text(ctx, "Ø8a150", pa(4.42, 5.10)[0], pa(4.42, 5.10)[1], 2.75, True, "#475569", "left")
    g1.draw_text(ctx, "Ø8a100", pa(4.42, 6.14)[0], pa(4.42, 6.14)[1], 2.75, True, "#991b1b", "left")

    # Mốc cao độ trái của K1–K1
    _draw_level_mark(ctx, ox_a - 1.5, pa(0, 3.60)[1], "+3,600", "left", "#0f172a", 3.2)
    _draw_level_mark(ctx, ox_a - 1.5, pa(0, 6.46)[1], "+6,460", "left", "#b45309", 3.2)
    _draw_level_mark(ctx, ox_a - 1.5, pa(0, 6.90)[1], "+6,900", "left", "#c2410c", 3.1)
    _draw_level_mark(ctx, ox_a - 1.5, pa(0, 7.66)[1], "+7,660", "left", "#b91c1c", 3.1)
    g1.draw_dim_v(ctx, ax + 5.2 * MM, pa(0, 6.46)[1], pa(0, 3.60)[1], "2.860", "#991b1b", ox_a, 3.4)

    # Nhãn nhịp trục dưới K1–K1
    g1.draw_dim_h(ctx, pa(0.11, 0)[0], pa(4.23, 0)[0], ay + ah - 3.5 * MM, "4.120", "#1d4ed8", pa(0, 3.16)[1], 3.3)
    g1.draw_dim_h(ctx, pa(4.23, 0)[0], pa(7.18, 0)[0], ay + ah - 3.5 * MM, "2.950", "#1d4ed8", pa(0, 3.16)[1], 3.3)
    g1.draw_dim_h(ctx, pa(7.18, 0)[0], pa(11.17, 0)[0], ay + ah - 3.5 * MM, "3.990", "#1d4ed8", pa(0, 3.16)[1], 3.3)
    g1.draw_text(ctx, "Lồng nối chân cột 4Ø18 (40d=720)", pa(1.48, 4.18)[0], pa(1.48, 4.18)[1], 2.65, True, "#b91c1c", "center")

    # KHU VỰC B (PHẢI TRÊN): MẶT ĐỨNG KHUNG NGANG K2–K2 (Trục 2: B → A → Ban công 900)
    bx, by, bw, bh = 161.5 * MM, 20.8 * MM, 128.0 * MM, 91.5 * MM
    g1.draw_rect_box(ctx, bx, by, bw, bh, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, bx, by, bw, 5.5 * MM, fill="#0f766e", stroke="#0f766e", lw=0.5)
    g1.draw_text(ctx, "B. MẶT ĐỨNG KHUNG NGANG K2–K2 (TRỤC 2: B → A → BAN CÔNG)", bx + bw * 0.5, by + 3.8 * MM, 3.85, True, "#ffffff", "center")

    ox_b = bx + 20.0 * MM
    oy_b = by + 75.5 * MM
    sx_b = 17.5 * MM
    sy_b = 13.0 * MM

    def pb(zm, ym_abs):
        return (ox_b + zm * sx_b, oy_b - (ym_abs - 3.60) * sy_b)

    # Mái tôn dốc tham chiếu (+7,880 ở B → +6,920 mép ngoài ban công)
    g1.draw_line(ctx, *pb(-0.08, 7.88), *pb(5.28, 6.92), "#1d4ed8", 1.7)
    g1.draw_text(ctx, "Mái tôn PU (+7,880 → +6,920)", pb(2.65, 7.66)[0], pb(2.65, 7.66)[1], 2.95, True, "#1e40af", "center")

    # Dầm DC2 (220×400) + Công-xôn CX-2 (220×300) + Bo DB-BC1 (150×250)
    g1.draw_rect_box(ctx, pb(0.0, 3.60)[0], pb(0.0, 3.60)[1], pb(4.31, 3.20)[0] - pb(0.0, 3.60)[0], pb(4.31, 3.20)[1] - pb(0.0, 3.60)[1], fill="#fed7aa", stroke="#9a3412", lw=0.75)
    g1.draw_rect_box(ctx, pb(4.31, 3.60)[0], pb(4.31, 3.60)[1], pb(5.21, 3.30)[0] - pb(4.31, 3.60)[0], pb(5.21, 3.30)[1] - pb(4.31, 3.60)[1], fill="#bbf7d0", stroke="#15803d", lw=0.75)
    g1.draw_text(ctx, "DC2 (220×400)", pb(2.15, 3.39)[0], pb(2.15, 3.39)[1] + 1.0, 3.0, True, "#7c2d12", "center")
    g1.draw_text(ctx, "CX-2", pb(4.74, 3.45)[0], pb(4.74, 3.45)[1] + 1.0, 2.85, True, "#14532d", "center")

    # Trụ CB6 (z=2,06) & Sàn Téc 1500L + bóng bồn ngang F1140
    g1.draw_rect_box(ctx, pb(1.97, 5.88)[0], pb(1.97, 5.88)[1], pb(2.15, 3.60)[0] - pb(1.97, 5.88)[0], pb(2.15, 3.60)[1] - pb(1.97, 5.88)[1], fill="#ddd6fe", stroke="#5b21b6", lw=0.7)
    g1.draw_rect_box(ctx, pb(0.05, 6.00)[0], pb(0.05, 6.00)[1], pb(2.15, 5.75)[0] - pb(0.05, 6.00)[0], pb(2.15, 5.75)[1] - pb(0.05, 6.00)[1], fill="#c4b5fd", stroke="#4c1d95", lw=0.65)
    # Bóng bồn ngang 1500L
    g1.draw_round_rect(ctx, pb(0.24, 7.30)[0], pb(0.24, 7.30)[1], pb(1.76, 6.16)[0] - pb(0.24, 7.30)[0], pb(1.76, 6.16)[1] - pb(0.24, 7.30)[1], 5, fill="#e0f2fe", stroke="#0284c7", lw=0.65, alpha=0.8)
    g1.draw_text(ctx, "TÉC 1500L", pb(1.00, 6.72)[0], pb(1.00, 6.72)[1], 2.9, True, "#0369a1", "center")
    g1.draw_text(ctx, "CB6 (180²)", pb(2.26, 4.75)[0], pb(2.26, 4.75)[1], 2.9, True, "#4c1d95", "left")

    # Cột C3 (z=0,11) & C4 (z=4,20) + GT-B / GT-A + Ty neo M12×450
    for code, zm, is_straight in [("C3 (2–B)", 0.11, True), ("C4 (2–A)", 4.20, False)]:
        pc1, pc2 = pb(zm - 0.11, 6.46), pb(zm + 0.11, 3.60)
        g1.draw_rect_box(ctx, pc1[0], pc1[1], pc2[0] - pc1[0], pc2[1] - pc1[1], fill="#fecaca", stroke="#991b1b", lw=0.75)
        pg1, pg2 = pb(zm - 0.055, 6.46), pb(zm + 0.055, 6.31)
        g1.draw_rect_box(ctx, pg1[0], pg1[1], pg2[0] - pg1[0], pg2[1] - pg1[1], fill="#f59e0b", stroke="#92400e", lw=0.65)
        rx = pb(zm, 6.46)[0]
        ry0 = pb(zm, 6.46)[1]
        if is_straight:
            ry1 = pb(zm, 7.66)[1]
            g1.draw_line(ctx, rx - 0.9, ry0, rx - 0.9, ry1, "#dc2626", 1.0)
            g1.draw_line(ctx, rx + 0.9, ry0, rx + 0.9, ry1, "#dc2626", 1.0)
            g1.draw_text(ctx, "Thẳng 1.200", rx + 3.2, pb(zm, 7.45)[1], 2.7, True, "#b91c1c", "left")
        else:
            ry1 = pb(zm, 6.96)[1]
            ex = pb(zm - 0.70, 6.96)[0]
            g1.draw_line(ctx, rx, ry0, rx, ry1, "#dc2626", 1.05)
            g1.draw_line(ctx, rx, ry1, ex, ry1, "#dc2626", 1.05)
            g1.draw_text(ctx, "Đứng 500 + L700", (rx + ex) * 0.5, ry1 - 1.5, 2.7, True, "#b91c1c", "center")
        g1.draw_text(ctx, code, rx, pb(zm, 2.86)[1], 3.15, True, "#1d4ed8", "center")

    # Ty neo M12 giữ kèo tại C4
    g1.draw_line(ctx, pb(4.20, 6.33)[0], pb(4.20, 6.33)[1], pb(4.20, 6.80)[0], pb(4.20, 6.80)[1], "#0f766e", 0.9)
    g1.draw_text(ctx, "Ty M12×450", pb(4.36, 6.62)[0], pb(4.36, 6.62)[1], 2.65, True, "#0f766e", "left")

    g1.draw_dim_h(ctx, pb(0.11, 0)[0], pb(4.20, 0)[0], by + bh - 3.5 * MM, "4.090 (B–A)", "#b91c1c", pb(0, 3.20)[1], 3.3)
    g1.draw_dim_h(ctx, pb(4.20, 0)[0], pb(5.21, 0)[0], by + bh - 3.5 * MM, "BC 900", "#15803d", pb(5.21, 3.30)[1], 3.1)
    _draw_level_mark(ctx, ox_b - 1.5, pb(0, 3.60)[1], "+3,600", "left", "#0f172a", 3.1)
    _draw_level_mark(ctx, ox_b - 1.5, pb(0, 6.00)[1], "+6,000", "left", "#5b21b6", 3.0)
    _draw_level_mark(ctx, ox_b - 1.5, pb(0, 6.46)[1], "+6,460", "left", "#b45309", 3.1)

    # KHU VỰC C (DƯỚI TRANG: y = 114.5..202.5 mm) — 4 CHI TIẾT CẮT NGANG CỘT / TRỤ / GIẰNG / NỐI THÉP
    cy_c, ch_c = 114.8 * MM, 87.7 * MM
    cw_c = 69.0 * MM
    gap_c = 2.0 * MM
    xs_c = [7.5 * MM + i * (cw_c + gap_c) for i in range(4)]

    # --- C1: MẶT CẮT CỘT CHÍNH C1–C7 & CB1–CB2 (220×220 mm) ---
    g1.draw_rect_box(ctx, xs_c[0], cy_c, cw_c, ch_c, fill="#f8fafc", stroke="#991b1b", lw=0.8)
    g1.draw_rect_box(ctx, xs_c[0], cy_c, cw_c, 6.2 * MM, fill="#991b1b", stroke="#991b1b", lw=0.5)
    g1.draw_text(ctx, "C1. CỘT C1–C7 & CB1–CB2 (220×220)", xs_c[0] + cw_c * 0.5, cy_c + 4.3 * MM, 3.7, True, "#ffffff", "center")

    cc1_x, cc1_y, s1 = xs_c[0] + cw_c * 0.5, cy_c + 34.0 * MM, 34.0 * MM
    g1.draw_rect_box(ctx, cc1_x - s1 * 0.5, cc1_y - s1 * 0.5, s1, s1, fill="#fee2e2", stroke="#0f172a", lw=1.0)
    cov1 = 3.9 * MM
    _draw_stirrup_rect(ctx, cc1_x - s1 * 0.5 + cov1, cc1_y - s1 * 0.5 + cov1, s1 - 2 * cov1, s1 - 2 * cov1, "#2563eb", 1.15, "tr", 5.5)
    off1 = s1 * 0.5 - cov1 - 2.3
    for sx in (-1, 1):
        for sy in (-1, 1):
            g1.draw_circle(ctx, cc1_x + sx * off1, cc1_y + sy * off1, 2.5, fill="#b91c1c", stroke="#450a0a", lw=0.55)
    g1.draw_dim_h(ctx, cc1_x - s1 * 0.5, cc1_x + s1 * 0.5, cc1_y + s1 * 0.5 + 4.2 * MM, "220 mm (lõi 170)", "#0f172a", cc1_y + s1 * 0.5, 3.35)
    g1.draw_dim_v(ctx, cc1_x - s1 * 0.5 - 4.2 * MM, cc1_y - s1 * 0.5, cc1_y + s1 * 0.5, "220", "#0f172a", cc1_x - s1 * 0.5, 3.4)
    g1.draw_text(ctx, "a0=25 mm", cc1_x + s1 * 0.5 + 1.8 * MM, cc1_y - 2.0, 2.95, True, "#475569", "left")
    c1_notes = [
        "• Thép chủ: 4Ø18 (CB400-V · Rs=350 MPa)",
        "• Thép đai: Ø8 (CB240-T · móc 135° dài 75)",
        "• Chân (0–750) & Đỉnh (600): Đai Ø8a100",
        "• Giữa thân cột: Đai Ø8a150",
        "• Nối chồng: 40d = 720 mm (TCVN 5574 Đ.10.3)",
        "★ CB1–CB2 [KT CHÉO]: Neo đế Hilti RE-500",
    ]
    for i, ln in enumerate(c1_notes):
        g1.draw_text(ctx, ln, xs_c[0] + 2.5 * MM, cy_c + (60.5 + i * 4.25) * MM, 3.05,
                     ln.startswith("★") or i == 0, "#b91c1c" if ln.startswith("★") else "#1e293b", "left", max_w_pt=cw_c - 4.5 * MM)

    # --- C2: MẶT CẮT TRỤ TÉC CB4, CB5, CB6 (180×180 mm) ---
    g1.draw_rect_box(ctx, xs_c[1], cy_c, cw_c, ch_c, fill="#f5f3ff", stroke="#5b21b6", lw=0.8)
    g1.draw_rect_box(ctx, xs_c[1], cy_c, cw_c, 6.2 * MM, fill="#5b21b6", stroke="#5b21b6", lw=0.5)
    g1.draw_text(ctx, "C2. TRỤ TÉC CB4–CB6 (180×180)", xs_c[1] + cw_c * 0.5, cy_c + 4.3 * MM, 3.7, True, "#ffffff", "center")

    cc2_x, cc2_y, s2 = xs_c[1] + cw_c * 0.5, cy_c + 34.0 * MM, 28.5 * MM
    g1.draw_rect_box(ctx, cc2_x - s2 * 0.5, cc2_y - s2 * 0.5, s2, s2, fill="#ede9fe", stroke="#0f172a", lw=1.0)
    cov2 = 3.9 * MM
    _draw_stirrup_rect(ctx, cc2_x - s2 * 0.5 + cov2, cc2_y - s2 * 0.5 + cov2, s2 - 2 * cov2, s2 - 2 * cov2, "#7c3aed", 1.05, "tr", 5.0)
    off2 = s2 * 0.5 - cov2 - 2.1
    for sx in (-1, 1):
        for sy in (-1, 1):
            g1.draw_circle(ctx, cc2_x + sx * off2, cc2_y + sy * off2, 2.15, fill="#4c1d95", stroke="#2e1065", lw=0.5)
    g1.draw_dim_h(ctx, cc2_x - s2 * 0.5, cc2_x + s2 * 0.5, cc2_y + s2 * 0.5 + 4.2 * MM, "180 mm (lõi 130)", "#0f172a", cc2_y + s2 * 0.5, 3.3)
    g1.draw_dim_v(ctx, cc2_x - s2 * 0.5 - 4.2 * MM, cc2_y - s2 * 0.5, cc2_y + s2 * 0.5, "180", "#0f172a", cc2_x - s2 * 0.5, 3.35)
    c2_notes = [
        "• Thép chủ: 4Ø14 (CB400-V · Rs=350 MPa)",
        "• Thép đai: Ø6 (CB240-T · móc 135° dài 60)",
        "• Bước đai: Ø6a100 (gối) / Ø6a150 (giữa)",
        "• a0 = 25–30 mm (khu vực ẩm ướt WC)",
        "• Chân trụ neo L xuống dầm sàn ≥ 560 mm",
        "★ [CẦN KỸ SƯ KIỂM TRA CHÉO] Tải Téc 1,7t",
    ]
    for i, ln in enumerate(c2_notes):
        g1.draw_text(ctx, ln, xs_c[1] + 2.5 * MM, cy_c + (60.5 + i * 4.25) * MM, 3.05,
                     ln.startswith("★") or i == 0, "#b91c1c" if ln.startswith("★") else "#1e293b", "left", max_w_pt=cw_c - 4.5 * MM)

    # --- C3: MẶT CẮT GIẰNG ĐỈNH GT (110×150 mm) & TY NEO M12 ---
    g1.draw_rect_box(ctx, xs_c[2], cy_c, cw_c, ch_c, fill="#fffbeb", stroke="#b45309", lw=0.8)
    g1.draw_rect_box(ctx, xs_c[2], cy_c, cw_c, 6.2 * MM, fill="#b45309", stroke="#b45309", lw=0.5)
    g1.draw_text(ctx, "C3. GIẰNG GT (110×150) & TY M12", xs_c[2] + cw_c * 0.5, cy_c + 4.3 * MM, 3.7, True, "#ffffff", "center")

    cc3_x, cc3_y = xs_c[2] + cw_c * 0.5, cy_c + 38.0 * MM
    gw, gh = 20.0 * MM, 26.5 * MM
    # Lớp gạch xây M50 phía trên GT (cao 290 mm biểu tượng)
    g1.draw_brick_hatch_rect(ctx, cc3_x - gw * 0.5, cc3_y - gh * 0.5 - 12.0 * MM, gw, 12.0 * MM, step=4.0)
    g1.draw_rect_box(ctx, cc3_x - gw * 0.5, cc3_y - gh * 0.5, gw, gh, fill="#fde68a", stroke="#0f172a", lw=0.95)
    cov3 = 3.2 * MM
    _draw_stirrup_rect(ctx, cc3_x - gw * 0.5 + cov3, cc3_y - gh * 0.5 + cov3, gw - 2 * cov3, gh - 2 * cov3, "#0f766e", 0.95, "tr", 4.2)
    for sx in (-1, 1):
        for sy in (-1, 1):
            g1.draw_circle(ctx, cc3_x + sx * (gw * 0.5 - cov3 - 1.7), cc3_y + sy * (gh * 0.5 - cov3 - 1.7), 1.75, fill="#92400e", stroke="#451a03", lw=0.45)
    # Ty neo M12×450 chữ J xuyên từ lòng GT lên bản mã chân kèo mái
    g1.draw_line(ctx, cc3_x, cc3_y - gh * 0.5 - 14.2 * MM, cc3_x, cc3_y + gh * 0.5 - 5.0 * MM, "#dc2626", 1.35)
    g1.draw_line(ctx, cc3_x, cc3_y + gh * 0.5 - 5.0 * MM, cc3_x + 4.0 * MM, cc3_y + gh * 0.5 - 5.0 * MM, "#dc2626", 1.35)
    g1.draw_rect_box(ctx, cc3_x - 6.0 * MM, cc3_y - gh * 0.5 - 14.0 * MM, 12.0 * MM, 2.0 * MM, fill="#334155", stroke="#0f172a", lw=0.5)
    g1.draw_text(ctx, "Kèo mái", cc3_x + 8.0 * MM, cc3_y - gh * 0.5 - 12.2 * MM, 2.8, True, "#334155", "left")
    g1.draw_text(ctx, "290 gạch M50", cc3_x + 11.5 * MM, cc3_y - gh * 0.5 - 5.5 * MM, 2.75, False, "#9a3412", "left")
    g1.draw_dim_h(ctx, cc3_x - gw * 0.5, cc3_x + gw * 0.5, cc3_y + gh * 0.5 + 3.8 * MM, "110", "#0f172a", cc3_y + gh * 0.5, 3.25)
    g1.draw_dim_v(ctx, cc3_x - gw * 0.5 - 3.6 * MM, cc3_y - gh * 0.5, cc3_y + gh * 0.5, "150", "#0f172a", cc3_x - gw * 0.5, 3.25)
    c3_notes = [
        "• Cốt +6,310 → +6,460 (= đáy dầm T3)",
        "• Thép chủ: 4Ø10 (CB300-V · 2 trên + 2 dưới)",
        "• Thép đai: Ø6a200 (CB240-T) · a0=20 mm",
        "• Ty neo M12×450 chữ J chống gió bốc mái",
        "• Lanh-tô LT-P1/P2 (110×120): 2Ø10, Ø6a150",
        "• Nâng T3: bỏ 4 hàng gạch trên GT, đổ liền!",
    ]
    for i, ln in enumerate(c3_notes):
        g1.draw_text(ctx, ln, xs_c[2] + 2.5 * MM, cy_c + (60.5 + i * 4.25) * MM, 3.05,
                     i == 1, "#1e293b", "left", max_w_pt=cw_c - 4.5 * MM)

    # --- C4: CHI TIẾT RÂU CHỜ NÂNG TẦNG 3 (4Ø18 L=1.200 mm) ---
    g1.draw_rect_box(ctx, xs_c[3], cy_c, cw_c, ch_c, fill="#fff7ed", stroke="#c2410c", lw=0.8)
    g1.draw_rect_box(ctx, xs_c[3], cy_c, cw_c, 6.2 * MM, fill="#c2410c", stroke="#c2410c", lw=0.5)
    g1.draw_text(ctx, "C4. RÂU CHỜ NÂNG T3 (4Ø18 · 1.200)", xs_c[3] + cw_c * 0.5, cy_c + 4.3 * MM, 3.6, True, "#ffffff", "center")

    d_ox = xs_c[3] + 15.0 * MM
    d_y646 = cy_c + 45.0 * MM
    # Vẽ cột bê tông dừng ở +6,460 (2 mẫu cạnh nhau: Trục B thẳng / Trục A gập L)
    # Mẫu 1: Thẳng đứng 1.200
    g1.draw_rect_box(ctx, d_ox - 5.5 * MM, d_y646, 11.0 * MM, 11.5 * MM, fill="#fecaca", stroke="#991b1b", lw=0.7)
    g1.draw_line(ctx, d_ox - 3.0 * MM, d_y646 + 9.0 * MM, d_ox - 3.0 * MM, d_y646 - 29.0 * MM, "#dc2626", 1.15)
    g1.draw_line(ctx, d_ox + 3.0 * MM, d_y646 + 9.0 * MM, d_ox + 3.0 * MM, d_y646 - 29.0 * MM, "#dc2626", 1.15)
    # Bịt đầu PVC đỏ
    g1.draw_rect_box(ctx, d_ox - 4.0 * MM, d_y646 - 30.2 * MM, 2.0 * MM, 2.0 * MM, fill="#0284c7", stroke="#0f172a", lw=0.35)
    g1.draw_rect_box(ctx, d_ox + 2.0 * MM, d_y646 - 30.2 * MM, 2.0 * MM, 2.0 * MM, fill="#0284c7", stroke="#0f172a", lw=0.35)
    g1.draw_line(ctx, d_ox - 3.5 * MM, d_y646 - 10.5 * MM, d_ox + 3.5 * MM, d_y646 - 10.5 * MM, "#2563eb", 0.9)
    g1.draw_line(ctx, d_ox - 3.5 * MM, d_y646 - 22.0 * MM, d_ox + 3.5 * MM, d_y646 - 22.0 * MM, "#2563eb", 0.9)
    g1.draw_text(ctx, "C1, C3, C5", d_ox, d_y646 - 32.5 * MM, 2.8, True, "#991b1b", "center")
    g1.draw_text(ctx, "440", d_ox - 8.5 * MM, d_y646 - 5.0 * MM, 2.6, True, "#c2410c", "right")
    g1.draw_text(ctx, "760", d_ox - 8.5 * MM, d_y646 - 20.0 * MM, 2.6, True, "#b91c1c", "right")
    g1.draw_line(ctx, d_ox - 7.5 * MM, d_y646 - 10.5 * MM, d_ox + 49.0 * MM, d_y646 - 10.5 * MM, "#ea580c", 0.5, dash=[2.5, 1.5])
    g1.draw_text(ctx, "+6,900", d_ox + 49.0 * MM, d_y646 - 11.4 * MM, 2.5, True, "#c2410c", "right")

    # Mẫu 2: Gập chữ L (500 đứng + 700 ngang)
    d2_x = xs_c[3] + 38.0 * MM
    g1.draw_rect_box(ctx, d2_x - 5.5 * MM, d_y646, 11.0 * MM, 11.5 * MM, fill="#fecaca", stroke="#991b1b", lw=0.7)
    g1.draw_poly(ctx, [
        (d2_x - 2.6 * MM, d_y646 + 9.0 * MM),
        (d2_x - 2.6 * MM, d_y646 - 12.2 * MM),
        (d2_x + 15.0 * MM, d_y646 - 12.2 * MM),
    ], fill=None, stroke="#dc2626", lw=1.15, close=False)
    g1.draw_poly(ctx, [
        (d2_x + 2.6 * MM, d_y646 + 9.0 * MM),
        (d2_x + 2.6 * MM, d_y646 - 12.2 * MM),
        (d2_x + 17.5 * MM, d_y646 - 12.2 * MM),
    ], fill=None, stroke="#dc2626", lw=1.05, close=False)
    g1.draw_text(ctx, "Mái thấp", d2_x + 4.0 * MM, d_y646 - 19.0 * MM, 2.75, True, "#991b1b", "center")
    g1.draw_text(ctx, "L=700", d2_x + 10.5 * MM, d_y646 - 13.6 * MM, 2.6, True, "#b91c1c", "center")
    g1.draw_text(ctx, "500", d2_x - 4.0 * MM, d_y646 - 5.5 * MM, 2.55, True, "#b91c1c", "right")
    g1.draw_text(ctx, "+6,460", d2_x - 12.0 * MM, d_y646 + 0.8 * MM, 2.55, True, "#0f172a", "center")

    c4_notes = [
        "• 440 xuyên nút dầm–sàn T3 + 760 nối (42d).",
        "• Quét hồ xi măng + chụp ống PVC D21 chống gỉ.",
        "• Hoặc dùng khớp nối ren Coupler Ø18 tại +6,900.",
        "• Cột T2 dừng đúng đáy dầm T3 (TCVN 4453 Đ.6.6.3).",
        "• Không uốn gập lặp lại làm gãy thép chờ CB400-V!",
        "★ [KT CHÉO] Kiểm tra râu chờ khi nâng tầng.",
    ]
    for i, ln in enumerate(c4_notes):
        g1.draw_text(ctx, ln, xs_c[3] + 2.5 * MM, cy_c + (60.5 + i * 4.25) * MM, 3.0,
                     ln.startswith("★"), "#b91c1c" if ln.startswith("★") else "#1e293b", "left", max_w_pt=cw_c - 4.5 * MM)


# =============================================================================
# TỜ 4: KC2-04 — CHI TIẾT ĐAN SẮT CÁC DẦM & BẢNG THỐNG KÊ CỠ SẮT – LOẠI SẮT
# =============================================================================
def build_kc2_sheet_4_beams_schedule(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KC2-04",
        "CHI TIẾT ĐAN SẮT CÁC DẦM TẦNG 2 & BẢNG THỐNG KÊ CỠ SẮT – LOẠI SẮT TOÀN TẦNG 2",
        "TCVN 5574:2018 (Đ.10.3.1–10.3.4 & Bảng 19) · Vùng nối thép · 6 mặt cắt ngang dầm chuẩn · Tổng hợp đủ 15 nhóm cấu kiện Tầng 2",
        4, 4,
    )

    # KHU VỰC A1 (TRÁI TRÊN): MẶT CẮT DỌC ĐIỂN HÌNH DẦM CHÍNH DC → CÔNG-XÔN CX
    a1x, a1y, a1w, a1h = 7.5 * MM, 20.8 * MM, 117.0 * MM, 80.5 * MM
    g1.draw_rect_box(ctx, a1x, a1y, a1w, a1h, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, a1x, a1y, a1w, 5.5 * MM, fill="#0f172a", stroke="#0f172a", lw=0.5)
    g1.draw_text(ctx, "A1. MẶT CẮT DỌC DẦM KHUNG CHÍNH DC → CÔNG-XÔN CX (QUY TẮC NỐI & ĐAI)", a1x + a1w * 0.5, a1y + 3.8 * MM, 3.65, True, "#ffffff", "center")

    bx0, by0 = a1x + 10.0 * MM, a1y + 24.0 * MM
    col_w = 8.0 * MM
    span_w = 64.0 * MM
    cant_w = 22.0 * MM
    beam_h = 19.0 * MM

    # Cột trái + Cột biên + Thân dầm + Công-xôn
    g1.draw_rect_box(ctx, bx0, by0 - 8.5 * MM, col_w, 42.0 * MM, fill="#e2e8f0", stroke="#334155", lw=0.7)
    g1.draw_rect_box(ctx, bx0 + col_w + span_w, by0 - 8.5 * MM, col_w, 42.0 * MM, fill="#e2e8f0", stroke="#334155", lw=0.7)
    g1.draw_rect_box(ctx, bx0 + col_w, by0, span_w, beam_h, fill="#fff7ed", stroke="#9a3412", lw=0.8)
    g1.draw_rect_box(ctx, bx0 + 2 * col_w + span_w, by0, cant_w, beam_h - 4.0 * MM, fill="#f0fdf4", stroke="#15803d", lw=0.8)

    # Thép đai: dày L/4 gần gối & toàn bộ nhịp công-xôn (a100), thưa giữa nhịp (a150)
    dx_list = (
        [bx0 + col_w + 2.0 + i * 3.0 for i in range(6)]
        + [bx0 + col_w + 21.5 + i * 5.2 for i in range(5)]
        + [bx0 + col_w + 46.5 + i * 3.0 for i in range(6)]
        + [bx0 + 2 * col_w + span_w + 2.0 + i * 3.0 for i in range(7)]
    )
    for dxp in dx_list:
        bh_cur = (beam_h - 6.0 * MM) if dxp > bx0 + 2 * col_w + span_w else (beam_h - 2.4 * MM)
        g1.draw_line(ctx, dxp, by0 + 1.4 * MM, dxp, by0 + 1.4 * MM + bh_cur, "#2563eb", 0.55)

    # Thép chủ lớp trên + mũ gối/công-xôn kéo neo L≥1.700 mm
    g1.draw_poly(ctx, [
        (bx0 + 2.2 * MM, by0 + 14.0 * MM),
        (bx0 + 2.2 * MM, by0 + 2.2 * MM),
        (bx0 + 2 * col_w + span_w + cant_w - 2.0 * MM, by0 + 2.2 * MM),
        (bx0 + 2 * col_w + span_w + cant_w - 2.0 * MM, by0 + 11.5 * MM),
    ], fill=None, stroke="#dc2626", lw=1.35, close=False)
    # Thanh gia cường mũ công-xôn neo sâu ≥ 1.700
    g1.draw_line(ctx, bx0 + col_w + span_w - 26.0 * MM, by0 + 4.3 * MM,
                 bx0 + 2 * col_w + span_w + cant_w - 2.2 * MM, by0 + 4.3 * MM, "#991b1b", 1.2)
    # Thép chủ lớp dưới
    g1.draw_poly(ctx, [
        (bx0 + 2.2 * MM, by0 + 8.5 * MM),
        (bx0 + 2.2 * MM, by0 + beam_h - 2.3 * MM),
        (bx0 + 2 * col_w + span_w - 2.2 * MM, by0 + beam_h - 2.3 * MM),
    ], fill=None, stroke="#1d4ed8", lw=1.25, close=False)
    g1.draw_line(ctx, bx0 + 2 * col_w + span_w - 2.0 * MM, by0 + beam_h - 6.3 * MM,
                 bx0 + 2 * col_w + span_w + cant_w - 2.0 * MM, by0 + beam_h - 6.3 * MM, "#1d4ed8", 1.0)

    # Đánh dấu vùng nối thép (Đỏ trên = giữa nhịp, Xanh dưới = gần gối)
    g1.draw_rect_box(ctx, bx0 + col_w + 21.0 * MM, by0 - 5.5 * MM, 22.0 * MM, 3.8 * MM, fill="#fef2f2", stroke="#dc2626", lw=0.55)
    g1.draw_text(ctx, "NỐI TRÊN (L/3 giữa)", bx0 + col_w + 32.0 * MM, by0 - 2.8 * MM, 2.75, True, "#b91c1c", "center")
    g1.draw_dim_h(ctx, bx0 + col_w + span_w - 26.0 * MM, bx0 + col_w + span_w, by0 - 11.2 * MM, "Neo mũ ≥ 1.700 mm", "#991b1b", by0, 3.0)

    g1.draw_rect_box(ctx, bx0 + col_w + 3.0 * MM, by0 + beam_h + 1.8 * MM, 17.5 * MM, 3.8 * MM, fill="#eff6ff", stroke="#1d4ed8", lw=0.55)
    g1.draw_text(ctx, "NỐI DƯỚI (L/4)", bx0 + col_w + 11.8 * MM, by0 + beam_h + 4.4 * MM, 2.7, True, "#1e40af", "center")

    # Ghi bước đai dưới dầm
    g1.draw_text(ctx, "Đai Ø8a100", bx0 + col_w + 10.0 * MM, by0 + beam_h + 10.5 * MM, 2.85, True, "#b91c1c", "center")
    g1.draw_text(ctx, "Đai Ø8a150 (giữa nhịp)", bx0 + col_w + 33.0 * MM, by0 + beam_h + 10.5 * MM, 2.85, True, "#2563eb", "center")
    g1.draw_text(ctx, "Ø8a100", bx0 + col_w + 55.0 * MM, by0 + beam_h + 10.5 * MM, 2.85, True, "#b91c1c", "center")
    g1.draw_text(ctx, "Ø8a100 suốt", bx0 + 2 * col_w + span_w + 11.0 * MM, by0 + beam_h + 10.5 * MM, 2.8, True, "#15803d", "center")

    # Neo biên
    g1.draw_text(ctx, "lan=40d", bx0 - 1.5, by0 + 13.0 * MM, 2.6, True, "#b91c1c", "right")
    g1.draw_text(ctx, "CX", bx0 + 2 * col_w + span_w + 11.0 * MM, by0 + 9.2 * MM, 3.0, True, "#166534", "center")

    a1_notes = [
        "• CẤM nối thép lớp trên sát cột hoặc gốc ban công; CẤM nối thép dưới giữa nhịp.",
        "• Nối chồng vùng kéo: l_lap = 35d–45d (≥ 40d CB400-V); nối so le ≤ 50% tại 1 mặt cắt.",
        "• Đai móc 135° neo lõi BT · Mạch ngừng dầm (nếu có) CHỈ đặt ở 1/3 giữa nhịp.",
        "• Bảo dưỡng ẩm ≥ 7 ngày · Tháo cốp pha: dầm trong ≥ 70% (14–21 ngày); CX 100% (28 ngày).",
    ]
    for i, ln in enumerate(a1_notes):
        g1.draw_text(ctx, ln, a1x + 3.0 * MM, a1y + (61.2 + i * 4.7) * MM, 3.05, i == 0,
                     "#b91c1c" if i == 0 else "#1e293b", "left", max_w_pt=a1w - 5.5 * MM)

    # KHU VỰC A2 (PHẢI TRÊN): 6 MẶT CẮT NGANG ĐAN SẮT CÁC DẦM T2
    a2x, a2y, a2w, a2h = 126.5 * MM, 20.8 * MM, 163.0 * MM, 80.5 * MM
    g1.draw_rect_box(ctx, a2x, a2y, a2w, a2h, fill="#ffffff", stroke="#334155", lw=0.75)
    g1.draw_rect_box(ctx, a2x, a2y, a2w, 5.5 * MM, fill="#0f766e", stroke="#0f766e", lw=0.5)
    g1.draw_text(ctx, "A2. 06 MẶT CẮT NGANG ĐAN SẮT CÁC NHÓM DẦM TẦNG 2 (ĐAI MÓC 135° · ĐƠN VỊ: mm)", a2x + a2w * 0.5, a2y + 3.8 * MM, 3.65, True, "#ffffff", "center")

    cw_s = 53.0 * MM
    ch_s = 36.2 * MM
    gx_s = 1.0 * MM
    gy_s = 1.0 * MM
    specs_sec = [
        (0, 0, 220, 440, "1. DC-B, DC1, DC-A (220×440)", "Dầm khung chính chu vi · a0=25", 3, 3, 2, "3Ø18", "3Ø18", "Giá 2Ø12", "Đai Ø8a100/150 (CB240-T)", False, "#9a3412", "#ffedd5"),
        (1, 0, 220, 440, "2. DC-Vát 45° (220×440)", "[CẦN KT CHÉO] Uốn + Xoắn · a0=25", 3, 3, 2, "3Ø20", "3Ø20", "Xoắn 2Ø14", "Đai kín Ø8a100 suốt nhịp", True, "#b91c1c", "#fee2e2"),
        (2, 0, 220, 400, "3. DC2, DC3 (220×400)", "Dầm khung ngang trong · a0=25", 3, 3, 2, "3Ø18", "3Ø18", "Giá 2Ø12", "Đai Ø8a100/150 (CB240-T)", False, "#9a3412", "#ffedd5"),
        (0, 1, 220, 350, "4. DP-T2A & DP-WC1", "220×350 / 200×350 · a0=25", 3, 3, 0, "3Ø16", "3Ø16", "", "Đai Ø8a100/150 + Đai treo", False, "#854d0e", "#fef9c3"),
        (1, 1, 220, 300, "5. CX-1..3, A, V1, V2 (220×300)", "[CẦN KT CHÉO] Công-xôn · a0=25–30", 3, 2, 0, "3Ø16*", "2Ø16", "", "Ø8a100 suốt · *Neo ≥1.700", True, "#15803d", "#dcfce7"),
        (2, 1, 180, 300, "6. DP-T2B · DT · DB-BC", "180×300 / 180×250 / 150×250", 2, 3, 0, "2Ø16/14", "3Ø16/2Ø14", "", "Ø8a100/150 · DT/DB: Ø6a100/150", False, "#5b21b6", "#ede9fe"),
    ]
    for col_i, row_i, bm, hm, ttl, sub, nt, nb, ns, lt, lb, ls, st, warn, acc, fconc in specs_sec:
        ccx = a2x + 1.0 * MM + cw_s * 0.5 + col_i * (cw_s + gx_s)
        ccy = a2y + 6.5 * MM + ch_s * 0.5 + row_i * (ch_s + gy_s)
        _draw_beam_section(ctx, ccx, ccy, cw_s, ch_s, bm, hm, ttl, sub,
                           nt, nb, ns, lt, lb, ls, st, cover_mm=25, is_warn=warn, accent=acc, fill_conc=fconc, bar_r=2.0)

    # KHU VỰC B (DƯỚI TRANG): BẢNG THỐNG KÊ TỔNG HỢP TOÀN BỘ CỠ SẮT, LOẠI SẮT, BƯỚC ĐAI & NEO (15 DÒNG)
    ty = 103.5 * MM
    g1.draw_text(ctx, "B. BẢNG THỐNG KÊ TIẾT DIỆN – CỠ SẮT – LOẠI SẮT – BƯỚC ĐAI – CHIỀU DÀI NEO TOÀN BỘ CỘT, DẦM, SÀN TẦNG 2 (TCVN 5574:2018)",
                 7.5 * MM, ty + 2.8 * MM, 4.35, True, "#0f172a", "left")

    col_w_tbl = [33.0 * MM, 22.0 * MM, 42.0 * MM, 41.0 * MM, 36.0 * MM, 33.0 * MM, 75.0 * MM]
    tbl_headers = [
        ("Mã cấu kiện (3D ↔ 2D)", "left"),
        ("Tiết diện (mm)", "center"),
        ("Thép lớp trên / Chủ cột", "left"),
        ("Thép lớp dưới / Thép giá", "left"),
        ("Thép đai (CB240-T)", "left"),
        ("a0 & Neo / Nối", "center"),
        ("Nguồn TCVN & Ghi chú kiểm tra chéo", "left"),
    ]
    tbl_rows = [
        {"cells": ["1. C1–C7 (7 cột chính T2)", "220×220", "4Ø18 CB400-V (dọc, cao 2,86m)", "Râu chờ 1.200 (440+760)", "Ø8a100 (gối) / a150", "a0=25 · Nối 720", "TCVN 5574 Đ.10.3 · TCVN 4453 Đ.6.6.3 (dừng +6,460)"], "bg": "#fef2f2", "bold_cols": {0, 2}},
        {"cells": ["2. CB1, CB2 (2 cột góc vát)", "220×220", "4Ø18 CB400-V (dọc, cao 2,86m)", "Râu 500 + gập L 700", "Ø8a100 / a150", "a0=25 · Nối 720", "Đế Hilti GM-CB1/2 [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#fff7ed", "bold_cols": {0, 2}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["3. CB4, CB5, CB6 (3 trụ Téc)", "180×180", "4Ø14 CB400-V (chủ đứng)", "Neo L xuống DP-WC1", "Ø6a100 / a150", "a0=25 · Neo 560", "Đỡ Téc 1,7t [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#f5f3ff", "bold_cols": {0, 2}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["4. DC-B, DC1, DC-A (3 dầm biên)", "220×440", "3Ø18 CB400-V (+2Ø16 gối)", "3Ø18 + Giá 2Ø12 CB300", "Ø8a100 / a150", "a0=25 · Neo 720", "TCVN 5574 Đ.10.3.2–10.3.4 (khung chu vi)"], "bg": "#ffffff", "bold_cols": {0, 2, 3}},
        {"cells": ["5. DC-Vát (Mặt tiền vát 45°)", "220×440", "3Ø20 CB400-V (nhịp 5,58m)", "3Ø20 + Xoắn 2Ø14", "Đai kín Ø8a100 suốt", "a0=25 · Neo 800", "Uốn + xoắn [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#fef2f2", "bold_cols": {0, 2, 4}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["6. DC2, DC3 (2 dầm ngang)", "220×400", "3Ø18 CB400-V", "3Ø18 + Giá 2Ø12 CB300", "Ø8a100 / a150", "a0=25 · Neo 720", "TCVN 5574 Đ.10.3.2–10.3.4 (khung trong nhà)"], "bg": "#f8fafc", "bold_cols": {0, 2, 3}},
        {"cells": ["7. DP-T2A (x=6,26m · tường P2)", "220×350", "3Ø16 CB400-V", "3Ø16 CB400-V", "Ø8a100 / a150 + treo", "a0=25 · Neo 600", "TCVN 5574 Đ.10.3.4 (đã giảm tải do bỏ CB3)"], "bg": "#ffffff", "bold_cols": {0, 2, 3}},
        {"cells": ["8. DP-WC1 & DP-WC1B", "200×350 / 320", "3Ø16 (WC1) · 2Ø16 (WC1B)", "3Ø16 CB400-V", "Ø8a100 / a150 + treo", "a0=25 · Neo 600", "Đỡ chân CB4 [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#f8fafc", "bold_cols": {0, 2, 3}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["9. DP-T2B (khóa lỗ thang z=2,67)", "180×300", "2Ø16 CB400-V", "3Ø16 CB400-V", "Ø8a100 / a150 + treo", "a0=25 · Neo 600", "Bo lỗ thang [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#fffbeb", "bold_cols": {0, 2, 3}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["10. DP-TH & DP-MG (mép lỗ/MG)", "160×260 / 220", "2Ø14 CB400-V", "2Ø14 CB400-V", "Ø6a100 / a150", "a0=25 · Neo 500", "+ 4 bó xiên 3Ø12 góc 45° [CẦN KT CHÉO]"], "bg": "#fffbeb", "bold_cols": {0, 2, 3}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["11. CX-1..3, CX-A, CX-V1, CX-V2", "220×300", "3Ø16 CB400-V (liền không nối)", "2Ø16 CB400-V", "Ø8a100 suốt nhịp", "a0=25–30 · ≥1.700", "Tháo chống 28 ngày [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#f0fdf4", "bold_cols": {0, 2, 5}, "color_cols": {2: "#b91c1c", 5: "#b91c1c", 6: "#b91c1c"}},
        {"cells": ["12. DB-BC1, DB-BC2 (bo ngoài BC)", "150×250", "2Ø14 CB400-V", "2Ø14 CB400-V", "Ø6a100 / a150", "a0=25–30 · Neo 500", "Đổ liền gờ chắn 60×120 + rãnh chỉ ngắt nước"], "bg": "#f0fdf4", "bold_cols": {0, 2, 3}},
        {"cells": ["13. DT-1, DT-2, DT-3, DT-4 (+6,000)", "180×250", "2Ø14 CB400-V", "2Ø14 CB400-V", "Ø6a100 / a150", "a0=25–30 · Neo 550", "Khung Téc 1,7t [CẦN KỸ SƯ KIỂM TRA CHÉO]"], "bg": "#f5f3ff", "bold_cols": {0, 2, 3}, "color_cols": {6: "#b91c1c"}},
        {"cells": ["14. GT (B,1,A,Vát) & LT-P1/P2", "110×150 / 120", "2Ø10 CB300-V (LT: 2Ø10)", "2Ø10 CB300-V", "Ø6a200 (LT: Ø6a150)", "a0=20 · Ty M12×450", "Khóa đỉnh tường + chống gió bốc mái tôn"], "bg": "#fffbeb", "bold_cols": {0, 2, 3}},
        {"cells": ["15. Bản sàn T2, Ban công & Téc", "Dày 120 mm", "BC Ø12a150 (neo 1.700) · Téc Ø10a120", "Ø10a150/180 (ngắn dưới)", "Chân chó Ø10@800", "a0=20 (BC/Téc 25)", "TCVN 5574 Đ.10.4 · WC P2 dày 100 Ø8a150"], "bg": "#ecfeff", "bold_cols": {0, 2, 3}, "color_cols": {2: "#b91c1c"}},
        {"cells": ["16. TG-1..3 & TB-BC1..3 (6 trụ BC)", "150×150 (lõi 130²)", "4Ø12 CB400-V (cao 1,075m)", "Râu chờ 580 bẻ L + Mã M12", "Ø6a100 / a150", "a0=25 · Neo ≥360", "3 trụ góc giàn hoa + 3 trụ giữa [CẦN KT CHÉO]"], "bg": "#fff7ed", "bold_cols": {0, 2}, "color_cols": {6: "#b91c1c"}},
    ]
    tbl_end_y = _draw_table(ctx, 7.5 * MM, ty + 4.5 * MM, col_w_tbl, tbl_headers, tbl_rows,
                            header_bg="#0f172a", row_h=4.95 * MM, header_h=6.2 * MM, font_pt=3.6, pad_x=1.5)

    # Dòng ghi chú chân trang gọn dưới bảng
    g1.draw_rect_box(ctx, 7.5 * MM, tbl_end_y + 1.4 * MM, 282.0 * MM, 7.8 * MM, fill="#fef2f2", stroke="#dc2626", lw=0.65)
    g1.draw_text(ctx,
                 "Ghi chú vật liệu: Bê tông B20 (M250) · Thép dọc CB400-V (Rs=350 MPa) · Thép cấu tạo/giằng CB300-V (Rs=260 MPa) · Thép đai trơn CB240-T (Rsw=170 MPa, móc 135°).  |  "
                 "Đơn vị: mm · NGÀY XUẤT: " + g1.DATE_ONLY_STR + " · TCVN 5574:2018 · TCVN 2737:2023 · TCVN 4453:1995.",
                 148.5 * MM, tbl_end_y + 6.4 * MM, size_pt=3.75, bold=True, color="#991b1b", align="center", max_w_pt=276.0 * MM)


def build_all_sheets():
    return [
        build_kc2_sheet_1_plan,
        build_kc2_sheet_2_slab,
        build_kc2_sheet_3_elevation_columns,
        build_kc2_sheet_4_beams_schedule,
    ]


def generate_all():
    builders = build_all_sheets()
    # 1) PDF gộp 4 tờ A4 Ngang
    surf_all = cairo.PDFSurface(PDF_ALL_OUT, PAGE_W, PAGE_H)
    ctx_all = cairo.Context(surf_all)
    for idx, fn in enumerate(builders):
        if idx > 0:
            ctx_all.show_page()
        fn(ctx_all)
    surf_all.finish()
    print(f"PDF_KC2_ALL_OK: {PDF_ALL_OUT} ({os.path.getsize(PDF_ALL_OUT):,} bytes)")

    # 2) 4 PDF lẻ + 4 SVG Vector (namespace id theo tờ tránh trùng glyph trong HTML!)
    svg_pages = []
    for idx, (fn, out_pdf) in enumerate(zip(builders, SINGLE_PDFS)):
        s_pdf = cairo.PDFSurface(out_pdf, PAGE_W, PAGE_H)
        fn(cairo.Context(s_pdf))
        s_pdf.finish()
        print(f"  + {os.path.basename(out_pdf)} ({os.path.getsize(out_pdf):,} bytes)")

        tmp_svg = out_pdf.replace(".pdf", ".tmp.svg")
        s_svg = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
        fn(cairo.Context(s_svg))
        s_svg.finish()
        with open(tmp_svg, "r", encoding="utf-8") as sf:
            svg_txt = sf.read()
        os.remove(tmp_svg)
        svg_txt = re.sub(r'<\?xml[^>]*\?>', '', svg_txt).strip()
        pfx = f"kc{idx}_"
        svg_txt = re.sub(r'\bid="([^"]+)"', rf'id="{pfx}\1"', svg_txt)
        svg_txt = re.sub(r'(\b(?:xlink:)?href="#)([^"]+)"', rf'\1{pfx}\2"', svg_txt)
        svg_txt = re.sub(r'(url\(#)([^)]+)\)', rf'\1{pfx}\2)', svg_txt)
        svg_txt = svg_txt.replace(
            "<svg ",
            '<svg class="cad-sheet-svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" ',
            1,
        )
        svg_pages.append(svg_txt)

    # 3) HTML Vector Viewer độc lập (Zoom 800%, Pan chuột, Chọn tờ & Gộp PDF A4)
    single_names = [os.path.basename(p) for p in SINGLE_PDFS]
    meta = [
        ("KC2-01", "KC2-01: Mặt bằng Kết cấu Cột – Dầm Sàn T2 & Khung Téc", "mb"),
        ("KC2-02", "KC2-02: Mặt bằng Đan sắt Sàn · Ban công · Lỗ thang", "san"),
        ("KC2-03", "KC2-03: Mặt đứng Khung · Cột · Trụ Téc · Râu chờ T3", "cot"),
        ("KC2-04", "KC2-04: Chi tiết Đan sắt Dầm & Bảng Thống kê Thép", "dam"),
    ]
    sheet_cards = "\n".join(
        f"""      <section class="sheet-card{'' if i == 0 else ' hidden-sheet'}" data-idx="{i}">
        <div class="sheet-card-bar only-owner-print">
          <label class="card-check-wrap">
            <input type="checkbox" class="card-select-chk" data-idx="{i}" checked />
            <span class="card-code">{meta[i][0]}</span>
            <span class="card-name">{meta[i][1]}</span>
          </label>
          <div class="card-bar-actions">
            <button type="button" class="btn-mini btn-mini-print" data-print-one="{i}">🖨️ In lẻ</button>
            <a class="btn-mini btn-mini-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}">⬇️ PDF lẻ</a>
          </div>
        </div>
        {svg_pages[i]}
      </section>"""
        for i in range(4)
    )
    dialog_rows = "\n".join(
        f"""        <div class="pm-row" data-row-idx="{i}">
          <label class="pm-row-label">
            <input type="checkbox" class="pm-chk" data-idx="{i}" checked />
            <span class="pm-badge">{meta[i][0]}</span>
            <span class="pm-title">{meta[i][1]}</span>
          </label>
          <div class="pm-row-btns">
            <button type="button" class="pm-btn-one" data-print-one="{i}">🖨️ In lẻ</button>
            <a class="pm-btn-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}">⬇️ PDF lẻ</a>
          </div>
        </div>"""
        for i in range(4)
    )
    single_js = ",\n        ".join(f"'{n}'" for n in single_names)
    meta_js = ",\n        ".join(f"{{ code: '{m[0]}', name: '{m[1]}' }}" for m in meta)

    html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bản vẽ 2D Chi tiết Kết cấu &amp; Đan sắt Tầng 2 (TCVN) — {g1.NOW_STR}</title>
  <style>
    * {{ box-sizing: border-box; user-select: none; }}
    html, body {{ margin: 0; height: 100%; overflow: hidden; font-family: 'DejaVu Sans', Inter, system-ui, sans-serif; background: #1e293b; color: #0f172a; }}
    .toolbar {{ position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: #0f172a; color: #fff; padding: 7px 12px; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px; border-bottom: 1px solid #334155; }}
    .tabs, .actions {{ display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }}
    .tab-btn {{ border: 1px solid #475569; background: #1e293b; color: #e2e8f0; border-radius: 7px; padding: 5px 9px; font-size: 11px; font-weight: 700; cursor: pointer; }}
    .tab-btn.active {{ background: #d97706; border-color: #fbbf24; color: #fff; }}
    .btn {{ border: none; border-radius: 7px; padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer; text-decoration: none; color: #fff; background: #334155; }}
    .btn-pdf {{ background: #dc2626; }}
    .btn-print {{ background: #2563eb; }}
    .btn-merge {{ background: #7c3aed; }}
    .btn-back {{ background: #059669; }}
    #cad-viewport {{ position: fixed; top: 48px; left: 0; right: 0; bottom: 0; overflow: auto; cursor: grab; background: #334155; }}
    #cad-viewport.dragging {{ cursor: grabbing; }}
    #cad-stage {{ min-width: 100%; padding: 18px; display: flex; flex-direction: column; align-items: center; gap: 20px; }}
    .sheet-card {{ width: 1260px; background: #fff; border-radius: 6px; box-shadow: 0 10px 28px rgba(0,0,0,0.4); overflow: hidden; }}
    .sheet-card.hidden-sheet {{ display: none; }}
    .sheet-card-bar {{ display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 12px; background: #f8fafc; border-bottom: 1px solid #cbd5e1; font-size: 11.5px; }}
    .card-check-wrap {{ display: flex; align-items: center; gap: 7px; cursor: pointer; font-weight: 700; }}
    .card-code {{ background: #9a3412; color: #fff; font-size: 10px; font-weight: 800; padding: 2px 6px; border-radius: 5px; }}
    .card-bar-actions {{ display: flex; gap: 5px; }}
    .btn-mini {{ border: 1px solid #cbd5e1; border-radius: 6px; padding: 3px 8px; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: none; }}
    .btn-mini-print {{ background: #eff6ff; color: #1d4ed8; }}
    .btn-mini-dl {{ background: #fef2f2; color: #b91c1c; }}
    .cad-sheet-svg {{ width: 100%; height: auto; display: block; pointer-events: none; }}
    #print-merge-dialog {{ margin: auto; padding: 0; border: 1px solid #cbd5e1; border-radius: 12px; width: min(680px, 94vw); overflow: hidden; box-shadow: 0 24px 60px rgba(0,0,0,0.45); }}
    #print-merge-dialog[open] {{ display: flex; flex-direction: column; }}
    #print-merge-dialog::backdrop {{ background: rgba(15,23,42,0.6); }}
    .pm-head {{ display: flex; justify-content: space-between; align-items: center; padding: 11px 15px; background: #0f172a; color: #fff; }}
    .pm-head h2 {{ margin: 0; font-size: 14px; }}
    .pm-body {{ padding: 12px 15px; display: flex; flex-direction: column; gap: 9px; }}
    .pm-list {{ border: 1px solid #e2e8f0; border-radius: 9px; overflow: hidden; }}
    .pm-row {{ display: flex; align-items: center; justify-content: space-between; padding: 7px 10px; border-bottom: 1px solid #f1f5f9; }}
    .pm-row:last-child {{ border-bottom: none; }}
    .pm-row-label {{ display: flex; align-items: center; gap: 7px; font-size: 12px; font-weight: 700; cursor: pointer; }}
    .pm-badge {{ background: #9a3412; color: #fff; font-size: 10px; padding: 2px 6px; border-radius: 4px; }}
    .pm-row-btns {{ display: flex; gap: 5px; }}
    .pm-btn-one, .pm-btn-dl {{ border: 1px solid #cbd5e1; border-radius: 6px; padding: 3px 8px; font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: none; }}
    .pm-btn-one {{ background: #eff6ff; color: #1d4ed8; }}
    .pm-btn-dl {{ background: #fef2f2; color: #b91c1c; }}
    .pm-foot {{ display: flex; justify-content: space-between; align-items: center; padding: 10px 15px; background: #f8fafc; border-top: 1px solid #e2e8f0; }}
    @page {{ size: 297mm 210mm; margin: 0mm; }}
    @media print {{
      body {{ background: #fff; print-color-adjust: exact; -webkit-print-color-adjust: exact; }}
      .toolbar, .sheet-card-bar, #print-merge-dialog {{ display: none !important; }}
      #cad-viewport {{ position: static; overflow: visible; background: #fff; }}
      #cad-stage {{ padding: 0; gap: 0; display: block; width: 297mm; }}
      .sheet-card {{ width: 297mm !important; height: 209.6mm !important; box-shadow: none; border-radius: 0; page-break-after: always; break-after: page; }}
      .sheet-card.hidden-sheet {{ display: none !important; }}
      .sheet-card.print-include {{ display: block !important; }}
      .sheet-card.print-exclude {{ display: none !important; }}
      .sheet-card.print-last {{ page-break-after: auto !important; break-after: auto !important; }}
      .cad-sheet-svg {{ width: 297mm !important; height: auto !important; }}
    }}
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="tabs">
      <span style="background:#b45309;padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:800;">🏗️ KẾT CẤU T2 · {g1.DATE_ONLY_STR}</span>
      <button type="button" class="tab-btn active" data-sheet="0">1️⃣ KC2-01: MB Dầm–Cột</button>
      <button type="button" class="tab-btn" data-sheet="1">2️⃣ KC2-02: Đan sắt Sàn–BC</button>
      <button type="button" class="tab-btn" data-sheet="2">3️⃣ KC2-03: Mặt đứng &amp; Cột</button>
      <button type="button" class="tab-btn" data-sheet="3">4️⃣ KC2-04: Sắt Dầm &amp; Bảng thép</button>
      <button type="button" class="tab-btn" data-sheet="all">📚 Tất cả (4 tờ)</button>
    </div>
    <div class="actions">
      <button type="button" class="btn" id="btn-out">➖</button>
      <button type="button" class="btn" id="btn-reset">100%</button>
      <button type="button" class="btn" id="btn-in">➕</button>
      <a class="btn btn-pdf only-owner-download" id="btn-dl" href="{single_names[0]}" download="{single_names[0]}">⬇️ PDF Tờ này</a>
      <a class="btn btn-pdf only-owner-download" href="{os.path.basename(PDF_ALL_OUT)}" download="{os.path.basename(PDF_ALL_OUT)}">📦 PDF 4 tờ</a>
      <button type="button" class="btn btn-merge only-owner-print" id="btn-open-pm">🗂️ Chọn &amp; Gộp PDF</button>
      <button type="button" class="btn btn-print only-owner-print" id="btn-print-quick">🖨️ In A4</button>
      <a class="btn btn-back" href="Nha_2_Tang_3D_Chia_Se.html">🏠 Mở 3D</a>
    </div>
  </header>
  <div id="cad-viewport"><div id="cad-stage">{sheet_cards}</div></div>
  <dialog id="print-merge-dialog" class="only-owner-print">
    <div class="pm-head"><h2>🖨️ Chọn Tờ In &amp; Gộp PDF Kết cấu Tầng 2 (A4 Ngang)</h2><button type="button" id="pm-close" class="btn">✕</button></div>
    <div class="pm-body">
      <div class="pm-list">{dialog_rows}</div>
    </div>
    <div class="pm-foot">
      <span id="pm-sum" style="font-size:12px;font-weight:700;">Đã chọn 4 / 4 tờ</span>
      <button type="button" class="btn btn-print" id="pm-print">🖨️ In / Lưu Gộp PDF</button>
    </div>
  </dialog>
  <script>
    (function () {{
      var vp = document.getElementById('cad-viewport'), st = document.getElementById('cad-stage');
      var cards = document.querySelectorAll('.sheet-card'), tabs = document.querySelectorAll('.tab-btn');
      var btnReset = document.getElementById('btn-reset'), btnDl = document.getElementById('btn-dl');
      var dlg = document.getElementById('print-merge-dialog');
      var cardChks = document.querySelectorAll('.card-select-chk'), pmChks = document.querySelectorAll('.pm-chk');
      var singleFiles = [{single_js}];
      var meta = [{meta_js}];
      var sel = [true, true, true, true], mode = '0', scale = 1.0, BASE_W = 1260;
      var hasCustomView = false, isRestoring = true, saveTimer = null;
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_kc2_v1';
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
          hasCustomView: hasCustomView,
          selectedSheets: sel.slice()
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
        var padBuf = (vp.clientWidth < 768) ? 14 : 36;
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
          scale = Math.max(0.22, Math.min(8.0, nextS));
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
        if (mode === 'all') {{ btnDl.href = '{os.path.basename(PDF_ALL_OUT)}'; btnDl.setAttribute('download', '{os.path.basename(PDF_ALL_OUT)}'); }}
        else {{ var idx = Number(mode); btnDl.href = singleFiles[idx]; btnDl.setAttribute('download', singleFiles[idx]); }}
      }}
      function syncSel() {{
        var n = 0;
        for (var i = 0; i < 4; i++) {{
          if (sel[i]) n++;
          if (cardChks[i]) cardChks[i].checked = sel[i];
          if (pmChks[i]) pmChks[i].checked = sel[i];
        }}
        document.getElementById('pm-sum').textContent = 'Đã chọn ' + n + ' / 4 tờ';
      }}
      function printIdx(indices) {{
        if (!indices.length) return alert('Hãy chọn ít nhất 1 tờ!');
        if (dlg && dlg.open) dlg.close();
        var map = {{}}; indices.forEach(function (i) {{ map[i] = true; }});
        var last = indices[indices.length - 1];
        cards.forEach(function (c) {{
          var i = Number(c.getAttribute('data-idx'));
          c.classList.remove('print-include', 'print-exclude', 'print-last');
          c.classList.add(map[i] ? 'print-include' : 'print-exclude');
          if (i === last) c.classList.add('print-last');
        }});
        setTimeout(function () {{ window.print(); }}, 40);
      }}
      window.addEventListener('afterprint', function () {{
        cards.forEach(function (c) {{ c.classList.remove('print-include', 'print-exclude', 'print-last'); }});
      }});
      tabs.forEach(function (b) {{
        b.addEventListener('click', function () {{
          applyActiveTab(b.getAttribute('data-sheet'));
          hasCustomView = false;
          fit();
          saveStateNow();
        }});
      }});
      cardChks.forEach(function (c) {{ c.addEventListener('change', function () {{ sel[Number(c.getAttribute('data-idx'))] = c.checked; syncSel(); scheduleSave(100); }}); }});
      pmChks.forEach(function (c) {{ c.addEventListener('change', function () {{ sel[Number(c.getAttribute('data-idx'))] = c.checked; syncSel(); scheduleSave(100); }}); }});
      document.querySelectorAll('[data-print-one]').forEach(function (b) {{ b.addEventListener('click', function () {{ printIdx([Number(b.getAttribute('data-print-one'))]); }}); }});
      document.getElementById('btn-print-quick').addEventListener('click', function () {{
        if (mode === 'all') {{ var arr = []; sel.forEach(function (v, i) {{ if (v) arr.push(i); }}); printIdx(arr); }}
        else printIdx([Number(mode)]);
      }});
      document.getElementById('btn-open-pm').addEventListener('click', function () {{ syncSel(); dlg.showModal(); }});
      document.getElementById('pm-close').addEventListener('click', function () {{ dlg.close(); }});
      document.getElementById('pm-print').addEventListener('click', function () {{ var arr = []; sel.forEach(function (v, i) {{ if (v) arr.push(i); }}); printIdx(arr); }});
      document.getElementById('btn-in').addEventListener('click', function () {{ scale = Math.min(8, scale * 1.25); hasCustomView = true; applyW(); scheduleSave(60); }});
      document.getElementById('btn-out').addEventListener('click', function () {{ scale = Math.max(0.22, scale / 1.25); hasCustomView = true; applyW(); scheduleSave(60); }});
      btnReset.addEventListener('click', function () {{ hasCustomView = false; fit(); saveStateNow(); }});
      vp.addEventListener('scroll', function () {{
        if (isRestoring) return;
        hasCustomView = true;
        scheduleSave(60);
      }}, {{ passive: true }});
      vp.addEventListener('wheel', function (e) {{
        if (e.ctrlKey) {{ e.preventDefault(); scale = Math.max(0.22, Math.min(8, scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15))); hasCustomView = true; applyW(); scheduleSave(60); }}
      }}, {{ passive: false }});
      var drag = false, sx = 0, sy = 0, sl = 0, st0 = 0;
      vp.addEventListener('mousedown', function (e) {{ if (!e.target.closest('.sheet-card-bar,a,button,input')) {{ drag = true; vp.classList.add('dragging'); sx = e.clientX; sy = e.clientY; sl = vp.scrollLeft; st0 = vp.scrollTop; }} }});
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
        if (Array.isArray(saved.selectedSheets) && saved.selectedSheets.length === 4) {{
          sel = saved.selectedSheets.map(Boolean);
        }}
        if (typeof saved.mode === 'string' && document.querySelector('.tab-btn[data-sheet="' + saved.mode + '"]')) {{
          applyActiveTab(saved.mode);
        }}
        syncSel();
        var targetSL = Math.max(0, Number(saved.scrollLeft) || 0);
        var targetST = Math.max(0, Number(saved.scrollTop) || 0);
        if (typeof saved.scale === 'number' && isFinite(saved.scale) && saved.scale >= 0.20 && saved.scale <= 8.0) {{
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
        syncSel(); fit();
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
    print(f"HTML_KC2_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
