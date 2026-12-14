#!/usr/bin/env python3
"""
Xuất Hồ sơ 4 Bản vẽ Kỹ thuật Thi công 2D Tầng 1 — CHUẨN KHUNG GIẤY A4 NGANG THẬT 100% (297 × 210 mm, Tỷ lệ in 1:1 không bị thu nhỏ!):
  - File PDF tổng hợp 4 tờ A4: Ban_Ve_Thi_Cong_2D_Tang_1.pdf
  - 4 File PDF xuất lẻ từng bản vẽ A4 để gửi riêng từng đội thợ thi công:
      1) Ban_Ve_T1_01_Kien_Truc_He_Dam_Bep_WC.pdf  (KT-KC-01: Có Dấu mặt cắt A–A, Dim chi tiết tường/cửa WC1, Ký hiệu CAD thật!)
      2) Ban_Ve_T1_02_Duong_Ong_Cap_Thoat_Nuoc.pdf (CN-01: Phân 2 tầng ống không chạm nhau, Van tổng trong WC, Hộp bơm Vế 1, Vòi ngõ)
      3) Ban_Ve_T1_03_He_Thong_Dien_4_Cong_To.pdf  (ĐN-01: Tủ tổng B–4, DB-T1 63A tách 2 Lộ Bếp 40A 2×6.0 + 5 Ổ cắm Bếp từ 20A)
      4) Ban_Ve_T1_04_Mat_Cat_Chi_Tiet_Tu_Bep.pdf  (MC-01: Mặt cắt đứng A–A có tường gạch xây + Dim đủ Cửa PK, Cửa chính, Cửa ngách!)
  - Trình xem CAD 2D Vector 100% KHÔNG MỜ KHI ZOOM (Zoom tới 800% vẫn sắc nét tuyệt đối nhờ đổi kích thước Vector trực tiếp, không dùng CSS scale bitmap!):
      Ban_Ve_Thi_Cong_2D_Tang_1.html
"""
import datetime
import math
import os
import cairo

ROOT = os.path.dirname(os.path.abspath(__file__))
PDF_ALL_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_1.pdf")
SINGLE_PDFS = [
    os.path.join(ROOT, "Ban_Ve_T1_01_Kien_Truc_He_Dam_Bep_WC.pdf"),
    os.path.join(ROOT, "Ban_Ve_T1_02_Duong_Ong_Cap_Thoat_Nuoc.pdf"),
    os.path.join(ROOT, "Ban_Ve_T1_03_He_Thong_Dien_4_Cong_To.pdf"),
    os.path.join(ROOT, "Ban_Ve_T1_04_Mat_Cat_Chi_Tiet_Tu_Bep.pdf"),
]
HTML_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_1.html")

# KHUNG GIẤY CHUẨN ISO A4 NGANG THẬT 100% (297 × 210 mm) -> IN RA GIẤY A4 TỶ LỆ 100% SẮC NÉT, KHÔNG BỊ CO NHỎ!
MM = 72.0 / 25.4
PAGE_W = 297.0 * MM
PAGE_H = 210.0 * MM
FONT_FAMILY = "DejaVu Sans"

NOW_STR = datetime.datetime.now().strftime("%d/%m/%Y - %H:%M")
DATE_ONLY_STR = datetime.datetime.now().strftime("%d/%m/%Y")


def set_color(ctx, hex_str, alpha=1.0):
    h = hex_str.lstrip("#")
    r = int(h[0:2], 16) / 255.0
    g = int(h[2:4], 16) / 255.0
    b = int(h[4:6], 16) / 255.0
    ctx.set_source_rgba(r, g, b, alpha)


def draw_text(ctx, text, x_pt, y_pt, size_pt=7.5, bold=False, color="#0f172a", align="left", max_w_pt=None):
    if not text:
        return
    ctx.save()
    set_color(ctx, color)
    ctx.select_font_face(
        FONT_FAMILY,
        cairo.FONT_SLANT_NORMAL,
        cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL,
    )
    actual_size = size_pt
    ctx.set_font_size(actual_size)
    ext = ctx.text_extents(text)
    if max_w_pt is not None and ext.width > max_w_pt and ext.width > 0.1:
        actual_size = max(4.5, size_pt * (max_w_pt / ext.width) * 0.98)
        ctx.set_font_size(actual_size)
        ext = ctx.text_extents(text)
    dx = 0.0
    if align == "center":
        dx = -ext.width * 0.5 - ext.x_bearing
    elif align == "right":
        dx = -ext.width - ext.x_bearing
    ctx.move_to(x_pt + dx, y_pt)
    ctx.show_text(text)
    ctx.restore()


def draw_rect_box(ctx, x, y, w, h, fill=None, stroke="#0f172a", lw=0.9, dash=None, alpha=1.0):
    ctx.save()
    ctx.rectangle(x, y, w, h)
    if fill:
        set_color(ctx, fill, alpha)
        if stroke:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke:
        set_color(ctx, stroke, 1.0)
        ctx.set_line_width(lw)
        if dash:
            ctx.set_dash(dash)
        ctx.stroke()
    ctx.restore()


def draw_brick_hatch_rect(ctx, x, y, w, h, fill="#f8ebe6", hatch_color="#9a3412", stroke="#0f172a", lw=0.95, step=5.5):
    """Vẽ tường gạch xây có tô gạch chéo 45° chuẩn ký hiệu mặt cắt kỹ thuật TCVN!"""
    if w <= 0.2 or h <= 0.2:
        return
    draw_rect_box(ctx, x, y, w, h, fill=fill, stroke=None)
    ctx.save()
    ctx.rectangle(x, y, w, h)
    ctx.clip()
    set_color(ctx, hatch_color, 0.55)
    ctx.set_line_width(0.55)
    diag = w + h
    d = -h
    while d < diag:
        ctx.move_to(x + d, y + h)
        ctx.line_to(x + d + h, y)
        d += step
    ctx.stroke()
    ctx.restore()
    if stroke:
        draw_rect_box(ctx, x, y, w, h, fill=None, stroke=stroke, lw=lw)


def draw_round_rect(ctx, x, y, w, h, r, fill=None, stroke="#0f172a", lw=0.85, alpha=1.0):
    r = min(r, w * 0.5, h * 0.5)
    ctx.save()
    ctx.new_sub_path()
    ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi)
    ctx.close_path()
    if fill:
        set_color(ctx, fill, alpha)
        if stroke:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke:
        set_color(ctx, stroke)
        ctx.set_line_width(lw)
        ctx.stroke()
    ctx.restore()


def draw_ellipse(ctx, cx, cy, rx, ry, fill=None, stroke="#0f172a", lw=0.85, alpha=1.0):
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(rx, ry)
    ctx.arc(0, 0, 1.0, 0, math.pi * 2)
    ctx.restore()
    ctx.save()
    if fill:
        set_color(ctx, fill, alpha)
        if stroke:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke:
        set_color(ctx, stroke)
        ctx.set_line_width(lw)
        ctx.stroke()
    ctx.restore()


def draw_poly(ctx, pts, fill=None, stroke="#0f172a", lw=1.0, dash=None, close=True, alpha=1.0):
    ctx.save()
    ctx.move_to(pts[0][0], pts[0][1])
    for p in pts[1:]:
        ctx.line_to(p[0], p[1])
    if close:
        ctx.close_path()
    if fill:
        set_color(ctx, fill, alpha)
        if stroke:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke:
        set_color(ctx, stroke)
        ctx.set_line_width(lw)
        if dash:
            ctx.set_dash(dash)
        ctx.stroke()
    ctx.restore()


def draw_line(ctx, x1, y1, x2, y2, color="#0f172a", lw=0.9, dash=None):
    ctx.save()
    set_color(ctx, color)
    ctx.set_line_width(lw)
    if dash:
        ctx.set_dash(dash)
    ctx.move_to(x1, y1)
    ctx.line_to(x2, y2)
    ctx.stroke()
    ctx.restore()


def draw_circle(ctx, cx, cy, r, fill=None, stroke="#0f172a", lw=0.9, alpha=1.0):
    ctx.save()
    ctx.arc(cx, cy, r, 0, math.pi * 2)
    if fill:
        set_color(ctx, fill, alpha)
        if stroke:
            ctx.fill_preserve()
        else:
            ctx.fill()
    if stroke:
        set_color(ctx, stroke)
        ctx.set_line_width(lw)
        ctx.stroke()
    ctx.restore()


def draw_dim_h(ctx, x1, x2, y_line, label, color="#1d4ed8", tick_y_ref=None, font_pt=6.8):
    if tick_y_ref is not None:
        draw_line(ctx, x1, tick_y_ref, x1, y_line, color=color, lw=0.45, dash=[2, 1.6])
        draw_line(ctx, x2, tick_y_ref, x2, y_line, color=color, lw=0.45, dash=[2, 1.6])
    draw_line(ctx, x1, y_line, x2, y_line, color=color, lw=0.85)
    for xp in (x1, x2):
        draw_line(ctx, xp - 2.3, y_line + 2.3, xp + 2.3, y_line - 2.3, color=color, lw=1.05)
    mx = (x1 + x2) * 0.5
    tw = max(14.0, len(label) * (font_pt * 0.58))
    draw_rect_box(ctx, mx - tw * 0.5, y_line - font_pt - 1.6, tw, font_pt + 2.0, fill="#ffffff", stroke=None, alpha=0.92)
    draw_text(ctx, label, mx, y_line - 1.3, size_pt=font_pt, bold=True, color=color, align="center")


def draw_dim_v(ctx, x_line, y1, y2, label, color="#b91c1c", tick_x_ref=None, font_pt=6.8):
    if tick_x_ref is not None:
        draw_line(ctx, tick_x_ref, y1, x_line, y1, color=color, lw=0.45, dash=[2, 1.6])
        draw_line(ctx, tick_x_ref, y2, x_line, y2, color=color, lw=0.45, dash=[2, 1.6])
    draw_line(ctx, x_line, y1, x_line, y2, color=color, lw=0.85)
    for yp in (y1, y2):
        draw_line(ctx, x_line - 2.3, yp + 2.3, x_line + 2.3, yp - 2.3, color=color, lw=1.05)
    my = (y1 + y2) * 0.5
    ctx.save()
    ctx.translate(x_line - 3.6, my)
    ctx.rotate(-math.pi / 2)
    tw = max(14.0, len(label) * (font_pt * 0.58))
    draw_rect_box(ctx, -tw * 0.5, -font_pt - 0.6, tw, font_pt + 2.0, fill="#ffffff", stroke=None, alpha=0.92)
    draw_text(ctx, label, 0, -0.3, size_pt=font_pt, bold=True, color=color, align="center")
    ctx.restore()


def draw_leader_badge(ctx, target_x, target_y, box_x, box_y, text, bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=5.5):
    """Vẽ hộp nhãn mã hiệu dầm/cấu kiện đặt ở vùng trống kèm đường gióng mảnh + chấm tròn chỉ đúng vào cấu kiện (0% đè lên bậc thang!)."""
    tw = len(text) * (size_pt * 0.64) + 7.5
    th = size_pt + 3.2
    # Điểm nối từ mép hộp gần nhất tới điểm đặt cấu kiện
    dx = target_x - box_x
    dy = target_y - box_y
    sx = box_x + (tw * 0.5 if dx > tw * 0.35 else (-tw * 0.5 if dx < -tw * 0.35 else 0.0))
    sy = box_y - 2.2 + (th * 0.5 if abs(dx) <= tw * 0.35 and dy > 0 else (-th * 0.5 if abs(dx) <= tw * 0.35 and dy < 0 else 0.0))
    draw_line(ctx, sx, sy, target_x, target_y, color=stroke, lw=0.75)
    draw_circle(ctx, target_x, target_y, 1.5, fill=stroke, stroke=stroke, lw=0.5)
    draw_rect_box(ctx, box_x - tw * 0.5, box_y - th + 1.8, tw, th, fill=bg, stroke=stroke, lw=0.7)
    draw_text(ctx, text, box_x, box_y - 0.2, size_pt=size_pt, bold=True, color=fg, align="center")


def draw_section_cut_marker_AA(ctx, tr):
    """Vẽ Dấu mặt cắt A–A chuẩn TCVN trên mặt bằng KT-KC-01 kèm mũi tên chỉ chiều nhìn hình chiếu đứng (nhìn về Trục B -> khớp tờ MC-01)!"""
    z_cut = 3.10
    x_left_pt, y_cut = tr.pt(-0.55, z_cut)
    x_right_pt, _ = tr.pt(11.35, z_cut)

    # Đường nét gạch chấm mảnh chỉ mặt phẳng cắt dọc A-A xuyên qua nhà
    draw_line(ctx, x_left_pt, y_cut, x_right_pt, y_cut, color="#be123c", lw=0.85, dash=[8, 2.5, 1.8, 2.5])

    for bx, side_sgn in [(x_left_pt, 1), (x_right_pt, -1)]:
        # Thanh nét đậm đầu vết cắt + mũi tên hướng nhìn lên trên (-Z: nhìn thẳng vào mặt tường Trục B, Cầu thang & Cửa chính như Tờ MC-01!)
        draw_line(ctx, bx, y_cut, bx + side_sgn * 13.0, y_cut, color="#be123c", lw=2.3)
        draw_line(ctx, bx, y_cut + 2.0, bx, y_cut - 13.0, color="#be123c", lw=1.6)
        # Đầu mũi tên hướng lên (-Z)
        draw_poly(
            ctx,
            [(bx, y_cut - 15.5), (bx - 3.4, y_cut - 9.0), (bx + 3.4, y_cut - 9.0)],
            fill="#be123c",
            stroke="#be123c",
            lw=0.6,
        )
        cx_b = bx - side_sgn * 8.0
        draw_circle(ctx, cx_b, y_cut - 4.0, 7.2, fill="#fff1f2", stroke="#be123c", lw=1.3)
        draw_text(ctx, "A", cx_b, y_cut - 1.0, size_pt=8.4, bold=True, color="#be123c", align="center")

    # Ghi chú rõ tên mặt cắt & hướng chiếu ở vùng trống Phòng khách
    mx, _ = tr.pt(8.25, z_cut)
    draw_rect_box(ctx, mx - 54, y_cut - 9.2, 108, 8.2, fill="#fff1f2", stroke="#be123c", lw=0.65, alpha=0.94)
    draw_text(ctx, "▲ HƯỚNG NHÌN MẶT CẮT ĐỨNG A–A (XEM TỜ MC-01)", mx, y_cut - 3.0, size_pt=5.4, bold=True, color="#be123c", align="center")


def draw_a4_frame_and_header(ctx, sheet_code, sheet_title, sheet_sub, page_idx, total_pages=4):
    """Khung bản vẽ chuẩn ISO A4 Ngang (297 × 210 mm) — In 100% vừa khít giấy A4 sắc nét!"""
    draw_rect_box(ctx, 4.5 * MM, 4.5 * MM, 288.0 * MM, 201.0 * MM, fill="#ffffff", stroke="#0f172a", lw=1.4)
    draw_rect_box(ctx, 6.0 * MM, 6.0 * MM, 285.0 * MM, 198.0 * MM, fill=None, stroke="#334155", lw=0.65)

    # Ô Ngày xuất góc trên bên trái (6..82 mm)
    draw_rect_box(ctx, 7.5 * MM, 7.5 * MM, 74.0 * MM, 10.5 * MM, fill="#fef2f2", stroke="#dc2626", lw=1.0)
    draw_text(ctx, f"NGÀY XUẤT: {NOW_STR}", 9.2 * MM, 12.1 * MM, size_pt=7.6, bold=True, color="#b91c1c", max_w_pt=70.5 * MM)
    draw_text(ctx, "KHỔ GIẤY CHUẨN A4 NGANG (297×210 mm · IN TỶ LỆ 1:1)", 9.2 * MM, 16.3 * MM, size_pt=5.6, bold=True, color="#7f1d1d", max_w_pt=70.5 * MM)

    # Tiêu đề chính tờ bản vẽ A4 (84..262 mm)
    draw_text(ctx, sheet_title, 84.0 * MM, 12.2 * MM, size_pt=9.6, bold=True, color="#0f172a", max_w_pt=177.0 * MM)
    draw_text(ctx, sheet_sub, 84.0 * MM, 16.6 * MM, size_pt=6.5, bold=False, color="#334155", max_w_pt=177.0 * MM)

    # Ô Mã hiệu góc trên bên phải (264..289.5 mm)
    draw_rect_box(ctx, 263.5 * MM, 7.5 * MM, 26.0 * MM, 10.5 * MM, fill="#0f172a", stroke="#0f172a", lw=0.9)
    draw_text(ctx, sheet_code, 276.5 * MM, 12.6 * MM, size_pt=8.8, bold=True, color="#ffffff", align="center", max_w_pt=24.0 * MM)
    draw_text(ctx, f"TỜ {page_idx:02d}/{total_pages:02d} (A4)", 276.5 * MM, 16.5 * MM, size_pt=5.8, bold=True, color="#cbd5e1", align="center")

    draw_line(ctx, 6.0 * MM, 19.3 * MM, 291.0 * MM, 19.3 * MM, color="#64748b", lw=0.7)


def draw_a4_bottom_strip(ctx, sheet_code, sheet_title, col1_title, col1_lines, col2_title, col2_lines, bg1="#fffbeb", bd1="#d97706", bg2="#f8fafc", bd2="#0f766e"):
    """Dải bảng thông số kỹ thuật 2 cột + Khung tên chuẩn A4 ở phần dưới trang (y = 153 -> 202.5 mm), nhường trọn 100% chiều ngang A4 cho Mặt bằng to rõ!"""
    y_top = 153.5 * MM
    h_box = 49.0 * MM
    draw_line(ctx, 6.0 * MM, 152.0 * MM, 291.0 * MM, 152.0 * MM, color="#94a3b8", lw=0.65)

    # Cột 1 (7.5 -> 109.5 mm, rộng 102 mm)
    x1, w1 = 7.5 * MM, 102.0 * MM
    draw_rect_box(ctx, x1, y_top, w1, h_box, fill=bg1, stroke=bd1, lw=0.85)
    draw_text(ctx, col1_title, x1 + 2.0 * MM, y_top + 4.3 * MM, size_pt=6.8, bold=True, color="#0f172a", max_w_pt=98.0 * MM)
    for idx, line in enumerate(col1_lines[:7]):
        c_txt = "#b91c1c" if line.startswith("★") else "#1e293b"
        draw_text(ctx, line, x1 + 2.0 * MM, y_top + (9.3 + idx * 5.7) * MM, size_pt=6.0, bold=True, color=c_txt, max_w_pt=98.0 * MM)

    # Cột 2 (111.0 -> 213.0 mm, rộng 102 mm)
    x2, w2 = 111.0 * MM, 102.0 * MM
    draw_rect_box(ctx, x2, y_top, w2, h_box, fill=bg2, stroke=bd2, lw=0.85)
    draw_text(ctx, col2_title, x2 + 2.0 * MM, y_top + 4.3 * MM, size_pt=6.8, bold=True, color="#0f172a", max_w_pt=98.0 * MM)
    for idx, line in enumerate(col2_lines[:7]):
        c_txt = "#b91c1c" if line.startswith("★") else "#1e293b"
        draw_text(ctx, line, x2 + 2.0 * MM, y_top + (9.3 + idx * 5.7) * MM, size_pt=6.0, bold=True, color=c_txt, max_w_pt=98.0 * MM)

    # Khung tên kỹ thuật A4 góc dưới phải (214.5 -> 289.5 mm, rộng 75 mm)
    tx, tw = 214.5 * MM, 75.0 * MM
    draw_rect_box(ctx, tx, y_top, tw, h_box, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    for dy in (11.5, 23.0, 36.0):
        draw_line(ctx, tx, y_top + dy * MM, tx + tw, y_top + dy * MM, "#334155", 0.6)
    draw_text(ctx, "NHÀ 2 TẦNG LÔ GÓC VÁT 45°", tx + 2.0 * MM, y_top + 5.2 * MM, size_pt=7.2, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Đất: 12.000 × 4.310 mm · Cao T1: 3.600 mm", tx + 2.0 * MM, y_top + 9.6 * MM, size_pt=5.8, bold=True, color="#334155", max_w_pt=71.0 * MM)
    draw_text(ctx, sheet_title, tx + 2.0 * MM, y_top + 16.5 * MM, size_pt=6.2, bold=True, color="#0f766e", max_w_pt=71.0 * MM)
    draw_text(ctx, f"Mã bản vẽ: {sheet_code}  |  Khổ chuẩn: A4 Ngang", tx + 2.0 * MM, y_top + 21.0 * MM, size_pt=6.0, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Tỷ lệ Mặt bằng: ~1:50 (19,0 mm = 1,0 m)", tx + 2.0 * MM, y_top + 28.2 * MM, size_pt=6.0, bold=True, color="#1d4ed8", max_w_pt=71.0 * MM)
    draw_text(ctx, "Đơn vị kích thước trên bản vẽ: mm", tx + 2.0 * MM, y_top + 33.6 * MM, size_pt=5.8, bold=True, color="#334155", max_w_pt=71.0 * MM)
    draw_text(ctx, f"NGÀY XUẤT HỒ SƠ: {DATE_ONLY_STR}", tx + 2.0 * MM, y_top + 41.5 * MM, size_pt=6.5, bold=True, color="#b91c1c", max_w_pt=71.0 * MM)
    draw_text(ctx, "Bản vẽ thi công đồng bộ Mô hình 3D", tx + 2.0 * MM, y_top + 46.5 * MM, size_pt=5.6, bold=True, color="#475569", max_w_pt=71.0 * MM)


class PlanTransform:
    """Mặt bằng căn lề chuẩn A4 Ngang (ox=32.5mm, oy=46.8mm, scale=18.4 mm/m -> không chạm khung viền trái và tiêu đề trên)!"""
    def __init__(self, ox_mm=32.5, oy_mm=46.8, scale_mm_per_m=18.4):
        self.ox = ox_mm * MM
        self.oy = oy_mm * MM
        self.s = scale_mm_per_m * MM

    def pt(self, xm, zm):
        return (self.ox + xm * self.s, self.oy + zm * self.s)

    def len(self, m):
        return m * self.s


def draw_base_grid_and_columns(ctx, tr, show_balcony_line=True):
    axes_x = [("1", 0.11), ("2", 4.23), ("3", 7.18), ("4", 11.17)]
    axes_z = [("B", 0.11), ("A", 4.20)]

    for aid, ax in axes_x:
        x1, y1 = tr.pt(ax, -0.58)
        x2, y2 = tr.pt(ax, 5.26)
        draw_line(ctx, x1, y1, x2, y2, color="#2563eb", lw=0.55, dash=[7, 2.5, 1.8, 2.5])
        for yb in (y1 - 6.6, y2 + 6.6):
            draw_circle(ctx, x1, yb, 6.6, fill="#eff6ff", stroke="#1d4ed8", lw=1.0)
            draw_text(ctx, aid, x1, yb + 2.6, size_pt=7.4, bold=True, color="#1d4ed8", align="center")

    for zid, az in axes_z:
        x1, y1 = tr.pt(-0.56, az)
        x2, y2 = tr.pt(12.42, az)
        draw_line(ctx, x1, y1, x2, y2, color="#dc2626", lw=0.55, dash=[7, 2.5, 1.8, 2.5])
        for xb in (x1 - 6.6, x2 + 6.6):
            draw_circle(ctx, xb, y1, 6.6, fill="#fef2f2", stroke="#b91c1c", lw=1.0)
            draw_text(ctx, zid, xb, y1 + 2.6, size_pt=7.4, bold=True, color="#b91c1c", align="center")

    y_ref_top = tr.pt(0, 0)[1]
    y_d1 = tr.pt(0, -0.92)[1]
    y_d2 = tr.pt(0, -1.26)[1]
    draw_dim_h(ctx, tr.pt(0.11, 0)[0], tr.pt(4.23, 0)[0], y_d1, "4.120", "#1d4ed8", y_ref_top, 6.6)
    draw_dim_h(ctx, tr.pt(4.23, 0)[0], tr.pt(7.18, 0)[0], y_d1, "2.950", "#1d4ed8", y_ref_top, 6.6)
    draw_dim_h(ctx, tr.pt(7.18, 0)[0], tr.pt(11.17, 0)[0], y_d1, "3.990", "#1d4ed8", y_ref_top, 6.6)
    draw_dim_h(ctx, tr.pt(11.17, 0)[0], tr.pt(12.00, 0)[0], y_d1, "830", "#1d4ed8", y_ref_top, 6.6)
    draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(12.00, 0)[0], y_d2, "TỔNG CHIỀU DÀI ĐẤT: 12.000 mm", "#0f172a", y_ref_top, 7.0)

    x_ref_left = tr.pt(0, 0)[0]
    x_d1 = tr.pt(-0.88, 0)[0]
    x_d2 = tr.pt(-1.26, 0)[0]
    draw_dim_v(ctx, x_d1, tr.pt(0, 0.11)[1], tr.pt(0, 4.20)[1], "4.090 (B-A)", "#b91c1c", x_ref_left, 6.5)
    if show_balcony_line:
        draw_dim_v(ctx, x_d1, tr.pt(0, 4.31)[1], tr.pt(0, 5.21)[1], "BC 900", "#047857", x_ref_left, 6.2)
    draw_dim_v(ctx, x_d2, tr.pt(0, 0.00)[1], tr.pt(0, 4.31)[1], "PHỦ BÌ T1: 4.310", "#0f172a", x_ref_left, 6.8)

    if show_balcony_line:
        balc_pts = [tr.pt(0, 4.31), tr.pt(0, 5.21), tr.pt(8.36, 5.21), tr.pt(12.00, 1.57), tr.pt(12.00, 0.30)]
        draw_poly(ctx, balc_pts, fill=None, stroke="#059669", lw=0.8, dash=[4, 2.5], close=False)
        # 3 Cột trụ góc Ban công T2
        for px_b, pz_b in [(0.14, 5.13), (8.32, 5.13), (11.88, 1.57)]:
            bx_p, by_p = tr.pt(px_b - 0.08, pz_b - 0.08)
            draw_rect_box(ctx, bx_p, by_p, tr.len(0.16), tr.len(0.16), fill="#dcfce7", stroke="#047857", lw=0.9)


def draw_t1_walls_and_columns(ctx, tr, wall_fill="#cbd5e1", show_wc_detail_dims=True):
    # Đa giác sàn Tầng 1 liền khối (không khoét lõm rãnh xe máy; dốc xe máy 250 mm làm LỒI thẳng mũi bậc tam cấp)
    f1_poly = [
        tr.pt(0, 0), tr.pt(12.00, 0), tr.pt(12.00, 0.30),
        tr.pt(11.268, 1.032), tr.pt(10.674, 0.438),
        tr.pt(8.128, 2.984), tr.pt(8.722, 3.578),
        tr.pt(7.99, 4.31), tr.pt(0, 4.31),
    ]
    draw_poly(ctx, f1_poly, fill="#ffffff", stroke="#334155", lw=0.95)

    # Chỉ giới mặt tiền vát 45° + Tam cấp đối xứng 2 bên (2×1.180) + Dốc xe máy LỒI 250 mm ở chính giữa + 2 Bệ cây gọn 400×420 + Cửa cuốn hạ kín 100%!
    p_b1 = tr.pt(7.99, 4.31)
    p_b2 = tr.pt(12.00, 0.30)
    draw_line(ctx, p_b1[0], p_b1[1], p_b2[0], p_b2[1], color="#dc2626", lw=1.1, dash=[5, 2])
    cx_f, cz_f = 9.995, 2.305
    u_par = (1.0 / math.sqrt(2), -1.0 / math.sqrt(2))
    u_in = (-1.0 / math.sqrt(2), -1.0 / math.sqrt(2))

    def f_pt(s_par, d_in):
        return tr.pt(cx_f + s_par * u_par[0] + d_in * u_in[0], cz_f + s_par * u_par[1] + d_in * u_in[1])

    # 2 Vế Tam cấp đối xứng trái (-1.31..-0.13) & phải (+0.13..+1.31) nằm gọn sau cửa cuốn (d_in = 0.10 -> 0.84)
    for s0, s1 in [(-1.31, -0.13), (0.13, 1.31)]:
        for step_i in range(3):
            d0 = 0.10 + step_i * 0.25
            d1 = 0.10 + (step_i + 1) * 0.25
            draw_poly(ctx, [f_pt(s0, d0), f_pt(s1, d0), f_pt(s1, d1), f_pt(s0, d1)], fill="#e2e8f0" if step_i % 2 == 0 else "#cbd5e1", stroke="#1e293b", lw=0.7)

    # Dốc dắt xe máy LỒI rộng đúng 250 mm ở CHÍNH GIỮA (-0.125 .. +0.125, nhô nhẹ 6cm từ d_in = -0.06 lên bằng mặt sàn d_in = 0.85)
    draw_poly(ctx, [f_pt(-0.125, -0.06), f_pt(0.125, -0.06), f_pt(0.125, 0.85), f_pt(-0.125, 0.85)], fill="#fde68a", stroke="#b45309", lw=0.9)

    # 2 Bệ chậu cây gọn 400×420 mm + Cây cảnh dáng cao hai góc trong cửa cuốn (±1.53)
    for sp_c in (-1.53, 1.53):
        draw_poly(ctx, [f_pt(sp_c - 0.20, 0.39), f_pt(sp_c + 0.20, 0.39), f_pt(sp_c + 0.20, 0.81), f_pt(sp_c - 0.20, 0.81)], fill="#dcfce7", stroke="#15803d", lw=0.8)
        px_t, py_t = f_pt(sp_c, 0.60)
        draw_circle(ctx, px_t, py_t, tr.len(0.16), fill="#86efac", stroke="#166534", lw=0.8)

    # Tường gạch bao Tầng 1
    x0, y0 = tr.pt(0, 0)
    draw_brick_hatch_rect(ctx, x0, y0, tr.len(12.00), tr.len(0.14), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, x0, y0, tr.len(0.14), tr.len(4.31), fill=wall_fill, stroke="#0f172a", lw=1.0)
    for wx1, wx2 in [(0.14, 0.86), (1.86, 3.20), (4.00, 4.80), (6.60, 7.99)]:
        px, py = tr.pt(wx1, 4.09)
        draw_brick_hatch_rect(ctx, px, py, tr.len(wx2 - wx1), tr.len(0.22), fill=wall_fill, stroke="#0f172a", lw=1.0)
    for s_a, s_b in [(-2.84, -1.80), (1.80, 2.84)]:
        w_pts = [f_pt(s_a, 0.0), f_pt(s_b, 0.0), f_pt(s_b, 0.22), f_pt(s_a, 0.22)]
        draw_poly(ctx, w_pts, fill=wall_fill, stroke="#0f172a", lw=1.0)

    # Tường gạch ngăn WC Tầng 1 (lọt lòng 1.400 × 1.160 mm; đố tường 280 + Cửa WC 680 + đố tường 200 = 1.160!)
    draw_brick_hatch_rect(ctx, *tr.pt(0.14, 1.30), tr.len(1.51), tr.len(0.11), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, *tr.pt(1.54, 0.14), tr.len(0.11), tr.len(0.28), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, *tr.pt(1.54, 1.10), tr.len(0.11), tr.len(0.31), fill=wall_fill, stroke="#0f172a", lw=1.0)
    # Gờ đá Granite chắn nước cao 45 mm tại ngưỡng cửa WC1 (z = 0.42 -> 1.10 = 680 mm)
    draw_rect_box(ctx, *tr.pt(1.53, 0.42), tr.len(0.13), tr.len(0.68), fill="#cbd5e1", stroke="#475569", lw=0.85)

    # CHUỖI DIM KÍCH THƯỚC CHI TIẾT TƯỜNG & CỬA NHÀ VỆ SINH TẦNG 1 (Đặt phía trên Trục B để không đè vào Tủ lạnh SBS!)
    if show_wc_detail_dims:
        # 1) Chuỗi dim ngang tường WC1: 140 (tường) + 1.400 (lọt lòng WC1) + 110 (tường) = 1.650
        y_wc_ref = tr.pt(0, 0.00)[1]
        draw_dim_h(ctx, tr.pt(0.14, 0)[0], tr.pt(1.54, 0)[0], tr.pt(0, -0.26)[1], "WC1: 1.400", "#c2410c", y_wc_ref, 5.5)
        # 2) Chuỗi dim dọc chi tiết vách cửa WC1: 280 (đố tường) + 680 (Cửa WC1) + 200 (đố tường) = 1.160 (lọt lòng)
        x_wc_v1 = tr.pt(2.04, 0)[0]
        x_wc_v2 = tr.pt(2.44, 0)[0]
        x_wc_ref = tr.pt(1.65, 0)[0]
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 0.14)[1], tr.pt(0, 0.42)[1], "280", "#c2410c", x_wc_ref, 5.6)
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 0.42)[1], tr.pt(0, 1.10)[1], "Cửa 680", "#0369a1", x_wc_ref, 5.8)
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 1.10)[1], tr.pt(0, 1.30)[1], "200", "#c2410c", x_wc_ref, 5.6)
        draw_dim_v(ctx, x_wc_v2, tr.pt(0, 0.14)[1], tr.pt(0, 1.30)[1], "WC1: 1.160", "#9a3412", x_wc_ref, 6.0)

    # Cửa sổ Bếp (1.000×500), Cửa ngách Bếp (800×2.200), Cửa sổ Phòng khách (1.800×1.300)
    draw_rect_box(ctx, *tr.pt(0.86, 4.09), tr.len(1.00), tr.len(0.22), fill="#bae6fd", stroke="#0284c7", lw=1.0)
    draw_line(ctx, *tr.pt(0.86, 4.18), *tr.pt(1.40, 4.18), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(1.32, 4.22), *tr.pt(1.86, 4.22), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(0.88, 4.12), *tr.pt(1.84, 4.12), "#1e293b", 0.9, dash=[2, 2])

    hx, hy = tr.pt(4.00, 4.31)
    draw_line(ctx, hx, hy, hx, hy + tr.len(0.80), "#b45309", 1.5)
    ctx.save()
    set_color(ctx, "#d97706")
    ctx.set_line_width(0.75)
    ctx.set_dash([3, 2])
    ctx.arc(hx, hy, tr.len(0.80), math.pi * 0.5, math.pi)
    ctx.stroke()
    ctx.restore()

    draw_rect_box(ctx, *tr.pt(4.80, 4.09), tr.len(1.80), tr.len(0.22), fill="#bae6fd", stroke="#0284c7", lw=1.0)
    for xm in (5.40, 6.00):
        draw_line(ctx, *tr.pt(xm, 4.09), *tr.pt(xm, 4.31), "#0284c7", 0.9)
    draw_line(ctx, *tr.pt(4.80, 4.20), *tr.pt(6.60, 4.20), "#0369a1", 1.2)

    # Cửa nhôm kính NVS tận dụng WC1 (680 × 1.980 mm)
    wx_h, wy_h = tr.pt(1.65, 0.42)
    draw_line(ctx, wx_h, wy_h, wx_h + tr.len(0.68), wy_h, "#334155", 1.6)
    ctx.save()
    set_color(ctx, "#475569")
    ctx.set_line_width(0.75)
    ctx.set_dash([2.5, 2])
    ctx.arc(wx_h, wy_h, tr.len(0.68), 0, math.pi * 0.5)
    ctx.stroke()
    ctx.restore()

    # Mặt Cửa cuốn tự động ngoài cùng (d_in = 0.048, che kín 100% tam cấp, rãnh xe máy 250 & 2 bệ cây!) + Cửa kính trượt trong (d_in = 0.85)
    sc1 = f_pt(-1.80, 0.048)
    sc2 = f_pt(1.80, 0.048)
    draw_line(ctx, sc1[0], sc1[1], sc2[0], sc2[1], "#0f766e", 1.8, dash=[4, 2])
    gd1 = f_pt(-1.80, 0.85)
    gd2 = f_pt(1.80, 0.85)
    draw_line(ctx, gd1[0], gd1[1], gd2[0], gd2[1], "#0284c7", 1.9)

    # RÈM NHỰA PVC TRONG SUỐT KÉO XẾP NGĂN LẠNH ĐIỀU HÒA & MÙI BẾP DƯỚI ĐÁY DẦM DC2 TRỤC 2 (x = 4.21, z = 0.225 -> 4.085)
    pvc_p1 = tr.pt(4.21, 0.23)
    pvc_p2 = tr.pt(4.21, 4.08)
    draw_line(ctx, pvc_p1[0], pvc_p1[1], pvc_p2[0], pvc_p2[1], "#0891b2", 2.0, dash=[3.5, 2.0])

    cols = [
        ("C1", 0.11, 0.11), ("C2", 0.11, 4.20),
        ("C3", 4.23, 0.11), ("C4", 4.23, 4.20),
        ("C5", 7.18, 0.11), ("C6", 7.18, 4.20),
        ("C7", 11.17, 0.11),
    ]
    for cid, cx, cz in cols:
        px, py = tr.pt(cx - 0.11, cz - 0.11)
        draw_rect_box(ctx, px, py, tr.len(0.22), tr.len(0.22), fill="#1e293b", stroke="#0f172a", lw=1.0)
        tx, ty = tr.pt(cx, cz - 0.17)
        draw_text(ctx, cid, tx, ty, size_pt=6.4, bold=True, color="#0f172a", align="center")


def draw_staircase_21(ctx, tr):
    x0, w, gap, x1 = 4.34, 0.90, 0.06, 6.20
    cx = 5.27
    z0, lz = 0.14, 1.04
    tread = 0.220
    xf2 = x0 + w + gap
    draw_rect_box(ctx, *tr.pt(x0, z0), tr.len(x1 - x0), tr.len(lz - z0), fill="#fefce8", stroke="#334155", lw=0.9)
    z_ray30 = lz - (cx - x0) * math.tan(math.pi / 6)
    dx_ray60 = (lz - z0) / math.tan(math.pi / 3)
    for target in [(x0, lz), (x0, z_ray30), (cx - dx_ray60, z0), (cx, z0), (cx + dx_ray60, z0), (x1, z_ray30), (x1, lz)]:
        draw_line(ctx, *tr.pt(cx, lz), *tr.pt(*target), "#475569", 0.7)

    # Các bậc thẳng Vế 1 (1..7) và Vế 2 (14..20)
    for i in range(7):
        zb1 = lz + (6 - i) * tread
        draw_rect_box(ctx, *tr.pt(x0, zb1), tr.len(w), tr.len(tread), fill="#f8fafc", stroke="#475569", lw=0.7)
        zb2 = lz + i * tread
        draw_rect_box(ctx, *tr.pt(xf2, zb2), tr.len(w), tr.len(tread), fill="#f8fafc", stroke="#475569", lw=0.7)

    # Đường mũi tên hướng đi lên đặt lệch mép ngoài (x0+0.20 -> chiếu nghỉ -> xf2+0.70) để KHÔNG cắt ngang qua chữ số bậc!
    climb_pts = [tr.pt(x0 + 0.20, 2.52), tr.pt(x0 + 0.20, 0.68), tr.pt(xf2 + 0.70, 0.68), tr.pt(xf2 + 0.70, 2.48)]
    draw_poly(ctx, climb_pts, fill=None, stroke="#059669", lw=0.95, close=False)
    ax_end, ay_end = tr.pt(xf2 + 0.70, 2.52)
    draw_poly(ctx, [(ax_end, ay_end), (ax_end - 2.3, ay_end - 4.2), (ax_end + 2.3, ay_end - 4.2)], fill="#059669", stroke="#059669", lw=0.5)

    # Vẽ nền tròn trắng sạch dưới toàn bộ 20 số bậc (1..20) giúp chữ số luôn nổi bật 100%, không bị nét bậc hay đường điện cắt qua!
    for i in range(7):
        zb1 = lz + (6 - i) * tread
        nx1, ny1 = tr.pt(x0 + 0.50, zb1 + 0.11)
        draw_circle(ctx, nx1, ny1, 3.6, fill="#ffffff", stroke=None, alpha=0.94)
        draw_text(ctx, str(i + 1), nx1, ny1 + 1.9, size_pt=5.5, bold=True, color="#0f172a", align="center")

        zb2 = lz + i * tread
        nx2, ny2 = tr.pt(xf2 + 0.40, zb2 + 0.11)
        draw_circle(ctx, nx2, ny2, 3.8, fill="#ffffff", stroke=None, alpha=0.94)
        draw_text(ctx, str(14 + i), nx2, ny2 + 1.9, size_pt=5.5, bold=True, color="#0f172a", align="center")

    w_centers = [(4.64, 0.86), (4.68, 0.50), (5.06, 0.42), (5.48, 0.42), (5.86, 0.50), (5.90, 0.86)]
    for wi, (wx, wz) in enumerate(w_centers):
        wnx, wny = tr.pt(wx, wz)
        draw_circle(ctx, wnx, wny, 3.7, fill="#fefce8", stroke=None, alpha=0.94)
        draw_text(ctx, str(8 + wi), wnx, wny + 1.9, size_pt=5.5, bold=True, color="#b45309", align="center")

    draw_text(ctx, "THANG 21 BẬC (1.860 · Vế 2: 2,05→3,3m)", *tr.pt(5.38, 2.93), size_pt=5.4, bold=True, color="#047857", align="center")


def draw_realistic_cad_sanitary_and_kitchen(ctx, tr, show_loose_furniture=True):
    """Vẽ HÌNH DÁNG THẬT CHUẨN KÝ HIỆU KIẾN TRÚC CAD 1:1 cho Bồn cầu 1 khối, Vòi xịt, Lô giấy, Chậu Lavabo cong chữ D, Vòi sen & Chậu rửa bát đôi!"""
    # 1) BỒN CẦU SỨ 1 KHỐI TỶ LỆ THẬT (x=0.60, z=0.15 -> dài 0,68m, rộng 0,38m): Két nước bo góc + 2 nút xả + Cổ eo + Bầu bệt Oval + Vành trong + Lỗ thoát!
    # Cổ eo nối két và bầu bệt
    draw_poly(
        ctx,
        [tr.pt(0.45, 0.33), tr.pt(0.75, 0.33), tr.pt(0.78, 0.54), tr.pt(0.42, 0.54)],
        fill="#ffffff",
        stroke="#0369a1",
        lw=0.85,
    )
    # Két nước sứ bo tròn góc (380 × 185 mm) + Nút nhấn xả đôi Inox
    tx_k, ty_k = tr.pt(0.41, 0.155)
    draw_round_rect(ctx, tx_k, ty_k, tr.len(0.38), tr.len(0.185), tr.len(0.045), fill="#f8fafc", stroke="#0369a1", lw=0.95)
    draw_ellipse(ctx, *tr.pt(0.60, 0.248), tr.len(0.042), tr.len(0.024), fill="#e2e8f0", stroke="#0f172a", lw=0.65)
    draw_line(ctx, *tr.pt(0.60, 0.226), *tr.pt(0.60, 0.270), "#0f172a", 0.6)
    # Bầu bệt Oval thực tế + Vành lòng phễu Oval + Rốn nước
    draw_ellipse(ctx, *tr.pt(0.60, 0.575), tr.len(0.188), tr.len(0.245), fill="#ffffff", stroke="#0369a1", lw=1.0)
    draw_ellipse(ctx, *tr.pt(0.60, 0.585), tr.len(0.132), tr.len(0.182), fill="#f0f9ff", stroke="#0284c7", lw=0.8)
    draw_ellipse(ctx, *tr.pt(0.60, 0.555), tr.len(0.052), tr.len(0.068), fill="#bae6fd", stroke="#0369a1", lw=0.65)
    # Vòi xịt vệ sinh cầm tay cạnh phải người ngồi (x=0.36, z=0.22) + Hộp lô cuốn giấy Inox trên vách trái (x=0.145, z=0.52)
    draw_round_rect(ctx, *tr.pt(0.33, 0.17), tr.len(0.055), tr.len(0.09), tr.len(0.015), fill="#e2e8f0", stroke="#334155", lw=0.7)
    draw_rect_box(ctx, *tr.pt(0.145, 0.45), tr.len(0.095), tr.len(0.135), fill="#f8fafc", stroke="#475569", lw=0.75)

    # 2) CHẬU RỬA MẶT LAVABO SỨ CONG CHỮ D ĐÚNG VỊ TRÍ THẬT (x=1.22, z=0.15, rộng 430 × sâu 350 mm) + Vòi gật gù + Rốn thoát tròn!
    lx0, ly0 = tr.pt(1.005, 0.155)
    lw_pt, ld_pt = tr.len(0.43), tr.len(0.35)
    ctx.save()
    ctx.move_to(lx0, ly0)
    ctx.line_to(lx0 + lw_pt, ly0)
    ctx.line_to(lx0 + lw_pt, ly0 + ld_pt * 0.45)
    ctx.curve_to(lx0 + lw_pt, ly0 + ld_pt * 1.06, lx0, ly0 + ld_pt * 1.06, lx0, ly0 + ld_pt * 0.45)
    ctx.close_path()
    set_color(ctx, "#ffffff")
    ctx.fill_preserve()
    set_color(ctx, "#0369a1")
    ctx.set_line_width(1.0)
    ctx.stroke()
    ctx.restore()
    # Lòng chậu rửa cong Oval bên trong + Rốn xả Inox + Thân vòi Lavabo mạ Crôm
    draw_ellipse(ctx, *tr.pt(1.22, 0.335), tr.len(0.165), tr.len(0.115), fill="#f0f9ff", stroke="#0284c7", lw=0.8)
    draw_circle(ctx, *tr.pt(1.22, 0.315), tr.len(0.024), fill="#cbd5e1", stroke="#0f172a", lw=0.65)
    draw_round_rect(ctx, *tr.pt(1.205, 0.175), tr.len(0.030), tr.len(0.105), tr.len(0.012), fill="#94a3b8", stroke="#0f172a", lw=0.65)

    # 3) VÒI HOA SEN CẦM TAY ĐẾ GÁ TƯỜNG (x=0.15, z=0.98) + GA THOÁT SÀN INOX 120×120 (x=0.38, z=1.12) + VAN KHÓA NƯỚC TỔNG TRONG WC1 (x=1.53, z=1.18)
    draw_rect_box(ctx, *tr.pt(0.145, 0.89), tr.len(0.065), tr.len(0.18), fill="#e2e8f0", stroke="#0f172a", lw=0.7)
    draw_circle(ctx, *tr.pt(0.24, 1.02), tr.len(0.055), fill="#e0f2fe", stroke="#0284c7", lw=0.8)
    gx_d, gy_d = tr.pt(0.32, 1.06)
    draw_rect_box(ctx, gx_d, gy_d, tr.len(0.12), tr.len(0.12), fill="#f1f5f9", stroke="#334155", lw=0.75)
    draw_line(ctx, gx_d, gy_d, gx_d + tr.len(0.12), gy_d + tr.len(0.12), "#475569", 0.55)
    draw_line(ctx, gx_d + tr.len(0.12), gy_d, gx_d, gy_d + tr.len(0.12), "#475569", 0.55)
    draw_circle(ctx, *tr.pt(1.51, 1.18), tr.len(0.042), fill="#ef4444", stroke="#7f1d1d", lw=0.75)  # Van tổng đỏ trong tường WC1

    # Bình nóng lạnh 20L nét đứt treo cao trên tường hậu WC1
    draw_round_rect(ctx, *tr.pt(0.65, 0.16), tr.len(0.54), tr.len(0.19), tr.len(0.04), fill="#fff7ed", stroke="#ea580c", lw=0.8, alpha=0.75)

    # 4) KHU TỦ BẾP CHỮ L + CHẬU RỬA BÁT ĐÔI INOX BO GÓC THẬT + VÒI CỔ NGỖNG + BẾP TỪ ĐÔI
    draw_round_rect(ctx, *tr.pt(0.15, 1.54), tr.len(0.62), tr.len(0.88), tr.len(0.03), fill="#f1f5f9", stroke="#334155", lw=0.9)
    draw_text(ctx, "TỦ LẠNH", *tr.pt(0.46, 1.95), size_pt=5.5, bold=True, color="#0f172a", align="center")
    draw_text(ctx, "SBS 900", *tr.pt(0.46, 2.15), size_pt=5.2, bold=True, color="#334155", align="center")

    draw_rect_box(ctx, *tr.pt(0.15, 2.43), tr.len(0.60), tr.len(0.60), fill="#ffedd5", stroke="#9a3412", lw=0.9)
    draw_text(ctx, "LÒ 600", *tr.pt(0.45, 2.77), size_pt=5.4, bold=True, color="#9a3412", align="center")

    draw_rect_box(ctx, *tr.pt(0.15, 3.03), tr.len(0.60), tr.len(0.46), fill="#fef3c7", stroke="#b45309", lw=0.85)
    draw_rect_box(ctx, *tr.pt(0.15, 3.49), tr.len(2.99), tr.len(0.60), fill="#fef3c7", stroke="#b45309", lw=0.95)

    # Chậu rửa đôi Inox 304 âm bàn đá bo góc chân thực + Bầu rốn lọc rác kép + Vòi cổ ngỗng xoay
    draw_round_rect(ctx, *tr.pt(0.97, 3.56), tr.len(0.78), tr.len(0.44), tr.len(0.035), fill="#e2e8f0", stroke="#1e293b", lw=0.9)
    for bx_s in (1.005, 1.385):
        draw_round_rect(ctx, *tr.pt(bx_s, 3.595), tr.len(0.33), tr.len(0.355), tr.len(0.03), fill="#f8fafc", stroke="#0369a1", lw=0.85)
        draw_circle(ctx, *tr.pt(bx_s + 0.165, 3.74), tr.len(0.042), fill="#cbd5e1", stroke="#0f172a", lw=0.65)
        draw_circle(ctx, *tr.pt(bx_s + 0.165, 3.74), tr.len(0.018), fill="#334155", stroke=None)
    # Vòi rửa cổ ngỗng xoay giữa 2 hố chậu
    draw_circle(ctx, *tr.pt(1.36, 3.965), tr.len(0.025), fill="#94a3b8", stroke="#0f172a", lw=0.65)
    draw_line(ctx, *tr.pt(1.36, 3.965), *tr.pt(1.28, 3.81), "#334155", 1.3)
    draw_text(ctx, "CHẬU ĐÔI ÂM 220", *tr.pt(1.36, 3.40), size_pt=5.4, bold=True, color="#0369a1", align="center")

    # Van khóa tay gạt ĐỎ trong bếp (x=1.85, z=4.06) & Vòi rửa + Phễu sàn Inox ngoài ngõ (x=1.82, z=4.44)
    draw_circle(ctx, *tr.pt(1.85, 4.04), tr.len(0.042), fill="#ef4444", stroke="#7f1d1d", lw=0.75)

    # Bếp từ đôi mặt kính đen vát cạnh
    draw_round_rect(ctx, *tr.pt(2.12, 3.58), tr.len(0.68), tr.len(0.40), tr.len(0.025), fill="#1e293b", stroke="#0f172a", lw=0.9)
    draw_circle(ctx, *tr.pt(2.29, 3.77), tr.len(0.095), fill=None, stroke="#ef4444", lw=1.0)
    draw_circle(ctx, *tr.pt(2.63, 3.77), tr.len(0.105), fill=None, stroke="#ef4444", lw=1.0)
    draw_text(ctx, "BẾP TỪ ĐÔI", *tr.pt(2.46, 3.40), size_pt=5.4, bold=True, color="#b91c1c", align="center")

    if show_loose_furniture:
        draw_round_rect(ctx, *tr.pt(2.34, 1.98), tr.len(0.72), tr.len(0.72), tr.len(0.04), fill="#fffbeb", stroke="#92400e", lw=0.75)
        draw_text(ctx, "Bàn ăn", *tr.pt(2.70, 2.38), size_pt=5.6, bold=True, color="#92400e", align="center")
        draw_round_rect(ctx, *tr.pt(5.42, 3.28), tr.len(1.84), tr.len(0.70), tr.len(0.05), fill="#ecfdf5", stroke="#047857", lw=0.8)
        draw_text(ctx, "Sofa Phòng khách", *tr.pt(6.34, 3.66), size_pt=5.8, bold=True, color="#065f46", align="center")
        draw_rect_box(ctx, *tr.pt(6.80, 0.20), tr.len(1.30), tr.len(0.34), fill="#f8fafc", stroke="#475569", lw=0.75)
        draw_text(ctx, "Kệ TV", *tr.pt(7.45, 0.40), size_pt=5.4, bold=True, color="#334155", align="center")


def build_sheet_1_arch_struct(ctx):
    draw_a4_frame_and_header(
        ctx,
        "KT-KC-01",
        "MẶT BẰNG THI CÔNG TẦNG 1: KIẾN TRÚC · HỆ DẦM · BẾP · WC & RÈM PVC NGĂN LẠNH",
        "Chuẩn A4 Ngang (297×210 mm) · Có Dấu mặt cắt A–A · Dim chi tiết tường & cửa WC1 (280+680+200) · Dốc xe máy 250 lồi giữa tam cấp",
        1,
    )
    tr = PlanTransform()
    draw_base_grid_and_columns(ctx, tr, show_balcony_line=True)
    draw_t1_walls_and_columns(ctx, tr, show_wc_detail_dims=True)
    draw_staircase_21(ctx, tr)
    draw_realistic_cad_sanitary_and_kitchen(ctx, tr)

    # Hệ dầm Sàn Tầng 2 (+3.600)
    beams_t2 = [
        (0.11, 0.11, 11.88, 0.11, 0.22),
        (0.11, 4.20, 9.30, 4.20, 0.22),
        (0.11, 0.11, 0.11, 5.14, 0.22),
        (4.23, 0.11, 4.23, 5.14, 0.22),
        (7.18, 0.11, 7.18, 5.14, 0.22),
        (7.94, 4.20, 11.88, 0.22, 0.22),
        (3.05, 0.11, 3.05, 4.20, 0.20),
        (3.05, 2.06, 4.23, 2.06, 0.20),
        (6.26, 0.11, 6.26, 4.20, 0.22),
        (4.23, 2.475, 6.26, 2.475, 0.18),
        (0.05, 5.14, 8.36, 5.14, 0.15),
        (8.36, 5.14, 11.93, 1.56, 0.15),
    ]
    for x1, z1, x2, z2, bw in beams_t2:
        dx, dz = x2 - x1, z2 - z1
        L = math.hypot(dx, dz)
        nx, nz = -dz / L * (bw * 0.5), dx / L * (bw * 0.5)
        for sign in (-1, 1):
            p1 = tr.pt(x1 + sign * nx, z1 + sign * nz)
            p2 = tr.pt(x2 + sign * nx, z2 + sign * nz)
            draw_line(ctx, p1[0], p1[1], p2[0], p2[1], color="#d97706", lw=0.95, dash=[4.5, 2.2])

    # Các hộp nhãn dầm ở vùng biên thoáng
    for bx_m, bz_m, btxt in [
        (2.35, -0.02, "DC-B 220×380"),
        (8.90, -0.02, "DC-B 220×380"),
        (3.05, 2.94, "DP-WC1 200×350"),
        (10.35, 2.55, "DC-Vát 220×450"),
    ]:
        px, py = tr.pt(bx_m, bz_m)
        tw = len(btxt) * 3.7 + 7
        draw_rect_box(ctx, px - tw * 0.5, py - 6.5, tw, 8.5, fill="#fffbeb", stroke="#d97706", lw=0.65)
        draw_text(ctx, btxt, px, py - 0.3, size_pt=5.6, bold=True, color="#b45309", align="center")

    # Đưa toàn bộ nhãn Dầm quanh Cầu thang (DP-T2A, DP-T2B, Rèm PVC dưới DC2) ra vùng sàn trống kèm đường gióng -> 0% đè lên số bậc 1..20!
    draw_leader_badge(ctx, *tr.pt(4.21, 1.32), *tr.pt(3.38, 1.32), "Rèm PVC dưới DC2", bg="#ecfeff", stroke="#0891b2", fg="#0e7490", size_pt=5.4)
    draw_leader_badge(ctx, *tr.pt(6.26, 1.25), *tr.pt(7.14, 1.25), "DP-T2A: 220×350", bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=5.5)
    draw_leader_badge(ctx, *tr.pt(4.30, 2.55), *tr.pt(4.80, 3.55), "DP-T2B: 180×300", bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=5.5)

    # DẤU MẶT CẮT ĐỨNG A–A KÈM MŨI TÊN CHỈ CHIỀU NHÌN HÌNH CHIẾU ĐỨNG (Đúng chuẩn yêu cầu trên KT-KC-01!)
    draw_section_cut_marker_AA(ctx, tr)

    # CHUỖI DIM LIÊN TỤC 100% CÁC ĐOẠN TƯỜNG ĐẶC & Ô CỬA MẶT NGÕ 8M (860 + 1.000 + 1.340 + 800 + 800 + 1.800 + 1.390 = 7.990 mm!)
    y_bot_wall = tr.pt(0, 4.31)[1]
    y_chain_1 = tr.pt(0, 4.78)[1]
    facade_8m_segs = [
        (0.00, 0.86, "860", "#334155"),
        (0.86, 1.86, "CS 1.000", "#0369a1"),
        (1.86, 3.20, "1.340", "#334155"),
        (3.20, 4.00, "Cửa 800", "#b45309"),
        (4.00, 4.80, "800", "#334155"),
        (4.80, 6.60, "CS PK 1.800", "#0369a1"),
        (6.60, 7.99, "1.390", "#334155"),
    ]
    for sx1, sx2, slbl, scol in facade_8m_segs:
        draw_dim_h(ctx, tr.pt(sx1, 0)[0], tr.pt(sx2, 0)[0], y_chain_1, slbl, scol, y_bot_wall, 5.5)
    # Ghi rõ KÍCH THƯỚC RỘNG × CAO & CAO ĐỘ TỪ MẶT ĐẤT (-0.450) / TỪ SÀN (±0.000) NGAY DƯỚI TỪNG CỬA SỔ (né bong bóng Trục 2)!
    draw_text(ctx, "CS BẾP: R1.000×C500", *tr.pt(1.36, 5.04), size_pt=5.4, bold=True, color="#0369a1", align="center")
    draw_text(ctx, "(Cách đất: 1.370 · Sàn: 920)", *tr.pt(1.36, 5.28), size_pt=5.0, bold=True, color="#b91c1c", align="center")
    draw_text(ctx, "C.NGÁCH: 800×2.200", *tr.pt(3.25, 5.04), size_pt=5.3, bold=True, color="#b45309", align="center")
    draw_text(ctx, "(Cách đất: 450)", *tr.pt(3.25, 5.28), size_pt=5.0, bold=True, color="#92400e", align="center")
    draw_text(ctx, "CS PHÒNG KHÁCH: R1.800×C1.300 (3 cánh)", *tr.pt(5.78, 5.04), size_pt=5.4, bold=True, color="#0369a1", align="center")
    draw_text(ctx, "(Cách mặt đất: 1.350 · Cách sàn T1: 900)", *tr.pt(5.78, 5.28), size_pt=5.0, bold=True, color="#b91c1c", align="center")
    draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(7.99, 0)[0], tr.pt(0, 5.56)[1], "TỔNG CHIỀU DÀI TƯỜNG MẶT NGÕ: 7.990 mm", "#0f172a", y_bot_wall, 5.8)

    # DIM NỘI THẤT, CẦU THANG (ĐẶT HẲN RA NGOÀI Ô BẬC THANG -> 0% ĐÈ SỐ BẬC!), LỌT LÒNG PHÒNG & DẦM PHỤ:
    draw_dim_h(ctx, tr.pt(0.15, 0)[0], tr.pt(3.15, 0)[0], tr.pt(0, 3.24)[1], "Tủ bếp 3.000×600 (Khoang RO 800)", "#9a3412", tr.pt(0, 3.49)[1], 5.3)
    draw_dim_v(ctx, tr.pt(0.94, 0)[0], tr.pt(0, 1.54)[1], tr.pt(0, 3.50)[1], "Nhánh L: 1.960", "#9a3412", tr.pt(0.75, 0)[0], 5.3)
    draw_dim_h(ctx, tr.pt(4.34, 0)[0], tr.pt(5.24, 0)[0], tr.pt(0, 2.74)[1], "900", "#047857", tr.pt(0, 2.58)[1], 5.3)
    draw_dim_h(ctx, tr.pt(5.30, 0)[0], tr.pt(6.20, 0)[0], tr.pt(0, 2.74)[1], "900", "#047857", tr.pt(0, 2.58)[1], 5.3)
    draw_dim_h(ctx, tr.pt(4.34, 0)[0], tr.pt(6.20, 0)[0], tr.pt(0, -0.26)[1], "Thang 1.860", "#047857", tr.pt(0, 0.14)[1], 5.4)
    draw_dim_v(ctx, tr.pt(6.46, 0)[0], tr.pt(0, 0.14)[1], tr.pt(0, 1.04)[1], "CN 900", "#047857", tr.pt(6.20, 0)[0], 5.3)
    draw_dim_v(ctx, tr.pt(6.46, 0)[0], tr.pt(0, 1.04)[1], tr.pt(0, 2.58)[1], "Vế 1.540", "#047857", tr.pt(6.20, 0)[0], 5.3)
    draw_dim_v(ctx, tr.pt(8.02, 0)[0], tr.pt(0, 0.14)[1], tr.pt(0, 4.09)[1], "Lọt lòng PK: 3.950", "#0f766e", None, 5.6)
    draw_dim_h(ctx, tr.pt(0.11, 0)[0], tr.pt(3.05, 0)[0], tr.pt(0, -0.58)[1], "2.940 (DP-WC1)", "#b45309", tr.pt(0, 0.11)[1], 5.3)
    draw_dim_h(ctx, tr.pt(4.23, 0)[0], tr.pt(6.26, 0)[0], tr.pt(0, -0.58)[1], "2.030 (DP-T2A)", "#b45309", tr.pt(0, 0.11)[1], 5.3)

    # DIM MẶT TIỀN VÁT 45° (Tường 1.040 + Cửa chính 3.600 [Bệ 520 + Bậc 1.180 + Rãnh xe 250 + Bậc 1.180 + Bệ 520] + Tường 1.040 = 5.680 mm)
    draw_text(ctx, "MẶT TIỀN VÁT 5.680: Tường 1.040 + CỬA CHÍNH 3.600×2.650 + Tường 1.040", *tr.pt(10.45, 3.82), size_pt=5.5, bold=True, color="#0f766e", align="center")
    draw_text(ctx, "(Tam cấp đối xứng: Bệ cây 400 + Bậc 1.180 + Dốc xe 250 LỒI thẳng mũi bậc + Bậc 1.180 + Bệ 400)", *tr.pt(10.45, 4.16), size_pt=5.1, bold=True, color="#b45309", align="center")

    col1 = [
        "★ GẠCH LÁT NỀN TẦNG 1: Gạch Porcelain loại 60×60 cm (600×600 mm)",
        "• 7 Cột C1–C7: 220×220 · Giằng móng 220×400 (Cốt -0.450)",
        "• Dầm chính Trục 1, 2, 3, B: 220×380 · Trục A: 220×400 mm",
        "• Dầm mặt vát 45°: 220×450 · DP-T2A (x=6.260): 220×350 mm",
        "• Đỉnh T2 (+6.750): Bỏ dầm sát Téc Trục 2 -> Cấy râu sắt chờ 4Ø18;",
        "  thêm dầm ngang x=6.260 (220×250) chờ sẵn đỡ tường khi lên tầng!",
        "★ DẤU CẮT A–A: Hướng mũi tên nhìn về Trục B -> Xem Tờ MC-01!",
    ]
    col2 = [
        "★ WC1: Lọt lòng 1.400×1.160 · Vách cửa: 280 + Cửa 680 + 200",
        "★ RÈM NHỰA PVC TRONG SUỐT NGĂN LẠNH xây trán kín sát trần 3.600",
        "  tại Trục 2 (x=4.210) chống thất thoát 100% hơi lạnh điều hòa!",
        "★ CỬA CHÍNH 3.600×2.650: Tam cấp đối xứng 2×1.180 + Dốc dắt xe",
        "  máy 250 LỒI thẳng hàng đỉnh mũi bậc đá (nhô nhẹ 6cm ra đường)!",
        "• CS Phòng khách: 1.800×1.300 (bệ 900) · C.Ngách: 800×2.200",
        "• CS Bếp: 1.000×500 (bệ 920) · CAM-01 PTZ 360° quét trọn Cửa cuốn",
    ]
    draw_a4_bottom_strip(ctx, "KT-KC-01", "KIẾN TRÚC · HỆ DẦM · WC & RÈM PVC", "1. THỐNG KÊ KẾT CẤU CỘT & HỆ DẦM SÀN T2", col1, "2. KÍCH THƯỚC TƯỜNG WC1, CỬA & RÈM PVC NGĂN LẠNH", col2)


def build_sheet_2_plumbing(ctx):
    draw_a4_frame_and_header(
        ctx,
        "CN-01",
        "MẶT BẰNG CẤP THOÁT NƯỚC T1 · 2 BỂ NGẦM · HỘP BƠM VẾ 1 · VAN TỔNG WC & VÒI RỬA NGÕ",
        "Phân 2 tầng cao độ ống ngầm (Ống xí đỏ -0,76m · Nước xám xanh -0,54m: 0% chạm nhau!) · Van khóa tổng gắn trong tường từng WC",
        2,
    )
    tr = PlanTransform()
    draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)

    pile_caps = [
        (0.38, 0.38, 0.90, 0.90, "ĐC-1B"), (0.38, 3.95, 0.90, 0.90, "ĐC-1A"),
        (4.23, 0.38, 1.30, 0.95, "ĐC-2B"), (4.23, 3.95, 1.30, 0.95, "ĐC-2A"),
        (7.18, 0.38, 1.30, 0.95, "ĐC-3B"), (7.18, 3.95, 1.05, 0.95, "ĐC-3A"),
        (11.05, 0.35, 1.05, 0.90, "ĐC-4B"),
    ]
    for cx, cz, w, d, lbl in pile_caps:
        draw_rect_box(ctx, *tr.pt(cx - w / 2, cz - d / 2), tr.len(w), tr.len(d), fill="#e2e8f0", stroke="#64748b", lw=0.8, dash=[3.5, 2])
        draw_text(ctx, lbl, *tr.pt(cx, cz + 0.05), size_pt=5.5, bold=True, color="#475569", align="center")

    draw_t1_walls_and_columns(ctx, tr, wall_fill="#f1f5f9", show_wc_detail_dims=False)
    draw_realistic_cad_sanitary_and_kitchen(ctx, tr, show_loose_furniture=False)

    # 2 Bể ngầm tách lớp riêng (Bể phốt 3 ngăn + Đầu hút bùn ngoài ngõ Ø114 & Bể nước ngầm 4,6 m³)
    draw_rect_box(ctx, *tr.pt(2.24, 0.94), tr.len(1.80), tr.len(2.40), fill="#fee2e2", stroke="#b91c1c", lw=1.3, alpha=0.88)
    draw_line(ctx, *tr.pt(3.34, 0.94), *tr.pt(3.34, 3.34), "#b91c1c", 1.0)
    draw_line(ctx, *tr.pt(3.34, 2.14), *tr.pt(4.04, 2.14), "#b91c1c", 1.0)
    draw_text(ctx, "BỂ PHỐT 3 NGĂN", *tr.pt(2.79, 1.88), size_pt=6.2, bold=True, color="#991b1b", align="center")
    draw_text(ctx, "1.800×2.400×1.100", *tr.pt(2.79, 2.18), size_pt=5.4, bold=True, color="#b91c1c", align="center")
    # Đầu chờ hút bể phốt Ø114 ngoài ngõ (x=2.86, z=4.38)
    draw_poly(ctx, [tr.pt(2.86, 2.60), tr.pt(2.86, 4.40)], fill=None, stroke="#b91c1c", lw=1.3, dash=[3, 2], close=False)
    draw_circle(ctx, *tr.pt(2.86, 4.40), tr.len(0.07), fill="#fca5a5", stroke="#991b1b", lw=0.9)

    draw_rect_box(ctx, *tr.pt(5.00, 0.88), tr.len(1.42), tr.len(2.70), fill="#dbeafe", stroke="#0369a1", lw=1.3, alpha=0.88)
    draw_rect_box(ctx, *tr.pt(5.41, 1.05), tr.len(0.60), tr.len(0.60), fill="#f8fafc", stroke="#0284c7", lw=0.9)
    draw_text(ctx, "BỂ NƯỚC NGẦM 4,6m³", *tr.pt(5.71, 2.16), size_pt=6.2, bold=True, color="#075985", align="center")
    draw_text(ctx, "1.420×2.700×1.200", *tr.pt(5.71, 2.46), size_pt=5.4, bold=True, color="#0369a1", align="center")

    # Hộp máy bơm cách âm dưới gầm thấp Vế 1 (x=4.51..5.09, z=0.30..0.74 -> 0% vướng gầm cao Vế 2!)
    draw_rect_box(ctx, *tr.pt(4.51, 0.30), tr.len(0.58), tr.len(0.44), fill="#cffafe", stroke="#0e7490", lw=1.1)
    draw_text(ctx, "HỘP BƠM VẾ 1", *tr.pt(4.80, 0.56), size_pt=5.1, bold=True, color="#0e7490", align="center")

    draw_rect_box(ctx, *tr.pt(2.93, 4.60), tr.len(0.62), tr.len(0.56), fill="#cbd5e1", stroke="#1e293b", lw=1.1)
    draw_text(ctx, "HỐ GA NGÕ", *tr.pt(3.24, 4.92), size_pt=5.8, bold=True, color="#0f172a", align="center")
    draw_rect_box(ctx, *tr.pt(3.90, 0.22), tr.len(0.22), tr.len(0.22), fill="#fef08a", stroke="#ca8a04", lw=1.0)
    draw_text(ctx, "HKT1", *tr.pt(4.01, 0.60), size_pt=5.4, bold=True, color="#a16207", align="center")
    draw_rect_box(ctx, *tr.pt(6.30, 0.22), tr.len(0.22), tr.len(0.22), fill="#fef08a", stroke="#ca8a04", lw=1.0)
    draw_text(ctx, "HKT2", *tr.pt(6.41, 0.60), size_pt=5.4, bold=True, color="#a16207", align="center")
    draw_circle(ctx, *tr.pt(3.66, 0.22), tr.len(0.10), fill="#2563eb", stroke="#1e3a8a", lw=1.0)
    draw_text(ctx, "ĐHN-T1", *tr.pt(3.46, 0.56), size_pt=5.3, bold=True, color="#1d4ed8", align="center")

    # TẦNG DƯỚI (-0.68 -> -0.78m, z=0.85..0.90): Tuyến thoát phân Xí bệt Ø110 (Màu Đỏ) — TÁCH RIÊNG 0% GIAO CẮT NƯỚC XÁM!
    for route in [
        [(0.60, 0.50), (0.95, 0.85), (1.95, 0.85), (2.28, 1.18)],
        [(3.98, 0.30), (3.45, 0.90)],
        [(6.44, 0.30), (5.84, 0.90), (3.35, 0.90), (2.98, 1.23)],
    ]:
        draw_poly(ctx, [tr.pt(*p) for p in route], fill=None, stroke="#dc2626", lw=1.9, close=False)

    # TẦNG TRÊN (-0.48 -> -0.64m, z=1.14 & 3.56): Tuyến thoát nước xám Ø90 (Màu Xanh lá) — CAO HƠN ỐNG XÍ 20CM, KHÔNG CHẠM NHAU!
    for route in [
        [(6.36, 0.36), (5.58, 1.14), (4.38, 1.14), (4.11, 1.41), (4.11, 3.35), (3.54, 3.92), (3.24, 4.88)],
        [(4.06, 0.36), (4.38, 1.14)],
        [(0.38, 1.12), (1.56, 1.14), (1.88, 1.46), (1.88, 3.24), (2.20, 3.56), (2.96, 3.56), (3.24, 3.84)],
        [(1.36, 3.85), (1.65, 3.56), (2.20, 3.56)],
        [(3.68, 3.34), (3.24, 3.78), (3.24, 4.88)],
    ]:
        draw_poly(ctx, [tr.pt(*p) for p in route], fill=None, stroke="#16a34a", lw=1.55, close=False)

    # Cấp nước sạch vào bể + Bơm hút lên HKT1 + Cấp qua ĐHN-T1 -> VAN TỔNG TRONG WC1 (1.53, 1.18) -> chia đi WC1, Bếp & Vòi ngõ x=1.82!
    draw_poly(ctx, [tr.pt(9.85, 3.44), tr.pt(5.88, 3.44), tr.pt(5.88, 3.25)], fill=None, stroke="#0284c7", lw=1.4, dash=[4.5, 2], close=False)
    draw_poly(ctx, [tr.pt(5.55, 1.25), tr.pt(4.80, 0.52), tr.pt(4.02, 0.30)], fill=None, stroke="#0284c7", lw=1.5, close=False)
    draw_poly(ctx, [tr.pt(3.66, 0.14), tr.pt(1.56, 0.14), tr.pt(1.53, 1.18), tr.pt(0.10, 0.10), tr.pt(0.10, 4.18), tr.pt(1.85, 4.16), tr.pt(1.82, 4.38)], fill=None, stroke="#1d4ed8", lw=1.55, close=False)
    draw_poly(ctx, [tr.pt(0.86, 0.24), tr.pt(0.13, 0.12), tr.pt(0.13, 4.12), tr.pt(1.30, 4.12), tr.pt(1.30, 3.92)], fill=None, stroke="#ea580c", lw=1.55, dash=[3.5, 2], close=False)

    # Vòi rửa bổ sung ngoài ngõ (x=1.82, xa cửa ngách 1,38m) + Phễu sàn Inox 240×240 đấu thẳng ra cống ngõ
    draw_rect_box(ctx, *tr.pt(1.70, 4.36), tr.len(0.24), tr.len(0.22), fill="#ecfeff", stroke="#0e7490", lw=0.95)
    draw_text(ctx, "VÒI+PHỄU RỬA NGÕ (x=1,82m)", *tr.pt(1.75, 4.82), size_pt=5.1, bold=True, color="#0e7490", align="center")

    # Ống thoát mùi Bể phốt Ø60 (x=3.10) + Quạt hút mùi đồng trục WC1 Ø110 đẩy thẳng ra chụp Inox ngoài tường (x=0.38) + 4 Ống mưa dừng cao cách nền 14cm
    draw_poly(ctx, [tr.pt(3.10, 2.10), tr.pt(3.10, 4.44)], fill=None, stroke="#7c3aed", lw=1.4, dash=[3, 2], close=False)
    draw_poly(ctx, [tr.pt(0.38, 1.30), tr.pt(0.38, 4.44)], fill=None, stroke="#0891b2", lw=1.65, dash=[4, 2], close=False)
    for rx, rz in [(0.24, 4.35), (4.10, 4.35), (7.96, 4.35), (11.75, 0.86)]:
        draw_circle(ctx, *tr.pt(rx, rz), tr.len(0.08), fill="#0d9488", stroke="#134e4a", lw=0.9)

    col1 = [
        "★ PHÂN 2 TẦNG ỐNG NGẦM (0% CHẠM NHAU DƯỚI SÀN T1):",
        "  • Tầng dưới (-0.68 → -0.78m, z=0.88): Ống Xí đỏ Ø110",
        "  • Tầng trên (-0.48 → -0.64m, z=1.14): Nước xám xanh Ø90",
        "• Bể phốt 3 ngăn & Bể nước 4,6m³ tách riêng lớp 2 Bể ngầm;",
        "  có Đầu chờ hút bùn Ø114 ngoài ngõ (x=2.860) không đục sàn!",
        "• Hộp bơm cách âm đặt gọn dưới gầm thấp Vế 1 (x=4.800),",
        "  giải phóng 100% lối đi gầm cao Vế 2 (cao 2.050 → 3.300)!",
    ]
    col2 = [
        "★ MỖI PHÒNG CÓ 1 VAN KHÓA TỔNG GẮN TRONG TƯỜNG WC:",
        "  • Hộp ĐHN-P1 & P2 đặt sát trục ống Téc 1500L (z=1.960) cực",
        "    tiết kiệm ống -> cấp qua Van tổng đỏ trong tường WC từng phòng!",
        "★ VÒI RỬA BỔ SUNG NGOÀI NGÕ (x=1.820, xa cửa ngách 1,38m)",
        "  kèm Phễu sàn Inox 240×240 & Van khóa tay gạt ĐỎ trong Bếp!",
        "• Quạt hút đồng trục Ø110 đẩy thẳng ra chụp Inox ngoài tường.",
        "• Ống mưa dừng cao hơn nền ngõ 140 mm + cút 45° xả phễu Inox.",
    ]
    draw_a4_bottom_strip(ctx, "CN-01", "CẤP THOÁT NƯỚC · 2 BỂ NGẦM & VAN TỔNG", "1. PHÂN TẦNG ỐNG NGẦM, 2 BỂ NGẦM & HỘP BƠM VẾ 1", col1, "2. VAN TỔNG TRONG WC, HỘP ĐỒNG HỒ SÁT TÉC & VÒI NGÕ", col2, "#f0f9ff", "#0284c7", "#ecfdf5", "#059669")


def build_sheet_3_electrical(ctx):
    draw_a4_frame_and_header(
        ctx,
        "ĐN-01",
        "MẶT BẰNG CẤP ĐIỆN TẦNG 1: TỦ TỔNG B–4 (4 CÔNG TƠ) & NÂNG CẤP 2 LỘ BẾP 40A (2×6.0mm²)",
        "Cáp tổng T1 nâng lên 2×10.0mm² (63A) · Tách 2 Lộ Bếp 40A độc lập + 5 Ổ cắm đôi 20A cắm thêm Bếp từ khi đông khách · Cánh tủ mở 105°",
        3,
    )
    tr = PlanTransform()
    draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)
    draw_t1_walls_and_columns(ctx, tr, wall_fill="#f8fafc", show_wc_detail_dims=False)
    draw_staircase_21(ctx, tr)
    draw_realistic_cad_sanitary_and_kitchen(ctx, tr)

    # Tủ tổng MSB-B4 (4 Công tơ Wi-Fi cánh mở) & Tủ nhánh DB-T1 (x=2.82m, tổng 63A)
    draw_rect_box(ctx, *tr.pt(10.12, 0.14), tr.len(0.90), tr.len(0.28), fill="#fef08a", stroke="#b91c1c", lw=1.4)
    draw_text(ctx, "TỦ TỔNG MSB-B4 (4 CÔNG TƠ WI-FI)", *tr.pt(10.15, 0.68), size_pt=5.8, bold=True, color="#b91c1c", align="center")

    draw_rect_box(ctx, *tr.pt(2.65, 0.14), tr.len(0.36), tr.len(0.24), fill="#f3e8ff", stroke="#7c3aed", lw=1.2)
    draw_text(ctx, "DB-T1 (63A)", *tr.pt(2.83, 0.58), size_pt=5.6, bold=True, color="#6b21a8", align="center")

    # Tuyến Điện Chung (CT-CHUNG: Cửa cuốn, Hộp bơm Vế 1, Bơm tăng áp, 3 ĐH nước Wi-Fi, Đèn thang & Camera)
    draw_poly(ctx, [tr.pt(10.68, 0.24), tr.pt(11.30, 0.88)], fill=None, stroke="#0284c7", lw=1.4, close=False)
    draw_poly(ctx, [tr.pt(10.68, 0.24), tr.pt(4.80, 0.24), tr.pt(3.79, 0.24)], fill=None, stroke="#0284c7", lw=1.4, dash=[4.5, 2], close=False)
    # Cáp tổng Tầng 1 2×10.0 mm² từ CTĐ-T1 -> DB-T1 (x=2.82)
    draw_poly(ctx, [tr.pt(10.52, 0.32), tr.pt(2.83, 0.32)], fill=None, stroke="#ea580c", lw=1.8, close=False)

    # Lộ Bếp Chính #1 (MCB 40A - Cáp 2×6.0 mm² màu Tím) + Lộ Bếp Tăng Cường #2 (RCBO 40A - Cáp 2×6.0 mm² màu Đỏ cấp 5 ổ Bếp từ phụ!)
    draw_poly(ctx, [tr.pt(2.76, 0.26), tr.pt(0.20, 0.26), tr.pt(0.20, 4.04), tr.pt(2.84, 4.04)], fill=None, stroke="#7c3aed", lw=1.7, close=False)
    draw_poly(ctx, [tr.pt(2.88, 0.22), tr.pt(0.26, 0.22), tr.pt(0.26, 3.98), tr.pt(3.02, 3.98)], fill=None, stroke="#dc2626", lw=1.6, dash=[4, 1.8], close=False)

    # Lộ Ổ cắm Phòng khách & Bàn soạn tiệc
    draw_poly(ctx, [tr.pt(2.94, 0.24), tr.pt(9.55, 0.24)], fill=None, stroke="#f97316", lw=1.2, dash=[3, 2], close=False)
    draw_poly(ctx, [tr.pt(4.10, 0.24), tr.pt(4.10, 4.02), tr.pt(7.44, 4.02)], fill=None, stroke="#f97316", lw=1.2, dash=[3, 2], close=False)

    # Ổ cắm thường (Cam) & 5 Ổ cắm đôi chịu tải 20A chuyên cắm thêm Bếp từ phụ (Đỏ đậm nổi bật!)
    heavy_kitchen_sockets = [(0.22, 3.38), (0.64, 4.02), (2.02, 4.02), (3.02, 4.02), (3.18, 0.22)]
    for sx, sz in heavy_kitchen_sockets:
        px, py = tr.pt(sx, sz)
        draw_rect_box(ctx, px - 4.0, py - 4.0, 8.0, 8.0, fill="#fecaca", stroke="#b91c1c", lw=1.2)
    normal_sockets = [(0.22, 1.98), (0.22, 2.73), (2.46, 0.22), (5.18, 4.02), (7.44, 4.02), (7.45, 0.22), (9.55, 0.22)]
    for sx, sz in normal_sockets:
        px, py = tr.pt(sx, sz)
        draw_rect_box(ctx, px - 3.3, py - 3.3, 6.6, 6.6, fill="#ffedd5", stroke="#c2410c", lw=0.95)

    # Hộp nút bấm Cửa cuốn âm tường (LÊN ▲ / DỪNG ■ / XUỐNG ▼) ngay cạnh cửa chính
    sw_x, sw_y = tr.pt(11.22, 0.76)
    draw_rect_box(ctx, sw_x - 4.2, sw_y - 4.2, 8.4, 8.4, fill="#bbf7d0", stroke="#15803d", lw=1.1)

    for lx, lz in [(6.60, 1.30), (7.85, 1.30), (9.15, 1.30), (5.27, 2.68), (7.35, 3.10), (8.35, 2.65), (1.85, 1.35), (1.85, 3.35), (0.85, 0.72)]:
        px, py = tr.pt(lx, lz)
        draw_circle(ctx, px, py, 4.0, fill="#fef08a", stroke="#a16207", lw=0.9)

    col1 = [
        "★ NÂNG CẤP ĐIỆN KHU BẾP VƯỢT CÔNG SUẤT (14–15 kW):",
        "  • Cáp tổng CTĐ-T1 -> DB-T1 (x=2.820): Cáp đồng 2×10.0 mm² (63A)",
        "  • Lộ Bếp #1 (Tím - MCB 40A, dây 2×6.0): Bếp đôi, Lò, Tủ lạnh",
        "  • Lộ Bếp #2 (Đỏ - RCBO 40A, dây 2×6.0): Cấp riêng 05 Ổ CẮM",
        "    ĐÔI 20A (ô vuông đỏ) cắm thêm 3–4 Bếp từ đơn khi đông khách!",
        "• Ngoài Ban công T2 bổ sung 03 Ổ cắm đôi chống nước mưa IP66.",
        "• Hộp nút bấm Cửa cuốn (LÊN/DỪNG/XUỐNG) cao 1.250 cạnh cửa.",
    ]
    col2 = [
        "• Tủ tổng MSB-B4 (Góc Trục B–4, cao 1.040, cánh mở 105°):",
        "  1) CT-CHUNG: 2 Bơm, Cửa cuốn+UPS, 3 ĐH nước, Đèn thang, Cam",
        "  2) CTĐ-T1: Cáp 2×10.0mm² -> Tủ nhánh DB-T1 (Mặt bằng & Bếp T1)",
        "  3) CTĐ-P1: Cáp 2×6.0mm² -> Tủ nhánh DB-P1 (ngoài vách mở cửa WC)",
        "  4) CTĐ-P2: Cáp 2×6.0mm² -> Tủ nhánh DB-P2 (Phòng 2 Tầng 2)",
        "• Cao độ chuẩn: Tủ nhánh +1.340 · Công tắc +1.200 · Ổ bếp +1.060",
        "★ Bắt buộc lắp RCBO chống giật 30mA cho cả 3 Bình nóng lạnh!",
    ]
    draw_a4_bottom_strip(ctx, "ĐN-01", "CẤP ĐIỆN · 4 CÔNG TƠ & 2 LỘ BẾP 40A", "1. HỆ ĐIỆN BẾP CÔNG SUẤT LỚN (2×6.0mm²) & Ổ BAN CÔNG IP66", col1, "2. SƠ ĐỒ 4 CÔNG TƠ TỦ TỔNG B–4 & AN TOÀN CHỐNG GIẬT", col2, "#fefce8", "#ca8a04", "#faf5ff", "#7c3aed")


def build_sheet_4_sections(ctx):
    draw_a4_frame_and_header(
        ctx,
        "MC-01",
        "MẶT CẮT ĐỨNG DỌC A–A (THEO DẤU CẮT TỜ KT-KC-01) & CHI TIẾT TỦ BẾP CHẬU ĐÔI LÕM 220",
        "Thể hiện đầy đủ Tường gạch xây (gạch chéo 45°) · Đủ kích thước Cửa Phòng khách (1.800×1.300), Cửa chính (3.600×2.650), Cửa ngách & Rèm PVC",
        4,
    )
    # A. MẶT CẮT ĐỨNG DỌC A-A (y = 22 -> 115 mm, trải rộng toàn tờ A4 rất thoáng!)
    ox = 26.0 * MM
    y_zero = 91.0 * MM
    s = 17.5 * MM

    def sp(xm, ym):
        return (ox + xm * s, y_zero - ym * s)

    draw_text(ctx, "A. MẶT CẮT ĐỨNG DỌC A–A (CAO TẦNG 3.600 mm · TƯỜNG GẠCH XÂY · ĐẦY ĐỦ KÍCH THƯỚC CỬA RA VÀO & CỬA SỔ)", 7.8 * MM, 22.8 * MM, size_pt=6.9, bold=True, color="#be123c")

    # 1) NỀN TƯỜNG GẠCH XÂY MẶT ĐỨNG TRONG & TƯỜNG CẮT ĐỨNG 2 ĐẦU (Ký hiệu gạch xây 45° rõ ràng đúng yêu cầu!)
    draw_rect_box(ctx, *sp(0.14, 3.60), 11.72 * s, 3.60 * s, fill="#fff7ed", stroke="#9a3412", lw=0.7)
    # Tường gạch mặt cắt biên trái Trục 1 (dày 140), tường biên phải & tường lanh-tô trên cửa chính, tường bệ dưới các cửa sổ!
    draw_brick_hatch_rect(ctx, *sp(0.00, 3.60), 0.14 * s, 3.60 * s)                              # Tường gạch biên trái Trục 1
    draw_brick_hatch_rect(ctx, *sp(0.14, 0.92), 2.90 * s, 0.92 * s, fill="#fde8e0")              # Tường gạch bệ dưới CS Bếp (cao 920)
    draw_brick_hatch_rect(ctx, *sp(0.14, 3.22), 3.86 * s, (3.22 - 2.20) * s, fill="#fde8e0")     # Tường gạch trên CS Bếp & Cửa ngách
    draw_brick_hatch_rect(ctx, *sp(0.86, 2.20), 1.00 * s, (2.20 - 1.42) * s, fill="#fde8e0")     # Mảng tường gạch trên CS Bếp (1.420->2.200)
    draw_brick_hatch_rect(ctx, *sp(1.86, 2.20), 1.34 * s, 2.20 * s, fill="#fde8e0")              # Trụ tường gạch đặc giữa CS Bếp & Cửa ngách
    draw_brick_hatch_rect(ctx, *sp(4.00, 3.22), 0.80 * s, 3.22 * s, fill="#fde8e0")              # Trụ tường gạch Trục 2
    draw_brick_hatch_rect(ctx, *sp(4.80, 0.90), 1.80 * s, 0.90 * s, fill="#fde8e0")              # Tường gạch bệ dưới CS Phòng khách (cao 900)
    draw_brick_hatch_rect(ctx, *sp(4.80, 3.22), 3.20 * s, (3.22 - 2.20) * s, fill="#fde8e0")     # Tường gạch lanh-tô trên CS Phòng khách
    draw_brick_hatch_rect(ctx, *sp(6.60, 2.20), 1.40 * s, 2.20 * s, fill="#fde8e0")              # Mảng tường gạch đặc bên phải CS Phòng khách
    draw_brick_hatch_rect(ctx, *sp(8.00, 3.15), 3.86 * s, (3.15 - 2.65) * s)                     # Tường gạch lanh-tô trên Cửa chính (2.650->3.150)
    draw_brick_hatch_rect(ctx, *sp(11.78, 3.60), 0.22 * s, 3.60 * s)                             # Tường gạch cắt biên phải mặt tiền

    # Bản nền bê tông T1, Tam cấp + Rãnh xe máy 250 chính giữa & 2 Bể ngầm
    draw_rect_box(ctx, *sp(0, 0), 11.16 * s, 0.45 * s, fill="#cbd5e1", stroke="#334155", lw=0.9)
    for bi in range(3):
        bx0 = 11.16 + bi * 0.26
        by_top = -bi * 0.15
        draw_rect_box(ctx, *sp(bx0, by_top), 0.26 * s, (0.45 + by_top) * s, fill="#94a3b8", stroke="#0f172a", lw=0.8)
    draw_line(ctx, *sp(12.00, 3.70), *sp(12.00, -1.55), "#dc2626", 1.0, dash=[4, 2])

    draw_rect_box(ctx, *sp(2.24, -0.46), 1.80 * s, 0.78 * s, fill="#fee2e2", stroke="#b91c1c", lw=1.0)
    draw_text(ctx, "BỂ PHỐT 3 NGĂN", *sp(3.14, -0.90), size_pt=5.4, bold=True, color="#991b1b", align="center")
    draw_rect_box(ctx, *sp(5.00, -0.46), 1.42 * s, 0.80 * s, fill="#dbeafe", stroke="#0369a1", lw=1.0)
    draw_text(ctx, "BỂ NƯỚC 4,6m³", *sp(5.71, -0.92), size_pt=5.4, bold=True, color="#075985", align="center")

    # Sàn BTCT Tầng 2 (+3.600) & Hệ Dầm
    draw_rect_box(ctx, *sp(0, 3.60), 12.00 * s, 0.14 * s, fill="#fde68a", stroke="#b45309", lw=1.0)
    for b_x, b_w, b_h, b_lbl in [
        (0.11, 0.22, 0.38, "DC1"),
        (3.05, 0.20, 0.35, "DP-WC1"),
        (4.23, 0.22, 0.38, "DC2 220×380"),
        (6.26, 0.22, 0.35, "DP-T2A"),
        (7.18, 0.22, 0.38, "DC3"),
        (11.17, 0.22, 0.45, "DC-Vát 220×450"),
    ]:
        draw_rect_box(ctx, *sp(b_x - b_w / 2, 3.60), b_w * s, b_h * s, fill="#f59e0b", stroke="#92400e", lw=0.9)
        draw_text(ctx, b_lbl, *sp(b_x, 3.74), size_pt=5.2, bold=True, color="#92400e", align="center")

    # 2) CÁC Ô CỬA SỔ & CỬA RA VÀO KÈM ĐẦY ĐỦ KÍCH THƯỚC RỘNG × CAO & CAO ĐỘ TỪ MẶT ĐẤT (-0.450) LÊN BỆ CỬA SỔ TRÊN MẶT CẮT MC-01!
    # - Cửa sổ Bếp (Rộng 1.000 × Cao 500, Bệ cách sàn 920 / CÁCH MẶT ĐẤT 1.370 mm!)
    draw_rect_box(ctx, *sp(0.86, 1.42), 1.00 * s, 0.50 * s, fill="#bae6fd", stroke="#0284c7", lw=1.15)
    draw_line(ctx, *sp(1.36, 1.42), *sp(1.36, 0.92), "#0369a1", 0.9)
    draw_dim_h(ctx, sp(0.86, 0)[0], sp(1.86, 0)[0], sp(0, 1.62)[1], "CS BẾP: R1.000×C500", "#0369a1", sp(0, 1.42)[1], 5.8)
    draw_dim_v(ctx, sp(0.74, 0)[0], sp(0, 1.42)[1], sp(0, 0.92)[1], "Cao 500", "#0369a1", sp(0.86, 0)[0], 5.5)
    draw_dim_v(ctx, sp(0.74, 0)[0], sp(0, 0.92)[1], sp(0, 0.00)[1], "Bệ sàn 920", "#9a3412", sp(0.86, 0)[0], 5.3)
    draw_dim_v(ctx, sp(2.04, 0)[0], sp(0, 0.92)[1], sp(0, -0.45)[1], "Từ đất 1.370", "#dc2626", sp(1.86, 0)[0], 5.6)

    # - Cửa ngách ra vào Bếp (800 × 2.200, cao từ đất lên ngưỡng cửa 450)
    draw_rect_box(ctx, *sp(3.20, 2.20), 0.80 * s, 2.20 * s, fill="#fef3c7", stroke="#b45309", lw=1.15)
    draw_dim_h(ctx, sp(3.20, 0)[0], sp(4.00, 0)[0], sp(0, 2.40)[1], "C.NGÁCH: R800×C2.200", "#b45309", sp(0, 2.20)[1], 5.7)

    # - RÈM NHỰA PVC TRONG SUỐT KÉO XẾP DƯỚI ĐÁY DẦM DC2 (x=4.210, cao 3.200 mm)
    draw_line(ctx, *sp(4.21, 3.22), *sp(4.21, 0.02), "#0891b2", 2.0, dash=[3.5, 1.8])
    draw_text(ctx, "Rèm PVC 3.200", *sp(4.21, 2.96), size_pt=5.2, bold=True, color="#0e7490", align="center")

    # - Cửa sổ Phòng khách 3 cánh (Rộng 1.800 × Cao 1.300, Bệ cách sàn 900 / CÁCH MẶT ĐẤT 1.350 mm!)
    draw_rect_box(ctx, *sp(4.80, 2.20), 1.80 * s, 1.30 * s, fill="#bae6fd", stroke="#0284c7", lw=1.2)
    for wx_d in (5.40, 6.00):
        draw_line(ctx, *sp(wx_d, 2.20), *sp(wx_d, 0.90), "#0284c7", 0.85)
    draw_dim_h(ctx, sp(4.80, 0)[0], sp(6.60, 0)[0], sp(0, 2.42)[1], "CS PHÒNG KHÁCH: R1.800 × C1.300", "#0369a1", sp(0, 2.20)[1], 6.0)
    draw_dim_v(ctx, sp(6.76, 0)[0], sp(0, 2.20)[1], sp(0, 0.90)[1], "Cao CS 1.300", "#0369a1", sp(6.60, 0)[0], 5.7)
    draw_dim_v(ctx, sp(6.76, 0)[0], sp(0, 0.90)[1], sp(0, 0.00)[1], "Bệ sàn 900", "#9a3412", sp(6.60, 0)[0], 5.4)
    draw_dim_v(ctx, sp(7.24, 0)[0], sp(0, 0.90)[1], sp(0, -0.45)[1], "Từ mặt đất: 1.350", "#dc2626", sp(6.60, 0)[0], 5.7)

    # - Cửa chính ra vào Mặt tiền vát 45° (Rộng thông thủy 3.600 × Cao 2.650 + Cửa cuốn hạ kín xuống cốt -0.450!)
    draw_rect_box(ctx, *sp(8.62, 2.65), 2.54 * s, 2.65 * s, fill="#e0f2fe", stroke="#0284c7", lw=1.2)
    for gx_p in (9.25, 9.89, 10.52):
        draw_line(ctx, *sp(gx_p, 2.65), *sp(gx_p, 0.00), "#0369a1", 0.75)
    draw_rect_box(ctx, *sp(11.35, 3.01), 0.34 * s, 0.36 * s, fill="#f1f5f9", stroke="#0f172a", lw=1.0)
    draw_line(ctx, *sp(11.88, 2.66), *sp(11.88, -0.45), "#0f766e", 1.8, dash=[4, 2])  # Cửa cuốn hạ sát cốt -0.450
    draw_dim_h(ctx, sp(8.62, 0)[0], sp(11.16, 0)[0], sp(0, 2.82)[1], "CỬA CHÍNH RA VÀO: RỘNG 3.600 × CAO 2.650", "#0f766e", sp(0, 2.65)[1], 5.8)
    draw_dim_v(ctx, sp(8.50, 0)[0], sp(0, 2.65)[1], sp(0, 0.00)[1], "Cửa 2.650", "#0f766e", sp(8.62, 0)[0], 5.8)

    # Cầu thang 21 bậc + Hộp bơm dưới gầm thấp Vế 1 (cao 560 dưới gầm chiếu nghỉ thấp nhất 1.130!)
    rh = 3.60 / 21.0
    for st in range(21):
        sx = 4.34 + (st / 21.0) * 1.86
        draw_rect_box(ctx, *sp(sx, (st + 1) * rh), (1.86 / 21.0) * s, rh * s, fill="#fef3c7", stroke="#b45309", lw=0.55, alpha=0.88)
    draw_rect_box(ctx, *sp(4.48, 0.56), 0.56 * s, 0.56 * s, fill="#cffafe", stroke="#0e7490", lw=0.9)
    draw_text(ctx, "Hộp Bơm", *sp(4.76, 0.24), size_pt=4.8, bold=True, color="#0e7490", align="center")

    draw_dim_v(ctx, ox - 9.5 * MM, sp(0, 3.60)[1], sp(0, 0.00)[1], "CAO TẦNG 1: 3.600", "#b91c1c", ox, 6.6)
    draw_dim_v(ctx, ox - 9.5 * MM, sp(0, 0.00)[1], sp(0, -0.45)[1], "450", "#334155", ox, 5.6)
    # Chuỗi dim ngang định vị toàn bộ tường & cửa dọc Mặt cắt đứng A–A (dưới đáy móng y = -1.32m)
    y_sec_chain = sp(0, -1.32)[1]
    y_sec_ref = sp(0, -0.45)[1]
    for sx1, sx2, slbl, scol in [
        (0.00, 0.86, "860", "#334155"),
        (0.86, 1.86, "1.000", "#0369a1"),
        (1.86, 3.20, "1.340", "#334155"),
        (3.20, 4.00, "800", "#b45309"),
        (4.00, 4.80, "800", "#334155"),
        (4.80, 6.60, "1.800", "#0369a1"),
        (6.60, 8.62, "2.020", "#334155"),
        (8.62, 11.16, "Cửa chính 3.600", "#0f766e"),
        (11.16, 12.00, "840", "#b45309"),
    ]:
        draw_dim_h(ctx, sp(sx1, 0)[0], sp(sx2, 0)[0], y_sec_chain, slbl, scol, y_sec_ref, 5.3)
    # Dim chiều cao Cửa ngách 2.200 & Gầm chiếu nghỉ thấp nhất 1.130 trên Mặt cắt A–A
    draw_dim_v(ctx, sp(3.12, 0)[0], sp(0, 2.20)[1], sp(0, 0.00)[1], "Cửa 2.200", "#b45309", sp(3.20, 0)[0], 5.4)
    draw_dim_v(ctx, sp(5.24, 0)[0], sp(0, 1.13)[1], sp(0, 0.00)[1], "Gầm CN 1.130", "#dc2626", None, 5.2)
    for elev, elbl in [(3.60, "+3.600 (Sàn T2)"), (2.65, "+2.650 (Cửa chính)"), (2.20, "+2.200 (Đỉnh CS/Cửa)"), (0.90, "+0.900 (Bệ CS PK)"), (0.00, "±0.000 (Sàn T1)"), (-0.45, "-0.450 (Nền ngõ)")]:
        ey = sp(0, elev)[1]
        draw_line(ctx, ox + 12.05 * s, ey, ox + 12.38 * s, ey, "#334155", 0.7)
        draw_text(ctx, elbl, ox + 12.42 * s, ey + 2.0, size_pt=5.6, bold=True, color="#0f172a")

    # B. CHI TIẾT MẶT ĐỨNG THI CÔNG TỦ BẾP CHÍNH (y = 120 -> 200 mm bên trái) + KHUNG GHI CHÚ & KHUNG TÊN A4 BÊN PHẢI
    draw_line(ctx, 6.0 * MM, 117.5 * MM, 291.0 * MM, 117.5 * MM, "#94a3b8", 0.7)
    draw_text(ctx, "B. CHI TIẾT MẶT ĐỨNG TỦ BẾP CHÍNH (3.000 × 2.200 mm · CHẬU ĐÔI ÂM SÂU 220 · CS LÙA KÍNH 1 CHIỀU + SONG SẮT)", 9.0 * MM, 122.5 * MM, size_pt=6.8, bold=True, color="#0f766e")

    kx0 = 22.0 * MM
    ky0 = 192.5 * MM
    ks = 28.5 * MM

    def kp(xm, ym):
        return (kx0 + xm * ks, ky0 - ym * ks)

    draw_rect_box(ctx, *kp(0.00, 0.08), 3.00 * ks, 0.08 * ks, fill="#334155", stroke="#0f172a", lw=0.8)
    for x1, x2, l1, l2 in [
        (0.00, 0.81, "Góc chữ L", "(810)"),
        (0.81, 1.61, "Khoang Chậu đôi", "(800)"),
        (1.61, 1.97, "Gia vị", "(360)"),
        (1.97, 2.65, "2 Ngăn nồi & Bếp", "(680)"),
        (2.65, 3.00, "Gạo", "(350)"),
    ]:
        draw_rect_box(ctx, *kp(x1, 0.77), (x2 - x1) * ks, 0.69 * ks, fill="#fed7aa", stroke="#9a3412", lw=0.85)
        draw_text(ctx, l1, *kp((x1 + x2) * 0.5, 0.45), size_pt=5.4, bold=True, color="#7c2d12", align="center", max_w_pt=(x2 - x1) * ks - 3)
        draw_text(ctx, l2, *kp((x1 + x2) * 0.5, 0.27), size_pt=5.3, bold=True, color="#9a3412", align="center")

    draw_rect_box(ctx, *kp(0.00, 0.81), 3.00 * ks, 0.04 * ks, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    draw_rect_box(ctx, *kp(0.84, 0.81), 0.34 * ks, 0.22 * ks, fill="#cbd5e1", stroke="#0369a1", lw=1.0)
    draw_rect_box(ctx, *kp(1.22, 0.81), 0.34 * ks, 0.22 * ks, fill="#cbd5e1", stroke="#0369a1", lw=1.0)
    draw_circle(ctx, *kp(1.72, 0.96), 0.045 * ks, fill="#ef4444", stroke="#7f1d1d", lw=0.8)  # Van khóa đỏ trong bếp!

    draw_rect_box(ctx, *kp(0.00, 1.46), 3.00 * ks, 0.65 * ks, fill="#ccfbf1", stroke="#0d9488", lw=0.8)
    draw_rect_box(ctx, *kp(0.71, 1.42), 1.00 * ks, 0.50 * ks, fill="#bae6fd", stroke="#0284c7", lw=1.1)
    draw_line(ctx, *kp(1.21, 1.42), *kp(1.21, 0.92), "#0369a1", 1.1)
    for sb in range(8):
        sx = 0.78 + sb * 0.122
        draw_line(ctx, *kp(sx, 1.41), *kp(sx, 0.93), "#1e293b", 0.85)

    for x1, x2, ulbl in [(0.00, 0.81, "Tủ trên góc"), (0.81, 1.61, "Giá bát 800"), (1.61, 1.97, "Tủ kho"), (2.65, 3.00, "Gia vị")]:
        draw_rect_box(ctx, *kp(x1, 2.20), (x2 - x1) * ks, 0.74 * ks, fill="#ffffff", stroke="#475569", lw=0.85)
        draw_text(ctx, ulbl, *kp((x1 + x2) * 0.5, 1.82), size_pt=5.4, bold=True, color="#1e293b", align="center", max_w_pt=(x2 - x1) * ks - 3)
    draw_rect_box(ctx, *kp(2.15, 2.20), 0.32 * ks, 0.66 * ks, fill="#cbd5e1", stroke="#334155", lw=0.85)
    draw_rect_box(ctx, *kp(1.95, 1.54), 0.72 * ks, 0.06 * ks, fill="#94a3b8", stroke="#1e293b", lw=0.95)

    draw_dim_h(ctx, kp(0, 0)[0], kp(0.81, 0)[0], ky0 + 10, "810", "#b45309", ky0, 5.8)
    draw_dim_h(ctx, kp(0.81, 0)[0], kp(1.61, 0)[0], ky0 + 10, "800 (Chậu)", "#0369a1", ky0, 5.8)
    draw_dim_h(ctx, kp(1.61, 0)[0], kp(1.97, 0)[0], ky0 + 10, "360", "#b45309", ky0, 5.8)
    draw_dim_h(ctx, kp(1.97, 0)[0], kp(2.65, 0)[0], ky0 + 10, "680 (Bếp)", "#b91c1c", ky0, 5.8)
    draw_dim_h(ctx, kp(2.65, 0)[0], kp(3.00, 0)[0], ky0 + 10, "350", "#b45309", ky0, 5.8)
    draw_dim_v(ctx, kx0 - 8.5 * MM, kp(0, 0.81)[1], kp(0, 0.00)[1], "810", "#0f766e", kx0, 5.8)
    draw_dim_v(ctx, kx0 - 8.5 * MM, kp(0, 1.46)[1], kp(0, 0.81)[1], "650", "#0284c7", kx0, 5.8)
    draw_dim_v(ctx, kx0 - 8.5 * MM, kp(0, 2.20)[1], kp(0, 1.46)[1], "740", "#4f46e5", kx0, 5.8)

    # Ô ghi chú Mặt cắt A-A & Tủ bếp (115 -> 213 mm) + Khung tên A4 (214.5 -> 289.5 mm)
    draw_rect_box(ctx, 114.5 * MM, 125.0 * MM, 98.5 * MM, 77.5 * MM, fill="#f0fdf4", stroke="#16a34a", lw=0.85)
    draw_text(ctx, "THÔNG SỐ KIỂM TRA TRÊN MẶT CẮT ĐỨNG A–A:", 116.5 * MM, 130.2 * MM, size_pt=6.6, bold=True, color="#166534", max_w_pt=94.5 * MM)
    sec_notes = [
        "★ GẠCH LÁT SÀN TẦNG 1: Gạch Porcelain loại 60×60 cm (600×600 mm).",
        "★ GẦM CẦU THANG CHỮ U: Hộp bơm ép sát chân gầm thấp Vế 1 (cao 510);",
        "  lối đi gầm Vế 2 cao thoáng 2.050→3.300mm · Mép sàn giặt T2 thoát đầu 2,14m!",
        "★ TỔNG HỢP CỬA & RÈM NGĂN NHIỆT TRÊN MẶT CẮT A–A:",
        "  • Cửa chính 3.600×2.650: Dốc xe máy 250 LỒI thẳng mũi bậc đá.",
        "  • CS Phòng khách: 1.800×1.300 (Bệ 900) · CS Bếp: 1.000×500 (Bệ 920).",
        "  • Rèm nhựa PVC khu Bếp xây trán tường kín sát trần 3.600 mm.",
        "  • Cả 2 cửa Nhà vệ sinh Tầng 2 (WC P1 & P2) đều mở gọn VÀO TRONG,",
        "    0% chạm Lavabo/Bệt & tiết kiệm 100% không gian phòng ngoài!",
        "  • Téc Sơn Hà 1500L chuyển sang LẮP ĐỨNG + Thang sắt bắt sát tường.",
    ]
    for idx, line in enumerate(sec_notes):
        draw_text(ctx, line, 116.5 * MM, (136.2 + idx * 6.5) * MM, size_pt=5.8, bold=True, color="#b91c1c" if line.startswith("★") else "#1e293b", max_w_pt=94.5 * MM)

    # Khung tên A4 góc dưới phải của tờ 4
    tx, ty, tw, th = 214.5 * MM, 125.0 * MM, 75.0 * MM, 77.5 * MM
    draw_rect_box(ctx, tx, ty, tw, th, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    for dy in (18.0, 38.0, 58.0):
        draw_line(ctx, tx, ty + dy * MM, tx + tw, ty + dy * MM, "#334155", 0.6)
    draw_text(ctx, "NHÀ 2 TẦNG LÔ GÓC VÁT 45°", tx + 2.0 * MM, ty + 7.5 * MM, size_pt=7.4, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Đất: 12.000 × 4.310 mm · Cao T1: 3.600 mm", tx + 2.0 * MM, ty + 14.0 * MM, size_pt=6.0, bold=True, color="#334155", max_w_pt=71.0 * MM)
    draw_text(ctx, "MẶT CẮT ĐỨNG A–A & CHI TIẾT TỦ BẾP", tx + 2.0 * MM, ty + 25.5 * MM, size_pt=6.5, bold=True, color="#be123c", max_w_pt=71.0 * MM)
    draw_text(ctx, "Mã bản vẽ: MC-01  |  Khổ chuẩn: A4 Ngang", tx + 2.0 * MM, ty + 33.0 * MM, size_pt=6.1, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Đối chiếu Dấu cắt A–A trên tờ KT-KC-01", tx + 2.0 * MM, ty + 46.0 * MM, size_pt=6.0, bold=True, color="#0f766e", max_w_pt=71.0 * MM)
    draw_text(ctx, "Tường xây ký hiệu gạch chéo 45° chuẩn TCVN", tx + 2.0 * MM, ty + 53.0 * MM, size_pt=5.8, bold=True, color="#334155", max_w_pt=71.0 * MM)
    draw_text(ctx, f"NGÀY XUẤT HỒ SƠ: {DATE_ONLY_STR}", tx + 2.0 * MM, ty + 66.5 * MM, size_pt=6.8, bold=True, color="#b91c1c", max_w_pt=71.0 * MM)
    draw_text(ctx, "In giấy A4 Ngang tỷ lệ 100% (Fit / Actual)", tx + 2.0 * MM, ty + 73.5 * MM, size_pt=5.8, bold=True, color="#1d4ed8", max_w_pt=71.0 * MM)


def generate_all():
    sheets = [
        build_sheet_1_arch_struct,
        build_sheet_2_plumbing,
        build_sheet_3_electrical,
        build_sheet_4_sections,
    ]

    # 1. Xuất file PDF tổng hợp 4 tờ chuẩn khổ A4 Ngang (297 × 210 mm)
    pdf_surface = cairo.PDFSurface(PDF_ALL_OUT, PAGE_W, PAGE_H)
    pdf_ctx = cairo.Context(pdf_surface)
    for build_fn in sheets:
        build_fn(pdf_ctx)
        pdf_ctx.show_page()
    pdf_surface.finish()

    # 2. Xuất 4 file PDF LẺ TỪNG BẢN VẼ A4 TẦNG 1
    for idx, build_fn in enumerate(sheets):
        s_surf = cairo.PDFSurface(SINGLE_PDFS[idx], PAGE_W, PAGE_H)
        s_ctx = cairo.Context(s_surf)
        build_fn(s_ctx)
        s_ctx.show_page()
        s_surf.finish()

    # 3. Xuất 4 SVG Vector 100% nhúng vào Trình xem CAD 2D — ZOOM VECTOR THẬT BẰNG PIXEL WIDTH (TUYỆT ĐỐI KHÔNG DÙNG CSS transform:scale GÂY MỜ BITMAP!)
    svg_strings = []
    for idx, build_fn in enumerate(sheets):
        tmp_svg = os.path.join(ROOT, f"_tmp_sheet_{idx}.svg")
        svg_surf = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
        svg_ctx = cairo.Context(svg_surf)
        build_fn(svg_ctx)
        svg_surf.finish()
        with open(tmp_svg, "r", encoding="utf-8") as sf:
            svg_txt = sf.read()
        os.remove(tmp_svg)
        svg_txt = svg_txt.replace(
            "<svg ",
            '<svg class="cad-sheet-svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" ',
            1,
        )
        svg_strings.append(svg_txt)

    single_names = [os.path.basename(p) for p in SINGLE_PDFS]

    html_doc = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>4 Bản vẽ Thi công 2D Tầng 1 Chuẩn Khung A4 (Vector Sắc Nét 100% Khi Zoom) — {NOW_STR}</title>
  <style>
    * {{ box-sizing: border-box; user-select: none; }}
    html, body {{
      margin: 0;
      height: 100%;
      overflow: hidden;
      font-family: 'DejaVu Sans', Inter, system-ui, sans-serif;
      background: #1e293b;
      color: #0f172a;
    }}
    .toolbar {{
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
    }}
    .tabs {{
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      align-items: center;
    }}
    .tab-btn {{
      border: 1px solid #475569;
      background: #1e293b;
      color: #e2e8f0;
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      transition: 0.15s;
    }}
    .tab-btn.active {{
      background: #0d9488;
      border-color: #14b8a6;
      color: #ffffff;
    }}
    .actions {{
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      align-items: center;
    }}
    .btn {{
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
    }}
    .btn-zoom {{ background: #334155; color: #ffffff; }}
    .btn-zoom:hover {{ background: #475569; }}
    .btn-pdf {{ background: #dc2626; color: #ffffff; }}
    .btn-pdf:hover {{ background: #b91c1c; }}
    .btn-print {{ background: #2563eb; color: #ffffff; }}
    .btn-print:hover {{ background: #1d4ed8; }}
    .btn-back {{ background: #059669; color: #ffffff; }}
    #cad-viewport {{
      position: fixed;
      top: 52px;
      left: 0;
      right: 0;
      bottom: 0;
      overflow: auto;
      cursor: grab;
      background: #334155;
      scroll-behavior: auto;
    }}
    #cad-viewport::-webkit-scrollbar {{
      width: 14px;
      height: 14px;
    }}
    #cad-viewport::-webkit-scrollbar-track {{
      background: #1e293b;
    }}
    #cad-viewport::-webkit-scrollbar-thumb {{
      background: #0d9488;
      border-radius: 7px;
      border: 2px solid #1e293b;
    }}
    #cad-viewport::-webkit-scrollbar-thumb:hover {{
      background: #14b8a6;
    }}
    #cad-viewport.dragging {{
      cursor: grabbing;
    }}
    /* QUAN TRỌNG: DÙNG THANH CUỘN THẬT (overflow:auto) + KÍCH THƯỚC VECTOR THẬT (TUYỆT ĐỐI KHÔNG transform:scale) -> LĂN BÁNH XE CUỘN CẢ 4 TỜ MƯỢT MÀ & ZOOM 800% SẮC NÉT 100%! */
    #cad-stage {{
      min-width: 100%;
      padding: 20px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }}
    .sheet-card {{
      width: 1260px;
      background: #ffffff;
      border-radius: 6px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.38);
      overflow: hidden;
    }}
    .sheet-card.hidden-sheet {{
      display: none;
    }}
    .cad-sheet-svg {{
      width: 100%;
      height: auto;
      display: block;
      pointer-events: none;
    }}
    .hint-pill {{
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
    }}
    @page {{
      size: A4 landscape;
      margin: 0mm;
    }}
    @media print {{
      html, body {{
        height: auto;
        overflow: visible;
        background: #ffffff;
      }}
      .toolbar, .hint-pill {{ display: none !important; }}
      #cad-viewport {{
        position: static;
        overflow: visible;
        background: #ffffff;
      }}
      #cad-stage {{
        position: static !important;
        left: 0 !important;
        top: 0 !important;
        padding: 0 !important;
        gap: 0 !important;
        display: block;
        width: 100%;
      }}
      .sheet-card {{
        width: 297mm !important;
        box-shadow: none;
        border-radius: 0;
        page-break-after: always;
        break-after: page;
      }}
      .sheet-card.hidden-sheet {{
        display: none !important;
      }}
    }}
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="tabs">
      <span style="background:#dc2626;padding:5px 9px;border-radius:6px;font-size:11px;font-weight:800;">📐 CHUẨN A4 · {NOW_STR}</span>
      <button type="button" class="tab-btn active" data-sheet="0">1️⃣ KT-KC-01: Kiến trúc · Dầm · WC1</button>
      <button type="button" class="tab-btn" data-sheet="1">2️⃣ CN-01: Ống Nước · Bể ngầm &amp; Van tổng</button>
      <button type="button" class="tab-btn" data-sheet="2">3️⃣ ĐN-01: Điện 4 Công tơ &amp; Bếp 40A</button>
      <button type="button" class="tab-btn" data-sheet="3">4️⃣ MC-01: Mặt cắt A–A &amp; Tủ bếp</button>
      <button type="button" class="tab-btn" data-sheet="all">📚 Xem cả 4 tờ A4</button>
    </div>
    <div class="actions">
      <button type="button" class="btn btn-zoom" id="btn-zoom-out">➖</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-reset" title="Đặt lại vừa khung màn hình">100%</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-in">➕</button>
      <a class="btn btn-pdf" id="btn-dl-current" href="{single_names[0]}" download="{single_names[0]}">⬇️ Tải PDF A4 Tờ 1</a>
      <button type="button" class="btn btn-print" onclick="window.print()">🖨️ In Chuẩn Giấy A4</button>
      <a class="btn btn-back" href="Nha_2_Tang_3D_Chia_Se.html">🏠 Mở File 3D Tổng hợp</a>
    </div>
  </header>

  <div id="cad-viewport">
    <div id="cad-stage">
      <section class="sheet-card" data-idx="0">{svg_strings[0]}</section>
      <section class="sheet-card hidden-sheet" data-idx="1">{svg_strings[1]}</section>
      <section class="sheet-card hidden-sheet" data-idx="2">{svg_strings[2]}</section>
      <section class="sheet-card hidden-sheet" data-idx="3">{svg_strings[3]}</section>
    </div>
  </div>

  <div class="hint-pill">
    🖱️ Lăn <strong>Bánh xe chuột</strong> hoặc kéo <strong>Thanh cuộn phải</strong> để cuộn xem liên tục các tờ · 🔍 Giữ <strong>Ctrl + Bánh xe</strong> (hoặc bấm ➕ / ➖) để Zoom Vector 800% không mờ · ✋ Giữ Chuột trái kéo bản vẽ
  </div>

  <script>
    (function () {{
      var viewport = document.getElementById('cad-viewport');
      var stage = document.getElementById('cad-stage');
      var btnReset = document.getElementById('btn-zoom-reset');
      var btnIn = document.getElementById('btn-zoom-in');
      var btnOut = document.getElementById('btn-zoom-out');
      var btnDl = document.getElementById('btn-dl-current');
      var cards = document.querySelectorAll('.sheet-card');
      var tabBtns = document.querySelectorAll('.tab-btn');
      var currentMode = '0';

      var singleFiles = [
        '{single_names[0]}',
        '{single_names[1]}',
        '{single_names[2]}',
        '{single_names[3]}'
      ];

      var BASE_W = 1260;
      var BASE_H = Math.round(BASE_W * (210 / 297));
      var scale = 1.0;
      var isDragging = false;
      var startX = 0;
      var startY = 0;
      var startScrollL = 0;
      var startScrollT = 0;

      function applyVectorLayout() {{
        var targetPxW = Math.round(BASE_W * scale);
        for (var i = 0; i < cards.length; i++) {{
          cards[i].style.width = targetPxW + 'px';
        }}
        stage.style.alignItems = (targetPxW + 40 > viewport.clientWidth) ? 'flex-start' : 'center';
        btnReset.textContent = Math.round(scale * 100) + '%';
      }}

      function fitToScreen() {{
        var vw = viewport.clientWidth || window.innerWidth;
        var vh = viewport.clientHeight || (window.innerHeight - 52);
        if (currentMode === 'all') {{
          scale = Math.min(1.25, Math.max(0.55, (vw - 60) / BASE_W));
        }} else {{
          scale = Math.min((vw - 56) / BASE_W, (vh - 48) / BASE_H);
          scale = Math.max(0.45, Math.min(1.5, scale));
        }}
        applyVectorLayout();
        viewport.scrollLeft = 0;
        viewport.scrollTop = 0;
      }}

      function zoomAtPoint(factor, clientX, clientY) {{
        var rect = viewport.getBoundingClientRect();
        var mx = clientX - rect.left;
        var my = clientY - rect.top;
        var docX = viewport.scrollLeft + mx;
        var docY = viewport.scrollTop + my;
        var nextScale = Math.max(0.40, Math.min(8.0, scale * factor));
        var ratio = nextScale / scale;
        scale = nextScale;
        applyVectorLayout();
        viewport.scrollLeft = Math.max(0, docX * ratio - mx);
        viewport.scrollTop = Math.max(0, docY * ratio - my);
      }}

      // Khi xem cả 4 tờ ('all'): lăn bánh xe chuột cuộn dọc lên xuống tự nhiên qua 4 tờ; Ctrl + Bánh xe luôn Zoom sắc nét!
      window.addEventListener('wheel', function (e) {{
        if (e.ctrlKey) {{
          e.preventDefault();
          var factor = e.deltaY < 0 ? 1.16 : (1 / 1.16);
          zoomAtPoint(factor, e.clientX, e.clientY);
        }} else if (currentMode !== 'all' && viewport.contains(e.target) && scale <= 1.05 && viewport.scrollHeight <= viewport.clientHeight + 8) {{
          e.preventDefault();
          var factorSingle = e.deltaY < 0 ? 1.14 : (1 / 1.14);
          zoomAtPoint(factorSingle, e.clientX, e.clientY);
        }}
      }}, {{ passive: false }});

      viewport.addEventListener('mousedown', function (e) {{
        if (e.button === 0 || e.button === 1) {{
          isDragging = true;
          viewport.classList.add('dragging');
          startX = e.clientX;
          startY = e.clientY;
          startScrollL = viewport.scrollLeft;
          startScrollT = viewport.scrollTop;
        }}
      }});
      window.addEventListener('mousemove', function (e) {{
        if (!isDragging) return;
        viewport.scrollLeft = startScrollL - (e.clientX - startX);
        viewport.scrollTop = startScrollT - (e.clientY - startY);
      }});
      window.addEventListener('mouseup', function () {{
        isDragging = false;
        viewport.classList.remove('dragging');
      }});

      btnIn.addEventListener('click', function () {{
        zoomAtPoint(1.25, window.innerWidth * 0.5, window.innerHeight * 0.5);
      }});
      btnOut.addEventListener('click', function () {{
        zoomAtPoint(1 / 1.25, window.innerWidth * 0.5, window.innerHeight * 0.5);
      }});
      btnReset.addEventListener('click', fitToScreen);

      tabBtns.forEach(function (btn) {{
        btn.addEventListener('click', function () {{
          var key = btn.getAttribute('data-sheet');
          currentMode = key;
          tabBtns.forEach(function (b) {{ b.classList.toggle('active', b === btn); }});
          cards.forEach(function (c) {{
            var show = (key === 'all') || (c.getAttribute('data-idx') === key);
            c.classList.toggle('hidden-sheet', !show);
          }});
          if (key === 'all') {{
            btnDl.href = 'Ban_Ve_Thi_Cong_2D_Tang_1.pdf';
            btnDl.setAttribute('download', 'Ban_Ve_Thi_Cong_2D_Tang_1.pdf');
            btnDl.textContent = '⬇️ Tải PDF A4 Cả 4 Tờ';
          }} else {{
            var idx = Number(key);
            btnDl.href = singleFiles[idx];
            btnDl.setAttribute('download', singleFiles[idx]);
            btnDl.textContent = '⬇️ Tải PDF A4 Tờ ' + (idx + 1);
          }}
          fitToScreen();
        }});
      }});

      window.addEventListener('resize', fitToScreen);
      fitToScreen();
    }})();
  </script>
</body>
</html>
"""
    with open(HTML_OUT, "w", encoding="utf-8") as hf:
        hf.write(html_doc)

    print(f"PDF_ALL_A4_OK: {PDF_ALL_OUT} ({os.path.getsize(PDF_ALL_OUT):,} bytes)")
    for sp_path in SINGLE_PDFS:
        print(f"PDF_SINGLE_A4_OK: {sp_path} ({os.path.getsize(sp_path):,} bytes)")
    print(f"HTML_SHARP_VECTOR_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
