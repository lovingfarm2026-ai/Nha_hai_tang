#!/usr/bin/env python3
"""
Xuất Sơ đồ Nguyên lý Hệ thống Điện & Chống sét Toàn nhà (A4 ngang Vector):
  - So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf
  - So_Do_Nguyen_Ly_Dien_Toan_Nha.html
Đồng bộ 100% với Tờ ĐN-01 (Tầng 1), Tờ ĐN-T2-03 (Tầng 2) & Bảng bóc tách vật tư.
"""
import os
import re
import cairo
import generate_2d_drawings as g1

ROOT = os.path.dirname(os.path.abspath(__file__))
PAGE_W = g1.PAGE_W  # 841.89 pt (297 mm)
PAGE_H = g1.PAGE_H  # 595.28 pt (210 mm)

PDF_OUT = os.path.join(ROOT, "So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf")
HTML_OUT = os.path.join(ROOT, "So_Do_Nguyen_Ly_Dien_Toan_Nha.html")


def draw_rounded_box(ctx, x, y, w, h, fill, stroke, lw=1.0):
    g1.draw_rect_box(ctx, x, y, w, h, fill=fill, stroke=stroke, lw=lw)


def draw_arrow_down(ctx, x, y1, y2, color="#334155", lw=1.2, dash=None):
    g1.draw_line(ctx, x, y1, x, y2, color=color, lw=lw, dash=dash)
    g1.draw_poly(
        ctx,
        [(x, y2), (x - 2.6, y2 - 5.0), (x + 2.6, y2 - 5.0)],
        fill=color,
        stroke=None,
    )


def draw_arrow_right(ctx, x1, x2, y, color="#334155", lw=1.2, dash=None):
    g1.draw_line(ctx, x1, y, x2, y, color=color, lw=lw, dash=dash)
    g1.draw_poly(
        ctx,
        [(x2, y), (x2 - 5.0, y - 2.6), (x2 - 5.0, y + 2.6)],
        fill=color,
        stroke=None,
    )


def draw_circuit_row(ctx, x, y, w, h, badge, badge_bg, badge_fg, title, spec, wire, border="#cbd5e1", bg="#ffffff"):
    draw_rounded_box(ctx, x, y, w, h, fill=bg, stroke=border, lw=0.75)
    # Badge thiết bị bảo vệ (MCB/RCBO) bên trái (hỗ trợ nhiều dòng bằng dấu space/newline)
    bw = 48
    draw_rounded_box(ctx, x + 2.5, y + 2.5, bw, h - 5, fill=badge_bg, stroke=badge_fg, lw=0.65)
    b_lines = badge.split("\n")
    if len(b_lines) >= 2:
        g1.draw_text(ctx, b_lines[0], x + 2.5 + bw / 2, y + h / 2 - 2.2, size_pt=4.5, bold=True, color=badge_fg, align="center", max_w_pt=bw - 4)
        g1.draw_text(ctx, b_lines[1], x + 2.5 + bw / 2, y + h / 2 + 5.6, size_pt=4.4, bold=True, color=badge_fg, align="center", max_w_pt=bw - 4)
    else:
        g1.draw_text(ctx, badge, x + 2.5 + bw / 2, y + h / 2 + 1.8, size_pt=4.8, bold=True, color=badge_fg, align="center", max_w_pt=bw - 4)
    # Nội dung lộ phụ tải
    tx = x + bw + 5.5
    right_reserve = 38 if wire else 4
    g1.draw_text(ctx, title, tx, y + 9.5, size_pt=5.1, bold=True, color="#0f172a", align="left", max_w_pt=w - bw - right_reserve - 6)
    g1.draw_text(ctx, spec, tx, y + 17.5, size_pt=4.4, bold=False, color="#334155", align="left", max_w_pt=w - bw - 9)
    if wire:
        g1.draw_text(ctx, wire, x + w - 3.5, y + 9.5, size_pt=4.3, bold=True, color=badge_fg, align="right", max_w_pt=36)


def build_electrical_schematic(ctx):
    g1.draw_a4_frame_and_header(
        ctx,
        "SĐ-ĐN-00",
        "SƠ ĐỒ NGUYÊN LÝ HỆ THỐNG ĐIỆN 1P-220V (CT TỔNG EVN + 3 CT PHÒNG) · SẠC XE ĐIỆN & CHỐNG SÉT",
        "Tủ tổng đứng MSB-T1 khoang cột C6–CB1 (M0: CD Tổng 80A + M1: SPD 40kA + CT-T1 + T1-00..06 + CH-01..06) · 2 Tủ phòng DB-P1/P2 tích hợp CT-P1/P2",
        1,
        1,
    )

    # =========================================================================
    # 1. KHỐI NGUỒN EVN + CÔNG TƠ TỔNG -> TỦ TỔNG MSB-T1 -> SPD TYPE 2 (y = 66 .. 124)
    # =========================================================================
    # Nguồn EVN & Công tơ tổng nhà cung cấp
    draw_rounded_box(ctx, 22, 70, 128, 46, fill="#fef2f2", stroke="#dc2626", lw=1.3)
    g1.draw_text(ctx, "NGUỒN EVN + CT-EVN", 86, 84, 6.0, True, "#b91c1c", "center")
    g1.draw_text(ctx, "Công tơ tổng nhà cung cấp", 86, 95, 4.9, True, "#0f172a", "center")
    g1.draw_text(ctx, "Cáp trục: 2×16.0 mm² (95A)", 86, 107, 4.7, True, "#7f1d1d", "center")

    draw_arrow_right(ctx, 150, 182, 93, color="#dc2626", lw=1.8)

    # Tủ tổng đứng MSB-T1 (khoang C6–CB1 · H=+1.460)
    draw_rounded_box(ctx, 182, 66, 224, 54, fill="#fefce8", stroke="#ca8a04", lw=1.4)
    g1.draw_text(ctx, "TỦ ĐIỆN TỔNG MSB-T1 (Khoang C6–CB1 · H=+1.460)", 294, 78, 5.4, True, "#a16207", "center")
    draw_rounded_box(ctx, 190, 84, 72, 28, fill="#fee2e2", stroke="#b91c1c", lw=1.0)
    g1.draw_text(ctx, "M0: CD 80A*", 226, 96, 4.7, True, "#991b1b", "center")
    g1.draw_text(ctx, "(Hoặc 63A EVN)", 226, 106, 4.0, False, "#7f1d1d", "center")

    # Nhánh bảo vệ F-SPD (MCB 32A-2P) -> M1 (SPD Type 2 40kA, Up<=1.3kV)
    g1.draw_line(ctx, 262, 98, 271, 98, color="#b91c1c", lw=1.1)
    draw_rounded_box(ctx, 271, 84, 50, 28, fill="#fef2f2", stroke="#b91c1c", lw=0.95)
    g1.draw_text(ctx, "F-SPD", 296, 96, 4.5, True, "#991b1b", "center")
    g1.draw_text(ctx, "MCB 32A-2P", 296, 106, 3.85, False, "#7f1d1d", "center")

    g1.draw_line(ctx, 321, 98, 329, 98, color="#b45309", lw=1.1, dash=[2.5, 1.2])
    draw_rounded_box(ctx, 329, 84, 71, 28, fill="#ffedd5", stroke="#c2410c", lw=1.0)
    g1.draw_text(ctx, "M1: SPD 40kA", 364.5, 95.5, 4.5, True, "#9a3412", "center")
    g1.draw_text(ctx, "Type 2 · a+b≤0,5m", 364.5, 105.5, 3.8, False, "#7c2d12", "center")

    # Dây PE 1x16mm2 (0,85m) từ SPD -> HKT-TĐ2 (+0,30m) -> Bãi #2 Tam giác âm nền PK
    draw_arrow_right(ctx, 400, 424, 98, color="#15803d", lw=1.35, dash=[3.5, 1.6])
    draw_rounded_box(ctx, 424, 68, 140, 50, fill="#ecfdf5", stroke="#047857", lw=1.2)
    g1.draw_text(ctx, "BÃI #2 ĐỘC LẬP: PE & SPD", 494, 79, 4.9, True, "#065f46", "center")
    g1.draw_text(ctx, "HKT-TĐ2 (+0,30m · Cầu đồng MET + cốt Cu)", 494, 89.5, 4.0, False, "#14532d", "center", max_w_pt=134)
    g1.draw_text(ctx, "Dây PE 1×16 thẳng đứng 0,85m", 494, 99.5, 4.15, False, "#14532d", "center")
    g1.draw_text(ctx, "TĐ1–2:1.723 | TĐ2–3:1.850 | TĐ3–1:2.454 | Rđ2≤4Ω", 494, 110.5, 3.8, True, "#047857", "center", max_w_pt=134)

    # =========================================================================
    # 2. KHỐI SƠ ĐỒ CHỐNG SÉT TRỰC TIẾP (BÃI #1 ĐỘC LẬP NGOÀI NGÕ 8M: x = 572 .. 820)
    # =========================================================================
    draw_rounded_box(ctx, 572, 66, 248, 54, fill="#fff7ed", stroke="#b45309", lw=1.3)
    g1.draw_text(ctx, "BÃI #1 ĐỘC LẬP: CHỐNG SÉT MÁI (TCVN 9385:2012)", 696, 77, 5.1, True, "#9a3412", "center")
    g1.draw_text(ctx, "3 Kim thép mạ kẽm D16×1,0m (+8,88m) -> Thép tròn mạ kẽm D12 đỉnh nóc", 696, 88, 4.45, False, "#431407", "center")
    g1.draw_text(ctx, "-> Thép D12 ống uPVC Ø32 góc 1-A -> HKT-1 IP65 (+1,40m · Cách ly PE nhà)", 696, 98, 4.45, True, "#7c2d12", "center")
    g1.draw_text(ctx, "-> 3 Cọc V63×63×6×2,5m + Lập là 40×4 (z=4,50m · Rđ1≈6,8≤10Ω)", 696, 109, 4.5, True, "#b45309", "center")

    # =========================================================================
    # 3. THANH CÁI CHIA 4 CÔNG TƠ WI-FI 63A (Busbar tại y = 134)
    # =========================================================================
    col_centers = [111, 335, 554, 736]
    g1.draw_line(ctx, 241, 120, 241, 134, color="#b91c1c", lw=1.8)
    g1.draw_line(ctx, col_centers[0], 134, col_centers[3], 134, color="#b91c1c", lw=2.0)
    for cx in col_centers:
        draw_arrow_down(ctx, cx, 134, 150, color="#b91c1c", lw=1.4)

    # =========================================================================
    # CỘT 1: ĐIỆN DÙNG CHUNG (SAU CD TỔNG M0) (x = 22 .. 200, w = 178)
    # =========================================================================
    c1_x, c1_w = 22, 178
    draw_rounded_box(ctx, c1_x, 150, c1_w, 34, fill="#e0f2fe", stroke="#0284c7", lw=1.2)
    g1.draw_text(ctx, "1. ĐIỆN DÙNG CHUNG (SAU M0)", c1_x + c1_w / 2, 163, 5.3, True, "#0369a1", "center")
    g1.draw_text(ctx, "Hàng 3 Tủ tổng MSB-T1 · Bỏ CT thừa", c1_x + c1_w / 2, 175, 4.5, False, "#0c4a6e", "center")

    draw_arrow_down(ctx, col_centers[0], 184, 206, color="#0284c7", lw=1.3)

    # Khung nhóm nhánh Điện chung (6 lộ CH-01..CH-06 — vừa khít trong chiều cao y=206..428!)
    draw_rounded_box(ctx, c1_x, 206, c1_w, 222, fill="#f8fafc", stroke="#0284c7", lw=1.0)
    g1.draw_text(ctx, "06 LỘ ĐIỆN CHUNG (HÀNG 3 TỦ MSB-T1)", c1_x + c1_w / 2, 217, 4.8, True, "#0369a1", "center")

    draw_circuit_row(
        ctx, c1_x + 5, 222, c1_w - 10, 31,
        "CH-01\nRCBO 25A", "#ccfbf1", "#0f766e",
        "Sạc Xe máy điện gầm thang",
        "OC-XE-01/02 · 3,6kW · ΔU=0,56%",
        "2×4+PE", "#14b8a6", "#f0fdfa"
    )

    draw_circuit_row(
        ctx, c1_x + 5, 256, c1_w - 10, 30,
        "CH-02\nRCBO 20A", "#e0f2fe", "#0284c7",
        "Máy giặt Sảnh T2 & BC",
        "OC-CH-01 (MG) + OC-CH-02 (IP66)",
        "2×2.5+PE", "#7dd3fc", "#ffffff"
    )

    draw_circuit_row(
        ctx, c1_x + 5, 289, c1_w - 10, 30,
        "CH-03\nRCBO 20A", "#fee2e2", "#b91c1c",
        "Hệ 2 Bơm nước & Phao",
        "Bơm đẩy 370W + Tăng áp 200W",
        "2×2.5+PE", "#fca5a5", "#fff5f5"
    )

    draw_circuit_row(
        ctx, c1_x + 5, 322, c1_w - 10, 30,
        "CH-04\nMCB 16A", "#dbeafe", "#1d4ed8",
        "Cửa cuốn tự động + UPS",
        "Mô-tơ 400kg + CT-CC (+1.250)",
        "2×2.5mm²", "#93c5fd", "#f0f9ff"
    )

    draw_circuit_row(
        ctx, c1_x + 5, 355, c1_w - 10, 30,
        "CH-05\nRCBO 10A", "#fef9c3", "#a16207",
        "CS chung, Viền BC, MT T1 & ĐHN",
        "Đ-CH-01..09 (24V IP67) + 3 ĐHN",
        "2×1.5mm²", "#fde047", "#fefce8"
    )

    draw_circuit_row(
        ctx, c1_x + 5, 388, c1_w - 10, 30,
        "CH-06\nMCB 10A", "#ede9fe", "#6d28d9",
        "An ninh Camera & Wi-Fi",
        "Đầu ghi NVR + Router + 6 Cam",
        "2×1.5+PE", "#c4b5fd", "#f5f3ff"
    )

    g1.draw_text(ctx, "★ Chung = CT-EVN − (CT-T1 + CT-P1 + CT-P2)", c1_x + c1_w / 2, 425, 3.9, True, "#0369a1", "center", max_w_pt=c1_w - 8)

    # =========================================================================
    # CỘT 2: CT-T1 (TẦNG 1 & BẾP) — ĐẶT CHUNG TRONG MSB-T1 (x = 212 .. 458, w = 246)
    # =========================================================================
    c2_x, c2_w = 212, 246
    draw_rounded_box(ctx, c2_x, 150, c2_w, 34, fill="#ffedd5", stroke="#ea580c", lw=1.3)
    g1.draw_text(ctx, "2. CT-T1 (Wi-Fi 63A) — TẦNG 1 & BẾP", c2_x + c2_w / 2, 163, 5.4, True, "#c2410c", "center")
    g1.draw_text(ctx, "Đặt chung tại Hàng 1 Tủ tổng MSB-T1 (C6–CB1)", c2_x + c2_w / 2, 175, 4.6, True, "#9a3412", "center")

    draw_arrow_down(ctx, col_centers[1], 184, 206, color="#ea580c", lw=1.8)
    g1.draw_text(ctx, "Busbar 63A", col_centers[1] + 6, 198, 4.5, True, "#c2410c", "left")

    draw_rounded_box(ctx, c2_x, 206, c2_w, 222, fill="#faf5ff", stroke="#7c3aed", lw=1.2)
    draw_rounded_box(ctx, c2_x + 5, 210, c2_w - 10, 20, fill="#7c3aed", stroke="#5b21b6", lw=0.8)
    g1.draw_text(ctx, "HÀNG 2 MSB-T1 (Gộp DB-T1) · T1-00: MCB 63A-2P", c2_x + c2_w / 2, 223, 4.8, True, "#ffffff", "center")

    draw_circuit_row(
        ctx, c2_x + 5, 234, c2_w - 10, 30,
        "T1-01\nMCB 40A", "#f3e8ff", "#7c3aed",
        "Lộ Bếp #1 (Dây Tím · 6,6kW)",
        "AT-B1, AT-B2, OC-B01, B02, B03",
        "2×6.0+PE", "#a855f7", "#ffffff"
    )

    draw_circuit_row(
        ctx, c2_x + 5, 267, c2_w - 10, 30,
        "T1-02\nRCBO 40A", "#fee2e2", "#dc2626",
        "Lộ Bếp #2 (Dây Đỏ · 30mA · 6,8kW)",
        "05 Ổ 20A Bếp phụ (B04..B08) + RO",
        "2×6.0+PE", "#ef4444", "#fff5f5"
    )

    draw_circuit_row(
        ctx, c2_x + 5, 300, c2_w - 10, 29,
        "T1-03\nRCBO 20A", "#fee2e2", "#b91c1c",
        "Bình nóng lạnh WC1 (AT-NL-T1)",
        "Ổ chống nước OC-NL-T1 (IP44) + PE",
        "2×2.5+PE", "#fca5a5", "#ffffff"
    )

    draw_circuit_row(
        ctx, c2_x + 5, 332, c2_w - 10, 29,
        "T1-04\nMCB 20A", "#e0f2fe", "#0369a1",
        "Điều hòa PK T1 (AT-ĐH-T1)",
        "Tường Trục B (x=8,40) · CN mặt tiền 8m",
        "2×2.5+PE", "#7dd3fc", "#ffffff"
    )

    draw_circuit_row(
        ctx, c2_x + 5, 364, c2_w - 10, 29,
        "T1-05\nRCBO 20A", "#ffedd5", "#c2410c",
        "Ổ cắm PK & Bàn ăn (OC-T1-01..05)",
        "Chống giật 30mA · Bàn ăn, Sofa, TV, Xe",
        "2×2.5+PE", "#fdba74", "#ffffff"
    )

    draw_circuit_row(
        ctx, c2_x + 5, 396, c2_w - 10, 29,
        "T1-06\nMCB 10A", "#fef9c3", "#a16207",
        "Chiếu sáng T1 (Đ-T1-01..09) & QH-WC1",
        "Qua CT-T1-01, CT-T1-02, CT-T1-03",
        "2×1.5mm²", "#fde047", "#ffffff"
    )

    # =========================================================================
    # CỘT 3: M-P1 -> TỦ PHÒNG DB-P1 (TÍCH HỢP CT-P1) (x = 470 .. 638, w = 168)
    # =========================================================================
    c3_x, c3_w = 470, 168
    draw_rounded_box(ctx, c3_x, 150, c3_w, 34, fill="#dcfce7", stroke="#15803d", lw=1.2)
    g1.draw_text(ctx, "3. M-P1 (MCB 40A-2P)", c3_x + c3_w / 2, 163, 5.4, True, "#166534", "center")
    g1.draw_text(ctx, "Cáp lên T2: 2×6.0 + PE 4.0 mm²", c3_x + c3_w / 2, 175, 4.6, True, "#14532d", "center")

    draw_arrow_down(ctx, col_centers[2], 184, 206, color="#15803d", lw=1.5)
    g1.draw_text(ctx, "2×6.0+PE", col_centers[2] + 5, 198, 4.6, True, "#15803d", "left")

    draw_rounded_box(ctx, c3_x, 206, c3_w, 222, fill="#f0fdf4", stroke="#15803d", lw=1.1)
    draw_rounded_box(ctx, c3_x + 5, 210, c3_w - 10, 20, fill="#15803d", stroke="#166534", lw=0.8)
    g1.draw_text(ctx, "DB-P1 (+CT-P1 Wi-Fi · P1-00: 40A)", c3_x + c3_w / 2, 223, 4.5, True, "#ffffff", "center")

    draw_circuit_row(
        ctx, c3_x + 5, 236, c3_w - 10, 36,
        "P1-01\nRCBO 20A", "#fee2e2", "#b91c1c",
        "Bình nóng lạnh WC P1",
        "AT-NL-P1 -> OC-NL-P1 IP44",
        "2×2.5+PE", "#fca5a5", "#fff5f5"
    )

    draw_circuit_row(
        ctx, c3_x + 5, 276, c3_w - 10, 36,
        "P1-02\nMCB 20A", "#e0f2fe", "#0369a1",
        "Điều hòa P1 (AT-ĐH-P1)",
        "Dàn nóng trên CS2-P1 (H=+2,32m)",
        "2×2.5+PE", "#7dd3fc", "#ffffff"
    )

    draw_circuit_row(
        ctx, c3_x + 5, 316, c3_w - 10, 38,
        "P1-03\nRCBO 20A", "#ffedd5", "#c2410c",
        "Ổ cắm P1 & Ban công",
        "OC-P1-01..06 + OC-BC-01 IP66",
        "2×2.5+PE", "#fdba74", "#ffffff"
    )

    draw_circuit_row(
        ctx, c3_x + 5, 358, c3_w - 10, 36,
        "P1-04\nMCB 10A", "#fef9c3", "#a16207",
        "Chiếu sáng P1, BC P1 & QH-P1",
        "Đ-P1-01..05 (CT-P1-01..03)",
        "2×1.5mm²", "#fde047", "#ffffff"
    )

    draw_rounded_box(ctx, c3_x + 5, 398, c3_w - 10, 24, fill="#dcfce7", stroke="#86efac", lw=0.7)
    g1.draw_text(ctx, "Vị trí DB-P1: (4,11; 3,54; +1.42m)", c3_x + c3_w / 2, 413, 4.3, True, "#166534", "center")

    # =========================================================================
    # CỘT 4: M-P2 -> TỦ PHÒNG DB-P2 (TÍCH HỢP CT-P2) (x = 650 .. 820, w = 170)
    # =========================================================================
    c4_x, c4_w = 650, 170
    draw_rounded_box(ctx, c4_x, 150, c4_w, 34, fill="#ccfbf1", stroke="#0f766e", lw=1.2)
    g1.draw_text(ctx, "4. M-P2 (MCB 40A-2P)", c4_x + c4_w / 2, 163, 5.4, True, "#115e59", "center")
    g1.draw_text(ctx, "Cáp lên T2: 2×6.0 + PE 4.0 mm²", c4_x + c4_w / 2, 175, 4.6, True, "#134e4a", "center")

    draw_arrow_down(ctx, col_centers[3], 184, 206, color="#0f766e", lw=1.5)
    g1.draw_text(ctx, "2×6.0+PE", col_centers[3] + 5, 198, 4.6, True, "#0f766e", "left")

    draw_rounded_box(ctx, c4_x, 206, c4_w, 222, fill="#f0fdfa", stroke="#0f766e", lw=1.1)
    draw_rounded_box(ctx, c4_x + 5, 210, c4_w - 10, 20, fill="#0f766e", stroke="#115e59", lw=0.8)
    g1.draw_text(ctx, "DB-P2 (+CT-P2 Wi-Fi · P2-00: 40A)", c4_x + c4_w / 2, 223, 4.5, True, "#ffffff", "center")

    draw_circuit_row(
        ctx, c4_x + 5, 236, c4_w - 10, 36,
        "P2-01\nRCBO 20A", "#fee2e2", "#b91c1c",
        "Bình nóng lạnh WC P2",
        "AT-NL-P2 -> OC-NL-P2 IP44",
        "2×2.5+PE", "#fca5a5", "#fff5f5"
    )

    draw_circuit_row(
        ctx, c4_x + 5, 276, c4_w - 10, 36,
        "P2-02\nMCB 20A", "#e0f2fe", "#0369a1",
        "Điều hòa P2 (AT-ĐH-P2)",
        "Dàn nóng tường đặc phải",
        "2×2.5+PE", "#7dd3fc", "#ffffff"
    )

    draw_circuit_row(
        ctx, c4_x + 5, 316, c4_w - 10, 38,
        "P2-03\nRCBO 20A", "#ffedd5", "#c2410c",
        "Ổ cắm P2, Bếp & BC",
        "OC-P2-01..06 + OC-BC-03 IP66",
        "2×2.5+PE", "#fdba74", "#ffffff"
    )

    draw_circuit_row(
        ctx, c4_x + 5, 358, c4_w - 10, 36,
        "P2-04\nMCB 10A", "#fef9c3", "#a16207",
        "Chiếu sáng P2, BC P2 & QH-P2",
        "Đ-P2-01..06 (CT-P2-01..03)",
        "2×1.5mm²", "#fde047", "#ffffff"
    )

    draw_rounded_box(ctx, c4_x + 5, 398, c4_w - 10, 24, fill="#ccfbf1", stroke="#5eead4", lw=0.7)
    g1.draw_text(ctx, "OC-P2-04 dời x=6.72m (né C6)", c4_x + c4_w / 2, 413, 4.4, True, "#115e59", "center")

    # =========================================================================
    # 4. DẢI CHÚ THÍCH CHUẨN A4 PHÍA DƯỚI
    # =========================================================================
    col1 = [
        "★ QUY CHUẨN MÀU DÂY, SẠC XE ĐIỆN & CHỐNG GIẬT (30mA):",
        "• Dây Pha (L): Đỏ / Vàng / Tím · Trung tính (N): Xanh dương · Tiếp địa (PE): Xanh-Vàng.",
        "• Bắt buộc RCBO 30mA cho: 3 Bình NL, Lộ Bếp #2, toàn bộ Ổ cắm (T1-05, P1-03, P2-03), MG & Bơm.",
        "• Lộ Sạc xe máy điện gầm thang CH-01: RCBO 25A Type A + dây 2×4.0+PE 2.5mm² (ΔU=0,56%).",
    ]
    col2 = [
        "★ CAO ĐỘ & CHÚ THÍCH LẮP ĐẶT (CHI TIẾT XEM TỜ TĐ-01..TĐ-03):",
        "• Tủ tổng MSB-T1 (C6–CB1): +1.460 · Tủ phòng DB-P1/P2: +1.420/+1.480 · Cáp EVN 2×16mm².",
        "• Hộp Cửa cuốn: +1.250 · Công tắc: +1.200/+1.080 · Ổ sạc xe gầm thang IP44: +1.050 mm.",
        "• Ổ sinh hoạt: +400–860 · Ổ bếp: +1.060 · 03 Ổ Ban công T2 bắt buộc nắp chụp IP66.",
    ]
    g1.draw_a4_bottom_strip(
        ctx,
        "SĐ-ĐN-00",
        "SƠ ĐỒ NGUYÊN LÝ ĐIỆN & CHỐNG SÉT TOÀN NHÀ",
        "1. QUY CHUẨN MÀU DÂY, BẢO VỆ CHỐNG GIẬT & TẢI BẾP",
        col1,
        "2. CAO ĐỘ LẮP ĐẶT TIÊU CHUẨN & LƯU Ý THI CÔNG",
        col2,
        "#fefce8",
        "#ca8a04",
        "#f0fdf4",
        "#15803d",
    )


def generate_all():
    # 1) Xuất PDF A4 ngang
    surf_pdf = cairo.PDFSurface(PDF_OUT, PAGE_W, PAGE_H)
    build_electrical_schematic(cairo.Context(surf_pdf))
    surf_pdf.finish()
    print(f"PDF_SCHEMATIC_OK: {PDF_OUT} ({os.path.getsize(PDF_OUT):,} bytes)")

    # 2) Xuất SVG nhúng vào HTML Vector Viewer có Zoom
    tmp_svg = PDF_OUT.replace(".pdf", ".tmp.svg")
    surf_svg = cairo.SVGSurface(tmp_svg, PAGE_W, PAGE_H)
    build_electrical_schematic(cairo.Context(surf_svg))
    surf_svg.finish()
    with open(tmp_svg, "r", encoding="utf-8") as sf:
        svg_txt = sf.read()
    os.remove(tmp_svg)
    svg_txt = re.sub(r"<\?xml[^>]*\?>", "", svg_txt).strip()

    html = f"""<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sơ đồ Nguyên lý Hệ thống Điện &amp; Chống sét Toàn nhà (A4 Vector)</title>
  <style>
    * {{ box-sizing: border-box; margin: 0; padding: 0; }}
    body {{ font-family: Inter, system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 4px; }}
    .top {{ position: fixed; top: 6px; right: 10px; z-index: 30; display: inline-flex; flex-wrap: nowrap; align-items: center; gap: 3px; background: rgba(15,23,42,0.88); backdrop-filter: blur(4px); padding: 3px 6px; border-radius: 6px; border: 1px solid #334155; box-shadow: 0 2px 8px rgba(0,0,0,0.35); }}
    .top h1 {{ display: none; }}
    .btns {{ display: flex; gap: 3px; flex-wrap: nowrap; align-items: center; }}
    .btn {{ background: #ca8a04; color: #fff; border: none; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: 700; cursor: pointer; text-decoration: none; user-select: none; white-space: nowrap; line-height: 1.4; }}
    .btn:hover {{ background: #a16207; }}
    .btn-zoom {{ background: #334155; padding: 2px 5px; }}
    .btn-zoom:hover {{ background: #475569; }}
    .btn-pan {{ background: #334155; border: 1px solid #64748b; }}
    .btn-pan.active {{ background: #d97706; border-color: #fbbf24; color: #fff; }}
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
    <h1>⚡ Sơ đồ Nguyên lý Điện (A4)</h1>
    <div class="btns">
      <button type="button" class="btn btn-zoom" id="btn-out" title="Thu nhỏ">➖</button>
      <button type="button" class="btn btn-zoom" id="btn-reset" title="Đặt lại 100%">100%</button>
      <button type="button" class="btn btn-zoom" id="btn-in" title="Phóng to">➕</button>
      <button type="button" class="btn btn-pan active" id="btn-pan" title="Bật/Tắt chế độ bàn tay kéo bản vẽ">✋ Pan</button>
      <a class="btn btn-pdf only-owner-download" href="So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf" download="So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf">⬇️ PDF</a>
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
      var VIEW_STORAGE_KEY = 'nha2tang_2d_view_schem_v1';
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
        zoom = Math.max(0.5, Math.min(4.0, Math.round(newZoom * 100) / 100));
        btnReset.textContent = Math.round(zoom * 100) + '%';
        wrap.style.width = (zoom * 100) + '%';
        scheduleSave(60);
      }}
      window.__house3d2DZoom = {{
        getScale: function() {{ return zoom; }},
        setScaleAt: function(nextZ, scrollX, scrollY) {{
          zoom = Math.max(0.5, Math.min(4.0, Math.round(nextZ * 100) / 100));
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
          zoom = Math.max(0.5, Math.min(4.0, Math.round(saved.zoom * 100) / 100));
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
    print(f"HTML_SCHEMATIC_OK: {HTML_OUT} ({os.path.getsize(HTML_OUT):,} bytes)")


if __name__ == "__main__":
    generate_all()
