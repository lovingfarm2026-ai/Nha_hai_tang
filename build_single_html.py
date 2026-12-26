#!/usr/bin/env python3
"""
Công cụ đóng gói toàn bộ các mô-đun (index.html + css/ + js/) thành 1 file HTML 3D độc lập duy nhất:
  Nha_2_Tang_3D_Chia_Se.html
Đồng thời tự động cập nhật mã băm chống cache (?v=<hash>) trong index.html mỗi khi có bất kỳ thay đổi nào
ở css/ hoặc js/, giúp nhấn F5 thường trên Chrome luôn nạp ngay mã mới nhất mà vẫn giữ nguyên góc nhìn & thẻ ẩn/hiện.

Cách chạy lại sau khi chỉnh sửa bất kỳ mô-đun nào:
    python3 build_single_html.py
"""
import base64
import datetime
import gzip
import hashlib
import json
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
INDEX_PATH = os.path.join(ROOT, "index.html")
OUTPUT_PATH = os.path.join(ROOT, "Nha_2_Tang_3D_Chia_Se.html")

EMBEDDED_HTML_FILES = [
    "Ban_Ve_Thi_Cong_2D_Tang_1.html",
    "Ban_Ve_Thi_Cong_2D_Tang_2.html",
    "Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.html",
    "Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.html",
    "So_Do_Nguyen_Ly_Dien_Toan_Nha.html",
    "Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.html",
    "Bang_Boc_Tach_Vat_Tu_Mua_Sam.html",
]

EMBEDDED_PDF_FILES = [
    "Ban_Ve_Thi_Cong_2D_Toan_Nha_16_To.pdf",
    "Ban_Ve_Thi_Cong_2D_Toan_Nha_12_To.pdf",
    "Ban_Ve_Thi_Cong_2D_Tang_1.pdf",
    "Ban_Ve_T1_01_Kien_Truc_He_Dam_Bep_WC.pdf",
    "Ban_Ve_T1_02_Duong_Ong_Cap_Thoat_Nuoc.pdf",
    "Ban_Ve_T1_03_He_Thong_Dien_4_Cong_To.pdf",
    "Ban_Ve_T1_04_Mat_Cat_Chi_Tiet_Tu_Bep.pdf",
    "Ban_Ve_Thi_Cong_2D_Tang_2.pdf",
    "Ban_Ve_T2_01_Kien_Truc_Noi_That_Dam_San.pdf",
    "Ban_Ve_T2_02_Cap_Thoat_Nuoc_Thong_Gio.pdf",
    "Ban_Ve_T2_03_He_Thong_Dien_Chong_Set.pdf",
    "Ban_Ve_T2_04_Ket_Cau_Mai_Ton_Tran_Gia.pdf",
    "Ban_Ve_2D_Chi_Tiet_Ket_Cau_Tang_2.pdf",
    "Ban_Ve_KC2_01_Mat_Bang_Ket_Cau_Dam_Cot_Tang_2.pdf",
    "Ban_Ve_KC2_02_Mat_Bang_Dan_Sat_San_Ban_Cong_Lo_Thang.pdf",
    "Ban_Ve_KC2_03_Mat_Dung_Khung_Chi_Tiet_Sat_Cot_Rau_Cho.pdf",
    "Ban_Ve_KC2_04_Chi_Tiet_Dan_Sat_Dam_Bang_Thong_Ke_Thep.pdf",
    "So_Do_Nguyen_Ly_Dien_Toan_Nha.pdf",
    "Ban_Ve_Chi_Tiet_Tu_Dien_Va_Bang_Thiet_Bi.pdf",
    "Ban_Ve_TD_01_Chi_Tiet_Tu_Tong_MSB_B4.pdf",
    "Ban_Ve_TD_02_Chi_Tiet_3_Tu_Nhanh_DB.pdf",
    "Ban_Ve_TD_03_Bang_Danh_So_O_Cam_Cong_Tac_Den.pdf",
    "Ban_Ve_2D_Chi_Tiet_Tu_Ke_Khu_Bep.pdf",
]


def compress_file_b64(full_path: str):
    with open(full_path, "rb") as f:
        raw = f.read()
    gz = gzip.compress(raw, compresslevel=9, mtime=0)
    return len(raw), len(gz), base64.b64encode(gz).decode("ascii")


def build_embedded_2d_bundle_script():
    bundle = {
        "version": 1,
        "builtAt": datetime.datetime.now().strftime("%d/%m/%Y %H:%M"),
        "sizes": {},
        "html": {},
        "pdf": {},
    }
    raw_total = 0
    gz_total = 0

    for name in EMBEDDED_HTML_FILES:
        full_path = os.path.join(ROOT, name)
        if not os.path.isfile(full_path):
            print(f"Cảnh báo: Không tìm thấy file HTML 2D để nhúng: {name}")
            continue
        raw_sz, gz_sz, b64 = compress_file_b64(full_path)
        bundle["sizes"][name] = raw_sz
        bundle["html"][name] = b64
        raw_total += raw_sz
        gz_total += gz_sz

    for name in EMBEDDED_PDF_FILES:
        full_path = os.path.join(ROOT, name)
        if not os.path.isfile(full_path):
            print(f"Cảnh báo: Không tìm thấy file PDF 2D để nhúng: {name}")
            continue
        raw_sz, gz_sz, b64 = compress_file_b64(full_path)
        bundle["sizes"][name] = raw_sz
        bundle["pdf"][name] = b64
        raw_total += raw_sz
        gz_total += gz_sz

    payload_json = json.dumps(bundle, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    script_block = (
        "<!-- === EMBEDDED_2D_BUNDLE_START === -->\n"
        '<script id="house3d-embedded-2d-data">\n'
        f"window.__HOUSE3D_EMBEDDED_2D__ = {payload_json};\n"
        "</script>\n"
        "<!-- === EMBEDDED_2D_BUNDLE_END === -->\n"
    )
    summary = (
        f"Đã nhúng {len(bundle['html'])} ứng dụng HTML 2D + {len(bundle['pdf'])} file PDF A4 "
        f"(gốc {raw_total:,} bytes -> nén gzip {gz_total:,} bytes)"
    )
    return script_block, summary


def short_file_hash(filepath: str) -> str:
    with open(filepath, "rb") as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def refresh_cache_busters(html: str) -> str:
    def update_css_href(match):
        prefix, raw_href, suffix = match.group(1), match.group(2), match.group(3)
        rel_path = raw_href.split("?")[0]
        if rel_path.startswith("http"):
            return match.group(0)
        full_path = os.path.join(ROOT, rel_path)
        if not os.path.isfile(full_path):
            return match.group(0)
        h = short_file_hash(full_path)
        return f'{prefix}{rel_path}?v={h}{suffix}'

    def update_js_src(match):
        prefix, raw_src, suffix = match.group(1), match.group(2), match.group(3)
        rel_path = raw_src.split("?")[0]
        if rel_path.startswith("http"):
            return match.group(0)
        full_path = os.path.join(ROOT, rel_path)
        if not os.path.isfile(full_path):
            return match.group(0)
        h = short_file_hash(full_path)
        return f'{prefix}{rel_path}?v={h}{suffix}'

    updated = re.sub(r'(<link\s+rel="stylesheet"\s+href=")([^"]+)("\s*/?>)', update_css_href, html)
    updated = re.sub(r'(<script\s+src=")([^"]+)("></script>)', update_js_src, updated)
    return updated


def build():
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        orig_html = f.read()

    html = refresh_cache_busters(orig_html)
    if html != orig_html:
        with open(INDEX_PATH, "w", encoding="utf-8") as f_idx:
            f_idx.write(html)
        print("Đã tự động cập nhật mã ?v=<hash> chống cache cũ trong index.html")

    def replace_css(match):
        rel_href = match.group(1).split("?")[0]
        if rel_href.startswith("http"):
            return match.group(0)
        css_path = os.path.join(ROOT, rel_href)
        with open(css_path, "r", encoding="utf-8") as cf:
            css_content = cf.read()
        return f"<style>\n/* === {rel_href} === */\n{css_content}\n  </style>"

    bundled = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', replace_css, html)

    def replace_js(match):
        rel_src = match.group(1).split("?")[0]
        if rel_src.startswith("http"):
            return match.group(0)
        js_path = os.path.join(ROOT, rel_src)
        with open(js_path, "r", encoding="utf-8") as jf:
            js_content = jf.read()
        return f"<script>\n/* === {rel_src} === */\n{js_content}\n  </script>"

    bundled = re.sub(r'<script\s+src="([^"]+)"></script>', replace_js, bundled)

    bundle_script, bundle_summary = build_embedded_2d_bundle_script()
    marker = "<script>\n/* === js/ui/embedded-2d-hub.js === */"
    if marker in bundled:
        bundled = bundled.replace(marker, bundle_script + marker, 1)
    elif "</body>" in bundled:
        idx_body = bundled.rfind("</body>")
        bundled = bundled[:idx_body] + bundle_script + bundled[idx_body:]
    else:
        bundled += "\n" + bundle_script

    with open(OUTPUT_PATH, "w", encoding="utf-8") as out:
        out.write(bundled)
    print(bundle_summary)
    print(f"Đã đóng gói thành công: {OUTPUT_PATH} ({os.path.getsize(OUTPUT_PATH):,} bytes)")


if __name__ == "__main__":
    build()
