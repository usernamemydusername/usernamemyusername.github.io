#!/usr/bin/env python3
"""Subset the Chinese text font to the characters the site actually uses.

The full font is tens of MB; the subset is a couple of hundred KB. Re-run after adding
Chinese text:

    hugo --destination /tmp/site
    python3 tools/subset-fonts.py /tmp/site /path/to/寒蝉正楷体.ttf

Needs: pip install fonttools brotli
Font: 寒蝉正楷体 (ChillKai), built on the Ministry of Digital Affairs (Taiwan) 全字庫正楷體,
released under the Open Government Data License and SIL OFL 1.1. Characters the subset
lacks fall back to Noto Serif SC.
"""
import html, pathlib, re, sys
from fontTools import subset

site, src = map(pathlib.Path, sys.argv[1:3])
text = ""
for page in (site / "zh").rglob("*.html"):
    raw = page.read_text(encoding="utf-8", errors="ignore")
    raw = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S)
    text += html.unescape(re.sub(r"<[^>]+>", " ", raw))
chars = {c for c in text if ord(c) > 0x2E7F}
chars |= set("梅奕丹墨星青雪融水墨星空青绿山水雪景切换画风：，。、；（）《》“”—…·０１２３４５６７８９年月日至今")
out = pathlib.Path(__file__).resolve().parent.parent / "static" / "fonts" / "art-zh.woff2"
out.parent.mkdir(parents=True, exist_ok=True)
opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
font = subset.load_font(str(src), opts)
s = subset.Subsetter(opts); s.populate(text="".join(sorted(chars))); s.subset(font)
subset.save_font(font, str(out), opts)
print(out.name, out.stat().st_size // 1024, "KB,", len(chars), "chars")
