#!/usr/bin/env python3
"""Subset the Chinese display fonts to the characters the site actually uses.

The full fonts are 5-8 MB each; the subsets are a few hundred KB. Re-run after adding
Chinese text:

    hugo --destination /tmp/site
    python3 tools/subset-fonts.py /tmp/site /path/to/云峰飞云体.ttf /path/to/阿里妈妈刀隶体.ttf

Needs: pip install fonttools brotli
Fonts: 云峰飞云体 (Yunfeng Feiyun, free for commercial use) and 阿里妈妈刀隶体
(Alimama DaoLiTi, free for commercial use, © Alibaba). Characters a subset lacks fall
back to Noto Serif SC.
"""
import html, pathlib, re, sys
from fontTools import subset

site, brush, lishu = map(pathlib.Path, sys.argv[1:4])
text = ""
for page in (site / "zh").rglob("*.html"):
    raw = page.read_text(encoding="utf-8", errors="ignore")
    raw = re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", raw, flags=re.S)
    text += html.unescape(re.sub(r"<[^>]+>", " ", raw))
chars = {c for c in text if ord(c) > 0x2E7F}
chars |= set("梅奕丹墨星青雪融水墨星空青绿山水雪景切换画风：，。、；（）《》“”—…·０１２３４５６７８９年月日至今")
chars |= {chr(c) for c in range(0x20, 0x7F)}
out = pathlib.Path(__file__).resolve().parent.parent / "static" / "fonts"
for src, name in ((brush, "art-brush"), (lishu, "art-lishu")):
    opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
    font = subset.load_font(str(src), opts)
    s = subset.Subsetter(opts); s.populate(text="".join(sorted(chars))); s.subset(font)
    subset.save_font(font, str(out / f"{name}.woff2"), opts)
    print(name, (out / f"{name}.woff2").stat().st_size // 1024, "KB,", len(chars), "chars")
