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
import re
import cairo

ROOT = os.path.dirname(os.path.abspath(__file__))
PDF_ALL_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Tang_1.pdf")
PDF_FULL_12_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Toan_Nha_12_To.pdf")
PDF_FULL_16_OUT = os.path.join(ROOT, "Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf")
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
    ctx.new_path()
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
    ctx.new_path()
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


def _measure_text_w(ctx, label, font_pt, bold=True):
    ctx.save()
    ctx.select_font_face(
        FONT_FAMILY,
        cairo.FONT_SLANT_NORMAL,
        cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL,
    )
    ctx.set_font_size(font_pt)
    ext = ctx.text_extents(label)
    ctx.restore()
    return ext.width


def draw_dim_h(ctx, x1, x2, y_line, label, color="#1d4ed8", tick_y_ref=None, font_pt=6.8):
    if tick_y_ref is not None:
        draw_line(ctx, x1, tick_y_ref, x1, y_line, color=color, lw=0.45, dash=[2, 1.6])
        draw_line(ctx, x2, tick_y_ref, x2, y_line, color=color, lw=0.45, dash=[2, 1.6])
    draw_line(ctx, x1, y_line, x2, y_line, color=color, lw=0.85)
    for xp in (x1, x2):
        draw_line(ctx, xp - 2.3, y_line + 2.3, xp + 2.3, y_line - 2.3, color=color, lw=1.05)
    mx = (x1 + x2) * 0.5
    tw = _measure_text_w(ctx, label, font_pt, True) + 2.6
    draw_rect_box(ctx, mx - tw * 0.5, y_line - font_pt - 1.5, tw, font_pt + 1.8, fill="#ffffff", stroke=None, alpha=0.92)
    draw_text(ctx, label, mx, y_line - 1.3, size_pt=font_pt, bold=True, color=color, align="center")


def draw_dim_v(ctx, x_line, y1, y2, label, color="#b91c1c", tick_x_ref=None, font_pt=6.8):
    if tick_x_ref is not None:
        draw_line(ctx, tick_x_ref, y1, x_line, y1, color=color, lw=0.45, dash=[2, 1.6])
        draw_line(ctx, tick_x_ref, y2, x_line, y2, color=color, lw=0.45, dash=[2, 1.6])
    draw_line(ctx, x_line, y1, x_line, y2, color=color, lw=0.85)
    for yp in (y1, y2):
        draw_line(ctx, x_line - 2.3, yp + 2.3, x_line + 2.3, yp - 2.3, color=color, lw=1.05)
    my = (y1 + y2) * 0.5
    tw = _measure_text_w(ctx, label, font_pt, True) + 2.6
    ctx.save()
    ctx.translate(x_line - 3.6, my)
    ctx.rotate(-math.pi / 2)
    draw_rect_box(ctx, -tw * 0.5, -font_pt - 0.5, tw, font_pt + 1.8, fill="#ffffff", stroke=None, alpha=0.92)
    draw_text(ctx, label, 0, -0.3, size_pt=font_pt, bold=True, color=color, align="center")
    ctx.restore()


def draw_dim_aligned(ctx, p1, p2, label, color="#1d4ed8", ref1=None, ref2=None, font_pt=5.2, text_offset=-3.2):
    """Vẽ đường dim song song theo 2 điểm bất kỳ (dùng cho mặt tiền vát 45° & bậc tam cấp)."""
    x1, y1 = p1
    x2, y2 = p2
    dx, dy = x2 - x1, y2 - y1
    dist = math.hypot(dx, dy)
    if dist < 1e-3:
        return
    ux, uy = dx / dist, dy / dist
    nx, ny = -uy, ux  # vector pháp tuyến
    if ref1 is not None:
        draw_line(ctx, ref1[0], ref1[1], x1, y1, color=color, lw=0.45, dash=[2, 1.6])
    if ref2 is not None:
        draw_line(ctx, ref2[0], ref2[1], x2, y2, color=color, lw=0.45, dash=[2, 1.6])
    draw_line(ctx, x1, y1, x2, y2, color=color, lw=0.85)
    # Gạch chéo 45° tại 2 đầu mút dim
    tx = (ux + nx) * 1.9
    ty = (uy + ny) * 1.9
    for px, py in ((x1, y1), (x2, y2)):
        draw_line(ctx, px - tx, py - ty, px + tx, py + ty, color=color, lw=1.0)
    mx, my = (x1 + x2) * 0.5, (y1 + y2) * 0.5
    ang = math.atan2(dy, dx)
    # Luôn giữ chữ thuận chiều đọc (không bị lộn ngược)
    if ang > math.pi * 0.5 or ang < -math.pi * 0.5:
        ang += math.pi
    tw = _measure_text_w(ctx, label, font_pt, True) + 2.4
    ctx.save()
    ctx.translate(mx, my)
    ctx.rotate(ang)
    draw_rect_box(ctx, -tw * 0.5, text_offset - font_pt + 0.4, tw, font_pt + 1.6, fill="#ffffff", stroke=None, alpha=0.92)
    draw_text(ctx, label, 0, text_offset + 0.8, size_pt=font_pt, bold=True, color=color, align="center")
    ctx.restore()


def draw_leader_badge(ctx, target_x, target_y, box_x, box_y, text, bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=5.5):
    """Vẽ hộp nhãn mã hiệu dầm/cấu kiện đặt ở vùng trống kèm đường gióng mảnh + chấm tròn chỉ đúng vào cấu kiện (0% đè lên bậc thang!)."""
    tw = _measure_text_w(ctx, text, size_pt, True) + 6.5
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
    z_cut = 3.24
    x_left_pt, y_cut = tr.pt(-0.55, z_cut)
    x_right_pt, _ = tr.pt(12.25, z_cut)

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

    # Ghi chú rõ tên mặt cắt & hướng chiếu ở vùng sàn trống Phòng khách (giữa Trục 2 và đường dim lọt lòng x=7.66)
    aa_lbl = "▲ HƯỚNG NHÌN MẶT CẮT ĐỨNG A–A (XEM TỜ MC-01)"
    aa_w = _measure_text_w(ctx, aa_lbl, 4.9, True) + 10.0
    mx, _ = tr.pt(6.02, z_cut)
    draw_rect_box(ctx, mx - aa_w * 0.5, y_cut - 9.0, aa_w, 8.2, fill="#fff1f2", stroke="#be123c", lw=0.65, alpha=0.95)
    draw_text(ctx, aa_lbl, mx, y_cut - 2.9, size_pt=4.9, bold=True, color="#be123c", align="center")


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
    step1 = 5.0 if len(col1_lines) >= 8 else 5.7
    y0_1 = 8.8 if len(col1_lines) >= 8 else 9.3
    sz1 = 5.8 if len(col1_lines) >= 8 else 6.0
    for idx, line in enumerate(col1_lines[:8]):
        c_txt = "#b91c1c" if line.startswith("★") else "#1e293b"
        draw_text(ctx, line, x1 + 2.0 * MM, y_top + (y0_1 + idx * step1) * MM, size_pt=sz1, bold=True, color=c_txt, max_w_pt=98.0 * MM)

    # Cột 2 (111.0 -> 213.0 mm, rộng 102 mm)
    x2, w2 = 111.0 * MM, 102.0 * MM
    draw_rect_box(ctx, x2, y_top, w2, h_box, fill=bg2, stroke=bd2, lw=0.85)
    draw_text(ctx, col2_title, x2 + 2.0 * MM, y_top + 4.3 * MM, size_pt=6.8, bold=True, color="#0f172a", max_w_pt=98.0 * MM)
    step2 = 5.0 if len(col2_lines) >= 8 else 5.7
    y0_2 = 8.8 if len(col2_lines) >= 8 else 9.3
    sz2 = 5.8 if len(col2_lines) >= 8 else 6.0
    for idx, line in enumerate(col2_lines[:8]):
        c_txt = "#b91c1c" if line.startswith("★") else "#1e293b"
        draw_text(ctx, line, x2 + 2.0 * MM, y_top + (y0_2 + idx * step2) * MM, size_pt=sz2, bold=True, color=c_txt, max_w_pt=98.0 * MM)

    # Khung tên kỹ thuật A4 góc dưới phải (214.5 -> 289.5 mm, rộng 75 mm)
    tx, tw = 214.5 * MM, 75.0 * MM
    draw_rect_box(ctx, tx, y_top, tw, h_box, fill="#f8fafc", stroke="#0f172a", lw=0.95)
    for dy in (11.5, 23.0, 36.0):
        draw_line(ctx, tx, y_top + dy * MM, tx + tw, y_top + dy * MM, "#334155", 0.6)
    draw_text(ctx, "NHÀ 2 TẦNG LÔ GÓC VÁT 45°", tx + 2.0 * MM, y_top + 5.2 * MM, size_pt=7.2, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Đất: 12.000 × 4.310 mm · Cao T1: 3.600 mm", tx + 2.0 * MM, y_top + 9.6 * MM, size_pt=5.8, bold=True, color="#334155", max_w_pt=71.0 * MM)
    draw_text(ctx, sheet_title, tx + 2.0 * MM, y_top + 16.5 * MM, size_pt=6.2, bold=True, color="#0f766e", max_w_pt=71.0 * MM)
    draw_text(ctx, f"Mã bản vẽ: {sheet_code}  |  Khổ chuẩn: A4 Ngang", tx + 2.0 * MM, y_top + 21.0 * MM, size_pt=6.0, bold=True, color="#0f172a", max_w_pt=71.0 * MM)
    draw_text(ctx, "Tỷ lệ Mặt bằng: ~1:55 (Chuẩn khung A4)", tx + 2.0 * MM, y_top + 28.2 * MM, size_pt=6.0, bold=True, color="#1d4ed8", max_w_pt=71.0 * MM)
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

    z_axis_top = -0.64 if show_balcony_line else -0.58
    z_axis_bot = 5.64 if show_balcony_line else 5.26
    for aid, ax in axes_x:
        x1, y1 = tr.pt(ax, z_axis_top)
        x2, y2 = tr.pt(ax, z_axis_bot)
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
    y_d1 = tr.pt(0, -1.00 if show_balcony_line else -0.92)[1]
    y_d2 = tr.pt(0, -1.30 if show_balcony_line else -1.26)[1]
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
        # 3 Cột trụ góc Ban công T2 + 3 Cột trụ BTCT đỡ lan can (TB-BC1/2 mặt ngõ 8m & TB-BC3 mặt vát 45°)
        for px_b, pz_b in [(0.14, 5.13), (2.64, 5.13), (5.82, 5.13), (8.32, 5.13)]:
            bx_p, by_p = tr.pt(px_b - 0.075, pz_b - 0.075)
            draw_rect_box(ctx, bx_p, by_p, tr.len(0.15), tr.len(0.15), fill="#dcfce7", stroke="#047857", lw=0.9)
        d_rot = 0.075 * math.sqrt(2.0)
        for px_b, pz_b in [(10.0878, 3.3622), (11.88, 1.57)]:
            rot_pts = [tr.pt(px_b - d_rot, pz_b), tr.pt(px_b, pz_b - d_rot), tr.pt(px_b + d_rot, pz_b), tr.pt(px_b, pz_b + d_rot)]
            draw_poly(ctx, rot_pts, fill="#dcfce7", stroke="#047857", lw=0.9, close=True)


def draw_t1_walls_and_columns(ctx, tr, wall_fill="#cbd5e1", show_wc_detail_dims=True):
    # Đa giác sàn Tầng 1 vuông vắn kín trọn chỉ giới đất (100% tam cấp, dốc xe máy & bệ cây nằm ngoài ranh giới đất!)
    f1_poly = [
        tr.pt(0, 0), tr.pt(12.00, 0), tr.pt(12.00, 0.30),
        tr.pt(7.99, 4.31), tr.pt(0, 4.31),
    ]
    draw_poly(ctx, f1_poly, fill="#ffffff", stroke="#334155", lw=0.95)

    # Chỉ giới mặt tiền vát 45° + Tam cấp 3×250 (2×1.160) + Dốc xe máy 300 + 2 Bệ cây 490×500 nằm hoàn toàn NGOÀI ranh giới đất (dưới ban công T2 đua 900)!
    p_b1 = tr.pt(7.99, 4.31)
    p_b2 = tr.pt(12.00, 0.30)
    draw_line(ctx, p_b1[0], p_b1[1], p_b2[0], p_b2[1], color="#dc2626", lw=1.1, dash=[5, 2])
    cx_f, cz_f = 9.995, 2.305
    u_par = (1.0 / math.sqrt(2), -1.0 / math.sqrt(2))
    u_in = (-1.0 / math.sqrt(2), -1.0 / math.sqrt(2))
    u_out = (1.0 / math.sqrt(2), 1.0 / math.sqrt(2))

    def f_pt(s_par, d_in):
        return tr.pt(cx_f + s_par * u_par[0] + d_in * u_in[0], cz_f + s_par * u_par[1] + d_in * u_in[1])

    def f_out(s_par, d_out):
        return tr.pt(cx_f + s_par * u_par[0] + d_out * u_out[0], cz_f + s_par * u_par[1] + d_out * u_out[1])

    # Bậc 3 (cốt ±0,00 m) kéo sát vào ngưỡng cửa cuốn tại chỉ giới đất (d_in = 0.00 -> 0.11)
    draw_poly(ctx, [f_pt(-1.31, 0.00), f_pt(1.31, 0.00), f_pt(1.31, 0.11), f_pt(-1.31, 0.11)], fill="#cbd5e1", stroke="#1e293b", lw=0.7)

    # 2 Vế bậc ngoài ranh giới đất đối xứng trái (-1.31..-0.20) & phải (+0.20..+1.31): 2 bậc × 280 = 560 mm (d_out = 0.00 -> 0.56)
    for s0, s1 in [(-1.31, -0.20), (0.20, 1.31)]:
        for step_i in range(2):
            d0 = step_i * 0.28
            d1 = (step_i + 1) * 0.28
            draw_poly(ctx, [f_out(s0, d0), f_out(s1, d0), f_out(s1, d1), f_out(s0, d1)], fill="#e2e8f0" if step_i % 2 == 0 else "#cbd5e1", stroke="#1e293b", lw=0.7)

    # Ram dốc dắt xe máy rộng 400 × dài 840 mm (dài thêm đúng 1 bậc 280 mm · 3×280=840 · gọn dưới ban công T2 đua 900)
    draw_poly(ctx, [f_out(-0.20, 0.00), f_out(0.20, 0.00), f_out(0.20, 0.84), f_out(-0.20, 0.84)], fill="#fde68a", stroke="#b45309", lw=0.95)
    for rg_d in (0.14, 0.28, 0.42, 0.56, 0.70):
        rp1 = f_out(-0.18, rg_d)
        rp2 = f_out(0.18, rg_d)
        draw_line(ctx, rp1[0], rp1[1], rp2[0], rp2[1], color="#b45309", lw=0.45)

    # 2 Bệ chậu cây Granite 490×560 mm + Cây cảnh dáng cao hai bên bậc tam cấp NGOÀI ranh giới đất (d_out = 0.00..0.56)
    for s_left, s_right, sp_c in [(-1.80, -1.31, -1.555), (1.31, 1.80, 1.555)]:
        draw_poly(ctx, [f_out(s_left, 0.00), f_out(s_right, 0.00), f_out(s_right, 0.56), f_out(s_left, 0.56)], fill="#dcfce7", stroke="#15803d", lw=0.8)
        px_t, py_t = f_out(sp_c, 0.28)
        draw_circle(ctx, px_t, py_t, tr.len(0.16), fill="#86efac", stroke="#166534", lw=0.8)

    # Tường gạch bao Tầng 1 đồng bộ tường 110 mm (0,11 m) bám mép ngoài đất để tối ưu diện tích lọt lòng
    x0, y0 = tr.pt(0, 0)
    draw_brick_hatch_rect(ctx, x0, y0, tr.len(12.00), tr.len(0.11), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, x0, y0, tr.len(0.11), tr.len(4.31), fill=wall_fill, stroke="#0f172a", lw=1.0)
    for wx1, wx2 in [(0.11, 0.86), (1.86, 3.20), (4.00, 4.80), (6.60, 7.99)]:
        px, py = tr.pt(wx1, 4.20)
        draw_brick_hatch_rect(ctx, px, py, tr.len(wx2 - wx1), tr.len(0.11), fill=wall_fill, stroke="#0f172a", lw=1.0)
    for s_a, s_b in [(-2.84, -1.80), (1.80, 2.84)]:
        w_pts = [f_pt(s_a, 0.0), f_pt(s_b, 0.0), f_pt(s_b, 0.11), f_pt(s_a, 0.11)]
        draw_poly(ctx, w_pts, fill=wall_fill, stroke="#0f172a", lw=1.0)

    # Tường gạch ngăn WC Tầng 1 (tường bao 110 -> lọt lòng 1.430 × 1.190 mm; đố tường 245 + Cửa WC 745 + đố tường 200 = 1.190!)
    draw_brick_hatch_rect(ctx, *tr.pt(0.11, 1.30), tr.len(1.54), tr.len(0.11), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, *tr.pt(1.54, 0.11), tr.len(0.11), tr.len(0.245), fill=wall_fill, stroke="#0f172a", lw=1.0)
    draw_brick_hatch_rect(ctx, *tr.pt(1.54, 1.10), tr.len(0.11), tr.len(0.31), fill=wall_fill, stroke="#0f172a", lw=1.0)
    # Gờ đá Granite chắn nước cao 45 mm tại ngưỡng cửa WC1 (z = 0.355 -> 1.100 = 745 mm)
    draw_rect_box(ctx, *tr.pt(1.53, 0.355), tr.len(0.13), tr.len(0.745), fill="#cbd5e1", stroke="#475569", lw=0.85)

    # CHUỖI DIM KÍCH THƯỚC CHI TIẾT TƯỜNG & CỬA NHÀ VỆ SINH TẦNG 1 (Đặt phía trên Trục B để không đè vào Tủ lạnh SBS!)
    if show_wc_detail_dims:
        # 1) Chuỗi dim ngang tường WC1: 110 (tường) + 1.430 (lọt lòng WC1) + 110 (tường) = 1.650
        y_wc_ref = tr.pt(0, 0.00)[1]
        draw_dim_h(ctx, tr.pt(0.11, 0)[0], tr.pt(1.54, 0)[0], tr.pt(0, -0.25)[1], "WC1: 1.430", "#c2410c", y_wc_ref, 5.4)
        # 2) Chuỗi dim dọc chi tiết vách cửa WC1: 245 (đố tường) + 745 (Cửa WC1 gồm khung) + 200 (đố tường) = 1.190 (lọt lòng)
        x_wc_v1 = tr.pt(2.02, 0)[0]
        x_wc_v2 = tr.pt(2.58, 0)[0]
        x_wc_ref = tr.pt(1.65, 0)[0]
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 0.11)[1], tr.pt(0, 0.355)[1], "245", "#c2410c", x_wc_ref, 4.9)
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 0.355)[1], tr.pt(0, 1.10)[1], "Cửa 745", "#0369a1", x_wc_ref, 5.4)
        draw_dim_v(ctx, x_wc_v1, tr.pt(0, 1.10)[1], tr.pt(0, 1.30)[1], "200", "#c2410c", x_wc_ref, 4.9)
        draw_dim_v(ctx, x_wc_v2, tr.pt(0, 0.11)[1], tr.pt(0, 1.30)[1], "WC1: 1.190", "#9a3412", x_wc_ref, 5.6)

    # Cửa sổ Bếp (1.000×500), Cửa ngách Bếp (800×2.200), Cửa sổ Phòng khách (1.800×1.300) trên tường bao 110 mm (z = 4.20..4.31)
    draw_rect_box(ctx, *tr.pt(0.86, 4.20), tr.len(1.00), tr.len(0.11), fill="#bae6fd", stroke="#0284c7", lw=1.0)
    draw_line(ctx, *tr.pt(0.86, 4.24), *tr.pt(1.40, 4.24), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(1.32, 4.27), *tr.pt(1.86, 4.27), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(0.88, 4.21), *tr.pt(1.84, 4.21), "#1e293b", 0.9, dash=[2, 2])

    hx, hy = tr.pt(4.00, 4.31)
    draw_line(ctx, hx, hy, hx, hy + tr.len(0.80), "#b45309", 1.5)
    ctx.save()
    set_color(ctx, "#d97706")
    ctx.set_line_width(0.75)
    ctx.set_dash([3, 2])
    ctx.arc(hx, hy, tr.len(0.80), math.pi * 0.5, math.pi)
    ctx.stroke()
    ctx.restore()

    draw_rect_box(ctx, *tr.pt(4.80, 4.20), tr.len(1.80), tr.len(0.11), fill="#bae6fd", stroke="#0284c7", lw=1.0)
    draw_line(ctx, *tr.pt(4.80, 4.24), *tr.pt(5.74, 4.24), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(5.66, 4.275), *tr.pt(6.60, 4.275), "#0369a1", 1.4)
    draw_line(ctx, *tr.pt(4.82, 4.212), *tr.pt(6.58, 4.212), "#1e293b", 0.85, dash=[2, 2])

    # Cửa nhôm kính NVS WC1 (745 × 2.020 mm bao gồm cả khung)
    wx_h, wy_h = tr.pt(1.65, 0.355)
    draw_line(ctx, wx_h, wy_h, wx_h + tr.len(0.745), wy_h, "#334155", 1.6)
    ctx.save()
    set_color(ctx, "#475569")
    ctx.set_line_width(0.75)
    ctx.set_dash([2.5, 2])
    ctx.arc(wx_h, wy_h, tr.len(0.745), 0, math.pi * 0.5)
    ctx.stroke()
    ctx.restore()

    # Mặt Cửa cuốn tự động ngoài cùng (d_in = 0.027, lô cuốn & hộp kỹ thuật lắp phía ngoài dưới gầm BC T2!)
    # + Cửa kính cường lực 4×900 mm (2 vách cố định biên d_in=0.13 + 2 cánh trượt giữa 920mm chồng mép 20mm tại d_in=0.172)
    draw_poly(ctx, [f_out(-1.94, 0.00), f_out(1.94, 0.00), f_out(1.94, 0.285), f_out(-1.94, 0.285)], fill=None, stroke="#0f766e", lw=0.75, dash=[2.5, 2], close=True)
    sc1 = f_pt(-1.80, 0.027)
    sc2 = f_pt(1.80, 0.027)
    draw_line(ctx, sc1[0], sc1[1], sc2[0], sc2[1], "#0f766e", 1.8, dash=[4, 2])
    # 2 vách kính cố định biên (900 mm × 2)
    for sa, sb in [(-1.80, -0.90), (0.90, 1.80)]:
        fa = f_pt(sa, 0.13)
        fb = f_pt(sb, 0.13)
        draw_line(ctx, fa[0], fa[1], fb[0], fb[1], "#0369a1", 2.0)
    # 2 cánh kính trượt giữa (bản kính 920 mm chồng mép 20 mm)
    for sa, sb in [(-0.92, 0.00), (0.00, 0.92)]:
        ga = f_pt(sa, 0.172)
        gb = f_pt(sb, 0.172)
        draw_line(ctx, ga[0], ga[1], gb[0], gb[1], "#0284c7", 1.8)
    # Vạch đố đứng tại -1.80, -0.90, 0.00, +0.90, +1.80
    for s_m in (-1.80, -0.90, 0.90, 1.80):
        ma = f_pt(s_m, 0.105)
        mb = f_pt(s_m, 0.155)
        draw_line(ctx, ma[0], ma[1], mb[0], mb[1], "#0f172a", 0.9)
    ca = f_pt(0.00, 0.152)
    cb = f_pt(0.00, 0.192)
    draw_line(ctx, ca[0], ca[1], cb[0], cb[1], "#0369a1", 0.85)
    # 2 mũi tên mảnh chỉ hướng trượt mở tách sang 2 bên
    for dir_s in (-1.0, 1.0):
        p_tail = f_pt(dir_s * 0.20, 0.225)
        p_head = f_pt(dir_s * 0.72, 0.225)
        draw_line(ctx, p_tail[0], p_tail[1], p_head[0], p_head[1], "#0284c7", 0.7)
        ah1 = f_pt(dir_s * 0.60, 0.195)
        ah2 = f_pt(dir_s * 0.60, 0.255)
        draw_line(ctx, p_head[0], p_head[1], ah1[0], ah1[1], "#0284c7", 0.7)
        draw_line(ctx, p_head[0], p_head[1], ah2[0], ah2[1], "#0284c7", 0.7)

    # RÈM NHỰA PVC TRONG SUỐT KÉO XẾP NGĂN LẠNH ĐIỀU HÒA & MÙI BẾP DƯỚI ĐÁY DẦM DC2 TRỤC 2 (x = 4.21, z = 0.225 -> 4.085)
    pvc_p1 = tr.pt(4.21, 0.23)
    pvc_p2 = tr.pt(4.21, 4.08)
    draw_line(ctx, pvc_p1[0], pvc_p1[1], pvc_p2[0], pvc_p2[1], "#0891b2", 2.0, dash=[3.5, 2.0])

    cols = [
        ("C1", 0.11, 0.11, 0.29, -0.04), ("C2", 0.11, 4.20, -0.18, 4.06),
        ("C3", 4.23, 0.11, 4.41, -0.04), ("C4", 4.23, 4.20, 4.41, 4.10),
        ("C5", 7.18, 0.11, 7.36, -0.04), ("C6", 7.18, 4.20, 7.38, 4.10),
        ("C7", 11.17, 0.11, 11.35, -0.04),
        ("CB1", 7.94, 4.20, 7.82, 4.04), ("CB2", 11.88, 0.22, 11.62, 0.39),
    ]
    for cid, cx, cz, lx, lz in cols:
        px, py = tr.pt(cx - 0.11, cz - 0.11)
        draw_rect_box(ctx, px, py, tr.len(0.22), tr.len(0.22), fill="#1e293b", stroke="#0f172a", lw=1.0)
        tx, ty = tr.pt(lx, lz)
        draw_rect_box(ctx, tx - 5.5, ty - 5.8, 11.0, 6.8, fill="#ffffff", stroke=None, alpha=0.88)
        draw_text(ctx, cid, tx, ty, size_pt=6.0, bold=True, color="#0f172a", align="center")


def draw_staircase_21(ctx, tr):
    x0, w, gap, x1 = 4.34, 0.90, 0.06, 6.20
    cx = 5.27
    z0, lz = 0.14, 1.04
    tread = 0.220
    n_f1, n_wind, n_f2 = 7, 6, 7
    z1_f1 = lz + n_f1 * tread  # 2.58 m
    z1_f2 = lz + n_f2 * tread  # 2.58 m (cách mép cửa Phòng 2 z=2.70m đúng 12 cm!)
    xf2 = x0 + w + gap
    draw_rect_box(ctx, *tr.pt(x0, z0), tr.len(x1 - x0), tr.len(lz - z0), fill="#fefce8", stroke="#334155", lw=0.9)
    z_ray30 = lz - (cx - x0) * math.tan(math.pi / 6)
    dx_ray60 = (lz - z0) / math.tan(math.pi / 3)
    for target in [(x0, lz), (x0, z_ray30), (cx - dx_ray60, z0), (cx, z0), (cx + dx_ray60, z0), (x1, z_ray30), (x1, lz)]:
        draw_line(ctx, *tr.pt(cx, lz), *tr.pt(*target), "#475569", 0.7)

    # Các bậc thẳng Vế 1 (1..9) và Vế 2 (16..20)
    for i in range(n_f1):
        zb1 = lz + (n_f1 - 1 - i) * tread
        draw_rect_box(ctx, *tr.pt(x0, zb1), tr.len(w), tr.len(tread), fill="#f8fafc", stroke="#475569", lw=0.7)
    for i in range(n_f2):
        zb2 = lz + i * tread
        draw_rect_box(ctx, *tr.pt(xf2, zb2), tr.len(w), tr.len(tread), fill="#f8fafc", stroke="#475569", lw=0.7)

    # Đường mũi tên hướng đi lên đặt lệch mép ngoài (x0+0.20 -> chiếu nghỉ -> xf2+0.70) để KHÔNG cắt ngang qua chữ số bậc!
    climb_pts = [tr.pt(x0 + 0.20, z1_f1 - 0.06), tr.pt(x0 + 0.20, 0.68), tr.pt(xf2 + 0.70, 0.68), tr.pt(xf2 + 0.70, z1_f2 - 0.08)]
    draw_poly(ctx, climb_pts, fill=None, stroke="#059669", lw=0.95, close=False)
    ax_end, ay_end = tr.pt(xf2 + 0.70, z1_f2 - 0.04)
    draw_poly(ctx, [(ax_end, ay_end), (ax_end - 2.3, ay_end - 4.2), (ax_end + 2.3, ay_end - 4.2)], fill="#059669", stroke="#059669", lw=0.5)

    # Vẽ nền tròn trắng sạch dưới toàn bộ 20 số bậc (1..20) giúp chữ số luôn nổi bật 100%, không bị nét bậc hay đường điện cắt qua!
    for i in range(n_f1):
        zb1 = lz + (n_f1 - 1 - i) * tread
        nx1, ny1 = tr.pt(x0 + 0.50, zb1 + 0.11)
        draw_circle(ctx, nx1, ny1, 3.6, fill="#ffffff", stroke=None, alpha=0.94)
        draw_text(ctx, str(i + 1), nx1, ny1 + 1.9, size_pt=5.5, bold=True, color="#0f172a", align="center")
    for i in range(n_f2):
        zb2 = lz + i * tread
        nx2, ny2 = tr.pt(xf2 + 0.40, zb2 + 0.11)
        draw_circle(ctx, nx2, ny2, 3.8, fill="#ffffff", stroke=None, alpha=0.94)
        draw_text(ctx, str(n_f1 + n_wind + 1 + i), nx2, ny2 + 1.9, size_pt=5.5, bold=True, color="#0f172a", align="center")

    w_centers = [(4.64, 0.86), (4.68, 0.50), (5.06, 0.42), (5.48, 0.42), (5.86, 0.50), (5.90, 0.86)]
    for wi, (wx, wz) in enumerate(w_centers):
        wnx, wny = tr.pt(wx, wz)
        draw_circle(ctx, wnx, wny, 3.7, fill="#fefce8", stroke=None, alpha=0.94)
        draw_text(ctx, str(n_f1 + 1 + wi), wnx, wny + 1.9, size_pt=5.5, bold=True, color="#b45309", align="center")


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

    # Bình nóng lạnh 20L nét đứt treo cao trên tường hậu WC1 (không tô đặc để lộ rõ ký hiệu bồn cầu & lavabo bên dưới)
    draw_round_rect(ctx, *tr.pt(0.65, 0.16), tr.len(0.54), tr.len(0.19), tr.len(0.04), fill=None, stroke="#ea580c", lw=0.75)

    # 4) KHU TỦ BẾP CHỮ L + CHẬU RỬA BÁT ĐÔI INOX BO GÓC THẬT + VÒI CỔ NGỖNG + BẾP TỪ ĐÔI
    draw_round_rect(ctx, *tr.pt(0.15, 1.54), tr.len(0.62), tr.len(0.88), tr.len(0.03), fill="#f1f5f9", stroke="#334155", lw=0.9)
    draw_text(ctx, "TỦ LẠNH", *tr.pt(0.50, 1.95), size_pt=5.4, bold=True, color="#0f172a", align="center")
    draw_text(ctx, "SBS 900", *tr.pt(0.50, 2.15), size_pt=5.1, bold=True, color="#334155", align="center")

    draw_rect_box(ctx, *tr.pt(0.15, 2.43), tr.len(0.60), tr.len(0.60), fill="#ffedd5", stroke="#9a3412", lw=0.9)
    draw_text(ctx, "LÒ 600", *tr.pt(0.50, 2.77), size_pt=5.3, bold=True, color="#9a3412", align="center")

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
    draw_text(ctx, "CHẬU ĐÔI ÂM 220", *tr.pt(1.40, 3.43), size_pt=4.9, bold=True, color="#0369a1", align="center")

    # Van khóa tay gạt ĐỎ trong bếp (x=1.85, z=4.06) & Vòi rửa + Phễu sàn Inox ngoài ngõ (x=1.82, z=4.44)
    draw_circle(ctx, *tr.pt(1.85, 4.04), tr.len(0.042), fill="#ef4444", stroke="#7f1d1d", lw=0.75)

    # Bếp từ đôi mặt kính đen vát cạnh
    draw_round_rect(ctx, *tr.pt(2.12, 3.58), tr.len(0.68), tr.len(0.40), tr.len(0.025), fill="#1e293b", stroke="#0f172a", lw=0.9)
    draw_circle(ctx, *tr.pt(2.29, 3.77), tr.len(0.095), fill=None, stroke="#ef4444", lw=1.0)
    draw_circle(ctx, *tr.pt(2.63, 3.77), tr.len(0.105), fill=None, stroke="#ef4444", lw=1.0)
    draw_text(ctx, "BẾP TỪ ĐÔI", *tr.pt(2.46, 3.43), size_pt=5.1, bold=True, color="#b91c1c", align="center")

    if show_loose_furniture:
        draw_round_rect(ctx, *tr.pt(1.92, 1.86), tr.len(0.72), tr.len(0.72), tr.len(0.04), fill="#fffbeb", stroke="#92400e", lw=0.75)
        draw_text(ctx, "Bàn ăn", *tr.pt(2.28, 2.26), size_pt=5.6, bold=True, color="#92400e", align="center")
        draw_round_rect(ctx, *tr.pt(5.05, 3.44), tr.len(1.80), tr.len(0.62), tr.len(0.05), fill="#ecfdf5", stroke="#047857", lw=0.8)
        draw_text(ctx, "Sofa Phòng khách", *tr.pt(5.95, 3.78), size_pt=5.6, bold=True, color="#065f46", align="center")
        draw_rect_box(ctx, *tr.pt(7.08, 0.220), tr.len(0.20), tr.len(0.036), fill="#94a3b8", stroke="#475569", lw=0.45)
        draw_rect_box(ctx, *tr.pt(6.64, 0.256), tr.len(1.08), tr.len(0.048), fill="#1e293b", stroke="#0f172a", lw=0.7)
        draw_text(ctx, "TV 50\" (C5)", *tr.pt(7.18, 0.56), size_pt=4.4, bold=True, color="#1e293b", align="center")


def build_sheet_1_arch_struct(ctx):
    draw_a4_frame_and_header(
        ctx,
        "KT-KC-01",
        "MẶT BẰNG THI CÔNG TẦNG 1: KIẾN TRÚC · HỆ DẦM · BẾP · WC & RÈM PVC NGĂN LẠNH",
        "Chuẩn A4 Ngang (297×210 mm) · Có Dấu mặt cắt A–A · Dim tường & cửa WC1 (245+745+200 · C2.020) · Bậc 3 sát cửa cuốn · 2 bậc ngoài 2×280 · Ram 400×840 thẳng mũi bậc (dưới BC 900)",
        1,
    )
    tr = PlanTransform(ox_mm=32.5, oy_mm=45.5, scale_mm_per_m=18.0)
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
        (2.85, 0.11, 2.85, 4.20, 0.20),
        (2.85, 2.06, 4.23, 2.06, 0.20),
        (6.26, 0.11, 6.26, 4.20, 0.22),
        (4.23, 2.67, 6.26, 2.67, 0.18),
        (4.23, 1.34, 5.10, 1.34, 0.16),
        (5.02, 1.42, 5.02, 2.58, 0.16),
        (0.05, 5.14, 8.36, 5.14, 0.15),
        (8.36, 5.14, 11.93, 1.56, 0.15),
        (10.60, 0.22, 11.88, 1.50, 0.22),
    ]
    for x1, z1, x2, z2, bw in beams_t2:
        dx, dz = x2 - x1, z2 - z1
        L = math.hypot(dx, dz)
        nx, nz = -dz / L * (bw * 0.5), dx / L * (bw * 0.5)
        for sign in (-1, 1):
            p1 = tr.pt(x1 + sign * nx, z1 + sign * nz)
            p2 = tr.pt(x2 + sign * nx, z2 + sign * nz)
            draw_line(ctx, p1[0], p1[1], p2[0], p2[1], color="#d97706", lw=0.95, dash=[4.5, 2.2])

    # Các hộp nhãn dầm ở vùng biên thoáng (khớp 100% mã hiệu 3D, tránh đè đường dim, dốc xe máy & bàn ăn)
    for bx_m, bz_m, btxt in [
        (2.35, -0.02, "DC-B 220×440"),
        (9.35, -0.02, "DC-B 220×440"),
        (2.85, 2.70, "DP-WC1 200×350"),
        (3.54, 2.06, "DP-WC1B 200×320"),
        (2.35, 4.25, "DC-A 220×440"),
        (0.11, 2.40, "DC1 220×440"),
        (7.18, 1.50, "DC3 220×400"),
    ]:
        px, py = tr.pt(bx_m, bz_m)
        tw = _measure_text_w(ctx, btxt, 5.0, True) + 5.5
        draw_rect_box(ctx, px - tw * 0.5, py - 5.9, tw, 7.6, fill="#fffbeb", stroke="#d97706", lw=0.6)
        draw_text(ctx, btxt, px, py - 0.3, size_pt=5.0, bold=True, color="#b45309", align="center")

    # Đưa toàn bộ nhãn Dầm quanh Cầu thang, Dầm Vát & Công-xôn ra vùng trống kèm đường gióng -> 0% đè số bậc, đường dim hay dốc xe máy!
    draw_leader_badge(ctx, *tr.pt(4.21, 0.72), *tr.pt(3.38, 0.72), "Rèm PVC dưới DC2 (220×400)", bg="#ecfeff", stroke="#0891b2", fg="#0e7490", size_pt=4.7)
    draw_leader_badge(ctx, *tr.pt(6.18, 2.67), *tr.pt(7.02, 2.67), "DP-T2B: 180×300", bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=4.9)
    draw_leader_badge(ctx, *tr.pt(6.26, 2.96), *tr.pt(7.03, 2.96), "DP-T2A: 220×350", bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=4.9)
    draw_leader_badge(ctx, *tr.pt(10.55, 1.55), *tr.pt(11.95, 2.35), "DC-Vát 220×440", bg="#fffbeb", stroke="#d97706", fg="#b45309", size_pt=5.0)
    draw_leader_badge(ctx, *tr.pt(11.50, 1.15), *tr.pt(12.22, 1.05), "CX-V2: 220×300", bg="#fff7ed", stroke="#ea580c", fg="#9a3412", size_pt=4.5)
    draw_leader_badge(ctx, *tr.pt(4.23, 5.14), *tr.pt(4.23, 5.56), "DB-BC1 150×250", bg="#fff7ed", stroke="#ea580c", fg="#9a3412", size_pt=4.4)
    draw_leader_badge(ctx, *tr.pt(10.65, 2.86), *tr.pt(11.55, 3.15), "DB-BC2 150×250", bg="#fff7ed", stroke="#ea580c", fg="#9a3412", size_pt=4.4)

    # Nhãn chuẩn Cầu thang 21 bậc (7+6+7+1) đặt gọn giữa dim 900|900 (z=2.75) và dấu cắt A–A (z=3.24)!
    st_lbl = "THANG 21 BẬC (7+6+7+1)"
    st_w = _measure_text_w(ctx, st_lbl, 4.8, True) + 6.5
    st_px, st_py = tr.pt(5.27, 2.97)
    draw_rect_box(ctx, st_px - st_w * 0.5, st_py - 5.8, st_w, 7.2, fill="#f0fdf4", stroke="#059669", lw=0.6)
    draw_text(ctx, st_lbl, st_px, st_py - 0.3, size_pt=4.8, bold=True, color="#047857", align="center")

    # Ký hiệu Điều hòa Phòng khách T1 18.000 BTU (Giàn lạnh tường hậu Trục B x=9,05m + Ống đồng trên trần thả + Cục nóng mặt tiền 8m dưới BC T2)
    draw_rect_box(ctx, *tr.pt(8.57, 0.12), tr.len(0.96), tr.len(0.22), fill="#e0f2fe", stroke="#0284c7", lw=0.85, dash=[2.8, 1.5], alpha=0.88)
    draw_text(ctx, "ĐH-PK 18k", *tr.pt(9.05, 0.25), size_pt=3.4, bold=True, color="#0369a1", align="center")
    draw_poly(ctx, [tr.pt(8.65, 0.26), tr.pt(6.68, 0.26), tr.pt(6.68, 4.37)], fill=None, stroke="#0284c7", lw=0.95, dash=[3.5, 1.8], close=False)
    draw_rect_box(ctx, *tr.pt(6.71, 4.37), tr.len(0.84), tr.len(0.31), fill="#bae6fd", stroke="#0369a1", lw=0.85, dash=[3.0, 1.5], alpha=0.62)

    # DẤU MẶT CẮT ĐỨNG A–A KÈM MŨI TÊN CHỈ CHIỀU NHÌN HÌNH CHIẾU ĐỨNG (Đúng chuẩn yêu cầu trên KT-KC-01!)
    draw_section_cut_marker_AA(ctx, tr)

    # CHUỖI DIM LIÊN TỤC 100% CÁC ĐOẠN TƯỜNG ĐẶC & Ô CỬA MẶT NGÕ 8M (860 + 1.000 + 1.340 + 800 + 800 + 1.800 + 1.390 = 7.990 mm!)
    y_bot_wall = tr.pt(0, 4.31)[1]
    y_chain_1 = tr.pt(0, 4.62)[1]
    facade_8m_segs = [
        (0.00, 0.86, "860", "#334155"),
        (0.86, 1.86, "CS1-T1: 1.000", "#0369a1"),
        (1.86, 3.20, "1.340", "#334155"),
        (3.20, 4.00, "Cửa 800", "#b45309"),
        (4.00, 4.80, "800", "#334155"),
        (4.80, 6.60, "CS2-T1: 1.800", "#0369a1"),
        (6.60, 7.99, "1.390", "#334155"),
    ]
    for sx1, sx2, slbl, scol in facade_8m_segs:
        draw_dim_h(ctx, tr.pt(sx1, 0)[0], tr.pt(sx2, 0)[0], y_chain_1, slbl, scol, y_bot_wall, 5.2)
    draw_dim_h(ctx, tr.pt(0.00, 0)[0], tr.pt(7.99, 0)[0], tr.pt(0, 4.89)[1], "TỔNG CHIỀU DÀI TƯỜNG MẶT NGÕ: 7.990 mm", "#0f172a", y_bot_wall, 5.5)
    # Ghi rõ KÍCH THƯỚC RỘNG × CAO & CAO ĐỘ bên dưới vùng Ban công (z = 5.38 & 5.58, lọt lòng giữa các trục 1–2–3)!
    draw_text(ctx, "CS1-T1 (BẾP): R1.000×C500 · Lùa", *tr.pt(1.36, 5.38), size_pt=4.3, bold=True, color="#0369a1", align="center")
    draw_text(ctx, "(Đáy sàn T1: 920 · Đất: 1.370)", *tr.pt(1.36, 5.58), size_pt=4.2, bold=True, color="#b91c1c", align="center")
    draw_text(ctx, "C.NGÁCH: 800×2.200", *tr.pt(3.38, 5.38), size_pt=4.6, bold=True, color="#b45309", align="center")
    draw_text(ctx, "(Cách đất: 450)", *tr.pt(3.38, 5.58), size_pt=4.3, bold=True, color="#92400e", align="center")
    draw_text(ctx, "CS2-T1 (PK): R1.800×C1.300 · Lùa 2 cánh", *tr.pt(5.78, 5.38), size_pt=4.2, bold=True, color="#0369a1", align="center")
    draw_text(ctx, "(Đáy sàn T1: 900 · Đất: 1.350)", *tr.pt(5.78, 5.58), size_pt=4.1, bold=True, color="#b91c1c", align="center")
    draw_text(ctx, "CN ĐH-PK 18k (x=7,13)", *tr.pt(7.52, 5.38), size_pt=4.0, bold=True, color="#0369a1", align="center")
    draw_text(ctx, "(Dưới BC · +2.800 so ngõ)", *tr.pt(7.52, 5.58), size_pt=3.8, bold=True, color="#075985", align="center")

    # DIM NỘI THẤT, CẦU THANG (NỐI THẲNG CHUỖI DỌC KHÔNG CẮT QUA CHỮ!), LỌT LÒNG PHÒNG & DẦM PHỤ:
    draw_dim_h(ctx, tr.pt(0.15, 0)[0], tr.pt(3.15, 0)[0], tr.pt(0, 3.04)[1], "Tủ bếp 3.000×600 (Khoang RO 800)", "#9a3412", tr.pt(0, 3.49)[1], 5.0)
    draw_dim_v(ctx, tr.pt(0.94, 0)[0], tr.pt(0, 1.54)[1], tr.pt(0, 3.49)[1], "Nhánh L: 1.960", "#9a3412", tr.pt(0.75, 0)[0], 4.8)
    draw_dim_h(ctx, tr.pt(4.34, 0)[0], tr.pt(5.24, 0)[0], tr.pt(0, 2.75)[1], "900", "#047857", tr.pt(0, 2.58)[1], 5.1)
    draw_dim_h(ctx, tr.pt(5.30, 0)[0], tr.pt(6.20, 0)[0], tr.pt(0, 2.75)[1], "900", "#047857", tr.pt(0, 2.58)[1], 5.1)
    draw_dim_h(ctx, tr.pt(4.34, 0)[0], tr.pt(6.20, 0)[0], tr.pt(0, -0.25)[1], "Thang 1.860", "#047857", tr.pt(0, 0.14)[1], 5.3)
    draw_dim_v(ctx, tr.pt(6.56, 0)[0], tr.pt(0, 0.14)[1], tr.pt(0, 1.04)[1], "CN 900", "#047857", tr.pt(6.20, 0)[0], 5.1)
    draw_dim_v(ctx, tr.pt(6.56, 0)[0], tr.pt(0, 1.04)[1], tr.pt(0, 2.58)[1], "Vế 2: 1.540", "#047857", tr.pt(6.20, 0)[0], 5.1)
    draw_dim_v(ctx, tr.pt(3.96, 0)[0], tr.pt(0, 1.04)[1], tr.pt(0, 2.58)[1], "Vế 1: 1.540", "#047857", tr.pt(4.34, 0)[0], 5.1)
    draw_dim_v(ctx, tr.pt(3.96, 0)[0], tr.pt(0, 2.58)[1], tr.pt(0, 4.20)[1], "1.620", "#047857", tr.pt(4.34, 0)[0], 5.2)
    draw_dim_v(ctx, tr.pt(7.70, 0)[0], tr.pt(0, 0.11)[1], tr.pt(0, 4.20)[1], "Lọt lòng PK: 4.090", "#0f766e", None, 5.4)
    draw_dim_h(ctx, tr.pt(0.11, 0)[0], tr.pt(2.85, 0)[0], tr.pt(0, -0.49)[1], "2.740 (DP-WC1)", "#b45309", tr.pt(0, 0.11)[1], 5.2)
    draw_dim_h(ctx, tr.pt(4.23, 0)[0], tr.pt(6.26, 0)[0], tr.pt(0, -0.49)[1], "2.030 (DP-T2A)", "#b45309", tr.pt(0, 0.11)[1], 5.2)

    # DIM MẶT TIỀN VÁT 45° & BẬC TAM CẤP + RAM DỐC 1.800 (Bệ cây 490 + Bậc 1.110 + Ram 400 + Bậc 1.110 + Bệ cây 490; 2 bậc ngoài × 280 = 560; Ram 400×1.800 dốc 25%)
    cx_f, cz_f = 9.995, 2.305
    u_par = (1.0 / math.sqrt(2), -1.0 / math.sqrt(2))
    u_in = (-1.0 / math.sqrt(2), -1.0 / math.sqrt(2))

    def f_pt(s_par, d_in):
        return tr.pt(cx_f + s_par * u_par[0] + d_in * u_in[0], cz_f + s_par * u_par[1] + d_in * u_in[1])

    # 1) Chuỗi dim dọc theo chiều rộng cửa chính & tam cấp (đặt phía trong cửa kính trượt, vùng sàn phòng khách trống)
    d_c1 = 0.42
    d_c2 = 0.68
    draw_dim_aligned(ctx, f_pt(-1.80, d_c1), f_pt(-1.31, d_c1), "490", "#15803d", f_pt(-1.80, 0.00), f_pt(-1.31, 0.00), font_pt=4.7, text_offset=-2.2)
    draw_dim_aligned(ctx, f_pt(-1.31, d_c1), f_pt(-0.20, d_c1), "1.110", "#1d4ed8", f_pt(-1.31, 0.15), f_pt(-0.20, 0.15), font_pt=5.0, text_offset=-2.3)
    draw_dim_aligned(ctx, f_pt(-0.20, d_c1), f_pt(0.20, d_c1), "400", "#b45309", f_pt(-0.20, 0.15), f_pt(0.20, 0.15), font_pt=4.6, text_offset=-2.2)
    draw_dim_aligned(ctx, f_pt(0.20, d_c1), f_pt(1.31, d_c1), "1.110", "#1d4ed8", f_pt(0.20, 0.15), f_pt(1.31, 0.15), font_pt=5.0, text_offset=-2.3)
    draw_dim_aligned(ctx, f_pt(1.31, d_c1), f_pt(1.80, d_c1), "490", "#15803d", f_pt(1.31, 0.00), f_pt(1.80, 0.00), font_pt=4.7, text_offset=-2.2)
    # Tổng chiều rộng thông thủy Cửa chính & Tam cấp: 3.600
    draw_dim_aligned(ctx, f_pt(-1.80, d_c2), f_pt(1.80, d_c2), "CỬA CHÍNH 3.600 (Vách 900 + 2 Trượt 900 + Vách 900)", "#0f766e", f_pt(-1.80, 0.15), f_pt(1.80, 0.15), font_pt=4.7, text_offset=-2.5)

    # 2) Chuỗi dim chiều sâu 2 mặt bậc NGOÀI ranh giới đất (2 × 280 = 560 mm) + Dim chiều dài Ram dốc 1.800 (25%)
    s_d1 = 2.02
    s_d2 = 2.32
    draw_dim_aligned(ctx, f_pt(s_d1, 0.00), f_pt(s_d1, -0.28), "280", "#1d4ed8", f_pt(1.31, 0.00), f_pt(1.31, -0.28), font_pt=4.1, text_offset=-1.9)
    draw_dim_aligned(ctx, f_pt(s_d1, -0.28), f_pt(s_d1, -0.56), "280", "#1d4ed8", f_pt(1.31, -0.28), f_pt(1.31, -0.56), font_pt=4.1, text_offset=-1.9)
    draw_dim_aligned(ctx, f_pt(s_d2, 0.00), f_pt(s_d2, -0.56), "2×280=560 (B3 sát cửa cuốn)", "#0f766e", f_pt(1.31, 0.00), f_pt(1.31, -0.56), font_pt=4.5, text_offset=-2.2)
    draw_dim_aligned(ctx, f_pt(0.52, 0.00), f_pt(0.52, -0.84), "RAM 840 (3×280)", "#b45309", f_pt(0.20, 0.00), f_pt(0.20, -0.84), font_pt=4.5, text_offset=-2.1)

    # Hộp tổng hợp kích thước Mặt tiền vát 45° đặt gọn vùng trống góc phải dưới (x = 9.05..13.55, z = 4.46..5.10 -> che sạch đường gióng trục 4 phía sau!)
    mt_l1 = "MẶT TIỀN VÁT 5.680: Tường 1.040 + CỬA CHÍNH 3.600×2.650 + Tường 1.040"
    mt_l2 = "(B3 sát cửa cuốn · Ngoài đất: Bệ 490 + Bậc 1.110 + Ram 400×840 + Bậc 1.110 + Bệ 490)"
    mt_w = max(_measure_text_w(ctx, mt_l1, 4.9, True), _measure_text_w(ctx, mt_l2, 4.5, True)) + 9.0
    mt_cx, mt_cy = tr.pt(11.15, 4.78)
    draw_rect_box(ctx, mt_cx - mt_w * 0.5, mt_cy - 8.2, mt_w, 16.4, fill="#f0fdfa", stroke="#0f766e", lw=0.6, alpha=0.96)
    draw_text(ctx, mt_l1, mt_cx, mt_cy - 2.0, size_pt=4.9, bold=True, color="#0f766e", align="center")
    draw_text(ctx, mt_l2, mt_cx, mt_cy + 5.2, size_pt=4.5, bold=True, color="#b45309", align="center")

    col1 = [
        "★ GẠCH LÁT NỀN TẦNG 1: Gạch Porcelain loại 60×60 cm (600×600 mm)",
        "• 7 Cột C1–C7 + 2 Cột góc CB1, CB2: 220×220 · Giằng móng 220×400 (Đế GM-CB1/2: 700)",
        "• Dầm chu vi DC-B, DC1, DC-A, DC-Vát: 220×440 · DC2, DC3: 220×400 mm",
        "• Dầm phụ DP-T2A: 220×350 · DP-WC1: 200×350 · DP-T2B: 180×300 · CX-V2: 220×300",
        "• Cao tầng: T1→T2 = 3.600 · T2→T3 tương lai = 3.300 (Sàn T3 +6.900)",
        "• Đổ 9 cột T2 & Giằng GT 110×150 dừng ở +6.460 (= đáy dầm T3 220×440),",
        "  râu chờ 4Ø18 dài 1.200 mm (440 xuyên dầm-sàn + 760 nối chồng 42d)!",
        "★ DẤU CẮT A–A: Hướng mũi tên nhìn về Trục B -> Xem Tờ MC-01!",
    ]
    col2 = [
        "★ TƯỜNG BAO & NGĂN PHÒNG: Đồng bộ tường 110 mm (tăng tối đa diện tích)",
        "★ WC1: Lọt lòng 1.430×1.190 · Cửa 745×2.020 gồm khung (245+745+200)",
        "★ RÈM NHỰA PVC TRONG SUỐT NGĂN LẠNH lắp dưới trần thạch cao +3.000 (vách trán kín lên +3.600)",
        "  tại Trục 2 (x=4.210) chống thất thoát 100% hơi lạnh điều hòa!",
        "★ TRẦN THẢ THẠCH CAO TẦNG 1: Tấm 600×600 cao thông thủy +3.000 mm (trừ WC1 & ô thang)",
        "★ CỬA CHÍNH 3.600×2.650 (Kính CL: 2 vách 900 + 2 trượt 900×2.200 + trán 450)",
        "  • Bậc 3 sát cửa cuốn · 2 bậc ngoài 2×280=560 & Ram 400×840 gọn dưới BC 900!",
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
    draw_text(ctx, "BỂ PHỐT 3 NGĂN", *tr.pt(2.74, 1.88), size_pt=5.6, bold=True, color="#991b1b", align="center")
    draw_text(ctx, "1.800×2.400×1.100", *tr.pt(2.74, 2.18), size_pt=5.0, bold=True, color="#b91c1c", align="center")
    # Đầu chờ hút bể phốt Ø114 ngoài ngõ (dời sang x=2.36, z=4.38 nhường chỗ phễu xả ống mưa #2 x=2.76)
    draw_poly(ctx, [tr.pt(2.36, 2.60), tr.pt(2.36, 4.40)], fill=None, stroke="#b91c1c", lw=1.3, dash=[3, 2], close=False)
    draw_circle(ctx, *tr.pt(2.36, 4.40), tr.len(0.07), fill="#fca5a5", stroke="#991b1b", lw=0.9)

    draw_rect_box(ctx, *tr.pt(5.00, 0.88), tr.len(1.42), tr.len(2.70), fill="#dbeafe", stroke="#0369a1", lw=1.3, alpha=0.88)
    draw_rect_box(ctx, *tr.pt(5.41, 1.05), tr.len(0.60), tr.len(0.60), fill="#f8fafc", stroke="#0284c7", lw=0.9)
    draw_text(ctx, "BỂ NƯỚC NGẦM 4,6m³", *tr.pt(5.71, 2.16), size_pt=5.5, bold=True, color="#075985", align="center")
    draw_text(ctx, "1.420×2.700×1.200", *tr.pt(5.71, 2.46), size_pt=5.4, bold=True, color="#0369a1", align="center")

    # Hộp máy bơm cách âm dưới chân Vế 1 (x=4.38..4.82, z=1.10..1.66 -> nhường gầm cao Vế 2 xếp 2 xe máy!)
    draw_rect_box(ctx, *tr.pt(4.38, 1.10), tr.len(0.44), tr.len(0.56), fill="#cffafe", stroke="#0e7490", lw=1.1)
    draw_text(ctx, "HỘP BƠM", *tr.pt(4.60, 1.40), size_pt=5.0, bold=True, color="#0e7490", align="center")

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
    draw_poly(ctx, [tr.pt(5.55, 1.55), tr.pt(4.60, 1.38), tr.pt(4.02, 0.30)], fill=None, stroke="#0284c7", lw=1.5, close=False)
    draw_poly(ctx, [tr.pt(3.66, 0.14), tr.pt(1.56, 0.14), tr.pt(1.53, 1.18), tr.pt(0.10, 0.10), tr.pt(0.10, 4.18), tr.pt(1.85, 4.16), tr.pt(1.82, 4.38)], fill=None, stroke="#1d4ed8", lw=1.55, close=False)
    draw_poly(ctx, [tr.pt(0.86, 0.24), tr.pt(0.13, 0.12), tr.pt(0.13, 4.12), tr.pt(1.30, 4.12), tr.pt(1.30, 3.92)], fill=None, stroke="#ea580c", lw=1.55, dash=[3.5, 2], close=False)

    # Vòi rửa bổ sung ngoài ngõ (x=1.82, xa cửa ngách 1,38m) + Phễu sàn Inox 240×240 đấu thẳng ra cống ngõ
    draw_rect_box(ctx, *tr.pt(1.70, 4.36), tr.len(0.24), tr.len(0.22), fill="#ecfeff", stroke="#0e7490", lw=0.95)
    draw_text(ctx, "VÒI+PHỄU RỬA NGÕ (x=1,82m)", *tr.pt(1.75, 4.82), size_pt=5.1, bold=True, color="#0e7490", align="center")

    # Ống thoát mùi Bể phốt Ø60 (x=3.10) + Quạt hút mùi đồng trục WC1 Ø110 đẩy thẳng ra chụp Inox ngoài tường (x=0.38) + 4 Ống mưa dừng cao cách nền 14cm
    draw_poly(ctx, [tr.pt(3.10, 2.10), tr.pt(3.10, 4.44)], fill=None, stroke="#7c3aed", lw=1.4, dash=[3, 2], close=False)
    draw_poly(ctx, [tr.pt(0.38, 1.30), tr.pt(0.38, 4.44)], fill=None, stroke="#0891b2", lw=1.65, dash=[4, 2], close=False)
    # Điều hòa Phòng khách 18.000 BTU: Giàn lạnh Trục B (x=9,05m) xả ngưng uPVC Ø27 (i≥2% + bẫy U) về HKT2 + Khay đáy CN vào ống mưa #3
    draw_rect_box(ctx, *tr.pt(8.57, 0.12), tr.len(0.96), tr.len(0.22), fill="#e0f2fe", stroke="#0284c7", lw=0.8, dash=[2.5, 1.4], alpha=0.88)
    draw_text(ctx, "ĐH-PK 18k", *tr.pt(9.05, 0.25), size_pt=3.4, bold=True, color="#0369a1", align="center")
    draw_poly(ctx, [tr.pt(8.61, 0.14), tr.pt(8.50, 0.36), tr.pt(6.36, 0.36)], fill=None, stroke="#0d9488", lw=1.35, dash=[2.5, 1.2], close=False)
    draw_text(ctx, "Ngưng ĐH Ø27→HKT2", *tr.pt(7.52, 0.62), size_pt=3.8, bold=True, color="#0f766e", align="center")
    draw_rect_box(ctx, *tr.pt(6.71, 4.37), tr.len(0.84), tr.len(0.31), fill="#bae6fd", stroke="#0369a1", lw=0.85, dash=[2.5, 1.4], alpha=0.78)
    draw_text(ctx, "CN-ĐH-PK", *tr.pt(7.13, 4.54), size_pt=3.4, bold=True, color="#075985", align="center")
    draw_poly(ctx, [tr.pt(7.13, 4.34), tr.pt(7.96, 4.35)], fill=None, stroke="#0d9488", lw=1.35, dash=[2.5, 1.2], close=False)
    draw_text(ctx, "Xả đáy CN→Ống mưa #3", *tr.pt(7.32, 4.86), size_pt=3.9, bold=True, color="#0f766e", align="center")
    for rx, rz in [(0.24, 4.35), (2.76, 4.35), (7.96, 4.35), (11.75, 0.86)]:
        draw_circle(ctx, *tr.pt(rx, rz), tr.len(0.08), fill="#0d9488", stroke="#134e4a", lw=0.9)

    col1 = [
        "★ PHÂN 2 TẦNG ỐNG NGẦM (0% CHẠM NHAU DƯỚI SÀN T1):",
        "  • Tầng dưới (-0.68 → -0.78m, z=0.88): Ống Xí đỏ Ø110",
        "  • Tầng trên (-0.48 → -0.64m, z=1.14): Nước xám xanh Ø90",
        "• Bể phốt 3 ngăn & Bể nước 4,6m³ tách riêng lớp 2 Bể ngầm;",
        "  có Đầu chờ hút bùn Ø114 ngoài ngõ (x=2.360) không đục sàn!",
        "• Hộp bơm cách âm đặt dưới chân Vế 1 (x=4.600, z=1.380),",
        "  giải phóng 100% lối đi gầm cao Vế 2 (cao 2.400 → 3.300)!",
    ]
    col2 = [
        "★ MỖI PHÒNG CÓ 1 VAN KHÓA TỔNG GẮN TRONG TƯỜNG WC:",
        "  • Hộp ĐHN-P1 & P2 đặt sát trục ống Téc 1500L (z=1.560) cực",
        "    tiết kiệm ống -> cấp qua Van tổng đỏ trong tường WC từng phòng!",
        "★ VÒI RỬA BỔ SUNG NGOÀI NGÕ (x=1.820, xa cửa ngách 1,38m)",
        "  kèm Phễu sàn Inox 240×240 & Van khóa tay gạt ĐỎ trong Bếp!",
        "• HKT1 & HKT2 thu thoát sàn, Lavabo & Bếp mini P1/P2 (treo dưới sàn T2).",
        "• Quạt hút đồng trục Ø110 đẩy thẳng ra chụp Inox ngoài tường.",
        "• Nước ngưng ĐH PK Trục B Ø27 (bẫy U) về HKT2; đáy CN→ống mưa #3.",
        "• Ống mưa dừng cao hơn nền ngõ 140 mm + cút 45° xả phễu Inox.",
    ]
    draw_a4_bottom_strip(ctx, "CN-01", "CẤP THOÁT NƯỚC · 2 BỂ NGẦM & VAN TỔNG", "1. PHÂN TẦNG ỐNG NGẦM, 2 BỂ NGẦM & HỘP BƠM VẾ 1", col1, "2. VAN TỔNG TRONG WC, HỘP ĐỒNG HỒ SÁT TÉC & VÒI NGÕ", col2, "#f0f9ff", "#0284c7", "#ecfdf5", "#059669")


def build_sheet_3_electrical(ctx):
    draw_a4_frame_and_header(
        ctx,
        "ĐN-01",
        "MẶT BẰNG CẤP ĐIỆN TẦNG 1: TỦ TỔNG MSB-T1 (C6–CB1) · SẠC XE ĐIỆN · Ổ CẮM, CÔNG TẮC & ĐÈN",
        "CT tổng EVN -> Cáp 2×16mm² -> MSB-T1 (gộp trọn DB-T1: CD Tổng M0, SPD, M-P1/P2, CT-T1, T1-00..06 & CH-01..06) · Giữ NVR + Wi-Fi góc Trục B–4",
        3,
    )
    tr = PlanTransform()
    draw_base_grid_and_columns(ctx, tr, show_balcony_line=False)
    draw_t1_walls_and_columns(ctx, tr, wall_fill="#f8fafc", show_wc_detail_dims=False)
    draw_staircase_21(ctx, tr)
    draw_realistic_cad_sanitary_and_kitchen(ctx, tr)

    # Tủ điện tổng đứng MSB-T1 tại khoang hốc cột C6–CB1 Trục A (x=7.33..7.79, z=4.08..4.20) & Hộp Camera NVR + Router Wi-Fi giữ góc B–4
    draw_rect_box(ctx, *tr.pt(7.33, 4.08), tr.len(0.46), tr.len(0.14), fill="#fef08a", stroke="#b91c1c", lw=1.4)
    draw_rect_box(ctx, *tr.pt(10.02, 0.14), tr.len(0.79), tr.len(0.20), fill="#e0f2fe", stroke="#0284c7", lw=1.1)
    draw_text(ctx, "NVR + Wi-Fi (B–4)", *tr.pt(10.42, 0.56), size_pt=3.9, bold=True, color="#0369a1", align="center")

    # Tuyến cáp vào từ CT-EVN (ngoài ngõ 8m góc CB1) -> MSB-T1
    draw_poly(ctx, [tr.pt(7.92, 4.35), tr.pt(7.68, 4.16)], fill=None, stroke="#b91c1c", lw=2.0, close=False)

    # Tuyến Điện Chung (sau CD Tổng M0): Cửa cuốn, NVR+Wi-Fi góc B–4, Hộp bơm Vế 1, 3 ĐH nước Wi-Fi
    draw_poly(ctx, [tr.pt(7.56, 4.10), tr.pt(11.30, 0.88)], fill=None, stroke="#0284c7", lw=1.35, close=False)
    draw_poly(ctx, [tr.pt(7.60, 4.10), tr.pt(10.58, 0.24)], fill=None, stroke="#7c3aed", lw=1.1, dash=[3.5, 1.8], close=False)
    draw_poly(ctx, [tr.pt(7.48, 4.10), tr.pt(4.10, 4.10), tr.pt(4.10, 0.24), tr.pt(3.79, 0.24)], fill=None, stroke="#0284c7", lw=1.35, dash=[4.5, 2], close=False)
    # Tuyến SẠC XE MÁY ĐIỆN GẦM CẦU THANG (CH-01: RCBO 25A Type A · Cáp 2×4.0+PE 2.5mm² từ MSB-T1 -> OC-XE-01 & OC-XE-02!)
    draw_poly(ctx, [tr.pt(7.52, 4.10), tr.pt(7.02, 4.10), tr.pt(7.02, 0.20), tr.pt(5.60, 0.20)], fill=None, stroke="#0d9488", lw=2.0, close=False)
    p_xe_mid = tr.pt(5.85, 0.22)
    draw_rect_box(ctx, p_xe_mid[0] - 28, p_xe_mid[1] - 26, 56, 9.2, fill="#ccfbf1", stroke="#0f766e", lw=0.7)
    draw_text(ctx, "SẠC XE ĐIỆN · 2×4+PE", p_xe_mid[0], p_xe_mid[1] - 19.6, 3.65, True, "#0f766e", "center")

    # Lộ Bếp Chính #1 (T1-01: MCB 40A - 2×6.0 mm² Tím) & Lộ Bếp Tăng Cường #2 (T1-02: RCBO 40A - 2×6.0 mm² Đỏ) chạy thẳng dọc Trục A từ MSB-T1!
    draw_poly(ctx, [tr.pt(7.46, 4.06), tr.pt(0.20, 4.06), tr.pt(0.20, 0.26), tr.pt(0.92, 0.26)], fill=None, stroke="#7c3aed", lw=1.6, close=False)
    draw_poly(ctx, [tr.pt(7.42, 4.00), tr.pt(0.26, 4.00), tr.pt(0.26, 0.22), tr.pt(3.18, 0.22)], fill=None, stroke="#dc2626", lw=1.5, dash=[4, 1.8], close=False)

    # Lộ Ổ cắm Phòng khách & Bàn ăn (T1-05) từ MSB-T1
    draw_poly(ctx, [tr.pt(7.56, 4.12), tr.pt(5.18, 4.12)], fill=None, stroke="#f97316", lw=1.15, dash=[3, 2], close=False)
    draw_poly(ctx, [tr.pt(7.56, 4.12), tr.pt(7.56, 0.24), tr.pt(9.55, 0.24)], fill=None, stroke="#f97316", lw=1.15, dash=[3, 2], close=False)
    draw_poly(ctx, [tr.pt(7.56, 0.24), tr.pt(2.46, 0.24)], fill=None, stroke="#f97316", lw=1.15, dash=[3, 2], close=False)
    # Lộ Điều hòa Phòng khách T1 18.000 BTU (T1-04: MCB 20A · 2×2,5+PE) từ MSB-T1 -> tường Trục B (8.45)
    draw_poly(ctx, [tr.pt(7.56, 4.10), tr.pt(8.45, 0.28), tr.pt(8.45, 0.18)], fill=None, stroke="#0284c7", lw=1.45, dash=[3.5, 1.5], close=False)
    draw_rect_box(ctx, *tr.pt(8.57, 0.12), tr.len(0.96), tr.len(0.22), fill="#e0f2fe", stroke="#0284c7", lw=0.85, dash=[2.5, 1.4], alpha=0.94)
    draw_rect_box(ctx, *tr.pt(6.71, 4.37), tr.len(0.84), tr.len(0.31), fill="#bae6fd", stroke="#0369a1", lw=0.9, dash=[2.5, 1.4], alpha=0.78)
    draw_text(ctx, "CN-ĐH-PK (18k)", *tr.pt(7.13, 5.16), size_pt=3.4, bold=True, color="#0369a1", align="center")

    def _draw_lbl_pill(lx, ly, txt, size_pt, col):
        tw = max(14.0, len(txt) * size_pt * 0.56 + 3.0)
        draw_rect_box(ctx, lx - tw * 0.5, ly - size_pt - 0.6, tw, size_pt + 2.2, fill="#ffffff", stroke=None, alpha=0.90)
        draw_text(ctx, txt, lx, ly, size_pt, True, col, "center")

    # Nhãn nền sáng cho MSB-T1 đặt sau các nét dây để không bị đè nét đứt điều hòa / chiếu sáng
    px_msb, py_msb = tr.pt(7.34, 3.44)
    draw_rect_box(ctx, px_msb - 23.0, py_msb - 5.2, 46.0, 7.6, fill="#fef9c3", stroke="#b91c1c", lw=0.65, alpha=0.96)
    draw_text(ctx, "MSB-T1 (C6–CB1)", px_msb, py_msb, 4.1, True, "#b91c1c", "center")

    # 1) Ổ cắm Sạc xe điện gầm cầu thang (đặt nhãn phía trên tường Trục B, không đè số bậc thang!)
    for sx, sz, slbl, ox_t, oy_t in [
        (5.60, 0.22, "OC-XE-01", -15, -7.5),
        (6.10, 0.22, "OC-XE-02", 16, -7.5),
    ]:
        px, py = tr.pt(sx, sz)
        draw_rect_box(ctx, px - 4.0, py - 4.0, 8.0, 8.0, fill="#99f6e4", stroke="#0f766e", lw=1.2)
        _draw_lbl_pill(px + ox_t, py + oy_t, slbl, 3.55, "#0f766e")

    # 2) 5 Ổ cắm đôi chịu tải 20A Bếp từ phụ (Đỏ đậm)
    heavy_kitchen_sockets = [
        (0.22, 3.38, "OC-B04", 19, 0),
        (0.64, 4.02, "OC-B05", 0, -7.0),
        (2.02, 4.02, "OC-B06", 0, -7.0),
        (3.02, 4.02, "OC-B07", 14, -14.5),
        (3.18, 0.22, "OC-B08", 12, 9.5),
    ]
    for sx, sz, slbl, ox_t, oy_t in heavy_kitchen_sockets:
        px, py = tr.pt(sx, sz)
        draw_rect_box(ctx, px - 3.6, py - 3.6, 7.2, 7.2, fill="#fecaca", stroke="#b91c1c", lw=1.15)
        _draw_lbl_pill(px + ox_t, py + oy_t, slbl, 3.5, "#991b1b")

    # Hình chiếu bằng mảnh TV treo Cột C5 50" (x=6,64..7,72) để thấy rõ ổ cắm OC-T1-04 nằm sau lưng TV & cách mép phải cột C5 15cm
    draw_rect_box(ctx, *tr.pt(6.64, 0.256), tr.len(1.08), tr.len(0.048), fill="#e2e8f0", stroke="#475569", lw=0.65, dash=[2.0, 1.2], alpha=0.85)
    # 3) Toàn bộ Ổ cắm thường & Bình NL & Điều hòa T1 (tách hẳn nhãn khỏi TỦ LẠNH, LÒ, BẾP TỪ ĐÔI, TV TREO TƯỜNG!)
    normal_sockets = [
        (0.22, 1.98, "OC-B01", -18, 0),
        (0.22, 2.73, "OC-B02", -18, 0),
        (2.68, 4.02, "OC-B03", -12, -21.0),
        (1.18, 4.02, "OC-B09", 0, -7.0),
        (1.32, 0.22, "OC-NL-T1", -4, 9.5),
        (2.46, 0.22, "OC-T1-01", -12, 9.5),
        (5.18, 4.02, "OC-T1-02", 0, -7.0),
        (7.56, 4.18, "OC-T1-03", -10, -7.0),
        (7.44, 0.16, "OC-T1-04", 14, -11.5),
        (9.55, 0.22, "OC-T1-05", 14, 9.5),
        (8.45, 0.18, "AT-ĐH-T1", 16, 17.5),
    ]
    for sx, sz, slbl, ox_t, oy_t in normal_sockets:
        px, py = tr.pt(sx, sz)
        fill_c = "#dbeafe" if slbl.startswith("AT-") else "#ffedd5"
        str_c = "#1d4ed8" if slbl.startswith("AT-") else "#c2410c"
        draw_rect_box(ctx, px - 3.0, py - 3.0, 6.0, 6.0, fill=fill_c, stroke=str_c, lw=0.9)
        if slbl == "OC-B03":
            draw_line(ctx, px, py - 3.0, px + ox_t, py + oy_t + 2.0, str_c, 0.55)
        _draw_lbl_pill(px + ox_t, py + oy_t, slbl, 3.45, str_c)

    # 4) Toàn bộ CÔNG TẮC & APTOMAT CỤC BỘ T1
    switches_t1 = [
        (8.22, 3.85, "CT-T1-01", -16, -6.5),
        (3.12, 4.02, "CT-T1-02", 22, -5.0),
        (1.65, 1.26, "CT-T1-03+AT-NL", 25, 3),
        (0.22, 3.16, "AT-B2", -18, 0),
        (2.84, 4.02, "AT-B1", 0, 10.5),
        (4.46, 4.02, "CT-CH-01(2C)", 0, -7.0),
        (10.98, 0.30, "CT-CC", 12, 10),
        (11.48, 0.65, "CT-CH-04(2C)", -26, 7.5),
        (2.96, 4.02, "CT-CH-05", 0, -10.5),
    ]
    for swx, swz, swlbl, ox_t, oy_t in switches_t1:
        px, py = tr.pt(swx, swz)
        draw_rect_box(ctx, px - 3.3, py - 3.3, 6.6, 6.6, fill="#bbf7d0", stroke="#15803d", lw=1.0)
        draw_circle(ctx, px, py, 1.1, fill="#15803d", stroke=None)
        _draw_lbl_pill(px + ox_t, py + oy_t, swlbl, 3.45, "#166534")

    # Dim định vị ổ cắm dọc tường Trục A (tính từ tường Trục 1 x=0)
    y_dim_sk1 = tr.pt(0, 4.88)[1]
    draw_dim_h(ctx, tr.pt(0.0, 0)[0], tr.pt(0.64, 0)[0], y_dim_sk1, "640", "#b91c1c")
    draw_dim_h(ctx, tr.pt(0.64, 0)[0], tr.pt(2.02, 0)[0], y_dim_sk1, "1.380", "#b91c1c")
    draw_dim_h(ctx, tr.pt(2.02, 0)[0], tr.pt(3.02, 0)[0], y_dim_sk1, "1.000", "#b91c1c")
    draw_dim_h(ctx, tr.pt(3.02, 0)[0], tr.pt(5.18, 0)[0], y_dim_sk1, "2.160", "#c2410c")
    draw_dim_h(ctx, tr.pt(5.18, 0)[0], tr.pt(7.44, 0)[0], y_dim_sk1, "2.260", "#c2410c")

    # 5) Toàn bộ ĐÈN CHIẾU SÁNG HIỂN THỊ TẠI TẦNG 1 (Đ-T1-01..09 + Đ-CH-01,04 + Ngoại thất Đ-CH-06..08) kèm mã Công tắc
    lights_t1 = [
        (1.50, 2.70, "Đ-T1-01 [CT2.1]", 0, 10),
        (3.30, 2.70, "Đ-T1-02 [CT2.1]", 0, 10),
        (2.70, 0.90, "Đ-T1-03 [CT2.2]", 0, 10),
        (5.10, 3.30, "Đ-T1-04 [CT2.2]", 0, -8),
        (6.90, 1.50, "Đ-T1-05 [CT1.1]", 0, 10),
        (6.90, 3.30, "Đ-T1-06 [CT1.1]", 0, -8),
        (8.10, 2.70, "Đ-T1-07 [CT1.2]", -14, -8),
        (9.30, 0.90, "Đ-T1-08 [CT1.2]", 0, 10),
        (0.85, 0.72, "Đ-T1-09 [CT3.1]", 0, 9),
        (5.27, 0.28, "Đ-CH-01 [2C]", -18, 17),
        (5.85, 0.36, "Đ-CH-04 [CH1.2]", 18, 16),
        (8.42, 3.89, "Đ-CH-06 [CH4.1]", 20, 10),
        (11.58, 0.73, "Đ-CH-06 [CH4.1]", 19, 8),
        (3.60, 4.33, "Đ-CH-07 [CH5.1]", 8, 17.5),
        (2.98, 4.32, "Đ-CH-07", -16, 17.5),
        (0.52, 4.36, "Đ-CH-08", 2, 16.5),
        (4.34, 4.36, "Đ-CH-08", 12, 16.5),
        (7.72, 4.36, "Đ-CH-08", 6, 16.5),
    ]
    for lx, lz, llbl, ox_l, oy_l in lights_t1:
        px, py = tr.pt(lx, lz)
        draw_circle(ctx, px, py, 3.6, fill="#fef08a", stroke="#a16207", lw=0.9)
        _draw_lbl_pill(px + ox_l, py + oy_l, llbl, 3.4, "#854d0e")

    # Hệ Tiếp địa #1 ĐỘC LẬP — Chống sét trực tiếp mái (ngoài ngõ 8m · z=4,50m · Cách ly 100% khỏi PE nhà!)
    p_down1a = tr.pt(0.08, 4.34)
    draw_rect_box(ctx, p_down1a[0] - 3.2, p_down1a[1] - 3.2, 6.4, 6.4, fill="#facc15", stroke="#b45309", lw=0.95)
    p_hkt_t1 = tr.pt(0.68, 5.12)
    draw_text(ctx, "HKT-1 (+1,40m)", p_hkt_t1[0], p_hkt_t1[1], 3.9, True, "#92400e", "center")
    draw_line(ctx, p_down1a[0], p_down1a[1] + 2, p_hkt_t1[0] - 16, p_hkt_t1[1] - 2, "#b45309", 0.55)

    earth_pts_t1 = [(0.08, 4.34), (0.08, 4.50), (7.45, 4.50)]
    draw_poly(ctx, [tr.pt(px, pz) for px, pz in earth_pts_t1], fill=None, stroke="#b45309", lw=1.55, close=False)
    for ex, elbl in [(1.35, "C1"), (4.40, "C2"), (7.45, "C3")]:
        pe = tr.pt(ex, 4.50)
        draw_poly(ctx, [(pe[0] - 3.2, pe[1] + 2.8), (pe[0] - 3.2, pe[1] - 2.8), (pe[0] + 2.8, pe[1] - 2.8)], fill=None, stroke="#7c2d12", lw=1.5, close=False)
        draw_circle(ctx, pe[0], pe[1], 2.1, fill="#f97316", stroke="#7c2d12", lw=0.8)
        draw_text(ctx, elbl, pe[0] + 6.2, pe[1] + 5.2, 4.3, True, "#9a3412", "center")

    # HỆ TIẾP ĐỊA #2 ĐỘC LẬP — AN TOÀN ĐIỆN (PE) & CHỐNG SÉT LAN TRUYỀN (SPD) ÂM NỀN KHU VÁT TAM GIÁC PHÒNG KHÁCH
    # (Mạch vòng tam giác khép kín 3 cọc thép mạ đồng D16×2,4m + Cáp đồng trần M50 + 4 hàn hóa nhiệt + GEM · Rđ2 ≈ 3,2 Ω ≤ 4,0 Ω · Đã cắt bỏ dây PE cũ dọc Trục A!)
    tri_pts = [(8.30, 2.50), (8.20, 0.78), (10.05, 0.78), (8.30, 2.50)]
    draw_poly(ctx, [tr.pt(px, pz) for px, pz in tri_pts], fill=None, stroke="#0f766e", lw=1.65, close=False)
    for ex, ez, elbl, ox_e, oy_e in [
        (8.30, 2.50, "TĐ-1", 12.5, 2.5),
        (8.20, 0.78, "TĐ-2", -12.5, 5.2),
        (10.05, 0.78, "TĐ-3", 12.5, 4.5),
    ]:
        pe2 = tr.pt(ex, ez)
        draw_circle(ctx, pe2[0], pe2[1], 3.1, fill=None, stroke="#065f46", lw=0.9)
        draw_circle(ctx, pe2[0], pe2[1], 1.9, fill="#d97706", stroke="#92400e", lw=0.75)
        _draw_lbl_pill(pe2[0] + ox_e, pe2[1] + oy_e, elbl, 3.45, "#065f46")

    # Kích thước trực tiếp trên mặt bằng Bãi #2 (đơn vị: mm)
    draw_dim_h(
        ctx, tr.pt(8.20, 0)[0], tr.pt(10.05, 0)[0], tr.pt(0, 0.56)[1],
        "1.850", "#047857", tr.pt(0, 0.78)[1], 3.65,
    )
    draw_dim_v(
        ctx, tr.pt(7.92, 0)[0], tr.pt(0, 0.00)[1], tr.pt(0, 0.78)[1],
        "780", "#047857", tr.pt(8.20, 0)[0], 3.55,
    )
    # Cạnh TĐ-1 <-> TĐ-2 (1.723 mm) lệch trái nhẹ
    p_td1 = tr.pt(8.30, 2.50)
    p_td2 = tr.pt(8.20, 0.78)
    p_td3 = tr.pt(10.05, 0.78)
    draw_dim_aligned(
        ctx, (p_td1[0] - 4.0, p_td1[1]), (p_td2[0] - 4.0, p_td2[1]),
        "1.723", "#047857", p_td1, p_td2, font_pt=3.65, text_offset=-2.0,
    )
    # Cạnh TĐ-1 <-> TĐ-3 (2.454 mm) lệch xuống-phải nhẹ
    draw_dim_aligned(
        ctx, (p_td3[0] + 3.2, p_td3[1] + 3.2), (p_td1[0] + 3.2, p_td1[1] + 3.2),
        "2.454", "#047857", p_td3, p_td1, font_pt=3.65, text_offset=4.6,
    )

    # Tuyến cáp đồng trần M50 luồn ống âm lớp cát tôn nền (-0,32m > đỉnh GM-Vát -0,45m) từ TĐ-1 lên HKT-TĐ2 dưới thẳng MSB-T1
    pe2_riser = [(8.30, 2.50), (7.56, 3.24), (7.56, 4.14)]
    draw_poly(ctx, [tr.pt(px, pz) for px, pz in pe2_riser], fill=None, stroke="#15803d", lw=1.45, dash=[3.5, 1.8], close=False)
    p_el_t1 = tr.pt(7.56, 3.24)
    p_hkt2 = tr.pt(7.56, 4.14)
    draw_circle(ctx, p_el_t1[0], p_el_t1[1], 1.5, fill="#dcfce7", stroke="#15803d", lw=0.75)
    draw_dim_aligned(
        ctx, (p_td1[0] + 3.2, p_td1[1] + 3.2), (p_el_t1[0] + 3.2, p_el_t1[1] + 3.2),
        "1.047", "#15803d", p_td1, p_el_t1, font_pt=3.25, text_offset=4.2,
    )
    draw_rect_box(ctx, p_hkt2[0] - 3.2, p_hkt2[1] - 3.2, 6.4, 6.4, fill="#bbf7d0", stroke="#065f46", lw=1.0)
    _draw_lbl_pill(p_hkt2[0] - 19, p_hkt2[1] + 9.5, "HKT-TĐ2", 3.4, "#065f46")

    # Vẽ nhãn ĐH-PK 18k trên tường hậu Trục B sau cùng để không bị nét dây gạch ngang qua chữ
    draw_rect_box(ctx, tr.pt(9.05, 0.23)[0] - 11.5, tr.pt(9.05, 0.23)[1] - 3.6, 23.0, 5.2, fill="#e0f2fe", stroke="#0284c7", lw=0.4, alpha=0.98)
    draw_text(ctx, "ĐH-PK 18k", *tr.pt(9.05, 0.25), size_pt=3.35, bold=True, color="#0369a1", align="center")

    # Nhãn gọn Bãi #1 đặt dưới phải C3 (né hoàn toàn khung Chi tiết Bãi #2 bên góc phải!)
    p_c3_t1 = tr.pt(7.45, 4.50)
    p_eb_t1 = tr.pt(9.12, 5.06)
    draw_leader_badge(
        ctx, p_c3_t1[0], p_c3_t1[1], p_eb_t1[0], p_eb_t1[1],
        "BÃI #1 SÉT MÁI (Rđ1≤10Ω): 3 CỌC V63×2,5m · z=4,50m",
        "#fff7ed", "#c2410c", "#9a3412", 3.45,
    )

    # KHUNG PHÓNG TO CHI TIẾT ĐỊNH VỊ BÃI TIẾP ĐỊA #2 (TRONG NHÀ · PE+SPD) — GÓC PHẢI DƯỚI TRỐNG (x=222.5..289.5, y=92.5..150.0 mm)
    bx_d, by_d, bw_d, bh_d = 222.5 * MM, 92.5 * MM, 67.0 * MM, 57.5 * MM
    draw_rect_box(ctx, bx_d, by_d, bw_d, bh_d, fill="#f8fffc", stroke="#047857", lw=0.95)
    draw_rect_box(ctx, bx_d, by_d, bw_d, 6.2 * MM, fill="#d1fae5", stroke="#047857", lw=0.75)
    draw_text(
        ctx, "CHI TIẾT ĐỊNH VỊ BÃI TIẾP ĐỊA #2 (TRONG NHÀ · mm)",
        bx_d + bw_d * 0.5, by_d + 4.3 * MM, 3.85, True, "#065f46", "center", max_w_pt=bw_d - 2.0 * MM,
    )

    # Hệ tọa độ phóng to bên trong khung chi tiết (x: 6.95..12.15 m, z: -0.05..4.60 m)
    ds = 8.4 * MM
    dox = bx_d + 6.5 * MM
    doy = by_d + 11.4 * MM

    def dp(xm, zm):
        return (dox + (xm - 7.00) * ds, doy + zm * ds)

    # Nền tam giác & tường bao (Trục B, Trục A, Tường vát 45°)
    draw_poly(
        ctx,
        [dp(7.00, 0.00), dp(12.00, 0.00), dp(12.00, 0.30), dp(7.99, 4.31), dp(7.00, 4.31)],
        fill="#f0fdf4", stroke="#334155", lw=0.85, close=True,
    )
    # Đường Trục 3 (x=7,18) & Trục B (z=0,11) tham chiếu mảnh
    draw_line(ctx, *dp(7.18, -0.22), *dp(7.18, 4.55), "#1d4ed8", 0.45, dash=[2.0, 1.4])
    draw_line(ctx, *dp(6.88, 0.11), *dp(12.10, 0.11), "#1d4ed8", 0.45, dash=[2.0, 1.4])
    draw_text(ctx, "T3", dp(7.18, -0.28)[0], dp(7.18, -0.28)[1], 2.9, True, "#1d4ed8", "center")
    draw_text(ctx, "B", dp(6.82, 0.16)[0], dp(6.82, 0.16)[1], 2.9, True, "#1d4ed8", "right")
    draw_text(ctx, "VÁT 45°", dp(10.95, 2.02)[0], dp(10.95, 2.02)[1], 2.85, True, "#475569", "left")

    # Mạch vòng tam giác Bãi #2 (cáp đồng trần M50)
    d_td1 = dp(8.30, 2.50)
    d_td2 = dp(8.20, 0.78)
    d_td3 = dp(10.05, 0.78)
    d_elb = dp(7.56, 3.24)
    d_hkt = dp(7.56, 4.145)
    d_c3 = dp(7.45, 4.50)
    draw_poly(ctx, [d_td1, d_td2, d_td3, d_td1], fill="#dcfce7", stroke="#047857", lw=1.2, close=True, alpha=0.55)
    # Tuyến cáp đồng trần M50 lên HKT-TĐ2
    draw_poly(ctx, [d_td1, d_elb, d_hkt], fill=None, stroke="#15803d", lw=1.05, dash=[2.4, 1.3], close=False)
    # Đường đứt khoảng cách cách ly TĐ-1 <-> C3 (Bãi #1)
    draw_line(ctx, d_td1[0], d_td1[1], d_c3[0], d_c3[1], "#c2410c", 0.65, dash=[1.8, 1.2])

    # Vẽ 3 cọc TĐ-1..3, cút góc, HKT-TĐ2, C3
    for pt_d in (d_td1, d_td2, d_td3):
        draw_circle(ctx, pt_d[0], pt_d[1], 2.2, fill="#d97706", stroke="#065f46", lw=0.75)
    draw_circle(ctx, d_elb[0], d_elb[1], 1.3, fill="#bbf7d0", stroke="#15803d", lw=0.7)
    draw_rect_box(ctx, d_hkt[0] - 2.0, d_hkt[1] - 2.0, 4.0, 4.0, fill="#bbf7d0", stroke="#065f46", lw=0.8)
    draw_circle(ctx, d_c3[0], d_c3[1], 1.8, fill="#f97316", stroke="#7c2d12", lw=0.7)

    # Nhãn định danh điểm
    draw_text(ctx, "TĐ-1", d_td1[0] + 3.0, d_td1[1] - 1.2, 3.05, True, "#065f46", "left")
    draw_text(ctx, "TĐ-2", d_td2[0] - 2.8, d_td2[1] - 2.2, 3.05, True, "#065f46", "right")
    draw_text(ctx, "TĐ-3", d_td3[0] + 2.8, d_td3[1] - 2.2, 3.05, True, "#065f46", "left")
    draw_text(ctx, "Cút", d_elb[0] - 2.4, d_elb[1] - 1.4, 2.75, True, "#15803d", "right")
    draw_text(ctx, "HKT-TĐ2", d_hkt[0] + 2.8, d_hkt[1] + 0.8, 2.75, True, "#065f46", "left")
    draw_text(ctx, "C3 (B#1)", d_c3[0] + 2.8, d_c3[1] + 2.0, 2.75, True, "#9a3412", "left")

    # Toàn bộ kích thước điểm-tới-điểm trong khung phóng to (mm)
    # 1) TĐ-2 <-> TĐ-3 = 1.850 mm
    draw_dim_h(ctx, d_td2[0], d_td3[0], dp(0, 0.44)[1], "1.850", "#047857", d_td2[1], 3.0)
    # 2) TĐ-2 <-> mép ngoài Trục B (z=0) = 780 mm (tim B: 670 mm)
    draw_dim_v(ctx, dp(7.72, 0)[0], dp(0, 0.00)[1], d_td2[1], "780", "#0f766e", d_td2[0], 2.9)
    # 3) TĐ-2 <-> tim Trục 3 (x=7,18) = 1.020 mm
    draw_dim_h(ctx, dp(7.18, 0)[0], d_td2[0], dp(0, 1.32)[1], "1.020", "#1d4ed8", d_td2[1], 2.85)
    # 4) TĐ-1 <-> tim Trục 3 (x=7,18) = 1.120 mm
    draw_dim_h(ctx, dp(7.18, 0)[0], d_td1[0], dp(0, 2.18)[1], "1.120", "#1d4ed8", d_td1[1], 2.85)
    # 5) 3 cạnh tam giác còn lại
    draw_dim_aligned(
        ctx, (d_td1[0] - 2.2, d_td1[1]), (d_td2[0] - 2.2, d_td2[1]),
        "1.723", "#047857", None, None, font_pt=2.95, text_offset=-1.5,
    )
    draw_dim_aligned(
        ctx, d_td3, d_td1,
        "2.454", "#047857", None, None, font_pt=2.95, text_offset=-1.8,
    )
    # 6) Cáp đồng trần M50 từ TĐ-1 -> Cút (1.047) -> HKT-TĐ2 (905)
    draw_dim_aligned(
        ctx, (d_td1[0], d_td1[1] + 2.2), (d_elb[0], d_elb[1] + 2.2),
        "1.047", "#15803d", None, None, font_pt=2.75, text_offset=3.7,
    )
    draw_dim_v(ctx, d_elb[0] - 2.6, d_elb[1], d_hkt[1], "905", "#15803d", d_hkt[0], 2.6)
    # 7) Cách tường vát 45° ngoài (TĐ-1: 1.061, TĐ-3: 1.039) & cách ly Bãi #1 (2.173)
    d_w_td1 = dp(9.05, 3.25)   # chân vuông góc từ TĐ-1 xuống tường vát x+z=12.30
    d_w_td3 = dp(10.785, 1.515)
    draw_line(ctx, d_td1[0], d_td1[1], d_w_td1[0], d_w_td1[1], "#475569", 0.5, dash=[1.4, 1.1])
    draw_text(ctx, "1.061", (d_td1[0] + d_w_td1[0]) * 0.5 + 3.0, (d_td1[1] + d_w_td1[1]) * 0.5 + 2.5, 2.7, True, "#334155", "left")
    draw_line(ctx, d_td3[0], d_td3[1], d_w_td3[0], d_w_td3[1], "#475569", 0.5, dash=[1.4, 1.1])
    draw_text(ctx, "1.039", (d_td3[0] + d_w_td3[0]) * 0.5 + 2.8, (d_td3[1] + d_w_td3[1]) * 0.5 + 1.8, 2.7, True, "#334155", "left")
    draw_text(ctx, "2.173", (d_td1[0] + d_c3[0]) * 0.5 + 4.4, (d_td1[1] + d_c3[1]) * 0.5 + 1.2, 2.75, True, "#c2410c", "left")

    # Dòng tổng hợp thông số ở chân khung chi tiết (bên phải vùng bản đồ)
    draw_line(ctx, bx_d + 1.5 * MM, by_d + 50.2 * MM, bx_d + bw_d - 1.5 * MM, by_d + 50.2 * MM, "#a7f3d0", 0.55)
    draw_text(
        ctx,
        "• TĐ-1(8.300;2.500) · TĐ-2(8.200;780) · TĐ-3(10.050;780) · B→tim:670",
        bx_d + bw_d * 0.5, by_d + 53.0 * MM, 2.75, True, "#065f46", "center", max_w_pt=bw_d - 2.0 * MM,
    )
    draw_text(
        ctx,
        "• Chu vi M50: 6.027 · TĐ-1→HKT: 1.952 · Cách Bãi #1: 2.173 (cọc -1.050→-3.450)",
        bx_d + bw_d * 0.5, by_d + 55.8 * MM, 2.75, True, "#0f172a", "center", max_w_pt=bw_d - 2.0 * MM,
    )

    col1 = [
        "★ SẠC XE ĐIỆN GẦM CẦU THANG & TÍNH DÂY (XEM CHI TIẾT TỜ TĐ-01..03):",
        "• OC-XE-01 & OC-XE-02 (x=5,60 & 6,10; z=0,22; H=+1.050): Ổ IP44",
        "  cấp riêng từ CH-01 (RCBO 25A Type A), dây 2×4,0+PE 2,5mm² (ΔU=0,56%).",
        "• Cáp EVN→MSB-T1: 2×16mm² | M-P1/P2→DB-P1/P2: 2×6+PE4 | Bếp: 2×6,0.",
        "• 5 Ổ 20A Bếp phụ: OC-B04..B08 (Lộ T1-02 đỏ) + OC-B01..B03, B09 (T1-01).",
        "• Chú giải đèn [CT1.1/2]=CT-T1-01 Hạt 1/2; [CT2.1/2]=CT-T1-02 Hạt 1/2;",
        "  [CT3.1]=CT-T1-03 Hạt 1; [2C]=CT-CH-01⇄02 Hạt 1; [CH1.2]=CT-CH-01 Hạt 2.",
    ]
    col2 = [
        "• Tủ đứng MSB-T1 (C6–CB1, 460×740, H=+1.460): M0, F-SPD 32A + SPD 40kA,",
        "  M-P1/P2, CT-T1, T1-00..06 (bỏ DB-T1) & 6 Át chung CH-01..06 (CH-06 có PE).",
        "• Công tơ riêng T2: CT-P1 (DB-P1) & CT-P2 (DB-P2); B–4 giữ NVR+Wi-Fi.",
        "★ TÁCH ĐỘC LẬP 2 BÃI TIẾP ĐỊA (TCVN 9385:2012 & TCVN 7447-5-54:2015):",
        "• Bãi #1 ngoài ngõ (z=4,50m): Chống sét mái Rđ1≤10Ω (ngắt dây PE cũ!).",
        "• Bãi #2 tam giác PK (3 cọc D16×2,4m + M50 + GEM, Rđ2≈3,2≤4Ω):",
        "  TĐ1–2:1.723 · TĐ2–3:1.850 · TĐ3–1:2.454 · →HKT-TĐ2:1.952mm (PE 0,85m).",
    ]
    draw_a4_bottom_strip(ctx, "ĐN-01", "CẤP ĐIỆN T1 · MSB-T1 & MÃ THIẾT BỊ", "1. SẠC XE ĐIỆN GẦM THANG · DÂY DẪN & CHÚ GIẢI ĐÈN", col1, "2. TỦ MSB-T1 (C6–CB1) · CÔNG TẮC · TIẾP ĐỊA", col2, "#fefce8", "#ca8a04", "#faf5ff", "#7c3aed")


def build_sheet_4_sections(ctx):
    draw_a4_frame_and_header(
        ctx,
        "MC-01",
        "MẶT CẮT ĐỨNG DỌC A–A (THEO DẤU CẮT TỜ KT-KC-01) & CHI TIẾT TỦ BẾP CHẬU ĐÔI LÕM 220",
        "Thể hiện rõ hình chiếu Cầu thang chữ U 21 bậc (Vế 1 đi vào · 6 bậc quạt xoay 180° · Mặt gầm Vế 2 đi ra) · Tường gạch 45° · Đủ kích thước cửa & Rèm PVC",
        4,
    )
    # A. MẶT CẮT ĐỨNG DỌC A-A (y = 22 -> 115 mm, trải rộng toàn tờ A4 rất thoáng!)
    ox = 23.0 * MM
    y_zero = 91.0 * MM
    s = 16.5 * MM

    def sp(xm, ym):
        return (ox + xm * s, y_zero - ym * s)

    draw_text(ctx, "A. MẶT CẮT ĐỨNG DỌC A–A (CAO TẦNG 3.600 mm · TƯỜNG GẠCH XÂY · ĐẦY ĐỦ KÍCH THƯỚC CỬA RA VÀO & CỬA SỔ)", 7.8 * MM, 22.8 * MM, size_pt=6.9, bold=True, color="#be123c")

    # 1) NỀN TƯỜNG GẠCH XÂY MẶT ĐỨNG TRONG & TƯỜNG CẮT ĐỨNG 2 ĐẦU (Ký hiệu gạch xây 45° rõ ràng đúng yêu cầu!)
    draw_rect_box(ctx, *sp(0.14, 3.60), 11.75 * s, 3.60 * s, fill="#fff7ed", stroke="#9a3412", lw=0.7)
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
    draw_brick_hatch_rect(ctx, *sp(8.00, 3.15), 3.89 * s, (3.15 - 2.65) * s)                     # Tường gạch lanh-tô trên Cửa chính (2.650->3.150)
    draw_brick_hatch_rect(ctx, *sp(11.89, 3.60), 0.11 * s, 3.60 * s)                             # Tường gạch cắt biên phải mặt tiền (110 mm)

    # Bản nền bê tông T1 kín trọn đất (x=0..12.00), Bậc 3 sát cửa cuốn + 2 bậc ngoài (12.00..12.56) + Ram dốc 840 (12.00..12.84, dài thêm 1 bậc 280) & 2 Bể ngầm
    draw_rect_box(ctx, *sp(0, 0), 12.00 * s, 0.45 * s, fill="#cbd5e1", stroke="#334155", lw=0.9)
    for bi in range(2):
        bx0 = 12.00 + bi * 0.28
        by_top = -(bi + 1) * 0.15
        draw_rect_box(ctx, *sp(bx0, by_top), 0.28 * s, (0.45 + by_top) * s, fill="#94a3b8", stroke="#0f172a", lw=0.8)
    draw_poly(ctx, [sp(12.00, 0.00), sp(12.84, -0.45), sp(12.00, -0.45)], fill="#fde68a", stroke="#b45309", lw=1.1, alpha=0.65)
    draw_line(ctx, *sp(12.00, 0.00), *sp(12.84, -0.45), "#b45309", 1.5)
    draw_text(ctx, "Ram 840", *sp(12.58, 0.16), size_pt=4.7, bold=True, color="#b45309", align="center")
    draw_line(ctx, *sp(12.00, 3.70), *sp(12.00, -1.55), "#dc2626", 1.0, dash=[4, 2])

    draw_rect_box(ctx, *sp(2.24, -0.46), 1.80 * s, 0.66 * s, fill="#fee2e2", stroke="#b91c1c", lw=1.0)
    draw_text(ctx, "BỂ PHỐT 3 NGĂN", *sp(3.14, -0.82), size_pt=5.4, bold=True, color="#991b1b", align="center")
    draw_rect_box(ctx, *sp(5.00, -0.46), 1.42 * s, 0.68 * s, fill="#dbeafe", stroke="#0369a1", lw=1.0)
    draw_text(ctx, "BỂ NƯỚC 4,6m³", *sp(5.71, -0.82), size_pt=5.4, bold=True, color="#075985", align="center")

    # Sàn BTCT Tầng 2 (+3.600) & Hệ Dầm
    draw_rect_box(ctx, *sp(0, 3.60), 12.00 * s, 0.14 * s, fill="#fde68a", stroke="#b45309", lw=1.0)
    for b_x, b_w, b_h, b_lbl in [
        (0.11, 0.22, 0.44, "DC1 220×440"),
        (3.05, 0.20, 0.35, "DP-WC1"),
        (4.23, 0.22, 0.40, "DC2 220×400"),
        (6.26, 0.22, 0.35, "DP-T2A"),
        (7.18, 0.22, 0.40, "DC3 220×400"),
        (11.17, 0.22, 0.44, "DC-Vát 220×440"),
    ]:
        draw_rect_box(ctx, *sp(b_x - b_w / 2, 3.60), b_w * s, b_h * s, fill="#f59e0b", stroke="#92400e", lw=0.9)
        draw_text(ctx, b_lbl, *sp(b_x, 3.74), size_pt=5.2, bold=True, color="#92400e", align="center")

    # 2) CÁC Ô CỬA SỔ & CỬA RA VÀO KÈM ĐẦY ĐỦ KÍCH THƯỚC RỘNG × CAO & CAO ĐỘ TỪ MẶT ĐẤT (-0.450) LÊN BỆ CỬA SỔ TRÊN MẶT CẮT MC-01!
    # - Cửa sổ Bếp (Rộng 1.000 × Cao 500, Bệ cách sàn 920 / CÁCH MẶT ĐẤT 1.370 mm!)
    draw_rect_box(ctx, *sp(0.86, 1.42), 1.00 * s, 0.50 * s, fill="#bae6fd", stroke="#0284c7", lw=1.15)
    draw_line(ctx, *sp(1.36, 1.42), *sp(1.36, 0.92), "#0369a1", 0.9)
    draw_dim_h(ctx, sp(0.86, 0)[0], sp(1.86, 0)[0], sp(0, 1.62)[1], "[CS1-T1] CS BẾP: R1.000×C500", "#0369a1", sp(0, 1.42)[1], 5.4)
    draw_dim_v(ctx, sp(0.74, 0)[0], sp(0, 1.42)[1], sp(0, 0.92)[1], "Cao 500", "#0369a1", sp(0.86, 0)[0], 5.5)
    draw_dim_v(ctx, sp(0.74, 0)[0], sp(0, 0.92)[1], sp(0, 0.00)[1], "Bệ sàn 920", "#9a3412", sp(0.86, 0)[0], 5.3)
    draw_dim_v(ctx, sp(2.04, 0)[0], sp(0, 0.92)[1], sp(0, -0.45)[1], "Từ đất 1.370", "#dc2626", sp(1.86, 0)[0], 5.6)

    # - Cửa ngách ra vào Bếp (800 × 2.200, cao từ đất lên ngưỡng cửa 450)
    draw_rect_box(ctx, *sp(3.20, 2.20), 0.80 * s, 2.20 * s, fill="#fef3c7", stroke="#b45309", lw=1.15)
    draw_dim_h(ctx, sp(3.20, 0)[0], sp(4.00, 0)[0], sp(0, 2.66)[1], "C.NGÁCH: R800×C2.200", "#b45309", sp(0, 2.20)[1], 4.8)

    # - RÈM NHỰA PVC TRONG SUỐT KÉO XẾP DƯỚI TRẦN THẠCH CAO T1 (+3.000) & VÁCH TRÁN KÍN (+3.000→+3.600)
    draw_line(ctx, *sp(4.21, 3.00), *sp(4.21, 0.02), "#0891b2", 2.0, dash=[3.5, 1.8])
    draw_line(ctx, *sp(4.21, 3.60), *sp(4.21, 3.00), "#64748b", 2.2, dash=[1.5, 1.5])
    rx_pvc, ry_pvc = sp(3.68, 2.86)
    draw_line(ctx, rx_pvc + 21.0, ry_pvc - 2.0, sp(4.21, 2.86)[0], ry_pvc - 2.0, "#0891b2", 0.65)
    draw_circle(ctx, sp(4.21, 2.86)[0], ry_pvc - 2.0, 1.4, fill="#0891b2", stroke="#0891b2", lw=0.4)
    draw_rect_box(ctx, rx_pvc - 22.0, ry_pvc - 6.0, 44.0, 7.6, fill="#ffffff", stroke="#0891b2", lw=0.45, alpha=0.94)
    draw_text(ctx, "Rèm PVC 3.000", rx_pvc, ry_pvc, size_pt=5.1, bold=True, color="#0e7490", align="center")

    # - HỆ TRẦN THẢ THẠCH CAO TẤM 600×600 TẦNG 1 (+3.000 mm, chừa trống ô cầu thang x=4.34..6.20):
    draw_rect_box(ctx, *sp(0.14, 3.045), (4.34 - 0.14) * s, 0.045 * s, fill="#e0e7ff", stroke="#4f46e5", lw=0.85)
    draw_rect_box(ctx, *sp(6.20, 3.045), (11.89 - 6.20) * s, 0.045 * s, fill="#e0e7ff", stroke="#4f46e5", lw=0.85)
    # Vách cổ trần thạch cao đứng tại 2 mép ô cầu thang (y=3.000→3.460) & Ty treo trần M6
    draw_rect_box(ctx, *sp(4.32, 3.46), 0.02 * s, 0.46 * s, fill="#e0e7ff", stroke="#4f46e5", lw=0.7)
    draw_rect_box(ctx, *sp(6.20, 3.46), 0.02 * s, 0.46 * s, fill="#e0e7ff", stroke="#4f46e5", lw=0.7)
    for hx_rod in (0.80, 2.00, 3.20, 6.80, 8.00, 9.20, 10.40):
        draw_line(ctx, *sp(hx_rod, 3.045), *sp(hx_rod, 3.46), "#4f46e5", 0.55)
    draw_leader_badge(
        ctx, *sp(2.20, 3.02), sp(1.75, 2.74)[0], sp(1.75, 2.74)[1],
        "Trần thả 600×600 (+3.000)", bg="#eef2ff", stroke="#4f46e5", fg="#3730a3", size_pt=4.8
    )

    # - ỐNG THOÁT BẾP MINI P1 & P2 (uPVC Ø60, i ≥ 2%) TREO DƯỚI ĐÁY SÀN BTCT T2 (+3,480 m) TRÊN TRẦN THẢ (+3,000 m),
    #   LƯỢN CÚT 45° DƯỚI ĐÁY DẦM DP-WC1 & DC3 -> NHẬP CHUNG TÊ Y 45° VỚI LAVABO WC TỪNG PHÒNG (x=4,03 & x=6,42)!
    draw_poly(ctx, [sp(0.66, 3.60), sp(0.66, 3.396), sp(2.52, 3.355), sp(2.68, 3.215), sp(3.00, 3.208), sp(3.87, 3.190), sp(4.03, 3.150)],
              fill=None, stroke="#15803d", lw=1.25, dash=[3.0, 1.4], close=False)
    draw_circle(ctx, *sp(4.03, 3.150), 1.45, fill="#0f766e", stroke="#ffffff", lw=0.45)
    draw_poly(ctx, [sp(8.62, 3.60), sp(8.62, 3.382), sp(7.56, 3.341), sp(7.42, 3.325), sp(7.31, 3.166), sp(7.04, 3.161), sp(6.42, 3.150)],
              fill=None, stroke="#15803d", lw=1.25, dash=[3.0, 1.4], close=False)
    draw_circle(ctx, *sp(6.42, 3.150), 1.45, fill="#0f766e", stroke="#ffffff", lw=0.45)
    draw_leader_badge(
        ctx, *sp(1.55, 3.376), sp(1.55, 2.48)[0], sp(1.55, 2.48)[1],
        "Thoát Bếp P1 Ø60 (lọt DP-WC1)", bg="#f0fdf4", stroke="#15803d", fg="#166534", size_pt=4.2
    )
    draw_leader_badge(
        ctx, *sp(7.90, 3.355), sp(7.24, 2.76)[0], sp(7.24, 2.76)[1],
        "Thoát Bếp P2 Ø60 (lọt DC3)", bg="#f0fdf4", stroke="#15803d", fg="#166534", size_pt=4.2
    )

    # - Cửa sổ Phòng khách trượt ngang 2 cánh (Rộng 1.800 × Cao 1.300, Bệ cách sàn 900 / CÁCH MẶT ĐẤT 1.350 mm!)
    draw_rect_box(ctx, *sp(4.80, 2.20), 1.80 * s, 1.30 * s, fill="#bae6fd", stroke="#0284c7", lw=1.2)
    for wx_d in (5.68, 5.72):
        draw_line(ctx, *sp(wx_d, 2.20), *sp(wx_d, 0.90), "#0284c7", 0.85)
    # Ký hiệu mũi tên chỉ hướng kéo trượt 2 cánh trên mặt đứng
    draw_line(ctx, *sp(5.95, 1.55), *sp(6.30, 1.55), "#0369a1", 0.8)
    draw_line(ctx, *sp(5.95, 1.55), *sp(6.04, 1.60), "#0369a1", 0.8)
    draw_line(ctx, *sp(5.95, 1.55), *sp(6.04, 1.50), "#0369a1", 0.8)
    draw_line(ctx, *sp(5.45, 1.55), *sp(5.10, 1.55), "#0369a1", 0.8)
    draw_line(ctx, *sp(5.45, 1.55), *sp(5.36, 1.60), "#0369a1", 0.8)
    draw_line(ctx, *sp(5.45, 1.55), *sp(5.36, 1.50), "#0369a1", 0.8)
    # Đường dim ngang CS Phòng khách (đặt nhãn sang mảng tường trống bên phải x=6.68..8.40 để 0% đè lên Cầu thang chữ U!)
    y_dim_cspk = sp(0, 2.34)[1]
    y_top_cspk = sp(0, 2.20)[1]
    draw_line(ctx, sp(4.80, 0)[0], y_top_cspk, sp(4.80, 0)[0], y_dim_cspk, "#0369a1", 0.45, dash=[2, 1.6])
    draw_line(ctx, sp(6.60, 0)[0], y_top_cspk, sp(6.60, 0)[0], y_dim_cspk, "#0369a1", 0.45, dash=[2, 1.6])
    draw_line(ctx, sp(4.80, 0)[0], y_dim_cspk, sp(6.66, 0)[0], y_dim_cspk, "#0369a1", 0.75)
    for xp_pk in (sp(4.80, 0)[0], sp(6.60, 0)[0]):
        draw_line(ctx, xp_pk - 2.2, y_dim_cspk + 2.2, xp_pk + 2.2, y_dim_cspk - 2.2, "#0369a1", 1.0)
    px_lbl_pk, py_lbl_pk = sp(7.55, 2.34)
    draw_rect_box(ctx, sp(6.66, 0)[0], py_lbl_pk - 4.4, 1.78 * s, 8.8, fill="#ffffff", stroke="#0284c7", lw=0.6, alpha=0.95)
    draw_text(ctx, "[CS2-T1] CS PK: R1.800×C1.300", px_lbl_pk, py_lbl_pk + 1.8, size_pt=4.9, bold=True, color="#0369a1", align="center", max_w_pt=1.74 * s)
    draw_dim_v(ctx, sp(6.46, 0)[0], sp(0, 2.20)[1], sp(0, 0.90)[1], "Cao CS 1.300", "#0369a1", sp(6.60, 0)[0], 5.4)
    draw_dim_v(ctx, sp(6.46, 0)[0], sp(0, 0.90)[1], sp(0, 0.00)[1], "Bệ sàn 900", "#9a3412", sp(6.60, 0)[0], 5.2)
    draw_dim_v(ctx, sp(7.24, 0)[0], sp(0, 0.90)[1], sp(0, -0.45)[1], "Từ mặt đất: 1.350", "#dc2626", sp(6.60, 0)[0], 5.7)

    # - Cửa chính ra vào Mặt tiền vát 45° (3.600×2.650: 2 vách cố định 900 + 2 cánh trượt giữa 900 cao 2.200 + trán cố định 450 + Cửa cuốn ngoài!)
    draw_rect_box(ctx, *sp(9.34, 2.65), 2.54 * s, 2.65 * s, fill="#e0f2fe", stroke="#0284c7", lw=1.2)
    for gx_p in (9.975, 10.61, 11.245):
        draw_line(ctx, *sp(gx_p, 2.65), *sp(gx_p, 0.00), "#0369a1", 0.75)
    # Thanh đố ngang chịu lực + ray treo Inox tại cốt +2.200
    draw_rect_box(ctx, *sp(9.34, 2.22), 2.54 * s, 0.045 * s, fill="#cbd5e1", stroke="#0369a1", lw=0.85)
    # Nhãn 4 ô kính trán cố định trên (450 mm)
    for tx_c in (9.6575, 10.2925, 10.9275, 11.5625):
        draw_text(ctx, "450", *sp(tx_c, 2.40), size_pt=3.6, bold=True, color="#0369a1", align="center")
    # Nhãn 2 vách cố định biên 900 & 2 cánh trượt giữa 900
    for fx_c in (9.6575, 11.5625):
        draw_text(ctx, "VÁCH", *sp(fx_c, 1.44), size_pt=3.8, bold=True, color="#075985", align="center")
        draw_text(ctx, "900", *sp(fx_c, 1.24), size_pt=3.8, bold=True, color="#075985", align="center")
    draw_text(ctx, "← 900", *sp(10.2925, 1.38), size_pt=3.9, bold=True, color="#0284c7", align="center")
    draw_text(ctx, "900 →", *sp(10.9275, 1.38), size_pt=3.9, bold=True, color="#0284c7", align="center")
    # 2 tay nắm chữ H nhỏ tại mép giữa 2 cánh trượt
    draw_line(ctx, *sp(10.55, 0.72), *sp(10.55, 1.32), "#334155", 1.1)
    draw_line(ctx, *sp(10.67, 0.72), *sp(10.67, 1.32), "#334155", 1.1)
    draw_rect_box(ctx, *sp(11.96, 3.00), 0.33 * s, 0.34 * s, fill="#f1f5f9", stroke="#0f172a", lw=1.0)
    draw_circle(ctx, *sp(12.11, 2.83), 0.12 * s, fill="#cbd5e1", stroke="#0f766e", lw=0.85)
    draw_line(ctx, *sp(11.97, 2.66), *sp(11.97, 0.00), "#0f766e", 1.8, dash=[4, 2])  # Cửa cuốn lắp lô ngoài, hạ sát cốt sàn T1 ±0.000
    draw_dim_h(ctx, sp(9.34, 0)[0], sp(11.88, 0)[0], sp(0, 2.82)[1], "CỬA CHÍNH: 4×900=3.600 × C2.650 (2.200+450)", "#0f766e", sp(0, 2.65)[1], 4.9)
    draw_dim_v(ctx, sp(9.22, 0)[0], sp(0, 2.65)[1], sp(0, 0.00)[1], "Cửa 2.650", "#0f766e", sp(9.34, 0)[0], 5.8)

    # =========================================================================
    # 3) HÌNH CHIẾU ĐỨNG CHUẨN CẦU THANG CHỮ U 21 BẬC NHÌN THEO HƯỚNG MẶT CẮT A–A
    #    (Đứng từ z = 3.10 m nhìn thẳng vào Trục B z = 0.11 m:
    #     - Trái (x=4.34..5.24, rộng 900): Vế 1 gồm 7 bậc thẳng đi LÊN VÀO TRONG (B1→B7, cốt 0.00→+1.200)
    #     - Giữa/Sau (x=4.34..6.20, z=0.14..1.04): 6 bậc quạt 30° xoay chữ U 180° (B8→B13, cốt +1.200→+2.229)
    #     - Phải (x=5.30..6.20, rộng 900): Vế 2 gồm 7 bậc thẳng đi LÊN RA NGOÀI (B14→B20 + B21 Sàn T2),
    #       nhìn trực diện thấy MẶT GẦM BTCT NGHIÊNG (+2.052→+3.300), các bậc 14→20 nét đứt khuất phía trên,
    #       khoảng không bên dưới Vế 2 TRỐNG THOÁNG hoàn toàn (1.470→2.050→3.300)!)
    # =========================================================================
    st_x0, st_w, st_gap = 4.34, 0.90, 0.06
    st_cx = st_x0 + st_w + st_gap * 0.5   # 5.27 m (Tâm khe giếng thang 60 mm)
    st_xf2 = st_x0 + st_w + st_gap        # 5.30 m (Mép trái Vế 2)
    st_x1 = st_xf2 + st_w                 # 6.20 m (Mép phải Vế 2)
    rh = 3.60 / 21.0                      # 0.17143 m / bậc
    t_tread = 0.032                       # Mũi đá bậc dày 32 mm
    t_wind_slab = rh + 0.072              # Tổng dày bản bê tông + mặt đá bậc quạt (0.2434 m đúng 3D)
    dx60 = 0.90 / math.tan(math.pi / 3)   # 0.5196 m (tia 60° chiếu nghỉ quạt)

    # Nhãn tổng kích thước cầu thang chữ U trên đỉnh Sàn T2 (nằm gọn giữa DC2 220×380 và DP-T2A, 0% đè nhãn dầm!)
    draw_text(ctx, "THANG CHỮ U: 1.860", *sp(5.32, 3.74), size_pt=4.5, bold=True, color="#b45309", align="center", max_w_pt=1.22 * s)

    # (3a) LỚP XA NHẤT (z=0.14..1.04): TAY VỊN TƯỜNG HẬU & 6 BẬC QUẠT CHIẾU NGHỈ (B8 → B13)
    # Tay vịn gỗ + 2 thanh suốt Inox ôm tường hậu chiếu nghỉ (tạo chiều sâu uốn chữ U 180°)
    rear_rail_pts = [
        (st_x0 + 0.04, 7 * rh + 0.90),
        (st_x0 + 0.04, 9 * rh + 0.90),
        (st_x1 - 0.04, 12 * rh + 0.90),
        (st_x1 - 0.04, 14 * rh + 0.90),
    ]
    for r_drop, r_col, r_lw in [(0.56, "#94a3b8", 0.45), (0.28, "#94a3b8", 0.45), (0.0, "#92400e", 1.15)]:
        draw_poly(ctx, [sp(px, py - r_drop) for px, py in rear_rail_pts], fill=None, stroke=r_col, lw=r_lw, close=False)
    for px_p, py_top_p, py_bot_p in [
        (st_x0 + 0.04, 9 * rh + 0.90, 9 * rh),
        (st_cx - dx60, 10 * rh + 0.90, 10 * rh),
        (st_cx + dx60, 11 * rh + 0.90, 11 * rh),
        (st_x1 - 0.04, 12 * rh + 0.90, 12 * rh),
    ]:
        draw_line(ctx, *sp(px_p, py_bot_p), *sp(px_p, py_top_p), "#64748b", 0.55)

    # Vẽ 6 bậc quạt 30° đúng thứ tự từ XA đến GẦN (B10 & B11 -> B9 & B12 -> B8 & B13)
    # Bậc 10 (góc trái-sau: x = 4.750..5.270, y_bot = 1.471, y_top = 1.714)
    y10_t, y10_b = 10 * rh, 10 * rh - t_wind_slab
    draw_rect_box(ctx, *sp(st_cx - dx60, y10_t - t_tread), dx60 * s, (y10_t - t_tread - y10_b) * s, fill="#fde68a", stroke="#92400e", lw=0.65)
    draw_rect_box(ctx, *sp(st_cx - dx60, y10_t), dx60 * s, t_tread * s, fill="#d97706", stroke="#78350f", lw=0.55)
    draw_text(ctx, "10", *sp(st_cx - dx60 * 0.46, 9 * rh + 0.042), size_pt=4.3, bold=True, color="#78350f", align="center")

    # Bậc 11 (bắt đầu xoay sang phải: x = 5.270..5.790, y_bot = 1.643, y_top = 1.886 — phần lộ 1.643..1.814, gầm dưới trống thoáng!)
    y11_t, y11_b = 11 * rh, 11 * rh - t_wind_slab
    draw_rect_box(ctx, *sp(st_cx, y11_t - t_tread), dx60 * s, (y11_t - t_tread - y11_b) * s, fill="#e7e5e4", stroke="#475569", lw=0.7)
    draw_rect_box(ctx, *sp(st_cx, y11_t), dx60 * s, t_tread * s, fill="#d97706", stroke="#78350f", lw=0.55)
    draw_line(ctx, *sp(st_cx, y11_b), *sp(st_cx + dx60, y11_b), "#334155", 0.95)
    draw_text(ctx, "11", *sp(st_cx + dx60 * 0.50, y11_b + 0.046), size_pt=4.3, bold=True, color="#334155", align="center")

    # Bậc 9 (góc trái: x = 4.340..5.270, y_bot = 1.300, y_top = 1.543)
    y9_t, y9_b = 9 * rh, 9 * rh - t_wind_slab
    draw_rect_box(ctx, *sp(st_x0, y9_t - t_tread), (st_cx - st_x0) * s, (y9_t - t_tread - y9_b) * s, fill="#fef3c7", stroke="#92400e", lw=0.65)
    draw_rect_box(ctx, *sp(st_x0, y9_t), (st_cx - st_x0) * s, t_tread * s, fill="#d97706", stroke="#78350f", lw=0.55)
    draw_text(ctx, "9", *sp(st_x0 + 0.30, 8 * rh + 0.042), size_pt=4.3, bold=True, color="#78350f", align="center")

    # Bậc 12 (góc phải-sau: x = 5.270..6.200, y_bot = 1.814, y_top = 2.057 — phần lộ 1.814..1.986, gầm dưới trống thoáng!)
    y12_t, y12_b = 12 * rh, 12 * rh - t_wind_slab
    draw_rect_box(ctx, *sp(st_cx, y12_t - t_tread), (st_x1 - st_cx) * s, (y12_t - t_tread - y12_b) * s, fill="#e2e8f0", stroke="#475569", lw=0.7)
    draw_rect_box(ctx, *sp(st_cx, y12_t), (st_x1 - st_cx) * s, t_tread * s, fill="#d97706", stroke="#78350f", lw=0.55)
    draw_line(ctx, *sp(st_cx, y12_b), *sp(st_x1, y12_b), "#334155", 0.95)
    draw_text(ctx, "12", *sp(st_cx + 0.52, y12_b + 0.046), size_pt=4.3, bold=True, color="#334155", align="center")

    # Bậc 8 (ngay đỉnh Vế 1 tại z=1.04: x = 4.340..5.270, y = 1.200..1.371)
    y8_t, y8_b = 8 * rh, 7 * rh
    draw_rect_box(ctx, *sp(st_x0, y8_t - t_tread), (st_cx - st_x0) * s, (y8_t - t_tread - y8_b) * s, fill="#fef9c3", stroke="#92400e", lw=0.65)
    draw_rect_box(ctx, *sp(st_x0, y8_t), (st_cx - st_x0) * s, t_tread * s, fill="#f59e0b", stroke="#78350f", lw=0.55)
    draw_text(ctx, "8", *sp(st_x0 + 0.78, y8_b + 0.042), size_pt=4.3, bold=True, color="#78350f", align="center")

    # Bậc 13 (mép trước chiếu nghỉ phải nối liền vào chân Vế 2 tại z=1.04: x = 5.270..6.200, y = 1.986..2.229)
    y13_t, y13_b = 13 * rh, 13 * rh - t_wind_slab
    draw_rect_box(ctx, *sp(st_cx, y13_t), (st_x1 - st_cx) * s, (y13_t - y13_b) * s, fill="#cbd5e1", stroke="#334155", lw=0.8)

    # (3b) LỚP GIỮA-TRƯỚC BÊN TRÁI (x=4.34..5.24, z=2.58->1.04): VẾ 1 — 7 BẬC THẲNG ĐI LÊN VÀO TRONG (B1 → B7)
    f1_shades = ["#fffbeb", "#fff9db", "#fef7cd", "#fef5be", "#fef3b0", "#fef0a2", "#fdeea0"]
    for s1 in range(1, 8):
        yb = (s1 - 1) * rh
        yt = s1 * rh
        # Cổ bậc đứng nhìn trực diện + mũi bậc đá gỗ nổi bật
        draw_rect_box(ctx, *sp(st_x0, yt - t_tread), st_w * s, (yt - t_tread - yb) * s, fill=f1_shades[s1 - 1], stroke="#92400e", lw=0.65)
        draw_rect_box(ctx, *sp(st_x0 - 0.005, yt), (st_w + 0.010) * s, t_tread * s, fill="#f59e0b", stroke="#78350f", lw=0.6)
        draw_text(ctx, str(s1), *sp(st_x0 + 0.78, yb + 0.042), size_pt=4.5, bold=True, color="#78350f", align="center")

    # Hộp máy bơm cách âm đặt DƯỚI CHÂN VẾ 1 (x=4.38..4.82, z=1.10..1.66, cao 470 -> khuất sau bậc chân Vế 1 nên thể hiện nét đứt!)
    draw_rect_box(ctx, *sp(4.38, 0.47), 0.44 * s, 0.47 * s, fill="#cffafe", stroke="#0e7490", lw=0.85, dash=[2.8, 1.8], alpha=0.52)
    draw_text(ctx, "Hộp Bơm", *sp(4.60, 1 * rh + 0.040), size_pt=4.4, bold=True, color="#0e7490", align="center")
    draw_text(ctx, "(chân Vế 1)", *sp(4.60, 0.040), size_pt=3.8, bold=True, color="#155e75", align="center")

    # Mũi tên xanh lá chỉ chiều ĐI LÊN VÀO TRONG trên Vế 1 (từ B4 -> B7, không đè Hộp bơm & số bậc!)
    draw_line(ctx, *sp(4.62, 0.56), *sp(4.62, 1.15), "#059669", 1.15)
    ax1, ay1 = sp(4.62, 1.18)
    draw_poly(ctx, [(ax1, ay1), (ax1 - 2.2, ay1 + 4.0), (ax1 + 2.2, ay1 + 4.0)], fill="#059669", stroke="#059669", lw=0.4)

    # 2 dãy lan can đứng của Vế 1 (mép trái x=4.375 và mép khe thang x=5.205, dốc lên theo bậc 1..7 từ y=1.07 -> 2.10)
    for rx_f1 in (st_x0 + 0.035, st_x0 + st_w - 0.035):
        draw_rect_box(ctx, *sp(rx_f1 - 0.016, 7 * rh + 0.90), 0.032 * s, (7 * rh + 0.90 - rh) * s, fill="#f8fafc", stroke="#64748b", lw=0.4, alpha=0.62)
        draw_line(ctx, *sp(rx_f1, rh), *sp(rx_f1, 7 * rh + 0.90), "#334155", 0.95)
        for s_r in (1, 3, 5, 7):
            draw_circle(ctx, *sp(rx_f1, s_r * rh + 0.90), 1.3, fill="#92400e", stroke="#451a03", lw=0.45)

    # KHE GIẾNG THANG (60 mm: x=5.24..5.30) + TRỤ THÉP TRUNG TÂM tại tâm xoay chữ U (x=5.27, y=1.20..3.30)
    draw_line(ctx, *sp(st_cx, 7 * rh), *sp(st_cx, 3.30), "#334155", 1.35)
    # Đoạn tay vịn gỗ uốn chéo nối Vế 1 -> Trụ giữa -> Vế 2 (y=2.10 -> 2.70 -> 3.30)
    draw_poly(
        ctx,
        [sp(st_x0 + st_w - 0.035, 7 * rh + 0.90), sp(st_cx, 10.5 * rh + 0.90), sp(st_xf2 + 0.035, 3.30)],
        fill=None,
        stroke="#92400e",
        lw=1.45,
        close=False,
    )

    # (3c) LỚP GẦN MẮT NHẤT BÊN PHẢI (x=5.30..6.20, z=1.04->2.58): VẾ 2 — MẶT GẦM BTCT NGHIÊNG ĐI LÊN RA NGOÀI (B14 → B20 + Sàn T2)
    y_f2_soffit_bot = 13 * rh - 0.177  # 2.052 m (mép gầm xa nhất tại z=1.04 nối vào bậc 13)
    y_f2_soffit_top = 3.300            # 3.300 m (gối vào đáy dầm khóa lỗ thang DP-T2B tại z=2.58..2.67)
    # Tô chuyển sắc từ tối ở đáy sâu (2.052) sang sáng ở đỉnh gần mắt (3.300) để nhìn ra ngay mặt gầm nghiêng tiến về phía mình!
    ctx.save()
    x_sf, y_sf_top = sp(st_xf2, y_f2_soffit_top)
    _, y_sf_bot = sp(st_xf2, y_f2_soffit_bot)
    grad_f2 = cairo.LinearGradient(x_sf, y_sf_bot, x_sf, y_sf_top)
    grad_f2.add_color_stop_rgba(0.0, 0.74, 0.79, 0.85, 0.95)  # Xám đậm sâu ở đáy (xa mắt)
    grad_f2.add_color_stop_rgba(0.55, 0.87, 0.90, 0.94, 0.95)
    grad_f2.add_color_stop_rgba(1.0, 0.95, 0.96, 0.98, 0.96)  # Xám sáng ở đỉnh (gần mắt)
    ctx.rectangle(x_sf, y_sf_top, st_w * s, y_sf_bot - y_sf_top)
    ctx.set_source(grad_f2)
    ctx.fill_preserve()
    set_color(ctx, "#334155")
    ctx.set_line_width(1.05)
    ctx.stroke()
    ctx.restore()

    # Đường nét đứt mảnh diễn tả các bậc khuất phía TRÊN mặt gầm BTCT Vế 2 (B13 → B19 trong tầm gầm; B20-B21 sau dầm DP-T2B)!
    for s2 in range(13, 20):
        y_s2 = s2 * rh
        draw_line(ctx, *sp(st_xf2 + 0.02, y_s2), *sp(st_x1 - 0.02, y_s2), "#92400e", 0.52, dash=[2.2, 1.8])
        draw_text(ctx, f"({s2})", *sp(st_x1 - 0.095, y_s2 - 0.115), size_pt=3.6, bold=False, color="#92400e", align="center")

    # Mũi tên xanh lá nét đứt bên trái mặt gầm Vế 2 chỉ chiều đi lên ra ngoài về phía Sàn T2
    draw_line(ctx, *sp(st_xf2 + 0.085, 2.15), *sp(st_xf2 + 0.085, 3.16), "#059669", 1.0, dash=[3.0, 1.5])
    ax2, ay2 = sp(st_xf2 + 0.085, 3.20)
    draw_poly(ctx, [(ax2, ay2), (ax2 - 1.9, ay2 + 3.6), (ax2 + 1.9, ay2 + 3.6)], fill="#059669", stroke="#059669", lw=0.4)

    # Nhãn gọn nằm tách bạch ở chính giữa mặt gầm Vế 2 (0% chạm mũi tên trái & cột số phải!)
    mx_f2, my_f2_1 = sp(st_xf2 + 0.455, 2.86)
    draw_rect_box(ctx, mx_f2 - 14.5, my_f2_1 - 4.9, 29.0, 11.4, fill="#ffffff", stroke="#64748b", lw=0.45, alpha=0.92)
    draw_text(ctx, "GẦM VẾ 2", mx_f2, my_f2_1 - 0.1, size_pt=4.4, bold=True, color="#0f172a", align="center")
    draw_text(ctx, "B14→20 đi ra", mx_f2, my_f2_1 + 4.9, size_pt=3.8, bold=True, color="#b45309", align="center")

    # Dầm khóa lỗ thang DP-T2B (180×300, đáy +3.300 -> sàn +3.600) & mép dầm DP-T2A vẽ SAU CÙNG vì khóa cứng miệng lỗ thang phía trước!
    draw_rect_box(ctx, *sp(st_x0, 3.46), (6.15 - st_x0) * s, (3.46 - 3.30) * s, fill="#fed7aa", stroke="#b45309", lw=0.85)
    draw_text(ctx, "DP-T2B 180×300 (B20→B21 Sàn T2)", *sp(5.24, 3.35), size_pt=4.2, bold=True, color="#92400e", align="center", max_w_pt=1.74 * s)
    draw_rect_box(ctx, *sp(6.26 - 0.11, 3.60), 0.22 * s, 0.35 * s, fill="#f59e0b", stroke="#92400e", lw=0.9)

    # Hình chiếu đứng TV treo Cột C5 50" & Giàn lạnh Điều hòa PK 18.000 BTU trên tường hậu Trục B (né dim Cao CS 1.300 ở x=6.46, Từ mặt đất 1.350 ở x=7.24 & Cửa 2.650 ở x=9.22)
    draw_rect_box(ctx, *sp(6.64, 1.53), 1.08 * s, 0.62 * s, fill="#e2e8f0", stroke="#1e293b", lw=0.9, dash=[2.8, 1.4], alpha=0.96)
    draw_text(ctx, "TV 50\" (treo C5)", *sp(7.18, 1.29), size_pt=3.4, bold=True, color="#0f172a", align="center", max_w_pt=0.96 * s)
    draw_text(ctx, "x=7,18 · H+1.220 · Cách ĐH 85cm", *sp(7.18, 1.12), size_pt=2.3, bold=True, color="#334155", align="center", max_w_pt=0.96 * s)
    draw_rect_box(ctx, *sp(8.20, 2.80), 0.96 * s, 0.29 * s, fill="#bae6fd", stroke="#0284c7", lw=0.95, dash=[2.8, 1.4], alpha=0.85)
    draw_text(ctx, "ĐH-PK 18k", *sp(8.68, 2.69), size_pt=3.6, bold=True, color="#0369a1", align="center", max_w_pt=0.88 * s)
    draw_text(ctx, "(Trục B · H+2.650)", *sp(8.68, 2.57), size_pt=2.85, bold=True, color="#075985", align="center", max_w_pt=0.90 * s)

    # Hộp chú thích gọn ngay vùng trống trên Vế 1 (x=4.39..5.19, y=2.58..3.18 — 0% chạm Rèm PVC 3.200!)
    draw_rect_box(ctx, *sp(4.39, 3.18), 0.80 * s, 0.56 * s, fill="#fffbeb", stroke="#d97706", lw=0.65, alpha=0.93)
    draw_text(ctx, "VẾ 1 (Trái)", *sp(4.79, 3.05), size_pt=4.4, bold=True, color="#92400e", align="center")
    draw_text(ctx, "7 bậc đi VÀO", *sp(4.79, 2.89), size_pt=4.0, bold=True, color="#059669", align="center")
    draw_text(ctx, "6 quạt xoay 180°", *sp(4.79, 2.72), size_pt=3.8, bold=True, color="#b45309", align="center")

    draw_dim_v(ctx, ox - 9.5 * MM, sp(0, 3.60)[1], sp(0, 0.00)[1], "CAO TẦNG 1: 3.600", "#b91c1c", ox, 6.6)
    draw_dim_v(ctx, sp(0.34, 0)[0], sp(0, 3.00)[1], sp(0, 0.00)[1], "TRẦN T1: 3.000", "#4f46e5", sp(0.14, 0)[0], 5.1)
    draw_dim_v(ctx, ox - 9.5 * MM, sp(0, 0.00)[1], sp(0, -0.45)[1], "450", "#334155", ox, 5.6)
    # Chuỗi dim ngang định vị toàn bộ tường & cửa dọc Mặt cắt đứng A–A (dưới đáy móng y = -1.32m)
    y_sec_chain = sp(0, -1.42)[1]
    y_sec_ref = sp(0, -0.45)[1]
    for sx1, sx2, slbl, scol in [
        (0.00, 0.86, "860", "#334155"),
        (0.86, 1.86, "1.000", "#0369a1"),
        (1.86, 3.20, "1.340", "#334155"),
        (3.20, 4.00, "800", "#b45309"),
        (4.00, 4.80, "800", "#334155"),
        (4.80, 6.60, "1.800", "#0369a1"),
        (6.60, 9.34, "2.740", "#334155"),
        (9.34, 12.00, "Cửa chính 3.600", "#0f766e"),
        (12.00, 12.84, "840", "#b45309"),
    ]:
        draw_dim_h(ctx, sp(sx1, 0)[0], sp(sx2, 0)[0], y_sec_chain, slbl, scol, y_sec_ref, 5.3)
    # Dim chiều cao Cửa ngách 2.200, Gầm chiếu nghỉ thấp nhất 1.470 & Gầm thoáng Vế 2 (2.050) — đặt né 2 đố đứng CS PK (5.40 & 6.00)!
    draw_dim_v(ctx, sp(3.12, 0)[0], sp(0, 2.20)[1], sp(0, 0.00)[1], "Cửa 2.200", "#b45309", sp(3.20, 0)[0], 5.4)
    draw_dim_v(ctx, sp(5.55, 0)[0], sp(0, 1.471)[1], sp(0, 0.00)[1], "Gầm CN 1.470", "#dc2626", sp(5.27, 0)[0], 5.0)
    draw_dim_v(ctx, sp(6.11, 0)[0], sp(0, 2.052)[1], sp(0, 0.00)[1], "Gầm Vế 2: 2.050", "#0f766e", sp(6.20, 0)[0], 5.0)
    for elev, elbl in [(3.60, "+3.600 (Sàn T2)"), (3.00, "+3.000 (Trần thả T1)"), (2.65, "+2.650 (Cửa chính)"), (2.20, "+2.200 (Đỉnh CS/Cửa)"), (0.90, "+0.900 (Bệ CS PK)"), (0.00, "±0.000 (Sàn T1)"), (-0.45, "-0.450 (Nền ngõ)")]:
        ey = sp(0, elev)[1]
        draw_line(ctx, ox + 12.96 * s, ey, ox + 13.24 * s, ey, "#334155", 0.7)
        draw_text(ctx, elbl, ox + 13.28 * s, ey + 2.0, size_pt=5.5, bold=True, color="#0f172a")

    # B. CHI TIẾT MẶT ĐỨNG THI CÔNG TỦ BẾP CHÍNH (y = 120 -> 200 mm bên trái) + KHUNG GHI CHÚ & KHUNG TÊN A4 BÊN PHẢI
    draw_line(ctx, 6.0 * MM, 117.5 * MM, 291.0 * MM, 117.5 * MM, "#94a3b8", 0.7)
    draw_text(ctx, "B. CHI TIẾT MẶT ĐỨNG TỦ BẾP CHÍNH (3.000 × 2.200 mm · CHẬU ĐÔI ÂM SÂU 220 · CS LÙA KÍNH 1 CHIỀU + SONG SẮT)", 9.0 * MM, 122.5 * MM, size_pt=6.8, bold=True, color="#0f766e")

    kx0 = 25.0 * MM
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
    draw_dim_v(ctx, kx0 - 15.2 * MM, kp(0, 2.20)[1], kp(0, 0.00)[1], "2.200", "#b91c1c", kx0, 5.5)
    draw_dim_v(ctx, kx0 - 9.8 * MM, kp(0, 0.81)[1], kp(0, 0.00)[1], "810", "#0f766e", kx0, 5.4)
    draw_dim_v(ctx, kx0 - 9.8 * MM, kp(0, 1.46)[1], kp(0, 0.81)[1], "650", "#0284c7", kx0, 5.4)
    draw_dim_v(ctx, kx0 - 9.8 * MM, kp(0, 2.20)[1], kp(0, 1.46)[1], "740", "#4f46e5", kx0, 5.4)
    draw_dim_v(ctx, kx0 - 4.2 * MM, kp(0, 1.46)[1], kp(0, 0.00)[1], "1.460", "#dc2626", kx0, 5.4)

    # Ô ghi chú Mặt cắt A-A & Tủ bếp (115 -> 213 mm) + Khung tên A4 (214.5 -> 289.5 mm)
    draw_rect_box(ctx, 114.5 * MM, 125.0 * MM, 98.5 * MM, 77.5 * MM, fill="#f0fdf4", stroke="#16a34a", lw=0.85)
    draw_text(ctx, "THÔNG SỐ KIỂM TRA TRÊN MẶT CẮT ĐỨNG A–A:", 116.5 * MM, 130.2 * MM, size_pt=6.6, bold=True, color="#166534", max_w_pt=94.5 * MM)
    sec_notes = [
        "★ GẠCH LÁT SÀN TẦNG 1: Gạch Porcelain loại 60×60 cm (600×600 mm).",
        "★ CẦU THANG CHỮ U 21 BẬC (Nhìn hướng A–A · 900+khe 60+900 = 1.860):",
        "  • Trái: Vế 1 (7 bậc B1→7 đi VÀO) + 6 bậc quạt 30° xoay 180° (B8→13).",
        "  • Phải: Mặt gầm BTCT Vế 2 (B14→20 nét đứt đi RA lên DP-T2B / Sàn T2).",
        "  • Gầm Vế 2 thoáng cao 2.050→3.300 · Gầm CN 1.470 · Hộp bơm khuất sau Vế 1.",
        "★ TỔNG HỢP CỬA & RÈM NGĂN NHIỆT TRÊN MẶT CẮT A–A:",
        "  • Cửa chính 3.600×2.650: Kính 2 vách 900 + 2 trượt 900 (C2.200) + trán 450 · Cửa cuốn ngoài.",
        "  • CS Phòng khách: 1.800×1.300 (Bệ 900) · CS Bếp: 1.000×500 (Bệ 920).",
        "  • Rèm nhựa PVC lắp dưới trần +3.000, vách trán kín lên +3.600 mm.",
        "  • Trần thả thạch cao 600×600 T1 cao +3.000 mm (trừ WC1 & ô cầu thang).",
        "  • WC Tầng 2 mở gọn VÀO TRONG · Bồn ngang Tân Á 1500L (1.525×1.200×1.360) + Thang sắt.",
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

    # 3. Xuất 16 SVG Vector 100% (4 tờ T1 + 4 tờ T2 + 1 tờ Sơ đồ Điện + 3 tờ Chi tiết Tủ điện + 4 tờ Kết cấu Tầng 2)
    import generate_2d_drawings_t2 as g2
    import generate_electrical_schematic as ge
    import generate_electrical_panels_drawing as gp
    import generate_t2_structural_drawings as gkc

    base_12_sheets = list(sheets) + [
        g2.build_t2_sheet_1_arch,
        g2.build_t2_sheet_2_plumbing,
        g2.build_t2_sheet_3_electrical,
        g2.build_t2_sheet_4_roof_section,
        ge.build_electrical_schematic,
        gp.build_sheet_td01_msb,
        gp.build_sheet_td02_subpanels,
        gp.build_sheet_td03_schedules,
    ]
    all_sheets = base_12_sheets + gkc.build_all_sheets()
    # 2b. Xuất file PDF tổng hợp trọn bộ 12 tờ (giữ tương thích link cũ) & 16 tờ A4 Toàn nhà
    full12_surf = cairo.PDFSurface(PDF_FULL_12_OUT, PAGE_W, PAGE_H)
    full12_ctx = cairo.Context(full12_surf)
    for build_fn in base_12_sheets:
        build_fn(full12_ctx)
        full12_ctx.show_page()
    full12_surf.finish()

    full16_surf = cairo.PDFSurface(PDF_FULL_16_OUT, PAGE_W, PAGE_H)
    full16_ctx = cairo.Context(full16_surf)
    for build_fn in all_sheets:
        build_fn(full16_ctx)
        full16_ctx.show_page()
    full16_surf.finish()

    svg_strings = []
    for idx, build_fn in enumerate(all_sheets):
        tmp_svg = os.path.join(ROOT, f"_tmp_sheet_{idx}.svg")
        svg_surf = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
        svg_ctx = cairo.Context(svg_surf)
        build_fn(svg_ctx)
        svg_surf.finish()
        with open(tmp_svg, "r", encoding="utf-8") as sf:
            svg_txt = sf.read()
        os.remove(tmp_svg)
        # Namespace toàn bộ SVG id / href / url(#...) theo từng tờ (s0_..s11_)
        # để tất cả tờ SVG nhúng chung 1 trang HTML không bị trùng id glyph/clip gây loạn chữ!
        pfx = f"s{idx}_"
        svg_txt = re.sub(r'\bid="([^"]+)"', rf'id="{pfx}\1"', svg_txt)
        svg_txt = re.sub(r'(\b(?:xlink:)?href="#)([^"]+)"', rf'\1{pfx}\2"', svg_txt)
        svg_txt = re.sub(r'(url\(#)([^)]+)\)', rf'\1{pfx}\2)', svg_txt)
        svg_txt = svg_txt.replace(
            "<svg ",
            '<svg class="cad-sheet-svg" shape-rendering="geometricPrecision" text-rendering="geometricPrecision" ',
            1,
        )
        svg_strings.append(svg_txt)

    single_names = (
        [os.path.basename(p) for p in SINGLE_PDFS]
        + [os.path.basename(p) for p in g2.SINGLE_PDFS]
        + [os.path.basename(ge.PDF_OUT)]
        + [os.path.basename(p) for p in gp.SINGLE_PDFS]
        + [os.path.basename(p) for p in gkc.SINGLE_PDFS]
    )

    sheet_meta = [
        ("T1-01", "KT-KC-01: Kiến trúc · Hệ dầm · Bếp · WC1", "t1 xay"),
        ("T1-02", "CN-01: Cấp thoát nước · 2 Bể ngầm · Bơm Vế 1", "t1 nuoc"),
        ("T1-03", "ĐN-01: Điện T1 · Sạc xe điện · Mã Ổ cắm/Đèn", "t1 dien"),
        ("T1-04", "MC-01: Mặt cắt đứng A–A & Chi tiết Tủ bếp", "t1 xay"),
        ("T2-01", "KT-T2-01: Kiến trúc · Nội thất · Hệ cột Tầng 2", "t2 xay"),
        ("T2-02", "CN-T2-02: Cấp thoát nước · Téc 1500L · Thông gió", "t2 nuoc"),
        ("T2-03", "ĐN-T2-03: Điện T2 · Mã Ổ cắm/Đèn · Chống sét", "t2 dien"),
        ("T2-04", "KC-T2-04: Mặt cắt · Kết cấu Mái tôn & Trần giả", "t2 xay"),
        ("SĐ-ĐIỆN", "SĐ-ĐN-00: Sơ đồ Nguyên lý Điện (CT EVN + 3 CT phòng)", "dien"),
        ("TĐ-01", "TĐ-01: Chi tiết Tủ tổng MSB-T1 (C6–CB1) · Sạc xe", "dien"),
        ("TĐ-02", "TĐ-02: Chi tiết 2 Tủ phòng DB-P1/P2 (+CT) & 17 Át", "dien"),
        ("TĐ-03", "TĐ-03: Bảng đánh số Công tắc · 29 Đèn · 33 Ổ cắm", "dien"),
        ("KC2-01", "KC2-01: MB Kết cấu Cột – Dầm Sàn T2 & Téc 1500L", "t2 kc2 xay"),
        ("KC2-02", "KC2-02: Đan sắt Sàn · Ban công · Lỗ thang · Đai treo", "t2 kc2 xay"),
        ("KC2-03", "KC2-03: Mặt đứng Khung · Cột · Trụ Téc · Râu chờ T3", "t2 kc2 xay"),
        ("KC2-04", "KC2-04: Chi tiết Sắt Dầm & Bảng Thống kê Thép T2", "t2 kc2 xay"),
    ]

    n_sheets = len(all_sheets)
    sheet_cards_html = "\n".join(
        f"""      <section class="sheet-card{'' if i == 0 else ' hidden-sheet'}" data-idx="{i}">
        <div class="sheet-card-bar only-owner-print">
          <label class="card-check-wrap">
            <input type="checkbox" class="card-select-chk" data-idx="{i}" checked />
            <span class="card-code">{sheet_meta[i][0]}</span>
            <span class="card-name">{sheet_meta[i][1]}</span>
          </label>
          <div class="card-bar-actions">
            <button type="button" class="btn-mini btn-mini-print" data-print-one="{i}">🖨️ Chỉ in tờ này</button>
            <a class="btn-mini btn-mini-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}">⬇️ PDF lẻ</a>
          </div>
        </div>
        {svg_strings[i]}
      </section>"""
        for i in range(n_sheets)
    )

    dialog_rows_html = "\n".join(
        f"""        <div class="pm-row" data-row-idx="{i}">
          <label class="pm-row-label">
            <input type="checkbox" class="pm-chk" data-idx="{i}" checked />
            <span class="pm-badge">{sheet_meta[i][0]}</span>
            <span class="pm-title">{sheet_meta[i][1]}</span>
          </label>
          <div class="pm-row-btns">
            <button type="button" class="pm-btn-one" data-print-one="{i}" title="In ngay riêng tờ này ra PDF / Giấy A4">🖨️ In lẻ</button>
            <a class="pm-btn-dl only-owner-download" href="{single_names[i]}" download="{single_names[i]}" title="Tải file PDF Vector có sẵn của tờ này">⬇️ PDF lẻ</a>
          </div>
        </div>"""
        for i in range(n_sheets)
    )

    single_files_js = ",\n        ".join(f"'{name}'" for name in single_names)
    sheet_meta_js = ",\n        ".join(
        f"{{ code: '{m[0]}', name: '{m[1]}', tags: '{m[2]}' }}" for m in sheet_meta
    )

    html_doc = r"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hồ sơ Bản vẽ Thi công 2D Toàn nhà (Tầng 1 · Tầng 2 · Sơ đồ Điện) — __NOW_STR__</title>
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
    #cad-viewport::-webkit-scrollbar {
      width: 14px;
      height: 14px;
    }
    #cad-viewport::-webkit-scrollbar-track {
      background: #1e293b;
    }
    #cad-viewport::-webkit-scrollbar-thumb {
      background: #0d9488;
      border-radius: 7px;
      border: 2px solid #1e293b;
    }
    #cad-viewport::-webkit-scrollbar-thumb:hover {
      background: #14b8a6;
    }
    #cad-viewport.dragging {
      cursor: grabbing;
    }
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
    .sheet-card.hidden-sheet {
      display: none;
    }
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
    .card-name {
      color: #334155;
      font-weight: 700;
    }
    .card-bar-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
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
    .btn-mini-print {
      background: #eff6ff;
      color: #1d4ed8;
      border-color: #93c5fd;
    }
    .btn-mini-print:hover { background: #dbeafe; }
    .btn-mini-dl {
      background: #fef2f2;
      color: #b91c1c;
      border-color: #fca5a5;
    }
    .btn-mini-dl:hover { background: #fee2e2; }
    .cad-sheet-svg {
      width: 100%;
      height: auto;
      display: block;
      pointer-events: none;
    }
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
    /* Hộp thoại Chọn tờ in & Gộp 1 File PDF */
    #print-merge-dialog {
      margin: auto;
      padding: 0;
      border: 1px solid #cbd5e1;
      border-radius: 14px;
      width: min(760px, 95vw);
      max-height: 90vh;
      box-shadow: 0 25px 60px rgba(15, 23, 42, 0.45);
      background: #ffffff;
      color: #0f172a;
      overflow: hidden;
    }
    #print-merge-dialog[open] {
      display: flex;
      flex-direction: column;
    }
    #print-merge-dialog::backdrop {
      background: rgba(15, 23, 42, 0.62);
      backdrop-filter: blur(2px);
    }
    .pm-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 16px;
      background: #0f172a;
      color: #ffffff;
    }
    .pm-head h2 {
      margin: 0;
      font-size: 14.5px;
      font-weight: 800;
    }
    .pm-head p {
      margin: 2px 0 0;
      font-size: 11px;
      color: #cbd5e1;
    }
    .pm-close {
      width: 30px;
      height: 30px;
      border: none;
      border-radius: 8px;
      background: #334155;
      color: #ffffff;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
    }
    .pm-close:hover { background: #475569; }
    .pm-body {
      padding: 12px 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .pm-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .pm-preset-btn {
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      border-radius: 7px;
      padding: 5px 9px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
    }
    .pm-preset-btn:hover { background: #e2e8f0; }
    .pm-list {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      overflow: hidden;
    }
    .pm-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 7px 10px;
      border-bottom: 1px solid #f1f5f9;
      background: #ffffff;
    }
    .pm-row:last-child { border-bottom: none; }
    .pm-row.is-selected { background: #f0f9ff; }
    .pm-row-label {
      display: flex;
      align-items: center;
      gap: 8px;
      flex: 1;
      min-width: 0;
      cursor: pointer;
    }
    .pm-chk {
      width: 16px;
      height: 16px;
      accent-color: #2563eb;
      cursor: pointer;
      flex-shrink: 0;
    }
    .pm-badge {
      background: #0f172a;
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      padding: 2px 6px;
      border-radius: 5px;
      flex-shrink: 0;
    }
    .pm-title {
      font-size: 12px;
      font-weight: 700;
      color: #1e293b;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .pm-row-btns {
      display: flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .pm-btn-one, .pm-btn-dl {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 10.5px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
    }
    .pm-btn-one { background: #eff6ff; color: #1d4ed8; border-color: #93c5fd; }
    .pm-btn-one:hover { background: #dbeafe; }
    .pm-btn-dl { background: #fef2f2; color: #b91c1c; border-color: #fca5a5; }
    .pm-btn-dl:hover { background: #fee2e2; }
    .pm-filename-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 9px;
      padding: 8px 10px;
    }
    .pm-filename-box label {
      font-size: 11.5px;
      font-weight: 800;
      color: #334155;
    }
    .pm-filename-box input {
      flex: 1;
      min-width: 220px;
      border: 1px solid #cbd5e1;
      border-radius: 7px;
      padding: 5px 9px;
      font-size: 12px;
      font-weight: 600;
      color: #0f172a;
      user-select: text;
      -webkit-user-select: text;
    }
    .pm-tip {
      font-size: 11px;
      color: #475569;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 7px 10px;
      line-height: 1.45;
    }
    .pm-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 10px 16px;
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
    }
    .pm-foot-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .pm-btn-primary {
      border: none;
      border-radius: 9px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
      background: #2563eb;
      color: #ffffff;
    }
    .pm-btn-primary:hover { background: #1d4ed8; }
    .pm-btn-primary:disabled { background: #94a3b8; cursor: not-allowed; }
    .pm-btn-direct {
      border-radius: 9px;
      padding: 8px 12px;
      font-size: 11.5px;
      font-weight: 800;
      text-decoration: none;
      background: #dc2626;
      color: #ffffff;
      display: inline-flex;
      align-items: center;
      gap: 4px;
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
      #cad-viewport {
        position: static;
        overflow: visible;
        background: #ffffff;
      }
      #cad-stage {
        position: static !important;
        left: 0 !important;
        top: 0 !important;
        padding: 0 !important;
        gap: 0 !important;
        display: block;
        width: 297mm;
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
      .sheet-card.hidden-sheet {
        display: none !important;
      }
      .sheet-card.print-include {
        display: block !important;
      }
      .sheet-card.print-exclude {
        display: none !important;
      }
      .sheet-card.print-last {
        page-break-after: auto !important;
        break-after: auto !important;
      }
      .cad-sheet-svg {
        width: 297mm !important;
        height: auto !important;
      }
    }
  </style>
</head>
<body>
  <header class="toolbar">
    <div class="tabs">
      <span style="background:#dc2626;padding:4px 8px;border-radius:6px;font-size:10.5px;font-weight:800;">📐 2D CHUNG · __NOW_STR__</span>
      <button type="button" class="tab-btn active" data-sheet="0">T1-01: KT·Dầm·WC1</button>
      <button type="button" class="tab-btn" data-sheet="1">T1-02: Nước T1</button>
      <button type="button" class="tab-btn" data-sheet="2">T1-03: Điện T1</button>
      <button type="button" class="tab-btn" data-sheet="3">T1-04: Mặt cắt A-A</button>
      <button type="button" class="tab-btn" data-sheet="4">T2-01: KT·WC·Cửa</button>
      <button type="button" class="tab-btn" data-sheet="5">T2-02: Nước T2</button>
      <button type="button" class="tab-btn" data-sheet="6">T2-03: Điện·Sét T2</button>
      <button type="button" class="tab-btn" data-sheet="7">T2-04: Mái·Trần T2</button>
      <button type="button" class="tab-btn" data-sheet="8">⚡ SĐ Nguyên lý</button>
      <button type="button" class="tab-btn" data-sheet="9">🔌 TĐ-01: Tủ Tổng</button>
      <button type="button" class="tab-btn" data-sheet="10">🔌 TĐ-02: Tủ Nhánh</button>
      <button type="button" class="tab-btn" data-sheet="11">📋 TĐ-03: Bảng Mã</button>
      <button type="button" class="tab-btn" data-sheet="12">🏗️ KC2-01: MB Dầm–Cột</button>
      <button type="button" class="tab-btn" data-sheet="13">🏗️ KC2-02: Sắt Sàn–BC</button>
      <button type="button" class="tab-btn" data-sheet="14">🏗️ KC2-03: MĐ &amp; Cột</button>
      <button type="button" class="tab-btn" data-sheet="15">🏗️ KC2-04: Sắt Dầm</button>
      <button type="button" class="tab-btn" data-sheet="all">📚 Tất cả (16 tờ)</button>
    </div>
    <div class="actions">
      <button type="button" class="btn btn-zoom" id="btn-zoom-out">➖</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-reset" title="Đặt lại vừa khung màn hình">100%</button>
      <button type="button" class="btn btn-zoom" id="btn-zoom-in">➕</button>
      <a class="btn btn-pdf only-owner-download" id="btn-dl-current" href="__SINGLE_0__" download="__SINGLE_0__">⬇️ Tải PDF Tờ đang xem</a>
      <button type="button" class="btn btn-print only-owner-print" id="btn-print-quick" title="In ngay tờ đang xem (hoặc các tờ đã tích khi đang mở tab Tất cả)">🖨️ In tờ này</button>
      <button type="button" class="btn btn-merge only-owner-print" id="btn-open-print-modal" title="Chọn từng tờ bất kỳ để in gộp thành 1 file PDF chung chuẩn A4 Ngang">🗂️ Chọn tờ &amp; Gộp PDF (<span id="tb-sel-count">16/16</span>)</button>
      <a class="btn btn-back" href="Nha_2_Tang_3D_Chia_Se.html">🏠 Mở 3D</a>
    </div>
  </header>

  <div id="cad-viewport">
    <div id="cad-stage">
__SHEET_CARDS_HTML__
    </div>
  </div>

  <div class="hint-pill">
    🖱️ Lăn <strong>Bánh xe chuột</strong> hoặc kéo <strong>Thanh cuộn phải</strong> để cuộn xem liên tục các tờ · 🔍 Giữ <strong>Ctrl + Bánh xe</strong> (hoặc bấm ➕ / ➖) để Zoom Vector 800% không mờ · 🗂️ Bấm <strong>Chọn tờ &amp; Gộp PDF</strong> để tích chọn từng tờ in chung 1 file · 💾 Tự lưu vị trí khi nhấn F5
  </div>

  <dialog id="print-merge-dialog" class="only-owner-print" aria-labelledby="pm-dialog-title">
    <div class="pm-head">
      <div>
        <h2 id="pm-dialog-title">🖨️ Chọn Tờ In &amp; Xuất Gộp 1 File PDF Chung (A4 Ngang)</h2>
        <p>Tích chọn các bản vẽ cần in chung thành 1 file PDF duy nhất, hoặc bấm "In lẻ" ở từng dòng.</p>
      </div>
      <button type="button" class="pm-close" id="pm-close-btn" aria-label="Đóng hộp thoại">✕</button>
    </div>
    <div class="pm-body">
      <div class="pm-presets">
        <button type="button" class="pm-preset-btn" data-preset="all">✅ Tất cả (16 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="t1">🏠 Tầng 1 (4 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="t2">🏢 Tầng 2 (8 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="kc2">🏗️ Kết cấu T2 (4 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="xay">🧱 Thợ Xây &amp; KC (8 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="nuoc">🚰 Thợ Nước (2 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="dien">⚡ Thợ Điện (6 tờ)</button>
        <button type="button" class="pm-preset-btn" data-preset="current">📄 Chỉ tờ đang xem</button>
        <button type="button" class="pm-preset-btn" data-preset="none">⬜ Bỏ chọn hết</button>
      </div>
      <div class="pm-list" id="pm-list">
__DIALOG_ROWS_HTML__
      </div>
      <div class="pm-filename-box">
        <label for="pm-file-name">📝 Tên File PDF gộp:</label>
        <input type="text" id="pm-file-name" value="Ho_So_Ban_Ve_2D_Toan_Nha_16_To_A4" />
      </div>
      <div class="pm-tip">
        💡 Khi hộp thoại in hiện ra: chọn Máy in đích là <strong>Save as PDF / Lưu dưới dạng PDF</strong>, khổ giấy <strong>A4</strong>, hướng <strong>Ngang (Landscape)</strong>, lề <strong>Không có (None)</strong> — mọi tờ đã tích chọn sẽ gộp gọn vào <strong>1 file PDF duy nhất</strong> (không sinh trang trắng thừa).
      </div>
    </div>
    <div class="pm-foot">
      <span id="pm-summary" style="font-size:12px;font-weight:800;color:#0f172a;">Đã chọn 16 / 16 tờ</span>
      <div class="pm-foot-actions">
        <a id="pm-direct-pdf" class="pm-btn-direct only-owner-download" href="Ban_Ve_Thi_Cong_2D_Toan_Nha_12_To.pdf" download="Ban_Ve_Thi_Cong_2D_Toan_Nha_12_To.pdf">⬇️ Tải PDF gộp sẵn</a>
        <button type="button" class="pm-btn-primary" id="pm-print-selected">🖨️ In / Lưu Gộp 1 File PDF (12 tờ)</button>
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
        __SINGLE_FILES_JS__
      ];

      var sheetMeta = [
        __SHEET_META_JS__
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
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_all16_v1';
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
          btnDl.href = 'Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf';
          btnDl.setAttribute('download', 'Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf');
          btnDl.textContent = '⬇️ Tải PDF Trọn bộ (16 tờ)';
        } else {
          var idx = Number(key);
          btnDl.href = singleFiles[idx];
          btnDl.setAttribute('download', singleFiles[idx]);
          btnDl.textContent = '⬇️ Tải PDF ' + sheetMeta[idx].code;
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
        if (indices.length === 0) return 'Chua_chon_ban_ve';
        if (indices.length === sheetMeta.length) return 'Ho_So_Ban_Ve_2D_Toan_Nha_16_To_A4';
        if (indices.join(',') === '0,1,2,3') return 'Ban_Ve_Thi_Cong_2D_Tang_1_4_To_A4';
        if (indices.join(',') === '4,5,6,7') return 'Ban_Ve_Thi_Cong_2D_Tang_2_4_To_A4';
        if (indices.join(',') === '12,13,14,15') return 'Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2_4_To_A4';
        if (indices.length === 1) return singleFiles[indices[0]].replace(/\.pdf$/i, '');
        var codes = indices.map(function (idx) {
          return sheetMeta[idx].code.replace(/[^A-Za-z0-9\-]/g, '');
        });
        return 'Ban_Ve_Gop_' + indices.length + '_To_' + codes.join('_') + '_A4';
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
        if (!filenameDirty && pmFileName) {
          pmFileName.value = buildSuggestedName(indices);
        }
        if (pmDirectPdf) {
          var key = indices.join(',');
          var directHref = '';
          var directLabel = '⬇️ Tải PDF gộp sẵn';
          if (count === 1) {
            directHref = singleFiles[indices[0]];
            directLabel = '⬇️ Tải PDF ' + sheetMeta[indices[0]].code;
          } else if (key === '0,1,2,3') {
            directHref = 'Ban_Ve_Thi_Cong_2D_Tang_1.pdf';
            directLabel = '⬇️ Tải PDF Tầng 1 (4 tờ)';
          } else if (key === '4,5,6,7') {
            directHref = 'Ban_Ve_Thi_Cong_2D_Tang_2.pdf';
            directLabel = '⬇️ Tải PDF Tầng 2 (4 tờ)';
          } else if (key === '12,13,14,15') {
            directHref = 'Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.pdf';
            directLabel = '⬇️ Tải PDF Kết cấu T2 (4 tờ)';
          } else if (count === sheetMeta.length) {
            directHref = 'Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf';
            directLabel = '⬇️ Tải PDF Trọn bộ 16 tờ';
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
        if (currentMode === 'all') {
          btnPrintQuick.textContent = '🖨️ In gộp (' + count + ' tờ)';
        } else {
          btnPrintQuick.textContent = '🖨️ In tờ này';
        }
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
          setTimeout(function () {
            window.print();
          }, 50);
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
            var tags = sheetMeta[i].tags.split(' ');
            if (preset === 'all') selectedSheets[i] = true;
            else if (preset === 'none') selectedSheets[i] = false;
            else if (preset === 'current') selectedSheets[i] = (currentMode === 'all') ? true : (i === Number(currentMode));
            else selectedSheets[i] = tags.indexOf(preset) !== -1;
          }
          filenameDirty = false;
          syncSelectionUI();
          scheduleSave(100);
        });
      });

      if (pmFileName) {
        pmFileName.addEventListener('input', function () {
          filenameDirty = true;
        });
      }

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
        if (dialog && typeof dialog.showModal === 'function') {
          dialog.showModal();
        }
      });

      if (pmCloseBtn) {
        pmCloseBtn.addEventListener('click', function () {
          dialog.close();
        });
      }
      if (dialog) {
        dialog.addEventListener('click', function (e) {
          if (e.target === dialog) dialog.close();
        });
      }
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
</html>
"""
    html_doc = (
        html_doc
        .replace("__NOW_STR__", NOW_STR)
        .replace("__SINGLE_0__", single_names[0])
        .replace("__SHEET_CARDS_HTML__", sheet_cards_html)
        .replace("__DIALOG_ROWS_HTML__", dialog_rows_html)
        .replace("__SINGLE_FILES_JS__", single_files_js)
        .replace("__SHEET_META_JS__", sheet_meta_js)
    )
    from viewer_2d_mobile_helper import inject_mobile_toolbar_controls
    html_doc = inject_mobile_toolbar_controls(html_doc)
    with open(HTML_OUT, "w", encoding="utf-8") as hf:
        hf.write(html_doc)

    print(f"PDF_ALL_A4_OK: {PDF_ALL_OUT} ({os.path.getsize(PDF_ALL_OUT):,} bytes)")
    print(f"PDF_FULL_12_A4_OK: {PDF_FULL_12_OUT} ({os.path.getsize(PDF_FULL_12_OUT):,} bytes)")
    print(f"PDF_FULL_16_A4_OK: {PDF_FULL_16_OUT} ({os.path.getsize(PDF_FULL_16_OUT):,} bytes)")
    for sp_path in SINGLE_PDFS:
        print(f"PDF_SINGLE_A4_OK: {sp_path} ({os.path.getsize(sp_path):,} bytes)")
    print(f"HTML_SHARP_VECTOR_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
