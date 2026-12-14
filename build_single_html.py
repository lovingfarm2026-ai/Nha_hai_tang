#!/usr/bin/env python3
"""
Công cụ đóng gói toàn bộ các mô-đun (index.html + css/ + js/) thành 1 file HTML 3D độc lập duy nhất:
  Nha_2_Tang_3D_Chia_Se.html
Cách chạy lại sau khi chỉnh sửa bất kỳ mô-đun nào:
    python3 build_single_html.py
"""
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
INDEX_PATH = os.path.join(ROOT, "index.html")
OUTPUT_PATH = os.path.join(ROOT, "Nha_2_Tang_3D_Chia_Se.html")


def build():
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        html = f.read()

    def replace_css(match):
        rel_href = match.group(1).split("?")[0]
        if rel_href.startswith("http"):
            return match.group(0)
        css_path = os.path.join(ROOT, rel_href)
        with open(css_path, "r", encoding="utf-8") as cf:
            css_content = cf.read()
        return f"<style>\n/* === {rel_href} === */\n{css_content}\n  </style>"

    html = re.sub(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', replace_css, html)

    def replace_js(match):
        rel_src = match.group(1).split("?")[0]
        if rel_src.startswith("http"):
            return match.group(0)
        js_path = os.path.join(ROOT, rel_src)
        with open(js_path, "r", encoding="utf-8") as jf:
            js_content = jf.read()
        return f"<script>\n/* === {rel_src} === */\n{js_content}\n  </script>"

    html = re.sub(r'<script\s+src="([^"]+)"></script>', replace_js, html)

    with open(OUTPUT_PATH, "w", encoding="utf-8") as out:
        out.write(html)
    print(f"Đã đóng gói thành công: {OUTPUT_PATH} ({os.path.getsize(OUTPUT_PATH):,} bytes)")


if __name__ == "__main__":
    build()
