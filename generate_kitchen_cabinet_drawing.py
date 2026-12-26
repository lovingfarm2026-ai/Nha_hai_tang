#!/usr/bin/env python3
"""
Xuất Bản vẽ 2D Chi tiết Kích thước Tủ kệ & Khu Bếp (Kiểm tra Công thái học chiều cao):
  - Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf  (Khổ chuẩn ISO A4 Ngang 297 × 210 mm, tỷ lệ in 1:1)
  - Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.html (Trình xem Vector SVG tương tác, zoom 50%–600%, Pan, In)

Đồng bộ 100% với mã nguồn 3D:
  - js/core/constants.js
  - js/modules/furniture.js
  - js/modules/electrical.js
  - js/modules/architecture.js
  - js/modules/mechanical.js
"""
import math
import os
import re
import cairo
import generate_2d_drawings as g1

ROOT = os.path.dirname(os.path.abspath(__file__))
MM = g1.MM
PAGE_W = g1.PAGE_W
PAGE_H = g1.PAGE_H

PDF_OUT = os.path.join(ROOT, "Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf")
HTML_OUT = os.path.join(ROOT, "Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.html")


def draw_frame_title(ctx, x_mm, y_mm, w_mm, text, color="#0f766e"):
    g1.draw_rect_box(ctx, x_mm * MM, y_mm * MM, w_mm * MM, 4.6 * MM, fill="#f1f5f9", stroke="#cbd5e1", lw=0.55)
    g1.draw_text(ctx, text, (x_mm + 1.4) * MM, (y_mm + 3.4) * MM, size_pt=5.4, bold=True, color=color, max_w_pt=(w_mm - 2.8) * MM)


def draw_cabinet_handle_v(ctx, x_pt, y_pt, h_pt=4.0):
    g1.draw_line(ctx, x_pt, y_pt - h_pt * 0.5, x_pt, y_pt + h_pt * 0.5, color="#334155", lw=1.1)


def draw_cabinet_handle_h(ctx, x_pt, y_pt, w_pt=4.5):
    g1.draw_line(ctx, x_pt - w_pt * 0.5, y_pt, x_pt + w_pt * 0.5, y_pt, color="#334155", lw=1.1)


def draw_kitchen_sheet(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "KT-BEP-01",
        "CHI TIẾT KÍCH THƯỚC TỦ KỆ & KHU BẾP — KIỂM TRA CÔNG THÁI HỌC CHIỀU CAO",
        "Đồng bộ 100% 3D · 2 Mặt đứng triển khai Tủ bếp chữ L T1 · Mặt cắt công thái học · Mặt bằng · Kệ gỗ T1 · Bếp mini & Tủ áo T2",
        1,
        1,
    )

    # =========================================================================
    # HÀNG 1 (y = 20.5 -> 114.5 mm): CÙNG TỶ LỆ 1:40 (25.0 mm/m), CỐT SÀN y_floor = 103.5 mm
    # =========================================================================
    s1 = 25.0 * MM
    y_floor1 = 103.5 * MM

    def p1_y(ym):
        return y_floor1 - ym * s1

    # Đường gióng cao độ ngang xuyên suốt 3 khung A-B-C tại các mốc chính
    elev_refs = [
        (0.00, "±0.000", "#0f172a"),
        (0.81, "+0.810", "#0f766e"),
        (1.46, "+1.460", "#0284c7"),
        (2.20, "+2.200", "#4f46e5"),
        (3.00, "+3.000", "#64748b"),
    ]
    for ym, lbl, col in elev_refs:
        yy = p1_y(ym)
        g1.draw_line(ctx, 18.0 * MM, yy, 289.5 * MM, yy, color="#cbd5e1" if ym > 0 else "#475569", lw=0.45 if ym > 0 else 0.85, dash=[4, 2.5] if ym > 0 else None)

    # -------------------------------------------------------------------------
    # KHUNG A (x = 7.5 .. 126.5 mm): MẶT ĐỨNG NHÁNH CHÍNH MẶT NGÕ 8M (Nhìn từ trong bếp ra Trục A)
    # Trái -> Phải theo góc nhìn từ trong bếp ra +Z: x_world = 4.00 -> 0.15
    # Để thuận tiện đọc: u = 4.00 - x_world (u=0 tại mép phải cửa ngách x=4.00; u=3.85 tại mép tường Trục 1 x=0.15)
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 7.5, 20.5, 118.5, "A. MẶT ĐỨNG NHÁNH CHÍNH MẶT NGÕ 8M (2.990×2.200 · NHÌN TỪ TRONG BẾP RA TRỤC A) · TL 1:40", "#0f766e")

    ax_origin = 20.5 * MM  # u = 0 tại x_world = 4.00 (mép phải cửa ngách)

    def ap(um, ym):
        return (ax_origin + um * s1, p1_y(ym))

    # Trần thả +3.000
    g1.draw_rect_box(ctx, *ap(-0.15, 3.06), 4.10 * s1, 0.06 * s1, fill="#e2e8f0", stroke="#64748b", lw=0.6)
    g1.draw_text(ctx, "Trần thả +3.000 (Khoảng thoáng trên tủ: 800 mm)", *ap(1.90, 3.09), size_pt=4.4, bold=True, color="#475569", align="center")

    # Cửa ngách bếp 800 × 2.200 (x=4.00..3.20 -> u=0.00..0.80)
    g1.draw_rect_box(ctx, *ap(0.00, 2.20), 0.80 * s1, 2.20 * s1, fill="#e0f2fe", stroke="#0284c7", lw=0.9)
    g1.draw_rect_box(ctx, *ap(0.04, 2.16), 0.72 * s1, 2.12 * s1, fill="#f8fafc", stroke="#0369a1", lw=0.65)
    g1.draw_line(ctx, *ap(0.04, 2.16), *ap(0.76, 1.10), "#94a3b8", 0.5, dash=[2, 1.5])
    g1.draw_line(ctx, *ap(0.76, 1.10), *ap(0.04, 0.04), "#94a3b8", 0.5, dash=[2, 1.5])
    g1.draw_text(ctx, "CỬA NGÁCH", *ap(0.40, 1.24), size_pt=4.5, bold=True, color="#0369a1", align="center", max_w_pt=0.70 * s1)
    g1.draw_text(ctx, "800×2.200", *ap(0.40, 1.06), size_pt=4.4, bold=True, color="#0369a1", align="center", max_w_pt=0.70 * s1)

    # Tủ bếp nhánh chính: x=3.14..0.15 -> u = 0.86 .. 3.85 (tổng 2.990 m)
    # 1) Chân đế đen thụt âm 80 mm (y=0.00..0.08)
    g1.draw_rect_box(ctx, *ap(0.86, 0.08), 2.99 * s1, 0.08 * s1, fill="#334155", stroke="#0f172a", lw=0.75)

    # 2) Các khoang tủ dưới (y=0.08..0.77, cao 690):
    # u=0.86..1.20 (340: Gạo) | 1.20..1.88 (680: 2 Ngăn nồi & Bếp) | 1.88..2.24 (360: 3 Ngăn gia vị) | 2.24..3.04 (800: Chậu đôi + RO) | 3.04..3.85 (810: Góc L)
    # Khoang Gạo (340)
    g1.draw_rect_box(ctx, *ap(0.86, 0.77), 0.34 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    draw_cabinet_handle_v(ctx, *ap(0.92, 0.65), 3.6)
    g1.draw_text(ctx, "Gạo", *ap(1.03, 0.48), size_pt=4.5, bold=True, color="#7c2d12", align="center", max_w_pt=0.31 * s1)
    g1.draw_text(ctx, "340", *ap(1.03, 0.31), size_pt=4.3, bold=True, color="#9a3412", align="center")

    # Khoang Bếp từ đôi: 2 ngăn kéo xoong nồi (0.08..0.43 & 0.43..0.77)
    g1.draw_rect_box(ctx, *ap(1.20, 0.77), 0.68 * s1, 0.34 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    g1.draw_rect_box(ctx, *ap(1.20, 0.43), 0.68 * s1, 0.35 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    draw_cabinet_handle_h(ctx, *ap(1.54, 0.63), 5.0)
    draw_cabinet_handle_h(ctx, *ap(1.54, 0.28), 5.0)
    g1.draw_text(ctx, "Ngăn nồi 1", *ap(1.54, 0.52), size_pt=4.4, bold=True, color="#7c2d12", align="center", max_w_pt=0.64 * s1)
    g1.draw_text(ctx, "Ngăn nồi 2", *ap(1.54, 0.17), size_pt=4.4, bold=True, color="#7c2d12", align="center", max_w_pt=0.64 * s1)

    # Khoang Gia vị 3 ngăn kéo (0.55..0.77, 0.32..0.55, 0.08..0.32)
    for y_b, y_t, lbl_s in [(0.55, 0.77, "Dao"), (0.32, 0.55, "Gia vị"), (0.08, 0.32, "Chai")]:
        g1.draw_rect_box(ctx, *ap(1.88, y_t), 0.36 * s1, (y_t - y_b) * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
        draw_cabinet_handle_h(ctx, *ap(2.06, y_t - 0.06), 3.6)
        g1.draw_text(ctx, lbl_s, *ap(2.06, (y_b + y_t) * 0.5 - 0.04), size_pt=4.0, bold=True, color="#7c2d12", align="center", max_w_pt=0.33 * s1)

    # Khoang Chậu đôi & Máy lọc nước RO (2.24..3.04 = 800, 2 cánh)
    g1.draw_rect_box(ctx, *ap(2.24, 0.77), 0.40 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    g1.draw_rect_box(ctx, *ap(2.64, 0.77), 0.40 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    draw_cabinet_handle_v(ctx, *ap(2.59, 0.65), 3.5)
    draw_cabinet_handle_v(ctx, *ap(2.69, 0.65), 3.5)
    # Nét đứt Máy lọc RO 9 lõi + Bình áp 8L bên trong khoang chậu (y=0.10..0.52)
    g1.draw_rect_box(ctx, *ap(2.30, 0.48), 0.16 * s1, 0.36 * s1, fill="#e0f2fe", stroke="#0369a1", lw=0.6, dash=[2, 1.5], alpha=0.65)
    g1.draw_rect_box(ctx, *ap(2.50, 0.44), 0.36 * s1, 0.32 * s1, fill="#e0f2fe", stroke="#0369a1", lw=0.6, dash=[2, 1.5], alpha=0.65)
    g1.draw_text(ctx, "Bình RO 8L + Lọc 9 lõi", *ap(2.64, 0.23), size_pt=4.0, bold=True, color="#0369a1", align="center", max_w_pt=0.76 * s1)

    # Khoang Góc chữ L (3.04..3.85 = 810: lộ cánh 210 + phần giao nhánh Trục 1 600 mm)
    g1.draw_rect_box(ctx, *ap(3.04, 0.77), 0.21 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    g1.draw_rect_box(ctx, *ap(3.25, 0.77), 0.60 * s1, 0.69 * s1, fill="#fde68a", stroke="#b45309", lw=0.75, dash=[2.5, 1.5])
    g1.draw_text(ctx, "Góc", *ap(3.145, 0.42), size_pt=3.9, bold=True, color="#7c2d12", align="center", max_w_pt=0.19 * s1)
    g1.draw_text(ctx, "Giao nhánh", *ap(3.55, 0.47), size_pt=4.2, bold=True, color="#92400e", align="center", max_w_pt=0.56 * s1)
    g1.draw_text(ctx, "Trục 1 (600)", *ap(3.55, 0.32), size_pt=4.0, bold=True, color="#92400e", align="center", max_w_pt=0.56 * s1)

    # 3) Mặt bàn đá Marble trắng kem (y=0.77..0.81) + Gờ chắn nước (0.81..0.86)
    g1.draw_rect_box(ctx, *ap(0.85, 0.81), 3.00 * s1, 0.04 * s1, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    g1.draw_rect_box(ctx, *ap(0.85, 0.86), 3.00 * s1, 0.05 * s1, fill="#e2e8f0", stroke="#64748b", lw=0.5)
    # 2 hố chậu Inox âm sâu 220 mm (y=0.81 xuống 0.59) + Vòi cổ ngỗng (+1.18) + Vòi RO (+1.05) + Bếp từ (+0.827)
    g1.draw_rect_box(ctx, *ap(2.28, 0.81), 0.35 * s1, 0.22 * s1, fill="#cbd5e1", stroke="#0369a1", lw=0.95, alpha=0.85)
    g1.draw_rect_box(ctx, *ap(2.66, 0.81), 0.35 * s1, 0.22 * s1, fill="#cbd5e1", stroke="#0369a1", lw=0.95, alpha=0.85)
    g1.draw_text(ctx, "Sâu 220", *ap(2.64, 0.66), size_pt=3.9, bold=True, color="#0c4a6e", align="center")
    # Vòi rửa nóng lạnh (u=2.64, đỉnh 1.18) + Vòi RO (u=2.99, đỉnh 1.05)
    g1.draw_line(ctx, *ap(2.64, 0.81), *ap(2.64, 1.14), "#334155", 1.25)
    ctx.save()
    ctx.arc(*ap(2.58, 1.14), 0.06 * s1, math.pi, 0)
    g1.set_color(ctx, "#334155")
    ctx.set_line_width(1.1)
    ctx.stroke()
    ctx.restore()
    g1.draw_line(ctx, *ap(2.99, 0.81), *ap(2.99, 1.01), "#0284c7", 0.9)
    # Bếp từ đôi
    g1.draw_rect_box(ctx, *ap(1.18, 0.827), 0.72 * s1, 0.017 * s1, fill="#0f172a", stroke="#0f172a", lw=0.6)
    g1.draw_text(ctx, "Bếp từ", *ap(1.54, 0.88), size_pt=4.0, bold=True, color="#b91c1c", align="center")

    # 4) Kính ốp bếp xanh ngọc (y=0.81..1.46, cao 650) + Cửa sổ lùa 1.000×500 (u=2.14..3.14, y=0.92..1.42)
    g1.draw_rect_box(ctx, *ap(0.86, 1.46), 2.99 * s1, 0.65 * s1, fill="#ccfbf1", stroke="#0d9488", lw=0.75, alpha=0.7)
    g1.draw_rect_box(ctx, *ap(2.14, 1.42), 1.00 * s1, 0.50 * s1, fill="#bae6fd", stroke="#0284c7", lw=1.0)
    g1.draw_line(ctx, *ap(2.64, 1.42), *ap(2.64, 0.92), "#0369a1", 0.95)
    for kb in range(8):
        su = 2.21 + kb * 0.122
        g1.draw_line(ctx, *ap(su, 1.41), *ap(su, 0.93), "#475569", 0.55)
    g1.draw_text(ctx, "CS Lùa 1.000×500 (Bệ +920)", *ap(2.64, 1.28), size_pt=4.0, bold=True, color="#0c4a6e", align="center", max_w_pt=0.94 * s1)

    # Van khóa đỏ (u=2.15, +960) & Ổ cắm / Công tắc (+1.060 / +1.280)
    g1.draw_circle(ctx, *ap(2.15, 0.96), 0.032 * s1, fill="#ef4444", stroke="#7f1d1d", lw=0.65)
    for u_sock, y_sock, scol in [(0.98, 1.06, "#dc2626"), (1.16, 1.06, "#9333ea"), (1.98, 1.06, "#dc2626"), (3.36, 1.06, "#dc2626")]:
        g1.draw_rect_box(ctx, *ap(u_sock - 0.045, y_sock + 0.03), 0.09 * s1, 0.06 * s1, fill="#ffffff", stroke=scol, lw=0.7)
    g1.draw_rect_box(ctx, *ap(0.88 - 0.035, 1.28 + 0.03), 0.07 * s1, 0.06 * s1, fill="#ffffff", stroke="#ca8a04", lw=0.7)

    # 5) Hệ Tủ bếp trên (y=1.46..2.20, cao 740, sâu 350) + Máy hút mùi chữ T (u=1.16..1.92, đáy +1.45)
    # Tủ gia vị phải (0.86..1.18 = 320)
    g1.draw_rect_box(ctx, *ap(0.86, 2.20), 0.32 * s1, 0.74 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    draw_cabinet_handle_v(ctx, *ap(1.13, 1.56), 3.6)
    g1.draw_text(ctx, "Gia vị", *ap(1.02, 1.86), size_pt=4.0, bold=True, color="#1e293b", align="center", max_w_pt=0.28 * s1)

    # Máy hút mùi chữ T (rộng 760: u=1.16..1.92, đáy +1.45, tum 320 lên 2.21, ống Ø150 lên 2.42)
    g1.draw_rect_box(ctx, *ap(1.38, 2.42), 0.32 * s1, 0.91 * s1, fill="#e2e8f0", stroke="#334155", lw=0.8)
    g1.draw_rect_box(ctx, *ap(1.16, 1.51), 0.76 * s1, 0.06 * s1, fill="#94a3b8", stroke="#0f172a", lw=0.9)
    # 02 mắt đèn LED âm gầm máy hút mùi chữ T chiếu thẳng mặt bếp từ đôi & 02 dải thanh LED đáy tủ trên (trái 1,90 m + phải 0,28 m)
    g1.draw_line(ctx, *ap(0.88, 1.456), *ap(1.16, 1.456), "#f59e0b", 1.8)
    g1.draw_line(ctx, *ap(1.93, 1.456), *ap(3.83, 1.456), "#f59e0b", 1.8)
    for u_led in (1.34, 1.74):
        g1.draw_circle(ctx, *ap(u_led, 1.448), 1.4, fill="#fde047", stroke="#ca8a04", lw=0.6)
    g1.draw_text(ctx, "Hút mùi", *ap(1.54, 1.98), size_pt=4.0, bold=True, color="#0f172a", align="center", max_w_pt=0.30 * s1)
    g1.draw_text(ctx, "760", *ap(1.54, 1.82), size_pt=3.9, bold=True, color="#0f172a", align="center", max_w_pt=0.30 * s1)
    g1.draw_text(ctx, "Đáy +1.450 · 2 LED gầm", *ap(1.54, 1.37), size_pt=3.45, bold=True, color="#0e7490", align="center", max_w_pt=0.74 * s1)

    # Tủ kho (1.91..2.24 = 330)
    g1.draw_rect_box(ctx, *ap(1.91, 2.20), 0.33 * s1, 0.74 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    draw_cabinet_handle_v(ctx, *ap(2.19, 1.56), 3.6)
    g1.draw_text(ctx, "Tủ kho", *ap(2.075, 1.86), size_pt=4.0, bold=True, color="#1e293b", align="center", max_w_pt=0.29 * s1)

    # Giá bát 2 tầng cánh kính (2.24..3.04 = 800, tầng bát +1.52, tầng đĩa +1.82, tay nắm +1.50)
    g1.draw_rect_box(ctx, *ap(2.24, 2.20), 0.80 * s1, 0.74 * s1, fill="#f0f9ff", stroke="#0284c7", lw=0.85)
    g1.draw_line(ctx, *ap(2.25, 1.83), *ap(3.03, 1.83), "#0284c7", 0.75)
    g1.draw_line(ctx, *ap(2.26, 1.52), *ap(3.02, 1.52), "#64748b", 0.7, dash=[2, 1.2])
    draw_cabinet_handle_h(ctx, *ap(2.64, 1.50), 5.5)
    g1.draw_text(ctx, "Giá đĩa +1.820", *ap(2.64, 2.00), size_pt=4.1, bold=True, color="#0369a1", align="center", max_w_pt=0.76 * s1)
    g1.draw_text(ctx, "Giá bát +1.520", *ap(2.64, 1.65), size_pt=4.1, bold=True, color="#0369a1", align="center", max_w_pt=0.76 * s1)

    # Tủ trên góc (3.04..3.85 = 810: cánh 460 + giao nhánh Trục 1 350)
    g1.draw_rect_box(ctx, *ap(3.04, 2.20), 0.46 * s1, 0.74 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    g1.draw_rect_box(ctx, *ap(3.50, 2.20), 0.35 * s1, 0.74 * s1, fill="#f1f5f9", stroke="#64748b", lw=0.75, dash=[2.5, 1.5])
    draw_cabinet_handle_v(ctx, *ap(3.09, 1.56), 3.6)
    g1.draw_text(ctx, "Tủ góc", *ap(3.27, 1.86), size_pt=4.1, bold=True, color="#1e293b", align="center", max_w_pt=0.43 * s1)
    g1.draw_text(ctx, "350", *ap(3.675, 1.86), size_pt=3.9, bold=True, color="#64748b", align="center")

    # Dim đứng bên trái Khung A
    g1.draw_dim_v(ctx, 8.8 * MM, p1_y(2.20), p1_y(0.00), "2.200", "#b91c1c", 13.5 * MM, 4.8)
    g1.draw_dim_v(ctx, 13.5 * MM, p1_y(0.81), p1_y(0.00), "810", "#0f766e", ax_origin, 4.7)
    g1.draw_dim_v(ctx, 13.5 * MM, p1_y(1.46), p1_y(0.81), "650", "#0284c7", ax_origin, 4.7)
    g1.draw_dim_v(ctx, 13.5 * MM, p1_y(2.20), p1_y(1.46), "740", "#4f46e5", ax_origin, 4.7)
    g1.draw_dim_v(ctx, 13.5 * MM, p1_y(3.00), p1_y(2.20), "800", "#64748b", ax_origin, 4.7)
    g1.draw_dim_v(ctx, 17.8 * MM, p1_y(1.46), p1_y(0.00), "1.460", "#dc2626", ax_origin, 4.6)

    # Dim ngang dưới chân Khung A (2 tầng)
    y_dim_a1 = y_floor1 + 3.4 * MM
    y_dim_a2 = y_floor1 + 7.2 * MM
    for u1, u2, lbl, dcol in [
        (0.00, 0.80, "800", "#0369a1"),
        (0.86, 1.20, "340", "#9a3412"),
        (1.20, 1.88, "680", "#b91c1c"),
        (1.88, 2.24, "360", "#9a3412"),
        (2.24, 3.04, "800", "#0369a1"),
        (3.04, 3.85, "810", "#9a3412"),
    ]:
        g1.draw_dim_h(ctx, ap(u1, 0)[0], ap(u2, 0)[0], y_dim_a1, lbl, dcol, y_floor1, 4.5)
    g1.draw_dim_h(ctx, ap(0.86, 0)[0], ap(3.85, 0)[0], y_dim_a2, "Tổng Nhánh Chính: 2.990 mm (Mặt đá 3.000)", "#0f172a", y_dim_a1, 4.7)

    # -------------------------------------------------------------------------
    # KHUNG B (x = 128.0 .. 212.0 mm): MẶT ĐỨNG NHÁNH PHỤ TRỤC 1 (Nhìn từ trong bếp sang Trục 1)
    # Trái -> Phải theo góc nhìn sang -X: z_world = 4.09 -> 1.51 (v = 4.09 - z_world: 0..2.58 m)
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 128.0, 20.5, 84.5, "B. MẶT ĐỨNG NHÁNH PHỤ TRỤC 1 (2.580×2.200 · NHÌN SANG TRỤC 1) · TL 1:40", "#b45309")

    bx_origin = 136.5 * MM

    def bp(vm, ym):
        return (bx_origin + vm * s1, p1_y(ym))

    # Trần thả +3.000
    g1.draw_rect_box(ctx, *bp(-0.08, 3.06), 2.74 * s1, 0.06 * s1, fill="#e2e8f0", stroke="#64748b", lw=0.6)
    g1.draw_text(ctx, "Trần thả +3.000", *bp(1.29, 3.09), size_pt=4.4, bold=True, color="#475569", align="center")

    # 1) Mặt cắt nhánh chính (v = 0.00..0.61: z=4.09..3.48)
    g1.draw_rect_box(ctx, *bp(0.00, 0.08), 0.55 * s1, 0.08 * s1, fill="#334155", stroke="#0f172a", lw=0.7)
    g1.draw_rect_box(ctx, *bp(0.00, 0.77), 0.55 * s1, 0.69 * s1, fill="#fde68a", stroke="#9a3412", lw=0.8)
    g1.draw_rect_box(ctx, *bp(0.00, 0.81), 0.61 * s1, 0.04 * s1, fill="#f8fafc", stroke="#0f172a", lw=0.9)
    g1.draw_rect_box(ctx, *bp(0.00, 1.46), 0.02 * s1, 0.65 * s1, fill="#99f6e4", stroke="#0d9488", lw=0.7)
    g1.draw_rect_box(ctx, *bp(0.00, 2.20), 0.35 * s1, 0.74 * s1, fill="#e2e8f0", stroke="#475569", lw=0.8)
    g1.draw_text(ctx, "MC", *bp(0.28, 0.45), size_pt=4.2, bold=True, color="#92400e", align="center")
    g1.draw_text(ctx, "610", *bp(0.28, 0.30), size_pt=4.1, bold=True, color="#92400e", align="center")
    g1.draw_text(ctx, "350", *bp(0.175, 1.84), size_pt=4.0, bold=True, color="#334155", align="center")

    # 2) Bàn soạn góc chữ L (v = 0.61..1.06 = 450 mm, z=3.48..3.03)
    g1.draw_rect_box(ctx, *bp(0.55, 0.08), 0.51 * s1, 0.08 * s1, fill="#334155", stroke="#0f172a", lw=0.7)
    g1.draw_rect_box(ctx, *bp(0.61, 0.77), 0.45 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.8)
    draw_cabinet_handle_v(ctx, *bp(1.01, 0.65), 3.5)
    g1.draw_text(ctx, "Bàn soạn", *bp(0.835, 0.48), size_pt=4.2, bold=True, color="#7c2d12", align="center", max_w_pt=0.42 * s1)
    g1.draw_text(ctx, "450", *bp(0.835, 0.32), size_pt=4.1, bold=True, color="#9a3412", align="center")
    g1.draw_rect_box(ctx, *bp(0.61, 0.81), 0.45 * s1, 0.04 * s1, fill="#f8fafc", stroke="#0f172a", lw=0.9)
    g1.draw_rect_box(ctx, *bp(0.35, 1.46), 0.71 * s1, 0.65 * s1, fill="#ccfbf1", stroke="#0d9488", lw=0.7, alpha=0.65)
    g1.draw_rect_box(ctx, *bp(0.67, 1.07), 0.07 * s1, 0.06 * s1, fill="#ffffff", stroke="#dc2626", lw=0.65)  # Ổ cắm 20A (+1.04)
    g1.draw_rect_box(ctx, *bp(0.90, 1.09), 0.07 * s1, 0.06 * s1, fill="#ffffff", stroke="#9333ea", lw=0.65)  # CB Lò (+1.06)
    g1.draw_rect_box(ctx, *bp(0.35, 2.20), 0.71 * s1, 0.74 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    draw_cabinet_handle_h(ctx, *bp(0.71, 1.55), 4.5)
    g1.draw_text(ctx, "Tủ treo góc", *bp(0.705, 1.86), size_pt=4.2, bold=True, color="#1e293b", align="center", max_w_pt=0.66 * s1)

    # 3) Cột tủ Lò nướng & Lò vi sóng (v = 1.06..1.66 = 600 mm, z=3.03..2.43, cao 2.200)
    g1.draw_rect_box(ctx, *bp(1.06, 0.08), 0.60 * s1, 0.08 * s1, fill="#334155", stroke="#0f172a", lw=0.75)
    g1.draw_rect_box(ctx, *bp(1.06, 2.20), 0.60 * s1, 2.12 * s1, fill="#78350f", stroke="#451a03", lw=0.85)
    # 2 ngăn kéo dưới lò (0.08..0.38, 0.38..0.68)
    g1.draw_rect_box(ctx, *bp(1.07, 0.38), 0.58 * s1, 0.29 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.75)
    g1.draw_rect_box(ctx, *bp(1.07, 0.68), 0.58 * s1, 0.29 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.75)
    draw_cabinet_handle_h(ctx, *bp(1.36, 0.31), 4.5)
    draw_cabinet_handle_h(ctx, *bp(1.36, 0.61), 4.5)
    g1.draw_text(ctx, "Ngăn 300", *bp(1.36, 0.18), size_pt=4.0, bold=True, color="#7c2d12", align="center")
    g1.draw_text(ctx, "Ngăn 300", *bp(1.36, 0.48), size_pt=4.0, bold=True, color="#7c2d12", align="center")
    # Lò nướng âm tủ (0.69..1.23 = 540, tay nắm +1.16)
    g1.draw_rect_box(ctx, *bp(1.08, 1.23), 0.56 * s1, 0.54 * s1, fill="#cbd5e1", stroke="#1e293b", lw=0.8)
    g1.draw_rect_box(ctx, *bp(1.12, 1.13), 0.48 * s1, 0.40 * s1, fill="#1e293b", stroke="#0f172a", lw=0.6)
    g1.draw_line(ctx, *bp(1.14, 1.16), *bp(1.58, 1.16), "#e2e8f0", 1.2)
    g1.draw_text(ctx, "Lò nướng", *bp(1.36, 0.94), size_pt=4.2, bold=True, color="#f8fafc", align="center")
    # Lò vi sóng âm tủ (1.26..1.62 = 360, tâm +1.44)
    g1.draw_rect_box(ctx, *bp(1.08, 1.62), 0.56 * s1, 0.36 * s1, fill="#cbd5e1", stroke="#1e293b", lw=0.8)
    g1.draw_rect_box(ctx, *bp(1.11, 1.57), 0.38 * s1, 0.26 * s1, fill="#1e293b", stroke="#0f172a", lw=0.6)
    g1.draw_rect_box(ctx, *bp(1.51, 1.57), 0.10 * s1, 0.26 * s1, fill="#334155", stroke="#0f172a", lw=0.5)
    g1.draw_text(ctx, "Vi sóng", *bp(1.30, 1.41), size_pt=4.0, bold=True, color="#f8fafc", align="center")
    # Khoang tủ trên lò (1.64..2.20 = 560, tay nắm +1.73)
    g1.draw_rect_box(ctx, *bp(1.07, 2.20), 0.58 * s1, 0.56 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    draw_cabinet_handle_h(ctx, *bp(1.36, 1.73), 4.5)
    g1.draw_text(ctx, "Tủ trên lò", *bp(1.36, 1.94), size_pt=4.2, bold=True, color="#1e293b", align="center", max_w_pt=0.54 * s1)

    # 4) Khoang Tủ lạnh SBS (v = 1.66..2.55 = 890 mm) + Vách hồi gỗ (v = 2.55..2.58 = 30 mm)
    g1.draw_rect_box(ctx, *bp(1.66, 1.78), 0.89 * s1, 1.78 * s1, fill="#cbd5e1", stroke="#334155", lw=0.85)
    g1.draw_line(ctx, *bp(2.105, 1.78), *bp(2.105, 0.00), "#475569", 0.75)
    g1.draw_rect_box(ctx, *bp(2.15, 1.25), 0.16 * s1, 0.26 * s1, fill="#1e293b", stroke="#0f172a", lw=0.6)  # Hộc lấy đá
    g1.draw_line(ctx, *bp(2.07, 1.48), *bp(2.07, 0.56), "#334155", 1.1)
    g1.draw_line(ctx, *bp(2.14, 1.48), *bp(2.14, 0.56), "#334155", 1.1)
    g1.draw_text(ctx, "TỦ LẠNH SBS", *bp(2.105, 1.56), size_pt=4.4, bold=True, color="#0f172a", align="center", max_w_pt=0.84 * s1)
    g1.draw_text(ctx, "Cao 1.780", *bp(2.105, 0.30), size_pt=4.2, bold=True, color="#334155", align="center")
    # Khe thoáng tản nhiệt 50 mm (1.78..1.83)
    g1.draw_text(ctx, "Hở 50", *bp(2.105, 1.795), size_pt=3.6, bold=True, color="#b91c1c", align="center")
    # Tủ lửng trên tủ lạnh (1.83..2.20 = 370 mm, 2 cánh, tay nắm +1.91)
    g1.draw_rect_box(ctx, *bp(1.66, 2.20), 0.445 * s1, 0.37 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    g1.draw_rect_box(ctx, *bp(2.105, 2.20), 0.445 * s1, 0.37 * s1, fill="#ffffff", stroke="#475569", lw=0.8)
    draw_cabinet_handle_h(ctx, *bp(1.88, 1.91), 3.6)
    draw_cabinet_handle_h(ctx, *bp(2.33, 1.91), 3.6)
    g1.draw_text(ctx, "Tủ trên TL (370)", *bp(2.105, 2.02), size_pt=4.0, bold=True, color="#1e293b", align="center", max_w_pt=0.84 * s1)
    # Vách hồi gỗ giáp WC1 (30 mm, cao 1.820)
    g1.draw_rect_box(ctx, *bp(2.55, 1.82), 0.03 * s1, 1.82 * s1, fill="#92400e", stroke="#451a03", lw=0.7)

    # Dim đứng bên trái & bên phải Khung B
    g1.draw_dim_v(ctx, 132.5 * MM, p1_y(0.81), p1_y(0.00), "810", "#0f766e", bx_origin, 4.5)
    g1.draw_dim_v(ctx, 132.5 * MM, p1_y(1.46), p1_y(0.81), "650", "#0284c7", bx_origin, 4.5)
    g1.draw_dim_v(ctx, 132.5 * MM, p1_y(2.20), p1_y(1.46), "740", "#4f46e5", bx_origin, 4.5)

    x_b_right = bp(2.58, 0)[0]
    g1.draw_dim_v(ctx, x_b_right + 3.8 * MM, p1_y(1.78), p1_y(0.00), "1.780", "#334155", x_b_right, 4.5)
    g1.draw_dim_v(ctx, x_b_right + 3.8 * MM, p1_y(2.20), p1_y(1.83), "370", "#4f46e5", x_b_right, 4.5)
    g1.draw_dim_v(ctx, x_b_right + 8.5 * MM, p1_y(0.68), p1_y(0.00), "680", "#9a3412", x_b_right, 4.3)
    g1.draw_dim_v(ctx, x_b_right + 8.5 * MM, p1_y(1.23), p1_y(0.69), "540", "#b91c1c", x_b_right, 4.3)
    g1.draw_dim_v(ctx, x_b_right + 8.5 * MM, p1_y(1.62), p1_y(1.26), "360", "#0369a1", x_b_right, 4.3)
    g1.draw_dim_v(ctx, x_b_right + 8.5 * MM, p1_y(2.20), p1_y(1.64), "560", "#4f46e5", x_b_right, 4.3)

    # Dim ngang dưới chân Khung B
    for v1, v2, lbl, dcol in [
        (0.00, 0.61, "610", "#475569"),
        (0.61, 1.06, "450", "#9a3412"),
        (1.06, 1.66, "600", "#b91c1c"),
        (1.66, 2.55, "890", "#0369a1"),
    ]:
        g1.draw_dim_h(ctx, bp(v1, 0)[0], bp(v2, 0)[0], y_dim_a1, lbl, dcol, y_floor1, 4.5)
    g1.draw_dim_h(ctx, bp(0.00, 0)[0], bp(2.58, 0)[0], y_dim_a2, "Tổng Nhánh Phụ: 2.580 mm (+Hồi 30)", "#0f172a", y_dim_a1, 4.7)

    # -------------------------------------------------------------------------
    # KHUNG C (x = 214.5 .. 291.0 mm): MẶT CẮT NGANG CÔNG THÁI HỌC C–C (TL 1:40)
    # Trái -> Phải: Ngoài ngõ -> Tường Trục A (0.11) -> Tủ bếp sâu 0.61 -> Người đứng nấu
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 214.5, 20.5, 76.5, "C. MẶT CẮT CÔNG THÁI HỌC C–C (TẦM VỚI) · TL 1:40", "#be123c")

    cx_wall_out = 223.0 * MM  # Mặt ngoài tường Trục A (z=4.31)
    # Quy ước dm = khoảng cách từ mặt ngoài tường vào trong bếp (tường 0.11 -> mặt trong tường 0.11, mặt đá đến 0.72)

    def cp(dm, ym):
        return (cx_wall_out + dm * s1, p1_y(ym))

    # Vùng với công thái học (vẽ nền trước để không che nét)
    g1.draw_rect_box(ctx, *cp(0.11, 1.90), 1.96 * s1, 0.44 * s1, fill="#dcfce7", stroke="#86efac", lw=0.45, alpha=0.65)
    g1.draw_rect_box(ctx, *cp(0.11, 2.20), 1.96 * s1, 0.30 * s1, fill="#fef9c3", stroke="#fde047", lw=0.45, alpha=0.65)
    g1.draw_text(ctx, "Thoải mái (1.460–1.900)", *cp(2.04, 1.79), size_pt=3.7, bold=True, color="#15803d", align="right")
    g1.draw_text(ctx, "Tối đa (1.900–2.200)", *cp(2.04, 2.06), size_pt=3.7, bold=True, color="#a16207", align="right")

    # Tường Trục A (0.00..0.11) dưới & trên Cửa sổ bếp (0.92..1.42)
    g1.draw_brick_hatch_rect(ctx, *cp(0.00, 0.92), 0.11 * s1, 0.92 * s1, lw=0.85, step=3.5)
    g1.draw_brick_hatch_rect(ctx, *cp(0.00, 3.06), 0.11 * s1, 1.64 * s1, lw=0.85, step=3.5)
    g1.draw_rect_box(ctx, *cp(0.02, 1.42), 0.07 * s1, 0.50 * s1, fill="#bae6fd", stroke="#0284c7", lw=0.85)
    # Ống hút mùi Ø150 xuyên tường ở +2.420
    g1.draw_rect_box(ctx, *cp(-0.08, 2.495), 0.45 * s1, 0.15 * s1, fill="#cbd5e1", stroke="#0e7490", lw=0.75)
    g1.draw_text(ctx, "Ø150", *cp(0.28, 2.55), size_pt=3.8, bold=True, color="#0e7490", align="left")
    # Trần thả +3.000
    g1.draw_rect_box(ctx, *cp(0.11, 3.06), 1.95 * s1, 0.06 * s1, fill="#e2e8f0", stroke="#64748b", lw=0.6)

    # Tủ bếp dưới (mặt trong tường 0.11 -> thùng 0.66 = sâu 550, mặt đá 0.11 -> 0.72 = sâu 610)
    g1.draw_rect_box(ctx, *cp(0.11, 0.08), 0.49 * s1, 0.08 * s1, fill="#334155", stroke="#0f172a", lw=0.7)  # Chân đế thụt âm 60
    g1.draw_rect_box(ctx, *cp(0.11, 0.77), 0.55 * s1, 0.69 * s1, fill="#fed7aa", stroke="#9a3412", lw=0.85)
    g1.draw_rect_box(ctx, *cp(0.11, 0.81), 0.61 * s1, 0.04 * s1, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    # Chậu rửa âm sâu 220 + Máy lọc RO dưới gầm + Vòi cổ ngỗng
    g1.draw_rect_box(ctx, *cp(0.23, 0.81), 0.37 * s1, 0.22 * s1, fill="#cbd5e1", stroke="#0369a1", lw=0.9)
    g1.draw_rect_box(ctx, *cp(0.20, 0.46), 0.24 * s1, 0.34 * s1, fill="#e0f2fe", stroke="#0369a1", lw=0.65, dash=[2, 1.2])
    g1.draw_line(ctx, *cp(0.20, 0.81), *cp(0.20, 1.13), "#334155", 1.1)
    ctx.save()
    ctx.arc(*cp(0.26, 1.13), 0.06 * s1, math.pi, 0)
    g1.set_color(ctx, "#334155")
    ctx.set_line_width(1.0)
    ctx.stroke()
    ctx.restore()

    # Tủ bếp trên sâu 350 (0.11 -> 0.46, y=1.46..2.20) + nét đứt Hút mùi chữ T sâu 460 (0.11 -> 0.57, đáy +1.45)
    g1.draw_rect_box(ctx, *cp(0.11, 2.20), 0.35 * s1, 0.74 * s1, fill="#ffffff", stroke="#475569", lw=0.9)
    g1.draw_rect_box(ctx, *cp(0.11, 1.51), 0.46 * s1, 0.06 * s1, fill="#94a3b8", stroke="#0e7490", lw=0.8, dash=[2.5, 1.2], alpha=0.75)
    g1.draw_text(ctx, "S350", *cp(0.285, 1.85), size_pt=4.1, bold=True, color="#1e293b", align="center")
    # Chỉ khoảng lùi đầu 260 mm từ mép bàn đá (0.72) tới mặt tủ trên (0.46)
    g1.draw_dim_h(ctx, cp(0.46, 0)[0], cp(0.72, 0)[0], p1_y(1.32), "Lùi 260", "#be123c", p1_y(1.46), 4.0)

    # Hình dáng người Việt đứng nấu bếp (nữ 1,58 m nét liền tại x_person = cp(1.00, 0); thêm mốc đầu nam 1,70 m nét đứt)
    px = 1.00
    # Đầu nữ (tâm y=1.49, r=0.085 -> đỉnh 1.58 m)
    g1.draw_circle(ctx, *cp(px, 1.49), 0.085 * s1, fill="#fde68a", stroke="#0f172a", lw=0.85)
    # Thân & chân đứng tự nhiên
    g1.draw_poly(
        ctx,
        [cp(px - 0.08, 1.38), cp(px + 0.09, 1.38), cp(px + 0.11, 0.82), cp(px + 0.07, 0.00), cp(px - 0.07, 0.00), cp(px - 0.09, 0.82)],
        fill="#e0e7ff",
        stroke="#1e40af",
        lw=0.85,
        alpha=0.85,
    )
    # Cánh tay gập khuỷu 980 -> bàn tay chạm mặt đá 810 & cánh tay vươn lên tủ trên 1.950
    g1.draw_line(ctx, *cp(px - 0.04, 1.32), *cp(px - 0.10, 0.98), "#1e40af", 1.6)
    g1.draw_line(ctx, *cp(px - 0.10, 0.98), *cp(0.62, 0.83), "#1e40af", 1.5)
    g1.draw_line(ctx, *cp(px - 0.04, 1.32), *cp(0.47, 1.92), "#15803d", 1.1, dash=[2.5, 1.5])
    # Mốc đầu nam 1,70 m nét đứt
    ctx.save()
    ctx.set_dash([2, 1.5])
    g1.draw_circle(ctx, *cp(px + 0.18, 1.61), 0.085 * s1, fill=None, stroke="#dc2626", lw=0.7)
    ctx.restore()
    g1.draw_text(ctx, "Nữ 1,58m", *cp(px - 0.06, 1.65), size_pt=3.8, bold=True, color="#1e40af", align="center")
    g1.draw_text(ctx, "Nam 1,70m", *cp(px + 0.31, 1.63), size_pt=3.8, bold=True, color="#dc2626", align="left")
    g1.draw_text(ctx, "Khuỷu ~980", *cp(px + 0.18, 0.96), size_pt=3.8, bold=True, color="#1e40af", align="left")
    g1.draw_text(ctx, "Mắt 1.470", *cp(px + 0.18, 1.36), size_pt=3.8, bold=True, color="#1e40af", align="left")

    # Dim ngang & đứng cho Khung C
    g1.draw_dim_h(ctx, cp(0.11, 0)[0], cp(0.72, 0)[0], y_dim_a1, "Đá 610", "#0f766e", y_floor1, 4.3)
    g1.draw_dim_h(ctx, cp(0.11, 0)[0], cp(0.46, 0)[0], y_dim_a2, "Tủ trên 350", "#4f46e5", y_floor1, 4.2)
    g1.draw_dim_v(ctx, cp(2.38, 0)[0], p1_y(0.81), p1_y(0.00), "810", "#0f766e", cp(0.72, 0)[0], 4.4)
    g1.draw_dim_v(ctx, cp(2.38, 0)[0], p1_y(1.46), p1_y(0.81), "650", "#0284c7", cp(0.46, 0)[0], 4.4)
    g1.draw_dim_v(ctx, cp(2.38, 0)[0], p1_y(2.20), p1_y(1.46), "740", "#4f46e5", cp(0.46, 0)[0], 4.4)

    # =========================================================================
    # ĐƯỜNG PHÂN TÁCH HÀNG 1 & HÀNG 2
    # =========================================================================
    g1.draw_line(ctx, 6.0 * MM, 115.2 * MM, 291.0 * MM, 115.2 * MM, color="#64748b", lw=0.85)

    # =========================================================================
    # HÀNG 2 (y = 116.5 -> 203.0 mm)
    # =========================================================================

    # -------------------------------------------------------------------------
    # KHUNG D (x = 7.5 .. 85.0 mm): MẶT BẰNG ĐỊNH VỊ KHU BẾP T1 (TL 1:70 -> 14.28 mm/m)
    # Khu vực: x_world = 0.0 -> 4.30 m, z_world = 0.0 -> 4.31 m
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 7.5, 116.5, 77.5, "D. MẶT BẰNG ĐỊNH VỊ KHU BẾP T1 · TL 1:70", "#0f766e")

    sd = 14.2 * MM
    dx0 = 15.0 * MM
    dz0 = 128.0 * MM

    def dp(xm, zm):
        return (dx0 + xm * sd, dz0 + zm * sd)

    # Tường Trục 1 (x=0..0.11), Trục B (z=0..0.11), Trục A (z=4.20..4.31) & WC1
    g1.draw_brick_hatch_rect(ctx, *dp(0.0, 0.0), 0.11 * sd, 4.31 * sd, lw=0.75, step=2.8)
    g1.draw_brick_hatch_rect(ctx, *dp(0.11, 0.0), 4.12 * sd, 0.11 * sd, lw=0.75, step=2.8)
    # Trục A có Cửa sổ 1.00m (0.86..1.86) & Cửa ngách 0.80m (3.20..4.00)
    g1.draw_brick_hatch_rect(ctx, *dp(0.11, 4.20), 0.75 * sd, 0.11 * sd, lw=0.75, step=2.8)
    g1.draw_rect_box(ctx, *dp(0.86, 4.20), 1.00 * sd, 0.11 * sd, fill="#bae6fd", stroke="#0284c7", lw=0.8)
    g1.draw_brick_hatch_rect(ctx, *dp(1.86, 4.20), 1.34 * sd, 0.11 * sd, lw=0.75, step=2.8)
    g1.draw_rect_box(ctx, *dp(3.20, 4.20), 0.80 * sd, 0.11 * sd, fill="#e0f2fe", stroke="#0284c7", lw=0.8)
    g1.draw_brick_hatch_rect(ctx, *dp(4.00, 4.20), 0.25 * sd, 0.11 * sd, lw=0.75, step=2.8)
    # Vách WC1 (x=0.11..1.65, z=0.11..1.41)
    g1.draw_rect_box(ctx, *dp(0.11, 0.11), 1.54 * sd, 1.19 * sd, fill="#f8fafc", stroke="#64748b", lw=0.75)
    g1.draw_brick_hatch_rect(ctx, *dp(0.11, 1.30), 1.54 * sd, 0.11 * sd, lw=0.7, step=2.8)
    g1.draw_brick_hatch_rect(ctx, *dp(1.54, 0.11), 0.11 * sd, 1.19 * sd, lw=0.7, step=2.8)
    g1.draw_text(ctx, "WC1", *dp(0.82, 0.72), size_pt=4.8, bold=True, color="#475569", align="center")
    # Rèm PVC ngăn lạnh (x=4.23)
    g1.draw_line(ctx, *dp(4.23, 0.11), *dp(4.23, 4.20), "#0ea5e9", 0.9, dash=[3, 2])
    g1.draw_text(ctx, "Rèm PVC", *dp(4.12, 2.15), size_pt=3.9, bold=True, color="#0284c7", align="right")

    # Tủ bếp chữ L trên mặt bằng
    g1.draw_rect_box(ctx, *dp(0.15, 1.54), 0.60 * sd, 0.89 * sd, fill="#e2e8f0", stroke="#334155", lw=0.8)  # Tủ lạnh SBS
    g1.draw_text(ctx, "TL", *dp(0.45, 2.04), size_pt=4.4, bold=True, color="#0f172a", align="center")
    g1.draw_rect_box(ctx, *dp(0.15, 2.43), 0.60 * sd, 0.60 * sd, fill="#ffedd5", stroke="#9a3412", lw=0.8)  # Cột lò
    g1.draw_text(ctx, "Lò", *dp(0.45, 2.78), size_pt=4.3, bold=True, color="#9a3412", align="center")
    g1.draw_rect_box(ctx, *dp(0.15, 3.03), 0.60 * sd, 0.45 * sd, fill="#fef3c7", stroke="#b45309", lw=0.8)  # Bàn soạn
    g1.draw_rect_box(ctx, *dp(0.15, 3.48), 2.99 * sd, 0.61 * sd, fill="#fef3c7", stroke="#b45309", lw=0.85) # Nhánh chính
    # Nét đứt Tủ bếp trên sâu 350
    g1.draw_rect_box(ctx, *dp(0.15, 3.03), 0.35 * sd, 1.06 * sd, fill=None, stroke="#4f46e5", lw=0.7, dash=[2.2, 1.5])
    g1.draw_rect_box(ctx, *dp(0.15, 3.74), 2.99 * sd, 0.35 * sd, fill=None, stroke="#4f46e5", lw=0.7, dash=[2.2, 1.5])
    # Chậu đôi + Bếp từ
    g1.draw_rect_box(ctx, *dp(0.98, 3.58), 0.76 * sd, 0.39 * sd, fill="#e0f2fe", stroke="#0369a1", lw=0.75)
    g1.draw_rect_box(ctx, *dp(2.12, 3.58), 0.68 * sd, 0.40 * sd, fill="#1e293b", stroke="#0f172a", lw=0.75)
    # Kệ gỗ Trục B (x=2.04..2.80, z=0.14..0.32) + Tranh
    g1.draw_rect_box(ctx, *dp(2.04, 0.14), 0.76 * sd, 0.18 * sd, fill="#fed7aa", stroke="#9a3412", lw=0.75)
    g1.draw_text(ctx, "Kệ gỗ", *dp(2.42, 0.50), size_pt=4.0, bold=True, color="#9a3412", align="center")
    # Bàn ăn 720×720 (tâm x=2.68, z=2.05) + ghế
    g1.draw_round_rect(ctx, *dp(2.32, 1.69), 0.72 * sd, 0.72 * sd, 1.5, fill="#fffbeb", stroke="#92400e", lw=0.8)
    g1.draw_text(ctx, "Bàn ăn", *dp(2.68, 2.09), size_pt=4.3, bold=True, color="#92400e", align="center")

    # Khoảng lối đi đứng nấu bếp (từ mặt bàn ăn x=2.32 đến bếp/tủ lạnh) & chiều sâu tủ
    g1.draw_dim_h(ctx, dp(0.75, 0)[0], dp(2.32, 0)[0], dp(0, 2.78)[1], "Lối đi ~1.570", "#15803d", None, 4.1)
    g1.draw_dim_v(ctx, dp(0, 3.05)[0] - 2.0 * MM, dp(0, 3.48)[1], dp(0, 4.09)[1], "610", "#b45309", dp(0.15, 3.48)[0], 4.0)
    g1.draw_dim_h(ctx, dp(0.15, 0)[0], dp(3.14, 0)[0], dp(0, 4.70)[1], "Nhánh chính 3.000", "#0f766e", dp(0.15, 4.09)[1], 4.2)

    # Ký hiệu hướng nhìn A, B và đường mặt cắt C–C (đặt lệch khỏi dòng Lối đi)
    g1.draw_circle(ctx, *dp(2.45, 3.12), 2.5, fill="#ecfdf5", stroke="#0f766e", lw=0.8)
    g1.draw_text(ctx, "A", *dp(2.45, 3.18), size_pt=4.3, bold=True, color="#0f766e", align="center")
    g1.draw_line(ctx, *dp(2.45, 3.28), *dp(2.45, 3.45), "#0f766e", 0.9)

    g1.draw_circle(ctx, *dp(1.22, 2.15), 2.5, fill="#fffbeb", stroke="#b45309", lw=0.8)
    g1.draw_text(ctx, "B", *dp(1.22, 2.21), size_pt=4.3, bold=True, color="#b45309", align="center")
    g1.draw_line(ctx, *dp(1.06, 2.15), *dp(0.84, 2.15), "#b45309", 0.9)

    g1.draw_line(ctx, *dp(1.36, 3.16), *dp(1.36, 4.44), "#be123c", 0.85, dash=[4, 1.5, 1, 1.5])
    g1.draw_text(ctx, "C–C", *dp(1.36, 4.56), size_pt=4.1, bold=True, color="#be123c", align="center")

    # -------------------------------------------------------------------------
    # KHUNG E (x = 87.0 .. 145.5 mm): MẶT ĐỨNG TƯỜNG KỆ GỖ BẾP (TRỤC B) & KỆ TV T1
    # x_world = 1.65 -> 4.20 (rộng 2.55 m), tỷ lệ 1:52 (19.0 mm/m), y_floor2 = 192.0 mm
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 87.0, 116.5, 58.5, "E. KỆ GỖ TRỤC B, TRANH & TV TREO TƯỜNG T1 · TL 1:52", "#9a3412")

    se = 19.0 * MM
    ex0 = 93.0 * MM
    y_floor2 = 191.5 * MM

    def ep(xm_rel, ym):
        return (ex0 + xm_rel * se, y_floor2 - ym * se)

    # Sàn & Trần +3.000
    g1.draw_line(ctx, *ep(-0.10, 0.00), *ep(2.65, 0.00), "#334155", 0.9)
    g1.draw_rect_box(ctx, *ep(-0.05, 3.06), 2.70 * se, 0.06 * se, fill="#e2e8f0", stroke="#64748b", lw=0.6)
    g1.draw_text(ctx, "Trần +3.000", *ep(1.30, 3.12), size_pt=4.1, bold=True, color="#475569", align="center")

    # Đợt kệ gỗ #1 (760×S180, cao +1.520) & Đợt #2 (560×S180, cao +1.820) (x_rel = x_world - 1.65)
    g1.draw_rect_box(ctx, *ep(0.39, 1.534), 0.76 * se, 0.028 * se, fill="#fed7aa", stroke="#9a3412", lw=0.85)
    g1.draw_rect_box(ctx, *ep(0.69, 1.834), 0.56 * se, 0.028 * se, fill="#fed7aa", stroke="#9a3412", lw=0.85)
    # Lọ gia vị & chậu cây trên đợt 1
    for lx in (0.51, 0.65, 0.79):
        g1.draw_rect_box(ctx, *ep(lx - 0.036, 1.66), 0.072 * se, 0.12 * se, fill="#f8fafc", stroke="#475569", lw=0.6)
    g1.draw_circle(ctx, *ep(1.01, 1.66), 0.08 * se, fill="#bbf7d0", stroke="#15803d", lw=0.65)
    g1.draw_text(ctx, "Kệ 2 (560×180)", *ep(0.97, 1.92), size_pt=4.0, bold=True, color="#9a3412", align="center")
    g1.draw_text(ctx, "Kệ 1 (760×180)", *ep(0.65, 1.40), size_pt=4.0, bold=True, color="#9a3412", align="center")

    # (Đã gộp tủ phụ DB-T1 vào Tủ tổng MSB-T1 tại khoang cột C6–CB1 cho tường bàn ăn thoáng sạch!)
    # Ổ cắm bàn ăn (+860) & ổ cắm tiệc (+960)
    g1.draw_rect_box(ctx, *ep(0.76, 0.89), 0.10 * se, 0.06 * se, fill="#ffffff", stroke="#ea580c", lw=0.7)
    g1.draw_rect_box(ctx, *ep(1.48, 0.99), 0.10 * se, 0.06 * se, fill="#ffffff", stroke="#dc2626", lw=0.7)

    # Bộ 3 tranh Canvas (x_world = 3.12, 3.52, 3.92 -> x_rel = 1.47, 1.87, 2.27, tâm +1.68, 320×440)
    for tx_rel in (1.47, 1.87, 2.27):
        g1.draw_rect_box(ctx, *ep(tx_rel - 0.16, 1.90), 0.32 * se, 0.44 * se, fill="#fef3c7", stroke="#92400e", lw=0.75)
    g1.draw_text(ctx, "3 Tranh (+1.460→1.900)", *ep(1.87, 1.37), size_pt=3.9, bold=True, color="#92400e", align="center")

    # Nét đứt Bàn ăn (+740) & Ghế (+450)
    g1.draw_rect_box(ctx, *ep(0.67, 0.74), 0.72 * se, 0.04 * se, fill=None, stroke="#94a3b8", lw=0.65, dash=[2.2, 1.5])
    g1.draw_line(ctx, *ep(1.03, 0.70), *ep(1.03, 0.00), "#94a3b8", 0.65, dash=[2.2, 1.5])

    # Dim đứng cho Khung E
    g1.draw_dim_v(ctx, ex0 - 1.8 * MM, ep(0, 1.52)[1], ep(0, 0.00)[1], "1.520", "#9a3412", ep(0.39, 1.52)[0], 4.2)
    g1.draw_dim_v(ctx, ex0 - 1.8 * MM, ep(0, 1.82)[1], ep(0, 1.52)[1], "300", "#0284c7", ep(0.69, 1.82)[0], 4.1)
    g1.draw_text(ctx, "TV PK T1 treo tường: 1.080×620 (x=7,88; H+1.220 · Bỏ kệ sàn · Né ĐH)", 116.2 * MM, 198.8 * MM, size_pt=4.1, bold=True, color="#334155", align="center", max_w_pt=56.0 * MM)

    # -------------------------------------------------------------------------
    # KHUNG F (x = 147.5 .. 215.5 mm): BẾP MINI, GIÁ BÁT 2 TẦNG & TỦ ÁO T2 (P1 & P2)
    # Tỷ lệ 1:52 (19.0 mm/m), y_floor2 = 191.5 mm, trần T2 = +2.700
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 147.5, 116.5, 68.0, "F. BẾP MINI, GIÁ BÁT & TỦ ÁO T2 (P1/P2) · TL 1:52", "#0369a1")

    fx0 = 153.0 * MM

    def fp(xm_rel, ym):
        return (fx0 + xm_rel * se, y_floor2 - ym * se)

    # Sàn & Trần thả T2 +2.700
    g1.draw_line(ctx, *fp(-0.08, 0.00), *fp(3.12, 0.00), "#334155", 0.9)
    g1.draw_rect_box(ctx, *fp(-0.05, 2.76), 3.15 * se, 0.06 * se, fill="#e2e8f0", stroke="#64748b", lw=0.6)
    g1.draw_text(ctx, "Trần thả T2 +2.700", *fp(1.55, 2.82), size_pt=4.1, bold=True, color="#475569", align="center")

    # 1) Bàn bếp mini P1/P2 (1.140 × S480 × C810) tại xm_rel = 0.00 .. 1.14
    g1.draw_rect_box(ctx, *fp(0.00, 0.778), 0.57 * se, 0.778 * se, fill="#ffffff", stroke="#475569", lw=0.8)
    g1.draw_rect_box(ctx, *fp(0.57, 0.778), 0.57 * se, 0.778 * se, fill="#ffffff", stroke="#475569", lw=0.8)
    g1.draw_rect_box(ctx, *fp(0.00, 0.81), 1.14 * se, 0.032 * se, fill="#334155", stroke="#0f172a", lw=0.85)  # Đá đen
    g1.draw_rect_box(ctx, *fp(0.10, 0.80), 0.38 * se, 0.18 * se, fill="#cbd5e1", stroke="#0369a1", lw=0.85)  # Chậu đơn sâu 180
    g1.draw_text(ctx, "Sâu 180", *fp(0.29, 0.68), size_pt=3.8, bold=True, color="#0c4a6e", align="center")
    # Bẫy mỡ Inox 304 mini 15L (340×240×240 mm) lắp thử trong khoang rỗng dưới chậu (dư cao ~265 mm tới bầu xả / ~355 mm tới đáy chậu)
    g1.draw_rect_box(ctx, *fp(0.08, 0.265), 0.34 * se, 0.24 * se, fill="#ecfeff", stroke="#0f766e", lw=0.7, dash=[2.0, 1.2])
    g1.draw_text(ctx, "BM 15L", *fp(0.25, 0.155), size_pt=3.2, bold=True, color="#0f766e", align="center")
    g1.draw_text(ctx, "Hở ~265/355", *fp(0.28, 0.45), size_pt=2.8, bold=False, color="#0f766e", align="center")
    g1.draw_line(ctx, *fp(0.29, 0.81), *fp(0.29, 1.03), "#334155", 1.0)
    g1.draw_rect_box(ctx, *fp(0.59, 0.84), 0.36 * se, 0.028 * se, fill="#0f172a", stroke="#0f172a", lw=0.6)  # Bếp từ đơn
    g1.draw_text(ctx, "Bếp mini 1.140×S480", *fp(0.57, 0.36), size_pt=4.1, bold=True, color="#1e293b", align="center", max_w_pt=1.08 * se)

    # Giá bát đĩa Inox 2 tầng gắn tường (780 × C480 × S250: đáy +1.220, tầng bát +1.270, tầng đĩa +1.530, nóc +1.690, đỉnh +1.700)
    g1.draw_rect_box(ctx, *fp(0.18, 1.70), 0.78 * se, 0.48 * se, fill="#f0f9ff", stroke="#0284c7", lw=0.85)
    g1.draw_line(ctx, *fp(0.19, 1.53), *fp(0.95, 1.53), "#0284c7", 0.75)
    g1.draw_line(ctx, *fp(0.19, 1.27), *fp(0.95, 1.27), "#0284c7", 0.75)
    g1.draw_text(ctx, "Giá bát 780×480", *fp(0.57, 1.78), size_pt=4.0, bold=True, color="#0369a1", align="center")
    g1.draw_text(ctx, "Đĩa +1.530", *fp(0.57, 1.58), size_pt=3.7, bold=True, color="#0369a1", align="center")
    g1.draw_text(ctx, "Bát +1.270", *fp(0.57, 1.32), size_pt=3.7, bold=True, color="#0369a1", align="center")

    # 2) Tủ lạnh mini 90L (480 × S480 × C830) tại xm_rel = 1.24..1.72
    g1.draw_rect_box(ctx, *fp(1.24, 0.83), 0.48 * se, 0.83 * se, fill="#cbd5e1", stroke="#334155", lw=0.8)
    g1.draw_text(ctx, "TL 90L", *fp(1.48, 0.48), size_pt=4.0, bold=True, color="#0f172a", align="center")
    g1.draw_text(ctx, "C830", *fp(1.48, 0.30), size_pt=3.9, bold=True, color="#334155", align="center")

    # 3) Tủ áo P1/P2 (1.160/1.120 × S500 × C2.050) tại xm_rel = 1.82..2.98
    g1.draw_rect_box(ctx, *fp(1.82, 2.05), 0.58 * se, 2.05 * se, fill="#ffffff", stroke="#4f46e5", lw=0.85)
    g1.draw_rect_box(ctx, *fp(2.40, 2.05), 0.58 * se, 2.05 * se, fill="#ffffff", stroke="#4f46e5", lw=0.85)
    draw_cabinet_handle_v(ctx, *fp(2.35, 1.05), 4.5)
    draw_cabinet_handle_v(ctx, *fp(2.45, 1.05), 4.5)
    g1.draw_text(ctx, "TỦ ÁO P1/P2", *fp(2.40, 1.52), size_pt=4.1, bold=True, color="#3730a3", align="center", max_w_pt=1.08 * se)
    g1.draw_text(ctx, "R: 1.160 / 1.120", *fp(2.40, 1.32), size_pt=3.8, bold=True, color="#3730a3", align="center", max_w_pt=1.08 * se)
    g1.draw_text(ctx, "S500 · C2.050", *fp(2.40, 0.72), size_pt=3.8, bold=True, color="#4338ca", align="center", max_w_pt=1.08 * se)

    # Dim đứng & ngang Khung F
    g1.draw_dim_v(ctx, fx0 - 1.8 * MM, fp(0, 0.81)[1], fp(0, 0.00)[1], "810", "#0f766e", fp(0, 0.81)[0], 4.1)
    g1.draw_dim_v(ctx, fx0 - 1.8 * MM, fp(0, 1.22)[1], fp(0, 0.81)[1], "410", "#0284c7", fp(0.18, 1.22)[0], 4.1)
    g1.draw_dim_v(ctx, fx0 - 1.8 * MM, fp(0, 1.70)[1], fp(0, 1.22)[1], "480", "#0369a1", fp(0.18, 1.70)[0], 4.1)
    x_f_right = fp(2.98, 0)[0]
    g1.draw_dim_v(ctx, x_f_right + 2.8 * MM, fp(0, 2.05)[1], fp(0, 0.00)[1], "2.050", "#4f46e5", x_f_right, 4.1)
    g1.draw_dim_v(ctx, x_f_right + 2.8 * MM, fp(0, 2.70)[1], fp(0, 2.05)[1], "650", "#64748b", x_f_right, 4.1)

    y_dim_f = y_floor2 + 4.2 * MM
    g1.draw_dim_h(ctx, fp(0.00, 0)[0], fp(1.14, 0)[0], y_dim_f, "1.140", "#0f766e", y_floor2, 4.2)
    g1.draw_dim_h(ctx, fp(1.24, 0)[0], fp(1.72, 0)[0], y_dim_f, "480", "#334155", y_floor2, 4.2)
    g1.draw_dim_h(ctx, fp(1.82, 0)[0], fp(2.98, 0)[0], y_dim_f, "1.160 (P2: 1.120)", "#4f46e5", y_floor2, 4.1)

    # -------------------------------------------------------------------------
    # KHUNG G (x = 217.0 .. 291.0 mm): ĐÁNH GIÁ CÔNG THÁI HỌC & KHUNG TÊN A4
    # -------------------------------------------------------------------------
    draw_frame_title(ctx, 217.0, 116.5, 74.0, "G. ĐÁNH GIÁ CÔNG THÁI HỌC (NGƯỜI VIỆT 1,55–1,75 m)", "#15803d")

    g1.draw_rect_box(ctx, 217.0 * MM, 121.5 * MM, 74.0 * MM, 55.5 * MM, fill="#f0fdf4", stroke="#16a34a", lw=0.8)
    eval_lines = [
        ("[ĐẠT] Mặt đá +810 mm:", "Chuẩn người 1,55–1,65 m (khuỷu tay trừ 17–19 cm).", "#166534"),
        ("[LƯU Ý] Chậu sâu 220 (+590):", "Người rửa cao >1,68 m nên nâng đá 830–850 đỡ mỏi.", "#b45309"),
        ("[ĐẠT] Tủ trên +1.460→2.200:", "Sâu 350 (lùi 260) tránh cụng đầu; giá bát 1.520/1.820.", "#166534"),
        ("[LƯU Ý] Hút mùi đáy +1.450:", "Sâu 460 cách bếp 623 hút khỏe; có thể nâng +1.480–1.500.", "#b45309"),
        ("[ĐẠT] Cột Lò & Tủ trên TL:", "Lò nướng +960, vi sóng +1.440, tủ trên TL tay +1.910.", "#166534"),
        ("[ĐẠT] Bếp mini & Giá bát T2:", "Đá +810, giá bát +1.220→1.700 nằm trọn vùng vàng.", "#166534"),
    ]
    for idx, (head_t, body_t, col_t) in enumerate(eval_lines):
        yy = (125.6 + idx * 8.8) * MM
        g1.draw_text(ctx, head_t, 218.6 * MM, yy, size_pt=4.7, bold=True, color=col_t, max_w_pt=70.8 * MM)
        g1.draw_text(ctx, body_t, 219.6 * MM, yy + 3.8 * MM, size_pt=4.4, bold=False, color="#1e293b", max_w_pt=69.8 * MM)

    # Khung tên A4 góc dưới phải (y = 178.2 .. 203.0 mm)
    tx, ty, tw, th = 217.0 * MM, 178.2 * MM, 74.0 * MM, 24.8 * MM
    g1.draw_rect_box(ctx, tx, ty, tw, th, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    g1.draw_line(ctx, tx, ty + 8.5 * MM, tx + tw, ty + 8.5 * MM, "#334155", 0.6)
    g1.draw_line(ctx, tx, ty + 16.5 * MM, tx + tw, ty + 16.5 * MM, "#334155", 0.6)
    g1.draw_text(ctx, "NHÀ 2 TẦNG LÔ GÓC VÁT 45°", tx + 2.0 * MM, ty + 4.4 * MM, size_pt=6.2, bold=True, color="#0f172a", max_w_pt=70.0 * MM)
    g1.draw_text(ctx, "Chi tiết Tủ kệ, Khu Bếp & Công thái học", tx + 2.0 * MM, ty + 7.4 * MM, size_pt=5.0, bold=False, color="#334155", max_w_pt=70.0 * MM)
    g1.draw_text(ctx, "Mã bản vẽ: KT-BEP-01  |  Khổ: A4 Ngang (1:40 / 1:52 / 1:70)", tx + 2.0 * MM, ty + 13.6 * MM, size_pt=5.1, bold=True, color="#0f766e", max_w_pt=70.0 * MM)
    g1.draw_text(ctx, f"NGÀY XUẤT: {g1.DATE_ONLY_STR}  ·  IN TỶ LỆ 100% (A4)", tx + 2.0 * MM, ty + 21.6 * MM, size_pt=5.4, bold=True, color="#b91c1c", max_w_pt=70.0 * MM)


def generate_all():
    surf_pdf = cairo.PDFSurface(PDF_OUT, PAGE_W, PAGE_H)
    draw_kitchen_sheet(cairo.Context(surf_pdf))
    surf_pdf.finish()
    print(f"PDF_KITCHEN_OK: {PDF_OUT} ({os.path.getsize(PDF_OUT):,} bytes)")

    tmp_svg = PDF_OUT.replace(".pdf", ".tmp.svg")
    surf_svg = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
    draw_kitchen_sheet(cairo.Context(surf_svg))
    surf_svg.finish()
    with open(tmp_svg, "r", encoding="utf-8") as sf:
        svg_txt = sf.read()
    os.remove(tmp_svg)
    svg_txt = re.sub(r"<\?xml[^>]*\?>", "", svg_txt).strip()
    svg_txt = svg_txt.replace(
        "<svg ",
        '<svg shape-rendering="geometricPrecision" text-rendering="geometricPrecision" ',
        1,
    )

    html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bản vẽ 2D Chi tiết Kích thước Tủ kệ &amp; Khu Bếp (KT-BEP-01)</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ font-family: Inter, system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 4px; }}
    .top {{ position: fixed; top: 6px; right: 10px; z-index: 30; display: inline-flex; flex-wrap: nowrap; align-items: center; gap: 3px; background: rgba(15,23,42,0.88); backdrop-filter: blur(4px); padding: 3px 6px; border-radius: 6px; border: 1px solid #334155; box-shadow: 0 2px 8px rgba(0,0,0,0.35); }}
    .btns {{ display: flex; gap: 3px; flex-wrap: nowrap; align-items: center; }}
    .btn {{ background: #0f766e; color: #fff; border: none; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; cursor: pointer; text-decoration: none; user-select: none; white-space: nowrap; line-height: 1.4; }}
    .btn:hover {{ background: #115e59; }}
    .btn-zoom {{ background: #334155; padding: 2px 5px; }}
    .btn-zoom:hover {{ background: #475569; }}
    .btn-pan {{ background: #334155; border: 1px solid #64748b; }}
    .btn-pan.active {{ background: #0d9488; border-color: #2dd4bf; color: #fff; }}
    .btn-pdf {{ background: #dc2626; }}
    .btn-pdf:hover {{ background: #b91c1c; }}
    .sheet-card {{ max-width: 1440px; margin: 0 auto; background: #fff; border-radius: 6px; box-shadow: 0 6px 18px rgba(0,0,0,0.4); padding: 3px; }}
    .sheet-scroll {{ width: 100%; max-height: calc(100vh - 16px); overflow: auto; border-radius: 4px; }}
    .sheet-scroll.pan-mode {{ cursor: grab; user-select: none; }}
    .sheet-scroll.pan-mode.grabbing {{ cursor: grabbing; }}
    .sheet-svg {{ display: inline-block; min-width: 100%; }}
    .sheet-svg svg {{ width: 100%; height: auto; display: block; }}
    @media print {{
      body {{ background: #fff; padding: 0; }}
      .top {{ display: none; }}
      .sheet-card {{ box-shadow: none; padding: 0; max-width: none; }}
      .sheet-scroll {{ max-height: none; overflow: visible; }}
    }}
  </style>
</head>
<body>
  <div class="top">
    <div class="btns">
      <button type="button" class="btn btn-zoom" id="btn-out" title="Thu nhỏ">➖</button>
      <button type="button" class="btn btn-zoom" id="btn-reset" title="Đặt lại 100%">100%</button>
      <button type="button" class="btn btn-zoom" id="btn-in" title="Phóng to">➕</button>
      <button type="button" class="btn btn-pan active" id="btn-pan" title="Bật/Tắt chế độ bàn tay kéo bản vẽ">✋ Pan</button>
      <a class="btn btn-pdf only-owner-download" href="Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf" download="Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf">⬇️ PDF</a>
      <button type="button" class="btn" onclick="window.print()">🖨️ In</button>
    </div>
  </div>
  <div class="sheet-card">
    <div id="sheet-scroll" class="sheet-scroll pan-mode">
      <div id="svg-wrap" class="sheet-svg">{svg_txt}</div>
    </div>
  </div>
  <script>
    (function() {{
      var zoom = 1.0;
      var panEnabled = true;
      var btnOut = document.getElementById('btn-out');
      var btnReset = document.getElementById('btn-reset');
      var btnIn = document.getElementById('btn-in');
      var btnPan = document.getElementById('btn-pan');
      var sc = document.getElementById('sheet-scroll');
      var wrap = document.getElementById('svg-wrap');

      var isRestoring = true, saveTimer = null;
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_bep_v1';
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
          zoom: zoom,
          panEnabled: panEnabled,
          scrollLeft: Math.round(sc.scrollLeft),
          scrollTop: Math.round(sc.scrollTop)
        }});
      }}
      function scheduleSave(delayMs) {{
        if (isRestoring) return;
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(saveStateNow, typeof delayMs === 'number' ? delayMs : 60);
      }}

      function applyZoom(newZoom) {{
        zoom = Math.max(0.5, Math.min(6.0, Math.round(newZoom * 100) / 100));
        btnReset.textContent = Math.round(zoom * 100) + '%';
        wrap.style.width = (zoom * 100) + '%';
        scheduleSave(60);
      }}
      window.__house3d2DZoom = {{
        getScale: function() {{ return zoom; }},
        setScaleAt: function(nextZ, scrollX, scrollY) {{
          zoom = Math.max(0.5, Math.min(6.0, Math.round(nextZ * 100) / 100));
          btnReset.textContent = Math.round(zoom * 100) + '%';
          wrap.style.width = (zoom * 100) + '%';
          sc.scrollLeft = Math.max(0, scrollX);
          sc.scrollTop = Math.max(0, scrollY);
        }},
        commit: function() {{ scheduleSave(80); }}
      }};

      btnIn.addEventListener('click', function() {{ applyZoom(zoom * 1.25); }});
      btnOut.addEventListener('click', function() {{ applyZoom(zoom / 1.25); }});
      btnReset.addEventListener('click', function() {{
        applyZoom(1.0);
        sc.scrollLeft = 0;
        sc.scrollTop = 0;
        saveStateNow();
      }});

      btnPan.addEventListener('click', function() {{
        panEnabled = !panEnabled;
        btnPan.classList.toggle('active', panEnabled);
        sc.classList.toggle('pan-mode', panEnabled);
        saveStateNow();
      }});

      sc.addEventListener('scroll', function() {{
        if (isRestoring) return;
        scheduleSave(60);
      }}, {{ passive: true }});

      var dragging = false, startX = 0, startY = 0, sLeft = 0, sTop = 0;
      sc.addEventListener('mousedown', function(e) {{
        if (!panEnabled || e.button !== 0) return;
        dragging = true;
        sc.classList.add('grabbing');
        startX = e.clientX;
        startY = e.clientY;
        sLeft = sc.scrollLeft;
        sTop = sc.scrollTop;
        e.preventDefault();
      }});
      window.addEventListener('mousemove', function(e) {{
        if (!dragging) return;
        sc.scrollLeft = sLeft - (e.clientX - startX);
        sc.scrollTop = sTop - (e.clientY - startY);
      }});
      window.addEventListener('mouseup', function() {{
        if (!dragging) return;
        dragging = false;
        sc.classList.remove('grabbing');
      }});

      window.addEventListener('wheel', function(e) {{
        if (e.ctrlKey) {{
          e.preventDefault();
          applyZoom(e.deltaY < 0 ? zoom * 1.15 : zoom / 1.15);
        }}
      }}, {{ passive: false }});

      window.addEventListener('keydown', function(e) {{
        if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && (e.key === 'r' || e.key === 'R'))) {{
          if (!isRestoring) saveStateNow();
        }}
      }}, true);
      window.addEventListener('beforeunload', function() {{ if (!isRestoring) saveStateNow(); }});
      window.addEventListener('pagehide', function() {{ if (!isRestoring) saveStateNow(); }});
      document.addEventListener('visibilitychange', function() {{
        if (document.visibilityState === 'hidden' && !isRestoring) saveStateNow();
      }});

      var saved = readViewState();
      if (saved && typeof saved === 'object') {{
        if (typeof saved.panEnabled === 'boolean') {{
          panEnabled = saved.panEnabled;
          btnPan.classList.toggle('active', panEnabled);
          sc.classList.toggle('pan-mode', panEnabled);
        }}
        if (typeof saved.zoom === 'number' && isFinite(saved.zoom)) {{
          zoom = Math.max(0.5, Math.min(6.0, Math.round(saved.zoom * 100) / 100));
          btnReset.textContent = Math.round(zoom * 100) + '%';
          wrap.style.width = (zoom * 100) + '%';
        }}
        var targetSL = Math.max(0, Number(saved.scrollLeft) || 0);
        var targetST = Math.max(0, Number(saved.scrollTop) || 0);
        sc.scrollLeft = targetSL;
        sc.scrollTop = targetST;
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
        requestAnimationFrame(function() {{
          requestAnimationFrame(function() {{
            if (!userInteracted) {{ sc.scrollLeft = targetSL; sc.scrollTop = targetST; }}
            isRestoring = false;
          }});
        }});
        if (document.readyState !== 'complete') {{
          window.addEventListener('load', function() {{
            if (!userInteracted) {{ sc.scrollLeft = targetSL; sc.scrollTop = targetST; }}
            isRestoring = false;
          }});
        }}
      }} else {{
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
    print(f"HTML_KITCHEN_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
