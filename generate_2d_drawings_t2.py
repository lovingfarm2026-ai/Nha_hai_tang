#!/usr/bin/env python3
"""
Xuất Hồ sơ 4 Bản vẽ Kỹ thuật Thi công 2D Tầng 2 — CHUẨN KHUNG GIẤY A4 NGANG (297 × 210 mm):
  - File PDF tổng hợp 4 tờ A4: Ban_Ve_Thi_Cong_2D_Tang_2.pdf
  - 4 File PDF xuất lẻ từng bản vẽ A4:
      1) Ban_Ve_T2_01_Kien_Truc_Noi_That_Dam_San.pdf
      2) Ban_Ve_T2_02_Cap_Thoat_Nuoc_Thong_Gio.pdf
      3) Ban_Ve_T2_03_He_Thong_Dien_Chong_Set.pdf
      4) Ban_Ve_T2_04_Ket_Cau_Mai_Ton_Tran_Gia.pdf
  - Trình xem CAD 2D Vector sắc nét: Ban_Ve_Thi_Cong_2D_Tang_2.html
"""
import math
import os
import re
import cairo

import generate_2d_drawings as g1

ROOT = os.path.dirname(os.path.abspath(__file__))
PDF_ALL_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_2.pdf")
SINGLE_PDFS = [
    os.path.join(ROOT, "Ban_Ve_T2_01_Kien_Truc_Noi_That_Dam_San.pdf"),
    os.path.join(ROOT, "Ban_Ve_T2_02_Cap_Thoat_Nuoc_Thong_Gio.pdf"),
    os.path.join(ROOT, "Ban_Ve_T2_03_He_Thong_Dien_Chong_Set.pdf"),
    os.path.join(ROOT, "Ban_Ve_T2_04_Ket_Cau_Mai_Ton_Tran_Gia.pdf"),
]
HTML_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_2.html")

MM = g1.MM
PAGE_W = g1.PAGE_W
PAGE_H = g1.PAGE_H


def draw_t2_walls_and_openings(ctx, tr, wall_fill="#cbd5e1"):
    """Vẽ tường bao Tầng 2, ban công đua 0,90m 2 mặt, vách ngăn P1/Sảnh/P2, 2 khối WC, cửa đi & cửa sổ."""
    # Ban công đua 0,90 m dọc mặt ngõ 8m & mặt tiền vát 45°
    balc_poly = [
        tr.pt(0.0, 4.31), tr.pt(7.99, 4.31), tr.pt(12.00, 0.30),
        tr.pt(12.64, 0.94), tr.pt(8.36, 5.21), tr.pt(0.0, 5.21),
    ]
    g1.draw_poly(ctx, balc_poly, fill="#f0fdf4", stroke="#15803d", lw=0.85, dash=[4, 2.5], close=True)

    # Sàn trong nhà Tầng 2
    floor_poly = [
        tr.pt(0.0, 0.0), tr.pt(12.00, 0.0), tr.pt(12.00, 0.30),
        tr.pt(7.99, 4.31), tr.pt(0.0, 4.31),
    ]
    g1.draw_poly(ctx, floor_poly, fill="#ffffff", stroke="#334155", lw=0.75, close=True)

    # =========================================================================
    # HỆ DẦM & CỘT DƯỚI SÀN TẦNG 2 (ĐƯỜNG ĐỨT MỜ ĐỂ THAM CHIẾU NÉ DẦM KHI BỐ TRÍ THIẾT BỊ)
    # =========================================================================
    beams_under_t2 = [
        (0.11, 0.11, 11.88, 0.11, 0.22),   # Dầm chính Trục B (220×380)
        (0.11, 4.20, 9.30, 4.20, 0.22),    # Dầm chính Trục A (220×400)
        (0.11, 0.11, 0.11, 5.14, 0.22),    # Dầm Trục 1 + Công-xôn BC
        (4.23, 0.11, 4.23, 5.14, 0.22),    # Dầm Trục 2 + Công-xôn BC
        (7.18, 0.11, 7.18, 5.14, 0.22),    # Dầm Trục 3 + Công-xôn BC
        (7.94, 4.20, 11.88, 0.22, 0.22),   # Dầm mặt tiền vát 45° (220×450)
        (2.85, 0.11, 2.85, 4.20, 0.20),    # DP-WC1 (200×350)
        (2.85, 2.06, 4.23, 2.06, 0.20),    # Dầm đỡ vách trước WC P1
        (6.26, 0.11, 6.26, 4.20, 0.22),    # DP-T2A (220×350)
        (4.23, 2.67, 6.26, 2.67, 0.18),    # DP-T2B (180×300)
        (4.23, 1.34, 5.10, 1.34, 0.16),    # Dầm phụ đỡ sàn máy giặt
        (5.02, 1.42, 5.02, 2.58, 0.16),    # Dầm dọc ô thang
        (0.05, 5.14, 8.36, 5.14, 0.15),    # Dầm bo ngoài Ban công ngõ 8m
        (8.36, 5.14, 11.93, 1.56, 0.15),   # Dầm bo ngoài Ban công vát 45°
        (10.60, 0.22, 11.88, 1.50, 0.22),  # Dầm đeo đối trọng + công-xôn khóa góc phải Ban công (220×300)
    ]
    ctx.save()
    for x1, z1, x2, z2, bw in beams_under_t2:
        dx, dz = x2 - x1, z2 - z1
        L = (dx * dx + dz * dz) ** 0.5
        if L < 1e-6:
            continue
        nx, nz = -dz / L * (bw * 0.5), dx / L * (bw * 0.5)
        p1a = tr.pt(x1 - nx, z1 - nz)
        p2a = tr.pt(x2 - nx, z2 - nz)
        p2b = tr.pt(x2 + nx, z2 + nz)
        p1b = tr.pt(x1 + nx, z1 + nz)
        # Tô nền dầm siêu mờ để dễ nhận diện vùng có dầm dưới sàn
        ctx.new_path()
        ctx.move_to(*p1a)
        ctx.line_to(*p2a)
        ctx.line_to(*p2b)
        ctx.line_to(*p1b)
        ctx.close_path()
        ctx.set_source_rgba(0.96, 0.62, 0.04, 0.08)
        ctx.fill()
        # 2 mép dầm đường đứt mờ
        ctx.set_source_rgba(0.85, 0.47, 0.02, 0.45)
        ctx.set_line_width(0.65)
        ctx.set_dash([3.5, 2.2])
        ctx.move_to(*p1a)
        ctx.line_to(*p2a)
        ctx.move_to(*p1b)
        ctx.line_to(*p2b)
        ctx.stroke()
    # Cột Tầng 1 dưới sàn (vẽ viền đứt mờ màu đỏ nhạt để thấy rõ vị trí cột đỡ sàn)
    cols_under_t2 = [
        (0.11, 0.11), (0.11, 4.20), (4.23, 0.11), (4.23, 4.20),
        (7.18, 0.11), (7.18, 4.20), (11.17, 0.11), (7.94, 4.20), (11.88, 0.22),
    ]
    ctx.set_source_rgba(0.86, 0.15, 0.15, 0.35)
    ctx.set_line_width(0.7)
    ctx.set_dash([2.0, 1.5])
    for cx, cz in cols_under_t2:
        pc1 = tr.pt(cx - 0.13, cz - 0.13)
        pc2 = tr.pt(cx + 0.13, cz + 0.13)
        ctx.rectangle(pc1[0], pc1[1], pc2[0] - pc1[0], pc2[1] - pc1[1])
        ctx.stroke()
    ctx.restore()
    # Nhãn mờ tên các dầm chính/phụ/công-xôn dưới sàn (khớp 100% mã hiệu trên mô hình 3D)
    g1.draw_text(ctx, "DC-B 220×440", tr.pt(2.05, -0.02)[0], tr.pt(2.05, -0.02)[1], 3.8, False, "#b45309", "center")
    g1.draw_text(ctx, "DC-B 220×440", tr.pt(9.35, -0.02)[0], tr.pt(9.35, -0.02)[1], 3.8, False, "#b45309", "center")
    g1.draw_text(ctx, "DC-A 220×440", tr.pt(2.25, 4.39)[0], tr.pt(2.25, 4.39)[1], 3.7, False, "#b45309", "center")
    g1.draw_text(ctx, "DC1", tr.pt(0.28, 2.30)[0], tr.pt(0.28, 2.30)[1], 3.6, False, "#b45309", "left")
    g1.draw_text(ctx, "DC2", tr.pt(4.36, 3.65)[0], tr.pt(4.36, 3.65)[1], 3.6, False, "#b45309", "left")
    g1.draw_text(ctx, "DC3", tr.pt(7.32, 3.65)[0], tr.pt(7.32, 3.65)[1], 3.6, False, "#b45309", "left")
    g1.draw_text(ctx, "DC-Vát 220×440", tr.pt(10.45, 1.92)[0], tr.pt(10.45, 1.92)[1], 3.6, False, "#b45309", "center")
    g1.draw_text(ctx, "DP-WC1", tr.pt(2.85, 3.35)[0], tr.pt(2.85, 3.35)[1], 3.9, False, "#b45309", "center")
    g1.draw_text(ctx, "DP-WC1B", tr.pt(3.55, 2.18)[0], tr.pt(3.55, 2.18)[1], 3.6, False, "#b45309", "center")
    g1.draw_text(ctx, "DP-T2A", tr.pt(6.26, 2.28)[0], tr.pt(6.26, 2.28)[1], 3.9, False, "#b45309", "center")
    g1.draw_text(ctx, "DP-T2B", tr.pt(5.25, 2.76)[0], tr.pt(5.25, 2.76)[1], 3.8, False, "#b45309", "center")
    g1.draw_text(ctx, "CX-V2", tr.pt(11.35, 0.90)[0], tr.pt(11.35, 0.90)[1], 3.6, False, "#ea580c", "left")
    g1.draw_text(ctx, "DB-BC1 150×250", tr.pt(5.20, 5.02)[0], tr.pt(5.20, 5.02)[1], 3.5, False, "#ea580c", "center")
    g1.draw_text(ctx, "DB-BC2 150×250", tr.pt(11.12, 3.44)[0], tr.pt(11.12, 3.44)[1], 3.5, False, "#ea580c", "left")

    def wall_rect(x1, z1, x2, z2, fill=wall_fill):
        p1 = tr.pt(x1, z1)
        p2 = tr.pt(x2, z2)
        g1.draw_rect_box(ctx, min(p1[0], p2[0]), min(p1[1], p2[1]), abs(p2[0] - p1[0]), abs(p2[1] - p1[1]), fill=fill, stroke="#0f172a", lw=0.75)

    def window_h(x1, x2, z_mid, mode="slide-h"):
        p1 = tr.pt(x1, z_mid - 0.055)
        p2 = tr.pt(x2, z_mid + 0.055)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#dbeafe", stroke="#1d4ed8", lw=0.8)
        xm = (x1 + x2) / 2.0
        if mode == "slide-v":
            # Ký hiệu CAD cửa sổ TRƯỢT DỌC (2 lớp kính trong–ngoài suốt bề rộng + vạch đố giữa phân biệt)
            pa1, pa2 = tr.pt(x1, z_mid - 0.022), tr.pt(x2, z_mid - 0.022)
            pb1, pb2 = tr.pt(x1, z_mid + 0.022), tr.pt(x2, z_mid + 0.022)
            g1.draw_line(ctx, pa1[0], pa1[1], pa2[0], pa2[1], "#0369a1", 0.75)
            g1.draw_line(ctx, pb1[0], pb1[1], pb2[0], pb2[1], "#1d4ed8", 0.75, dash=[2.0, 1.4])
            pm1, pm2 = tr.pt(xm, z_mid - 0.055), tr.pt(xm, z_mid + 0.055)
            g1.draw_line(ctx, pm1[0], pm1[1], pm2[0], pm2[1], "#b91c1c", 0.75)
        else:
            # Ký hiệu CAD cửa sổ TRƯỢT NGANG 2 cánh hệ ray đôi (2 nét song song so le chồng giữa)
            pl1, pl2 = tr.pt(x1, z_mid - 0.018), tr.pt(xm + 0.03, z_mid - 0.018)
            pr1, pr2 = tr.pt(xm - 0.03, z_mid + 0.018), tr.pt(x2, z_mid + 0.018)
            g1.draw_line(ctx, pl1[0], pl1[1], pl2[0], pl2[1], "#1d4ed8", 0.8)
            g1.draw_line(ctx, pr1[0], pr1[1], pr2[0], pr2[1], "#0284c7", 0.8)

    def door_h(x1, x2, z_mid):
        p1 = tr.pt(x1, z_mid - 0.055)
        p2 = tr.pt(x2, z_mid + 0.055)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#fef3c7", stroke="#d97706", lw=0.8)

    def sliding_door_h(x1, x2, z_mid):
        p1 = tr.pt(x1, z_mid - 0.055)
        p2 = tr.pt(x2, z_mid + 0.055)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#fef3c7", stroke="#d97706", lw=0.75)
        # 2 nẹp khuôn bao đứng 30 mm hai bên trong lòng ô chờ đã trát (1.310 mm)
        for jx1, jx2 in [(x1, x1 + 0.030), (x2 - 0.030, x2)]:
            pj1, pj2 = tr.pt(jx1, z_mid - 0.055), tr.pt(jx2, z_mid + 0.055)
            g1.draw_rect_box(ctx, pj1[0], pj1[1], pj2[0] - pj1[0], pj2[1] - pj1[1], fill="#94a3b8", stroke="#334155", lw=0.55)
        xm = (x1 + x2) / 2.0
        # Đường ray trượt lắp ốp MẶT NGOÀI TƯỜNG ban công kéo dài 2,61 m (x = 3,965 → 6,575 m, z = 4,34 m)
        pr_rail1, pr_rail2 = tr.pt(3.965, 4.340), tr.pt(6.575, 4.340)
        g1.draw_line(ctx, pr_rail1[0], pr_rail1[1], pr_rail2[0], pr_rail2[1], "#475569", 1.15, dash=[2.5, 1.5])
        # 2 cánh nhôm kính 2.206×645 mm đặt sát mặt ngoài tường (z = 4,336 m), trượt mở tách sang 2 bên
        pl1, pl2 = tr.pt(x1 + 0.010, 4.336), tr.pt(xm, 4.336)
        pr1, pr2 = tr.pt(xm, 4.336), tr.pt(x2 - 0.010, 4.336)
        g1.draw_line(ctx, pl1[0], pl1[1], pl2[0], pl2[1], "#b45309", 1.1)
        g1.draw_line(ctx, pr1[0], pr1[1], pr2[0], pr2[1], "#92400e", 1.1)
        # 2 mũi tên đỏ chỉ hướng trượt mở tách sang TRÁI (←) và sang PHẢI (→) dọc mặt ngoài tường
        al1, al2 = tr.pt(xm - 0.16, 4.395), tr.pt(x1 - 0.34, 4.395)
        g1.draw_line(ctx, al1[0], al1[1], al2[0], al2[1], "#b91c1c", 0.65)
        g1.draw_line(ctx, al2[0], al2[1], al2[0] + 2.2, al2[1] - 1.3, "#b91c1c", 0.65)
        g1.draw_line(ctx, al2[0], al2[1], al2[0] + 2.2, al2[1] + 1.3, "#b91c1c", 0.65)
        ar1, ar2 = tr.pt(xm + 0.16, 4.395), tr.pt(x2 + 0.34, 4.395)
        g1.draw_line(ctx, ar1[0], ar1[1], ar2[0], ar2[1], "#b91c1c", 0.65)
        g1.draw_line(ctx, ar2[0], ar2[1], ar2[0] - 2.2, ar2[1] - 1.3, "#b91c1c", 0.65)
        g1.draw_line(ctx, ar2[0], ar2[1], ar2[0] - 2.2, ar2[1] + 1.3, "#b91c1c", 0.65)

    # Tường hậu Trục B & tường hồi trái Trục 1
    wall_rect(0.0, 0.0, 12.00, 0.11)
    wall_rect(0.0, 0.0, 0.11, 4.31)
    wall_rect(11.89, 0.0, 12.00, 0.30)

    # Tường mặt ngõ 8m Trục A (z = 4.20..4.31) với cửa đi/cửa sổ chính xác theo mô hình 3D:
    # P1: CS trái 0.42..1.32, Cửa BC 1.63..2.63, CS phải 2.94..3.84
    # Sảnh: Ô chờ cửa trượt 2 cánh lắp ray ốp mặt ngoài tường BC 4.615..5.925 (1.310×2.255 mm; ray ngoài 2,61 m x=3.965..6.575; 2 tấm 2.206×645 trượt tách 2 bên)
    # P2: CS mới 6.36..7.04 (né hoàn toàn Cột C6 7.07..7.29!)
    segs_a = [
        (0.00, 0.42), (1.32, 1.63), (2.63, 2.94), (3.84, 4.615), (5.925, 6.36), (7.04, 8.02)
    ]
    for a, b in segs_a:
        wall_rect(a, 4.20, b, 4.31)
    window_h(0.42, 1.32, 4.255, "slide-h")
    door_h(1.63, 2.63, 4.255)
    window_h(2.94, 3.84, 4.255, "slide-h")
    sliding_door_h(4.615, 5.925, 4.255)
    window_h(6.36, 7.04, 4.255, "slide-v")

    # Tường mặt tiền vát 45° (từ 7.99, 4.31 đến 12.00, 0.30): tổ hợp cửa gỗ đôi giữa + 2 cửa sổ 2 bên
    def f_pt(s, d_in):
        ux, uz = 0.70710678, -0.70710678
        nx, nz = -0.70710678, -0.70710678
        return tr.pt(9.995 + s * ux + d_in * nx, 2.305 + s * uz + d_in * nz)

    for s1, s2 in [(-2.84, -1.80), (-0.96, -0.645), (0.645, 0.96), (1.80, 2.84)]:
        g1.draw_poly(ctx, [f_pt(s1, 0), f_pt(s2, 0), f_pt(s2, 0.11), f_pt(s1, 0.11)], fill=wall_fill, stroke="#0f172a", lw=0.75)
    for s1, s2 in [(-1.80, -0.96), (0.96, 1.80)]:
        g1.draw_poly(ctx, [f_pt(s1, 0), f_pt(s2, 0), f_pt(s2, 0.11), f_pt(s1, 0.11)], fill="#dbeafe", stroke="#1d4ed8", lw=0.8)
        sm = (s1 + s2) / 2.0
        # Ký hiệu CAD cửa sổ TRƯỢT NGANG 2 cánh hệ ray đôi mặt tiền vát 45°
        pa1, pa2 = f_pt(s1, 0.040), f_pt(sm + 0.03, 0.040)
        pb1, pb2 = f_pt(sm - 0.03, 0.070), f_pt(s2, 0.070)
        g1.draw_line(ctx, pa1[0], pa1[1], pa2[0], pa2[1], "#1d4ed8", 0.8)
        g1.draw_line(ctx, pb1[0], pb1[1], pb2[0], pb2[1], "#0284c7", 0.8)
    # Khuôn bao gỗ đơn tường 110 (~45mm/bên) -> Ô chờ xây dựng 1.290 (-0.645..+0.645) + 2 cánh gỗ 605+592=1.197 (-0.5985..+0.5985)
    for j1, j2 in [(-0.645, -0.5985), (0.5985, 0.645)]:
        g1.draw_poly(ctx, [f_pt(j1, 0), f_pt(j2, 0), f_pt(j2, 0.11), f_pt(j1, 0.11)], fill="#b45309", stroke="#78350f", lw=0.75)
    g1.draw_poly(ctx, [f_pt(-0.5985, 0), f_pt(0.5985, 0), f_pt(0.5985, 0.11), f_pt(-0.5985, 0.11)], fill="#fef3c7", stroke="#d97706", lw=0.85)
    # Vạch phân chia 2 cánh cửa gỗ thực tế (Tấm 1: 605 · Tấm 2: 592 -> khe tại s = +0.0065)
    pd1, pd2 = f_pt(0.0065, 0), f_pt(0.0065, 0.11)
    g1.draw_line(ctx, pd1[0], pd1[1], pd2[0], pd2[1], "#92400e", 0.75)

    # Vách ngăn Phòng 1 - Sảnh (x = 4.18, cửa P1 z = 2.42..3.22 rộng 800mm) & Sảnh - Phòng 2 (x = 6.26, cửa P2 z = 2.70..3.50 rộng 800mm)
    for vx, dz0, dz1 in [(4.18, 2.42, 3.22), (6.26, 2.70, 3.50)]:
        wall_rect(vx - 0.055, 0.11, vx + 0.055, dz0)
        wall_rect(vx - 0.055, dz1, vx + 0.055, 4.20)
        p1 = tr.pt(vx - 0.055, dz0)
        p2 = tr.pt(vx + 0.055, dz1)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#fef3c7", stroke="#d97706", lw=0.8)

    # Khối WC Phòng 1 (lọt lòng 1.220 × 1.895: x=2.905..4.125, z=0.11..2.005) & Ô chờ Cửa nhôm WC P1 (758×1.932 gồm khung tại x=2.920..3.678, z=2.06)
    p_wc1a, p_wc1b = tr.pt(2.905, 0.11), tr.pt(4.125, 2.005)
    g1.draw_rect_box(ctx, p_wc1a[0], p_wc1a[1], p_wc1b[0] - p_wc1a[0], p_wc1b[1] - p_wc1a[1], fill="#ecfeff", stroke="#0891b2", lw=0.75)
    wall_rect(2.795, 0.11, 2.905, 2.115)        # Tường trái WC P1 (110mm)
    wall_rect(3.678, 2.005, 4.125, 2.115)       # Đố tường trước WC P1 (447mm)
    door_h(2.920, 3.678, 2.06)                  # Cửa nhôm NVS WC P1 (758×1.932mm gồm khung, mở vào trong)

    # Khối WC Phòng 2 (lọt lòng 970 × 1.865: x=6.315..7.285, z=0.11..1.975) & Ô chờ Cửa nhôm WC P2 (758×2.005 gồm khung tại x=6.527..7.285, z=2.03)
    p_wc2a, p_wc2b = tr.pt(6.315, 0.11), tr.pt(7.285, 1.975)
    g1.draw_rect_box(ctx, p_wc2a[0], p_wc2a[1], p_wc2b[0] - p_wc2a[0], p_wc2b[1] - p_wc2a[1], fill="#ecfeff", stroke="#0891b2", lw=0.75)
    wall_rect(7.285, 0.11, 7.395, 2.085)        # Tường phải WC P2 (110mm)
    wall_rect(6.315, 1.975, 6.527, 2.085)       # Đố tường trước WC P2 (212mm)
    door_h(6.527, 7.285, 2.03)                  # Cửa nhôm NVS WC P2 (758×2.005mm gồm khung, mở vào trong)

    # =========================================================================
    # THIẾT BỊ VỆ SINH TRONG WC P1 & WC P2 (KHỚP 100% TỌA ĐỘ MÔ HÌNH 3D)
    # =========================================================================
    def draw_toilet_horiz(wall_x, zc, facing_dir):
        # facing_dir: -1 (quay sang trái, gắn tường phải), +1 (quay sang phải, gắn tường trái)
        # Két nước sát tường
        tx0 = wall_x if facing_dir > 0 else wall_x - 0.17
        p_t = tr.pt(tx0, zc - 0.17)
        g1.draw_round_rect(ctx, p_t[0], p_t[1], tr.len(0.17), tr.len(0.34), 1.5, fill="#ffffff", stroke="#0f172a", lw=0.7)
        # Thân bồn cầu oval
        bx = wall_x + facing_dir * 0.37
        pb = tr.pt(bx, zc)
        ctx.save()
        ctx.translate(pb[0], pb[1])
        ctx.scale(tr.len(0.22), tr.len(0.16))
        ctx.arc(0, 0, 1.0, 0, 2 * 3.14159265)
        ctx.restore()
        ctx.set_source_rgb(1, 1, 1)
        ctx.fill_preserve()
        ctx.set_source_rgb(0.059, 0.090, 0.165)
        ctx.set_line_width(0.7)
        ctx.stroke()

    def draw_lavabo_horiz(wall_x, zc, facing_dir, w_z=0.44, d_x=0.34):
        lx0 = wall_x if facing_dir > 0 else wall_x - d_x
        pl = tr.pt(lx0, zc - w_z / 2)
        g1.draw_round_rect(ctx, pl[0], pl[1], tr.len(d_x), tr.len(w_z), 2.0, fill="#ffffff", stroke="#0284c7", lw=0.75)
        # Lòng chậu + lỗ thoát
        pi = tr.pt(lx0 + 0.05, zc - w_z / 2 + 0.05)
        g1.draw_round_rect(ctx, pi[0], pi[1], tr.len(d_x - 0.10), tr.len(w_z - 0.10), 1.5, fill="#e0f2fe", stroke="#0369a1", lw=0.5)
        g1.draw_circle(ctx, *tr.pt(wall_x + facing_dir * (d_x * 0.5), zc), 1.2, fill="#0369a1", stroke=None)

    def draw_shower_and_drain(sx, sz, dx, dz, bnl_x1, bnl_x2):
        # Vòi sen tắm (vòng tròn + tia)
        ps = tr.pt(sx, sz + 0.12)
        g1.draw_circle(ctx, ps[0], ps[1], tr.len(0.08), fill="#bae6fd", stroke="#0284c7", lw=0.7)
        g1.draw_line(ctx, *tr.pt(sx, sz), *ps, "#0284c7", 0.7)
        # Ga thoát sàn Inox 120x120
        pd = tr.pt(dx - 0.06, dz - 0.06)
        g1.draw_rect_box(ctx, pd[0], pd[1], tr.len(0.12), tr.len(0.12), fill="#e2e8f0", stroke="#334155", lw=0.6)
        g1.draw_line(ctx, pd[0], pd[1], pd[0] + tr.len(0.12), pd[1] + tr.len(0.12), "#334155", 0.45)
        g1.draw_line(ctx, pd[0] + tr.len(0.12), pd[1], pd[0], pd[1] + tr.len(0.12), "#334155", 0.45)
        # Bình nóng lạnh 20L treo cao (nét đứt đỏ cam)
        pbnl = tr.pt(bnl_x1, 0.12)
        g1.draw_rect_box(ctx, pbnl[0], pbnl[1], tr.len(bnl_x2 - bnl_x1), tr.len(0.20), fill=None, stroke="#dc2626", lw=0.65, dash=[2.2, 1.5])
        g1.draw_text(ctx, "BNL", tr.pt((bnl_x1 + bnl_x2) / 2, 0.24)[0], tr.pt((bnl_x1 + bnl_x2) / 2, 0.24)[1], 3.8, True, "#dc2626", "center")

    # 1) WC P1: Lavabo (4.12, 1.62), Bồn cầu (4.12, 0.98), Sen (3.48, 0.15), Ga thoát sàn (3.84, 0.34), BNL
    draw_lavabo_horiz(4.12, 1.62, -1, 0.45, 0.35)
    draw_toilet_horiz(4.12, 0.98, -1)
    draw_shower_and_drain(3.48, 0.14, 3.84, 0.34, 3.20, 3.74)

    # 2) WC P2: Lavabo gọn (6.32, 1.36), Bồn cầu (6.32, 0.84), Sen (6.84, 0.15), Ga thoát sàn (6.58, 0.36), BNL
    draw_lavabo_horiz(6.32, 1.36, +1, 0.40, 0.28)
    draw_toilet_horiz(6.32, 0.84, +1)
    draw_shower_and_drain(6.84, 0.14, 6.58, 0.36, 6.58, 7.10)

    # Ô cầu thang chữ U 21 bậc lên Tầng 2 (x = 4.34..6.20, z = 0.14..2.58; chiếu nghỉ quạt z = 0.14..1.04)
    # 1) Nền ô thang & khu vực thông tầng (Vế 1 từ z=0.14..1.26 hở, phần z=1.26..2.58 bị sàn máy giặt che; Vế 2 hở toàn bộ z=0.14..2.58)
    st_open_pts = [
        tr.pt(4.34, 0.14), tr.pt(6.20, 0.14), tr.pt(6.20, 2.58),
        tr.pt(5.24, 2.58), tr.pt(5.24, 1.26), tr.pt(4.34, 1.26),
    ]
    g1.draw_poly(ctx, st_open_pts, fill="#f1f5f9", stroke="#1e293b", lw=1.05, close=True)

    # 2) Vế 2 (đi xuống T1 / bước lên T2: x = 5.30..6.20, z = 1.04..2.58 -> 7 bậc 14..20 + cốt bậc 21 tại z=2.58)
    for i in range(0, 8):
        zy = 1.04 + i * 0.22
        pa, pb = tr.pt(5.30, zy), tr.pt(6.20, zy)
        g1.draw_line(ctx, pa[0], pa[1], pb[0], pb[1], "#334155", 0.72)

    # 3) Chiếu nghỉ 6 bậc quạt (x = 4.34..6.20, z = 0.14..1.04) tỏa từ trụ tâm (5.27, 1.04)
    c_newel = tr.pt(5.27, 1.04)
    winder_targets = [
        (4.34, 1.04), (4.34, 0.56), (4.34, 0.14),
        (5.27, 0.14), (6.20, 0.14), (6.20, 0.56), (6.20, 1.04),
    ]
    for wx, wz in winder_targets:
        pw = tr.pt(wx, wz)
        g1.draw_line(ctx, c_newel[0], c_newel[1], pw[0], pw[1], "#334155", 0.68)

    # 4) Vế 1 (phía dưới: bậc 7 ở z=1.04..1.26 thấy rõ; các bậc dưới sàn máy giặt z=1.26..2.58 vẽ nét đứt)
    pa7, pb7 = tr.pt(4.34, 1.26), tr.pt(5.24, 1.26)
    g1.draw_line(ctx, pa7[0], pa7[1], pb7[0], pb7[1], "#1e293b", 1.0)
    for i in range(2, 8):
        zy = 1.04 + i * 0.22
        pa, pb = tr.pt(4.34, zy), tr.pt(5.24, zy)
        g1.draw_line(ctx, pa[0], pa[1], pb[0], pb[1], "#94a3b8", 0.45, dash=[2.2, 2.0])

    # 5) Tay vịn / Khe giữa 2 vế thang (x = 5.24..5.30, z = 1.04..2.58) tô đậm rõ ràng
    rail_a, rail_b = tr.pt(5.24, 1.04), tr.pt(5.30, 2.58)
    g1.draw_rect_box(ctx, rail_a[0], rail_a[1], rail_b[0] - rail_a[0], rail_b[1] - rail_a[1], fill="#334155", stroke="#0f172a", lw=0.6)

    # 6) Mũi tên hướng đi XUỐNG T1 rõ nét dọc Vế 2 vòng qua chiếu nghỉ sang Vế 1
    p_ar1 = tr.pt(5.75, 2.48)
    p_ar2 = tr.pt(5.75, 0.58)
    p_ar3 = tr.pt(4.79, 0.58)
    p_ar4 = tr.pt(4.79, 1.18)
    g1.draw_line(ctx, p_ar1[0], p_ar1[1], p_ar2[0], p_ar2[1], "#1d4ed8", 1.15)
    g1.draw_line(ctx, p_ar2[0], p_ar2[1], p_ar3[0], p_ar3[1], "#1d4ed8", 1.15)
    g1.draw_line(ctx, p_ar3[0], p_ar3[1], p_ar4[0], p_ar4[1], "#1d4ed8", 1.15)
    # Đầu mũi tên tại p_ar4 hướng xuống (+Z)
    g1.draw_poly(
        ctx,
        [(p_ar4[0], p_ar4[1] + 2.5), (p_ar4[0] - 2.6, p_ar4[1] - 2.6), (p_ar4[0] + 2.6, p_ar4[1] - 2.6)],
        fill="#1d4ed8", stroke="#1d4ed8", lw=0.4, close=True,
    )
    # Chấm tròn đầu đường đi tại bậc 21
    g1.draw_circle(ctx, p_ar1[0], p_ar1[1], 2.0, fill="#1d4ed8", stroke="#ffffff", lw=0.5)

    # 7) Đánh số bậc tiêu biểu & nhãn rõ ràng
    g1.draw_text(ctx, "21", tr.pt(6.04, 2.50)[0], tr.pt(6.04, 2.50)[1], 4.8, True, "#1d4ed8", "center")
    g1.draw_text(ctx, "14", tr.pt(6.04, 1.17)[0], tr.pt(6.04, 1.17)[1], 4.8, True, "#1d4ed8", "center")
    g1.draw_text(ctx, "XUỐNG T1", tr.pt(5.75, 1.82)[0], tr.pt(5.75, 1.82)[1], 4.8, True, "#1d4ed8", "center")
    g1.draw_text(ctx, "21 BẬC", tr.pt(4.79, 0.36)[0], tr.pt(4.79, 0.36)[1], 4.8, True, "#0f172a", "center")

    # Cột BTCT 220×220 Tầng 2 (tô đỏ đậm + ghi mã C1–C7, CB1, CB2) & 3 trụ đỡ téc CB4–CB6 (180×180, đã bỏ CB3!)
    cols_t2 = [
        (0.11, 0.11, "C1", 0.16, 0.24), (0.11, 4.20, "C2", 0.16, -0.18),
        (4.23, 0.11, "C3", 0.16, 0.24), (4.23, 4.20, "C4", 0.16, -0.18),
        (7.18, 0.11, "C5", 0.16, 0.24), (7.18, 4.20, "C6", 0.14, -0.18),
        (11.17, 0.11, "C7", 0.14, 0.24),
        (7.94, 4.20, "CB1", -0.16, -0.20), (11.88, 0.22, "CB2", -0.24, 0.26),
    ]
    for cx, cz, cid, ox, oz in cols_t2:
        p1 = tr.pt(cx - 0.11, cz - 0.11)
        p2 = tr.pt(cx + 0.11, cz + 0.11)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#ef4444", stroke="#7f1d1d", lw=0.7)
        tx, ty = tr.pt(cx + ox, cz + oz)
        g1.draw_text(ctx, cid, tx, ty, 3.8, True, "#7f1d1d", "center")

    for cx, cz, cid, ox, oz in [
        (2.85, 2.06, "CB4", -0.20, -0.16),
        (2.85, 0.11, "CB5", 0.18, 0.24),
        (4.23, 2.06, "CB6", 0.22, -0.14),
    ]:
        p1 = tr.pt(cx - 0.09, cz - 0.09)
        p2 = tr.pt(cx + 0.09, cz + 0.09)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#f59e0b", stroke="#92400e", lw=0.65)
        tx, ty = tr.pt(cx + ox, cz + oz)
        g1.draw_text(ctx, cid, tx, ty, 3.5, True, "#92400e", "center")

    # Lan can sắt ban công 3 khoang mặt ngõ 8m (2,50+3,18+2,50) + 2 khoang mặt vát (2,50+2,535) + 3 trụ góc & 3 trụ BTCT đỡ lan can (TB-BC1..3 · 150×150 mm)
    rail_segs = [
        (0.215, 5.135, 2.565, 5.135),
        (2.715, 5.135, 5.745, 5.135),
        (5.895, 5.135, 8.245, 5.135),
        (8.38, 5.08, 10.040, 3.420),
        (10.146, 3.314, 11.83, 1.63),
    ]
    for rx1, rz1, rx2, rz2 in rail_segs:
        dx_r, dz_r = rx2 - rx1, rz2 - rz1
        L_r = math.hypot(dx_r, dz_r)
        if L_r > 1e-6:
            nx_r, nz_r = -dz_r / L_r * 0.022, dx_r / L_r * 0.022
            g1.draw_line(ctx, *tr.pt(rx1 + nx_r, rz1 + nz_r), *tr.pt(rx2 + nx_r, rz2 + nz_r), "#334155", 0.55)
            g1.draw_line(ctx, *tr.pt(rx1 - nx_r, rz1 - nz_r), *tr.pt(rx2 - nx_r, rz2 - nz_r), "#334155", 0.55)
    def _rot_sq_t2(cx, cz, half_m, ang_rad):
        ca, sa = math.cos(ang_rad), math.sin(ang_rad)
        corners = [(-half_m, -half_m), (half_m, -half_m), (half_m, half_m), (-half_m, half_m)]
        return [tr.pt(cx + dx * ca + dz * sa, cz - dx * sa + dz * ca) for dx, dz in corners]

    for cx_b, cz_b, ang_b, cid_b, lx_b, lz_b in [
        (0.14, 5.13, 0.0, "TG-1", 0.30, 4.94),
        (8.32, 5.13, math.pi / 8.0, "TG-2", 8.32, 5.30),
        (11.88, 1.57, math.pi / 4.0, "TG-3", 11.66, 1.56),
    ]:
        g1.draw_poly(ctx, _rot_sq_t2(cx_b, cz_b, 0.075, ang_b), fill="#fed7aa", stroke="#c2410c", lw=0.8, close=True)
        g1.draw_poly(ctx, _rot_sq_t2(cx_b, cz_b, 0.065, ang_b), fill=None, stroke="#9a3412", lw=0.35, close=True)
        g1.draw_text(ctx, cid_b, *tr.pt(lx_b, lz_b), 3.0, True, "#9a3412", "center")
    for cx_b, cz_b, cid_b in [(2.64, 5.13, "TB-BC1"), (5.82, 5.13, "TB-BC2")]:
        p1 = tr.pt(cx_b - 0.075, cz_b - 0.075)
        p2 = tr.pt(cx_b + 0.075, cz_b + 0.075)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill="#fed7aa", stroke="#c2410c", lw=0.8)
        g1.draw_text(ctx, cid_b, *tr.pt(cx_b, 4.94), 3.3, True, "#9a3412", "center")
    # Trụ BTCT TB-BC3 xoay 45° tại mặt tiền vát (10,0878; 3,3622)
    d_tb3 = 0.075 * math.sqrt(2.0)
    cx3, cz3 = 10.0878, 3.3622
    tb3_pts = [tr.pt(cx3 - d_tb3, cz3), tr.pt(cx3, cz3 - d_tb3), tr.pt(cx3 + d_tb3, cz3), tr.pt(cx3, cz3 + d_tb3)]
    g1.draw_poly(ctx, tb3_pts, fill="#fed7aa", stroke="#c2410c", lw=0.8, close=True)
    g1.draw_text(ctx, "TB-BC3", *tr.pt(10.22, 3.48), 3.1, True, "#9a3412", "left")

    # 05 Bồn hoa hồng leo CAO–MẢNH đặt TRONG SÀN ban công T2 (BH1 CX-1 · BH2 CX-2 · Cặp BH4–BH5 ôm cột góc TG-2 · BH3 Tam giác góc nhọn CX-V2)
    pb1a, pb1b = tr.pt(0.16, 4.90), tr.pt(0.72, 5.10)
    g1.draw_rect_box(ctx, pb1a[0], pb1a[1], pb1b[0] - pb1a[0], pb1b[1] - pb1a[1], fill="#bbf7d0", stroke="#15803d", lw=0.75)
    g1.draw_text(ctx, "BH1", *tr.pt(0.44, 5.00), 2.7, True, "#14532d", "center")

    pb2a, pb2b = tr.pt(3.91, 4.92), tr.pt(4.55, 5.10)
    g1.draw_rect_box(ctx, pb2a[0], pb2a[1], pb2b[0] - pb2a[0], pb2b[1] - pb2a[1], fill="#bbf7d0", stroke="#15803d", lw=0.75)
    g1.draw_text(ctx, "BH2", *tr.pt(4.23, 5.01), 2.7, True, "#14532d", "center")

    pb4a, pb4b = tr.pt(7.44, 4.92), tr.pt(8.08, 5.10)
    g1.draw_rect_box(ctx, pb4a[0], pb4a[1], pb4b[0] - pb4a[0], pb4b[1] - pb4a[1], fill="#bbf7d0", stroke="#15803d", lw=0.75)
    g1.draw_text(ctx, "BH4", *tr.pt(7.76, 5.01), 2.7, True, "#14532d", "center")

    u5 = 0.70710678
    bh5_cx, bh5_cz = 8.560, 4.723
    bh5_pts = [
        tr.pt(bh5_cx - 0.32 * u5 - 0.09 * u5, bh5_cz + 0.32 * u5 - 0.09 * u5),
        tr.pt(bh5_cx + 0.32 * u5 - 0.09 * u5, bh5_cz - 0.32 * u5 - 0.09 * u5),
        tr.pt(bh5_cx + 0.32 * u5 + 0.09 * u5, bh5_cz - 0.32 * u5 + 0.09 * u5),
        tr.pt(bh5_cx - 0.32 * u5 + 0.09 * u5, bh5_cz + 0.32 * u5 + 0.09 * u5),
    ]
    g1.draw_poly(ctx, bh5_pts, fill="#bbf7d0", stroke="#15803d", lw=0.75, close=True)
    g1.draw_text(ctx, "BH5", *tr.pt(bh5_cx, bh5_cz), 2.6, True, "#14532d", "center")

    bh3_pts = [tr.pt(11.85, 0.46), tr.pt(11.85, 1.38), tr.pt(11.39, 0.92)]
    g1.draw_poly(ctx, bh3_pts, fill="#bbf7d0", stroke="#15803d", lw=0.75, close=True)
    g1.draw_text(ctx, "BH3", *tr.pt(11.69, 0.94), 2.7, True, "#14532d", "center")


def build_t2_sheet_1_arch(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KT-KC-T2-01",
        "MẶT BẰNG KIẾN TRÚC, NỘI THẤT & HỆ CỘT TẦNG 2 (CỐT +3,60m)",
        "Phòng 1 (12,48m²) · Sảnh Giữa (4,87m²) · Phòng 2 (12,16m²) · Cửa sổ P2 né Cột C6 · Bàn trà nhỏ 2 phòng · Tủ lạnh P2 góc nhọn",
        1, 4,
    )
    tr = g1.PlanTransform(ox_mm=32.5, oy_mm=43.8, scale_mm_per_m=17.3)
    g1.draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)
    draw_t2_walls_and_openings(ctx, tr)

    def furn_box(x, z, w, d, label, fill="#fff7ed", stroke="#c2410c"):
        p1 = tr.pt(x - w / 2, z - d / 2)
        p2 = tr.pt(x + w / 2, z + d / 2)
        g1.draw_rect_box(ctx, p1[0], p1[1], p2[0] - p1[0], p2[1] - p1[1], fill=fill, stroke=stroke, lw=0.7)
        g1.draw_text(ctx, label, (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + 2, 5.2, True, stroke, "center", max_w_pt=abs(p2[0] - p1[0]) - 2)

    # Nội thất Phòng 1
    furn_box(1.95, 1.16, 1.60, 2.00, "GIƯỜNG 1,6×2,0", "#eff6ff", "#1d4ed8")
    furn_box(0.41, 0.76, 0.50, 1.16, "TỦ ÁO", "#f8fafc", "#475569")
    furn_box(0.42, 2.38, 0.48, 0.48, "TL 90L", "#ecfeff", "#0e7490")
    furn_box(0.76, 3.88, 1.14, 0.54, "BẾP + CHẬU P1", "#fefce8", "#a16207")
    furn_box(3.42, 3.74, 1.04, 0.48, "BÀN LV P1", "#f0fdf4", "#15803d")
    # Bàn trà nhỏ P1
    c_p1 = tr.pt(2.10, 2.95)
    g1.draw_circle(ctx, c_p1[0], c_p1[1], tr.len(0.28), fill="#ffedd5", stroke="#c2410c", lw=0.75)
    g1.draw_text(ctx, "BÀN NHỎ", c_p1[0], c_p1[1] + 2, 4.6, True, "#9a3412", "center")

    # Nội thất Phòng 2 (đã cập nhật mới nhất!)
    furn_box(8.22, 1.16, 1.60, 2.00, "GIƯỜNG 1,6×2,0", "#f0fdf4", "#15803d")
    furn_box(9.88, 0.41, 1.12, 0.50, "TỦ ÁO P2", "#f8fafc", "#475569")
    furn_box(6.84, 3.74, 0.98, 0.48, "BÀN LV P2", "#f0fdf4", "#15803d")
    furn_box(11.16, 0.44, 0.48, 0.48, "TL 90L", "#ecfeff", "#0e7490")
    # Bàn trà nhỏ P2 (bên phải giường, cách xa bếp)
    c_p2 = tr.pt(9.68, 1.42)
    g1.draw_circle(ctx, c_p2[0], c_p2[1], tr.len(0.28), fill="#ffedd5", stroke="#c2410c", lw=0.75)
    g1.draw_text(ctx, "BÀN NHỎ", c_p2[0], c_p2[1] + 2, 4.6, True, "#9a3412", "center")
    # Bếp P2 bên trái cửa đôi mặt tiền
    p_kp2 = tr.pt(8.86, 3.15)
    g1.draw_round_rect(ctx, p_kp2[0] - 16, p_kp2[1] - 7, 32, 14, 3, fill="#fefce8", stroke="#a16207", lw=0.75)
    g1.draw_text(ctx, "BẾP P2", p_kp2[0], p_kp2[1] + 2, 5.0, True, "#a16207", "center")

    # Nhãn phòng
    g1.draw_text(ctx, "WC P1", tr.pt(3.52, 0.92)[0], tr.pt(3.52, 0.92)[1], 5.6, True, "#0e7490", "center")
    g1.draw_text(ctx, "1.220×1.895", tr.pt(3.52, 1.18)[0], tr.pt(3.52, 1.18)[1], 4.6, True, "#0369a1", "center")
    g1.draw_text(ctx, "WC P2", tr.pt(6.80, 0.92)[0], tr.pt(6.80, 0.92)[1], 5.6, True, "#0e7490", "center")
    g1.draw_text(ctx, "970×1.865", tr.pt(6.80, 1.18)[0], tr.pt(6.80, 1.18)[1], 4.6, True, "#0369a1", "center")
    g1.draw_text(ctx, "SẢNH GIỮA (4,87 m²)", tr.pt(5.22, 3.10)[0], tr.pt(5.22, 3.10)[1], 5.6, True, "#334155", "center")
    g1.draw_text(ctx, "BAN CÔNG ĐUA 0,90m (MẶT NGÕ 8m)", tr.pt(4.42, 4.86)[0], tr.pt(4.42, 4.86)[1], 4.5, True, "#15803d", "center")

    # =========================================================================
    # 1) DIM CHI TIẾT NHÀ VỆ SINH TẦNG 2 (WC P1 & WC P2 — TƯƠNG ĐƯƠNG CHUẨN TẦNG 1)
    # =========================================================================
    # 1A) Dim lọt lòng ngang WC P1 (1.220) & WC P2 (970) phía trên Trục B (z = -0.26)
    y_wc_top = tr.pt(0, -0.28)[1]
    y_wc_ref = tr.pt(0, 0.11)[1]
    g1.draw_dim_h(ctx, tr.pt(2.905, 0)[0], tr.pt(4.125, 0)[0], y_wc_top, "WC P1: 1.220", "#c2410c", y_wc_ref, 5.1)
    g1.draw_dim_h(ctx, tr.pt(6.315, 0)[0], tr.pt(7.285, 0)[0], y_wc_top, "WC P2: 970", "#c2410c", y_wc_ref, 5.1)

    # 1B) Dim lọt lòng sâu WC P1 (1.895) & WC P2 (1.865)
    g1.draw_dim_v(ctx, tr.pt(3.15, 0)[0], tr.pt(0, 0.11)[1], tr.pt(0, 2.005)[1], "1.895", "#9a3412", None, 4.8)
    g1.draw_dim_v(ctx, tr.pt(6.55, 0)[0], tr.pt(0, 0.11)[1], tr.pt(0, 1.975)[1], "1.865", "#9a3412", None, 4.8)

    # 1C) Dim ô chờ cửa nhôm WC P1 (758×1.932 + đố 447) & cửa nhôm WC P2 (đố 212 + 758×2.005) gồm cả khung
    y_wcd1 = tr.pt(0, 2.28)[1]
    g1.draw_dim_h(ctx, tr.pt(2.920, 0)[0], tr.pt(3.678, 0)[0], y_wcd1, "758×1.932", "#0369a1", tr.pt(0, 2.115)[1], 4.0)
    g1.draw_dim_h(ctx, tr.pt(3.678, 0)[0], tr.pt(4.125, 0)[0], y_wcd1, "447", "#c2410c", tr.pt(0, 2.115)[1], 4.3)
    y_wcd2 = tr.pt(0, 2.26)[1]
    g1.draw_dim_h(ctx, tr.pt(6.315, 0)[0], tr.pt(6.527, 0)[0], y_wcd2, "212", "#c2410c", tr.pt(0, 2.085)[1], 3.8)
    g1.draw_dim_h(ctx, tr.pt(6.527, 0)[0], tr.pt(7.285, 0)[0], y_wcd2, "758×2.005", "#0369a1", tr.pt(0, 2.085)[1], 4.0)

    # =========================================================================
    # 2) DIM CHI TIẾT CỬA ĐI PHÒNG 1 & PHÒNG 2 (ĐỒNG BỘ 800×2.150 NHƯ MÔ HÌNH 3D)
    # =========================================================================
    # Vách Phòng 1 (x = 4.18): đố 305 (2.115..2.42) + CĐ 800 (2.42..3.22) + đố 980 (3.22..4.20)
    x_dp1 = tr.pt(4.52, 0)[0]
    g1.draw_dim_v(ctx, x_dp1, tr.pt(0, 2.115)[1], tr.pt(0, 2.42)[1], "305", "#475569", tr.pt(4.235, 0)[0], 4.4)
    g1.draw_dim_v(ctx, x_dp1, tr.pt(0, 2.42)[1], tr.pt(0, 3.22)[1], "CĐ 800", "#15803d", tr.pt(4.235, 0)[0], 4.9)
    g1.draw_dim_v(ctx, x_dp1, tr.pt(0, 3.22)[1], tr.pt(0, 4.20)[1], "980", "#475569", tr.pt(4.235, 0)[0], 4.5)

    # Vách Phòng 2 (x = 6.26): CĐ 800 (2.70..3.50, né đỉnh thang 120mm) + đố 700 (3.50..4.20)
    x_dp2 = tr.pt(5.92, 0)[0]
    g1.draw_dim_v(ctx, x_dp2, tr.pt(0, 2.70)[1], tr.pt(0, 3.50)[1], "CĐ 800", "#15803d", tr.pt(6.205, 0)[0], 4.9)
    g1.draw_dim_v(ctx, x_dp2, tr.pt(0, 3.50)[1], tr.pt(0, 4.20)[1], "700", "#475569", tr.pt(6.205, 0)[0], 4.5)

    # =========================================================================
    # 3) DIM KHÉP KÍN TỪNG Ô CỬA ĐI & CỬA SỔ TRỤC A (HÀNG TRÊN) + TỔNG KHU VỰC (HÀNG DƯỚI)
    # =========================================================================
    y_dim_door = tr.pt(0, 4.63)[1]
    y_a_ref = tr.pt(0, 4.31)[1]
    g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(0.42, 0)[0], y_dim_door, "420", "#475569", y_a_ref, 4.5)
    g1.draw_dim_h(ctx, tr.pt(0.42, 0)[0], tr.pt(1.32, 0)[0], y_dim_door, "CS1-P1: 900", "#0284c7", y_a_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(1.32, 0)[0], tr.pt(1.63, 0)[0], y_dim_door, "310", "#475569", y_a_ref, 4.4)
    g1.draw_dim_h(ctx, tr.pt(1.63, 0)[0], tr.pt(2.63, 0)[0], y_dim_door, "CĐ 1000", "#15803d", y_a_ref, 4.6)
    g1.draw_dim_h(ctx, tr.pt(2.63, 0)[0], tr.pt(2.94, 0)[0], y_dim_door, "310", "#475569", y_a_ref, 4.4)
    g1.draw_dim_h(ctx, tr.pt(2.94, 0)[0], tr.pt(3.84, 0)[0], y_dim_door, "CS2-P1: 900", "#0284c7", y_a_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(3.84, 0)[0], tr.pt(4.615, 0)[0], y_dim_door, "775", "#475569", y_a_ref, 4.3)
    g1.draw_dim_h(ctx, tr.pt(4.615, 0)[0], tr.pt(5.925, 0)[0], y_dim_door, "Ô chờ CĐ Trượt ngoài: 1.310", "#15803d", y_a_ref, 3.3)
    g1.draw_dim_h(ctx, tr.pt(5.925, 0)[0], tr.pt(6.36, 0)[0], y_dim_door, "435", "#475569", y_a_ref, 4.3)
    g1.draw_dim_h(ctx, tr.pt(6.36, 0)[0], tr.pt(7.04, 0)[0], y_dim_door, "CS1-P2: 680", "#b91c1c", y_a_ref, 3.8)

    # Hàng dim Trụ Ban công mặt ngõ 8m (tim-đến-tim: 140 + 2.500 + 3.180 + 2.500)
    y_dim_posts = 143.8 * g1.MM
    y_post_ref = tr.pt(0, 5.205)[1]
    g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(0.14, 0)[0], y_dim_posts, "140", "#c2410c", y_post_ref, 3.8)
    g1.draw_dim_h(ctx, tr.pt(0.14, 0)[0], tr.pt(2.64, 0)[0], y_dim_posts, "Khoang 1: 2.500 (TB-BC1)", "#c2410c", y_post_ref, 4.2)
    g1.draw_dim_h(ctx, tr.pt(2.64, 0)[0], tr.pt(5.82, 0)[0], y_dim_posts, "Khoang 2: 3.180 (TB-BC2)", "#c2410c", y_post_ref, 4.2)
    g1.draw_dim_h(ctx, tr.pt(5.82, 0)[0], tr.pt(8.32, 0)[0], y_dim_posts, "Khoang 3: 2.500", "#c2410c", y_post_ref, 4.2)

    # Hàng dim Phân khu dưới cùng
    y_dim_bot = 149.2 * g1.MM
    g1.draw_dim_h(ctx, tr.pt(0.0, 0)[0], tr.pt(4.18, 0)[0], y_dim_bot, "4.180 (PHÒNG 1)", "#0f766e", None, 4.6)
    g1.draw_dim_h(ctx, tr.pt(4.18, 0)[0], tr.pt(6.26, 0)[0], y_dim_bot, "2.080 (SẢNH)", "#0f766e", None, 4.5)
    g1.draw_dim_h(ctx, tr.pt(6.26, 0)[0], tr.pt(7.04, 0)[0], y_dim_bot, "780 (CS1-P2*)", "#b91c1c", None, 3.8)
    g1.draw_dim_h(ctx, tr.pt(7.04, 0)[0], tr.pt(7.99, 0)[0], y_dim_bot, "950 (C6-CB1)", "#b91c1c", None, 3.8)

    # Ghi chú cửa sổ & định vị trụ theo trục (góc dưới bên phải thoáng dưới mặt vát & dưới bóng trục 4)
    g1.draw_text(ctx, "CS1-P1, CS2-P1: Trượt ngang · Đáy cách sàn T2 = 850 mm", 185.0 * g1.MM, 142.5 * g1.MM, 3.6, True, "#0369a1", "left")
    g1.draw_text(ctx, "*CS1-P2: Trượt dọc · Đáy = 850 mm", 185.0 * g1.MM, 145.8 * g1.MM, 3.6, True, "#b91c1c", "left")
    g1.draw_text(ctx, "• 6 Trụ BTCT Ban công (150×150, lõi 130²): 3 trụ góc TG-1..3 + 3 trụ giữa TB-BC1 (2.640), TB-BC2 (5.820), TB-BC3 mặt vát", 185.0 * g1.MM, 149.1 * g1.MM, 3.05, True, "#9a3412", "left", max_w_pt=103.0 * g1.MM)

    # =========================================================================
    # 4) DIM ĐẦY ĐỦ CỬA GỖ ĐÔI & 2 CỬA SỔ MẶT TIỀN VÁT 45° (PHÒNG 2)
    # =========================================================================
    def f_pt_dim(s, d_out):
        ux, uz = 0.70710678, -0.70710678
        nx, nz = 0.70710678, 0.70710678
        return tr.pt(9.995 + s * ux + d_out * nx, 2.305 + s * uz + d_out * nz)

    d_f1 = 0.42
    d_f2 = 0.72
    g1.draw_dim_aligned(ctx, f_pt_dim(-2.84, d_f1), f_pt_dim(-1.80, d_f1), "1.040", "#475569", f_pt_dim(-2.84, 0), f_pt_dim(-1.80, 0), font_pt=4.5, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(-1.80, d_f1), f_pt_dim(-0.96, d_f1), "CS2-P2: 840", "#0284c7", f_pt_dim(-1.80, 0), f_pt_dim(-0.96, 0), font_pt=4.1, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(-0.96, d_f1), f_pt_dim(-0.645, d_f1), "315", "#475569", f_pt_dim(-0.96, 0), f_pt_dim(-0.645, 0), font_pt=4.2, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(-0.645, d_f1), f_pt_dim(0.645, d_f1), "CĐ Gỗ 1.290 (cả khuôn)", "#9a3412", f_pt_dim(-0.645, 0), f_pt_dim(0.645, 0), font_pt=3.8, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(0.645, d_f1), f_pt_dim(0.96, d_f1), "315", "#475569", f_pt_dim(0.645, 0), f_pt_dim(0.96, 0), font_pt=4.2, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(0.96, d_f1), f_pt_dim(1.80, d_f1), "CS3-P2: 840", "#0284c7", f_pt_dim(0.96, 0), f_pt_dim(1.80, 0), font_pt=4.1, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(1.80, d_f1), f_pt_dim(2.84, d_f1), "1.040", "#475569", f_pt_dim(1.80, 0), f_pt_dim(2.84, 0), font_pt=4.5, text_offset=6.5)
    g1.draw_dim_aligned(ctx, f_pt_dim(-2.84, d_f2), f_pt_dim(2.84, d_f2), "MẶT TIỀN VÁT 45°: 5.680", "#0f766e", f_pt_dim(-2.84, 0), f_pt_dim(2.84, 0), font_pt=4.9, text_offset=7.0)

    # Dim chéo 2 khoang mặt tiền vát 45° qua TB-BC3 (2.500 + 2.535 mm) & đoạn hồi góc phải (1.270 mm)
    n_vat = 0.70710678 * 0.36
    g1.draw_dim_aligned(
        ctx,
        tr.pt(8.32 + n_vat, 5.13 + n_vat),
        tr.pt(10.0878 + n_vat, 3.3622 + n_vat),
        "Vát 1: 2.500 (TB-BC3)",
        "#c2410c",
        tr.pt(8.32, 5.13),
        tr.pt(10.0878, 3.3622),
        font_pt=4.0,
        text_offset=6.2,
    )
    g1.draw_dim_aligned(
        ctx,
        tr.pt(10.0878 + n_vat, 3.3622 + n_vat),
        tr.pt(11.88 + n_vat, 1.57 + n_vat),
        "Vát 2: 2.535",
        "#c2410c",
        tr.pt(10.0878, 3.3622),
        tr.pt(11.88, 1.57),
        font_pt=4.0,
        text_offset=6.2,
    )
    g1.draw_dim_v(ctx, tr.pt(12.34, 0)[0], tr.pt(0, 0.30)[1], tr.pt(0, 1.57)[1], "1.270", "#047857", tr.pt(12.00, 0)[0], 4.1)

    g1.draw_a4_bottom_strip(
        ctx, "KT-KC-T2-01", "KIẾN TRÚC & NỘI THẤT TẦNG 2",
        "1. QUY CÁCH TƯỜNG, WC & CỬA TẦNG 2 (CAO 3,15m)",
        [
            "• WC P1: ô chờ 1.932×758 (cả khung, đố 447); WC P2: ô chờ 2.005×758 (cả khung, đố 212).",
            "• Cửa BC Sảnh (ray ngoài): 2.255×1.310 (ray 2,61m; 2 cánh 2.206×645 trượt tách 2 bên).",
            "• Cửa BC P2 (mặt vát): GỖ ô chờ 2.255×1.290 (khuôn ~45mm, 2 cánh 2.205×605+592=1.197; trụ 315).",
            "• CS trượt ngang 900×1.350 & 840×1.355; CS1-P2 trượt dọc 680×1.350 (đáy cách sàn T2: 850).",
        ],
        "2. BỐ TRÍ NỘI THẤT TIÊU CHUẨN 2 PHÒNG KHÉP KÍN",
        [
            "• Đủ nội thất: Giường 1,6×2,0m, Tủ áo, Bếp, Bàn LV, Tủ lạnh 90L & Bàn trà Ø0,56m.",
            "• Phòng 2: Bàn LV ngay trước CS1-P2 (x=6,84); Tủ lạnh kê góc nhọn (11,16; 0,44).",
            "• Máy giặt Sảnh T2 (x=4,71m); 05 Bồn hoa hồng leo (BH1 CX-1 · BH2 CX-2 · Cặp BH4–BH5 góc TG-2 · BH3 tam giác P2).",
        ],
    )


def build_t2_sheet_2_plumbing(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "CN-T2-02",
        "MẶT BẰNG CẤP – THOÁT NƯỚC, TÉC 1500L & THÔNG GIÓ TẦNG 2",
        "Bồn Ngang Tân Á 1500L F1140 trên nóc WC P1 · 3 Công tơ nước Sảnh Giữa · Cấp PPR Ø25/Ø20 · Thoát uPVC Ø110/Ø60 · Hút mùi Ø110",
        2, 4,
    )
    tr = g1.PlanTransform(ox_mm=32.5, oy_mm=46.8, scale_mm_per_m=18.2)
    g1.draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)
    draw_t2_walls_and_openings(ctx, tr, wall_fill="#e2e8f0")

    # Bồn nước Inox Tân Á 1500L Ngang F1140 trên nóc WC P1 (tâm x=3,56m, z=1,00m; 1.525×1.200×1.360 mm)
    p_st1 = tr.pt(2.96, 0.455)
    p_st2 = tr.pt(4.16, 1.545)
    g1.draw_poly(
        ctx,
        [(p_st1[0], p_st1[1]), (p_st2[0], p_st1[1]), (p_st2[0], p_st2[1]), (p_st1[0], p_st2[1])],
        fill=None, stroke="#475569", lw=0.75, dash=[3, 2], close=True,
    )
    p_tk1 = tr.pt(2.99, 0.2375)
    p_tk2 = tr.pt(4.13, 1.7625)
    g1.draw_round_rect(ctx, p_tk1[0], p_tk1[1], p_tk2[0] - p_tk1[0], p_tk2[1] - p_tk1[1], tr.len(0.28), fill="#e0f2fe", stroke="#0284c7", lw=1.25)
    for z_rib in (0.54, 0.77, 1.00, 1.23, 1.46):
        pr1, pr2 = tr.pt(2.99, z_rib), tr.pt(4.13, z_rib)
        g1.draw_line(ctx, pr1[0], pr1[1], pr2[0], pr2[1], "#7dd3fc", 0.55)
    c_tank = tr.pt(3.56, 1.00)
    g1.draw_circle(ctx, c_tank[0], c_tank[1], tr.len(0.21), fill="#bae6fd", stroke="#0284c7", lw=0.75)
    g1.draw_text(ctx, "BỒN NGANG 1500L", c_tank[0], c_tank[1] - 2.2, 4.4, True, "#0369a1", "center")
    g1.draw_text(ctx, "1525×1200", c_tank[0], c_tank[1] + 4.2, 4.0, True, "#0369a1", "center")

    # Bơm tăng áp 200W đặt trước Bồn ngang (x=3,98m, z=1,84m) & 3 Công tơ nước nhánh tại Sảnh Giữa
    p_bst = tr.pt(3.98, 1.84)
    g1.draw_rect_box(ctx, p_bst[0] - 3.5, p_bst[1] - 3.0, 7.0, 6.0, fill="#fee2e2", stroke="#dc2626", lw=0.7)
    p_wm = tr.pt(4.32, 1.65)
    g1.draw_rect_box(ctx, p_wm[0] - 8, p_wm[1] - 6, 16, 12, fill="#dbeafe", stroke="#1d4ed8", lw=0.9)
    g1.draw_text(ctx, "3 ĐH NƯỚC", p_wm[0] + 18, p_wm[1] + 2, 5.2, True, "#1d4ed8", "left")

    # Tuyến cấp nước lạnh PPR Ø25/Ø20 (xanh dương) xuất phát từ Bồn ngang nóc WC P1 -> Bơm tăng áp -> Hộp 3 ĐH nước -> các phòng
    supply_paths = [
        [(3.56, 1.70), (3.56, 1.84), (3.98, 1.84), (4.18, 1.84), (4.18, 1.65), (4.32, 1.65)],
        [(4.32, 1.65), (4.10, 1.65), (4.10, 0.24), (2.92, 0.24)],
        [(4.10, 1.65), (4.10, 4.14), (0.48, 4.14), (0.48, 3.96)],
        [(4.32, 1.65), (6.36, 1.65), (6.36, 0.24), (7.10, 0.24)],
        [(6.36, 1.65), (6.36, 4.14), (7.85, 4.14), (8.56, 3.32)],
    ]
    for path in supply_paths:
        pts = [tr.pt(x, z) for x, z in path]
        g1.draw_poly(ctx, pts, fill=None, stroke="#0284c7", lw=1.35, close=False)

    # Tuyến cấp nước tổng chung (Cyan) trích trước đồng hồ ra 3 Vòi nước Ban công (âm nền z=4,05 vòng trong cột C4/C6 -> ngóc đứng 90°)
    bc_tap_paths = [
        [(4.22, 1.44), (4.05, 1.44), (4.05, 4.05), (0.33, 4.05), (0.33, 4.35)],
        [(4.05, 4.05), (7.64, 4.05), (7.64, 4.35)],
        [(7.64, 4.05), (7.88, 4.05), (11.24, 0.88), (11.33, 0.97)],
    ]
    for path in bc_tap_paths:
        pts = [tr.pt(x, z) for x, z in path]
        g1.draw_poly(ctx, pts, fill=None, stroke="#0891b2", lw=1.05, close=False)
    for tx, tz, tlbl, tox, toy in [
        (0.33, 4.35, "V-BC1", 0, 7.5),
        (7.64, 4.35, "V-BC2", -3, 7.5),
        (11.33, 0.97, "V-BC3", -16, -6.5),
    ]:
        pt_tap = tr.pt(tx, tz)
        g1.draw_circle(ctx, pt_tap[0], pt_tap[1], 2.0, fill="#cffafe", stroke="#0e7490", lw=0.85)
        g1.draw_circle(ctx, pt_tap[0], pt_tap[1], 0.8, fill="#0e7490", stroke=None)
        g1.draw_text(ctx, tlbl, pt_tap[0] + tox, pt_tap[1] + toy, 3.6, True, "#0e7490", "center")
    # Ký hiệu 3 ống đứng thoát nước mưa mặt 8m (x = 0,21; 2,76; 7,96 — ống #2 dời sang 2,76 né cửa trượt Sảnh)
    for rx_m, rz_m in [(0.21, 4.35), (2.76, 4.35), (7.96, 4.35)]:
        pm = tr.pt(rx_m, rz_m)
        g1.draw_circle(ctx, pm[0], pm[1], 1.7, fill="#0d9488", stroke="#134e4a", lw=0.75)

    # Tuyến thoát xí uPVC Ø110 (đỏ) trong WC P1 & WC P2 về HKT1 / HKT2
    for path in [
        [(3.85, 0.98), (3.98, 0.30)],
        [(6.58, 0.84), (6.44, 0.30)],
    ]:
        pts = [tr.pt(x, z) for x, z in path]
        g1.draw_poly(ctx, pts, fill=None, stroke="#dc2626", lw=1.4, close=False)

    # Tuyến thoát nước thải xám uPVC Ø60/Ø90 (xanh lá) — BẾP MINI P1 & P2 TREO DƯỚI ĐÁY SÀN BTCT T2 (+3,48 m, i ≥ 2%),
    # NÉ DẦM DP-WC1 & DC3 BẰNG CÚT LƠI 45° VÀ NHẬP CHUNG TÊ Y 45° VỚI ỐNG THOÁT LAVABO WC TỪNG PHÒNG VỀ HKT1 / HKT2!
    waste_paths = [
        [(0.66, 3.92), (3.87, 3.92), (4.03, 3.76), (4.03, 1.62)],              # Bếp mini P1 (qua BM 15L) dưới sàn T2
        [(4.12, 1.62), (4.03, 1.62)],                                          # Nhánh Lavabo WC P1
        [(4.03, 1.62), (4.06, 0.36)],                                          # Góp chung Bếp P1 + Lavabo P1 -> HKT1
        [(3.84, 0.34), (4.06, 0.36)],                                          # Ga thoát sàn WC P1 -> HKT1
        [(4.28, 1.34), (4.22, 0.48), (4.06, 0.36)],                            # Máy giặt Sảnh T2 -> HKT1
        [(8.62, 3.14), (7.56, 2.08), (7.56, 1.50), (7.42, 1.36), (6.42, 1.36)],  # Bếp mini P2 (qua BM 15L) dưới sàn T2
        [(6.32, 1.36), (6.42, 1.36)],                                          # Nhánh Lavabo WC P2
        [(6.42, 1.36), (6.36, 0.36)],                                          # Góp chung Bếp P2 + Lavabo P2 -> HKT2
        [(6.58, 0.36), (6.36, 0.36)],                                          # Ga thoát sàn WC P2 -> HKT2
    ]
    for path in waste_paths:
        pts = [tr.pt(x, z) for x, z in path]
        g1.draw_poly(ctx, pts, fill=None, stroke="#15803d", lw=1.35, dash=[5, 2], close=False)

    # Ký hiệu 02 Bẫy mỡ Inox 304 mini 15L (340×240 mm) đặt gọn trong khoang dưới chậu Bếp mini P1 & P2
    p_bm1a, p_bm1b = tr.pt(0.45 - 0.17, 3.91 - 0.12), tr.pt(0.45 + 0.17, 3.91 + 0.12)
    g1.draw_rect_box(ctx, p_bm1a[0], p_bm1a[1], p_bm1b[0] - p_bm1a[0], p_bm1b[1] - p_bm1a[1],
                     fill="#ecfeff", stroke="#c2410c", lw=0.75, dash=[2.0, 1.2])
    g1.draw_text(ctx, "BM 15L", *tr.pt(0.45, 3.91), 2.35, True, "#9a3412", "center")

    ux_bm, uz_bm = 0.70710678, -0.70710678
    nx_bm, nz_bm = -0.70710678, -0.70710678
    cx_bm2, cz_bm2 = 8.46, 3.28
    bm2_pts = [
        tr.pt(cx_bm2 + sx * 0.17 * ux_bm + sz * 0.12 * nx_bm, cz_bm2 + sx * 0.17 * uz_bm + sz * 0.12 * nz_bm)
        for sx, sz in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    ]
    g1.draw_poly(ctx, bm2_pts, fill="#ecfeff", stroke="#c2410c", lw=0.75, dash=[2.0, 1.2], close=True)
    g1.draw_text(ctx, "BM 15L", *tr.pt(cx_bm2, cz_bm2), 2.35, True, "#9a3412", "center")

    # Ký hiệu 04 ống lồng chờ xuyên sàn BTCT T2 (Sleeve uPVC Ø90) & 02 điểm Tê Y 45° nhập chung Lavabo
    for sx, sz in [(0.66, 3.92), (4.03, 1.62), (8.62, 3.14), (6.42, 1.36)]:
        ps = tr.pt(sx, sz)
        g1.draw_circle(ctx, ps[0], ps[1], 2.2, fill="#dcfce7", stroke="#15803d", lw=0.9)
    for jx, jz in [(4.03, 1.62), (6.42, 1.36)]:
        pj = tr.pt(jx, jz)
        g1.draw_circle(ctx, pj[0], pj[1], 1.15, fill="#0f766e", stroke="#ffffff", lw=0.4)

    # Mũi tên nhỏ chỉ hướng chảy về HKT1 & HKT2
    def _draw_flow_arrow(x, z, dx, dz, col="#15803d"):
        px, py = tr.pt(x, z)
        L = math.hypot(dx, dz) or 1.0
        ux, uy = dx / L, dz / L
        nx, ny = -uy, ux
        tip = (px + ux * 2.4, py + uy * 2.4)
        b1 = (px - ux * 1.6 + nx * 1.6, py - uy * 1.6 + ny * 1.6)
        b2 = (px - ux * 1.6 - nx * 1.6, py - uy * 1.6 - ny * 1.6)
        g1.draw_poly(ctx, [tip, b1, b2], fill=col, stroke=col, lw=0.35, close=True)

    _draw_flow_arrow(2.10, 3.92, 1, 0)
    _draw_flow_arrow(4.03, 2.75, 0, -1)
    _draw_flow_arrow(4.05, 0.95, 0, -1)
    _draw_flow_arrow(7.98, 2.75, -1, -1)
    _draw_flow_arrow(6.82, 1.36, -1, 0)
    _draw_flow_arrow(6.39, 0.86, 0, -1)

    # Nhãn ghi chú gọn rõ, nền trắng mờ tránh đè nét
    for lx, lz, ltxt, lcol in [
        (2.15, 3.74, "Thoát Bếp P1 Ø60 (dưới sàn T2)", "#15803d"),
        (3.16, 1.62, "Y-45° chung Lavabo P1", "#0f766e"),
        (8.98, 2.48, "Thoát Bếp P2 Ø60 (dưới sàn T2)", "#15803d"),
        (7.42, 1.18, "Y-45° chung Lavabo P2", "#0f766e"),
    ]:
        pl = tr.pt(lx, lz)
        tw_l = len(ltxt) * 1.95 + 4.0
        g1.draw_rect_box(ctx, pl[0] - tw_l * 0.5, pl[1] - 3.6, tw_l, 5.2, fill="#ffffff", stroke="#86efac", lw=0.35, alpha=0.92)
        g1.draw_text(ctx, ltxt, pl[0], pl[1] + 0.1, 3.55, True, lcol, "center")

    # Tuyến ống thông gió hút mùi Ø110 (xanh ngọc)
    vent_paths = [
        [(3.45, 0.80), (3.45, 4.45)],
        [(6.84, 0.80), (6.84, 4.45)],
    ]
    for path in vent_paths:
        pts = [tr.pt(x, z) for x, z in path]
        g1.draw_poly(ctx, pts, fill=None, stroke="#0891b2", lw=1.1, dash=[3, 2], close=False)

    g1.draw_a4_bottom_strip(
        ctx, "CN-T2-02", "CẤP – THOÁT NƯỚC & THÔNG GIÓ TẦNG 2",
        "1. CẤP NƯỚC SẠCH & BỒN NGANG INOX 1500L",
        [
            "• Bồn Inox Tân Á 1500L Ngang F1140 (1.525×1.200×1.360 mm, Ø1.140)",
            "  đặt trên sàn nóc WC P1 (gờ chống tràn 4 phía), phao điện + bơm tăng áp.",
            "• Chia 3 nhánh qua 3 ĐH nước Sảnh Giữa: P1, P2 & máy giặt + 3 vòi BC.",
            "• Cấp nước lạnh PPR Ø25 trục chính, Ø20 nhánh; nước nóng Bình NL 20L.",
        ],
        "2. THOÁT NƯỚC THẢI & THÔNG GIÓ HÚT MÙI",
        [
            "• Thoát xí uPVC Ø110 riêng về HKT1/HKT2 xuống bể phốt T1.",
            "• Thoát Bếp mini P1 & P2 (Ø60, i ≥ 2%) treo dưới sàn T2 (+3,48m),",
            "  lượn cút 45° dưới DP-WC1/DC3 đấu Tê Y 45° chung Lavabo WC.",
            "• Có Cleanout Ø60 trên trần thả T1; hút mùi WC Ø110 đẩy thẳng.",
        ],
    )


def build_t2_sheet_3_electrical(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "ĐN-T2-03",
        "MẶT BẰNG & MẶT CHIẾU NGANG TƯỜNG 4,31m — ĐIỆN & CHỐNG SÉT TẦNG 2",
        "A. Mặt bằng Định vị Ổ cắm & Bãi tiếp địa · B. Mặt chiếu ngang Tường 4,31m thể hiện đường đi dây Chống sét Thép mạ kẽm (TCVN 9385:2012)",
        3, 4,
    )
    g1.draw_text(ctx, "A. MẶT BẰNG ĐIỆN, KIM THU SÉT, TUYẾN THOÁT SÉT GÓC 1-A & BÃI CỌC", 8.0 * MM, 22.8 * MM, 5.4, True, "#0f172a", "left")

    tr = g1.PlanTransform(ox_mm=28.0, oy_mm=45.5, scale_mm_per_m=14.0)
    g1.draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)
    draw_t2_walls_and_openings(ctx, tr, wall_fill="#e2e8f0")

    def _draw_t2_pill(lx, ly, txt, size_pt, col):
        tw = max(12.0, len(txt) * size_pt * 0.56 + 2.8)
        g1.draw_rect_box(ctx, lx - tw * 0.5, ly - size_pt - 0.5, tw, size_pt + 2.0, fill="#ffffff", stroke=None, alpha=0.90)
        g1.draw_text(ctx, txt, lx, ly, size_pt, True, col, "center")

    # Tủ điện phòng DB-P1 tích hợp CT-P1 (x=4.11, z=3.54), DB-P2 tích hợp CT-P2 (x=6.42, z=2.10)
    for dx, dz, lbl, ox_t, oy_t in [
        (4.11, 3.54, "DB-P1 (+CT-P1)", 22, 0),
        (6.42, 2.10, "DB-P2 (+CT-P2)", -20, -5.5),
    ]:
        p = tr.pt(dx, dz)
        g1.draw_rect_box(ctx, p[0] - 5.5, p[1] - 3.5, 11, 7.0, fill="#fef08a", stroke="#b45309", lw=0.85)
        _draw_t2_pill(p[0] + ox_t, p[1] + oy_t, lbl, 3.6, "#92400e")

    # Toàn bộ Ổ cắm Tầng 2 (căn chỉnh offset thoáng sạch, không đè cột, cửa hay Dim)
    sockets_t2_info = [
        (0.90, 0.16, "OC-P1-01", 0, 7.2),
        (2.78, 1.55, "OC-P1-02", -17, 0),
        (0.16, 1.75, "OC-P1-03", 17, 0),
        (0.16, 2.74, "OC-P1-04", 17, 0),
        (1.46, 4.15, "OC-P1-05", 0, -6.2),
        (2.80, 4.15, "OC-P1-06", 0, -6.2),
        (0.33, 4.35, "OC-BC-01", 18, 0.8),
        (2.92, 1.14, "OC-NL-P1", -17, 0),
        (2.13, 4.08, "AT-ĐH-P1", 0, -11.5),
        (7.36, 1.52, "OC-P2-01", 17, 0),
        (9.17, 0.16, "OC-P2-02", 0, 7.2),
        (10.78, 0.16, "OC-P2-03", -12, 7.2),
        (6.72, 4.15, "OC-P2-04", -6, -6.2),
        (9.32, 2.76, "OC-P2-05", -16, -5.5),
        (10.45, 1.63, "OC-P2-06", -16, -5.5),
        (11.565, 0.735, "OC-BC-03", -16, -6.5),
        (7.28, 1.54, "OC-NL-P2", -17, -6.5),
        (9.85, 2.16, "AT-ĐH-P2", 18, 4.5),
        (4.26, 1.44, "OC-CH-01(MG)", 21, 5.5),
        (7.42, 4.35, "OC-CH-02(IP66)", 10, -8.0),
    ]
    for sx, sz, slbl, ox_t, oy_t in sockets_t2_info:
        p = tr.pt(sx, sz)
        is_at = slbl.startswith("AT-")
        is_bc = "BC-" in slbl or "CH-" in slbl
        str_c = "#1d4ed8" if is_at else ("#0f766e" if is_bc else "#dc2626")
        g1.draw_circle(ctx, p[0], p[1], 2.1, fill="#ffffff", stroke=str_c, lw=0.8)
        g1.draw_circle(ctx, p[0], p[1], 0.8, fill=str_c, stroke=None)
        _draw_t2_pill(p[0] + ox_t, p[1] + oy_t, slbl, 3.2, str_c)

    # Toàn bộ Công tắc & AT Bình nóng lạnh Tầng 2 (Ký hiệu ô vuông xanh lá)
    switches_t2_info = [
        (4.11, 3.36, "CT-P1-01", -16, 0),
        (4.04, 2.12, "CT-P1-02+AT", -15, -5.5),
        (2.80, 4.16, "CT-P1-03(BC)", 0, -12.5),
        (6.20, 3.62, "CT-CH-02(2C)", -19, 0),
        (6.08, 4.16, "CT-CH-03(2H·2C)", -16, -7.0),
        (6.36, 2.22, "CT-P2-01", -16, 8.5),
        (6.46, 2.10, "CT-P2-02+AT", 21, 8.5),
        (10.47, 1.65, "CT-P2-03(BC)", 18, -5.5),
    ]
    for swx, swz, swlbl, ox_t, oy_t in switches_t2_info:
        p = tr.pt(swx, swz)
        g1.draw_rect_box(ctx, p[0] - 2.3, p[1] - 2.3, 4.6, 4.6, fill="#bbf7d0", stroke="#15803d", lw=0.8)
        _draw_t2_pill(p[0] + ox_t, p[1] + oy_t, swlbl, 3.15, "#166534")

    # Toàn bộ 14 Đèn chiếu sáng Tầng 2 (10 đèn trong nhà + 4 đèn IP65 Ban công tách 3 nguồn P1 / Chung / P2) kèm ký hiệu Công tắc điều khiển
    lights_t2_info = [
        (1.50, 1.20, "Đ-P1-01 [P1.1]", 0, 8.0),
        (1.50, 3.10, "Đ-P1-02 [P1.2]", 0, 8.0),
        (2.95, 3.10, "Đ-P1-03 [P1.2]", 0, -6.5),
        (3.52, 1.10, "Đ-P1-04 [P1.3]", 0, 8.5),
        (2.13, 4.46, "Đ-P1-05 [BC-P1]", 0, 7.5),
        (5.27, 1.20, "Đ-CH-02 [2C]", 0, 8.5),
        (5.10, 3.30, "Đ-CH-03 [CH2]", 0, 8.0),
        (5.27, 4.46, "Đ-CH-05 [BC-CH]", 0, 7.5),
        (8.70, 1.20, "Đ-P2-01 [P2.1]", 0, 8.0),
        (7.50, 3.00, "Đ-P2-02 [P2.2]", 0, -6.5),
        (9.30, 2.10, "Đ-P2-03 [P2.2]", -18, -7.5),
        (6.82, 1.10, "Đ-P2-04 [P2.3]", 0, -6.5),
        (10.08, 2.39, "Đ-P2-05 [BC-P2.1]", 19, 6.5),
        (7.36, 4.46, "Đ-P2-06 [BC-P2.2]", -12, 11.5),
    ]
    for lx, lz, llbl, ox_l, oy_l in lights_t2_info:
        p = tr.pt(lx, lz)
        g1.draw_circle(ctx, p[0], p[1], 2.7, fill="#fef08a", stroke="#a16207", lw=0.75)
        _draw_t2_pill(p[0] + ox_l, p[1] + oy_l, llbl, 3.15, "#854d0e")

    # Dải đèn LED thanh nhôm định hình viền ngoài sàn Ban công T2: Đ-CH-09 (13,51 m · 24VDC IP67 · 3000K · CT-CH-03 ⇄ CT-CH-04 Hạt 2)
    led_bc_pts = [tr.pt(0.02, 5.21), tr.pt(8.36, 5.21), tr.pt(12.00, 1.57)]
    g1.draw_poly(ctx, led_bc_pts, fill=None, stroke="#f59e0b", lw=2.0, dash=[3.6, 1.8], close=False)
    _draw_t2_pill(tr.pt(4.55, 5.21)[0], tr.pt(4.55, 5.21)[1] + 9.2, "Đ-CH-09 (LED Viền BC 13,5m · 24V IP67 · 2C)", 3.1, "#b45309")

    # Đường Dim mẫu định vị ổ cắm đặt GỌN TRONG LÒNG PHÒNG (z=3,66m)
    y_dim_sk = tr.pt(0, 3.66)[1]
    y_dim_sk_ref = tr.pt(0, 4.15)[1]
    g1.draw_dim_h(ctx, tr.pt(0.0, 0)[0], tr.pt(1.46, 0)[0], y_dim_sk, "1.460", "#dc2626", y_dim_sk_ref, 4.2)
    g1.draw_dim_h(ctx, tr.pt(1.46, 0)[0], tr.pt(2.80, 0)[0], y_dim_sk, "1.340", "#dc2626", y_dim_sk_ref, 4.2)
    g1.draw_dim_h(ctx, tr.pt(6.26, 0)[0], tr.pt(6.72, 0)[0], y_dim_sk, "460", "#dc2626", y_dim_sk_ref, 4.1)

    p_s4 = tr.pt(6.72, 4.15)
    g1.draw_leader_badge(ctx, p_s4[0], p_s4[1], p_s4[0] + 24, p_s4[1] - 32, "OC-P2-04 (x=6,72 · né C6)", "#fef2f2", "#dc2626", "#991b1b", 3.8)

    # =========================================================================
    # HỆ THỐNG CHỐNG SÉT TRỰC TIẾP & TIẾP ĐỊA MẶT NGÕ 8M — MẶT BẰNG (ZONE 1)
    # =========================================================================
    p_r1, p_r2, p_r3 = tr.pt(0.30, 0.08), tr.pt(7.18, 0.08), tr.pt(11.40, 0.08)
    g1.draw_line(ctx, p_r1[0], p_r1[1] - 3.2, p_r3[0], p_r3[1] - 3.2, "#b45309", 1.5)
    for pr, rlbl, rx_l, rz_l in [
        (p_r1, "KIM #1", 0.48, 0.54),
        (p_r2, "KIM #2", 7.66, 0.34),
        (p_r3, "KIM #3", 11.46, 0.56),
    ]:
        g1.draw_circle(ctx, pr[0], pr[1] - 3.2, 3.2, fill="#fde047", stroke="#b45309", lw=1.0)
        pl = tr.pt(rx_l, rz_l)
        g1.draw_text(ctx, rlbl, pl[0], pl[1], 3.8, True, "#92400e", "center")

    y_dim_roof = tr.pt(0, -0.34)[1]
    y_dim_roof_ref = tr.pt(0, 0.00)[1]
    g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(0.30, 0)[0], y_dim_roof, "300", "#b45309", y_dim_roof_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(0.30, 0)[0], tr.pt(7.18, 0)[0], y_dim_roof, "6.880 (Thép mạ kẽm D12 đỉnh nóc)", "#b45309", y_dim_roof_ref, 4.1)
    g1.draw_dim_h(ctx, tr.pt(7.18, 0)[0], tr.pt(11.40, 0)[0], y_dim_roof, "4.220 (D12 dốc theo mái vát)", "#b45309", y_dim_roof_ref, 4.1)
    g1.draw_dim_h(ctx, tr.pt(11.40, 0)[0], tr.pt(12.00, 0)[0], y_dim_roof, "600", "#b45309", y_dim_roof_ref, 3.9)

    p_ridge_corner = tr.pt(0.08, 0.08)
    p_down_1a = tr.pt(0.08, 4.34)
    g1.draw_line(ctx, p_r1[0], p_r1[1] - 3.2, p_ridge_corner[0], p_ridge_corner[1] - 3.2, "#b45309", 1.25, dash=[2.5, 1.4])
    g1.draw_line(ctx, p_ridge_corner[0], p_ridge_corner[1] - 3.2, p_down_1a[0], p_down_1a[1], "#dc2626", 1.4, dash=[2.8, 1.4])
    g1.draw_rect_box(ctx, p_down_1a[0] - 2.6, p_down_1a[1] - 2.6, 5.2, 5.2, fill="#facc15", stroke="#b45309", lw=0.85)

    p_dn_txt = tr.pt(-0.30, 2.20)
    ctx.save()
    ctx.translate(p_dn_txt[0], p_dn_txt[1])
    ctx.rotate(-math.pi / 2)
    g1.draw_text(ctx, "THOÁT SÉT D12 · ỐNG uPVC Ø32 (x=80 · XEM HÌNH B)", 0, 0, 3.7, True, "#b91c1c", "center")
    ctx.restore()
    for z_tk in (1.10, 3.30):
        g1.draw_line(ctx, tr.pt(-0.22, z_tk)[0], tr.pt(-0.22, z_tk)[1], tr.pt(0.08, z_tk)[0], tr.pt(0.08, z_tk)[1], "#dc2626", 0.5)

    # Tham chiếu Hố ga ngõ
    hg_tl = tr.pt(2.92, 4.63)
    g1.draw_rect_box(ctx, hg_tl[0], hg_tl[1], tr.len(0.64), tr.len(0.64), fill="#f1f5f9", stroke="#64748b", lw=0.6, dash=[2.2, 1.3])
    g1.draw_text(ctx, "Hố ga", tr.pt(3.24, 5.24)[0], tr.pt(3.24, 5.24)[1], 3.5, True, "#475569", "center")

    # Bãi 3 cọc V63×63×6×2,5m sát chân tường 19cm (z=4,50m) + Dây PE đấu khô từ Hộp KT
    earth_pts = [(0.08, 4.34), (0.08, 4.50), (7.45, 4.50)]
    g1.draw_poly(ctx, [tr.pt(px, pz) for px, pz in earth_pts], fill=None, stroke="#b45309", lw=1.45, close=False)
    for ex, elbl in [(1.35, "C1"), (4.40, "C2"), (7.45, "C3")]:
        pe = tr.pt(ex, 4.50)
        g1.draw_poly(ctx, [(pe[0] - 2.6, pe[1] + 2.2), (pe[0] - 2.6, pe[1] - 2.2), (pe[0] + 2.2, pe[1] - 2.2)], fill=None, stroke="#7c2d12", lw=1.35, close=False)
        g1.draw_circle(ctx, pe[0], pe[1], 1.7, fill="#f97316", stroke="#7c2d12", lw=0.7)
        g1.draw_text(ctx, elbl, pe[0] + 5.2, pe[1] - 1.2, 3.7, True, "#9a3412", "center")

    # Hình chiếu tham chiếu Bãi #2 PE+SPD ĐỘC LẬP âm nền khu vát tam giác Phòng khách (ngắt bỏ dây PE cũ dọc Trục A!)
    tri_t2 = [(8.30, 2.50), (8.20, 0.78), (10.05, 0.78), (8.30, 2.50)]
    g1.draw_poly(ctx, [tr.pt(px, pz) for px, pz in tri_t2], fill=None, stroke="#059669", lw=1.0, dash=[2.8, 1.4], close=False)
    for ex, ez, elbl, ox_e, oy_e in [
        (8.30, 2.50, "TĐ-1", -11.0, 2.5),
        (8.20, 0.78, "TĐ-2", -10.5, 4.5),
        (10.05, 0.78, "TĐ-3", 10.5, 3.8),
    ]:
        pe2 = tr.pt(ex, ez)
        g1.draw_circle(ctx, pe2[0], pe2[1], 1.7, fill="#d97706", stroke="#065f46", lw=0.7)
        _draw_t2_pill(pe2[0] + ox_e, pe2[1] + oy_e, elbl, 2.9, "#065f46")
    # Kích thước khoảng cách từng điểm trong Bãi #2 (đơn vị: mm)
    p2_td1, p2_td2, p2_td3 = tr.pt(8.30, 2.50), tr.pt(8.20, 0.78), tr.pt(10.05, 0.78)
    g1.draw_dim_h(ctx, p2_td2[0], p2_td3[0], tr.pt(0, 0.56)[1], "1.850", "#047857", p2_td2[1], 3.0)
    g1.draw_dim_v(ctx, tr.pt(7.92, 0)[0], tr.pt(0, 0.00)[1], p2_td2[1], "780", "#047857", p2_td2[0], 2.85)
    g1.draw_dim_aligned(ctx, (p2_td1[0] - 2.6, p2_td1[1]), (p2_td2[0] - 2.6, p2_td2[1]), "1.723", "#047857", p2_td1, p2_td2, font_pt=2.95, text_offset=-1.5)
    g1.draw_dim_aligned(ctx, (p2_td3[0] + 4.4, p2_td3[1] + 4.4), (p2_td1[0] + 4.4, p2_td1[1] + 4.4), "2.454", "#047857", p2_td3, p2_td1, font_pt=2.95, text_offset=5.2)
    g1.draw_poly(ctx, [tr.pt(8.30, 2.50), tr.pt(7.56, 3.24), tr.pt(7.56, 4.14)], fill=None, stroke="#15803d", lw=0.95, dash=[2.4, 1.4], close=False)
    p_elb_t2 = tr.pt(7.56, 3.24)
    g1.draw_circle(ctx, p_elb_t2[0], p_elb_t2[1], 1.15, fill="#bbf7d0", stroke="#15803d", lw=0.6)
    g1.draw_dim_aligned(ctx, (p2_td1[0] + 2.2, p2_td1[1] + 2.2), (p_elb_t2[0] + 2.2, p_elb_t2[1] + 2.2), "1.047", "#15803d", None, None, font_pt=2.7, text_offset=3.4)
    p_hkt2_t2 = tr.pt(7.56, 4.14)
    g1.draw_rect_box(ctx, p_hkt2_t2[0] - 2.3, p_hkt2_t2[1] - 2.3, 4.6, 4.6, fill="#bbf7d0", stroke="#065f46", lw=0.75)
    _draw_t2_pill(tr.pt(8.92, 1.66)[0], tr.pt(8.92, 1.66)[1], "Bãi #2 PE+SPD (≤4Ω)", 2.7, "#065f46")
    _draw_t2_pill(tr.pt(4.30, 4.02)[0], tr.pt(4.30, 4.02)[1], "Cách ly sét mái ↔ PE (2,17m)", 3.0, "#15803d")

    y_dim_e1 = tr.pt(0, 4.80)[1]
    y_dim_e2 = tr.pt(0, 5.08)[1]
    y_dim_e_ref = tr.pt(0, 4.50)[1]
    g1.draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(1.35, 0)[0], y_dim_e1, "1.350", "#b45309", y_dim_e_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(1.35, 0)[0], tr.pt(4.40, 0)[0], y_dim_e1, "3.050 (C1–C2 · Lập là 40×4)", "#b45309", y_dim_e_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(4.40, 0)[0], tr.pt(7.45, 0)[0], y_dim_e1, "3.050 (C2–C3 · Lập là 40×4)", "#b45309", y_dim_e_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(7.45, 0)[0], tr.pt(7.99, 0)[0], y_dim_e1, "540", "#b45309", y_dim_e_ref, 3.9)
    g1.draw_dim_h(ctx, tr.pt(1.35, 0)[0], tr.pt(7.45, 0)[0], y_dim_e2, "TỔNG BÃI 3 CỌC V63×2,5m: 6.100 mm (CÁCH TƯỜNG 190 · a=1,22L)", "#9a3412", y_dim_e_ref, 3.9)

    p_hkt_lbl = tr.pt(0.72, 4.65)
    g1.draw_text(ctx, "Hộp KT (+1.400)", p_hkt_lbl[0], p_hkt_lbl[1], 3.4, True, "#92400e", "center")
    g1.draw_line(ctx, p_down_1a[0] + 1.5, p_down_1a[1] + 1.5, p_hkt_lbl[0] - 12, p_hkt_lbl[1] - 1.2, "#b45309", 0.5)

    x_w_off = tr.pt(7.84, 0)[0]
    y_wall_ext = tr.pt(0, 4.31)[1]
    y_rod_ext = tr.pt(0, 4.50)[1]
    g1.draw_line(ctx, tr.pt(7.45, 4.31)[0], y_wall_ext, x_w_off + 3, y_wall_ext, "#b91c1c", 0.5, dash=[1.8, 1.0])
    g1.draw_line(ctx, tr.pt(7.45, 4.50)[0], y_rod_ext, x_w_off + 3, y_rod_ext, "#b91c1c", 0.5, dash=[1.8, 1.0])
    g1.draw_line(ctx, x_w_off, y_wall_ext - 1.5, x_w_off, y_rod_ext + 1.5, "#b91c1c", 0.8)
    g1.draw_text(ctx, "Cách tường 190", tr.pt(8.66, 4.45)[0], tr.pt(8.66, 4.45)[1], 3.7, True, "#b91c1c", "center")

    # =========================================================================
    # ZONE 2 (DƯỚI TRÁI): BẢNG TÍNH TOÁN & QUY TRÌNH THI CÔNG THÉP MẠ KẼM
    # =========================================================================
    bx_z2, by_z2, bw_z2, bh_z2 = 7.5 * MM, 126.2 * MM, 199.0 * MM, 24.3 * MM
    g1.draw_rect_box(ctx, bx_z2, by_z2, bw_z2, bh_z2, fill="#fff7ed", stroke="#c2410c", lw=0.8)
    g1.draw_rect_box(ctx, bx_z2, by_z2, bw_z2, 5.4 * MM, fill="#ffedd5", stroke="#c2410c", lw=0.7)
    g1.draw_text(ctx, "TÁCH ĐỘC LẬP 2 BÃI TIẾP ĐỊA (BÃI #1 THÉP MẠ KẼM · BÃI #2 THÉP MẠ ĐỒNG D16 + M50)", bx_z2 + bw_z2 * 0.5, by_z2 + 3.8 * MM, 4.15, True, "#9a3412", "center")
    g1.draw_line(ctx, bx_z2 + 99.5 * MM, by_z2 + 5.4 * MM, bx_z2 + 99.5 * MM, by_z2 + bh_z2, "#fed7aa", 0.7)

    z2_left = [
        "• Bãi #1 (Chống sét mái · Ngoài ngõ z=4,50m): 3 Kim D16 + D12 ống Ø32.",
        "• Cọc & Lập là #1: 3 Cọc V63×2,5m (a=3.050) + Lập là 40×4 -> HKT-1 (+1,40m).",
        "• Điện trở Bãi #1 (ρ=100 Ω·m + GEM): Rđ1 ≈ 6,8 Ω ≤ 10 Ω (Độc lập!).",
        "• Ngắt bỏ hoàn toàn dây PE 1×16 từ góc 1-A về MSB-T1 (chống dội sét!).",
    ]
    z2_right = [
        "• Bãi #2 (PE+SPD · PK): TĐ1–2=1.723 · TĐ2–3=1.850 · TĐ3–1=2.454mm (chu vi 6.027).",
        "• Mốc tường: TĐ-2/3 cách B=780 (tim 670) · TĐ-1/3 cách vát=1.061/1.039 · T3=1.020.",
        "• Cáp M50 âm (-320mm): TĐ-1→Cút 1.047→HKT-TĐ2 905 (tổng 1.952) · Sleeve Ø42.",
        "• Rđ2≈3,2≤4Ω · 4 hàn hóa nhiệt + GEM → PE 1×16 (0,85m) · Cách C3 Bãi #1: 2.173.",
    ]
    for idx_z2 in range(4):
        yz2 = by_z2 + (9.6 + idx_z2 * 4.3) * MM
        g1.draw_text(ctx, z2_left[idx_z2], bx_z2 + 2.2 * MM, yz2, 4.05, idx_z2 == 3, "#9a3412" if idx_z2 == 3 else "#1e293b", "left", max_w_pt=95.0 * MM)
        g1.draw_text(ctx, z2_right[idx_z2], bx_z2 + 101.2 * MM, yz2, 4.05, idx_z2 == 3, "#15803d" if idx_z2 == 3 else "#1e293b", "left", max_w_pt=95.5 * MM)

    # =========================================================================
    # ZONE 3 (CỘT PHẢI CAO SUỐT): B. MẶT CHIẾU NGANG TƯỜNG HỒI 4,31m (TRỤC 1: B -> A)
    # =========================================================================
    px_b, py_b, pw_b, ph_b = 208.5 * MM, 20.8 * MM, 81.0 * MM, 129.7 * MM
    g1.draw_rect_box(ctx, px_b, py_b, pw_b, ph_b, fill="#ffffff", stroke="#0f172a", lw=0.9)
    g1.draw_rect_box(ctx, px_b, py_b, pw_b, 7.2 * MM, fill="#ffedd5", stroke="#c2410c", lw=0.75)
    g1.draw_text(ctx, "B. MẶT CHIẾU NGANG TƯỜNG 4,31m (TRỤC 1: B → A)", px_b + pw_b * 0.5, py_b + 3.4 * MM, 4.7, True, "#9a3412", "center")
    g1.draw_text(ctx, "Đường đi dây chống sét: Kim (+8,88m) → Bờ mái → Góc 1-A → Cọc (-3,65m)", px_b + pw_b * 0.5, py_b + 6.1 * MM, 3.75, True, "#7c2d12", "center")

    ox_e = 224.5 * MM
    oy_e0 = 114.5 * MM  # Cốt Sàn T1 (±0.000 m)
    sx_e = 8.6 * MM     # 1 m ngang = 8.6 mm
    sy_e = 8.1 * MM     # 1 m đứng = 8.1 mm

    def ep(zm, ym):
        return (ox_e + zm * sx_e, oy_e0 - ym * sy_e)

    # 1) Nền đất tự nhiên dưới nền ngõ (-0,45 -> -3,85 m) & vùng nhà hàng xóm giáp Trục B
    p_soil_tl, p_soil_br = ep(0.0, -0.45), ep(5.65, -3.85)
    g1.draw_rect_box(ctx, p_soil_tl[0], p_soil_tl[1], p_soil_br[0] - p_soil_tl[0], p_soil_br[1] - p_soil_tl[1], fill="#fefce8", stroke=None, alpha=0.55)

    p_nb1, p_nb2 = ep(-0.34, 7.55), ep(0.00, -0.45)
    g1.draw_rect_box(ctx, p_nb1[0], p_nb1[1], p_nb2[0] - p_nb1[0], p_nb2[1] - p_nb1[1], fill="#f1f5f9", stroke="#94a3b8", lw=0.6)
    p_nb_t = ep(-0.17, 3.55)
    ctx.save()
    ctx.translate(p_nb_t[0], p_nb_t[1])
    ctx.rotate(-math.pi / 2)
    g1.draw_text(ctx, "GIÁP HÀNG XÓM 12m (ĐÃ XÂY - KHÔNG ĐI DÂY)", 0, 0, 3.45, True, "#64748b", "center")
    ctx.restore()

    # 2) Khối tường hồi Trục 1 (Tầng 1 + Tầng 2 thu hồi mái) & Ban công đua 0,90 m
    wall_t1_p1, wall_t1_p2 = ep(0.00, 3.60), ep(4.31, 0.00)
    g1.draw_rect_box(ctx, wall_t1_p1[0], wall_t1_p1[1], wall_t1_p2[0] - wall_t1_p1[0], wall_t1_p2[1] - wall_t1_p1[1], fill="#f8fafc", stroke="#334155", lw=0.8)
    gable_pts = [ep(0.00, 3.60), ep(4.31, 3.60), ep(4.31, 7.05), ep(0.00, 7.88)]
    g1.draw_poly(ctx, gable_pts, fill="#f8fafc", stroke="#334155", lw=0.8, close=True)
    # Đường đứt ngang đỉnh tường chính T2 (+6,75m)
    g1.draw_line(ctx, ep(0.00, 6.75)[0], ep(0.00, 6.75)[1], ep(4.31, 6.75)[0], ep(4.31, 6.75)[1], "#94a3b8", 0.55, dash=[2.2, 1.5])
    # Bản sàn T1, Sàn T2 + Ban công 0,90m & Lan can
    s1_tl, s1_br = ep(0.00, 0.00), ep(4.31, -0.14)
    g1.draw_rect_box(ctx, s1_tl[0], s1_tl[1], s1_br[0] - s1_tl[0], s1_br[1] - s1_tl[1], fill="#94a3b8", stroke="#334155", lw=0.6)
    s2_tl, s2_br = ep(0.00, 3.60), ep(5.21, 3.45)
    g1.draw_rect_box(ctx, s2_tl[0], s2_tl[1], s2_br[0] - s2_tl[0], s2_br[1] - s2_tl[1], fill="#94a3b8", stroke="#334155", lw=0.65)
    lc_tl, lc_br = ep(5.13, 4.60), ep(5.21, 3.60)
    g1.draw_rect_box(ctx, lc_tl[0], lc_tl[1], lc_br[0] - lc_tl[0], lc_br[1] - lc_tl[1], fill="#e2e8f0", stroke="#475569", lw=0.6)
    g1.draw_text(ctx, "TƯỜNG HỒI TRỤC 1 (4.310 mm)", ep(2.15, 5.20)[0], ep(2.15, 5.20)[1], 3.9, True, "#475569", "center")
    g1.draw_text(ctx, "TẦNG 1 (CAO 3.600)", ep(2.15, 1.95)[0], ep(2.15, 1.95)[1], 3.8, True, "#475569", "center")

    # Mái tôn PU nghiêng
    g1.draw_line(ctx, ep(-0.05, 7.90)[0], ep(-0.05, 7.90)[1], ep(5.25, 6.89)[0], ep(5.25, 6.89)[1], "#1d4ed8", 1.8)

    # 3) Móng đài cọc DC1, Giằng móng, Mặt nền ngõ & Hố ga ngõ
    g1.draw_line(ctx, ep(4.31, -0.45)[0], ep(4.31, -0.45)[1], ep(5.75, -0.45)[0], ep(5.75, -0.45)[1], "#0f172a", 0.9)
    dc_b1, dc_b2 = ep(0.00, -0.45), ep(0.83, -1.15)
    g1.draw_rect_box(ctx, dc_b1[0], dc_b1[1], dc_b2[0] - dc_b1[0], dc_b2[1] - dc_b1[1], fill="#cbd5e1", stroke="#475569", lw=0.6)
    gm_1, gm_2 = ep(0.83, -0.45), ep(3.50, -0.85)
    g1.draw_rect_box(ctx, gm_1[0], gm_1[1], gm_2[0] - gm_1[0], gm_2[1] - gm_1[1], fill="#e2e8f0", stroke="#64748b", lw=0.55)
    dc_a1, dc_a2 = ep(3.50, -0.45), ep(4.40, -1.15)
    g1.draw_rect_box(ctx, dc_a1[0], dc_a1[1], dc_a2[0] - dc_a1[0], dc_a2[1] - dc_a1[1], fill="#cbd5e1", stroke="#475569", lw=0.6)
    g1.draw_text(ctx, "Đài DC1", ep(3.80, -0.82)[0], ep(3.80, -0.82)[1], 3.3, True, "#334155", "center")
    hg_e1, hg_e2 = ep(4.63, -0.48), ep(5.27, -1.28)
    g1.draw_rect_box(ctx, hg_e1[0], hg_e1[1], hg_e2[0] - hg_e1[0], hg_e2[1] - hg_e1[1], fill="#f1f5f9", stroke="#64748b", lw=0.6, dash=[2.0, 1.2])
    g1.draw_text(ctx, "Hố ga", ep(4.95, -0.92)[0], ep(4.95, -0.92)[1], 3.3, True, "#475569", "center")

    # 4) Trục B/A & Dim ngang tường hồi 4.310 + Ban công 900 ở đỉnh Panel B
    for zid_e, zv_e in [("B", 0.11), ("A", 4.20)]:
        px_a, py_a_top = ep(zv_e, 8.95)
        g1.draw_line(ctx, px_a, 30.8 * MM, px_a, ep(zv_e, -1.25)[1], "#dc2626", 0.45, dash=[4, 2, 1.2, 2])
        g1.draw_circle(ctx, px_a, 30.8 * MM, 4.0, fill="#fef2f2", stroke="#b91c1c", lw=0.8)
        g1.draw_text(ctx, zid_e, px_a, 30.8 * MM + 1.5, 4.8, True, "#b91c1c", "center")

    g1.draw_dim_h(ctx, ep(0.00, 0)[0], ep(4.31, 0)[0], 35.6 * MM, "TƯỜNG HỒI: 4.310", "#0f172a", ep(0.00, 7.88)[1], 4.1)
    g1.draw_dim_h(ctx, ep(4.31, 0)[0], ep(5.21, 0)[0], 35.6 * MM, "BC 900", "#15803d", ep(5.21, 3.60)[1], 3.9)

    # 5) ĐƯỜNG ĐI DÂY CHỐNG SÉT TỪ KIM #1 -> MÁI -> GÓC 1-A -> HỘP KT -> CỌC V63 (-3,65m)
    # ① Kim #1 (+7,88 -> +8,88 m)
    pk_e1, pk_e2 = ep(0.08, 7.88), ep(0.08, 8.88)
    g1.draw_line(ctx, pk_e1[0], pk_e1[1], pk_e2[0], pk_e2[1], "#b45309", 1.8)
    g1.draw_circle(ctx, pk_e2[0], pk_e2[1], 2.0, fill="#facc15", stroke="#b45309", lw=0.85)
    g1.draw_text(ctx, "① Kim thép mạ kẽm D16×1m (+8,88m)", ep(0.32, 8.66)[0], ep(0.32, 8.66)[1], 3.7, True, "#9a3412", "left")

    # ② Thép tròn mạ kẽm D12 đi NỔI TRÊN MẶT TÔN (+85mm) qua 5 chân đỡ Inox+EPDM, vòng mép diềm vào ống uPVC Ø32
    pr_s1, pr_s2 = ep(0.08, 8.06), ep(4.36, 7.22)
    g1.draw_line(ctx, pr_s1[0], pr_s1[1], pr_s2[0], pr_s2[1], "#dc2626", 1.65)
    for z_st in (0.65, 1.56, 2.48, 3.40, 4.26):
        y_st = 8.06 + (7.22 - 8.06) * ((z_st - 0.08) / (4.36 - 0.08))
        y_rf = 7.90 + (6.89 - 7.90) * ((z_st + 0.05) / (5.25 + 0.05))
        g1.draw_line(ctx, ep(z_st, y_st)[0], ep(z_st, y_st)[1], ep(z_st, y_rf)[0], ep(z_st, y_rf)[1], "#475569", 0.8)
    # Đoạn móc vòng ngoài mép diềm mái (0% đục tôn PU) vào đầu ống uPVC Ø32 góc 1-A
    g1.draw_line(ctx, pr_s2[0], pr_s2[1], ep(4.36, 7.05)[0], ep(4.36, 7.05)[1], "#dc2626", 1.45)
    p_sl_lbl = ep(2.28, 8.18)
    ctx.save()
    ctx.translate(p_sl_lbl[0], p_sl_lbl[1])
    ctx.rotate(math.atan2(pr_s2[1] - pr_s1[1], pr_s2[0] - pr_s1[0]))
    g1.draw_text(ctx, "② D12 NỔI TRÊN TÔN +85mm (chân đỡ+EPDM)", 0, 0, 3.35, True, "#b91c1c", "center")
    ctx.restore()

    # ③ Ống cứng uPVC Ø32×2mm luồn thép D12 dọc góc 1-A (z=4.36, y=7.05 -> -0.44) + đai Inox + mũi tên ▼
    pd_top, pd_bot = ep(4.36, 7.05), ep(4.36, -0.44)
    g1.draw_line(ctx, pd_top[0], pd_top[1], pd_bot[0], pd_bot[1], "#334155", 2.1)
    g1.draw_line(ctx, pd_top[0], pd_top[1], pd_bot[0], pd_bot[1], "#ef4444", 0.9, dash=[2.2, 1.2])
    for y_cl in (5.90, 4.70, 3.10, 2.05, 0.25):
        pc = ep(4.36, y_cl)
        g1.draw_line(ctx, pc[0] - 2.2, pc[1], pc[0] + 1.4, pc[1], "#0f172a", 0.9)
    for y_ar in (5.30, 2.55, 0.05):
        pa = ep(4.36, y_ar)
        g1.draw_poly(ctx, [(pa[0], pa[1] + 2.4), (pa[0] - 1.8, pa[1] - 1.4), (pa[0] + 1.8, pa[1] - 1.4)], fill="#dc2626", stroke="#dc2626", lw=0.4)

    g1.draw_text(ctx, "③ Ống uPVC Ø32×2mm", ep(5.48, 5.75)[0], ep(5.48, 5.75)[1], 3.55, True, "#0f172a", "left")
    g1.draw_text(ctx, "luồn thép D12 (góc 1-A)", ep(5.48, 5.30)[0], ep(5.48, 5.30)[1], 3.5, True, "#b91c1c", "left")
    g1.draw_text(ctx, "Đai Inox a=1,0m", ep(5.48, 4.85)[0], ep(5.48, 4.85)[1], 3.4, False, "#475569", "left")
    g1.draw_line(ctx, ep(4.38, 5.55)[0], ep(4.38, 5.55)[1], ep(5.42, 5.55)[0], ep(5.42, 5.55)[1], "#334155", 0.5)

    # ④ Hộp KT #1 IP65 (+0.95 m = +1,40 m từ nền ngõ) — BÃI #1 ĐỘC LẬP, CÁCH LY 100% KHỎI PE NHÀ
    hb1, hb2 = ep(4.28, 1.16), ep(4.50, 0.74)
    g1.draw_rect_box(ctx, hb1[0], hb1[1], hb2[0] - hb1[0], hb2[1] - hb1[1], fill="#facc15", stroke="#b45309", lw=0.85)
    g1.draw_text(ctx, "④ HKT-1 IP65 (+1,40m)", ep(4.62, 1.24)[0], ep(4.62, 1.24)[1], 3.45, True, "#92400e", "left")
    g1.draw_text(ctx, "Cầu 40×4 (Bãi #1 độc lập)", ep(4.62, 0.82)[0], ep(4.62, 0.82)[1], 3.15, True, "#b45309", "left")
    g1.draw_text(ctx, "Cách ly 100% khỏi PE nhà", ep(2.32, 0.72)[0], ep(2.32, 0.72)[1], 3.25, True, "#065f46", "center")
    g1.draw_text(ctx, "(Đã ngắt dây PE cũ dọc Trục A)", ep(2.32, 0.34)[0], ep(2.32, 0.34)[1], 2.95, False, "#475569", "center")

    # ⑤ Lập là 40×4 bước ra 190mm (z=4,50m) & ⑥ Cọc V63×63×6×2,5m (-1,15 -> -3,65m)
    strip_el = [ep(4.36, -0.44), ep(4.52, -0.44), ep(4.52, -1.15)]
    g1.draw_poly(ctx, strip_el, fill=None, stroke="#b45309", lw=1.6, close=False)
    # Túi GEM & Mối hàn bọc Bitum
    gm_p1, gm_p2 = ep(4.39, -1.04), ep(4.65, -1.65)
    g1.draw_rect_box(ctx, gm_p1[0], gm_p1[1], gm_p2[0] - gm_p1[0], gm_p2[1] - gm_p1[1], fill="#fde68a", stroke="#d97706", lw=0.45, alpha=0.85)
    g1.draw_line(ctx, ep(4.52, -1.15)[0], ep(4.52, -1.15)[1], ep(4.52, -3.65)[0], ep(4.52, -3.65)[1], "#475569", 2.2)
    g1.draw_circle(ctx, ep(4.52, -1.15)[0], ep(4.52, -1.15)[1], 1.8, fill="#1e293b", stroke="#dc2626", lw=0.6)

    g1.draw_text(ctx, "⑤ Lập là 40×4 (cách tường 190)", ep(4.68, -1.55)[0], ep(4.68, -1.55)[1], 3.35, True, "#9a3412", "left", max_w_pt=23.5 * MM)
    g1.draw_text(ctx, "Hàn 2 phía + Sơn kẽm + Bitum", ep(4.68, -1.98)[0], ep(4.68, -1.98)[1], 3.3, True, "#b91c1c", "left", max_w_pt=23.5 * MM)
    g1.draw_text(ctx, "⑥ Cọc V63×63×6×2,5m + GEM", ep(4.68, -2.55)[0], ep(4.68, -2.55)[1], 3.4, True, "#334155", "left", max_w_pt=23.5 * MM)
    g1.draw_text(ctx, "Đóng -1,15 → -3,65m (0% vỉa hè)", ep(4.68, -2.98)[0], ep(4.68, -2.98)[1], 3.3, True, "#15803d", "left", max_w_pt=23.5 * MM)
    g1.draw_line(ctx, ep(4.55, -2.55)[0], ep(4.55, -2.55)[1], ep(4.65, -2.55)[0], ep(4.65, -2.55)[1], "#475569", 0.5)

    # 6) Thước cao độ bên trái Panel B (x = 209.5..223.8 mm)
    elev_marks = [
        (8.88, "+8.880", "#b45309"),
        (7.88, "+7.880", "#1d4ed8"),
        (6.75, "+6.750", "#475569"),
        (3.60, "+3.600", "#0f172a"),
        (0.95, "+0.950", "#92400e"),
        (0.00, "±0.000", "#0f172a"),
        (-0.45, "-0.450", "#0f172a"),
        (-1.15, "-1.150", "#b45309"),
        (-3.65, "-3.650", "#7c2d12"),
    ]
    for ev_y, ev_lbl, ev_col in elev_marks:
        py_ev = ep(0.0, ev_y)[1]
        g1.draw_line(ctx, 217.5 * MM, py_ev, ep(0.0, ev_y)[0], py_ev, ev_col, 0.4, dash=[1.5, 1.2])
        g1.draw_text(ctx, ev_lbl, 217.0 * MM, py_ev + 1.1, 3.4, True, ev_col, "right")

    g1.draw_a4_bottom_strip(
        ctx, "ĐN-T2-03", "ĐIỆN, CHỐNG SÉT & MẶT CHIẾU TƯỜNG 4,31m",
        "1. HỆ THỐNG ĐIỆN T2 & VẬT LIỆU ỐNG LUỒN DÂY",
        [
            "★ CÁP TRỤC T2: Cáp Cu/PVC 2×6.0mm² luồn ống cứng uPVC Ø25",
            "  từ MSB-T1 (M-P1/P2) lên DB-P1 (+CT-P1) & DB-P2 (+CT-P2).",
            "• Ống luồn âm tường/trần: Ống uPVC chống cháy Ø20 cho lộ ổ cắm,",
            "  ĐH, BNL (dây 2×2.5+PE) và ống uPVC Ø16 cho đèn (dây 2×1.5).",
            "• Camera PoE & Mạng: Cáp Cat6 UTP luồn ống uPVC Ø20 độc lập.",
            "• 15 ổ cắm phòng + 3 Ổ Ban công IP66 + 2 Đầu chờ ĐH (mã xem TĐ-03),",
            "  gắn tường đặc, né cột BTCT; CN ĐH P1 treo cao trên CS2-P1 (+2,32m).",
        ],
        "2. TÓM TẮT TÁCH ĐỘC LẬP 2 BÃI TIẾP ĐỊA (HÌNH A & B)",
        [
            "★ TRÊN MÁI TÔN PU: Dây D12 đi NỔI +85mm trên chân đỡ Inox+EPDM;",
            "  đoạn 7,18→11,40m bám dốc mái vát xuống Kim #3.",
            "★ BÃI #1 (NGOÀI NGÕ · z=4,50m): HKT-1 IP65 (+1,40m) -> 3 Cọc V63×2,5m",
            "  (a=3.050) + Lập là 40×4 + GEM -> Rđ1 ≈ 6,8 ≤ 10 Ω (chỉ thoát sét mái).",
            "★ BÃI #2 (TAM GIÁC ÂM NỀN PK · PE+SPD): 3 Cọc mạ đồng D16×2,4m + M50",
            "  + 4 hàn hóa nhiệt + 50kg GEM -> HKT-TĐ2 (cầu đồng MET) -> PE 1×16 (0,85m).",
            "★ NGHIỆM THU: Đo Rđ2 ≤ 4,0 Ω trước khi đổ nền T1 (cách Bãi #1: 2,17m).",
        ],
    )


def build_t2_sheet_4_roof_section(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KC-MAI-T2-04",
        "MẶT CẮT ĐỨNG TẦNG 2, TRẦN GIẢ THẠCH CAO & HỆ MÁI TÔN – CHỐNG SÉT",
        "Cao độ Sàn T2 (+3,60m) · Trần giả (+6,30m) · Đổ cột T2 & Giằng GT (+6,46m) · Sàn T3 TL (+6,90m) · Đỉnh tường mái (+6,75m) · Mái (+7,88m)",
        4, 4,
    )
    # Vẽ Mặt cắt đứng tỷ lệ rõ ràng (ngang theo trục Z: 0..5.21m -> trái sang phải)
    ox = 38.0 * MM
    oy_base = 148.0 * MM  # Cốt Sàn T2 (+3,60m)
    sx = 34.0 * MM        # 1m ngang = 34mm
    sy = 16.5 * MM        # 1m đứng = 16.5mm

    def pt_sec(zm, ym_from_f2):
        return (ox + zm * sx, oy_base - ym_from_f2 * sy)

    # Sàn BTCT Tầng 2 (+3,60m) & Ban công đua 0,90m (z = 4.31..5.21) HẠ CỐT ÂM 5,5 cm CHỐNG TRÀN (BTCT +3,545m · Gạch +3,565m)
    p_s1, p_s2 = pt_sec(0.0, 0.0), pt_sec(4.31, -0.12)
    g1.draw_rect_box(ctx, p_s1[0], p_s1[1], p_s2[0] - p_s1[0], p_s2[1] - p_s1[1], fill="#94a3b8", stroke="#0f172a", lw=0.95)
    p_sb1, p_sb2 = pt_sec(4.31, -0.055), pt_sec(5.21, -0.175)
    g1.draw_rect_box(ctx, p_sb1[0], p_sb1[1], p_sb2[0] - p_sb1[0], p_sb2[1] - p_sb1[1], fill="#cbd5e1", stroke="#0f172a", lw=0.9)
    # Dầm bo viền ngoài DB-BC1 (150×250 mm) hạ cốt phẳng mặt BTCT dưới gạch ban công (+3,545m -> +3,295m)
    p_db1, p_db2 = pt_sec(5.06, -0.055), pt_sec(5.21, -0.305)
    g1.draw_rect_box(ctx, p_db1[0], p_db1[1], p_db2[0] - p_db1[0], p_db2[1] - p_db1[1], fill="#f59e0b", stroke="#92400e", lw=0.8)
    g1.draw_text(ctx, "SÀN T2 (+3,60m) · BC HẠ CỐT -5,5cm", pt_sec(3.13, 0.14)[0], pt_sec(3.13, 0.14)[1], 4.2, True, "#334155", "center")
    g1.draw_text(ctx, "DB-BC1 150×250 (+3,545m)", pt_sec(5.00, -0.26)[0], pt_sec(5.00, -0.26)[1], 3.7, True, "#b45309", "right")

    # Tường hậu Trục B (z=0..0.11, cao 3,15 + thu hồi 1,10 = 4,25m) & Tường mặt ngõ Trục A (z=4.20..4.31, cao 3,15m)
    p_wb1, p_wb2 = pt_sec(0.0, 4.25), pt_sec(0.11, 0.0)
    g1.draw_rect_box(ctx, p_wb1[0], p_wb1[1], p_wb2[0] - p_wb1[0], p_wb2[1] - p_wb1[1], fill="#cbd5e1", stroke="#0f172a", lw=0.85)
    p_wa1, p_wa2 = pt_sec(4.20, 3.15), pt_sec(4.31, 0.0)
    g1.draw_rect_box(ctx, p_wa1[0], p_wa1[1], p_wa2[0] - p_wa1[0], p_wa2[1] - p_wa1[1], fill="#cbd5e1", stroke="#0f172a", lw=0.85)
    # Giằng BTCT khóa tường bao GT-B & GT-A (110×150 mm tại cốt +2,71 → +2,86 m từ sàn T2 = +6,31 → +6,46 m = Đáy dầm Sàn T3 220×440!)
    # Trên GT xây 29 cm gạch vữa mác thấp M50 lên chân kèo (+3,15 m = +6,75 m), neo kèo bằng ty M12×450 mm ngàm xuống GT.
    pgb1, pgb2 = pt_sec(0.0, 2.86), pt_sec(0.11, 2.71)
    g1.draw_rect_box(ctx, pgb1[0], pgb1[1], pgb2[0] - pgb1[0], pgb2[1] - pgb1[1], fill="#f59e0b", stroke="#92400e", lw=0.8)
    g1.draw_text(ctx, "GT-B 110×150 (+6,46m)", pgb1[0] - 4, (pgb1[1] + pgb2[1]) / 2 + 1.5, 4.0, True, "#b45309", "right")
    g1.draw_line(ctx, pt_sec(0.055, 2.76)[0], pt_sec(0.055, 2.76)[1], pt_sec(0.055, 3.17)[0], pt_sec(0.055, 3.17)[1], "#dc2626", 1.1)  # Ty neo M12 Trục B
    pga1, pga2 = pt_sec(4.20, 2.86), pt_sec(4.31, 2.71)
    g1.draw_rect_box(ctx, pga1[0], pga1[1], pga2[0] - pga1[0], pga2[1] - pga1[1], fill="#f59e0b", stroke="#92400e", lw=0.8)
    g1.draw_text(ctx, "GT-A 110×150 (+6,46m)", pga2[0] + 4, (pga1[1] + pga2[1]) / 2 + 1.5, 4.0, True, "#b45309", "left")
    g1.draw_line(ctx, pt_sec(4.255, 2.76)[0], pt_sec(4.255, 2.76)[1], pt_sec(4.255, 3.17)[0], pt_sec(4.255, 3.17)[1], "#dc2626", 1.1)  # Ty neo M12 Trục A
    # Đường tham chiếu nét đứt cao độ MẶT TRÊN SÀN T3 TƯƠNG LAI (+3,30 m từ sàn T2 = +6,90 m)
    g1.draw_line(ctx, pt_sec(-0.18, 3.30)[0], pt_sec(-0.18, 3.30)[1], pt_sec(0.45, 3.30)[0], pt_sec(0.45, 3.30)[1], "#ea580c", 0.85, dash=[3.5, 2])
    g1.draw_line(ctx, pt_sec(3.90, 3.30)[0], pt_sec(3.90, 3.30)[1], pt_sec(4.70, 3.30)[0], pt_sec(4.70, 3.30)[1], "#ea580c", 0.85, dash=[3.5, 2])
    g1.draw_text(ctx, "Sàn T3 TL (+6,90m)", pt_sec(-0.20, 3.30)[0], pt_sec(-0.20, 3.30)[1] + 1.5, 3.8, True, "#c2410c", "right")

    # Lan can ban công cao 1,00m tại z=5.15
    p_r1, p_r2 = pt_sec(5.12, 1.00), pt_sec(5.21, 0.0)
    g1.draw_rect_box(ctx, p_r1[0], p_r1[1], p_r2[0] - p_r1[0], p_r2[1] - p_r1[1], fill="#e2e8f0", stroke="#334155", lw=0.8)

    # Khung cắt khối WC P1 (z=0.11..2.06, sàn nóc đặt bồn tại cao độ +2,40m) + Bồn nước NGANG Tân Á 1500L F1140 (1.525×1.200×1.360 mm)
    p_wc1, p_wc2 = pt_sec(0.11, 2.40), pt_sec(2.06, 0.0)
    g1.draw_rect_box(ctx, p_wc1[0], p_wc1[1], p_wc2[0] - p_wc1[0], p_wc2[1] - p_wc1[1], fill="#ecfeff", stroke="#0891b2", lw=0.85)
    g1.draw_text(ctx, "KHỐI WC P1 (SÀN TÉC +2,40m)", (p_wc1[0] + p_wc2[0]) / 2, (p_wc1[1] + p_wc2[1]) / 2, 5.5, True, "#0e7490", "center")
    # Chân đế thép chữ V Bồn ngang Tân Á (1.090 × 640 mm: z=0.455..1.545, y=2.40..3.04)
    for leg_z in (0.455, 1.545):
        pl1, pl2 = pt_sec(leg_z, 2.40), pt_sec(leg_z, 3.04)
        g1.draw_line(ctx, pl1[0], pl1[1], pl2[0], pl2[1], "#475569", 1.35)
    g1.draw_line(ctx, pt_sec(0.455, 2.42)[0], pt_sec(0.455, 2.42)[1], pt_sec(1.545, 2.42)[0], pt_sec(1.545, 2.42)[1], "#475569", 1.3)
    g1.draw_line(ctx, pt_sec(0.455, 3.04)[0], pt_sec(0.455, 3.04)[1], pt_sec(1.545, 3.04)[0], pt_sec(1.545, 3.04)[1], "#475569", 1.3)
    g1.draw_line(ctx, pt_sec(0.455, 3.04)[0], pt_sec(0.455, 3.04)[1], pt_sec(1.00, 2.42)[0], pt_sec(1.00, 2.42)[1], "#64748b", 1.0)
    g1.draw_line(ctx, pt_sec(1.545, 3.04)[0], pt_sec(1.545, 3.04)[1], pt_sec(1.00, 2.42)[0], pt_sec(1.00, 2.42)[1], "#64748b", 1.0)
    # Thân Bồn NGANG Inox 1500L (Ø1,14m × dài 1,525m: z=0.2375..1.7625, y=2.56..3.70) + 5 gân tăng cứng đứng + nắp thăm đỉnh
    p_tk1, p_tk2 = pt_sec(0.2375, 3.70), pt_sec(1.7625, 2.56)
    g1.draw_round_rect(ctx, p_tk1[0], p_tk1[1], p_tk2[0] - p_tk1[0], p_tk2[1] - p_tk1[1], 7, fill="#e0f2fe", stroke="#0284c7", lw=1.15)
    for rib_z in (0.54, 0.77, 1.00, 1.23, 1.46):
        pr_a, pr_b = pt_sec(rib_z, 2.56), pt_sec(rib_z, 3.70)
        g1.draw_line(ctx, pr_a[0], pr_a[1], pr_b[0], pr_b[1], "#7dd3fc", 0.65)
    # Nắp thăm tròn trên đỉnh giữa bồn ngang (y = 3.70..3.76)
    p_cap1, p_cap2 = pt_sec(0.80, 3.76), pt_sec(1.20, 3.70)
    g1.draw_rect_box(ctx, p_cap1[0], p_cap1[1], p_cap2[0] - p_cap1[0], p_cap2[1] - p_cap1[1], fill="#bae6fd", stroke="#0284c7", lw=0.85)
    g1.draw_text(ctx, "BỒN NGANG TÂN Á", (p_tk1[0] + p_tk2[0]) / 2, (p_tk1[1] + p_tk2[1]) / 2 - 4, 4.9, True, "#0369a1", "center")
    g1.draw_text(ctx, "1500L (Ø1140)", (p_tk1[0] + p_tk2[0]) / 2, (p_tk1[1] + p_tk2[1]) / 2 + 4, 4.8, True, "#0369a1", "center")
    # Dim kích thước thực Bồn ngang Tân Á 1500L F1140 (1.525 × 1.200 × Cao tổng 1.360)
    g1.draw_dim_h(ctx, p_tk1[0], p_tk2[0], p_cap1[1] - 5, "1.525", "#0284c7")
    g1.draw_dim_v(ctx, p_tk2[0] + 9, pt_sec(0, 2.40)[1], pt_sec(0, 3.76)[1], "1.360", "#0284c7")

    # Trần giả thạch cao 600×600 tại cao độ +2,70m từ sàn T2 (+6,30m)
    p_cl1, p_cl2 = pt_sec(2.06, 2.70), pt_sec(4.20, 2.70)
    g1.draw_line(ctx, p_cl1[0], p_cl1[1], p_cl2[0], p_cl2[1], "#4f46e5", 1.5, dash=[5, 2])
    g1.draw_text(ctx, "TRẦN GIẢ 600×600 (+6,30m)", (p_cl1[0] + p_cl2[0]) / 2, p_cl1[1] - 4, 5.4, True, "#4338ca", "center")

    # Mái tôn PU 3 lớp nghiêng từ đỉnh Trục B (+4,28m -> +7,88m) xuống mép ban công (+3,32m -> +6,92m)
    pm1, pm2 = pt_sec(-0.08, 4.30), pt_sec(5.32, 3.32)
    g1.draw_line(ctx, pm1[0], pm1[1], pm2[0], pm2[1], "#1d4ed8", 2.8)
    g1.draw_text(ctx, "MÁI TÔN XỐP PU 3 LỚP + KÈO SẮT HỘP + XÀ GỒ", (pm1[0] + pm2[0]) / 2 + 12, (pm1[1] + pm2[1]) / 2 + 17, 5.5, True, "#1e40af", "center")

    # Kim thu sét Franklin trên đỉnh nóc (+4,28 -> +5,28m = +8,88m) & Tuyến dây D12 xuôi bờ mái xuống Ống uPVC Ø32 góc 1-A
    pk_bot, pk_top = pt_sec(0.08, 4.28), pt_sec(0.08, 5.28)
    g1.draw_line(ctx, pk_bot[0], pk_bot[1], pk_top[0], pk_top[1], "#b45309", 2.2)
    g1.draw_circle(ctx, pk_top[0], pk_top[1], 2.5, fill="#facc15", stroke="#b45309", lw=0.9)
    g1.draw_text(ctx, "KIM THU SÉT THÉP MẠ KẼM D16 (+8,88m)", pk_top[0] + 6, pk_top[1] + 2, 5.4, True, "#b45309", "left")

    pr_slope_a, pr_slope_b = pt_sec(0.08, 4.44), pt_sec(4.35, 3.63)
    g1.draw_line(ctx, pr_slope_a[0], pr_slope_a[1], pr_slope_b[0], pr_slope_b[1], "#dc2626", 1.6)
    for z_post in (0.65, 1.56, 2.48, 3.40, 4.26):
        y_top_p = 4.44 + (3.63 - 4.44) * ((z_post - 0.08) / (4.35 - 0.08))
        y_bot_p = 4.30 + (3.32 - 4.30) * ((z_post + 0.08) / 5.40)
        g1.draw_line(ctx, pt_sec(z_post, y_top_p)[0], pt_sec(z_post, y_top_p)[1], pt_sec(z_post, y_bot_p)[0], pt_sec(z_post, y_bot_p)[1], "#475569", 0.9)
    g1.draw_line(ctx, pr_slope_b[0], pr_slope_b[1], pt_sec(4.35, 0.0)[0], pt_sec(4.35, 0.0)[1], "#334155", 2.0)
    g1.draw_line(ctx, pr_slope_b[0], pr_slope_b[1], pt_sec(4.35, 0.0)[0], pt_sec(4.35, 0.0)[1], "#ef4444", 0.9, dash=[3, 1.5])
    g1.draw_text(ctx, "DÂY THÉP D12 NỔI TRÊN MẶT TÔN (+85mm · CHÂN ĐỠ EPDM, CẤM ĐI ẨN DƯỚI TÔN PU)", pt_sec(3.10, 4.32)[0], pt_sec(3.10, 4.32)[1], 4.4, True, "#b91c1c", "center")

    # Dim cao độ bên phải (đủ 4 cột thẳng thoáng, 0% đè nhau)
    x_dim_r = pt_sec(5.65, 0)[0]
    g1.draw_dim_v(ctx, x_dim_r, pt_sec(0, 0.0)[1], pt_sec(0, 2.70)[1], "2.700 (TRẦN)", "#4338ca")
    g1.draw_dim_v(ctx, x_dim_r + 18, pt_sec(0, 0.0)[1], pt_sec(0, 2.86)[1], "2.860 (CỘT & GT)", "#d97706")
    g1.draw_dim_v(ctx, x_dim_r + 36, pt_sec(0, 0.0)[1], pt_sec(0, 3.30)[1], "3.300 (SÀN T3 TL)", "#c2410c")
    g1.draw_dim_v(ctx, x_dim_r + 54, pt_sec(0, 0.0)[1], pt_sec(0, 4.28)[1], "4.280 (ĐỈNH MÁI)", "#1d4ed8")

    g1.draw_a4_bottom_strip(
        ctx, "KC-MAI-T2-04", "MẶT CẮT TẦNG 2, TRẦN GIẢ & MÁI TÔN",
        "1. KẾT CẤU MÁI TÔN & CHỐNG DỘT",
        [
            "• Khung kèo sắt hộp 40×80×1,8mm, xà gồ 40×40×1,4mm mạ kẽm;",
            "  tôn xốp PU 3 lớp chống nóng & chống ồn mưa hiệu quả.",
            "• Cửa thăm mái có yếm Inox 304 thượng lưu chống dột 100%,",
            "  hàn khuyên thép D-Ring móc dây an toàn bảo trì.",
            "• Máng xối Inox 304 chữ U thu nước mặt ngõ 8m & mặt tiền",
            "  vát 45° dẫn về ống thoát mưa Ø90 ôm sát tường.",
        ],
        "2. CAO ĐỘ HOÀN THIỆN & AN TOÀN CHỐNG SÉT",
        [
            "• T1→T2: 3,60m (+3,60m); T2→Sàn T3 tương lai: 3,30m (+6,90m).",
            "• Đổ 9 cột T2 & đỉnh Giằng GT (110×150) dừng ở +2,86m (+6,46m =",
            "  đáy dầm T3 220×440); trên GT xây 29cm gạch M50 + ty neo M12 giữ kèo.",
            "• Râu chờ 4Ø18 dài 1,20m (44cm xuyên dầm-sàn T3 + 76cm nối 42d);",
            "  Trục B để thẳng đứng, Trục A/góc vát đứng 50cm + gập L ngang 70cm.",
            "• Đỉnh mái tôn Trục B: +7,88m; Mũi 3 kim thép mạ kẽm D16:",
            "  +8,88m -> Dây D12 xuôi bờ mái vào ống uPVC Ø32 góc 1-A.",
            "• Khoang trần WC P1 lắp Téc 1500L, bơm tăng áp, phễu thoát",
            "  sàn (x=3,96m tránh dầm) & thang sắt áp tường cao 2,64m.",
        ],
    )


def generate_all():
    builders = [
        build_t2_sheet_1_arch,
        build_t2_sheet_2_plumbing,
        build_t2_sheet_3_electrical,
        build_t2_sheet_4_roof_section,
    ]
    # 1) PDF tổng hợp 4 tờ A4
    surf_all = cairo.PDFSurface(PDF_ALL_OUT, PAGE_W, PAGE_H)
    ctx_all = cairo.Context(surf_all)
    for idx, fn in enumerate(builders):
        if idx > 0:
            ctx_all.show_page()
        fn(ctx_all)
    surf_all.finish()
    print(f"Đã xuất PDF tổng hợp T2: {PDF_ALL_OUT} ({os.path.getsize(PDF_ALL_OUT):,} bytes)")

    # 2) 4 PDF xuất lẻ + 4 SVG nhúng HTML viewer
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
        svg_pages.append(svg_txt)

    # 3) HTML Vector Viewer Tầng 2 — Đồng bộ 100% chế độ xem CAD Vector chuẩn Tầng 1 (Tab 4 tờ, Zoom 800% tại con trỏ, Pan chuột trái, Thanh cuộn ngang/dọc 14px)
    single_names = [os.path.basename(p) for p in SINGLE_PDFS]
    svg_cards = [
        re.sub(r"<svg\b", '<svg class="cad-sheet-svg"', s, count=1)
        for s in svg_pages
    ]
    t2_meta = [
        ("T2-01", "KT-T2-01: Kiến trúc · Nội thất · Hệ cột Tầng 2", "xay"),
        ("T2-02", "CN-T2-02: Cấp thoát nước · Téc 1500L · Thông gió", "mep"),
        ("T2-03", "ĐN-T2-03: Điện Tầng 2 · Ổ cắm · Chống sét", "mep"),
        ("T2-04", "KC-T2-04: Mặt cắt · Kết cấu Mái tôn & Trần giả", "xay"),
    ]
    sheet_cards_t2 = "\n".join(
        f"""      <section class="sheet-card{'' if i == 0 else ' hidden-sheet'}" data-idx="{i}">
        <div class="sheet-card-bar only-owner-print">
          <label class="card-check-wrap">
            <input type="checkbox" class="card-select-chk" data-idx="{i}" checked />
            <span class="card-code">{t2_meta[i][0]}</span>
            <span class="card-name">{t2_meta[i][1]}</span>
          </label>
          <div class="card-bar-actions">
            <button type="button" class="btn-mini btn-mini-print" data-print-one="{i}">🖨️ Chỉ in tờ này</button>
            <a class="btn-mini btn-mini-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}">⬇️ PDF lẻ</a>
          </div>
        </div>
        {svg_cards[i]}
      </section>"""
        for i in range(4)
    )
    dialog_rows_t2 = "\n".join(
        f"""        <div class="pm-row" data-row-idx="{i}">
          <label class="pm-row-label">
            <input type="checkbox" class="pm-chk" data-idx="{i}" checked />
            <span class="pm-badge">{t2_meta[i][0]}</span>
            <span class="pm-title">{t2_meta[i][1]}</span>
          </label>
          <div class="pm-row-btns">
            <button type="button" class="pm-btn-one" data-print-one="{i}">🖨️ In lẻ</button>
            <a class="pm-btn-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}">⬇️ PDF lẻ</a>
          </div>
        </div>"""
        for i in range(4)
    )
    single_files_t2_js = ",\n        ".join(f"'{n}'" for n in single_names)
    sheet_meta_t2_js = ",\n        ".join(
        f"{{ code: '{m[0]}', name: '{m[1]}', tags: '{m[2]}' }}" for m in t2_meta
    )

    html = r"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>4 Bản vẽ Thi công 2D Tầng 2 Chuẩn Khung A4 (Vector Sắc Nét 100% Khi Zoom) — __NOW_STR__</title>
  <style>
    * { box-sizing: border-box; user-select: none; }
    html, body {
      margin: 0;
      height: 100%;
      overflow: hidden;
      font-family: 'DejaVu Sans', Inter, system-ui, sans-serif;
      background: #1e293b;
      color: #0f172a;
    }
    .toolbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 60;
      background: #0f172a;
      color: #ffffff;
      padding: 8px 14px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 1px solid #334155;
    }
    .tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
    }
    .tab-btn {
      border: 1px solid #475569;
      background: #1e293b;
      color: #e2e8f0;
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      transition: 0.15s;
    }
    .tab-btn.active {
      background: #0d9488;
      border-color: #14b8a6;
      color: #ffffff;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }
    .btn {
      border: none;
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .btn-zoom { background: #334155; color: #ffffff; }
    .btn-zoom:hover { background: #475569; }
    .btn-pdf { background: #dc2626; color: #ffffff; }
    .btn-pdf:hover { background: #b91c1c; }
    .btn-print { background: #2563eb; color: #ffffff; }
    .btn-print:hover { background: #1d4ed8; }
    .btn-merge { background: #7c3aed; color: #ffffff; }
    .btn-merge:hover { background: #6d28d9; }
    .btn-back { background: #059669; color: #ffffff; }
    #cad-viewport {
      position: fixed;
      top: 52px;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: auto;
      cursor: grab;
      background: #334155;
      scroll-behavior: auto;
    }
    #cad-viewport::-webkit-scrollbar { width: 14px; height: 14px; }
    #cad-viewport::-webkit-scrollbar-track { background: #1e293b; }
    #cad-viewport::-webkit-scrollbar-thumb { background: #0d9488; border-radius: 7px; border: 2px solid #1e293b; }
    #cad-viewport::-webkit-scrollbar-thumb:hover { background: #14b8a6; }
    #cad-viewport.dragging { cursor: grabbing; }
    #cad-stage {
      min-width: 100%;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }
    .sheet-card {
      width: 1260px;
      background: #ffffff;
      border-radius: 6px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.38);
      overflow: hidden;
    }
    .sheet-card.hidden-sheet { display: none; }
    .sheet-card-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 7px 12px;
      background: #f8fafc;
      border-bottom: 1px solid #cbd5e1;
      font-size: 12px;
    }
    .card-check-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: 700;
      color: #0f172a;
    }
    .card-check-wrap input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: #2563eb;
      cursor: pointer;
    }
    .card-code {
      background: #0f172a;
      color: #ffffff;
      font-size: 10.5px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 5px;
    }
    .card-name { color: #334155; font-weight: 700; }
    .card-bar-actions { display: flex; align-items: center; gap: 6px; }
    .btn-mini {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 4px 9px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .btn-mini-print { background: #eff6ff; color: #1d4ed8; border-color: #93c5fd; }
    .btn-mini-print:hover { background: #dbeafe; }
    .btn-mini-dl { background: #fef2f2; color: #b91c1c; border-color: #fca5a5; }
    .btn-mini-dl:hover { background: #fee2e2; }
    .cad-sheet-svg { width: 100%; height: auto; display: block; pointer-events: none; }
    .hint-pill {
      position: fixed;
      left: 14px;
      bottom: 12px;
      z-index: 55;
      background: rgba(15, 23, 42, 0.92);
      color: #f8fafc;
      padding: 6px 12px;
      border-radius: 9px;
      font-size: 11.5px;
      font-weight: 600;
      border: 1px solid #475569;
      pointer-events: none;
    }
    #print-merge-dialog {
      margin: auto;
      padding: 0;
      border: 1px solid #cbd5e1;
      border-radius: 14px;
      width: min(720px, 95vw);
      max-height: 90vh;
      box-shadow: 0 25px 60px rgba(15, 23, 42, 0.45);
      background: #ffffff;
      color: #0f172a;
      overflow: hidden;
    }
    #print-merge-dialog[open] { display: flex; flex-direction: column; }
    #print-merge-dialog::backdrop { background: rgba(15, 23, 42, 0.62); backdrop-filter: blur(2px); }
    .pm-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: #0f172a;
      color: #ffffff;
    }
    .pm-head h2 { margin: 0; font-size: 14.5px; font-weight: 800; }
    .pm-head p { margin: 2px 0 0; font-size: 11px; color: #cbd5e1; }
    .pm-close {
      width: 30px; height: 30px; border: none; border-radius: 8px;
      background: #334155; color: #ffffff; font-size: 14px; font-weight: 800; cursor: pointer;
    }
    .pm-close:hover { background: #475569; }
    .pm-body { padding: 12px 16px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
    .pm-presets { display: flex; flex-wrap: wrap; gap: 6px; }
    .pm-preset-btn {
      border: 1px solid #cbd5e1; background: #f8fafc; color: #0f172a;
      border-radius: 7px; padding: 5px 9px; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .pm-preset-btn:hover { background: #e2e8f0; }
    .pm-list { border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden; }
    .pm-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      padding: 7px 10px; border-bottom: 1px solid #f1f5f9; background: #ffffff;
    }
    .pm-row:last-child { border-bottom: none; }
    .pm-row.is-selected { background: #f0f9ff; }
    .pm-row-label { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 0; cursor: pointer; }
    .pm-chk { width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; flex-shrink: 0; }
    .pm-badge {
      background: #0f172a; color: #ffffff; font-size: 10px; font-weight: 800;
      padding: 2px 6px; border-radius: 5px; flex-shrink: 0;
    }
    .pm-title { font-size: 12px; font-weight: 700; color: #1e293b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pm-row-btns { display: flex; align-items: center; gap: 5px; flex-shrink: 0; }
    .pm-btn-one, .pm-btn-dl {
      border: 1px solid #cbd5e1; border-radius: 6px; padding: 3px 8px;
      font-size: 10.5px; font-weight: 700; cursor: pointer; text-decoration: none;
    }
    .pm-btn-one { background: #eff6ff; color: #1d4ed8; border-color: #93c5fd; }
    .pm-btn-one:hover { background: #dbeafe; }
    .pm-btn-dl { background: #fef2f2; color: #b91c1c; border-color: #fca5a5; }
    .pm-btn-dl:hover { background: #fee2e2; }
    .pm-filename-box {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
      background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 8px 10px;
    }
    .pm-filename-box label { font-size: 11.5px; font-weight: 800; color: #334155; }
    .pm-filename-box input {
      flex: 1; min-width: 220px; border: 1px solid #cbd5e1; border-radius: 7px;
      padding: 5px 9px; font-size: 12px; font-weight: 600; color: #0f172a;
      user-select: text; -webkit-user-select: text;
    }
    .pm-tip {
      font-size: 11px; color: #475569; background: #fffbeb; border: 1px solid #fde68a;
      border-radius: 8px; padding: 7px 10px; line-height: 1.45;
    }
    .pm-foot {
      display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px;
      padding: 10px 16px; background: #f8fafc; border-top: 1px solid #e2e8f0;
    }
    .pm-foot-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .pm-btn-primary {
      border: none; border-radius: 9px; padding: 8px 14px; font-size: 12px;
      font-weight: 800; cursor: pointer; background: #2563eb; color: #ffffff;
    }
    .pm-btn-primary:hover { background: #1d4ed8; }
    .pm-btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
    .pm-btn-direct {
      border-radius: 9px; padding: 8px 12px; font-size: 11.5px; font-weight: 800;
      text-decoration: none; background: #dc2626; color: #ffffff;
      display: inline-flex; align-items: center; gap: 4px;
    }
    .pm-btn-direct.hidden { display: none; }
    @page {
      size: 297mm 210mm;
      margin: 0mm;
    }
    @media print {
      html, body {
        width: 297mm;
        height: auto;
        overflow: visible;
        background: #ffffff;
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      .toolbar, .hint-pill, .sheet-card-bar, #print-merge-dialog { display: none !important; }
      #cad-viewport { position: static; overflow: visible; background: #ffffff; }
      #cad-stage {
        position: static !important; left: 0 !important; top: 0 !important;
        padding: 0 !important; gap: 0 !important; display: block; width: 297mm;
      }
      .sheet-card {
        width: 297mm !important;
        height: 209.6mm !important;
        overflow: hidden !important;
        box-shadow: none;
        border-radius: 0;
        page-break-after: always;
        break-after: page;
      }
      .sheet-card.hidden-sheet { display: none !important; }
      .sheet-card.print-include { display: block !important; }
      .sheet-card.print-exclude { display: none !important; }
      .sheet-card.print-last { page-break-after: auto !important; break-after: auto !important; }
      .cad-sheet-svg { width: 297mm !important; height: auto !important; }
    }
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="tabs">
      <span style="background:#e11d48;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:800;">📐 TẦNG 2 A4 · __NOW_STR__</span>
      <button type="button" class="tab-btn active" data-sheet="0">1️⃣ KT-T2-01: Kiến trúc · WC · Cửa</button>
      <button type="button" class="tab-btn" data-sheet="1">2️⃣ CN-T2-02: Cấp thoát nước · Téc 1500L</button>
      <button type="button" class="tab-btn" data-sheet="2">3️⃣ ĐN-T2-03: Điện · Ổ cắm · Chống sét</button>
      <button type="button" class="tab-btn" data-sheet="3">4️⃣ KC-T2-04: Mặt cắt · Mái tôn · Trần giả</button>
      <button type="button" class="tab-btn" data-sheet="all">📚 Xem cả 4 tờ A4</button>
    </div>
    <div class="actions">
      <button type="button" class="btn btn-zoom" id="btn-zoom-out">➖</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-reset" title="Đặt lại vừa khung màn hình">100%</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-in">➕</button>
      <a class="btn btn-pdf only-owner-download" id="btn-dl-current" href="__SINGLE_0__" download="__SINGLE_0__">⬇️ Tải PDF A4 Tờ 1</a>
      <button type="button" class="btn btn-print only-owner-print" id="btn-print-quick">🖨️ In tờ này</button>
      <button type="button" class="btn btn-merge only-owner-print" id="btn-open-print-modal">🗂️ Chọn tờ &amp; Gộp PDF (<span id="tb-sel-count">4/4</span>)</button>
      <a class="btn btn-back" href="Nha_2_Tang_3D_Chia_Se.html">🏠 Mở File 3D Tổng hợp</a>
    </div>
  </header>

  <div id="cad-viewport">
    <div id="cad-stage">
__SHEET_CARDS_T2__
    </div>
  </div>

  <div class="hint-pill">
    🖱️ Lăn <strong>Bánh xe chuột</strong> hoặc kéo <strong>Thanh cuộn phải/dưới</strong> để cuộn xem · 🔍 Giữ <strong>Ctrl + Bánh xe</strong> (hoặc bấm ➕ / ➖) để Zoom Vector 800% · 🗂️ Bấm <strong>Chọn tờ &amp; Gộp PDF</strong> để tích chọn từng tờ in chung 1 file · 💾 Tự lưu vị trí khi nhấn F5
  </div>

  <dialog id="print-merge-dialog" class="only-owner-print" aria-labelledby="pm-dialog-title">
    <div class="pm-head">
      <div>
        <h2 id="pm-dialog-title">🖨️ Chọn Tờ In &amp; Xuất Gộp 1 File PDF Tầng 2 (A4 Ngang)</h2>
        <p>Tích chọn các tờ Tầng 2 cần gộp chung 1 file PDF, hoặc bấm "In lẻ" ở từng dòng.</p>
      </div>
      <button type="button" class="pm-close" id="pm-close-btn" aria-label="Đóng hộp thoại">✕</button>
    </div>
    <div class="pm-body">
      <div class="pm-presets">
        <button type="button" class="pm-preset-btn" data-preset="all">✅ Tất cả T2 (4 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="xay">🧱 Kiến trúc &amp; Mái (2 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="mep">🚰⚡ Nước &amp; Điện T2 (2 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="current">📄 Chỉ tờ đang xem</button>
        <button type="button" class="pm-preset-btn" data-preset="none">⬜ Bỏ chọn hết</button>
      </div>
      <div class="pm-list" id="pm-list">
__DIALOG_ROWS_T2__
      </div>
      <div class="pm-filename-box">
        <label for="pm-file-name">📝 Tên File PDF gộp:</label>
        <input type="text" id="pm-file-name" value="Ban_Ve_Thi_Cong_2D_Tang_2_4_To_A4" />
      </div>
      <div class="pm-tip">
        💡 Chọn Máy in đích là <strong>Save as PDF / Lưu dưới dạng PDF</strong>, khổ giấy <strong>A4</strong>, hướng <strong>Ngang (Landscape)</strong>, lề <strong>Không có (None)</strong> để gộp gọn các tờ đã chọn thành 1 file PDF duy nhất.
      </div>
    </div>
    <div class="pm-foot">
      <span id="pm-summary" style="font-size:12px;font-weight:800;color:#0f172a;">Đã chọn 4 / 4 tờ</span>
      <div class="pm-foot-actions">
        <a id="pm-direct-pdf" class="pm-btn-direct only-owner-download" href="Ban_Ve_Thi_Cong_2D_Tang_2.pdf" download="Ban_Ve_Thi_Cong_2D_Tang_2.pdf">⬇️ Tải PDF Tầng 2 (4 tờ)</a>
        <button type="button" class="pm-btn-primary" id="pm-print-selected">🖨️ In / Lưu Gộp 1 File PDF (4 tờ)</button>
      </div>
    </div>
  </dialog>

  <script>
    (function () {
      var viewport = document.getElementById('cad-viewport');
      var stage = document.getElementById('cad-stage');
      var btnReset = document.getElementById('btn-zoom-reset');
      var btnIn = document.getElementById('btn-zoom-in');
      var btnOut = document.getElementById('btn-zoom-out');
      var btnDl = document.getElementById('btn-dl-current');
      var btnPrintQuick = document.getElementById('btn-print-quick');
      var btnOpenModal = document.getElementById('btn-open-print-modal');
      var tbSelCount = document.getElementById('tb-sel-count');
      var dialog = document.getElementById('print-merge-dialog');
      var pmCloseBtn = document.getElementById('pm-close-btn');
      var pmFileName = document.getElementById('pm-file-name');
      var pmSummary = document.getElementById('pm-summary');
      var pmPrintBtn = document.getElementById('pm-print-selected');
      var pmDirectPdf = document.getElementById('pm-direct-pdf');
      var cards = document.querySelectorAll('.sheet-card');
      var tabBtns = document.querySelectorAll('.tab-btn');
      var cardChks = document.querySelectorAll('.card-select-chk');
      var pmChks = document.querySelectorAll('.pm-chk');
      var currentMode = '0';

      var singleFiles = [
        __SINGLE_FILES_T2_JS__
      ];
      var sheetMeta = [
        __SHEET_META_T2_JS__
      ];
      var selectedSheets = sheetMeta.map(function () { return true; });
      var filenameDirty = false;
      var originalDocTitle = document.title;
      var printStatePrepared = false;

      var BASE_W = 1260;
      var BASE_H = Math.round(BASE_W * (210 / 297));
      var scale = 1.0;
      var hasCustomView = false;
      var isRestoring = true;
      var saveTimer = null;
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_t2_v1';
      var STATE_PREFIX = '__NHA2TANG_STATE__:';
      if ('scrollRestoration' in history) {
        try { history.scrollRestoration = 'manual'; } catch (eSR) {}
      }

      function readViewState() {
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
          if (window.name && window.name.indexOf(STATE_PREFIX) === 0) {
            var bagSelf = JSON.parse(window.name.slice(STATE_PREFIX.length));
            if (bagSelf && bagSelf[VIEW_STORAGE_KEY]) return bagSelf[VIEW_STORAGE_KEY];
          }
        } catch (e3) {}
        try {
          var topWin = window.top || window;
          if (topWin !== window && topWin.name && topWin.name.indexOf(STATE_PREFIX) === 0) {
            var bagTop = JSON.parse(topWin.name.slice(STATE_PREFIX.length));
            if (bagTop && bagTop[VIEW_STORAGE_KEY]) return bagTop[VIEW_STORAGE_KEY];
          }
        } catch (e4) {}
        return null;
      }

      function writeNameBag(winObj, dataObj) {
        if (!winObj) return;
        var bag = {};
        if (winObj.name && winObj.name.indexOf(STATE_PREFIX) === 0) {
          try { bag = JSON.parse(winObj.name.slice(STATE_PREFIX.length)) || {}; } catch (eb) { bag = {}; }
        }
        bag[VIEW_STORAGE_KEY] = dataObj;
        winObj.name = STATE_PREFIX + JSON.stringify(bag);
      }

      function writeViewState(dataObj) {
        if (!dataObj) return;
        var json = '';
        try { json = JSON.stringify(dataObj); } catch (ej) { return; }
        try { window.localStorage.setItem(VIEW_STORAGE_KEY, json); } catch (e) {}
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
        try { writeNameBag(window, dataObj); } catch (e3) {}
        try {
          var topWin = window.top || window;
          if (topWin !== window) writeNameBag(topWin, dataObj);
        } catch (e4) {}
      }

      function saveStateNow() {
        if (isRestoring) return;
        if (saveTimer) {
          clearTimeout(saveTimer);
          saveTimer = null;
        }
        writeViewState({
          v: 1,
          mode: currentMode,
          scale: scale,
          scrollLeft: Math.round(viewport.scrollLeft),
          scrollTop: Math.round(viewport.scrollTop),
          hasCustomView: hasCustomView,
          selectedSheets: selectedSheets.slice()
        });
      }

      function scheduleSave(delayMs) {
        if (isRestoring) return;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(saveStateNow, typeof delayMs === 'number' ? delayMs : 60);
      }

      function updateDlButtonForMode(key) {
        if (key === 'all') {
          btnDl.href = 'Ban_Ve_Thi_Cong_2D_Tang_2.pdf';
          btnDl.setAttribute('download', 'Ban_Ve_Thi_Cong_2D_Tang_2.pdf');
          btnDl.textContent = '⬇️ Tải PDF A4 Cả 4 Tờ';
        } else {
          var idx = Number(key);
          btnDl.href = singleFiles[idx];
          btnDl.setAttribute('download', singleFiles[idx]);
          btnDl.textContent = '⬇️ Tải PDF A4 Tờ ' + (idx + 1);
        }
      }

      function applyActiveTab(key) {
        currentMode = key;
        tabBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-sheet') === key); });
        cards.forEach(function (c) {
          var show = (key === 'all') || (c.getAttribute('data-idx') === key);
          c.classList.toggle('hidden-sheet', !show);
        });
        updateDlButtonForMode(key);
      }

      var isDragging = false;
      var startX = 0;
      var startY = 0;
      var startScrollL = 0;
      var startScrollT = 0;

      function getSelectedIndices() {
        var res = [];
        for (var i = 0; i < selectedSheets.length; i++) {
          if (selectedSheets[i]) res.push(i);
        }
        return res;
      }

      function buildSuggestedName(indices) {
        if (indices.length === 0) return 'Chua_chon_ban_ve_T2';
        if (indices.length === sheetMeta.length) return 'Ban_Ve_Thi_Cong_2D_Tang_2_4_To_A4';
        if (indices.length === 1) return singleFiles[indices[0]].replace(/\.pdf$/i, '');
        var codes = indices.map(function (idx) { return sheetMeta[idx].code; });
        return 'Ban_Ve_T2_Gop_' + indices.length + '_To_' + codes.join('_') + '_A4';
      }

      function syncSelectionUI() {
        var indices = getSelectedIndices();
        var count = indices.length;
        for (var i = 0; i < sheetMeta.length; i++) {
          var checked = !!selectedSheets[i];
          if (cardChks[i]) cardChks[i].checked = checked;
          if (pmChks[i]) {
            pmChks[i].checked = checked;
            var row = pmChks[i].closest('.pm-row');
            if (row) row.classList.toggle('is-selected', checked);
          }
        }
        if (tbSelCount) tbSelCount.textContent = count + '/' + sheetMeta.length;
        if (pmSummary) pmSummary.textContent = 'Đã chọn ' + count + ' / ' + sheetMeta.length + ' tờ';
        if (pmPrintBtn) {
          pmPrintBtn.disabled = (count === 0);
          pmPrintBtn.textContent = count === 0
            ? '⚠️ Hãy chọn ít nhất 1 tờ'
            : (count === 1
                ? '🖨️ In / Lưu PDF (1 tờ đã chọn)'
                : '🖨️ In / Lưu Gộp 1 File PDF (' + count + ' tờ)');
        }
        if (!filenameDirty && pmFileName) pmFileName.value = buildSuggestedName(indices);
        if (pmDirectPdf) {
          var directHref = '';
          var directLabel = '⬇️ Tải PDF gộp sẵn';
          if (count === 1) {
            directHref = singleFiles[indices[0]];
            directLabel = '⬇️ Tải PDF ' + sheetMeta[indices[0]].code;
          } else if (count === sheetMeta.length) {
            directHref = 'Ban_Ve_Thi_Cong_2D_Tang_2.pdf';
            directLabel = '⬇️ Tải PDF Tầng 2 (4 tờ)';
          }
          if (directHref) {
            pmDirectPdf.href = directHref;
            pmDirectPdf.setAttribute('download', directHref);
            pmDirectPdf.textContent = directLabel;
            pmDirectPdf.classList.remove('hidden');
          } else {
            pmDirectPdf.classList.add('hidden');
          }
        }
        btnPrintQuick.textContent = (currentMode === 'all') ? ('🖨️ In gộp (' + count + ' tờ)') : '🖨️ In tờ này';
      }

      function applyPrintClasses(indices) {
        var setMap = {};
        for (var k = 0; k < indices.length; k++) setMap[indices[k]] = true;
        var lastIdx = indices.length ? indices[indices.length - 1] : -1;
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          var idx = Number(c.getAttribute('data-idx'));
          c.classList.remove('print-include', 'print-exclude', 'print-last');
          if (setMap[idx]) {
            c.classList.add('print-include');
            if (idx === lastIdx) c.classList.add('print-last');
          } else {
            c.classList.add('print-exclude');
          }
        }
      }

      function clearPrintClasses() {
        for (var i = 0; i < cards.length; i++) {
          cards[i].classList.remove('print-include', 'print-exclude', 'print-last');
        }
        document.title = originalDocTitle;
        printStatePrepared = false;
      }

      function triggerPrintForIndices(indices, customTitle) {
        if (!indices || !indices.length) {
          alert('Vui lòng tích chọn ít nhất 1 tờ bản vẽ để in hoặc lưu PDF.');
          return;
        }
        if (dialog && dialog.open) dialog.close();
        applyPrintClasses(indices);
        document.title = (customTitle && customTitle.trim()) ? customTitle.trim() : buildSuggestedName(indices);
        printStatePrepared = true;
        requestAnimationFrame(function () {
          setTimeout(function () { window.print(); }, 50);
        });
      }

      window.addEventListener('beforeprint', function () {
        if (printStatePrepared) return;
        if (currentMode === 'all') {
          var sel = getSelectedIndices();
          var indices = sel.length ? sel : sheetMeta.map(function (_, idx) { return idx; });
          applyPrintClasses(indices);
          document.title = buildSuggestedName(indices);
        } else {
          var curIdx = Number(currentMode);
          applyPrintClasses([curIdx]);
          document.title = buildSuggestedName([curIdx]);
        }
        printStatePrepared = true;
      });
      window.addEventListener('afterprint', clearPrintClasses);

      function applyVectorLayout() {
        var targetPxW = Math.round(BASE_W * scale);
        for (var i = 0; i < cards.length; i++) {
          cards[i].style.width = targetPxW + 'px';
        }
        var padBuf = (viewport.clientWidth < 768) ? 16 : 40;
        stage.style.alignItems = (targetPxW + padBuf > viewport.clientWidth) ? 'flex-start' : 'center';
        btnReset.textContent = Math.round(scale * 100) + '%';
      }

      function fitToScreen() {
        var vw = viewport.clientWidth || window.innerWidth;
        var vh = viewport.clientHeight || (window.innerHeight - 52);
        var marginX = vw < 768 ? 14 : 56;
        var marginY = vw < 768 ? 16 : 48;
        if (currentMode === 'all') {
          scale = Math.min(1.25, Math.max(0.22, (vw - marginX) / BASE_W));
        } else {
          scale = Math.min((vw - marginX) / BASE_W, (vh - marginY) / BASE_H);
          scale = Math.max(0.22, Math.min(1.5, scale));
        }
        applyVectorLayout();
        viewport.scrollLeft = 0;
        viewport.scrollTop = 0;
      }

      function zoomAtPoint(factor, clientX, clientY) {
        var rect = viewport.getBoundingClientRect();
        var mx = clientX - rect.left;
        var my = clientY - rect.top;
        var docX = viewport.scrollLeft + mx;
        var docY = viewport.scrollTop + my;
        var nextScale = Math.max(0.22, Math.min(8.0, scale * factor));
        var ratio = nextScale / scale;
        scale = nextScale;
        hasCustomView = true;
        applyVectorLayout();
        viewport.scrollLeft = Math.max(0, docX * ratio - mx);
        viewport.scrollTop = Math.max(0, docY * ratio - my);
        scheduleSave(60);
      }

      window.__house3d2DZoom = {
        getScale: function () { return scale; },
        setScaleAt: function (nextS, scrollX, scrollY) {
          scale = Math.max(0.22, Math.min(8.0, nextS));
          hasCustomView = true;
          applyVectorLayout();
          viewport.scrollLeft = Math.max(0, scrollX);
          viewport.scrollTop = Math.max(0, scrollY);
        },
        commit: function () { scheduleSave(80); }
      };

      window.addEventListener('wheel', function (e) {
        if (dialog && dialog.open) return;
        if (e.ctrlKey) {
          e.preventDefault();
          var factor = e.deltaY < 0 ? 1.16 : (1 / 1.16);
          zoomAtPoint(factor, e.clientX, e.clientY);
        } else if (currentMode !== 'all' && viewport.contains(e.target) && scale <= 1.05 && viewport.scrollHeight <= viewport.clientHeight + 8) {
          e.preventDefault();
          var factorSingle = e.deltaY < 0 ? 1.14 : (1 / 1.14);
          zoomAtPoint(factorSingle, e.clientX, e.clientY);
        }
      }, { passive: false });

      viewport.addEventListener('mousedown', function (e) {
        if (e.target && e.target.closest && e.target.closest('.sheet-card-bar, a, button, input, label')) {
          return;
        }
        if (e.button === 0 || e.button === 1) {
          isDragging = true;
          viewport.classList.add('dragging');
          startX = e.clientX;
          startY = e.clientY;
          startScrollL = viewport.scrollLeft;
          startScrollT = viewport.scrollTop;
        }
      });
      window.addEventListener('mousemove', function (e) {
        if (!isDragging) return;
        viewport.scrollLeft = startScrollL - (e.clientX - startX);
        viewport.scrollTop = startScrollT - (e.clientY - startY);
      });
      window.addEventListener('mouseup', function () {
        isDragging = false;
        viewport.classList.remove('dragging');
      });

      viewport.addEventListener('scroll', function () {
        if (isRestoring) return;
        hasCustomView = true;
        scheduleSave(60);
      }, { passive: true });

      btnIn.addEventListener('click', function () {
        zoomAtPoint(1.25, window.innerWidth * 0.5, window.innerHeight * 0.5);
      });
      btnOut.addEventListener('click', function () {
        zoomAtPoint(1 / 1.25, window.innerWidth * 0.5, window.innerHeight * 0.5);
      });
      btnReset.addEventListener('click', function () {
        hasCustomView = false;
        fitToScreen();
        saveStateNow();
      });

      tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var key = btn.getAttribute('data-sheet');
          applyActiveTab(key);
          hasCustomView = false;
          syncSelectionUI();
          fitToScreen();
          saveStateNow();
        });
      });

      cardChks.forEach(function (chk) {
        chk.addEventListener('change', function () {
          var idx = Number(chk.getAttribute('data-idx'));
          selectedSheets[idx] = chk.checked;
          filenameDirty = false;
          syncSelectionUI();
          scheduleSave(100);
        });
      });

      pmChks.forEach(function (chk) {
        chk.addEventListener('change', function () {
          var idx = Number(chk.getAttribute('data-idx'));
          selectedSheets[idx] = chk.checked;
          filenameDirty = false;
          syncSelectionUI();
          scheduleSave(100);
        });
      });

      document.querySelectorAll('[data-print-one]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var idx = Number(btn.getAttribute('data-print-one'));
          triggerPrintForIndices([idx], buildSuggestedName([idx]));
        });
      });

      document.querySelectorAll('.pm-preset-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var preset = btn.getAttribute('data-preset');
          for (var i = 0; i < sheetMeta.length; i++) {
            if (preset === 'all') selectedSheets[i] = true;
            else if (preset === 'none') selectedSheets[i] = false;
            else if (preset === 'current') selectedSheets[i] = (currentMode === 'all') ? true : (i === Number(currentMode));
            else selectedSheets[i] = (sheetMeta[i].tags === preset);
          }
          filenameDirty = false;
          syncSelectionUI();
          scheduleSave(100);
        });
      });

      if (pmFileName) pmFileName.addEventListener('input', function () { filenameDirty = true; });
      btnPrintQuick.addEventListener('click', function () {
        if (currentMode === 'all') {
          var indices = getSelectedIndices();
          triggerPrintForIndices(indices, buildSuggestedName(indices));
        } else {
          var idx = Number(currentMode);
          triggerPrintForIndices([idx], buildSuggestedName([idx]));
        }
      });
      btnOpenModal.addEventListener('click', function () {
        syncSelectionUI();
        if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
      });
      if (pmCloseBtn) pmCloseBtn.addEventListener('click', function () { dialog.close(); });
      if (dialog) dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      if (pmPrintBtn) {
        pmPrintBtn.addEventListener('click', function () {
          var indices = getSelectedIndices();
          triggerPrintForIndices(indices, pmFileName ? pmFileName.value : '');
        });
      }

      window.addEventListener('keydown', function (e) {
        if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'))) {
          if (!isRestoring) saveStateNow();
        }
      }, true);
      window.addEventListener('beforeunload', function () { if (!isRestoring) saveStateNow(); });
      window.addEventListener('pagehide', function () { if (!isRestoring) saveStateNow(); });
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'hidden' && !isRestoring) saveStateNow();
      });

      window.addEventListener('resize', function () {
        if (isRestoring) return;
        if (!hasCustomView) {
          fitToScreen();
        } else {
          applyVectorLayout();
        }
      });

      var saved = readViewState();
      if (saved && typeof saved === 'object') {
        if (Array.isArray(saved.selectedSheets) && saved.selectedSheets.length === sheetMeta.length) {
          selectedSheets = saved.selectedSheets.map(Boolean);
        }
        if (typeof saved.mode === 'string' && document.querySelector('.tab-btn[data-sheet="' + saved.mode + '"]')) {
          applyActiveTab(saved.mode);
        }
        syncSelectionUI();
        var targetSL = Math.max(0, Number(saved.scrollLeft) || 0);
        var targetST = Math.max(0, Number(saved.scrollTop) || 0);
        if (typeof saved.scale === 'number' && isFinite(saved.scale) && saved.scale >= 0.20 && saved.scale <= 8.0) {
          hasCustomView = !!saved.hasCustomView || targetSL > 0 || targetST > 0;
          if (hasCustomView) {
            scale = saved.scale;
            applyVectorLayout();
          } else {
            fitToScreen();
          }
        } else {
          fitToScreen();
        }
        viewport.scrollLeft = targetSL;
        viewport.scrollTop = targetST;
        var userInteracted = false;
        function markUserInteracted() {
          userInteracted = true;
          isRestoring = false;
          window.removeEventListener('wheel', markUserInteracted, true);
          window.removeEventListener('mousedown', markUserInteracted, true);
          window.removeEventListener('touchstart', markUserInteracted, true);
          window.removeEventListener('keydown', markUserInteracted, true);
        }
        window.addEventListener('wheel', markUserInteracted, true);
        window.addEventListener('mousedown', markUserInteracted, true);
        window.addEventListener('touchstart', markUserInteracted, true);
        window.addEventListener('keydown', markUserInteracted, true);
        function finishRestoreScroll() {
          if (!userInteracted) {
            viewport.scrollLeft = targetSL;
            viewport.scrollTop = targetST;
          }
          isRestoring = false;
        }
        requestAnimationFrame(function () {
          requestAnimationFrame(finishRestoreScroll);
        });
        if (document.readyState !== 'complete') {
          window.addEventListener('load', function () {
            if (!userInteracted) {
              viewport.scrollLeft = targetSL;
              viewport.scrollTop = targetST;
            }
            isRestoring = false;
          });
        }
      } else {
        syncSelectionUI();
        fitToScreen();
        isRestoring = false;
      }
      if (window.location.search.indexOf('print=1') !== -1 && dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    })();
  </script>
</body>
</html>"""
    html = (
        html
        .replace("__NOW_STR__", g1.NOW_STR)
        .replace("__SINGLE_0__", single_names[0])
        .replace("__SHEET_CARDS_T2__", sheet_cards_t2)
        .replace("__DIALOG_ROWS_T2__", dialog_rows_t2)
        .replace("__SINGLE_FILES_T2_JS__", single_files_t2_js)
        .replace("__SHEET_META_T2_JS__", sheet_meta_t2_js)
    )
    from viewer_2d_mobile_helper import inject_mobile_toolbar_controls
    html = inject_mobile_toolbar_controls(html)
    with open(HTML_OUT, "w", encoding="utf-8") as hf:
        hf.write(html)
    print(f"Đã xuất HTML Vector T2: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
